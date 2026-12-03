// ch04-three-signals · Figure 4.5 "Two-factor authentication, plus signal 3", on the Focus kit
// (assets/js/focus/). FIGURE-AUDIT §1: explorer; §2 A: no CTLA-4 sequel, one line to Chapter 5;
// §2 D: the kit's lymph node and division move.
//
// Read like an equation: a lymph node at cell scale, where a dendritic cell meets one naive killer
// T cell; the contact magnified into one window of three titled channels (signal 1 recognition,
// signal 2 confirmation, signal 3 instruction), each with its verdict under it in ch05-brakes'
// ledger vocabulary; below, the outcome, and the T cell's copies counted in eight places under
// "Divisions: N". The window's T-cell side is named for the docked cell's state (naive, anergic,
// activated; desktop and tablet, "T cell" on the phone). Two dendritic cells live in the node throughout: a quiet one (immature look,
// little B7) and an alarmed one (mature, much B7), so the alarmed cell of step 2 is visibly another
// cell that arrived alarmed, not the quiet one maturing in place.
//   Step 1  a naive T cell docks on the quiet cell: signal 1 alone. It dims and takes the pause
//           badge (anergic), keeping its receptors; no copies.
//   Step 2  that cell stays on stage, faint; a fresh naive T cell docks on the alarmed cell:
//           signals 1 + 2. It activates and divides twice: 4 copies, multiplying poorly.
//   Step 3  the same encounter replayed from one fresh T cell, with the alarmed cell's cytokines
//           crossing at the contact with signals 1 and 2 (during priming): signal 3. The tally
//           restarts and every division is armed: 8 effector killers.
// Free play (switches and presets, live from the start): each change replays one fresh encounter
// on its own timeline, at the alarmed cell when signal 2 is on, else at the quiet one.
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
const LAYOUTS = { desktop: { w: 1152, h: 704 }, tablet: { w: 600, h: 830 }, compact: { w: 328, h: 968 } };

function geom(name) {
  if (name === 'compact') {
    return {
      name, narrow: true,
      interior: { y: 56, h: 284, seed: 310 },   // a mesh clear of the labels and leaders
      lnCaps: { x: 16, y: 36, anchor: 'start' },
      rT: 16, ctxR: 11, ringR: 9,
      Q: { x: 222, y: 214, r: 24, arms: 5, seed: 4, want: -90 },
      A: { x: 104, y: 218, r: 24, arms: 5, seed: 7, want: -90 },
      fromQ: [56, -40], fromA: [-56, -40], exitQ: [56, 4], exitA: [-58, 6],
      ctx: [[164, 104, 0], [30, 292, 30]],
      lab: {
        t1n: { x: 312, y: 114, anchor: 'end', name: 'Naive killer T cell', gloss: ['CD8 T cell'] },
        t1a: { x: 312, y: 114, anchor: 'end', name: 'Anergic', gloss: ['receptors kept'] },
        t1p: { x: 312, y: 104, anchor: 'end', name: 'Anergic', gloss: ['from step 1'] },
        q: { x: 190, y: 306, anchor: 'middle', name: 'Quiet dendritic cell', gloss: ['little B7'] },
        a: { x: 140, y: 306, anchor: 'middle', name: 'Alarmed dendritic cell', gloss: ['much B7'] },
        t2: { x: 16, y: 132, anchor: 'start', name: 'Activated T cell', gloss: [] },
        t2i: { x: 16, y: 132, anchor: 'start', name: 'Activated T cell', gloss: [] },
        tFreeQ: { x: 312, y: 114, anchor: 'end' }, tFreeA: { x: 16, y: 128, anchor: 'start' },
        dFreeQ: { x: 190, y: 306, anchor: 'middle' }, dFreeA: { x: 140, y: 306, anchor: 'middle' },
      },
      win: { x: 16, y: 368, w: 296, h: 146, s: 4.2, top: 28 },
      conn: 'top',
      titles: { below: true, y: 538 },
      verd: { mode: 'center', y: 580 },
      note: null,
      divider: { y: 642, x0: 16, x1: 312 },
      copies: { x: 16, y: 672, places: row8(34, 704, 37), r: 12, glossY: 742, chars: 46, readX: 312, readY: 672, readAnchor: 'end', readCls: 'fk-head' },
      out: { x: 16, y: 782, chars: 52 },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: true,
      interior: { y: 58, h: 252, seed: 199 },
      lnCaps: { x: 16, y: 38, anchor: 'start' },
      rT: 21, ctxR: 13, ringR: 12,
      Q: { x: 404, y: 202, r: 30, arms: 5, seed: 4, want: -90 },
      A: { x: 176, y: 206, r: 30, arms: 5, seed: 7, want: -90 },
      fromQ: [70, -40], fromA: [-70, -40], exitQ: [82, 6], exitA: [-84, 8],
      ctx: [[300, 92, 0], [554, 276, 20]],
      lab: {
        t1n: { x: 444, y: 96, anchor: 'start', name: 'Naive killer T cell', gloss: ['CD8 T cell'] },
        t1a: { x: 444, y: 96, anchor: 'start', name: 'Anergic', gloss: ['receptors kept', 'no IL-2: no division'] },
        t1p: { x: 444, y: 96, anchor: 'start', name: 'Anergic', gloss: ['from step 1'] },
        q: { x: 404, y: 282, anchor: 'middle', name: 'Quiet dendritic cell', gloss: ['no danger seen: little B7'] },
        a: { x: 196, y: 282, anchor: 'middle', name: 'Alarmed dendritic cell', gloss: ['detected danger: much B7'] },
        t2: { x: 150, y: 108, anchor: 'end', name: 'Activated T cell', gloss: ['a fresh cell, primed'] },
        t2i: { x: 150, y: 108, anchor: 'end', name: 'Activated T cell', gloss: ['primed and instructed'] },
        tFreeQ: { x: 444, y: 96, anchor: 'start' }, tFreeA: { x: 150, y: 108, anchor: 'end' },
        dFreeQ: { x: 404, y: 282, anchor: 'middle' }, dFreeA: { x: 196, y: 282, anchor: 'middle' },
      },
      win: { x: 16, y: 334, w: 568, h: 182, s: 5.6, top: 34 },
      conn: 'top',
      titles: { below: true, y: 540 },
      verd: { mode: 'left', y: 586 },
      note: null,
      divider: { y: 616, x0: 16, x1: 584 },
      out: { x: 16, y: 644, chars: 52 },
      copies: { x: 316, y: 644, places: row8(332, 680, 33), r: 11, glossY: 716, chars: 40, readX: 576, readY: 644, readAnchor: 'end', readCls: 'fk-head' },
    };
  }
  return {
    name, narrow: false,
    bean: { cx: 228, cy: 344, rx: 208, ry: 318, hilum: 0 },
    lnCaps: { x: 228, y: 692, anchor: 'middle' },
    rT: 26, ctxR: 16, ringR: 14,
    Q: { x: 302, y: 236, r: 38, arms: 5, seed: 4, want: -90 },
    A: { x: 332, y: 478, r: 38, arms: 5, seed: 7, want: -90 },
    fromQ: [-76, -40], fromA: [-80, -36], exitQ: [30, -62], exitA: [-58, -46],
    ctx: [[128, 330, 15], [218, 604, -25]],
    lab: {
      t1n: { x: 290, y: 150, anchor: 'end', name: 'Naive killer T cell', gloss: ['CD8 T cell'] },
      t1a: { x: 290, y: 140, anchor: 'end', name: 'Anergic', gloss: ['receptors kept', 'no IL-2: no division'] },
      t1p: { x: 296, y: 146, anchor: 'end', name: 'Anergic', gloss: ['from step 1'] },
      q: { x: 96, y: 242, anchor: 'start', name: 'Quiet dendritic cell', gloss: ['no danger seen', 'little B7'] },
      a: { x: 250, y: 518, anchor: 'end', name: 'Alarmed dendritic cell', gloss: ['detected danger', 'much B7'] },
      t2: { x: 300, y: 392, anchor: 'end', name: 'Activated T cell', gloss: ['a fresh cell, primed'] },
      t2i: { x: 300, y: 392, anchor: 'end', name: 'Activated T cell', gloss: ['primed and instructed'] },
      tFreeQ: { x: 290, y: 140, anchor: 'end' }, tFreeA: { x: 300, y: 392, anchor: 'end' },
      tGoneQ: { x: 330, y: 98, anchor: 'end' }, tGoneA: { x: 254, y: 376, anchor: 'end' },
      dFreeQ: { x: 96, y: 242, anchor: 'start' }, dFreeA: { x: 250, y: 518, anchor: 'end' },
    },
    badgeAng: -40, dcAim: { Q: 0.8, A: 0.9 },
    win: { x: 460, y: 114, w: 668, h: 262, s: 8.4, top: 46 },
    conn: 'left',
    titles: { below: false, y: 84 },
    verd: { mode: 'row', y: 410 },
    note: { y: 458 },
    divider: { y: 480, x0: 460, x1: 1128 },
    out: { x: 460, y: 510, chars: 52 },
    copies: { x: 790, y: 510, places: row8(808, 552, 44), r: 15, glossY: 596, chars: 54, readX: 1133, readY: 510, readAnchor: 'end', readCls: 'fk-head' },
  };
}
/** where a dendritic cell's label leader ends: a circle of this fraction of its radius */
function dcAim(G, key) { return G.dcAim?.[key] ?? (key === 'A' ? 0.62 : 0.8); }
function row8(x0, y, pitch) { return Array.from({ length: 8 }, (_, k) => [x0 + k * pitch, y]); }
// 2 rows of 4; place k: row = k >> 2 (0..3 on top), col = k & 3, so the division slides (0 → 4,
// 0 → 2, 4 → 6, then j → j + 1) cross only empty places
function grid8(x0, y0, px, py) { return Array.from({ length: 8 }, (_, k) => [x0 + (k & 3) * px, y0 + (k >> 2) * py]); }

const STYLE = `
[data-figure="${ID}"] .ts-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .ts-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .ts-labels { transition: none; } }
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
/** A cytokine receptor at nm scale: two chains of three domains on stalks through the membrane,
 *  reaching into the cleft from the T cell's outer face (x, y), dir +1 (down). → { grp, tip } */
function cytokineReceptor(p, { x, y, s, dir = 1, th }) {
  const grp = F.g(p);
  const dw = 2.2 * s, dh = 2.6 * s, gap = 0.25 * s;
  for (const side of [-1, 1]) {
    const cx = x + side * (dw / 2 + 0.15 * s);
    F.chain(grp, cx, y - dir * (th + 0.3 * s), cx, y + dir * 0.4 * s, ROLE.rcpt.line, Math.max(1, 0.3 * s));
    for (let i = 0; i < 3; i++) {
      const cy = y + dir * (0.4 * s + dh / 2 + i * (dh + gap));
      F.solid(grp, F.rrect(cx + side * i * 0.25 * s, cy, dw, dh, dw * 0.4), 'rcpt', { size: dw, line: true, lw: Math.max(0.9, 0.12 * s) });
    }
  }
  return { grp, tip: [x, y + dir * (0.4 * s + 3 * dh + 2 * gap + 1.1 * s)] };
}

/** The lasting "anergic" mark: a pause sign on a disc (alive, switched off). The padlock belongs to
 *  ch05-exhaustion ("terminal"), so anergy takes its own sign. */
function anergyBadge(p, { x, y, r = 8 }) {
  const grp = F.g(p, { class: 'ts-anergy' });
  F.el('circle', { cx: x, cy: y, r, fill: INK.type2 }, grp);
  for (const dx of [-0.3, 0.3]) F.el('rect', { x: x + dx * r - r * 0.14, y: y - r * 0.42, width: r * 0.28, height: r * 0.84, rx: r * 0.05, fill: INK.white }, grp);
  return grp;
}

/** The outcome's verdict disc: ✓ on viridian, ✕ on ink grey (rule 10), the sign drawn as a path */
function verdictDisc(p, { x, y, r = 11, kind }) {
  const grp = F.g(p);
  F.el('circle', { cx: x, cy: y, r, fill: kind === 'yes' ? ROLE.go.lit : INK.type2 }, grp);
  F.verdictMark(grp, { x, y, kind, s: r * 1.02, color: INK.white, w: Math.max(1.8, r * 0.19) });
  return grp;
}

/** Signal 3's verdict mark when delivered: instruction, not a check, so no ± chip: a ring holding a
 *  cytokine dot and the type I interferon sign, in the dendritic cell's colour. Not delivered, it
 *  takes the kit's dashed empty ring, the "no signal" of signals 1 and 2. */
function cytokineMark(p, { x, y, r }) {
  const grp = F.g(p);
  F.el('circle', { cx: x, cy: y, r: r - 0.6, fill: INK.paper, stroke: F.tone('dc').line, 'stroke-width': 1.2 }, grp);
  F.cytokine(grp, { x: x - r * 0.3, y: y + r * 0.14, r: r * 0.28, from: 'dc' });
  F.ifn1(grp, { x: x + r * 0.33, y: y - r * 0.12, r: r * 0.36, ang: 20, from: 'dc' });
  return grp;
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
  const MOL = ['tcr', 'mhc', 'cd8', 'cd28', 'b7', 'b7low', 'ckr', 'il12', 'ifn', 'info', 'copy', 'copyA', 'ctxT'];
  const names = F.namer(ctx, {
    chars: 40,
    order: () => (subjectDC() === 'Q' ? ['t1', 't2', 'dcQ', 'dcA', ...MOL] : ['t2', 'dcA', 't1', 'dcQ', ...MOL]),
    onChange: (rec) => E?.labs.classList.toggle('is-off', !!rec),
  });
  const nameOf = (key, fill, extra = {}) => ({ kind: key, fill, name: NAMES[key][0], gloss: NAMES[key][1], ...extra });

  // ================================================================ drawing
  function draw(root, L) {
    const G = geom(L.name);
    const e = { G, L, lab: {}, verd: [], outs: {} };
    e.back = F.g(root);
    e.conn = F.g(root);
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
    return e;
  }

  // ---------------------------------------------------------------- the lymph node at cell scale
  function drawNode(e) {
    const { G } = e, p = e.back;
    if (G.bean) e.node = F.lymphNode(p, G.bean);
    else e.node = F.lymphNodeInterior(p, { x: e.L.x0, y: G.interior.y, w: e.L.x1 - e.L.x0, h: G.interior.h, rx: 0, seed: G.interior.seed });
    F.caps(e.labs, G.lnCaps.x, G.lnCaps.y, 'Lymph node', { anchor: G.lnCaps.anchor, fill: F.tone('lymph').text });
    // other naive T cells in the node: other clones, faint, with the subject's receptor pins
    G.ctx.forEach(([x, y, turn], i) => {
      const w = F.g(e.cells);
      const c = F.tCell(w, { x, y, r: G.ctxR, kind: 'cd8', state: 'naive', emph: 'faint', seed: 20 + i });
      const pins = F.g(w, { opacity: 0.4 });
      for (const a of [-160, -118, -62, -20, 22, 200]) {
        const [px, py, n] = c.edge(a + (turn || 0), 0);
        F.tcrPin(pins, { x: px, y: py, ang: n, len: Math.max(4, G.ctxR * 0.3), cup: Math.max(2.4, G.ctxR * 0.13) });
      }
      names.add(w, nameOf('ctxT', F.tone('cd8').text));
    });
    e.Q = drawDC(e, 'Q', G.Q, 'immature');
    e.A = drawDC(e, 'A', G.A, 'mature');
    e.T1 = drawT(e, 't1');
    e.T2 = drawT(e, 't2');
    // the source ring at the contact (front) and the window's connectors (under the cells)
    e.ring = F.el('circle', { cx: 0, cy: 0, r: G.ringR, fill: 'none', stroke: INK.lead, 'stroke-width': 1.3 }, e.front);
    e.lines = [0, 1].map(() => F.el('line', { x1: 0, y1: 0, x2: 0, y2: 0, stroke: INK.lead, 'stroke-width': 1, opacity: 0.75 }, e.conn));
    // step labels: drawn once, hidden, shown by the states that list them
    const lab = (key, o, to) => { const lb = F.label(e.labs, { x: o.x, y: o.y, anchor: o.anchor, name: o.name, gloss: o.gloss, fill: o.fill, to }); F.setAlpha(lb.grp, 0); e.lab[key] = lb.grp; };
    const L = G.lab, ink = INK.type2;
    lab('t1n', { ...L.t1n, fill: F.tone('cd8').text }, F.nearestClear([[...e.Q.tAt, G.rT]]));
    lab('t1a', { ...L.t1a, fill: ink }, F.nearestClear([[...e.Q.tAt, G.rT]]));
    lab('t1p', { ...L.t1p, fill: ink }, F.nearestClear([[...e.Q.tPark, G.rT]]));
    lab('t2', { ...L.t2, fill: F.tone('cd8').text }, F.nearestClear([[...e.A.tAt, G.rT * 1.15]]));
    lab('t2i', { ...L.t2i, fill: F.tone('cd8').text }, F.nearestClear([[...e.A.tAt, G.rT * 1.15]]));
    lab('q', { ...L.q, fill: F.tone('dc').text }, F.nearestClear([[e.Q.x, e.Q.y, e.Q.r * dcAim(G, 'Q')]]));
    lab('a', { ...L.a, fill: F.tone('dc').text }, F.nearestClear([[e.A.x, e.A.y, e.A.r * dcAim(G, 'A')]]));
  }

  /** a dendritic cell in two looks (subject, faint), its pins drawn by hand (large enough to read),
   *  MHC I pins in both peptide roles, the tumour-debris endosome and the cytokines it sends at the
   *  contact; and where a T cell docks on it */
  function drawDC(e, key, D, state) {
    const { G } = e;
    const w = F.g(e.cells);
    const subj = F.g(w), faint = F.g(w);
    const dc = F.dendritic(subj, { x: D.x, y: D.y, r: D.r, arms: D.arms, seed: D.seed, state, emph: 'subject' });
    F.dendritic(faint, { x: D.x, y: D.y, r: D.r, arms: D.arms, seed: D.seed, state, emph: 'faint' });
    // the dock: the gap between two processes nearest the wanted direction (the body, not an arm)
    const tipA = dc.at.tips.map(([tx, ty]) => Math.atan2(ty - D.y, tx - D.x) / F.D2R);
    const mids = tipA.map((a) => a + 180 / D.arms);
    const near = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
    const dockA = mids.slice().sort((a, b) => near(a, D.want) - near(b, D.want))[0];
    const [cx, cy, cn] = dc.edge(dockA, 0);
    const contact = [cx, cy];
    const tAt = F.polar(cx, cy, G.rT + 1.2, cn);
    const tPark = F.polar(cx, cy, G.rT + 1.2 + G.rT * 0.45, cn);
    // pins: MHC I (both peptide roles, one shown at a time) and B7, in the gaps between processes
    const pins = F.g(w);
    const pinHot = F.g(pins), pinPep = F.g(pins), pinB7 = F.g(pins);
    const len = Math.max(4, D.r * 0.3), pr = Math.max(2.2, D.r * 0.13);
    const gaps = mids.filter((m) => near(m, dockA) > 1);
    gaps.forEach((m, i) => {
      const spots = state === 'mature' ? [m - 13, m + 13] : [m];
      spots.forEach((a, j) => {
        const [px, py, n] = dc.edge(a, 0.4);
        const b7here = state === 'mature' ? j === 1 : i === 1 && j === 0;
        if (b7here) F.b7Pin(pinB7, { x: px, y: py, ang: n, len: len * 1.05, r: pr });
        else {
          F.mhcPin(pinHot, { x: px, y: py, ang: n, len, r: pr, role: 'hot' });
          F.mhcPin(pinPep, { x: px, y: py, ang: n, len, r: pr, role: 'pep' });
        }
      });
    });
    if (state !== 'mature') F.setAlpha(pinB7, 0.55);   // a quiet cell: one faint B7, too little to count
    const endo = F.g(w);
    F.endosome(endo, { x: D.x - D.r * 0.12, y: D.y + D.r * 0.08, r: D.r * 0.36, cargo: 4, tagged: 3, host: 'dc' });
    // cytokines at the contact (signal 3 at cell scale)
    const ck = F.g(e.front);
    const sz = Math.max(2.2, D.r * 0.085);
    for (const [u, v, kind] of [[-1.5, 0.1, 'c'], [1.45, -0.05, 'i'], [1.75, 0.35, 'c']]) {
      const [x, y] = [cx + u * G.rT, cy + v * G.rT];
      if (kind === 'c') F.cytokine(ck, { x, y, r: sz, from: 'dc' }); else F.ifn1(ck, { x, y, r: sz * 1.3, ang: 30, from: 'dc' });
    }
    const nm = key === 'Q' ? 'dcQ' : 'dcA';
    names.add(w, nameOf(nm, F.tone('dc').text));
    return { key, w, subj, faint, pins, pinHot, pinPep, pinB7, endo, ck, x: D.x, y: D.y, r: D.r, edge: dc.edge, contact, normal: cn, tAt, tPark, from: G[`from${key}`], exit: G[`exit${key}`] };
  }

  /** a T cell in four looks, drawn at the origin and moved as a whole: naive, anergic (dimmed, its
   *  receptors kept), faint (the parked anergic cell), activated (a blast, nucleus behind) */
  function drawT(e, kind) {
    const { G } = e, r = G.rT;
    const w = F.g(e.cells);
    const looks = {};
    const pinsOn = (p, cell, op) => {
      const g = F.g(p, op < 1 ? { opacity: op } : {});
      for (const a of [-160, -118, -62, -20, 22, 200]) {
        const [px, py, n] = cell.edge(a, 0);
        F.tcrPin(g, { x: px, y: py, ang: n, len: Math.max(4.5, r * 0.3), cup: Math.max(2.6, r * 0.13) });
      }
    };
    looks.naive = F.g(w);
    pinsOn(looks.naive, F.tCell(looks.naive, { x: 0, y: 0, r, kind: 'cd8', state: 'naive', emph: 'subject', seed: 3 }), 1);
    looks.anergic = F.g(w);
    pinsOn(looks.anergic, F.tCell(looks.anergic, { x: 0, y: 0, r, kind: 'cd8', state: 'naive', emph: 'context', seed: 3 }), 0.7);
    looks.faint = F.g(w);
    pinsOn(looks.faint, F.tCell(looks.faint, { x: 0, y: 0, r, kind: 'cd8', state: 'naive', emph: 'faint', seed: 3 }), 0.4);
    looks.active = F.g(w);
    pinsOn(looks.active, F.tCell(looks.active, { x: 0, y: -r * 0.22, r, kind: 'cd8', state: 'activated', granules: false, polarity: 90, emph: 'subject', seed: 3 }), 1);
    const bR = Math.max(6.5, r * 0.3);
    const [bx, by] = F.polar(0, 0, r + bR * 0.35, G.badgeAng ?? -140);
    const badgeW = F.g(w);
    const badge = F.g(badgeW);
    anergyBadge(badge, { x: bx, y: by, r: bR });
    const look = () => {
      if (kind === 't1') return mode === 'step' && stepIdx() > 0 ? 'tParked' : 'tAnergic';
      if (mode === 'free') { const o = outcomeOf(free.S); return o === 'ignore' ? 'tGone' : o === 'anergy' ? 'tAnergic' : 'tActive'; }
      return 'tActive';
    };
    names.add(w, {
      kind, fill: F.tone('cd8').text,
      name: () => {
        const T = kind === 't1' ? E?.T1 : E?.T2;
        if (T && visibleLook(T) === 'naive') return (mode === 'free' && free.pep === 'self' ? NAMES.tSelf : NAMES.tNaive)[0];
        return NAMES[look()][0];
      },
      gloss: () => {
        const T = kind === 't1' ? E?.T1 : E?.T2;
        if (T && visibleLook(T) === 'naive') return (mode === 'free' && free.pep === 'self' ? NAMES.tSelf : NAMES.tNaive)[1];
        return NAMES[look()][1];
      },
    });
    return { w, looks, badge, badgeAt: [bx, by] };
  }
  const visibleLook = (T) => Object.entries(T.looks).find(([, g]) => parseFloat(gsap.getProperty(g, 'opacity')) > 0.5 && g.style.visibility !== 'hidden')?.[0];

  // ---------------------------------------------------------------- the contact, magnified
  function drawWindow(e) {
    const { G } = e, W = G.win, s = W.s;
    const mg = F.magnifier(e.read, { x: W.x, y: W.y, w: W.w, h: W.h });
    e.win = mg;
    const I = mg.inner;
    const th = F.SYN.th * s;
    const yT = W.y + W.top + th / 2, yTf = yT + th / 2, yCf = yTf + F.SYN.gap * s, yC = yCf + th / 2;
    e.yT = yT; e.yTf = yTf; e.yCf = yCf;
    F.el('rect', { x: W.x, y: W.y, width: W.w, height: yT - W.y, fill: F.tone('cd8').wash, class: 'fk-ground' }, I);
    F.el('rect', { x: W.x, y: yC, width: W.w, height: W.y + W.h - yC, fill: F.tone('dc').wash, class: 'fk-ground' }, I);
    F.membrane(I, W.x, W.x + W.w, yT, th, F.membraneTone('cd8', 'subject'));
    F.membrane(I, W.x, W.x + W.w, yC, th, F.membraneTone('dc', 'subject'));
    const lw = W.w / 3;
    for (const i of [1, 2]) F.el('line', { x1: W.x + i * lw, x2: W.x + i * lw, y1: yTf, y2: yCf, stroke: INK.lead, 'stroke-width': 1 }, I);
    // which side is which
    const capsR = W.x + W.w - (G.narrow ? 8 : 12), capsY = W.y + (G.narrow ? 17 : 20);
    if (G.name === 'compact') { F.caps(e.read, capsR, capsY, 'T cell', { anchor: 'end', fill: F.tone('cd8').text }); e.hdr = {}; }
    else e.hdr = Object.fromEntries(Object.entries(HDR).map(([k, str]) => { const t = F.caps(e.read, capsR, capsY, str, { anchor: 'end', fill: k === 'anergic' ? INK.type2 : F.tone('cd8').text }); F.setAlpha(t, 0); return [k, t]; }));
    F.caps(e.read, capsR, W.y + W.h - (G.narrow ? 7 : 9), 'Dendritic cell', { anchor: 'end', fill: F.tone('dc').text });
    e.lanes = [0, 1, 2].map((i) => ({ x0: W.x + i * lw, cx: W.x + (i + 0.5) * lw, w: lw }));
    laneRecognition(e, I, s, th);
    laneConfirm(e, I, s, th);
    laneInstruct(e, I, s, th);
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
    else { const tx = ln3.x0 + (G.narrow ? 14 : 16); ix = tx + 98; iy = G.titles.y + 15; }
    const iw = F.g(e.read, { class: 'ts-i' });
    F.badge(iw, ix, iy, 'i', { fill: INK.type2, r: 9 });
    names.add(iw, { ...nameOf('info', INK.type), label: 'About the signal 3 cytokines', pad: 14 });
    // connectors' end points on the window
    e.corners = G.conn === 'left' ? [[W.x, W.y], [W.x, W.y + W.h]] : [[W.x, W.y], [W.x + W.w, W.y]];
  }

  function laneRecognition(e, I, s) {
    const ln = e.lanes[0], xT = ln.cx + 0.5 * s;
    e.mhc = {};
    for (const [pk, kind] of Object.entries(MHC_KIND)) {
      const w = F.g(I);
      const m = F.mhc1(w, { x: xT, y: e.yCf, s, dir: -1, peptide: kind, labels: false });
      names.add(w, { kind: 'mhc', fill: ROLE.self.text, name: NAMES.mhc[0], gloss: () => MHC_GLOSS[mode === 'free' ? free.pep : 'foreign'], pad: 6 });
      e.mhc[pk] = { w, m };
    }
    const m = e.mhc.foreign.m;
    const c8 = F.g(I);
    F.cd8(c8, { x: xT, y: e.yTf, s, dir: 1, beside: m, labels: false });
    names.add(c8, { ...nameOf('cd8', ROLE.ink.text), pad: 6 });
    const tw = F.g(I);
    const t = F.tcr(tw, { x: xT, y: e.yTf, s, dir: 1, labels: false, lift: 0 });
    names.add(tw, { ...nameOf('tcr', ROLE.ink.text), pad: 6 });
    e.tcrOuter = t.outer;
    // the α and β stalks (tint and ink lines straight under the receptor's outer part)
    e.tcrStalks = [...tw.querySelectorAll(':scope > g > line')].filter((l) => [ROLE.tint.lit, ROLE.ink.lit].includes(l.getAttribute('stroke')));
    e.liftY = (n) => ({ outer: -n * s, y2: e.yTf + (0.7 - n) * s });
    const pk = m.at.peptide?.[Math.floor((m.at.peptide.length || 1) / 2)] || m.at.groove;
    e.ringRec = F.recognition(I, { x: pk[0], y: pk[1] - 0.6 * s, r: 3.4 * s, line: 'cd8', ang: -24, chipR: Math.max(7, 1.05 * s) }).grp;
  }

  function laneConfirm(e, I, s, th) {
    const ln = e.lanes[1], xs = [ln.cx - ln.w * 0.24, ln.cx + ln.w * 0.24];
    const chipR = Math.max(7, 1.05 * s);
    const yChip = e.yT - th / 2 - chipR - Math.max(4, 0.6 * s);
    e.chip2 = { on: F.g(I), off: F.g(I), silent: F.g(I) };
    xs.forEach((x) => {
      const w = F.g(I);
      F.cd28(w, { x, y: e.yTf, s, dir: 1, labels: false });
      names.add(w, { ...nameOf('cd28', ROLE.cd28.text), pad: 4 });
      F.arrow(e.chip2.on, [[x, e.yT - th / 2 - 1], [x, yChip + chipR + 2]], { color: ROLE.go.lit, w: Math.max(1.4, 0.16 * s), head: Math.max(4, 0.42 * s), solidHead: true });
      F.chip(e.chip2.on, { x, y: yChip, r: chipR, sign: 1, state: 'on' });
      F.chip(e.chip2.off, { x, y: yChip, r: chipR, sign: 1, state: 'off' });
      F.chip(e.chip2.silent, { x, y: yChip, r: chipR, sign: 1, state: 'silent' });
    });
    e.b7on = F.g(I);
    xs.forEach((x) => F.b7(e.b7on, { x, y: e.yCf, s, dir: -1, labels: false }));
    names.add(e.b7on, { ...nameOf('b7', ROLE.b7.text), pad: 4 });
    // a quiet dendritic cell keeps a little B7, too few to reach CD28: a threshold, not absence
    e.b7low = F.g(I);
    F.b7(e.b7low, { x: ln.cx, y: e.yCf, s, dir: -1, labels: false, emph: 'context' });
    names.add(e.b7low, { ...nameOf('b7low', ROLE.b7.text), pad: 6 });
  }

  function laneInstruct(e, I, s, th) {
    const ln = e.lanes[2];
    const xs = [ln.cx - ln.w * 0.2, ln.cx + ln.w * 0.16];
    e.ckr = F.g(I);
    const tips = xs.map((x) => cytokineReceptor(e.ckr, { x, y: e.yTf, s, dir: 1, th }).tip);
    names.add(e.ckr, { ...nameOf('ckr', ROLE.rcpt.text), pad: 4 });
    const cr = Math.max(2.4, 1.1 * s);
    // bound: IL-12 in one receptor, a type I interferon in the other (each has its own receptor)
    e.ckBound = F.g(I);
    F.cytokine(e.ckBound, { x: tips[0][0], y: tips[0][1], r: cr, from: 'dc' });
    F.ifn1(e.ckBound, { x: tips[1][0], y: tips[1][1] + 0.2 * s, r: cr * 1.25, ang: 20, from: 'dc' });
    // on their way across the cleft from the dendritic cell
    e.ckFlow = F.g(I);
    const il = F.g(e.ckFlow), ifn = F.g(e.ckFlow);
    const ym = (e.yTf + e.yCf) / 2;
    for (const [u, dv] of [[-0.05, 3], [0.33, 5.6], [-0.36, 6.2]]) F.cytokine(il, { x: ln.cx + ln.w * u, y: ym + dv * s, r: cr, from: 'dc' });
    for (const [u, dv, a] of [[0.36, -0.6, -25], [-0.15, 4.6, 15]]) F.ifn1(ifn, { x: ln.cx + ln.w * u, y: ym + dv * s, r: cr * 1.25, ang: a, from: 'dc' });
    names.add(il, { ...nameOf('il12', F.tone('dc').text), pad: 8 });
    names.add(ifn, { ...nameOf('ifn', F.tone('dc').text), pad: 8 });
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
        R.chip.on = cytokineMark(e.verdG, { x: cx, y: cy, r });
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
    if (C.badge) { verdictDisc(grp, { x: O.x + 11, y: O.y + 26, r: 11, kind: C.badge }); tx += 30; }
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
    C.places.forEach(([x, y], k) => {
      const w = F.g(T.grp);
      const pol = [-60, -20, 20, -100, 60, -140, -40, 0][k];
      const mk = (arm, div) => {
        const g = F.g(w);
        if (!div) F.tCell(g, { x, y, r, kind: 'cd8', state: 'activated', granules: arm, polarity: pol, emph: 'subject', seed: k + 2 });
        else {
          const d = F.tCell(g, { x, y, r: r * 1.12, kind: 'cd8', state: 'dividing', ang: 0, emph: 'subject' });
          if (arm) for (const h of d.at.halves) for (const [u, v] of [[0.1, -0.62], [-0.3, 0.6]]) F.solid(g, F.circleD(h.x + u * h.r, h.y + v * h.r, Math.max(1.5, r * 0.1)), 'pay', { size: 4, e: 0.8 });
        }
        F.setAlpha(g, 0);
        return g;
      };
      T.U[k] = mk(false, false); T.A[k] = mk(true, false); T.dU[k] = mk(false, true); T.dA[k] = mk(true, true);
      names.add(T.U[k], nameOf('copy', F.tone('cd8').text));
      names.add(T.A[k], nameOf('copyA', F.tone('cd8').text));
    });
    T.div = [0, 1, 2, 3].map((n) => { const t = F.text(T.grp, C.readX, C.readY, `Divisions: ${n}`, `${C.readCls || 'fk-read'} fk-num`, { fill: INK.type, anchor: C.readAnchor || null }); F.setAlpha(t, 0); return t; });
    T.gloss = {};
    for (const [k, s] of Object.entries(COPIES.gloss)) { T.gloss[k] = F.lines(T.grp, C.x, C.glossY, F.wrap(s, C.chars), 'fk-gloss', { fill: INK.type2 }); F.setAlpha(T.gloss[k], 0); }
    F.setAlpha(T.grp, 0);
  }

  // ================================================================ states
  const show = (els, v) => { for (const n of [els].flat()) if (n) F.setAutoAlpha(n, v); };   // gsap.set's write, without its read
  const fade = (tl, els, v, at, d = F.DUR.fade) => F.fade(tl, [els].flat().filter(Boolean), v, at, d);

  /** a dendritic cell's look: subject (deep, pins full) or faint (context) */
  function dcSet(D, emph) {
    show(D.subj, emph === 'subject' ? 1 : 0); show(D.faint, emph === 'subject' ? 0 : 1);
    gsap.set(D.pins, { opacity: emph === 'subject' ? 1 : 0.32 });
  }
  function dcTo(tl, D, emph, at, d = 0.7) {
    fade(tl, D.subj, emph === 'subject' ? 1 : 0, at, d); fade(tl, D.faint, emph === 'subject' ? 0 : 1, at, d);
    tl.to(D.pins, { opacity: emph === 'subject' ? 1 : 0.32, duration: d, ease: F.EASE.fade }, at);
  }
  function pepSet(pp) {
    for (const D of [E.Q, E.A]) { show(D.pinHot, pp === 'self' ? 0 : 1); show(D.pinPep, pp === 'self' ? 1 : 0); }
    for (const [k, v] of Object.entries(E.mhc)) show(v.w, k === pp ? 1 : 0);
  }
  /** the window's T-cell header: the docked cell's state */
  function hdrSet(k) { for (const [kk, t] of Object.entries(E.hdr)) show(t, kk === k ? 1 : 0); }
  // out, then in: the two names never overlap mid-change
  function hdrTo(tl, k, at) { for (const [kk, t] of Object.entries(E.hdr)) fade(tl, t, kk === k ? 1 : 0, kk === k ? at + 0.2 : at, kk === k ? 0.25 : 0.2); }
  function lookSet(T, look) { for (const [k, g] of Object.entries(T.looks)) show(g, k === look ? 1 : 0); }
  function lookTo(tl, T, look, at, d = 0.6) { for (const [k, g] of Object.entries(T.looks)) fade(tl, g, k === look ? 1 : 0, at, d); }
  function liftSet(n) { const L = E.liftY(n); gsap.set(E.tcrOuter, { y: L.outer }); for (const l of E.tcrStalks) l.setAttribute('y2', F.fx(L.y2)); }
  function liftTo(tl, n, at, d = 0.6) { const L = E.liftY(n); tl.to(E.tcrOuter, { y: L.outer, duration: d, ease: MOVE }, at); tl.to(E.tcrStalks, { attr: { y2: L.y2 }, duration: d, ease: MOVE }, at); }
  /** the source ring and the window's connectors, at a dendritic cell's contact */
  function connAt(D) {
    const [cx, cy] = D.contact, rr = E.G.ringR;
    return E.corners.map(([x, y]) => { const a = Math.atan2(y - cy, x - cx); return { x1: cx + Math.cos(a) * rr, y1: cy + Math.sin(a) * rr, x2: x, y2: y }; });
  }
  function connSet(D) { gsap.set(E.ring, { attr: { cx: D.contact[0], cy: D.contact[1] } }); connAt(D).forEach((a, i) => gsap.set(E.lines[i], { attr: a })); }
  function connTo(tl, D, at, d = 0.9) { tl.to(E.ring, { attr: { cx: D.contact[0], cy: D.contact[1] }, duration: d, ease: MOVE }, at); connAt(D).forEach((a, i) => tl.to(E.lines[i], { attr: a, duration: d, ease: MOVE }, at)); }
  const posT = (T, [x, y]) => gsap.set(T.w, { x, y });
  const fromOf = (D) => [D.tAt[0] + D.from[0], D.tAt[1] + D.from[1]];
  const exitOf = (D) => [D.tAt[0] + D.exit[0], D.tAt[1] + D.exit[1]];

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
    tl.to(E.ckr, { autoAlpha: 1, duration: 0.45, ease: F.EASE.fade }, at);
    fade(tl, E.ckFlow, 1, at, 0.5);
    fade(tl, E.ckBound, 1, at + 0.45, 0.4);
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
    tl.to(T.badge, { autoAlpha: 1, scale: 1, svgOrigin: `${F.fx(T.badgeAt[0])} ${F.fx(T.badgeAt[1])}`, duration: 0.55, ease: MOVE }, at + 0.5);
  }
  function badgeSet(T, v) { gsap.set(T.badge, { autoAlpha: v, scale: v ? 1 : 0.5, svgOrigin: `${F.fx(T.badgeAt[0])} ${F.fx(T.badgeAt[1])}` }); }
  function labelsSet(keys) { for (const [k, n] of Object.entries(E.lab)) show(n, keys.includes(k) ? 1 : 0); }
  function labelsTo(tl, keys, at, inAt = at + 0.4) { for (const [k, n] of Object.entries(E.lab)) fade(tl, n, keys.includes(k) ? 1 : 0, keys.includes(k) ? inAt : at, 0.4); }

  /** before step 1 (and the base of every rebuild) */
  function reset() {
    if (!E) return;
    E.free.replaceChildren();
    dcSet(E.Q, 'subject'); dcSet(E.A, 'faint');
    pepSet('foreign');
    show([E.Q.endo, E.A.endo, E.Q.ck, E.A.ck], 0);
    show(E.T1.w, 1); lookSet(E.T1, 'naive'); badgeSet(E.T1, 0); posT(E.T1, fromOf(E.Q));
    hdrSet('naive');
    show(E.T2.w, 0); lookSet(E.T2, 'naive'); badgeSet(E.T2, 0); posT(E.T2, fromOf(E.A));
    connSet(E.Q);
    liftSet(2.5);
    show(E.ringRec, 0);
    show(E.b7on, 0); show(E.b7low, 1);
    chip2Set(null);
    F.setAutoAlpha(E.ckr, 0.45);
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
      tl.to(T1.w, { x: Q.tAt[0], y: Q.tAt[1], duration: 1.0, ease: MOVE }, 0);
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
      tl.to(T1.badge, { opacity: 0.6, duration: 0.6, ease: F.EASE.fade }, 0.1);
      tl.to(T1.w, { x: Q.tPark[0], y: Q.tPark[1], duration: 0.8, ease: MOVE }, 0.15);
      liftTo(tl, 2.5, 0.2, 0.5);
      fade(tl, E.ringRec, 0, 0.2, 0.3);
      chip2To(tl, null, 0.2);
      verdictTo(tl, null, 0.2);
      hdrTo(tl, 'naive', 0.2);
      dcTo(tl, A, 'subject', 0.4, 0.8);
      connTo(tl, A, 0.6, 0.9);
      fade(tl, T2.w, 1, 0.8, 0.4);
      tl.to(T2.w, { x: A.tAt[0], y: A.tAt[1], duration: 1.0, ease: MOVE }, 0.9);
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
    const from = fromOf(A);
    tl.set(T2.w, { x: from[0], y: from[1] }, 0.4);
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
    tl.to(T.w, { x: D.tAt[0], y: D.tAt[1], duration: 1.0, ease: MOVE }, R);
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
    show(D.endo, St.pep === 'tumor' ? 1 : 0); show([O.endo, E.Q.ck, E.A.ck], 0);
    show(E.T1.w, 0);
    show(E.T2.w, 1); lookSet(E.T2, 'naive'); badgeSet(E.T2, 0); posT(E.T2, fromOf(D));
    hdrSet('naive');
    connSet(D);
    liftSet(2.5);
    show(E.ringRec, 0);
    show(E.b7on, S.s2 ? 1 : 0); show(E.b7low, S.s2 ? 0 : 1);
    chip2Set(null);
    F.setAutoAlpha(E.ckr, 0.45);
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
    const dOpt = G.lab[`dFree${key}`];
    const dName = D === E.A ? 'Alarmed dendritic cell' : 'Quiet dendritic cell';
    const dGloss = D === E.A ? G.lab.a.gloss : St.pep === 'tumor' ? (G.narrow ? ['tumor debris, little B7'] : ['carries tumor debris', 'little B7, no alarm']) : St.pep === 'self' ? (G.narrow ? ['self-protein, little B7'] : ['shows a self-protein', 'little B7']) : G.lab.q.gloss;
    St.labD = F.label(E.free, { x: dOpt.x, y: dOpt.y, anchor: dOpt.anchor, name: dName, gloss: dGloss, fill: F.tone('dc').text, to: F.nearestClear([[D.x, D.y, D.r * dcAim(G, key)]]) }).grp;
    const tOpt = (out === 'ignore' && G.lab[`tGone${key}`]) || G.lab[`tFree${key}`];
    const tEnd = out === 'ignore' ? exitOf(D) : D.tAt;
    const tTxt = {
      ignore: ['Keeps searching', ['no match']],
      anergy: ['Anergic', G.name === 'compact' ? ['receptors kept'] : ['receptors kept', 'no IL-2: no division']],
      active: ['Activated T cell', St.pep === 'self' ? ['self-reactive'] : G.name === 'compact' ? [] : ['primed']],
      briefed: ['Activated T cell', St.pep === 'self' ? ['self-reactive'] : G.name === 'compact' ? [] : ['primed and instructed']],
    }[out];
    St.labT = F.label(E.free, { x: tOpt.x, y: tOpt.y, anchor: tOpt.anchor, name: tTxt[0], gloss: tTxt[1], fill: out === 'anergy' ? INK.type2 : F.tone('cd8').text, to: F.nearestClear([[tEnd[0], tEnd[1], G.rT * (out === 'ignore' ? 1 : 1.15)]]) }).grp;
    St.out = outcomeBlock(E, E.free, S, St.pep);
    F.setAlpha(St.labD, 1); F.setAlpha(St.labT, 0);
    St.D = D;
  }

  /** one fresh encounter, on its own timeline */
  function encounter(tl, St) {
    const { S, D } = St, T = E.T2, out = outcomeOf(S);
    if (!S.s1) {
      // no recognition: it touches, its receptor finds no fit, and it moves on
      const probe = F.polar(D.tAt[0], D.tAt[1], 5, D.normal);
      tl.to(T.w, { x: probe[0], y: probe[1], duration: 1.0, ease: MOVE }, 0);
      liftTo(tl, 1.4, 0.9, 0.4);
      liftTo(tl, 2.5, 1.4, 0.4);
      chip2To(tl, S.s2 ? 'silent' : 'off', 1.2);
      if (S.s3) cytoTo(tl, D, 1.1);
      verdictTo(tl, S, 1.4);
      const ex = exitOf(D);
      tl.to(T.w, { x: ex[0], y: ex[1], duration: 1.2, ease: MOVE }, 1.9);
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
    destroy() { free?.tl?.kill(); names.hide(); scenLine.remove(); },
  };
}
