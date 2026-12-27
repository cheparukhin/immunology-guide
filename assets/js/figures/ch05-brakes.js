// ch05-brakes · Figure 5.3 "Accelerators and brakes", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §2 A: this figure owns why brakes exist and how they work, with no drugs.
//
// Every state is one sheet in three parts: a cell-scale scene, one loupe into the contact where the
// brake acts (molecules at nm scale), and a fixed ledger of the four signals the T cell receives
// (TCR, CD28, CTLA-4, PD-1) over a net-activity bar, with the outcome counted under it.
//   Steps 1–4  the lymph node. A helper T cell docks on a dendritic cell: its receptor reads the
//              peptide on MHC II (signal 1) and CD28 binds B7 (signal 2); it divides into 8 copies.
//              CTLA-4 arrives beside three of the loupe's four CD28 and takes their B7 (6 of the
//              cell's 8), an arrow for each: those CD28 are drawn back, pale, and their "+" goes out;
//              then two CTLA-4–B7 pairs are pulled into the T cell, where the B7 is broken down (B7:
//              8 → 4). A regulatory T cell strips B7 too. Step 4 is the knockout (Normal mouse =
//              step 3): clones without a cap overflow the node, self-reactive ones among them, and
//              invade the organs laid open in a mouse seen from the side.
//   Steps 5–6  the tissue. A killer T cell kills one infected cell and releases interferon-gamma;
//              the tissue cells display PD-L1; at the second infected cell PD-1 binds PD-L1, its
//              "−" is held against the receptor's tails (⊣) and the net falls: the killer stays in
//              contact, but its signal is too weak to kill (no granule opens; 1 of 2 killed). PD-1 is
//              never shown changing contact time or motility: the evidence differs by setting. Step 6
//              is the knockout (Normal mouse = step 5): no PD-1, a granule opens into the cleft (as in
//              Figure 5.2), the second cell is killed and its healthy neighbours are stressed.
// CTLA-4 sends no "−" of its own here: it works by taking B7 from CD28, so in the loupe it carries
// no chip, and its ledger row holds the unsigned chip in its own ink (engaged, sending neither "+" nor
// "−") and, in place of a bar, a count of the B7 it holds (6 of 8) or has taken in (4), in the same
// ink; its effect on the signal shows as CD28's bar shrinking and its "+" going out. A
// dashed ring always means "no signal". The net is the sum of the rows' bars, so equal rows give an
// equal net. The node loupe shows half the contact: 4 of the 8 B7 the ledger counts, then 2 of the
// 4 left. The dendritic cell itself carries all 8, two of them in each T cell's contact, and loses 4 in step 3: both under the regulatory T
// cell and two free ones, so that at both scales the helper's CTLA-4 still holds B7.
// Captions are the draft's steps (content/drafts/05-t-cells.md), through the site stepper. Hover, tap
// or keyboard names any part (F.namer). Nothing moves on its own; steps are spring-eased tweens on
// the stepper's timeline, and reduced motion lands on end states.
// The mount draws the lymph node, its loupe and the ledger, what steps 1–3 show; the mouse without CTLA-4 and the tissue are
// drawn in idle time, or at once when a later step is asked for (shared/late.js).
import * as F from '../focus/index.js';
import { lateSteps } from './shared/late.js';

const ID = 'ch05-brakes';
const { INK, ROLE } = F;
const MOVE = F.EASE.move;

// ------------------------------------------------------------------ content (captions are the draft's)
const HUD = ['Lymph node · Days 0–2', 'Lymph node · Days 2–3', 'Lymph node · Days 3–5', 'Lymph node · Days 3–5', 'Tissue · Days 6–8', 'Tissue · Days 6–8'];
const HUD_KO = { 3: 'Lymph node · No CTLA-4', 5: 'Tissue · No PD-1' };
const CHIPS = {
  ko1: '<b>In mice born without CTLA-4,</b> many T cells, mostly helpers, activate against self and invade organs; death by 3–4 weeks. Losing CTLA-4 from Tregs alone is enough to cause fatal disease.',
  ko2: '<b>Mice without PD-1</b> develop autoimmunity too, but milder than without CTLA-4 (in one strain, a fatal disease of the heart muscle).',
};
const ROWS = [
  { key: 'tcr', name: 'TCR (signal 1)', sign: 1 },
  { key: 'cd28', name: 'CD28 (signal 2)', sign: 1 },
  { key: 'ctla4', name: 'CTLA-4', sign: 0 },   // unsigned: it takes B7 from CD28, sends nothing itself
  { key: 'pd1', name: 'PD-1', sign: -1 },
];
const STATUS = {
  tcr: { idle: 'no contact yet', node: 'reads the peptide', tissue: 'reads the viral peptide' },
  cd28: { idle: 'no contact yet', all: 'bound to all 8 B7', two: 'bound to 2 of 8 B7', left: 'bound to 2 of 4 B7 left', none: 'no B7 on these cells' },
  ctla4: { later: 'not made yet', grip: 'holds 6 of 8 B7', took: 'took 4 B7 inside', absent: 'absent', node: 'acts mainly in the node' },
  pd1: { tissue: 'acts mainly in tissue', bound: 'bound to PD-L1', absent: 'absent' },
};
// per ledger state: [chip, push or pull (0..1 of the half track), status]. The net activity (0..1)
// is the sum of the drawn bars, signed, times NET_K: equal rows always give an equal net. CTLA-4's
// value is not a bar but the share of the cell's 8 B7 it holds or has taken (sign 0: not in the net).
const METER = { grip: 'held', took: 'taken in' };   // its count's label, by status
const BAR = { tcr: 0.8, cd28: 0.8, pd1: 0.25 };   // CD28 bound to all 8 B7 = BAR.cd28; to 2 of 8 = a quarter
const NET_K = 0.55;
const led = (tcr, cd28, ctla4, pd1) => {
  const S = { tcr, cd28, ctla4, pd1 };
  S.net = NET_K * ROWS.reduce((sum, r) => sum + r.sign * S[r.key][1], 0);
  return S;
};
const LEDGER = {
  s0: led(['off', 0, 'idle'], ['off', 0, 'idle'], ['off', 0, 'later'], ['off', 0, 'tissue']),
  s1: led(['on', BAR.tcr, 'node'], ['on', BAR.cd28, 'all'], ['off', 0, 'later'], ['off', 0, 'tissue']),
  s2: led(['on', BAR.tcr, 'node'], ['on', BAR.cd28 / 4, 'two'], ['silent', 6 / 8, 'grip'], ['off', 0, 'tissue']),
  s3: led(['on', BAR.tcr, 'node'], ['on', BAR.cd28 / 4, 'left'], ['silent', 4 / 8, 'took'], ['off', 0, 'tissue']),
  ko1: led(['on', BAR.tcr, 'node'], ['on', BAR.cd28, 'all'], ['off', 0, 'absent'], ['off', 0, 'tissue']),
  s5a: led(['on', BAR.tcr, 'tissue'], ['off', 0, 'none'], ['off', 0, 'node'], ['off', 0, 'tissue']),
  s5: led(['on', BAR.tcr, 'tissue'], ['off', 0, 'none'], ['off', 0, 'node'], ['on', BAR.pd1, 'bound']),
  ko2: led(['on', BAR.tcr, 'tissue'], ['off', 0, 'none'], ['off', 0, 'node'], ['off', 0, 'absent']),
};
const ZONES = [{ to: 0.22, name: 'Resting' }, { to: 0.7, name: 'Active' }, { to: 1, name: 'Full throttle' }];

// name cards: a name and one to three short lines (functions are read when the card opens)
const NAMES = {
  dc: ['Dendritic cell', 'Brought a viral peptide from the infection. Shows it on MHC class II, with B7 beside it.'],
  helper: ['Helper T cell', 'Its receptor fits the peptide. Activated, it divides into a clone of identical cells.'],
  fol: ['B-cell follicle', 'Where B cells gather; T cells keep mostly outside it.'],
  clone: ['Copies of the helper T cell', 'Its clone: all carry the same receptor.'],
  treg: ['Regulatory T cell', 'Carries CTLA-4 all the time and strips B7 from dendritic cells, restraining other T cells.'],
  tregKO: ['Regulatory T cell', 'In this mouse it lacks CTLA-4 too, so it cannot strip B7 from dendritic cells.'],
  uncapped: ['Activated T cell', 'Without CTLA-4, on Tregs or on these cells, B7 stays plentiful and clones keep dividing.'],
  selfT: ['Self-reactive T cell', 'Its receptor fits a self peptide. Without CTLA-4, it activates too.'],
  lungs: ['Lungs', 'Invaded by self-reactive T cells in mice born without CTLA-4.'],
  heart: ['Heart', 'Invaded by self-reactive T cells in mice born without CTLA-4.'],
  liver: ['Liver', 'Invaded by self-reactive T cells in mice born without CTLA-4.'],
  pancreas: ['Pancreas', 'Invaded by self-reactive T cells in mice born without CTLA-4.'],
  tcr: ['T-cell receptor', 'Reads the peptide held by MHC: signal 1, the “+” above it.'],
  mhc2: ['MHC class II', 'The dendritic cell’s display molecule, holding a viral peptide.'],
  cd4: ['CD4', 'The co-receptor: binds the side of MHC class II and steadies the contact.'],
  cd8: ['CD8', 'The co-receptor: binds the side of MHC class I and steadies the contact.'],
  cd28: ['CD28', 'The accelerator. Bound to B7 it sends signal 2, a “+”; with no B7 it sends nothing.'],
  ctla4: ['CTLA-4', 'A brake, made after activation. It grips B7 far more tightly than CD28 and can pull it into the T cell.'],
  b7: ['B7', 'Two proteins, CD80 and CD86. CD28 and CTLA-4 bind both; CTLA-4 binds much more tightly.'],
  endo: ['Endosome', 'A vesicle inside the T cell, where B7 taken from the dendritic cell is broken down.'],
  killer: ['Killer T cell', 'An activated CD8 T cell: it kills infected cells and releases interferon-gamma.'],
  killerKO: ['Killer T cell', 'An activated CD8 T cell, here with no PD-1: nothing slows its attack.'],
  infected: ['Infected cell', 'Shows viral peptides on MHC class I.'],
  tissue: ['Tissue cell', 'Healthy, with no viral peptide on show. Interferon-gamma makes it display PD-L1.'],
  stressed: ['Tissue cell, stressed', 'Healthy, harmed by the attack. Without PD-1, self-reactive T cells escape too; autoimmunity follows over months.'],
  ifng: ['Interferon-gamma', 'A signal molecule from the killer. Nearby cells display PD-L1 and more MHC class I.'],
  pd1: ['PD-1', 'A brake on the T cell. Bound by PD-L1, it sends a “−” that damps the “+”.'],
  pdl1: ['PD-L1', 'PD-1’s partner, displayed when cells sense interferon-gamma.'],
  pdl1KO: ['PD-L1', 'PD-1’s partner, displayed when cells sense interferon-gamma. Here there is no PD-1 to bind.'],
  mhc1: ['MHC class I', 'Holds a viral peptide: what the killer’s receptor reads.'],
  gran: ['Granules', 'Perforin and granzymes, released across the gap: the target cell dies.'],
  where: ['A simplification', 'Each brake mostly works where shown, but also acts in the other place to some extent.'],
};

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 640 }, tablet: { w: 600, h: 704 }, compact: { w: 328, h: 968 } };

// The dendritic cell of each layout is the kit's, by its seed: one with an open flank for each T cell that docks on it.
//   help, treg  a T cell's seat: `at`, the angle of its contact on the dendritic cell; `dir`, the way it stands off
//   b7, mhc     the angles of its free B7 (4: with the 2 under each T cell, the 8 of the count) and free MHC II
function geom(name) {
  // loupe labels: { at: a named point, pos: [x, y] in the loupe's local units (or stage: [x, y]), anchor, gloss }
  if (name === 'compact') {
    return {
      name, narrow: true, pad: 16,
      led: { x: 16, title: 684, y0: 698, step: 44, chipR: 10, nameDx: 28, trackX: 236, trackW: 76 },
      net: { x: 16, y: 900, w: 296, h: 12 },
      note: [16, 958],
      out: { capsX: 16, capsY: 74, readX: 16, readY: 116, b7: { x: 133, y: 119, pitch: 22.1, s: 3 }, mini: [[154, 102], [192, 102]], miniR: 15 },
      node: {
        cap: { cx: 164, cy: 268, rx: 154, ry: 106, follicles: [180, 42] }, caps: [312, 146, 'end'],
        dc: { x: 108, y: 228, r: 30, arms: 4, seed: 97 }, gap: 15,
        help: { at: 105, dir: 99, r: 24 }, hFrom: [-18, 14], treg: { at: 22, dir: -4, r: 19 },
        b7: [-158, -72, -30, 156], b7Gone: [2, 3], mhc: [178, -94],
        clones: [[180, 184], [153, 190], [211, 187], [196, 211], [241, 197], [229, 222], [266, 214]], cR: 12,
        ko: { n: 24, r: 10, x0: 14, x1: 314, y0: 166, y1: 370, spill: null, seed: 7 },
        body: { x: 166, y: 572, s: 0.98 }, koArrow: null,
        lab: {
          dc: { x: 16, y: 146, gloss: [], deg: -112 },
          clones1: { x: 138, y: 146, gloss: [] }, clones3: { x: 138, y: 146, gloss: [] },
          treg: { x: 178, y: 282, gloss: ['strips B7 too'] },
          tregKO: { x: 92, y: 398, gloss: ['no CTLA-4 either: B7 not stripped'] },
          uncapped: { x: 16, y: 146, gloss: [] }, selfR: null,
          organsT: [16, 446, 'start'], lungs: [203, 506, 'middle'], heart: [274, 636, 'start'], liver: [172, 652, 'middle'], pancreas: [102, 506, 'middle'],
        },
      },
      nl: {
        cx: 164, cy: 490, r: 154, s: 3.7, half: 142, yTf: -20, endoY: -84, endoR: 19, ringR: 17, sigR: 8, src: 15,
        capsT: [0, -126], capsD: [0, 133],
        lab: {
          tcr: { at: 'tcr', pos: [-14, -92], anchor: 'end', name: 'Receptor', gloss: ['with CD4: signal 1'] },
          cd28a: { at: 'cd28:2', pos: [32, -100], gloss: ['binds B7:', 'signal 2'] },
          b7a: { at: 'b7:2', pos: [34, 85], gloss: ['binds CD28'] },
          pep: { at: 'pep', pos: [-2, 85], anchor: 'end', name: 'Peptide', gloss: ['on MHC II'] },
          ctla4a: { at: 'ctla4:1', pos: [-6, -100], anchor: 'end', gloss: ['grips B7', 'tighter'] },
          cd28b: { at: 'cd28:3', pos: [106, 85], anchor: 'end', gloss: ['its B7 taken'] },
          endo: { at: 'endo:1', pos: [0, -98], anchor: 'middle', gloss: ['broken down'] },
          b7b: { at: 'b7:2', pos: [24, 85], gloss: ['half are gone'] },
        },
        note: [164, 661],
      },
      tis: {
        cells: [[4, 258, 27], [60, 246, 28], [117, 259, 28], [174, 255, 28], [232, 243, 30], [292, 257, 28], [346, 246, 27]], A: 1, B: 4,
        kR: 22, gap: 18, dir: -112, ground: [-20, 238, 348, 304],
        ifn: [[122, 206], [148, 190], [90, 208], [72, 188], [256, 182], [274, 203]], ifnKO: [[40, 204], [316, 186], [172, 204]],
        lab: {
          ifn: { x: 16, y: 146, gloss: ['from the killer: raises PD-L1'], to: 1 },
          killedA: { x: 40, y: 320, gloss: [] }, spared: { x: 256, y: 320, anchor: 'end', gloss: [] },
          killedB: { x: 236, y: 320, anchor: 'end', gloss: [] }, neigh: { x: 239, y: 146, name: 'Neighbors', gloss: ['stressed'], cell: 5, sign: true },
        },
      },
      tl: {
        cx: 164, cy: 498, r: 154, s: 4.8, yTf: -22, xP: -68, xT: 56, ringR: 21, sigR: 8, src: 12,
        gran: { x: -36, rx: 82, ry: 21, lean: -74, to: [-20, -85] },
        capsT: [0, -130], capsD: [0, 138],
        lab: {
          rcpt: null,
          fb: { at: 'pd1', pos: [-70, -109], gloss: ['binds PD-L1: a “−” signal', 'that slows the attack'] },
          pdl1a: { at: 'pdl1', pos: [-44, 101], gloss: ['raised by IFN-γ'] },
          pdl1b: { at: 'pdl1', pos: [-44, 101], gloss: ['nothing to bind'] },
          gran: { at: 'wall', pos: [16, -109], gloss: ['releases perforin', 'and granzymes'] },
        },
      },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: true, pad: 24,
      led: { x: 24, title: 482, y0: 498, step: 50, chipR: 10, nameDx: 28, trackX: 222, trackW: 88 },
      net: { x: 344, y: 504, w: 232, h: 14 },
      note: [344, 568, ['Simplified: each brake', 'acts mostly where shown']],
      out: { capsX: 344, capsY: 612, readX: 344, readY: 656, b7: { x: 452, y: 660, pitch: 15.25, s: 2.8 }, mini: [[494, 640], [536, 640]], miniR: 16 },
      node: {
        cap: { cx: 150, cy: 262, rx: 130, ry: 158, follicles: [165, 45] }, caps: [286, 92, 'end'],
        dc: { x: 146, y: 288, r: 40, arms: 4, seed: 42 }, gap: 17,
        help: { at: -51, dir: -82, r: 28 }, hFrom: [58, -44], treg: { at: 112, dir: 106, r: 24 },
        b7: [150, 167, -160, 66], b7Gone: [1, 3], mhc: [30],
        clones: [[45, 244], [57, 197], [93, 161], [138, 143], [184, 148], [224, 174], [99, 206]], cR: 15,
        ko: { n: 24, r: 12, x0: 22, x1: 280, y0: 104, y1: 420, spill: null, seed: 7 },
        body: { x: 448, y: 282, s: 0.84 }, koArrow: [[276, 180], [298, 166], [326, 172]],
        lab: {
          dc: { x: 24, y: 440, gloss: ['presents the peptide'], deg: 172, from: [60, 424] },
          clones1: { x: 24, y: 76, gloss: ['dividing'] }, clones3: { x: 24, y: 76, gloss: ['leveling off'] },
          treg: { x: 176, y: 440, gloss: ['strips B7 too'] },
          tregKO: { x: 176, y: 440, gloss: ['no CTLA-4 either: B7 not stripped'] },
          uncapped: { x: 24, y: 76, gloss: ['mostly helpers'] }, selfR: { x: 412, y: 440, gloss: ['activated too'] },
          organsT: [448, 128, 'middle'], lungs: [478, 208, 'middle'], heart: [540, 352, 'start'], liver: [452, 378, 'middle'], pancreas: [402, 208, 'middle'],
        },
      },
      nl: {
        cx: 440, cy: 248, r: 152, s: 3.7, half: 140, yTf: -20, endoY: -84, endoR: 19, ringR: 17, sigR: 8, src: 18,
        capsT: [0, -124], capsD: [0, 132],
        lab: {
          tcr: { at: 'tcr', pos: [-14, -92], anchor: 'end', name: 'Receptor', gloss: ['with CD4: signal 1'] },
          cd28a: { at: 'cd28:2', pos: [32, -98], gloss: ['binds B7:', 'signal 2'] },
          b7a: { at: 'b7:2', pos: [34, 85], gloss: ['binds CD28'] },
          pep: { at: 'pep', pos: [-2, 85], anchor: 'end', name: 'Peptide', gloss: ['on MHC II'] },
          ctla4a: { at: 'ctla4:1', pos: [-6, -98], anchor: 'end', gloss: ['grips B7', 'tighter'] },
          cd28b: { at: 'cd28:3', pos: [106, 85], anchor: 'end', gloss: ['its B7 taken'] },
          endo: { at: 'endo:1', pos: [0, -98], anchor: 'middle', gloss: ['broken down'] },
          b7b: { at: 'b7:2', pos: [24, 85], gloss: ['half are gone'] },
        },
        note: [440, 420],
      },
      tis: {
        cells: [[-6, 354, 33], [62, 340, 34], [132, 356, 34], [200, 352, 33], [270, 336, 36], [340, 354, 34], [408, 342, 34], [476, 355, 34], [544, 342, 34], [610, 355, 33]], A: 1, B: 4,
        kR: 27, gap: 22, dir: -112, ground: [-20, 330, 620, 446],
        ifn: [[176, 292], [142, 262], [184, 230], [106, 288], [300, 246], [336, 290]], ifnKO: [[64, 270], [250, 202], [374, 298], [28, 298]],
        lab: {
          ifn: { x: 24, y: 172, gloss: ['from the killer', 'raises PD-L1 and MHC I'], to: 1 },
          killedA: { x: 24, y: 420, gloss: ['first infected cell'] }, spared: { x: 226, y: 420, gloss: ['signal too weak to kill'] },
          killedB: { x: 226, y: 420, gloss: [] }, neigh: { x: 576, y: 420, anchor: 'end', gloss: ['self-reactive T cells', 'go unchecked too'] },
        },
      },
      tl: {
        cx: 446, cy: 172, r: 128, s: 3.9, yTf: -21, xP: -56, xT: 47, ringR: 18, sigR: 7, src: 14,
        gran: { x: -27, rx: 58, ry: 17, lean: -54, to: [-66, -92] },
        capsT: [6, -106], capsD: [0, 114],
        lab: {
          rcpt: { at: 'tcr', pos: [-40, -85], from: [62, -63], gloss: ['reads the viral peptide'] },
          rcptKO: { at: 'tcr', pos: [-2, -83], from: [62, -60], name: 'Receptor', gloss: ['reads the peptide'] },   // beside the open granule
          fb: { at: 'pd1', stage: [298, 76], anchor: 'end', gloss: ['binds PD-L1: a “−”', 'that slows the attack'] },
          pdl1a: { at: 'pdl1', pos: [-38, 78], gloss: ['raised by IFN-γ'] },
          pdl1b: { at: 'pdl1', pos: [-38, 78], gloss: ['nothing to bind'] },
          gran: { at: 'wall', stage: [298, 76], anchor: 'end', gloss: ['releases perforin', 'and granzymes'] },
        },
      },
    };
  }
  return {
    name, narrow: false, pad: 24,
    led: { x: 836, title: 92, y0: 114, step: 58, chipR: 11, nameDx: 30, trackX: 1024, trackW: 104 },
    net: { x: 836, y: 378, w: 292, h: 14 },
    note: [836, 448],
    out: { capsX: 836, capsY: 494, readX: 836, readY: 540, b7: { x: 958, y: 545, pitch: 21, s: 3.2 }, mini: [[1004, 524], [1050, 524]], miniR: 18 },
    node: {
      cap: { cx: 190, cy: 362, rx: 166, ry: 240, follicles: [-35, 150, 45] }, caps: [190, 630, 'middle'],
      dc: { x: 194, y: 380, r: 52, arms: 4, seed: 42 }, gap: 21,
      help: { at: -51, dir: -82, r: 36 }, hFrom: [84, -62], treg: { at: 112, dir: 106, r: 30 },
      b7: [150, 167, -160, 66], b7Gone: [1, 3], mhc: [30],
      clones: [[58, 304], [74, 248], [110, 202], [160, 174], [216, 174], [268, 202], [130, 256]], cR: 19,
      ko: { n: 26, r: 15, x0: 30, x1: 466, y0: 128, y1: 598, spill: [372, 462, 262, 506], seed: 7 },
      body: { x: 646, y: 380, s: 1.08 }, koArrow: [[398, 246], [452, 236], [498, 284]],
      lab: {
        dc: { x: 36, y: 380, gloss: ['presents', 'the peptide'], deg: -177 },
        clones1: { x: 24, y: 92, gloss: ['dividing'] }, clones3: { x: 24, y: 92, gloss: ['leveling off'] },
        treg: { x: 126, y: 542, gloss: ['strips B7 too'] },
        tregKO: { x: 126, y: 542, gloss: ['no CTLA-4 either:', 'B7 not stripped'] },
        uncapped: { x: 24, y: 92, gloss: ['mostly helpers'] }, selfR: { x: 384, y: 552, gloss: ['activated too'] },
        organsT: [642, 204, 'middle'], lungs: [688, 290, 'middle'], heart: [768, 462, 'start'], liver: [650, 498, 'middle'], pancreas: [588, 290, 'middle'],
      },
    },
    nl: {
      cx: 596, cy: 346, r: 220, s: 5, half: 199, yTf: -32, endoY: -120, endoR: 29, ringR: 23, sigR: 10, src: 23,
      capsT: [0, -186], capsD: [0, 178],
      lab: {
        tcr: { at: 'tcr', pos: [-18, -140], anchor: 'end', gloss: ['signal 1'] },
        cd4: { at: 'cd4', pos: [16, 112], gloss: ['steadies', 'the contact'] },
        cd28a: { at: 'cd28:2', pos: [48, -140], gloss: ['binds B7: signal 2'] },
        b7a: { at: 'b7:2', pos: [100, 112], gloss: ['binds CD28'] },
        pep: { at: 'pep', pos: [-4, 112], anchor: 'end', name: 'Viral peptide', gloss: ['on MHC class II'] },
        ctla4a: { at: 'ctla4:1', pos: [-8, -140], anchor: 'end', gloss: ['grips B7 tighter'] },
        cd28b: { at: 'cd28:3', pos: [92, 112], gloss: ['its B7 taken'] },
        endo: { at: 'endo:1', pos: [0, -140], anchor: 'middle', gloss: ['broken down inside'] },
        b7b: { at: 'b7:2', pos: [68, 112], gloss: ['half are gone'] },
      },
      note: [596, 590],
    },
    tis: {
      cells: [[66, 502, 51], [164, 523, 50], [264, 516, 50], [370, 498, 54], [475, 521, 51], [577, 502, 51], [679, 519, 50]], A: 0, B: 3,
      kR: 44, gap: 37, dir: -112, ground: [-20, 498, 806, 660],
      ifn: [[222, 412], [186, 372], [240, 340], [130, 410], [422, 388], [462, 414]], ifnKO: [[92, 376], [330, 296], [520, 408], [44, 408], [266, 290]],
      lab: {
        ifn: { x: 78, y: 296, gloss: ['from the killer', 'raises PD-L1 and MHC I'], to: 1 },
        killedA: { x: 40, y: 598, gloss: ['first infected cell'] }, spared: { x: 312, y: 598, gloss: ['signal too weak to kill'] },
        killedB: { x: 312, y: 598, gloss: ['second infected cell'] }, neigh: { x: 540, y: 598, gloss: ['self-reactive T cells go unchecked too'] },
      },
    },
    tl: {
      cx: 632, cy: 226, r: 180, s: 5.8, yTf: -20, xP: -84, xT: 66, ringR: 25, sigR: 10, src: 18,
      gran: { x: -26, rx: 84, ry: 23, lean: -76, to: [-92, -128] },
      capsT: [20, -147], capsD: [0, 161],
      lab: {
        rcpt: { at: 'tcr', pos: [4, -112], from: [92, -88], gloss: ['reads the viral peptide'] },
        rcptKO: { at: 'tcr', pos: [30, -112], from: [92, -88], gloss: ['reads the peptide'] },   // beside the open granule
        fb: { at: 'pd1', stage: [286, 118], gloss: ['binds PD-L1: a “−” signal', 'that slows the attack'] },
        pdl1a: { at: 'pdl1', pos: [-56, 121], gloss: ['raised by IFN-γ'] },
        pdl1b: { at: 'pdl1', pos: [-56, 121], gloss: ['nothing to bind'] },
        gran: { at: 'wall', stage: [312, 110], gloss: ['releases perforin', 'and granzymes'] },
      },
    },
  };
}

// which in-stage labels each state shows (where a layout has a knockout's own version, keyed …KO, that one)
const LABELS = {
  s0: [],
  s1: ['dc', 'clones1', 'treg1', 'tcr', 'cd4', 'pep', 'cd28a', 'b7a'],
  s2: ['dc', 'clones1', 'treg1', 'ctla4a', 'cd28b'],
  s3: ['dc', 'clones3', 'treg', 'endo', 'b7b'],
  ko1: ['uncapped', 'selfR', 'tregKO', 'organsT', 'lungs', 'heart', 'liver', 'pancreas'],
  s5: ['ifn', 'killedA', 'spared', 'rcpt', 'fb', 'pdl1a'],
  ko2: ['ifn', 'killedA', 'killedB', 'neigh', 'rcpt', 'gran', 'pdl1b'],
};

const STYLE = `
[data-figure="${ID}"] .fk-label.is-off { opacity: 0 !important; }
[data-figure="${ID}"] .br-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-3) var(--s-5); width: 100%; }
[data-figure="${ID}"] .br-bar[hidden], [data-figure="${ID}"] .br-bar [hidden] { display: none !important; }
[data-figure="${ID}"] .br-chip { flex: 1 1 100%; margin: 0; padding: 0.65rem 0.85rem; border-radius: var(--r-md, 10px); background: var(--surface); box-shadow: inset 0 0 0 1px var(--rule); border-left: 3px solid var(--c-inhibit); font: 500 var(--text-xs)/1.5 var(--font-ui); color: var(--ink-2); }
[data-figure="${ID}"] .br-chip b { color: var(--ink); font-weight: 650; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .br-bar .segmented { flex: 1 1 100%; }
  [data-figure="${ID}"] .br-bar .segmented__track { width: 100%; }
  [data-figure="${ID}"] .br-bar .segmented__opt { flex: 1 1 0; justify-content: center; height: 2.75rem; }
}
`;

// ------------------------------------------------------------------ parts at cell scale
// The molecules of a contact stand at cell scale as they do in its loupe: in a frame laid across the gap, at the
// scale that makes the gap SYN.gap nm wide. They are drawn before the cells they grow from, so that their feet lie
// under the membranes.
const BARE = { labels: false, th: 7 };   // no domain names; the helix long enough to reach under a curved membrane
/** a frame at (x, y) whose +y runs along the screen angle a */
const frame = (p, x, y, a) => F.g(p, { transform: `translate(${F.fx(x)},${F.fx(y)}) rotate(${F.fx(a - 90)})` });

/**
 * A T cell's seat on a cell already drawn: it stands `gap` off the highest point of the surface under it, pressed flat.
 * → { x, y (its centre), up (the way its receptors point), face (its flat side's distance), mid (the middle of the
 *     gap), s, frame(p): +y toward the other cell, 0 the gap's middle, floor(u): that cell's surface at u }
 */
function seatOn(cell, { at, dir, r }, gap) {
  const c = Math.cos(dir * F.D2R), n = Math.sin(dir * F.D2R), [px, py] = cell.edge(at), surf = [];
  for (let k = -44; k <= 44; k += 4) { const [ex, ey] = cell.edge(at + k), h = (ex - px) * c + (ey - py) * n; if (h < 0.4 * r) surf.push([(ey - py) * c - (ex - px) * n, h]); }
  const high = (u) => surf.reduce((m, q) => (Math.abs(q[0] - u) < Math.abs(m[0] - u) ? q : m))[1];
  const top = Math.max(...surf.filter((q) => Math.abs(q[0]) < 0.6 * r).map((q) => q[1]));
  const off = (d) => [px + c * d, py + n * d], face = r * 0.86, mid = off(top + gap / 2), [x, y] = off(top + gap + face);
  return { x, y, r, dir, up: dir + 180, face, mid, gap, s: gap / F.SYN.gap, frame: (p) => frame(p, mid[0], mid[1], dir + 180), floor: (u) => gap / 2 + top - high(u) };
}
/** a T cell in its seat, pressed flat toward the contact, its clear cytoplasm there */
const seated = (p, q, o) => F.tCell(p, { x: q.x, y: q.y, r: q.r, polarity: q.up, hof: q.up, flat: { ang: q.up, d: q.face }, ...o });
/** a molecule of the T cell's (from above the gap), or of the other cell's (its helix reaching the surface under it), at u along the contact */
const fromT = (fr, q, key, u, o = {}) => F[key](fr, { x: u, y: -q.gap / 2, s: q.s, dir: 1, ...BARE, ...o });
const fromCell = (fr, q, key, u, o = {}) => F[key](fr, { x: u, y: q.gap / 2, s: q.s, dir: -1, ...BARE, th: 5 + Math.max(0, q.floor(u) - q.gap / 2) / q.s, ...o });

/**
 * A mouse seen from the side, the four organs of the caption laid open in it, as an anatomical plate: pale, a ground
 * for the T cells that invade it. → { grp, g: { lungs, heart, liver, pancreas }, pt(u, v) } in its own units (about
 * 300 long and 150 high, centred on the body)
 */
function mouse(p, { x, y, s = 1 }) {
  const I = F.I, at = ([u, v]) => [x + u * s, y + v * s], ch = (pts, closed = true) => I.spline(pts.map(at), closed, 0.5);
  const skin = F.quiet(F.CELL.healthy.cyt, 0.5), rose = F.CELL.endothelium.cyt, ink = F.inkAt(0.62), inner = F.innerInk(F.CELL.healthy.cyt, 0.6);
  const grp = F.g(p, { class: 'br-mouse' });
  const G = 'class="fk-ground"';
  const part = (to, chain, set, { depth = 5, w = 1.5, line = ink, shade = 0.6 } = {}) => F.put(to, `<path ${G} d="${I.toD(chain, 1)}" fill="${set.base}"/>${depth ? `<path ${G} d="${I.halfTone([chain], I.LIGHT, depth * s)}" fill="${set.deep}" fill-rule="evenodd" opacity="${shade}"/>` : ''}<path class="fk-pen fk-ground" d="${I.ring([chain], w, I.LIGHT, 1, 0.62, 1.5)}" fill="${line}" fill-rule="evenodd"/>`);
  const plain = (to, d, fill) => F.el('path', { d, fill, class: 'fk-ground' }, to);
  const hair = (to, pts, w0, w1, c = inner) => plain(to, I.stroke(ch(pts, false), w0, w1, null, 1), c);
  // the tail along the ground; the far feet and ear; the near feet; the body; the near ear
  const far = { ...skin, base: F.mix(skin.base, skin.deep, 0.45) };
  const tail = ch([[-112, 26], [-134, 40], [-148, 60], [-138, 78], [-108, 84], [-70, 82], [-34, 86]], false);
  plain(grp, I.stroke(tail, 11 * s, 2.2, null, 1), ink);
  plain(grp, I.stroke(tail, 11 * s - 2.4, 0.5, null, 1), F.mix(skin.base, rose.base, 0.4));
  part(grp, ch([[-74, 48], [-70, 62], [-50, 66], [-34, 66], [-30, 62], [-44, 58], [-52, 46]]), far, { depth: 0 });
  part(grp, ch([[70, 40], [74, 56], [74, 65], [88, 66], [93, 62], [85, 57], [84, 40]]), far, { depth: 0 });
  part(grp, ch([[96, -20], [98, -42], [110, -50], [120, -40], [116, -20]]), far, { depth: 0 });
  part(grp, ch([[-110, 40], [-108, 58], [-96, 66], [-74, 68], [-54, 68], [-50, 63], [-62, 59], [-80, 55], [-84, 40]]), skin, { depth: 2.5 });
  part(grp, ch([[48, 40], [54, 56], [54, 66], [70, 68], [76, 64], [68, 58], [66, 40]]), skin, { depth: 2.5 });
  part(grp, ch([[151, 14], [142, 3], [128, -8], [113, -18], [97, -25], [80, -30], [60, -37], [34, -48], [4, -57], [-28, -61], [-60, -57], [-90, -42], [-111, -16], [-120, 14], [-115, 40], [-96, 54], [-66, 57], [-28, 59], [14, 57], [48, 51], [76, 43], [100, 34], [122, 30], [140, 25], [150, 20]]), skin, { depth: 9, w: 1.9 });
  part(grp, ch([[82, -26], [70, -38], [70, -54], [84, -62], [99, -54], [102, -38], [95, -26]]), skin, { depth: 3 });
  plain(grp, I.toD(ch([[84, -31], [76, -41], [77, -52], [86, -56], [95, -50], [96, -39], [91, -31]]), 1), F.mix(skin.base, rose.base, 0.55));
  // eye, nose, whiskers; the haunch and the shoulder
  const [ex, ey] = at([121, -2]);
  F.el('circle', { cx: ex, cy: ey, r: 3.6 * s, fill: ink, class: 'fk-ground' }, grp);
  F.el('circle', { cx: ex - 1.2 * s, cy: ey - 1.3 * s, r: 1.1 * s, fill: INK.paper, class: 'fk-ground' }, grp);
  plain(grp, I.toD(ch([[152, 14], [147, 10], [144, 14], [148, 19]]), 1), F.mix(ink, rose.deep, 0.5));
  for (const q of [[[136, 15], [131, 27], [122, 40]], [[139, 16], [138, 30], [134, 44]], [[142, 17], [145, 30], [147, 41]]]) hair(grp, q, 0.9, 0.4);
  hair(grp, [[-58, 55], [-46, 38], [-46, 14], [-60, -8]], 1.5, 0.5);
  hair(grp, [[62, 46], [50, 34], [46, 24]], 1.2, 0.4);
  const g = {};
  const organ = (key, set, pts, folds, depth = 4) => {
    const q = F.quiet(set, 0.72);
    g[key] = F.g(grp, { 'data-organ': key });
    part(g[key], ch(pts), q, { depth, w: 1.3, line: F.innerInk(q, 0.9), shade: 0.7 });
    for (const l of folds) hair(g[key], l, 1, 0.5, F.innerInk(q, 0.8));
  };
  organ('lungs', rose, [[78, -8], [70, -24], [50, -35], [24, -40], [2, -32], [-4, -22], [10, -16], [24, -6], [34, 6], [54, 8], [70, 4]], [[[44, -34], [40, -18], [44, 4]], [[24, -39], [26, -22], [20, -11]]]);
  organ('liver', { ...F.MUSCLE, base: F.mix(F.MUSCLE.base, F.MUSCLE.deep, 0.55) }, [[8, -14], [22, -2], [32, 14], [31, 34], [18, 47], [-6, 50], [-26, 42], [-32, 26], [-22, 12], [-12, -2], [-2, -13]], [[[16, 2], [10, 20], [14, 43]], [[-8, 4], [-6, 22], [-16, 42]]]);
  organ('heart', F.BLOOD, [[50, 12], [60, 10], [70, 12], [77, 20], [73, 31], [62, 39], [51, 36], [45, 25]], [[[64, 12], [62, 24], [54, 35]]]);
  organ('pancreas', F.COLLAGEN, [[-24, -16], [-18, -9], [-24, -1], [-34, 1], [-41, 7], [-51, 6], [-58, 12], [-70, 12], [-80, 5], [-79, -4], [-70, -7], [-62, -6], [-56, -13], [-46, -12], [-40, -19], [-30, -20]], [[[-34, -12], [-38, -4]], [[-50, -9], [-52, 1]], [[-66, -3], [-65, 7]]], 3);
  return { grp, g, pt: (u, v) => at([u, v]) };
}
/** where the self-reactive T cells sit in each organ: [u, v, r] in the mouse's units */
const INVADED = { lungs: [[62, -10, 7.4], [36, -24, 7.8], [12, -31, 6.6]], heart: [[55, 20, 6.4], [66, 31, 6]], liver: [[11, 6, 7.6], [18, 30, 7.8], [-10, 34, 7], [-16, 14, 6.2]], pancreas: [[-33, -9, 6.6], [-53, -1, 6], [-71, 3, 6.4]] };

/** B7 taken into the T cell, in a vesicle of its own membrane: its two domains come apart, crumbs of them about */
function b7Endosome(p, { x, y, r, small = false }) {
  const grp = F.g(p, { class: 'br-endosome' }), th = small ? 0 : Math.max(4, r * 0.2), ring = Array.from({ length: 24 }, (_, i) => F.polar(x, y, r - th / 2, i * 15));
  const crumb = (cx, cy, q, k) => F.solid(grp, F.I.toD(F.I.polar(cx, cy, (t) => q * (1 + 0.16 * Math.sin(2 * t + k) + 0.1 * Math.sin(3 * t + k * 2)), 9), 2), 'b7', { size: 2 * q, line: true, lw: 0.8 });
  F.el('circle', { cx: x, cy: y, r: r - th / 2, fill: INK.paper, ...(small ? { stroke: F.tone('cd4').line, 'stroke-width': 1 } : {}) }, grp);
  if (small) { crumb(x - r * 0.24, y + r * 0.1, r * 0.4, 1); crumb(x + r * 0.42, y - r * 0.3, r * 0.24, 3); return { grp }; }
  F.membranePath(grp, ring, th, F.membraneTone('cd4', 'subject'), { closed: true, level: 'bands' });
  const k = r * 0.135;
  F.igDomain(grp, { cx: x - r * 0.27, cy: y - r * 0.12, w: 2.6 * k, h: 4 * k, role: 'b7', rot: -24, variant: 1, lw: 1.1 });
  F.igDomain(grp, { cx: x + r * 0.3, cy: y + r * 0.2, w: 2.5 * k, h: 3.4 * k, role: 'b7', rot: 38, variant: 2, lw: 1.1 });
  for (const [u, v, q] of [[0.26, -0.4, 0.09], [-0.2, 0.48, 0.1], [0.5, -0.2, 0.06]]) crumb(x + u * r, y + v * r, Math.max(1.6, q * r), u * 9);
  return { grp };
}

/** a receptor's "+": its signal rises from its tails, at y0, to a chip of radius r in the cell at yc; s: px per nm */
function plusAt(p, { x, y0, yc, r, s }) {
  F.arrow(p, [[x, y0], [x, yc + r + 2]], { color: ROLE.go.lit, w: Math.max(1.4, 0.16 * s), head: Math.max(4, 0.42 * s), solidHead: true });
  F.chip(p, { x, y: yc, r, sign: 1, state: 'on' });
}

/** the places along a contact of the molecules named, left to right in 2 * half px, with equal air between them (WIDE: their
 *  widths, nm), and px of room after the receptor, for CD4 */
const WIDE = { cd28: 8, ctla4: 6.9, tcr: 10.8 };
function placesOf(order, half, s, after) {
  const air = (2 * half - after - order.reduce((n, k) => n + WIDE[k] * s, 0)) / (order.length - 1);
  let x = -half;
  return order.map((k) => { const w = WIDE[k] * s, c = x + w / 2; x += w + air + (k === 'tcr' ? after : 0); return c; });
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
  const clock = ctx.ui.clock({ value: HUD[0], corner: 'top-left' });

  let E = null;            // the drawing's elements (refilled by draw())
  let stepper = null;
  let ko1 = true, ko2 = true;   // the knockouts steps 4 and 6 show ("opens on No …")
  let unlocked = false;

  const names = F.namer(ctx, { chars: 40, onChange: (rec) => { if (E) stepBack(E.root, E.labs.querySelectorAll('.fk-label'), rec && (typeof rec.name === 'function' ? rec.name() : rec.name)); } });
  const nameOf = (key, fill, extra = {}) => ({ kind: key, fill, name: NAMES[key][0], gloss: NAMES[key][1], ...extra });
  // on a phone a card's lines run nearly the plate's width, so that it stands a line or two lower and hides less
  const across = (key, L, n = 52) => (L.name === 'compact' ? { gloss: F.wrap(NAMES[key][1], n) } : {});

  // ================================================================ drawing
  function* draw(root, L) {
    late.begin(root);
    const G = geom(L.name);
    const e = { root, G, L, labels: {} };
    e.nodeG = F.g(root, { class: 'br-scene-node' });
    e.tisG = F.g(root, { class: 'br-scene-tissue' });
    e.nlG = F.g(root, { class: 'br-loupe-node' });
    e.tlG = F.g(root, { class: 'br-loupe-tissue' });
    e.read = F.g(root, { class: 'br-readouts' });
    e.labs = F.g(root, { class: 'br-labels' });
    yield* drawNode(e);
    yield;
    drawNodeLoupe(e);
    yield;
    drawLedger(e);
    drawOutcomes(e);
    inParts(4, tissueParts(e));
    return e;
  }
  /** a part of step i (from 0) drawn a piece at a time: gen yields between them */
  function inParts(i, gen) {
    const next = () => { if (!gen.next().done) late.at(i, next); };
    late.at(i, next);
  }
  function* tissueParts(e) {
    yield* drawTissue(e);
    yield;
    drawTissueLoupe(e);
    yield;
    drawKilled(e);
  }

  /** a step label: drawn once, hidden, shown by the states that list it */
  function stepLabel(e, key, p, opts) {
    if (!opts) return null;
    const lb = e.labBatch ? e.labBatch.add(p, opts) : F.label(p, opts);   // in a batch: measured at its end()
    F.setAlpha(lb.grp, 0);
    e.labels[key] = lb.grp;
    return lb;
  }

  // ---------------------------------------------------------------- the lymph node (steps 1–4)
  function* drawNode(e) {
    const { G } = e, N = G.node, p = e.nodeG;
    const back = F.g(p);
    e.nlCone = F.g(p);   // the loupe's two lines, behind the cells
    const under = F.g(p), cells = F.g(p), front = F.g(p);
    e.capsule = F.lymphNode(back, { fr: 0.17, cells: 'stipple', ...N.cap });
    for (const f of e.capsule.follicles) names.add(F.el('circle', { cx: f.x, cy: f.y, r: f.r * 0.92, fill: 'transparent', class: 'fk-ground' }, back), nameOf('fol', F.tone('bCell').text));
    e.capsLN = F.caps(front, N.caps[0], N.caps[1], 'Lymph node', { anchor: N.caps[2], fill: F.tone('lymph').text });

    // the dendritic cell, and the seats of the two T cells docked on its open flanks
    const D = N.dc;
    const dcW = F.g(cells);
    const dc = F.dendritic(dcW, { x: D.x, y: D.y, r: D.r, arms: D.arms, seed: D.seed, state: 'mature', emph: 'subject' });
    e.dc = dc;
    const H = seatOn(dc, N.help, N.gap), R = seatOn(dc, N.treg, N.gap), side = 0.5 * N.help.r, sideR = 0.27 * N.treg.r;
    names.add(dcW, nameOf('dc', F.tone('dc').text));
    yield;
    // its molecules, their feet under it: 8 B7, two in each contact and four free, and MHC II with the foreign peptide
    const b7 = (u, q) => { const w = q.frame(F.g(under)); fromCell(w, q, 'b7', u); return w; };
    const free = (deg, key, o = {}) => { const [x, y, n] = dc.edge(deg), w = F.g(under); F[key](frame(w, x, y, n), { x: 0, y: -1, s: H.s, dir: 1, ...BARE, ...o }); return w; };
    const m2 = fromCell(H.frame(under), H, 'mhc2', 0, { peptide: 'foreign' });
    for (const a of N.mhc) { const [x, y, n] = dc.edge(a, 0.4); F.mhcPin(under, { x, y, ang: n, len: Math.max(2.8, 3.4 * H.s), r: Math.max(2.3, 2.2 * H.s), role: 'hot', cls: 2 }); }
    e.dcB7 = [b7(-side, H), b7(side, H), b7(-sideR, R), b7(sideR, R), ...N.b7.map((a) => free(a, 'b7'))];
    e.dcGone = [2, 3, ...N.b7Gone.map((k) => 4 + k)].map((k) => e.dcB7[k]);   // step 3: those under the regulatory T cell, and two of the free ones

    // the helper T cell: naive as it arrives, activated once docked; its receptor between two CD28, one of which gives
    // way to CTLA-4
    e.dock = [H.x, H.y]; e.contact = H.mid;
    e.hWrap = F.g(cells);
    const hm = H.frame(e.hWrap);
    e.hCd28 = F.g(hm); e.hCtla4 = F.g(hm);
    fromT(e.hCd28, H, 'cd28', -side); fromT(e.hCtla4, H, 'ctla4', -side); fromT(hm, H, 'cd28', side);
    fromT(hm, H, 'tcr', 0);
    e.hNaive = seated(e.hWrap, H, { kind: 'cd4', state: 'naive', seed: 2 }).grp;
    e.hAct = F.g(e.hWrap);
    const hAct = seated(e.hAct, H, { kind: 'cd4', state: 'activated', seed: 5 });
    const vesicle = (host, cell, deg, k) => { const w = F.g(host), [x, y] = F.polar(cell.x, cell.y, cell.r * k, deg); b7Endosome(w, { x, y, r: Math.max(4, cell.r * 0.17), small: true }); return w; };
    e.taken = [vesicle(e.hAct, hAct, H.up - 58, 0.62)];
    names.add(e.hWrap, nameOf('helper', F.tone('cd4').text));

    // the peptide between the receptor and MHC II, small as it is, in sight
    {
      const pep = m2.at.peptide, [px, py] = pep[Math.floor(pep.length / 2)], w = 2.5 * H.s;
      F.solid(H.frame(cells), F.I.toD(F.I.ellipse(px, py, w, 0.9 * H.s + 0.5, 0, 8), 2), 'hot', { size: 4, line: true, lw: 0.8 });
    }

    // its clone: 7 more copies
    yield;
    e.clones = N.clones.map(([x, y], i) => {
      const w = F.g(cells), r = N.cR * [1, 0.92, 1.05, 0.96, 1.04, 0.9, 1][i];
      F.tCell(w, { x, y, r, kind: 'cd4', state: 'activated', polarity: -60 + i * 47, emph: 'context', seed: i + 3 });
      names.add(w, nameOf('clone', F.tone('cd4').text));
      return w;
    });

    // a regulatory T cell docked on another flank, its CTLA-4 on B7: context until step 3 names it
    yield;
    const tw = F.g(cells), tm = R.frame(tw);
    e.tCtla4 = F.g(tm);
    fromT(e.tCtla4, R, 'ctla4', -sideR); fromT(e.tCtla4, R, 'ctla4', sideR);
    const look = { kind: 'treg', state: 'activated', seed: 3 }, tLo = F.g(tw), tHi = F.g(tw);
    seated(tLo, R, { ...look, emph: 'context' });
    const treg = seated(tHi, R, { ...look, emph: 'subject' });
    e.tregLo = tLo; e.tregHi = tHi; e.treg = tw;
    e.taken.push(vesicle(tHi, treg, R.up + 58, 0.62));
    // (its card keeps off the dendritic cell, whose B7 it is about, and off the helper; on a phone it stands over the copies,
    // between the count of B7 and the dendritic cell's body)
    const phone = e.L.name === 'compact', dk = 1.5 * D.r;
    names.add(tw, nameOf('treg', F.tone('treg').text, { gloss: () => F.wrap((ko1 && stepper?.index === 3 ? NAMES.tregKO : NAMES.treg)[1], phone ? 52 : 40), keepOut: [phone ? [D.x - dk, D.y - 22, 2 * dk, 22 + dk] : [D.x - dk, D.y - dk, 2 * dk, 2 * dk], [H.x - H.r, H.y - H.r, 2 * H.r, 2 * H.r], phone && [0, 0, e.L.w, 122]] }));
    e.koG = late.veil(3, F.g(cells));
    e.bodyG = late.veil(3, F.g(p));

    // labels
    const Lb = N.lab, tl = e.labs, cd4t = F.tone('cd4').text;
    e.labBatch = F.labelBatch();   // these blocks measured in one pass
    stepLabel(e, 'dc', tl, { x: Lb.dc.x, y: Lb.dc.y, name: 'Dendritic cell', gloss: Lb.dc.gloss, fill: F.tone('dc').text, from: Lb.dc.from, to: dc.edge(Lb.dc.deg, -2) });
    const cl = N.clones.map(([x, y]) => [x, y, N.cR * 1.08]);   // (a crawling cell is drawn larger than r: the leader ends on its rim)
    const eight = phone ? '8 T cells' : '8 copies';   // (on a phone the name stands right under the row of eight B7: it says whose count it is)
    stepLabel(e, 'clones1', tl, { x: Lb.clones1.x, y: Lb.clones1.y, name: eight, gloss: Lb.clones1.gloss, fill: cd4t, to: F.nearestClear(cl) });
    stepLabel(e, 'clones3', tl, { x: Lb.clones3.x, y: Lb.clones3.y, name: eight, gloss: Lb.clones3.gloss, fill: cd4t, to: F.nearestClear(cl) });
    // (named from the start, its CTLA-4 being in sight; step 3 says what it does)
    for (const [key, gloss] of [['treg1', []], ['treg', Lb.treg.gloss]]) stepLabel(e, key, tl, { x: Lb.treg.x, y: Lb.treg.y, name: 'Regulatory T cell', gloss, fill: F.tone('treg').text, to: (b) => treg.edge(Math.atan2(b.y0 + 8 - R.y, Math.max(b.x0, Math.min(b.x1, R.x)) - R.x) / F.D2R, -1) });
    e.labBatch.end(); e.labBatch = null;
    inParts(3, drawKnockout(e, { dc, treg, H, R, cl }));
  }

  /** step 4, no CTLA-4: clones without a cap fill the node and spill out; a few are self-reactive, and invade the organs */
  function* drawKnockout(e, { dc, treg, H, R, cl }) {
    const N = e.G.node, D = N.dc, phone = e.L.name === 'compact';
    const K = N.ko, rr = F.rng(K.seed);
    const pts = [], LOOKS = 12;   // a crowd of a dozen looks, so that the kit draws each outline once
    // (clear of the dendritic cell, its processes, both contacts and each of its pins: its 8 B7 are counted here)
    const pinned = [...N.b7.map((a) => [a, 10.6 * H.s]), ...N.mhc.map((a) => [a, 7.6 * H.s])].flatMap(([a, h]) => { const [x, y, n] = dc.edge(a); return [0.4, 0.9].map((k) => [...F.polar(x, y, h * k, n), 2.6 * H.s + 3]); });
    const busy = [[H.x, H.y, N.help.r * 1.36], [R.x, R.y, N.treg.r * 1.36], ...[H, R].map((q) => [...q.mid, 0.9 * q.r]), [D.x, D.y, D.r * 0.85], ...pinned, ...N.clones.map(([x, y]) => [x, y, N.cR * 1.2]), ...dc.at.ends.flatMap(([x, y]) => [0.35, 0.55, 0.78, 0.98].map((k) => [D.x + (x - D.x) * k, D.y + (y - D.y) * k, 6]))];
    const busyName = { uncapped: 'Clones without a cap', selfR: 'Self-reactive clones', tregKO: 'Regulatory T cell' };
    const tregTo = treg.edge(94, -1), words = Object.keys(busyName).filter((key) => N.lab[key]);
    const boxes = F.labels(words.map((key) => { const o = N.lab[key]; return [e.labs, { x: o.x, y: o.y, name: busyName[key], gloss: o.gloss, anchor: o.anchor || 'start', measure: true }]; }));
    for (const [i, key] of words.entries()) {
      const b = boxes[i].box;
      busy.push(['box', b]);
      // keep the Treg's knockout leader clear too: a corridor from its block up to the cell
      if (key === 'tregKO') {
        const [tx2, ty2] = tregTo, lx = Math.min(Math.max(tx2, b.x0), b.x1);
        busy.push(['box', { x0: Math.min(tx2, lx) - 6, x1: Math.max(tx2, lx) + 6, y0: Math.min(ty2, b.y0), y1: Math.max(ty2, b.y0) }]);
      }
    }
    if (N.koArrow) for (const q of N.koArrow) busy.push([q[0], q[1], 8]);
    const clear = (x, y, r) => busy.every((b) => (b[0] === 'box' ? (x + r < b[1].x0 - 4 || x - r > b[1].x1 + 4 || y + r < b[1].y0 - 4 || y - r > b[1].y1 + 4) : Math.hypot(x - b[0], y - b[1]) > b[2] + r));
    for (let i = 0; i < 3000 && pts.length < K.n; i++) {
      const x = K.x0 + rr() * (K.x1 - K.x0), y = K.y0 + rr() * (K.y1 - K.y0), r = K.r * (0.88 + 0.26 * (((pts.length % LOOKS) * 0.618) % 1));
      const out = K.spill && x > K.spill[0] && x < K.spill[1] && y > K.spill[2] && y < K.spill[3];
      if (pts.some(([a, b, q]) => Math.hypot(a - x, b - y) < (r + q) * 1.16)) continue;
      if (!clear(x, y, r * 1.12)) continue;
      if (!out && !e.capsule.inside(x, y, r * 1.2 + e.capsule.sinus + 2)) continue;
      pts.push([x, y, r]);
    }
    e.koCells = [];
    e.koSelf = [];
    for (const [i, [x, y, r]] of pts.entries()) {
      if (i % 4 === 0) yield;
      const self = i % 4 === 1;
      const w = F.g(e.koG);
      F.tCell(w, { x, y, r, kind: 'cd4', state: 'activated', polarity: K.spill && x > K.spill[0] - 30 ? -10 + (i % 4) * 9 : -40 + (i % LOOKS) * 53, emph: self ? 'subject' : 'context', seed: (i % LOOKS) + 11 });
      names.add(w, nameOf(self ? 'selfT' : 'uncapped', F.tone('cd4').text));
      e.koCells.push(w);
      if (self) e.koSelf.push([x, y, r * 1.08]);
    }
    yield;
    e.koPts = pts.map(([x, y, r]) => [x, y, r * 1.08]);
    // the way out, a curve through its three points
    e.koArrow = N.koArrow ? F.arrow(e.koG, F.I.flat(F.I.spline(N.koArrow, false), 8), { color: INK.lead, w: 1.5, head: 8 }) : null;
    // the mouse, its organs invaded (it takes the loupe's place)
    const M = mouse(e.bodyG, N.body);
    yield;
    e.organT = F.g(e.bodyG);
    // activated, in the self-reactive clones' style: these are the cells that left the node
    Object.values(INVADED).flat().forEach(([u, v, r], j) => { const [x, y] = M.pt(u, v), k = r > 7.2 ? 2 : r > 6.4 ? 1 : 0; F.tCell(e.organT, { x, y, r: [6.2, 6.9, 7.7][k] * N.body.s, kind: 'cd4', state: 'activated', polarity: (2 * k + (j % 2)) * 71, emph: 'subject', seed: 30 + 2 * k + (j % 2) }); });
    const [mx0, my0] = M.pt(-120, -64), [mx1, my1] = M.pt(152, phone ? 170 : 70);   // (their cards stand off the mouse, on a phone above it)
    for (const k of ['lungs', 'heart', 'liver', 'pancreas']) names.add(M.g[k], nameOf(k, INK.type, { keepOut: [[mx0, my0, mx1 - mx0, my1 - my0]] }));

    yield;
    knockoutLabels(e, M, cl, treg, tregTo);
  }
  /** its names; M: the mouse, cl: the first clones' rims, tregTo: the point on the regulatory T cell (treg) that its name leads to */
  function knockoutLabels(e, M, cl, treg, tregTo) {
    const Lb = e.G.node.lab, tl = e.labs, cd4t = F.tone('cd4').text;
    e.labBatch = F.labelBatch();
    stepLabel(e, 'tregKO', tl, { x: Lb.tregKO.x, y: Lb.tregKO.y, name: 'Regulatory T cell', gloss: Lb.tregKO.gloss, fill: F.tone('treg').text, to: tregTo });
    const unself = e.koPts.filter((_, i) => i % 4 !== 1);
    stepLabel(e, 'uncapped', tl, { x: Lb.uncapped.x, y: Lb.uncapped.y, name: 'Clones without a cap', gloss: Lb.uncapped.gloss, fill: cd4t, to: F.nearestClear([...cl, ...unself]) });
    stepLabel(e, 'selfR', tl, Lb.selfR && { x: Lb.selfR.x, y: Lb.selfR.y, name: 'Self-reactive clones', gloss: Lb.selfR.gloss, fill: cd4t, to: F.nearestClear(e.koSelf) });
    const OT = Lb.organsT;
    const og = F.g(tl);
    F.caps(og, OT[0], OT[1], 'Organs invaded', { anchor: OT[2], fill: INK.type2 });
    F.lines(og, OT[0], OT[1] + 18, ['by self-reactive T cells,', 'by 3–4 weeks of age'], 'fk-gloss', { anchor: OT[2], fill: INK.type2 });
    F.setAlpha(og, 0); e.labels.organsT = og;
    const organLab = (key, u, v) => stepLabel(e, key, tl, { x: Lb[key][0], y: Lb[key][1], anchor: Lb[key][2], name: NAMES[key][0], fill: INK.type, to: M.pt(u, v) });
    organLab('lungs', 39, -37);
    organLab('heart', 74, 28);
    organLab('liver', 3, 47);
    organLab('pancreas', -52, -10);
    e.labBatch.end(); e.labBatch = null;
  }

  // ---------------------------------------------------------------- the contact in the node, magnified
  function drawNodeLoupe(e) {
    const { G, L } = e, P = G.nl;
    const lp = F.loupe(e.nlG, { cx: P.cx, cy: P.cy, r: P.r, from: { x: e.contact[0], y: e.contact[1], r: P.src }, k: 1, layout: L.name });
    e.nlCone.append(...lp.tangents);
    const I = lp.inner, R = P.r, s = P.s;
    const B = F.contactGround(I, { box: [-R, -R, R, R], round: R, s, top: 'cd4', bottom: 'dc', face: P.yTf, level: 'bands', wave: { amp: 0.36 * s, length: 42 * s, phase: 0.4 } });
    const foot = (side, x) => ({ ...B.foot(side, x), s, labels: false }), inside = (x) => B.at(x).yT - B.th / 2;   // inside: the T cell's inner face
    const mol = F.g(I), sig = F.g(I), up = F.g(I);
    // left to right: CD28, with a place for CTLA-4 beside each that will lose its B7, and the receptor
    const X = placesOf(['cd28', 'ctla4', 'cd28', 'ctla4', 'tcr', 'cd28', 'ctla4', 'cd28'], P.half, s, 4.4 * s);
    const x28 = [X[0], X[2], X[5], X[7]], x4 = [X[1], X[3], null, X[6]], xR = X[4];
    // signal 1: the receptor reads the peptide on MHC II; the recognition ring and its "+"
    const c4W = F.g(mol), tcrW = F.g(mol), mW = F.g(mol);
    F.tcr(tcrW, foot('top', xR));
    const m = F.mhc2(mW, { ...foot('bottom', xR), peptide: 'foreign' });
    const c4 = F.cd4(c4W, { y: B.at(xR + 9 * s).yTf, s, dir: 1, beside: m, labels: false, emph: 'context' });
    // the cards keep off what they talk about: those of the T cell's molecules stand over the row of signs, those of the
    // dendritic cell's under its membrane
    // (on a phone, where that row is close under the loupe's rim, all stand under the dendritic cell's membrane)
    const signs = P.cy + inside(0) - 3.4 * P.sigR - 4, ofT = [L.name === 'compact' ? [P.cx - R, P.cy - R, 2 * R, R + B.yBf + B.th + 2] : [P.cx - R, signs, 2 * R, P.cy + R - signs]], ofDC = [[P.cx - R, signs, 2 * R, P.cy + B.yMid - signs]];
    names.add(tcrW, nameOf('tcr', ROLE.ink.text, { pad: 6, keepOut: ofT, ...across('tcr', L) }));
    names.add(mW, nameOf('mhc2', ROLE.self.text, { pad: 6, keepOut: ofDC, ...across('mhc2', L) }));
    names.add(c4W, nameOf('cd4', ROLE.ink.text, { pad: 4, keepOut: ofT, ...across('cd4', L) }));
    const pk = m.at.peptide?.[Math.floor((m.at.peptide.length || 1) / 2)] || m.at.groove;
    const rise = (x) => inside(x) - 2 - 2.2 * P.sigR;   // the row of signs in the T cell
    e.ring = F.g(sig);
    F.recognition(e.ring, { x: pk[0], y: pk[1] - 0.6 * s, r: P.ringR, line: 'cd4', chip: false });
    plusAt(e.ring, { x: xR, y0: inside(xR) - 1.5 * s, yc: rise(xR), r: P.sigR, s });
    e.nlAt = { tcr: [xR - 1.5 * s, B.at(xR).yTf + 7.4 * s], cd4: [c4.at.d1[0] + 0.6 * s, c4.at.d1[1] + 1.2 * s], pep: [m.at.peptide[1][0], m.at.peptide[1][1]] };
    // CD28 with its chip and the rise of its signal; without B7 it is drawn back, a pale grey teal (mint is B7's)
    e.cd28 = x28.map((x, i) => {
      const w = F.g(mol), lo = F.g(w), hi = F.g(w);
      if (x4[i] != null) { F.cd28(lo, { ...foot('top', x), emph: 'faint' }); F.lift({ grp: lo }, -0.045, 0.62); }
      const c = F.cd28(hi, foot('top', x));
      names.add(w, nameOf('cd28', ROLE.cd28.text, { pad: 4, keepOut: ofT, gloss: F.wrap(NAMES.cd28[1], 48) }));   // its sign is a part of it
      const on = F.g(w), off = F.chip(w, { x, y: rise(x), r: P.sigR, sign: 1, state: 'off' });
      plusAt(on, { x, y0: inside(x) - 2, yc: rise(x), r: P.sigR, s });
      e.nlAt[`cd28:${i}`] = [c.at.igv2[0] + 1.3 * s, c.at.igv2[1]];
      return { w, hi, lo, on, off, x };
    });
    e.nlAt['cd28:3'] = [e.nlAt['cd28:3'][0] - 0.7 * s, e.nlAt['cd28:3'][1] + 1.6 * s];
    e.ctla4 = [0, 1, 3].map((k) => {
      const x = x4[k], w = F.g(mol);
      F.ctla4(w, foot('top', x));
      names.add(w, nameOf('ctla4', ROLE.ink.text, { pad: 4, keepOut: ofT, ...across('ctla4', L) }));
      return { w, x, k };
    });
    e.nlAt['ctla4:1'] = [x4[1], inside(x4[1]) + 0.3 * s];
    // B7 stands under CD28 (drawn there); step 2 moves three of them under CTLA-4
    e.b7 = x28.map((x, i) => {
      const w = F.g(mol);
      const b = F.b7(w, foot('bottom', x));
      names.add(w, nameOf('b7', ROLE.b7.text, { label: 'About B7', pad: 4, keepOut: ofDC, ...across('b7', L, 46) }));
      e.nlAt[`b7:${i}`] = [b.at.igc[0] + 1.3 * s, b.at.igc[1]];
      const to = x4[i] == null ? [0, 0] : [x4[i] - x, B.at(x4[i]).yBf - B.at(x).yBf];
      return { w, x, to };
    });
    // the way each went: from the empty place under CD28 to CTLA-4
    const arc = (a, b, sag) => F.I.flat(F.I.spline([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], false), 6);
    e.took = [0, 1, 3].map((k) => { const x = x28[k], d = Math.sign(x4[k] - x), y = B.at(x).yBf - 5.4 * s; return F.arrow(up, arc([x + d * 1.4 * s, y], [x4[k] - d * 2.7 * s, y], 0.8 * s), { color: INK.pen, w: Math.max(1.3, 0.26 * s), head: Math.max(5, 1.25 * s) }); });
    // step 3: slots 0 and 3 go up into the T cell, where the B7 is broken down
    e.endo = [0, 3].map((k) => {
      const w = F.g(up), x = x4[k], y = P.endoY;
      F.arrow(w, [[x, inside(x) - 0.4 * s], [x, y + P.endoR + 3]], { color: INK.pen, w: Math.max(1.3, 0.26 * s), head: Math.max(5, 1.25 * s) });
      const v = F.g(w);
      b7Endosome(v, { x, y, r: P.endoR });
      names.add(v, nameOf('endo', F.tone('cd4').text, across('endo', L)));
      return w;
    });
    e.nlAt['endo:1'] = [x4[3] - P.endoR * 0.96, P.endoY - P.endoR * 0.2];
    const yMid = B.yMid;
    e.pull = [0, 3].map((k) => ({ b7: e.b7[k], c4: e.ctla4.find((c) => c.k === k), y0: yMid, dy: P.endoY - yMid }));
    // the cells' names, inside the loupe
    const lt = F.g(lp.labels);
    F.caps(lt, P.cx + P.capsT[0], P.cy + P.capsT[1], 'Helper T cell', { anchor: 'middle', fill: F.tone('cd4').text });
    F.caps(lt, P.cx + P.capsD[0], P.cy + P.capsD[1], 'Dendritic cell', { anchor: 'middle', fill: F.tone('dc').text });
    // the loupe draws half the contact: half of the B7 the ledger and the count use, before and after some are taken
    e.half = Object.fromEntries([[8, 4], [4, 2]].map(([n, k]) => [n, F.note(lt, P.note[0], P.note[1], `Half the contact shown: ${k} of its ${n} B7`, { anchor: 'middle' })]));
    // step labels, at fixed px offsets from their molecules
    const fills = { tcr: ROLE.ink.text, cd4: INK.type2, cd28a: ROLE.cd28.text, cd28b: ROLE.cd28.text, b7a: ROLE.b7.text, b7b: ROLE.b7.text, pep: ROLE.hot.text, ctla4a: ROLE.ink.text, endo: ROLE.b7.text };
    const nm = { tcr: 'T-cell receptor', cd4: 'CD4', cd28a: 'CD28', cd28b: 'CD28', b7a: 'B7', b7b: 'B7', pep: 'Viral peptide', ctla4a: 'CTLA-4', endo: 'B7 taken in' };
    loupeLabels(e, lp, P.lab, e.nlAt, nm, fills);
  }

  // ---------------------------------------------------------------- the tissue (steps 5–6)
  function* drawTissue(e) {
    const { G, L } = e, T = G.tis, p = e.tisG;
    const back = F.g(p);
    e.tlCone = F.g(p);   // the loupe's two lines, behind the cells
    const under = F.g(p), mid = F.g(p), drift = F.g(p), front = F.g(p);
    // the tissue goes on behind and below the cells drawn: its walls and nuclei, tone on tone
    {
      const [x0, y0, x1, y1] = [Math.min(T.ground[0], L.x0 - 20), T.ground[1], G.narrow ? Math.max(T.ground[2], L.x1 + 20) : T.ground[2], T.ground[3]], pts = [], n = 22, h = y1 - y0;
      // its upper edge falls away in a round shoulder at the right
      for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0 - 0.34 * h) * i) / n, y0 + 4 * Math.sin(i * 1.7) + 2 * Math.sin(i * 0.7 + 1)]);
      for (let i = 1; i <= 6; i++) { const t = (i / 6) * Math.PI / 2; pts.push([x1 - 0.34 * h * (1 - Math.sin(t)), y0 + 0.5 * h * (1 - Math.cos(t))]); }
      for (let i = n; i >= 0; i--) pts.push([x0 + ((x1 - x0) * i) / n, y1 + 4 * Math.sin(i * 1.3 + 2)]);
      F.tissueGround(back, { kind: 'healthy', pts, cell: T.cells[T.A][2] * 1.7, seed: 4 });
    }
    yield;
    // on a phone a card about one of the row, or about the killer, keeps off the count above, whole
    const phone = L.name === 'compact', O = G.out, count = [O.readX, O.capsY - 12, 220, O.readY - O.capsY + 15], ofRow = phone ? { keepOut: [count] } : {};
    // where two cells of the row lean on each other they are pressed flat
    const pressed = (i) => [i - 1, i + 1].flatMap((j) => { const a = T.cells[i], b = T.cells[j]; if (!b) return []; const d = Math.hypot(b[0] - a[0], b[1] - a[1]), lim = (d * a[2]) / (a[2] + b[2]) - 1.2; return lim < a[2] * 1.05 ? [{ ang: Math.atan2(b[1] - a[1], b[0] - a[0]) / F.D2R, d: lim }] : []; });
    const pinL = (r) => Math.max(4, r * 0.15), pinR = (r) => Math.max(2.1, r * 0.09);
    // where a healthy cell's pins stand: along its free upper side, as far round as none touches a neighbour. Two of its
    // MHC I are its own; interferon-gamma adds PD-L1 and one more MHC I; a stressed cell shows a stress signal too
    const pinsOf = (i, near) => {
      const [x, y, r] = T.cells[i], tall = pinL(r) + 3 * pinR(r);
      const ok = (deg) => [i - 1, i + 1].every((k) => { const b = T.cells[k]; return !b || [0.4, 1].every((q) => { const [px, py] = F.polar(x, y, r + tall * q, deg); return Math.hypot(px - b[0], py - b[1]) > b[2] + 1.5 * pinR(r) + 2; }); });
      let lo = -90, hi = -90;
      while (lo > -148 && ok(lo - 2)) lo -= 2;
      while (hi < -32 && ok(hi + 2)) hi += 2;
      // and clear of the neighbour's own pins
      if (lo > -148) lo += 9;
      if (hi < -32) hi -= 9;
      const n = Math.min(7, 1 + Math.floor(((hi - lo) * F.D2R * (r + pinL(r))) / (3 * pinR(r))));
      const kinds = ({ 7: ['pdl1', 'mhc', 'stress', 'pdl1', 'more', 'mhc', 'pdl1'], 6: ['mhc', 'pdl1', 'stress', 'more', 'mhc', 'pdl1'], 5: ['pdl1', 'mhc', 'stress', 'more', 'pdl1'] }[n] || ['mhc', 'pdl1', 'stress', 'more'].slice(0, Math.max(2, n))).filter((k) => near || k !== 'stress');
      if (i % 2) kinds.reverse();
      const step = (hi - lo) / Math.max(1, kinds.length - 1), rr = F.rng(i * 7 + 3);
      return kinds.map((kind, k) => ({ kind, deg: lo + k * step + (k && k < kinds.length - 1 ? (rr() - 0.5) * 0.24 * step : 0) }));
    };
    e.cells = [];
    for (const [i, [x, y, r]] of T.cells.entries()) {
      const inf = i === T.A || i === T.B;
      const near = !inf && Math.abs(i - T.B) <= 2 && i !== T.A;
      const c = { x, y, r, inf, near }, pins = inf ? [{ kind: 'neo', deg: -38 }, { kind: 'pdl1', deg: -56 }, { kind: 'more', deg: -74 }] : pinsOf(i, near);
      const look = { x, y, r, sides: 6 + (i % 2), seed: i + 2 };
      const host = F.g(mid);
      c.live = F.g(host);
      const flat = [...pressed(i), ...(inf ? [{ ang: T.dir, d: r * 0.92 }] : [])];
      const pin = (...kinds) => pins.filter((q) => kinds.includes(q.kind)).map((q) => ({ deg: q.deg, pin: q.kind, len: pinL(r), r: pinR(r) * (inf ? 1.15 : 1) }));
      const base = F.healthyCell(c.live, { ...look, flat, state: inf ? 'infected' : 'healthy', pins: pin('neo', 'mhc'), emph: inf ? 'subject' : 'context' });
      c.cell = base;
      names.add(c.live, nameOf(inf ? 'infected' : 'tissue', F.tone('healthy').text, ofRow));
      if (inf) {
        c.dead = F.g(host);
        const [dx, dy] = F.polar(x, y, i === T.B ? 0.17 * r : 0, T.dir);   // (the second one toward the killer that holds it)
        F.healthyCell(c.dead, { ...look, x: dx, y: dy, state: 'apoptotic', emph: 'subject' });
        c.fell = { x: dx, y: dy, r };
        names.add(c.dead, { kind: 'killed', fill: INK.type, name: 'Killed infected cell', gloss: 'It dies by apoptosis, its own tidy program.', ...ofRow });
      }
      if (near) {
        c.stressed = F.g(host);
        // its stress ligand (MICA), its foot under the cell
        for (const q of pins) if (q.kind === 'stress') { const [px, py, a] = base.edge(q.deg); c.sign = F.stressPin(c.stressed, { x: px, y: py, ang: a, len: pinL(r) * 1.2, r: pinR(r) * 1.6 }).tip; }
        F.healthyCell(c.stressed, { ...look, flat, state: 'stressed', pins: pin('mhc'), emph: 'subject' });
        names.add(c.stressed, nameOf('stressed', F.tone('healthy').text, ofRow));
      }
      // PD-L1 (raised by interferon-gamma) on the free face, and one more MHC I
      c.pdl1 = F.g(host);
      for (const q of pins) {
        const o = { emph: inf ? 'subject' : 0.8 }, [px, py, ang] = base.edge(q.deg, q.kind === 'more' ? 0.4 : 0), at = { x: px, y: py, ang };
        if (q.kind === 'pdl1') F.pdl1Pin(c.pdl1, { ...at, ...o, len: pinL(r) * 1.2, r: pinR(r) * 1.08 });
        if (q.kind === 'more') F.mhcPin(c.pdl1, { ...at, emph: inf ? 'subject' : 'context', len: pinL(r), r: pinR(r) * (inf ? 1.15 : 1), role: inf ? 'hot' : 'pep' });
      }
      e.cells.push(c);
      yield;
    }
    const A = e.cells[T.A], B = e.cells[T.B];
    // the killer T cell's seat on each infected cell, and there the peptide–MHC it reads and the PD-L1 it meets
    const seat = (c) => seatOn(c.cell, { at: T.dir, dir: T.dir, r: T.kR }, T.gap), qA = seat(A), qB = seat(B), uP = -0.42 * T.kR, uT = 0.26 * T.kR;
    e.kA = [qA.x, qA.y]; e.kB = [qB.x, qB.y]; e.kMid = qB.mid; e.kGap = T.gap;
    A.own = F.g(under); fromCell(qA.frame(A.own), qA, 'mhc1', uT, { peptide: 'foreign' });
    fromCell(qB.frame(under), qB, 'mhc1', uT, { peptide: 'foreign' });
    B.meets = F.g(under); fromCell(qB.frame(B.meets), qB, 'pdl1', uP);
    // the killer, drawn in its seat on B: docked on A at the start of step 5, on B by its end
    e.kWrap = F.g(front);
    const kf = qB.frame(e.kWrap);
    fromT(kf, qB, 'tcr', uT);
    e.kPd1 = F.g(e.kWrap);
    fromT(qB.frame(e.kPd1), qB, 'pd1', uP);
    const kPins = F.g(e.kPd1), kc = seated(e.kWrap, qB, { kind: 'cd8', state: 'activated', seed: 4 });
    for (const a of [62, 108, 152, 196, 250, 304]) { const [px, py, n] = kc.edge(qB.up + a); F.pd1Pin(kPins, { x: px, y: py, ang: n, len: Math.max(4, T.kR * 0.2), r: Math.max(2.4, T.kR * 0.125) }); }
    // (on a phone its card stands beside it)
    names.add(e.kWrap, nameOf('killer', F.tone('cd8').text, { gloss: () => F.wrap((ko2 && stepper?.index === 5 ? NAMES.killerKO : NAMES.killer)[1], phone ? 25 : 40), keepOut: phone ? [count, [L.x0 - 20, e.kMid[1] + 24, L.x1 - L.x0 + 40, 100]] : [] }));
    // interferon-gamma from the killer, more of it without the brake
    // (its card keeps off the killer it comes from and off the row of cells it acts on)
    const [kx, ky] = e.kB, k = 1.36 * T.kR, up = phone ? 8 : 0, aside = phone ? 0 : 26, rowTop = Math.min(...T.cells.map(([, y, r]) => y - r * 1.36));
    const ifnCard = {
      pad: 8, keepOut: [[kx - k - aside, ky - k - up, 2 * k + aside, 2 * k + up], [L.x0 - 20, rowTop, L.x1 - L.x0 + 40, 2.4 * T.cells[0][2]]],
      gloss: F.wrap(NAMES.ifng[1], phone ? 42 : 34),
    };
    const ifn = (pts) => pts.map(([x, y]) => { const w = F.g(drift); F.ifng(w, { x, y, r: G.narrow ? 4 : 5.5 }); names.add(w, nameOf('ifng', ROLE.tint.text, ifnCard)); return w; });
    e.ifn = ifn(T.ifn);
    e.ifnKO = ifn(T.ifnKO);
    tissueLabels(e, A, B);
  }
  /** the tissue's names; A and B: the two infected cells */
  function tissueLabels(e, A, B) {
    const T = e.G.tis, Lb = T.lab, tl = e.labs, kt = F.tone('cd8').text, ht = F.tone('healthy').text;
    stepLabel(e, 'ifn', tl, { x: Lb.ifn.x, y: Lb.ifn.y, name: 'Interferon-gamma', gloss: Lb.ifn.gloss, fill: kt, anchor: Lb.ifn.anchor || 'start', to: [T.ifn[Lb.ifn.to][0] - 3, T.ifn[Lb.ifn.to][1] - 5] });
    // under each cell: the leader ends on its lower edge (a dying cell is drawn 0.78 of its size)
    const foot = (c, k = 1) => (b) => { const lx = Math.min(Math.max(c.x, b.x0 + 4), b.x1 - 4), dx = Math.max(-0.5 * c.r, Math.min(0.5 * c.r, lx - c.x)); return [c.x + dx, c.y + k * Math.sqrt(c.r * c.r * 0.86 - dx * dx)]; };
    stepLabel(e, 'killedA', tl, { x: Lb.killedA.x, y: Lb.killedA.y, name: 'Killed', gloss: Lb.killedA.gloss, fill: INK.type, anchor: Lb.killedA.anchor || 'start', to: foot(A.fell, 0.76) });
    stepLabel(e, 'spared', tl, { x: Lb.spared.x, y: Lb.spared.y, name: 'Spared, for now', gloss: Lb.spared.gloss, fill: ht, anchor: Lb.spared.anchor || 'start', to: foot(B) });
    stepLabel(e, 'killedB', tl, { x: Lb.killedB.x, y: Lb.killedB.y, name: 'Killed', gloss: Lb.killedB.gloss, fill: INK.type, anchor: Lb.killedB.anchor || 'start', to: foot(B.fell, 0.76) });
    const nb = e.cells[Lb.neigh.cell ?? T.B + 2];
    stepLabel(e, 'neigh', tl, { x: Lb.neigh.x, y: Lb.neigh.y, name: Lb.neigh.name || 'Neighbors stressed', gloss: Lb.neigh.gloss, fill: ht, anchor: Lb.neigh.anchor || 'start', to: Lb.neigh.sign ? nb.sign : foot(nb) });
  }

  // ---------------------------------------------------------------- the killer's contact with B, magnified
  function drawTissueLoupe(e) {
    const { G, L } = e, P = G.tl;
    const lp = F.loupe(e.tlG, { cx: P.cx, cy: P.cy, r: P.r, from: { x: e.kMid[0], y: e.kMid[1], r: P.src }, k: 1, layout: L.name });
    e.tlCone.append(...lp.tangents);
    const I = lp.inner, R = P.r, s = P.s;
    const B = F.contactGround(I, { box: [-R, -R, R, R], round: R, s, top: 'cd8', bottom: 'healthy', face: P.yTf, level: 'bands', wave: { amp: 0.36 * s, length: 42 * s, phase: 1.1 } });
    const foot = (side, x) => ({ ...B.foot(side, x), s, labels: false }), inside = (x) => B.at(x).yT - B.th / 2;
    const gr = F.g(I), mol = F.g(I), sig = F.g(I);
    // (MHC class I seen from its other side, so that CD8, which binds there, stands away from PD-1)
    const c8W = F.g(mol), tW = F.g(mol);
    F.tcr(tW, foot('top', P.xT));
    const mW = F.g(mol);
    const m = F.mhc1(mW, { ...foot('bottom', P.xT), peptide: 'foreign', flip: true });
    const x8 = m.at.a3Side[0] + 2.7 * s;
    F.cd8(c8W, { ...foot('top', x8), flip: true, emph: 'context' });
    const signs = P.cy + inside(0) - 3.4 * P.sigR - 4, ofCell = [[P.cx - R, signs, 2 * R, P.cy + B.yMid - signs]];   // as in the node's loupe
    const phone = L.name === 'compact', under = [P.cx - R, P.cy - R, 2 * R, R + B.yBf + B.th + 2], ofT = [phone ? under : [P.cx - R, signs, 2 * R, P.cy + R - signs]];
    names.add(tW, nameOf('tcr', ROLE.ink.text, { pad: 6, keepOut: ofT, ...across('tcr', L) }));
    names.add(c8W, nameOf('cd8', ROLE.ink.text, { pad: 4, keepOut: ofT, ...across('cd8', L) }));
    names.add(mW, nameOf('mhc1', ROLE.self.text, { pad: 6, keepOut: ofCell }));
    const pk = m.at.peptide?.[Math.floor((m.at.peptide.length || 1) / 2)] || m.at.groove;
    F.recognition(sig, { x: pk[0], y: pk[1] - 0.6 * s, r: P.ringR, line: 'cd8', chip: false });
    plusAt(sig, { x: P.xT, y0: inside(P.xT) - 1.5 * s, yc: inside(P.xT) - 2 - 2.2 * P.sigR, r: P.sigR, s });
    // PD-L1 on the infected cell; PD-1 on the killer, engaged (faces in contact, its "−" on the T cell's side)
    const plW = F.g(mol);
    const pl = F.pdl1(plW, foot('bottom', P.xP));
    names.add(plW, nameOf('pdl1', ROLE.pdl1.text, { gloss: () => F.wrap((ko2 && stepper?.index === 5 ? NAMES.pdl1KO : NAMES.pdl1)[1], phone ? 52 : 40), pad: 6, keepOut: ofCell }));
    e.tPd1 = F.g(mol);
    F.pd1(e.tPd1, foot('top', P.xP));
    // (its card stands clear of the loupe, on a phone of the signs in it: it talks of the "−" beside it and the "+" that this damps)
    names.add(e.tPd1, nameOf('pd1', ROLE.ink.text, { pad: 6, keepOut: phone ? ofT : [[P.cx - R, P.cy - R, 2 * R, 2 * R], [L.x0 - 20, P.cy + R, L.x1 - L.x0 + 40, L.h]] }));
    // its "−" beside its tail, and the line that holds the receptor's signal back, stopped at the receptor's tails
    e.tChip = F.g(sig);
    const xC = P.xP + 1.9 * P.sigR + 0.3 * s, yC = Math.min(inside(P.xP), inside(xC)) - P.sigR - 4, xE = P.xT - 3.1 * s, w = Math.max(1.8, 0.36 * s);
    F.blockMark(e.tChip, { x: xE, y: yC, ang: 0, stem: xE - xC, bar: 3 * s, w });
    F.chip(e.tChip, { x: xC, y: yC, r: P.sigR, sign: -1, state: 'on' });
    // without PD-1: a granule opens at the membrane beside the receptor and its contents cross to the cell
    e.tGran = F.g(gr);
    const { x, rx, ry, lean } = P.gran, gran = F.fusedGranule(e.tGran, { band: B.top, x, rx, ry, lean, open: 5.2 * s, held: 8, s: 0.42 * s, keep: true });
    // what has left it, on its way across to the cell
    const sent = F.g(e.tGran);
    for (const [u, v, k, ang] of [[2.4, 5.6, 'g'], [7.1, 5.4, 'p', -48], [-0.6, 9.6, 'p', 16], [5.4, 10.2, 'g'], [8.9, 10.9, 'g'], [1.8, 14, 'g'], [7.2, 15, 'p', 62]]) {
      const o = { x: P.gran.x + u * s, y: B.at(P.gran.x).yT + v * s };
      if (k === 'p') F.perforin(sent, { ...o, ang, s: 0.42 * s }); else F.granzyme(sent, { ...o, s: 0.357 * s });
    }
    // (its label's leader ends on the inner side of its wall)
    const [wx, wy] = gran.near(...P.gran.to), wl = Math.hypot(gran.at[0] - wx, gran.at[1] - wy), lead = [wx, wy].map((q, i) => q + ((gran.at[i] - q) / wl) * 0.36 * B.th);
    names.add(gran.inside, nameOf('gran', ROLE.pay.text, { pad: 6 }));
    names.add(sent, nameOf('gran', ROLE.pay.text, { pad: 6 }));
    // the cells' names inside the loupe
    const lt = F.g(lp.labels);
    F.caps(lt, P.cx + P.capsT[0], P.cy + P.capsT[1], 'Killer T cell', { anchor: 'middle', fill: F.tone('cd8').text });
    F.caps(lt, P.cx + P.capsD[0], P.cy + P.capsD[1], 'Infected cell', { anchor: 'middle', fill: F.tone('healthy').text });
    const at = { tcr: [P.xT + 1.6 * s, B.at(P.xT).yTf + 5.2 * s], pd1: [P.xP - 0.2 * s, inside(P.xP) + 0.2 * s], pdl1: [pl.at.igc[0] + 1.3 * s, pl.at.igc[1]], wall: lead };
    const fills = { rcpt: ROLE.ink.text, fb: ROLE.ink.text, pdl1a: ROLE.pdl1.text, pdl1b: ROLE.pdl1.text, gran: ROLE.pay.text, rcptKO: ROLE.ink.text };
    const nm = { rcpt: 'T-cell receptor', rcptKO: 'T-cell receptor', fb: 'PD-1', pdl1a: 'PD-L1', pdl1b: 'PD-L1', gran: 'Granule' };
    loupeLabels(e, lp, P.lab, at, nm, fills);
  }
  /** a loupe's step labels: text at a local point (or a stage point), a leader to a named molecule */
  function loupeLabels(e, lp, specs, at, nm, fills) {
    for (const [key, o] of Object.entries(specs)) {
      if (!o) continue;
      const T = lp.map(at[o.at][0], at[o.at][1]);
      const [x, y] = o.stage || lp.map(o.pos[0], o.pos[1]);
      stepLabel(e, key, e.labs, { x, y, anchor: o.anchor || 'start', name: o.name || nm[key], gloss: o.gloss, fill: fills[key], from: o.from && lp.map(...o.from), to: T });
    }
  }

  // ---------------------------------------------------------------- the ledger of signals
  function drawLedger(e) {
    const { G } = e, Q = G.led, p = F.g(e.read, { class: 'br-ledger' });
    F.caps(p, Q.x, Q.title, 'Signals to the T cell', { fill: ROLE.ink.text });
    const cx = Q.trackX + Q.trackW / 2, half = Q.trackW / 2;
    // the bars' zero axis, broken at the unsigned row (CTLA-4), which is not on the signed scale
    const yU = Q.y0 + ROWS.findIndex((r) => !r.sign) * Q.step;
    for (const [y1, y2] of [[Q.y0 + 2, yU + 4], [yU + 38, Q.y0 + ROWS.length * Q.step - 18]]) F.el('line', { x1: cx, x2: cx, y1, y2, stroke: INK.frame, 'stroke-width': 1 }, p);
    e.rows = {};
    ROWS.forEach((row, i) => {
      const yy = Q.y0 + i * Q.step;
      const R = { chip: {}, status: {} };
      // an unsigned row (CTLA-4) has no 'on' state: engaged, it is the kit's unsigned chip (sign 0)
      for (const st of row.sign ? ['on', 'silent', 'off'] : ['silent', 'off']) {
        R.chip[st] = F.chip(p, { x: Q.x + Q.chipR, y: yy + 13, r: Q.chipR, sign: row.sign, state: st });
        F.setAlpha(R.chip[st], 0);
      }
      F.text(p, Q.x + Q.nameDx, yy + 12, row.name, 'fk-name', { fill: INK.type });
      for (const [k, s] of Object.entries(STATUS[row.key])) { R.status[k] = F.text(p, Q.x + Q.nameDx, yy + 30, s, 'fk-gloss', { fill: INK.type2 }); F.setAlpha(R.status[k], 0); }
      R.track = F.el('rect', { x: Q.trackX + 0.5, y: yy + 9.5, width: Q.trackW - 1, height: 7, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, p);
      // an unsigned row (CTLA-4) has no bar: while it holds or has taken B7, a count of the cell's 8 B7
      // in its own ink takes the track's place
      if (!row.sign) {
        const n = 8, gap = Q.trackW < 90 ? 2 : 3, cell = (Q.trackW - (n - 1) * gap) / n, ty = yy + 13 - cell / 2;
        R.meter = F.g(p);
        F.tally(R.meter, { x: Q.trackX, y: ty, groups: [{ n, role: 'empty' }], cols: n, cell, gap });
        const full = F.tally(R.meter, { x: Q.trackX, y: ty, groups: [{ n, role: 'ink' }], cols: n, cell, gap });
        R.tiles = Array.from({ length: n }, (_, k) => full.mark(k).grp);
        R.mlab = {};
        for (const [k, s] of Object.entries(METER)) { R.mlab[k] = F.text(p, Q.trackX - 8, yy + 15, s, 'fk-gloss', { anchor: 'end', fill: ROLE.ink.text }); F.setAlpha(R.mlab[k], 0); }
        F.setAlpha(R.meter, 0);
      }
      // the push (right) or pull (left) bar
      if (row.sign) {
        const bw = F.g(p);
        const x0 = row.sign > 0 ? cx : cx - half;
        F.solid(bw, F.rrect(x0 + half / 2, yy + 13, half, 8, 0), row.sign > 0 ? 'go' : 'brake', { e: 1.4 });
        R.bar = bw; R.origin = `${F.fx(cx)} ${F.fx(yy + 13)}`;
      }
      e.rows[row.key] = R;
    });
    e.net = F.bar(p, { x: G.net.x, y: G.net.y, w: G.net.w, h: G.net.h, zones: ZONES, role: 'ink', title: 'Net activity' });
    const nt = F.g(p);
    (G.note[2] || ['Simplified: each brake acts mostly where shown']).forEach((str, i) => F.note(nt, G.note[0], G.note[1] + 17 * i, str));
    names.add(nt, { kind: 'where', fill: INK.type, name: NAMES.where[0], gloss: NAMES.where[1], label: 'About where each brake works', pad: 6 });
  }

  // ---------------------------------------------------------------- the outcomes, counted
  function drawOutcomes(e) {
    const { G } = e, O = G.out;
    // B7 left on the dendritic cell (steps 1–4)
    e.outB7 = F.g(e.read);
    F.caps(e.outB7, O.capsX, O.capsY, 'B7 on the dendritic cell', { fill: ROLE.b7.text });
    e.b7Read = { 8: F.text(e.outB7, O.readX, O.readY, 'B7: 8', 'fk-read', { fill: INK.type }), 4: F.text(e.outB7, O.readX, O.readY, 'B7: 4', 'fk-read', { fill: INK.type }) };
    // the count itself: 8 B7 on a strip of the cell's membrane, those taken left as faint outlines
    const Q = O.b7, bx = (i) => Q.x + (i + 0.5) * Q.pitch, one = (p, i, emph) => F.b7(p, { x: bx(i), y: Q.y, s: Q.s, dir: -1, th: 1.5, labels: false, emph });
    F.membrane(e.outB7, Q.x - 2, Q.x + 8 * Q.pitch + 2, Q.y + 2, 4, F.membraneTone('dc', 'subject'));
    e.b7Marks = Array.from({ length: 8 }, (_, i) => { if (i > 3) one(F.g(e.outB7), i, 0.12); const w = F.g(e.outB7); one(w, i, 'subject'); return w; });
    e.outKill = late.veil(4, F.g(e.read));
  }
  /** infected cells killed (steps 5–6): the cells themselves, small */
  function drawKilled(e) {
    const O = e.G.out;
    F.caps(e.outKill, O.capsX, O.capsY, 'Infected cells killed', { fill: INK.type2 });
    e.killRead = [0, 1, 2].map((n) => F.text(e.outKill, O.readX, O.readY, `${n} of 2`, 'fk-read', { fill: INK.type }));
    e.mini = O.mini.map(([x, y], i) => {
      const live = F.healthyCell(e.outKill, { x, y, r: O.miniR, sides: 6, seed: 11 + i, state: 'infected', emph: 'subject' }).grp;
      const dead = F.healthyCell(e.outKill, { x, y, r: O.miniR, sides: 6, seed: 11 + i, state: 'apoptotic', emph: 'subject' }).grp;
      return { live, dead };
    });
  }

  // ================================================================ states
  const show = (els, v) => { for (const n of [els].flat()) if (n) F.setAutoAlpha(n, v); };   // gsap.set's write, without its read
  const fade = (tl, els, v, at, d = F.DUR.fade) => F.fade(tl, [els].flat().filter(Boolean), v, at, d);

  /** the ledger to a state: chips and status lines crossfade, bars slide, the net marker moves */
  function ledgerTo(tl, key, at, d = 0.9) {
    const S = LEDGER[key];
    for (const row of ROWS) {
      const R = E.rows[row.key], [chip, val, st] = S[row.key];
      for (const [k, n] of Object.entries(R.chip)) fade(tl, n, k === chip ? 1 : 0, at + (k === chip ? 0.15 : 0), 0.35);
      for (const [k, n] of Object.entries(R.status)) fade(tl, n, k === st ? 1 : 0, at + (k === st ? 0.2 : 0), 0.35);
      if (R.bar) tl.to(R.bar, { scaleX: Math.max(0.001, val), svgOrigin: R.origin, duration: d, ease: MOVE }, at);
      if (R.meter) {
        const held = Math.round(val * 8), m = held > 0;
        fade(tl, R.meter, m ? 1 : 0, at + (m ? 0.15 : 0), 0.35); fade(tl, R.track, m ? 0 : 1, at + (m ? 0 : 0.15), 0.35);
        for (const [k, n] of Object.entries(R.mlab)) fade(tl, n, m && k === st ? 1 : 0, at + (k === st ? 0.2 : 0), 0.35);
        R.tiles.forEach((n, k) => fade(tl, n, k < held ? 1 : 0, at + 0.3 + k * 0.05, 0.3));
      }
    }
    E.net.tween(tl, S.net, at, { duration: d, ease: MOVE });
  }
  function ledgerSet(key) {
    const S = LEDGER[key];
    for (const row of ROWS) {
      const R = E.rows[row.key], [chip, val, st] = S[row.key];
      for (const [k, n] of Object.entries(R.chip)) show(n, k === chip ? 1 : 0);
      for (const [k, n] of Object.entries(R.status)) show(n, k === st ? 1 : 0);
      if (R.bar) gsap.set(R.bar, { scaleX: Math.max(0.001, val), svgOrigin: R.origin });
      if (R.meter) {
        const held = Math.round(val * 8);
        show(R.meter, held > 0 ? 1 : 0); show(R.track, held > 0 ? 0 : 1);
        for (const [k, n] of Object.entries(R.mlab)) show(n, held > 0 && k === st ? 1 : 0);
        R.tiles.forEach((n, k) => show(n, k < held ? 1 : 0));
      }
    }
    E.net.set(S.net);
  }
  /** show only the in-stage labels of a state: the others leave at `at`, these arrive at `inAt` */
  function labelsTo(tl, key, at, inAt = at + 0.5) {
    const on = new Set(LABELS[key].map((k) => (key === 'ko2' && E.labels[`${k}KO`] ? `${k}KO` : k)));
    for (const [k, n] of Object.entries(E.labels)) fade(tl, n, on.has(k) ? 1 : 0, on.has(k) ? inAt : at, on.has(k) ? 0.45 : 0.3);
  }

  // the state before step 1: of what the mount draws, of the mouse without CTLA-4 (step 4) and of the tissue (steps 5 and 6)
  function reset() {
    if (!E) return;
    const N = E.G.node;
    // the moved parts' transforms read first, from one layout (F.readTransforms); show() and the
    // opacities below write as gsap.set does, without its read of the current value (F.setAutoAlpha)
    F.readTransforms(gsap, [E.hWrap, ...E.clones, ...E.ctla4.map((c) => c.w), ...E.b7.map((b) => b.w)]);
    // node scene: the helper on its way, no clones yet, no knockout
    show([E.nodeG, E.capsule.grp, E.dc.grp, E.treg, ...E.dcB7], 1);
    gsap.set(E.hWrap, { x: N.hFrom[0], y: N.hFrom[1] });   // drawn in its seat
    show([E.hNaive, E.hCd28, E.tregLo, E.tCtla4], 1); show([E.hAct, E.hCtla4, E.tregHi, ...E.taken], 0);
    E.clones.forEach((w) => { gsap.set(w, { x: 0, y: 0 }); F.setAutoAlpha(w, 0); });
    // node loupe: hidden until the contact; CD28 bound to every B7, no CTLA-4 yet
    show([E.nlG, E.nlCone], 0);
    show(E.ring, 0);
    E.cd28.forEach((c) => { show([c.on, c.lo], 0); show([c.off, c.hi], 1); });
    E.ctla4.forEach((c) => { gsap.set(c.w, { x: 0, y: -E.G.nl.s * 3, scale: 1 }); F.setAutoAlpha(c.w, 0); });
    E.b7.forEach((b) => { gsap.set(b.w, { x: 0, y: 0, scale: 1 }); F.setAutoAlpha(b.w, 1); });
    show([...E.endo, ...E.took], 0);
    // tissue: not yet
    show([E.tisG, E.tlG, E.outKill], 0);
    // readouts
    ledgerSet('s0');
    show(E.outB7, 1); show([E.b7Read[8], E.half[8]], 1); show([E.b7Read[4], E.half[4]], 0); show(E.b7Marks, 1);
    show(Object.values(E.labels), 0); hideNew();
  }
  /** the labels a step has brought, hidden before it plays; those of the step on show stay */
  function hideNew() { E.met ||= new Set(); for (const n of Object.values(E.labels)) if (!E.met.has(n)) { E.met.add(n); show(n, 0); } }
  function resetKnockout() {
    show(E.koG, 1); show([...E.koCells, E.koArrow, E.bodyG, E.organT], 0);
    hideNew();
  }
  function resetTissue() {
    F.readTransforms(gsap, [E.kWrap]);
    show(E.tlCone, 0);
    for (const c of E.cells) { show(c.live, 1); if (c.own) show(c.own, 1); if (c.meets) show(c.meets, 0); if (c.dead) show(c.dead, 0); if (c.stressed) show(c.stressed, 0); show(c.pdl1, 0); }
    gsap.set(E.kWrap, { x: E.kA[0] - E.kB[0], y: E.kA[1] - E.kB[1] });   // drawn in its seat on B
    show(E.kPd1, 1);
    show([...E.ifn, ...E.ifnKO], 0);
    show([E.tPd1, E.tChip], 1); show(E.tGran, 0);
    show(E.outKill, 0); E.killRead.forEach((n, i) => show(n, i === 0 ? 1 : 0));
    E.mini.forEach((m) => { show(m.live, 1); show(m.dead, 0); });
    hideNew();
  }

  function enterStep(tl, i) {
    if (!E) return;
    const G = E.G;
    switch (i) {
      case 0: { // signals 1 and 2: the helper docks, the T cell activates and divides
        tl.to(E.hWrap, { x: 0, y: 0, duration: 1.0, ease: MOVE }, 0);
        fade(tl, E.hAct, 1, 0.7, 0.5);
        fade(tl, E.hNaive, 0, 0.8, 0.4);
        fade(tl, [E.nlG, E.nlCone], 1, 1.0, 0.5);
        fade(tl, E.ring, 1, 1.5, 0.4);
        E.cd28.forEach((c, k) => { fade(tl, c.on, 1, 1.7 + k * 0.08, 0.35); fade(tl, c.off, 0, 1.7 + k * 0.08, 0.3); });
        ledgerTo(tl, 's1', 1.7);
        // 1 → 2 → 4 → 8: the copies move out from the docked cell
        const order = [[0], [1, 2], [3, 4, 5, 6]];
        order.forEach((grp, k) => grp.forEach((j) => {
          const [x, y] = G.node.clones[j];
          tl.fromTo(E.clones[j], { x: E.dock[0] - x, y: E.dock[1] - y, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.8, ease: MOVE }, 2.6 + k * 0.45);
        }));
        labelsTo(tl, 's1', 1.6);
        break;
      }
      case 1: { // CTLA-4 arrives and takes B7 from CD28
        labelsTo(tl, 's2', 0);
        E.ctla4.forEach((c, k) => tl.to(c.w, { autoAlpha: 1, y: 0, duration: 0.7, ease: MOVE }, 0.2 + k * 0.1));
        [0, 1, 3].forEach((k, j) => {
          tl.to(E.b7[k].w, { x: E.b7[k].to[0], y: E.b7[k].to[1], duration: 0.9, ease: MOVE }, 1.0 + j * 0.12);
          fade(tl, [E.cd28[k].on, E.cd28[k].hi], 0, 1.3 + j * 0.12, 0.3);
          fade(tl, [E.cd28[k].off, E.cd28[k].lo], 1, 1.25 + j * 0.12, 0.3);
          fade(tl, E.took[j], 1, 1.7 + j * 0.12, 0.35);
        });
        fade(tl, E.hCd28, 0, 1.4, 0.4); fade(tl, E.hCtla4, 1, 1.3, 0.4);   // the same exchange in the cells' contact
        ledgerTo(tl, 's2', 1.3);
        break;
      }
      case 2: { // CTLA-4 pulls B7 into the T cell; B7: 8 → 4; Tregs do the same
        labelsTo(tl, 's3', 0);
        fade(tl, E.took, 0, 0, 0.3);
        E.pull.forEach(({ b7, c4, y0, dy }, j) => {
          const at = 0.3 + j * 0.15;
          // both rise together, drawn in place: the B7 already stands under its CTLA-4
          for (const [w, dx] of [[c4.w, 0], [b7.w, b7.to[0]]]) {
            tl.to(w, { x: dx, y: dy, scale: 0.55, svgOrigin: `${F.fx(c4.x)} ${F.fx(y0)}`, duration: 1.1, ease: MOVE }, at);
            fade(tl, w, 0, at + 0.75, 0.4);
          }
          fade(tl, E.endo[j], 1, at + 0.8, 0.45);
        });
        fade(tl, E.dcGone, 0, 1.1, 0.5); fade(tl, E.taken, 1, 1.3, 0.5);
        fade(tl, E.tregHi, 1, 0.3, 0.5); fade(tl, E.tregLo, 0, 0.6, 0.4);
        fade(tl, E.b7Marks.slice(4), 0, 1.2, 0.45);
        fade(tl, [E.b7Read[8], E.half[8]], 0, 1.2, 0.3); fade(tl, [E.b7Read[4], E.half[4]], 1, 1.35, 0.35);
        ledgerTo(tl, 's3', 1.2);
        break;
      }
      case 3: { // no CTLA-4: nothing caps the response
        if (!ko1) break;
        labelsTo(tl, 'ko1', 0, 2.0);
        fade(tl, [E.nlG, E.nlCone], 0, 0, 0.45);
        fade(tl, [E.hCtla4, E.tCtla4, ...E.taken], 0, 0.2, 0.4); fade(tl, E.hCd28, 1, 0.4, 0.4);
        E.koCells.forEach((w, k) => fade(tl, w, 1, 0.3 + (k % 10) * 0.09 + Math.floor(k / 10) * 0.35, 0.4));
        if (E.koArrow) fade(tl, E.koArrow, 1, 1.4, 0.4);
        fade(tl, E.bodyG, 1, 0.6, 0.6);
        fade(tl, E.organT, 1, 1.8, 0.5);
        fade(tl, E.dcB7, 1, 0.4, 0.5);
        fade(tl, E.b7Marks, 1, 0.5, 0.45);
        fade(tl, E.b7Read[4], 0, 0.5, 0.3); fade(tl, E.b7Read[8], 1, 0.65, 0.35);
        ledgerTo(tl, 'ko1', 0.6);
        break;
      }
      case 4: { // the tissue: the attack sets off its own feedback
        labelsTo(tl, 's5', 0, 4.3);
        fade(tl, [E.nodeG, E.nlG, E.nlCone, E.outB7], 0, 0, 0.5);
        fade(tl, [E.tisG, E.outKill], 1, 0.45, 0.5);
        ledgerTo(tl, 's5a', 0.45, 0.7);
        // the killer kills A and releases interferon-gamma
        fade(tl, E.cells[G.tis.A].dead, 1, 1.2, 0.6); fade(tl, [E.cells[G.tis.A].live, E.cells[G.tis.A].own], 0, 1.3, 0.5);
        fade(tl, E.killRead[0], 0, 1.7, 0.25); fade(tl, E.killRead[1], 1, 1.8, 0.3);
        fade(tl, E.mini[0].live, 0, 1.7, 0.3); fade(tl, E.mini[0].dead, 1, 1.7, 0.3);
        E.ifn.forEach((w, k) => tl.fromTo(w, { autoAlpha: 0, x: (E.kA[0] - G.tis.ifn[k][0]) * 0.5, y: (E.kA[1] - G.tis.ifn[k][1]) * 0.5 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.9, ease: MOVE }, 1.4 + k * 0.06));
        // the tissue answers with PD-L1
        E.cells.forEach((c, k) => { if (k !== G.tis.A) fade(tl, [c.pdl1, c.meets], 1, 2.3 + Math.abs(k - G.tis.A) * 0.05, 0.45); });
        // it crawls to B and stays; there PD-1 binds PD-L1 and the net falls: too weak a signal to kill
        // (over the pins of the cells between: off A, along, and down on B)
        const dx = E.kA[0] - E.kB[0], dy = E.kA[1] - E.kB[1], up = -1.1 * E.kGap;
        tl.to(E.kWrap, { x: dx * 0.72, y: dy + up, duration: 0.45, ease: 'power1.in' }, 2.7);
        tl.to(E.kWrap, { x: dx * 0.16, y: up, duration: 0.55, ease: 'none' }, 3.15);
        tl.to(E.kWrap, { x: 0, y: 0, duration: 0.4, ease: 'power1.out' }, 3.7);
        fade(tl, [E.tlG, E.tlCone], 1, 3.9, 0.45);
        ledgerTo(tl, 's5', 4.2, 0.7);
        break;
      }
      case 5: { // no PD-1: the feedback loop is broken
        if (!ko2) break;
        labelsTo(tl, 'ko2', 0, 1.8);
        const B = E.cells[G.tis.B];
        fade(tl, E.kPd1, 0, 0, 0.35);
        fade(tl, [E.tPd1, E.tChip], 0, 0.2, 0.4);
        ledgerTo(tl, 'ko2', 0.3);
        fade(tl, E.tGran, 1, 0.9, 0.5);
        fade(tl, B.dead, 1, 1.5, 0.6); fade(tl, [B.live, B.pdl1], 0, 1.6, 0.5);
        fade(tl, E.killRead[1], 0, 2.0, 0.25); fade(tl, E.killRead[2], 1, 2.1, 0.3);
        fade(tl, E.mini[1].live, 0, 2.0, 0.3); fade(tl, E.mini[1].dead, 1, 2.0, 0.3);
        E.ifnKO.forEach((w, k) => tl.fromTo(w, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: F.EASE.fade }, 1.0 + k * 0.08));
        E.cells.forEach((c) => { if (c.stressed) { fade(tl, c.stressed, 1, 2.0, 0.6); fade(tl, c.live, 0, 2.1, 0.5); } });
        break;
      }
      default:
    }
  }

  // ================================================================ controls
  const bar = ctx.h('div', { class: 'br-bar' });
  const sceneSeg = ctx.ui.segmented({
    label: 'Scene', parent: bar, value: 'node',
    options: [{ value: 'node', label: 'Lymph node' }, { value: 'tissue', label: 'Tissue' }],
    onChange: (v) => stepper.go(v === 'node' ? 3 : 5),
  });
  const ko1Seg = ctx.ui.segmented({
    label: 'CTLA-4', parent: bar, value: 'ko',
    options: [{ value: 'normal', label: 'Normal mouse' }, { value: 'ko', label: 'No CTLA-4' }],
    onChange: (v) => setKO(1, v === 'ko'),
  });
  const ko2Seg = ctx.ui.segmented({
    label: 'PD-1', parent: bar, value: 'ko',
    options: [{ value: 'normal', label: 'Normal mouse' }, { value: 'ko', label: 'No PD-1' }],
    onChange: (v) => setKO(2, v === 'ko'),
  });
  const chip = ctx.h('p', { class: 'br-chip', 'aria-live': 'polite' });
  bar.append(chip);

  function syncControls(i) {
    sceneSeg.el.hidden = !unlocked;
    sceneSeg.set(i <= 3 ? 'node' : 'tissue');
    ko1Seg.el.hidden = !(unlocked || i === 3);
    ko2Seg.el.hidden = !(unlocked || i === 5);
    ko1Seg.set(ko1 ? 'ko' : 'normal');
    ko2Seg.set(ko2 ? 'ko' : 'normal');
    const html = i === 3 && ko1 ? CHIPS.ko1 : i === 5 && ko2 ? CHIPS.ko2 : '';
    chip.innerHTML = html;
    chip.hidden = !html;
    bar.hidden = !(unlocked || i === 3 || i === 5);
    clock.set((i === 3 && ko1) || (i === 5 && ko2) ? HUD_KO[i] : HUD[i]);
  }

  /** flip a knockout. Turning it on rebuilds the timeline with it and plays its step; turning it off
   *  plays the knockout's step backwards to the normal mouse's state, then rebuilds without it. */
  let stale = false;   // the timeline still holds a knockout that was switched off
  let back = null;     // the knockout step playing backwards
  function setKO(which, on) {
    names.hide();
    back?.kill(); back = null;
    const target = which === 1 ? 3 : 5;
    const set = (v) => { if (which === 1) ko1 = v; else ko2 = v; };
    if (stepper.index !== target) { set(on); stale = false; stepper.rebuild(); stepper.go(target); return; }
    ctx.announce(on ? (which === 1 ? 'Showing a mouse without CTLA-4' : 'Showing a mouse without PD-1') : 'Showing a normal mouse');
    const labels = () => { const tl = stepper.timeline; return [tl, tl.labels[`s${target}:start`] ?? 0, tl.labels[`s${target}`]]; };
    if (on) {
      set(true); stale = false;
      stepper.rebuild();
      syncControls(target);
      names.syncAfter(stepper);
      if (ctx.reducedMotion) return;
      const [tl, t0, t1] = labels();
      tl.seek(t0, true);
      gsap.to(tl, { time: t1, duration: t1 - t0, ease: 'none', overwrite: true });
      return;
    }
    set(false);
    syncControls(target);
    if (ctx.reducedMotion) { stale = false; stepper.rebuild(); names.syncAfter(stepper); return; }
    const [tl, t0, t1] = labels();
    stale = true;
    back = gsap.to(tl, {
      time: t0, duration: Math.min(1.2, t1 - t0), ease: 'power1.inOut', overwrite: true,
      onComplete: () => { back = null; stale = false; stepper.rebuild(); names.sync(); },
    });
  }

  // ================================================================ stage and stepper
  const late = lateSteps(ctx, { steps: [0, 1, 2, 3, 4, 5].map((i) => (tl) => enterStep(tl, i)), reset: [reset, null, null, resetKnockout, resetTissue], defaults: { duration: 0.9, ease: MOVE }, done: () => names.sync() });
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 5.3: the signals a T cell receives, in a lymph node and in a tissue' },
    *draw(root, L) { E = yield* draw(root, L); },
    onLayout: () => { names.hide(); back?.kill(); back = null; stale = false; stepper?.rebuild(); if (stepper) syncControls(stepper.index); names.sync(); },
  });

  await F.breathe();
  stepper = ctx.ui.stepper({
    steps: late.steps,
    reset: late.reset,
    defaults: { duration: 0.9, ease: MOVE },
    phases: [{ label: 'Lymph node: priming', short: 'Lymph node', steps: [0, 1, 2, 3] }, { label: 'Tissue: the attack', short: 'Tissue', steps: [4, 5] }],
    onChange(i) {
      names.hide();
      back?.kill(); back = null;
      if (stale) { stale = false; stepper.rebuild(); }
      syncControls(i);
      names.syncAfter(stepper);
    },
    onComplete() { unlocked = true; syncControls(stepper ? stepper.index : 5); },
  });
  ctx.controls.append(bar);
  syncControls(0);
  late.start(stepper);

  return {
    destroy() { names.hide(); bar.remove(); },
  };
}
