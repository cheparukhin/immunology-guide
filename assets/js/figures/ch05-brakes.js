// ch05-brakes · Figure 5.3 "Accelerators and brakes", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §2 A: this figure owns why brakes exist and how they work, with no drugs.
//
// Every state is one sheet in three parts: a cell-scale scene, one loupe into the contact where the
// brake acts (molecules at nm scale), and a fixed ledger of the four signals the T cell receives
// (TCR, CD28, CTLA-4, PD-1) over a net-activity bar, with the outcome counted under it.
//   Steps 1–4  the lymph node. A helper T cell docks on a dendritic cell: its receptor reads the
//              peptide on MHC II (signal 1) and CD28 binds B7 (signal 2); it divides into 8 copies.
//              CTLA-4 arrives and takes 3 of the loupe's 4 B7 (6 of the cell's 8) from CD28, whose
//              "+" goes out; then it pulls two CTLA-4–B7 pairs into the T cell, where the B7 is
//              broken down (B7: 8 → 4). A regulatory T cell strips B7 too. Step 4 is the knockout
//              (Normal mouse = step 3): clones without a cap overflow the node, self-reactive ones
//              among them, and invade the organs of a body map.
//   Steps 5–6  the tissue. A killer T cell kills one infected cell and releases interferon-gamma;
//              the tissue cells display PD-L1; at the second infected cell PD-1 binds PD-L1, the
//              "−" damps the "+", the contact is cut short and the killer crawls on at the same
//              speed (1 of 2 killed). Step 6 is the knockout (Normal mouse = step 5): no PD-1, the
//              second cell is killed and its healthy neighbours are stressed.
// CTLA-4 sends no "−" of its own here: it works by taking B7 from CD28, so in the loupe it carries
// no chip, and its ledger row holds an unsigned ring in its own ink (engaged, sending neither "+" nor
// "−") and, in place of a bar, a count of the B7 it holds (6 of 8) or has taken in (4), in the same
// ink; its effect on the signal shows as CD28's bar shrinking and its "+" going out. A
// dashed ring always means "no signal". The net is the sum of the rows' bars, so equal rows give an
// equal net. The node loupe shows half the contact: 4 of the 8 B7 the ledger counts.
// Captions are the draft's steps (content/drafts/05-t-cells.md), through the site stepper. Hover, tap
// or keyboard names any part (F.namer). Nothing moves on its own; steps are spring-eased tweens on
// the stepper's timeline, and reduced motion lands on end states.
import * as F from '../focus/index.js';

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
  ctla4: { later: 'not made yet', grip: 'holds 6 of 8 B7, taken from CD28', took: 'took 4 B7 inside', absent: 'absent', node: 'acts mainly in the node' },
  pd1: { tissue: 'acts mainly in tissue', bound: 'bound to PD-L1', absent: 'absent' },
};
// per ledger state: [chip, push or pull (0..1 of the half track), status]. The net activity (0..1)
// is the sum of the drawn bars, signed, times NET_K: equal rows always give an equal net. CTLA-4's
// value is not a bar but the share of the cell's 8 B7 it holds or has taken (sign 0: not in the net).
const METER = { grip: 'B7 held', took: 'B7 taken in' };   // its count's label, by status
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
const zoneOf = (v) => (ZONES.find((z) => v < z.to) || ZONES[2]).name;

// name cards: a name and one to three short lines (functions are read when the card opens)
const NAMES = {
  dc: ['Dendritic cell', 'Brought a viral peptide from the infection. Shows it on MHC class II, with B7 beside it.'],
  helper: ['Helper T cell', 'Its receptor fits the peptide. Activated, it divides into a clone of identical cells.'],
  clone: ['Copies of the helper T cell', 'Its clone: all carry the same receptor.'],
  treg: ['Regulatory T cell', 'Carries CTLA-4 all the time and strips B7 from dendritic cells, restraining other T cells.'],
  tregKO: ['Regulatory T cell', 'In this mouse it lacks CTLA-4 too, so it cannot strip B7 from dendritic cells.'],
  uncapped: ['Activated T cell', 'Without CTLA-4, on Tregs or on these cells, B7 stays plentiful and clones keep dividing.'],
  selfT: ['Self-reactive T cell', 'Its receptor fits a self peptide. Without CTLA-4, it activates too.'],
  lungs: ['Lungs', 'Invaded by self-reactive T cells in mice born without CTLA-4.'],
  heart: ['Heart', 'Invaded by self-reactive T cells in mice born without CTLA-4.'],
  liver: ['Liver', 'Invaded by self-reactive T cells in mice born without CTLA-4.'],
  pancreas: ['Pancreas', 'Invaded by self-reactive T cells in mice born without CTLA-4.'],
  tcr: ['T-cell receptor', 'Reads the peptide held by MHC: signal 1, the “+” beside the ring.'],
  mhc2: ['MHC class II', 'The dendritic cell’s display molecule, holding a viral peptide.'],
  cd28: ['CD28', 'The accelerator. Bound to B7 it sends signal 2, a “+”; with no B7 it sends nothing.'],
  ctla4: ['CTLA-4', 'A brake, made after activation. It grips B7 far more tightly than CD28 and can pull it into the T cell.'],
  b7: ['B7', 'Two proteins, CD80 and CD86. CD28 and CTLA-4 bind both; CTLA-4 binds much more tightly.'],
  endo: ['Endosome', 'A vesicle inside the T cell, where B7 taken from the dendritic cell is broken down.'],
  killer: ['Killer T cell', 'An activated CD8 T cell: it kills infected cells and releases interferon-gamma.'],
  infected: ['Infected cell', 'Shows viral peptides on MHC class I.'],
  tissue: ['Tissue cell', 'Healthy, with no viral peptide on show. Interferon-gamma makes it display PD-L1.'],
  stressed: ['Tissue cell, stressed', 'Healthy, harmed by the attack. Without PD-1, self-reactive T cells escape too; autoimmunity follows over months.'],
  ifng: ['Interferon-gamma', 'A signal molecule from the killer. Nearby cells display PD-L1 and more MHC class I.'],
  pd1: ['PD-1', 'A brake on the T cell. Bound by PD-L1, it sends a “−” that damps the “+”.'],
  pdl1: ['PD-L1', 'PD-1’s partner, displayed when cells sense interferon-gamma.'],
  mhc1: ['MHC class I', 'Holds a viral peptide: what the killer’s receptor reads.'],
  gran: ['Granules', 'Perforin and granzymes, released across the gap: the target cell dies.'],
  where: ['A simplification', 'Each brake mostly works where shown, but also acts in the other place to some extent.'],
};

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 640 }, tablet: { w: 600, h: 704 }, compact: { w: 328, h: 968 } };

function geom(name) {
  // loupe labels: { at: a named point, pos: [x, y] in the loupe's local units (or stage: [x, y]), anchor, gloss }
  if (name === 'compact') {
    return {
      name, narrow: true, pad: 16,
      led: { x: 16, title: 684, y0: 698, step: 44, chipR: 10, nameDx: 28, trackX: 236, trackW: 76 },
      net: { x: 16, y: 900, w: 296, h: 12 },
      note: [16, 958],
      out: { capsX: 16, capsY: 74, readX: 16, readY: 116, tileX: 132, tileY: 90, cell: 14, gap: 4, cols: 8, mini: [[154, 102], [192, 102]], miniR: 15 },
      node: {
        cap: { cx: 158, cy: 236, rx: 146, ry: 102 }, caps: [312, 146, 'end'],
        dc: { x: 112, y: 254, r: 24, arms: 6, seed: 4 }, dockAng: -30, hR: 13, hFrom: [44, -30],
        clones: [[48, 192], [84, 172], [122, 162], [160, 168], [196, 182], [66, 230], [232, 206]], cR: 10,
        tregAng: 75, tR: 12,
        ko: { n: 20, r: 9, x0: 20, x1: 300, y0: 140, y1: 334, spill: null, seed: 7 },
        body: { x: 196, y: 536, s: 0.72 }, koArrow: null,
        lab: {
          dc: { x: 16, y: 318, gloss: [] },
          clones1: { x: 16, y: 146, gloss: [] }, clones3: { x: 16, y: 146, gloss: [] },
          treg: { x: 304, y: 300, anchor: 'end', gloss: ['strips B7 too'] },
          tregKO: { x: 16, y: 362, gloss: ['no CTLA-4 either: B7 not stripped'] },
          uncapped: { x: 16, y: 146, gloss: [] }, selfR: null,
          organsT: [16, 408, 'start'], lungs: [96, 484, 'end'], heart: [296, 508, 'end'], liver: [96, 564, 'end'], pancreas: [296, 622, 'end'],
        },
      },
      nl: {
        cx: 164, cy: 488, r: 150, s: 4, yT: -6, cd28: [-96, -50, 50, 96], ctla4: [-119, -73, 73, 119],
        endo: [[-106, -62], [106, -62]], endoR: 15, ringR: 18, chipR: 8, ringAng: -150, sigR: 8,
        capsT: [0, -118], capsD: [0, 136],
        lab: {
          tcr: { at: 'tcr', pos: [-24, -82], anchor: 'end', name: 'Receptor', gloss: ['signal 1'] },
          cd28a: { at: 'cd28:2', pos: [26, -82], gloss: ['binds B7:', 'signal 2'] },
          b7a: { at: 'b7:2', pos: [22, 96], gloss: ['binds CD28'] },
          pep: { at: 'pep', pos: [-20, 96], anchor: 'end', name: 'Peptide', gloss: ['on MHC II'] },
          ctla4a: { at: 'ctla4:1', pos: [-24, -82], anchor: 'end', gloss: ['grips B7', 'tighter'] },
          cd28b: { at: 'cd28:3', pos: [26, -82], gloss: ['its B7 taken'] },
          endo: { at: 'endo:1', pos: [0, -84], anchor: 'middle', gloss: ['broken down'] },
          b7b: { at: 'b7:2', pos: [22, 96], gloss: ['half are gone'] },
        },
        half: [164, 658],
      },
      tis: {
        row: 262, r: 27, xs: [-8, 50, 108, 166, 224, 282, 340], A: 1, B: 4, kR: 17, dxEnd: 8,
        ifn: [[70, 188], [116, 176], [172, 190], [214, 170], [266, 196], [30, 204]], ifnKO: [[140, 204], [296, 186], [252, 170]],
        lab: {
          ifn: { x: 16, y: 146, gloss: ['from the killer: raises PD-L1'], to: 1 },
          killedA: { x: 16, y: 330, gloss: [] }, spared: { x: 312, y: 330, anchor: 'end', gloss: [] },
          killedB: { x: 312, y: 330, anchor: 'end', gloss: [] }, neigh: null,
        },
      },
      tl: {
        cx: 164, cy: 488, r: 150, s: 4.4, yT: -30, xT: -44, xP: 62, ringR: 20, chipR: 8, ringAng: -150, sigR: 8,
        capsT: [0, -118], capsD: [0, 134],
        lab: {
          rcpt: null,
          fb: { at: 'pd1', pos: [30, -92], anchor: 'end', gloss: ['binds PD-L1: a “−” signal', 'that slows the attack'] },
          pdl1a: { at: 'pdl1', pos: [48, 94], anchor: 'end', gloss: ['raised by IFN-γ'] },
          pdl1b: { at: 'pdl1', pos: [48, 94], anchor: 'end', gloss: ['nothing to bind'] },
        },
      },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: true, pad: 24,
      led: { x: 24, title: 482, y0: 498, step: 50, chipR: 10, nameDx: 28, trackX: 222, trackW: 88 },
      net: { x: 344, y: 504, w: 232, h: 14 },
      note: [344, 572],
      out: { capsX: 344, capsY: 612, readX: 344, readY: 656, tileX: 476, tileY: 624, cell: 14, gap: 4, cols: 4, mini: [[494, 640], [536, 640]], miniR: 16 },
      node: {
        cap: { cx: 150, cy: 250, rx: 132, ry: 170 }, caps: [150, 446, 'middle'],
        dc: { x: 136, y: 286, r: 30, arms: 6, seed: 4 }, dockAng: -36, hR: 16, hFrom: [54, -44],
        clones: [[66, 176], [104, 154], [144, 146], [186, 160], [80, 222], [128, 200], [46, 266]], cR: 12,
        tregAng: 75, tR: 14,
        ko: { n: 24, r: 11, x0: 22, x1: 290, y0: 96, y1: 428, spill: null, seed: 7 },
        body: { x: 440, y: 284, s: 0.84 }, koArrow: [[268, 196], [300, 184], [330, 190]],
        lab: {
          dc: { x: 30, y: 404, gloss: ['presents the peptide'] },
          clones1: { x: 34, y: 116, gloss: ['dividing'] }, clones3: { x: 34, y: 116, gloss: ['levelling off'] },
          treg: { x: 168, y: 378, gloss: ['strips B7 too'] },
          tregKO: { x: 30, y: 396, gloss: ['no CTLA-4 either:', 'B7 not stripped'] },
          uncapped: { x: 34, y: 116, gloss: ['mostly helpers'] }, selfR: { x: 318, y: 446, gloss: ['activated too'] },
          organsT: [440, 84, 'middle'], lungs: [348, 230, 'end'], heart: [540, 266, 'start'], liver: [348, 346, 'end'], pancreas: [540, 384, 'start'],
        },
      },
      nl: {
        cx: 440, cy: 248, r: 150, s: 4.2, yT: -8, cd28: [-100, -52, 52, 100], ctla4: [-124, -76, 76, 124],
        endo: [[-108, -64], [108, -64]], endoR: 16, ringR: 19, chipR: 8, ringAng: -150, sigR: 8,
        capsT: [0, -120], capsD: [0, 134],
        lab: {
          tcr: { at: 'tcr', pos: [-26, -84], anchor: 'end', name: 'Receptor', gloss: ['signal 1'] },
          cd28a: { at: 'cd28:2', pos: [28, -84], gloss: ['binds B7:', 'signal 2'] },
          b7a: { at: 'b7:2', pos: [24, 98], gloss: ['binds CD28'] },
          pep: { at: 'pep', pos: [-20, 98], anchor: 'end', name: 'Peptide', gloss: ['on MHC II'] },
          ctla4a: { at: 'ctla4:1', pos: [-26, -84], anchor: 'end', gloss: ['grips B7', 'tighter'] },
          cd28b: { at: 'cd28:3', pos: [28, -84], gloss: ['its B7 taken'] },
          endo: { at: 'endo:1', pos: [0, -84], anchor: 'middle', gloss: ['broken down'] },
          b7b: { at: 'b7:2', pos: [24, 98], gloss: ['half are gone'] },
        },
        half: [440, 422],
      },
      tis: {
        row: 346, r: 32, xs: [-4, 66, 136, 206, 276, 346, 416, 486, 556, 626], A: 1, B: 4, kR: 20, dxEnd: 12,
        ifn: [[90, 262], [146, 244], [206, 272], [250, 232], [318, 262], [40, 282]], ifnKO: [[160, 218], [380, 268], [110, 222], [40, 236]],
        lab: {
          ifn: { x: 24, y: 172, gloss: ['from the killer', 'raises PD-L1 and MHC I'], to: 1 },
          killedA: { x: 24, y: 424, gloss: ['first infected cell'] }, spared: { x: 290, y: 424, gloss: ['contact cut short'] },
          killedB: { x: 290, y: 424, gloss: [] }, neigh: { x: 576, y: 424, anchor: 'end', gloss: ['self-reactive T cells', 'go unchecked too'] },
        },
      },
      tl: {
        cx: 446, cy: 172, r: 128, s: 4.4, yT: -30, xT: -44, xP: 60, ringR: 20, chipR: 8, ringAng: -150, sigR: 8,
        capsT: [0, -100], capsD: [0, 116],
        lab: {
          rcpt: { at: 'tcr', stage: [306, 72], anchor: 'end', gloss: ['reads the', 'viral peptide'] },
          fb: { at: 'pd1', pos: [34, -78], anchor: 'end', gloss: ['binds PD-L1: a “−”', 'that slows the attack'] },
          pdl1a: { at: 'pdl1', pos: [46, 80], anchor: 'end', gloss: ['raised by IFN-γ'] },
          pdl1b: { at: 'pdl1', pos: [46, 80], anchor: 'end', gloss: ['nothing to bind'] },
        },
      },
    };
  }
  return {
    name, narrow: false, pad: 24,
    led: { x: 836, title: 92, y0: 114, step: 58, chipR: 11, nameDx: 30, trackX: 1024, trackW: 104 },
    net: { x: 836, y: 378, w: 292, h: 14 },
    note: [836, 448],
    out: { capsX: 836, capsY: 494, readX: 836, readY: 540, tileX: 986, tileY: 508, cell: 16, gap: 4, cols: 4, mini: [[1004, 524], [1050, 524]], miniR: 18 },
    node: {
      cap: { cx: 205, cy: 384, rx: 182, ry: 222 }, caps: [205, 628, 'middle'],
      dc: { x: 186, y: 412, r: 40, arms: 6, seed: 4 }, dockAng: -38, hR: 22, hFrom: [70, -58],
      clones: [[82, 262], [128, 232], [180, 214], [234, 226], [100, 316], [152, 292], [56, 366]], cR: 15,
      tregAng: 75, tR: 18,
      ko: { n: 26, r: 13, x0: 30, x1: 470, y0: 172, y1: 600, spill: [392, 470, 230, 470], seed: 7 },
      body: { x: 622, y: 384, s: 1.0 }, koArrow: [[410, 300], [462, 280], [514, 286]],
      lab: {
        dc: { x: 36, y: 548, gloss: ['presents the peptide'] },
        clones1: { x: 40, y: 192, gloss: ['dividing'] }, clones3: { x: 40, y: 192, gloss: ['levelling off'] },
        treg: { x: 252, y: 548, gloss: ['strips B7 too'] },
        tregKO: { x: 252, y: 540, gloss: ['no CTLA-4 either:', 'B7 not stripped'] },
        uncapped: { x: 40, y: 140, gloss: ['mostly helpers'] }, selfR: { x: 470, y: 552, gloss: ['activated too'] },
        organsT: [622, 136, 'middle'], lungs: [516, 236, 'end'], heart: [728, 300, 'start'], liver: [516, 452, 'end'], pancreas: [728, 488, 'start'],
      },
    },
    nl: {
      cx: 606, cy: 338, r: 200, s: 5.4, yT: -10, cd28: [-124, -58, 58, 124], ctla4: [-157, -91, 91, 157],
      endo: [[-140, -72], [140, -72]], endoR: 22, ringR: 24, chipR: 9, ringAng: -150, sigR: 9,
      capsT: [0, -166], capsD: [0, 180],
      lab: {
        tcr: { at: 'tcr', pos: [-30, -112], anchor: 'end', gloss: ['signal 1'] },
        cd28a: { at: 'cd28:3', pos: [36, -112], gloss: ['binds B7: signal 2'] },
        b7a: { at: 'b7:2', pos: [30, 128], gloss: ['binds CD28'] },
        pep: { at: 'pep', pos: [-24, 128], anchor: 'end', name: 'Viral peptide', gloss: ['on MHC class II'] },
        ctla4a: { at: 'ctla4:1', pos: [-30, -112], anchor: 'end', gloss: ['grips B7 tighter'] },
        cd28b: { at: 'cd28:3', pos: [36, -112], gloss: ['its B7 taken'] },
        endo: { at: 'endo:1', pos: [0, -112], anchor: 'middle', gloss: ['broken down inside'] },
        b7b: { at: 'b7:2', pos: [30, 128], gloss: ['half are gone'] },
      },
      half: [606, 566],
    },
    tis: {
      row: 520, r: 40, xs: [10, 96, 182, 268, 354, 440, 526, 612, 698, 784], A: 2, B: 5, kR: 26, dxEnd: 16,
      ifn: [[150, 430], [232, 404], [300, 440], [372, 396], [520, 430], [92, 452]], ifnKO: [[200, 368], [580, 410], [660, 440], [120, 392]],
      lab: {
        ifn: { x: 186, y: 300, gloss: ['from the killer', 'raises PD-L1 and MHC I'], to: 1 },
        killedA: { x: 24, y: 404, gloss: ['first infected cell'] }, spared: { x: 252, y: 604, gloss: ['contact cut short'] },
        killedB: { x: 252, y: 604, gloss: ['second infected cell'] }, neigh: { x: 560, y: 604, gloss: ['self-reactive T cells go unchecked too'] },
      },
    },
    tl: {
      cx: 610, cy: 232, r: 176, s: 5.6, yT: -46, xT: -60, xP: 80, ringR: 24, chipR: 10, ringAng: -150, sigR: 10,
      capsT: [0, -140], capsD: [0, 150],
      lab: {
        rcpt: { at: 'tcr', stage: [256, 134], gloss: ['reads the viral peptide'] },
        fb: { at: 'pd1', pos: [58, -104], anchor: 'end', gloss: ['binds PD-L1: a “−” signal', 'that slows the attack'] },
        pdl1a: { at: 'pdl1', pos: [62, 106], anchor: 'end', gloss: ['raised by IFN-γ'] },
        pdl1b: { at: 'pdl1', pos: [62, 106], anchor: 'end', gloss: ['nothing to bind'] },
      },
    },
  };
}

// which in-stage labels each state shows
const LABELS = {
  s0: [],
  s1: ['dc', 'clones1', 'tcr', 'pep', 'cd28a', 'b7a'],
  s2: ['dc', 'clones1', 'ctla4a', 'cd28b'],
  s3: ['dc', 'clones3', 'treg', 'endo', 'b7b'],
  ko1: ['uncapped', 'selfR', 'tregKO', 'organsT', 'lungs', 'heart', 'liver', 'pancreas'],
  s5: ['ifn', 'killedA', 'spared', 'rcpt', 'fb', 'pdl1a'],
  ko2: ['ifn', 'killedA', 'killedB', 'neigh', 'rcpt', 'pdl1b'],
};

const STYLE = `
[data-figure="${ID}"] .br-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .br-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .br-labels { transition: none; } }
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

// ------------------------------------------------------------------ local parts (kit requests)
/** a lymph node at cell scale: a bean-shaped capsule over a paler cortex band; ground (its name sits on it) */
function lymphNode(p, { cx, cy, rx, ry }) {
  const grp = F.g(p, { class: 'br-node' });
  const t = F.tone('lymph', 'faint'), c = F.tone('lymph', 'context');
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const notch = Math.exp(-Math.pow(Math.atan2(Math.sin(a), Math.cos(a)) / 0.3, 2)) * 0.16;   // the hilum, on the right
    pts.push([cx + Math.cos(a) * rx * (1 - notch), cy + Math.sin(a) * ry * (1 - notch * 0.2)]);
  }
  F.el('path', { d: F.polyD(pts, true), fill: t.wash, stroke: c.line, 'stroke-width': 2, class: 'fk-ground' }, grp);
  const inner = pts.map(([x, y]) => [cx + (x - cx) * 0.82, cy + (y - cy) * 0.8]);
  F.el('path', { d: F.polyD(inner, true), fill: F.mix(t.wash, INK.paper, 0.45), stroke: 'none', class: 'fk-ground' }, grp);
  const inside = (x, y, m = 0) => ((x - cx) / (rx - m)) ** 2 + ((y - cy) / (ry - m)) ** 2 < 1;
  return { grp, inside };
}

/** a body: head, torso and four organs as flat solids in the body-cell sand; returns organ anchors and groups */
function bodyMap(p, { x, y, s = 1 }) {
  const grp = F.g(p, { class: 'br-body' });
  const skin = F.tone('healthy', 'faint');
  const X = (u) => x + u * s, Y = (v) => y + v * s;
  F.el('path', { d: F.circleD(X(0), Y(-150), 34 * s), fill: skin.wash, stroke: skin.line, 'stroke-width': 1.4, class: 'fk-ground' }, grp);
  const torso = `M${X(-26)},${Y(-112)} C${X(-90)},${Y(-104)} ${X(-96)},${Y(-70)} ${X(-92)},${Y(0)} L${X(-82)},${Y(150)} C${X(-50)},${Y(168)} ${X(50)},${Y(168)} ${X(82)},${Y(150)} L${X(92)},${Y(0)} C${X(96)},${Y(-70)} ${X(90)},${Y(-104)} ${X(26)},${Y(-112)} Z`;
  F.el('path', { d: torso, fill: skin.wash, stroke: skin.line, 'stroke-width': 1.4, class: 'fk-ground' }, grp);
  const R = F.ramp('healthy');
  const pale = { lit: F.mix(R.wash, R.body, 0.5), sh: R.body, line: R.rim }, deep = { lit: R.body, sh: R.mid, line: R.rim };
  const organ = (key, look, d, size) => { const og = F.g(grp, { 'data-organ': key }); F.solid(og, d, look, { size: size * s, line: true, lw: 1.2 }); return og; };
  const g = { lungs: F.g(grp, { 'data-organ': 'lungs' }) };
  // the two lungs share one hit group
  for (const side of [-1, 1]) F.solid(g.lungs, `M${X(14 * side)},${Y(-90)} C${X(60 * side)},${Y(-92)} ${X(70 * side)},${Y(-20)} ${X(60 * side)},${Y(10)} C${X(40 * side)},${Y(16)} ${X(16 * side)},${Y(8)} ${X(12 * side)},${Y(-12)} Z`, pale, { size: 70 * s, line: true, lw: 1.2 });
  g.heart = organ('heart', deep, `M${X(-4)},${Y(-34)} C${X(-26)},${Y(-44)} ${X(-30)},${Y(-12)} ${X(2)},${Y(14)} C${X(28)},${Y(-6)} ${X(26)},${Y(-40)} ${X(4)},${Y(-34)} Z`, 40);
  g.liver = organ('liver', deep, `M${X(-74)},${Y(30)} C${X(-60)},${Y(20)} ${X(10)},${Y(22)} ${X(20)},${Y(34)} C${X(6)},${Y(56)} ${X(-40)},${Y(74)} ${X(-70)},${Y(66)} Z`, 50);
  g.pancreas = organ('pancreas', pale, `M${X(-4)},${Y(86)} C${X(14)},${Y(74)} ${X(54)},${Y(72)} ${X(66)},${Y(80)} C${X(52)},${Y(94)} ${X(16)},${Y(98)} ${X(-4)},${Y(96)} Z`, 26);
  const at = { lungs: [X(-40), Y(-40)], lungR: [X(42), Y(-40)], heart: [X(2), Y(-16)], liver: [X(-34), Y(46)], pancreas: [X(32), Y(86)] };
  return { grp, g, at, X, Y };
}

/** a signal chip with no sign: a hollow ring in the molecule's ink at the kit chip's weight (engaged,
 *  sending neither "+" nor "−"); kit request: chip({ sign: 0, state: 'silent' }) */
function unsignedRing(p, { x, y, r, color }) {
  const grp = F.g(p);
  const w = Math.max(1.6, r * 0.22);
  F.el('circle', { cx: x, cy: y, r: r - w / 2, fill: INK.paper, stroke: color, 'stroke-width': w }, grp);
  return grp;
}

/** B7 taken into the T cell: the kit's endosome (no cargo) holding B7 pieces in the B7 role, breaking up */
function b7Endosome(p, { x, y, r }) {
  const e = F.endosome(p, { x, y, r, cargo: 0, tagged: 0, host: 'cd4' });
  const q = F.rng(17);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * 360 + 30, [cx, cy] = F.polar(x, y, r * 0.42, a), k = 1 - i * 0.22;
    F.solid(e.grp, F.rrect(cx, cy, r * 0.3 * k, r * 0.46 * k, r * 0.1 * k), 'b7', { size: r * 0.46 * k, line: true, lw: 0.9 });
    for (let j = 0; j < i; j++) { const [fx, fy] = F.polar(cx, cy, r * 0.3, a + 70 + j * 60 + q() * 20); F.dot(e.grp, fx, fy, Math.max(1.4, r * 0.07), 'b7'); }
  }
  return e;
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

  // while a name card is open, the step labels step back (their leaders would cross the card)
  const names = F.namer(ctx, { chars: 40, onChange: (rec) => E?.labs.classList.toggle('is-off', !!rec) });
  const nameOf = (key, fill, extra = {}) => ({ kind: key, fill, name: NAMES[key][0], gloss: NAMES[key][1], ...extra });

  // ================================================================ drawing
  function draw(root, L) {
    const G = geom(L.name);
    const e = { G, L, labels: {}, cells: 0 };
    e.nodeG = F.g(root, { class: 'br-scene-node' });
    e.tisG = F.g(root, { class: 'br-scene-tissue' });
    e.nlG = F.g(root, { class: 'br-loupe-node' });
    e.tlG = F.g(root, { class: 'br-loupe-tissue' });
    e.read = F.g(root, { class: 'br-readouts' });
    e.labs = F.g(root, { class: 'br-labels' });
    drawNode(e);
    drawNodeLoupe(e);
    drawTissue(e);
    drawTissueLoupe(e);
    drawLedger(e);
    drawOutcomes(e);
    // the kit numbers labels with a page-wide counter, so their ids depend on which Focus figure
    // mounted first; renumber them per figure (labels and their leaders alike) to keep jumps,
    // reloads and stepper-check comparable (kit request)
    const ids = new Map();
    for (const n of root.querySelectorAll('[data-fk-label]')) {
      const v = n.getAttribute('data-fk-label');
      if (!ids.has(v)) ids.set(v, `${ID}-l${ids.size + 1}`);
      n.setAttribute('data-fk-label', ids.get(v));
    }
    return e;
  }

  /** a step label: drawn once, hidden, shown by the states that list it */
  function stepLabel(e, key, p, opts) {
    if (!opts) return null;
    const lb = F.label(p, opts);
    F.setAlpha(lb.grp, 0);
    e.labels[key] = lb.grp;
    return lb;
  }

  // ---------------------------------------------------------------- the lymph node (steps 1–4)
  function drawNode(e) {
    const { G } = e, N = G.node, p = e.nodeG;
    const back = F.g(p), cells = F.g(p), front = F.g(p);
    e.capsule = lymphNode(back, N.cap);
    e.capsLN = F.caps(front, N.caps[0], N.caps[1], 'Lymph node', { anchor: N.caps[2], fill: F.tone('lymph').text });

    // the dendritic cell, with MHC II (foreign peptide) and B7 pins between its processes
    const D = N.dc;
    const dcW = F.g(cells);
    const dc = F.dendritic(dcW, { x: D.x, y: D.y, r: D.r, arms: D.arms, seed: D.seed, state: 'mature', emph: 'context' });
    e.dc = dc;
    const pinG = F.g(dcW);
    const len = Math.max(3, D.r * 0.2), pr = Math.max(1.8, D.r * 0.11);
    const tipAng = dc.at.tips.map(([tx, ty]) => Math.atan2(ty - D.y, tx - D.x) / F.D2R);
    e.dcB7 = [];
    tipAng.forEach((a, i) => {
      const mid = a + 180 / D.arms;
      const [px, py, n] = dc.edge(mid, 0.4);
      if (i % 2) e.dcB7.push(F.b7Pin(pinG, { x: px, y: py, ang: n, len, r: pr }).grp);
      else F.mhcPin(pinG, { x: px, y: py, ang: n, len, r: pr, role: 'hot' });
      if (i % 2) { const [qx, qy, m] = dc.edge(mid + 16, 0.4); e.dcB7.push(F.b7Pin(pinG, { x: qx, y: qy, ang: m, len, r: pr }).grp); }
    });
    names.add(dcW, nameOf('dc', F.tone('dc').text));

    // the helper T cell: naive as it arrives, activated once docked
    const [ex, ey, en] = dc.edge(N.dockAng);
    const hx = ex + Math.cos(en * F.D2R) * N.hR * 1.32, hy = ey + Math.sin(en * F.D2R) * N.hR * 1.32;
    e.dock = [hx, hy];
    e.contact = [ex + Math.cos(en * F.D2R) * N.hR * 0.08, ey + Math.sin(en * F.D2R) * N.hR * 0.08];
    e.hWrap = F.g(cells);
    e.hNaive = F.tCell(e.hWrap, { x: 0, y: 0, r: N.hR * 0.9, kind: 'cd4', state: 'naive' }).grp;
    e.hAct = F.tCell(e.hWrap, { x: 0, y: 0, r: N.hR, kind: 'cd4', state: 'activated', polarity: en + 180 }).grp;
    names.add(e.hWrap, nameOf('helper', F.tone('cd4').text));

    // its clone: 7 more copies
    e.clones = N.clones.map(([x, y], i) => {
      const w = F.g(cells);
      F.tCell(w, { x, y, r: N.cR, kind: 'cd4', state: 'activated', polarity: -60 + i * 47, emph: 'context', seed: i + 3 });
      names.add(w, nameOf('clone', F.tone('cd4').text));
      return w;
    });

    // a regulatory T cell docked on another process
    const [tx, ty, tn] = dc.edge(N.tregAng);
    const tw = F.g(cells);
    F.regT(tw, { x: tx + Math.cos(tn * F.D2R) * N.tR * 1.08, y: ty + Math.sin(tn * F.D2R) * N.tR * 1.08, r: N.tR, state: 'activated', polarity: tn + 180 });
    e.treg = tw;
    e.tregAt = [tx + Math.cos(tn * F.D2R) * N.tR * 1.08, ty + Math.sin(tn * F.D2R) * N.tR * 1.08];
    names.add(tw, { ...nameOf('treg', F.tone('treg').text), gloss: () => (ko1 && stepper?.index === 3 ? NAMES.tregKO[1] : NAMES.treg[1]) });

    // step 4, no CTLA-4: clones without a cap fill the node and spill out; a few are self-reactive
    const K = N.ko, rr = F.rng(K.seed);
    const pts = [];
    const busy = [[D.x, D.y, D.r * 2.1], [hx, hy, N.hR * 1.6], [e.tregAt[0], e.tregAt[1], N.tR * 1.6], ...N.clones.map(([x, y]) => [x, y, N.cR + 2])];
    const busyName = { dc: 'Dendritic cell', uncapped: 'Clones without a cap', selfR: 'Self-reactive clones', tregKO: 'Regulatory T cell' };
    for (const key of Object.keys(busyName)) {
      const o = N.lab[key]; if (!o) continue;
      const b = F.measureLabel(e.labs, { x: o.x, y: o.y, name: busyName[key], gloss: o.gloss, anchor: o.anchor || 'start' });
      busy.push(['box', b]);
      // keep the Treg's knockout leader clear too: a corridor from its block up to the cell
      if (key === 'tregKO') {
        const [tx2, ty2] = e.tregAt, lx = Math.min(Math.max(tx2, b.x0), b.x1);
        busy.push(['box', { x0: Math.min(tx2, lx) - 6, x1: Math.max(tx2, lx) + 6, y0: Math.min(ty2, b.y0), y1: Math.max(ty2, b.y0) }]);
      }
    }
    const free = (x, y, r) => busy.every((b) => (b[0] === 'box' ? (x + r < b[1].x0 - 4 || x - r > b[1].x1 + 4 || y + r < b[1].y0 - 4 || y - r > b[1].y1 + 4) : Math.hypot(x - b[0], y - b[1]) > b[2] + r));
    for (let i = 0; i < 2000 && pts.length < K.n; i++) {
      const x = K.x0 + rr() * (K.x1 - K.x0), y = K.y0 + rr() * (K.y1 - K.y0);
      const inNode = e.capsule.inside(x, y, K.r + 4);
      const out = K.spill && x > K.spill[0] && x < K.spill[1] && y > K.spill[2] && y < K.spill[3];
      if (!inNode && !out) continue;
      if (!free(x, y, K.r + 2)) continue;
      if (pts.some(([a, b]) => Math.hypot(a - x, b - y) < K.r * 2.3)) continue;
      pts.push([x, y]);
    }
    e.koG = F.g(cells);
    e.koCells = [];
    e.koSelf = [];
    pts.forEach(([x, y], i) => {
      const self = i % 4 === 1;
      const w = F.g(e.koG);
      F.tCell(w, { x, y, r: K.r, kind: 'cd4', state: 'activated', polarity: K.spill && x > K.spill[0] - 30 ? 0 : -40 + i * 53, emph: self ? 'subject' : 'context', seed: i + 11 });
      names.add(w, nameOf(self ? 'selfT' : 'uncapped', F.tone('cd4').text));
      e.koCells.push(w);
      if (self) e.koSelf.push([x, y, K.r]);
    });
    e.koPts = pts.map(([x, y]) => [x, y, K.r]);
    e.koArrow = N.koArrow ? F.arrow(e.koG, N.koArrow, { color: INK.lead, w: 1.4, head: 8 }) : null;
    // the body map, organs invaded (it takes the loupe's place)
    e.bodyG = F.g(p);
    const bm = bodyMap(e.bodyG, N.body);
    e.organT = F.g(e.bodyG);
    const r2 = F.rng(9), tr = Math.max(4.5, 6 * N.body.s);
    for (const k of ['lungs', 'lungR', 'heart', 'liver', 'pancreas']) {
      const [ox, oy] = bm.at[k];
      // activated, in the self-reactive clones' style: these are the cells that left the node
      for (let j = 0; j < 2; j++) F.tCell(e.organT, { x: ox + (j ? 7 : -7) * N.body.s + (r2() - 0.5) * 6, y: oy + (r2() - 0.5) * 8, r: tr, kind: 'cd4', state: 'activated', polarity: j ? 20 : 200, emph: 'subject', seed: 30 + j });
    }
    names.add(bm.g.lungs, nameOf('lungs', INK.type));
    names.add(bm.g.heart, nameOf('heart', INK.type));
    names.add(bm.g.liver, nameOf('liver', INK.type));
    names.add(bm.g.pancreas, nameOf('pancreas', INK.type));

    // labels
    const Lb = N.lab, tl = e.labs;
    const cd4t = F.tone('cd4').text;
    stepLabel(e, 'dc', tl, Lb.dc && { x: Lb.dc.x, y: Lb.dc.y, name: 'Dendritic cell', gloss: Lb.dc.gloss, fill: F.tone('dc').text, anchor: Lb.dc.anchor || 'start', to: (b) => nearArm(dc, b) });
    const cl = e.clones.map((w, i) => [...N.clones[i], N.cR]);
    stepLabel(e, 'clones1', tl, { x: Lb.clones1.x, y: Lb.clones1.y, name: '8 copies', gloss: Lb.clones1.gloss, fill: cd4t, to: F.nearestClear(cl) });
    stepLabel(e, 'clones3', tl, { x: Lb.clones3.x, y: Lb.clones3.y, name: '8 copies', gloss: Lb.clones3.gloss, fill: cd4t, to: F.nearestClear(cl) });
    const tregTo = [e.tregAt[0] + N.tR * 0.4, e.tregAt[1] + N.tR * 0.55];
    stepLabel(e, 'treg', tl, Lb.treg && { x: Lb.treg.x, y: Lb.treg.y, anchor: Lb.treg.anchor || 'start', name: 'Regulatory T cell', gloss: Lb.treg.gloss, fill: F.tone('treg').text, to: tregTo });
    stepLabel(e, 'tregKO', tl, Lb.tregKO && { x: Lb.tregKO.x, y: Lb.tregKO.y, anchor: Lb.tregKO.anchor || 'start', name: 'Regulatory T cell', gloss: Lb.tregKO.gloss, fill: F.tone('treg').text, to: tregTo });
    const unself = e.koPts.filter((_, i) => i % 4 !== 1);
    stepLabel(e, 'uncapped', tl, { x: Lb.uncapped.x, y: Lb.uncapped.y, name: 'Clones without a cap', gloss: Lb.uncapped.gloss, fill: cd4t, to: F.nearestClear(unself) });
    stepLabel(e, 'selfR', tl, Lb.selfR && { x: Lb.selfR.x, y: Lb.selfR.y, name: 'Self-reactive clones', gloss: Lb.selfR.gloss, fill: cd4t, to: F.nearestClear(e.koSelf) });
    const OT = Lb.organsT;
    const og = F.g(tl);
    F.caps(og, OT[0], OT[1], 'Organs invaded', { anchor: OT[2], fill: INK.type2 });
    F.lines(og, OT[0], OT[1] + 18, ['by self-reactive T cells,', 'by 3–4 weeks of age'], 'fk-gloss', { anchor: OT[2], fill: INK.type2 });
    F.setAlpha(og, 0); e.labels.organsT = og;
    const organLab = (key, at, target) => stepLabel(e, key, tl, { x: at[0], y: at[1], anchor: at[2], name: NAMES[key][0], fill: INK.type, to: target });
    organLab('lungs', Lb.lungs, [bm.at.lungs[0] - 12 * N.body.s, bm.at.lungs[1] - 26 * N.body.s]);
    organLab('heart', Lb.heart, [bm.at.heart[0] + 14 * N.body.s, bm.at.heart[1] - 12 * N.body.s]);
    organLab('liver', Lb.liver, [bm.at.liver[0] - 24 * N.body.s, bm.at.liver[1] + 10 * N.body.s]);
    organLab('pancreas', Lb.pancreas, [bm.at.pancreas[0] + 22 * N.body.s, bm.at.pancreas[1] + 4 * N.body.s]);
  }
  // a dendritic cell's leader target: the process tip nearest the label
  function nearArm(dc, b) {
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    let best = null, bd = Infinity;
    for (const [x, y] of dc.at.tips) { const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = [x, y]; } }
    const [x, y] = best;
    return [x + (dc.x - x) * 0.12, y + (dc.y - y) * 0.12];
  }

  // ---------------------------------------------------------------- the contact in the node, magnified
  function drawNodeLoupe(e) {
    const { G, L } = e, P = G.nl;
    const lp = F.loupe(e.nlG, { cx: P.cx, cy: P.cy, r: P.r, from: { x: e.contact[0], y: e.contact[1], r: G.narrow ? 12 : 18 }, k: 1, layout: L.name });
    e.nl = lp;
    const I = lp.inner, R = P.r, s = P.s, th = F.SYN.th * s;
    const yT = P.yT, yTf = yT + th / 2, yCf = yTf + F.SYN.gap * s, yC = yCf + th / 2;
    F.el('rect', { x: -R, y: -R, width: 2 * R, height: R + yT, fill: F.tone('cd4').wash, class: 'fk-ground' }, I);
    F.el('rect', { x: -R, y: yC, width: 2 * R, height: R - yC, fill: F.tone('dc').wash, class: 'fk-ground' }, I);
    F.membrane(I, -R, R, yT, th, F.membraneTone('cd4', 'subject'));
    F.membrane(I, -R, R, yC, th, F.membraneTone('dc', 'subject'));
    const mol = F.g(I), sig = F.g(I), up = F.g(I);
    // signal 1: the receptor reads the peptide on MHC II; the recognition ring and its "+"
    const tcrW = F.g(mol);
    const t = F.tcr(tcrW, { x: 0, y: yTf, s, dir: 1, labels: false });
    const mW = F.g(mol);
    const m = F.mhc2(mW, { x: 0, y: yCf, s, dir: -1, peptide: 'foreign', labels: false });
    names.add(tcrW, nameOf('tcr', ROLE.ink.text, { pad: 6 }));
    names.add(mW, nameOf('mhc2', ROLE.self.text, { pad: 6 }));
    const pk = m.at.peptide?.[Math.floor((m.at.peptide.length || 1) / 2)] || m.at.groove;
    e.ring = F.recognition(sig, { x: pk[0], y: pk[1] - 0.6 * s, r: P.ringR, line: 'cd4', ang: P.ringAng, chipR: P.chipR }).grp;
    e.nlAt = { tcr: t.at.cb, pep: [pk[0] - 1.2 * s, pk[1] + 0.8 * s] };
    // CD28 (with its chip and the rise of its signal) and CTLA-4 in alternate places; B7 under CD28
    const yChip = yT - th / 2 - 2.2 * P.sigR - 2;
    e.cd28 = P.cd28.map((x, i) => {
      const w = F.g(mol);
      const c = F.cd28(w, { x, y: yTf, s, dir: 1, labels: false });
      names.add(w, { ...nameOf('cd28', ROLE.cd28.text), pad: 4 });
      const on = F.g(sig);
      F.arrow(on, [[x, yT - th / 2 - 2], [x, yChip + P.sigR + 2]], { color: ROLE.go.lit, w: Math.max(1.4, 0.16 * s), head: Math.max(4, 0.42 * s), solidHead: true });
      F.chip(on, { x, y: yChip, r: P.sigR, sign: 1, state: 'on' });
      const off = F.chip(sig, { x, y: yChip, r: P.sigR, sign: 1, state: 'off' });
      e.nlAt[`cd28:${i}`] = [c.at.igv2[0] + 1.25 * s, c.at.igv2[1]];
      return { w, on, off, x };
    });
    e.ctla4 = P.ctla4.map((x, i) => {
      const w = F.g(mol);
      const c = F.ctla4(w, { x, y: yTf, s, dir: 1, labels: false });
      names.add(w, { ...nameOf('ctla4', ROLE.ink.text), pad: 4 });
      e.nlAt[`ctla4:${i}`] = [c.at.igv[0] - 1.25 * s, c.at.igv[1]];
      return { w, x };
    });
    e.b7 = P.cd28.map((x, i) => {
      const w = F.g(mol);
      const b = F.b7(w, { x: 0, y: yCf, s, dir: -1, labels: false });
      gsap.set(w, { x });
      names.add(w, { ...nameOf('b7', ROLE.b7.text), label: 'About B7', pad: 4 });
      e.nlAt[`b7:${i}`] = [x + b.at.igc[0] + 1.25 * s, b.at.igc[1]];
      return { w, x };
    });
    // where each B7 goes in step 2 (to CTLA-4 in slots 0, 1, 3) and the endosomes of step 3 (slots 0, 3)
    e.b7To = [P.ctla4[0], P.ctla4[1], P.cd28[2], P.ctla4[3]];
    e.endo = P.endo.map(([x, y]) => {
      const w = F.g(up);
      b7Endosome(w, { x, y, r: P.endoR });
      names.add(w, nameOf('endo', F.tone('cd4').text));
      return w;
    });
    e.nlAt['endo:1'] = [P.endo[1][0] - P.endoR * 0.7, P.endo[1][1] - P.endoR * 0.7];
    e.yMid = (yTf + yCf) / 2;
    e.pull = [0, 3].map((k) => ({ k, dx: P.endo[k ? 1 : 0][0] - P.ctla4[k], dy: P.endo[k ? 1 : 0][1] - e.yMid }));
    // the cells' names, inside the loupe
    const lt = F.g(lp.labels);
    F.caps(lt, P.cx + P.capsT[0], P.cy + P.capsT[1], 'Helper T cell', { anchor: 'middle', fill: F.tone('cd4').text });
    F.caps(lt, P.cx + P.capsD[0], P.cy + P.capsD[1], 'Dendritic cell', { anchor: 'middle', fill: F.tone('dc').text });
    // the loupe draws half the contact: 4 of the 8 B7 the ledger and the count use
    F.note(lt, P.half[0], P.half[1], 'Half the contact shown: 4 of its 8 B7', { anchor: 'middle' });
    // step labels, at fixed px offsets from their molecules
    const fills = { tcr: ROLE.ink.text, cd28a: ROLE.cd28.text, cd28b: ROLE.cd28.text, b7a: ROLE.b7.text, b7b: ROLE.b7.text, pep: ROLE.hot.text, ctla4a: ROLE.ink.text, endo: ROLE.b7.text };
    const nm = { tcr: 'T-cell receptor', cd28a: 'CD28', cd28b: 'CD28', b7a: 'B7', b7b: 'B7', pep: 'Viral peptide', ctla4a: 'CTLA-4', endo: 'B7 taken in' };
    loupeLabels(e, lp, P.lab, e.nlAt, nm, fills);
  }

  // ---------------------------------------------------------------- the tissue (steps 5–6)
  function drawTissue(e) {
    const { G } = e, T = G.tis, p = e.tisG;
    const back = F.g(p), mid = F.g(p), front = F.g(p);
    const rr = F.rng(3);
    e.cells = T.xs.map((x, i) => {
      const y = T.row + (i % 2 ? T.r * 0.5 : -T.r * 0.15) + (rr() - 0.5) * 6;
      const inf = i === T.A || i === T.B;
      const near = !inf && Math.abs(i - T.B) <= 2 && i !== T.A;
      const host = inf ? mid : back;
      const c = { x, y, inf, near };
      c.live = F.g(host);
      const base = F.healthyCell(c.live, { x, y, r: T.r, sides: 6 + (i % 2), seed: i + 2, state: inf ? 'infected' : 'healthy', mhc: 4, emph: inf ? 'subject' : 'context' });
      c.edge = base.edge;
      names.add(c.live, inf ? nameOf('infected', F.tone('healthy').text) : nameOf('tissue', F.tone('healthy').text));
      if (inf) {
        c.dead = F.g(host);
        F.healthyCell(c.dead, { x, y, r: T.r, sides: 6 + (i % 2), seed: i + 2, state: 'apoptotic', emph: 'subject' });
        names.add(c.dead, { kind: 'killed', fill: INK.type, name: 'Killed infected cell', gloss: 'It dies by apoptosis, its own tidy program.' });
      }
      if (near) {
        c.stressed = F.g(host);
        F.healthyCell(c.stressed, { x, y, r: T.r, sides: 6 + (i % 2), seed: i + 2, state: 'stressed', mhc: 4, emph: 'subject' });
        names.add(c.stressed, nameOf('stressed', F.tone('healthy').text));
      }
      // PD-L1 (raised by interferon-gamma) on the upper half, and one more MHC I
      c.pdl1 = F.g(host);
      for (const a of [-150, -110, -70, -30]) { const [px, py, n] = base.edge(a); F.pdl1Pin(c.pdl1, { x: px, y: py, ang: n, len: Math.max(5, T.r * 0.17), r: Math.max(2.2, T.r * 0.072) }); }
      const [mx, my, mn] = base.edge(-90, 0.4);
      F.mhcPin(c.pdl1, { x: mx, y: my, ang: mn, len: Math.max(3.5, T.r * 0.18), r: Math.max(2, T.r * 0.1), role: inf ? 'hot' : 'pep' });
      return c;
    });
    const A = e.cells[T.A], B = e.cells[T.B];
    // the killer T cell: docked on A at the start of step 5, crawling past B by its end
    const atop = (c) => { const [x, y, n] = c.edge(-90, T.kR + 4); return [x + Math.cos(n * F.D2R) * 0, y]; };
    e.kA = atop(A); e.kB = atop(B); e.kEnd = [e.kB[0] + T.dxEnd, e.kB[1]];
    e.kWrap = F.g(front);
    const kc = F.tCell(e.kWrap, { x: 0, y: 0, r: T.kR, kind: 'cd8', state: 'activated', polarity: 0 });
    e.kPd1 = F.g(e.kWrap);
    for (const a of [150, 180, 210, 120, 60, 20, -40, -100]) { const [px, py, n] = kc.edge(a); F.pd1Pin(e.kPd1, { x: px, y: py, ang: n, len: Math.max(4, T.kR * 0.23), r: Math.max(2, T.kR * 0.1) }); }
    names.add(e.kWrap, { kind: 'killer', fill: F.tone('cd8').text, name: NAMES.killer[0], gloss: () => (ko2 && stepper?.index === 5 ? 'An activated CD8 T cell, here with no PD-1: nothing slows its attack.' : NAMES.killer[1]) });
    e.kArrow = F.arrow(front, [[e.kEnd[0] + T.kR * 1.45, e.kEnd[1] - 4], [e.kEnd[0] + T.kR * 2.7, e.kEnd[1] - 8]], { color: INK.lead, w: 1.3, head: 7 });
    // interferon-gamma from the killer, more of it without the brake
    const ifn = (pts) => pts.map(([x, y]) => { const w = F.g(front); F.ifng(w, { x, y, r: G.narrow ? 4 : 5 }); names.add(w, nameOf('ifng', ROLE.tint.text, { pad: 8 })); return w; });
    e.ifn = ifn(T.ifn);
    e.ifnKO = ifn(T.ifnKO);
    // labels
    const Lb = T.lab, tl = e.labs, kt = F.tone('cd8').text, ht = F.tone('healthy').text;
    stepLabel(e, 'ifn', tl, { x: Lb.ifn.x, y: Lb.ifn.y, name: 'Interferon-gamma', gloss: Lb.ifn.gloss, fill: kt, anchor: Lb.ifn.anchor || 'start', to: [T.ifn[Lb.ifn.to][0] - 3, T.ifn[Lb.ifn.to][1] - 5] });
    const killedTo = (c) => [c.x - T.r * 0.45, c.y + T.r * 0.5];
    stepLabel(e, 'killedA', tl, { x: Lb.killedA.x, y: Lb.killedA.y, name: 'Killed', gloss: Lb.killedA.gloss, fill: INK.type, anchor: Lb.killedA.anchor || 'start', to: G.narrow ? [A.x - T.r * 0.2, A.y + T.r * 0.62] : [A.x - T.r * 0.5, A.y - T.r * 0.45] });
    stepLabel(e, 'spared', tl, { x: Lb.spared.x, y: Lb.spared.y, name: 'Spared, for now', gloss: Lb.spared.gloss, fill: ht, anchor: Lb.spared.anchor || 'start', to: killedTo(B) });
    stepLabel(e, 'killedB', tl, { x: Lb.killedB.x, y: Lb.killedB.y, name: 'Killed', gloss: Lb.killedB.gloss, fill: INK.type, anchor: Lb.killedB.anchor || 'start', to: killedTo(B) });
    const nb = e.cells[T.B + 2];
    stepLabel(e, 'neigh', tl, Lb.neigh && { x: Lb.neigh.x, y: Lb.neigh.y, name: 'Neighbours stressed', gloss: Lb.neigh.gloss, fill: ht, anchor: Lb.neigh.anchor || 'start', to: [nb.x - T.r * 0.3, nb.y + T.r * 0.62] });
  }

  // ---------------------------------------------------------------- the killer's contact with B, magnified
  function drawTissueLoupe(e) {
    const { G, L } = e, P = G.tl, T = G.tis;
    const B = e.cells[T.B];
    const cpt = [(e.kB[0] + B.x) / 2, e.kB[1] + T.kR * 0.95];
    const lp = F.loupe(e.tlG, { cx: P.cx, cy: P.cy, r: P.r, from: { x: cpt[0], y: cpt[1], r: G.narrow ? 11 : 17 }, k: 1, layout: L.name });
    const I = lp.inner, R = P.r, s = P.s, th = F.SYN.th * s;
    const yT = P.yT, yTf = yT + th / 2, yCf = yTf + F.SYN.gap * s, yC = yCf + th / 2;
    F.el('rect', { x: -R, y: -R, width: 2 * R, height: R + yT, fill: F.tone('cd8').wash, class: 'fk-ground' }, I);
    F.el('rect', { x: -R, y: yC, width: 2 * R, height: R - yC, fill: F.tone('healthy').wash, class: 'fk-ground' }, I);
    F.membrane(I, -R, R, yT, th, F.membraneTone('cd8', 'subject'));
    F.membrane(I, -R, R, yC, th, F.membraneTone('healthy', 'subject'));
    const mol = F.g(I), sig = F.g(I), gr = F.g(I);
    const tW = F.g(mol);
    const t = F.tcr(tW, { x: P.xT, y: yTf, s, dir: 1, labels: false });
    const mW = F.g(mol);
    const m = F.mhc1(mW, { x: P.xT, y: yCf, s, dir: -1, peptide: 'foreign', labels: false });
    names.add(tW, nameOf('tcr', ROLE.ink.text, { pad: 6 }));
    names.add(mW, nameOf('mhc1', ROLE.self.text, { pad: 6 }));
    const pk = m.at.peptide?.[Math.floor((m.at.peptide.length || 1) / 2)] || m.at.groove;
    F.recognition(sig, { x: pk[0], y: pk[1] - 0.6 * s, r: P.ringR, line: 'cd8', ang: P.ringAng, chipR: P.chipR });
    // PD-L1 on the infected cell; PD-1 on the killer, engaged (faces in contact, its "−" on the T cell's side)
    const plW = F.g(mol);
    const pl = F.pdl1(plW, { x: P.xP, y: yCf, s, dir: -1, labels: false });
    names.add(plW, { ...nameOf('pdl1', ROLE.pdl1.text), gloss: () => (ko2 && stepper?.index === 5 ? 'PD-1’s partner, displayed when cells sense interferon-gamma. Here there is no PD-1 to bind.' : NAMES.pdl1[1]), pad: 6 });
    e.tPd1 = F.g(mol);
    const pd = F.pd1(e.tPd1, { x: P.xP, y: yTf, s, dir: 1, labels: false });
    for (const dx of [-0.6, 0.6]) F.contact(e.tPd1, P.xP + dx * s, pd.at.face[1], Math.max(2, 0.3 * s), { lw: 1.2 });
    names.add(e.tPd1, nameOf('pd1', ROLE.ink.text, { pad: 6 }));
    const yChip = yT - th / 2 - 2.2 * P.sigR - 2;
    e.tChip = F.g(sig);
    F.arrow(e.tChip, [[P.xP, yT - th / 2 - 2], [P.xP, yChip + P.sigR + 2]], { color: ROLE.brake.lit, w: Math.max(1.4, 0.16 * s), head: Math.max(4, 0.42 * s), solidHead: true });
    F.chip(e.tChip, { x: P.xP, y: yChip, r: P.sigR, sign: -1, state: 'on' });
    e.tChipOff = F.chip(sig, { x: P.xP, y: yChip, r: P.sigR, sign: -1, state: 'off' });
    // without PD-1: granules dock beside the receptor and their payload crosses to the cell
    e.tGran = F.g(gr);
    const gx = P.xT + (P.xP - P.xT) * 0.5, gR = G.narrow ? 7 : 9.5;
    F.granule(e.tGran, { x: gx - gR * 1.3, y: yT + th / 2, r: gR, docked: true, dir: 1 });
    F.granule(e.tGran, { x: gx + gR * 1.3, y: yT + th / 2, r: gR * 0.85, docked: true, dir: 1 });
    F.payload(e.tGran, { x: gx, y: yTf + 6, s: G.narrow ? 0.55 : 0.75, dir: 1 });
    names.add(e.tGran, nameOf('gran', ROLE.pay.text, { pad: 6 }));
    // the cells' names inside the loupe
    const lt = F.g(lp.labels);
    F.caps(lt, P.cx + P.capsT[0], P.cy + P.capsT[1], 'Killer T cell', { anchor: 'middle', fill: F.tone('cd8').text });
    F.caps(lt, P.cx + P.capsD[0], P.cy + P.capsD[1], 'Infected cell', { anchor: 'middle', fill: F.tone('healthy').text });
    const at = { tcr: [t.at.cb[0] - 2.5 * s, t.at.cb[1]], pd1: [pd.at.igv[0] - 1.25 * s, pd.at.igv[1]], pdl1: [pl.at.igc[0] + 1.25 * s, pl.at.igc[1]] };
    const fills = { rcpt: ROLE.ink.text, fb: ROLE.ink.text, pdl1a: ROLE.pdl1.text, pdl1b: ROLE.pdl1.text };
    const nm = { rcpt: 'T-cell receptor', fb: 'PD-1', pdl1a: 'PD-L1', pdl1b: 'PD-L1' };
    loupeLabels(e, lp, P.lab, at, nm, fills);
  }
  /** a loupe's step labels: text at a local point (or a stage point), a leader to a named molecule */
  function loupeLabels(e, lp, specs, at, nm, fills) {
    for (const [key, o] of Object.entries(specs)) {
      if (!o) continue;
      const T = lp.map(at[o.at][0], at[o.at][1]);
      const [x, y] = o.stage || lp.map(o.pos[0], o.pos[1]);
      stepLabel(e, key, e.labs, { x, y, anchor: o.anchor || 'start', name: o.name || nm[key], gloss: o.gloss, fill: fills[key], to: T });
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
      // an unsigned row (CTLA-4) has no 'on' state, and its engaged mark is unsignedRing(); 'off' is the kit's
      for (const st of row.sign ? ['on', 'silent', 'off'] : ['silent', 'off']) {
        R.chip[st] = !row.sign && st === 'silent' ? unsignedRing(p, { x: Q.x + Q.chipR, y: yy + 13, r: Q.chipR, color: ROLE.ink.lit }) : F.chip(p, { x: Q.x + Q.chipR, y: yy + 13, r: Q.chipR, sign: row.sign, state: st });
        F.setAlpha(R.chip[st], 0);
      }
      F.text(p, Q.x + Q.nameDx, yy + 12, row.name, 'fk-name', { fill: INK.type });
      for (const [k, s] of Object.entries(STATUS[row.key])) { R.status[k] = F.text(p, Q.x + Q.nameDx, yy + 30, s, 'fk-gloss', { fill: INK.type2 }); F.setAlpha(R.status[k], 0); }
      R.track = F.el('rect', { x: Q.trackX + 0.5, y: yy + 9.5, width: Q.trackW - 1, height: 7, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, p);
      // an unsigned row (CTLA-4) has no bar: while it holds or has taken B7, a count of the cell's 8 B7
      // in its own ink takes the track's place, like the B7 tiles of the outcome
      if (!row.sign) {
        const n = 8, gap = Q.trackW < 90 ? 2 : 3, cell = (Q.trackW - (n - 1) * gap) / n, ty = yy + 13 - cell / 2;
        R.meter = F.g(p);
        F.tally(R.meter, { x: Q.trackX, y: ty, groups: [{ n, role: 'empty' }], cols: n, cell, gap });
        const full = F.tally(R.meter, { x: Q.trackX, y: ty, groups: [{ n, role: 'ink' }], cols: n, cell, gap });
        R.tiles = Array.from({ length: n }, (_, k) => full.mark(k).grp);
        R.mlab = {};
        for (const [k, s] of Object.entries(METER)) { R.mlab[k] = F.text(p, Q.trackX - 8, yy + 17, s, 'fk-gloss', { anchor: 'end', fill: ROLE.ink.text }); F.setAlpha(R.mlab[k], 0); }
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
    e.net = F.bar(p, { x: G.net.x, y: G.net.y, w: G.net.w, h: G.net.h, zones: ZONES, level: 1, role: 'ink', title: 'Net activity' });
    e.netOrigin = `${F.fx(G.net.x)} ${F.fx(G.net.y + G.net.h / 2)}`;
    e.netX0 = G.net.x + G.net.w;   // where set(1) left the marker
    const nt = F.note(p, G.note[0], G.note[1], 'Simplified: each brake acts mostly where shown');
    names.add(nt, { kind: 'where', fill: INK.type, name: NAMES.where[0], gloss: NAMES.where[1], label: 'About where each brake works', pad: 6 });
  }

  // ---------------------------------------------------------------- the outcomes, counted
  function drawOutcomes(e) {
    const { G } = e, O = G.out;
    // B7 left on the dendritic cell (steps 1–4)
    e.outB7 = F.g(e.read);
    F.caps(e.outB7, O.capsX, O.capsY, 'B7 on the dendritic cell', { fill: ROLE.b7.text });
    e.b7Read = { 8: F.text(e.outB7, O.readX, O.readY, 'B7: 8', 'fk-read', { fill: INK.type }), 4: F.text(e.outB7, O.readX, O.readY, 'B7: 4', 'fk-read', { fill: INK.type }) };
    F.tally(e.outB7, { x: O.tileX, y: O.tileY, groups: [{ n: 8, role: 'empty' }], cols: O.cols, cell: O.cell, gap: O.gap });
    const full = F.tally(e.outB7, { x: O.tileX, y: O.tileY, groups: [{ n: 8, role: 'b7' }], cols: O.cols, cell: O.cell, gap: O.gap });
    e.b7Tiles = Array.from({ length: 8 }, (_, i) => full.mark(i).grp);
    // infected cells killed (steps 5–6): the cells themselves, small
    e.outKill = F.g(e.read);
    F.caps(e.outKill, O.capsX, O.capsY, 'Infected cells killed', { fill: INK.type2 });
    e.killRead = [0, 1, 2].map((n) => F.text(e.outKill, O.readX, O.readY, `${n} of 2`, 'fk-read', { fill: INK.type }));
    e.mini = O.mini.map(([x, y], i) => {
      const live = F.healthyCell(e.outKill, { x, y, r: O.miniR, sides: 6, seed: 11 + i, state: 'infected', emph: 'subject' }).grp;
      const dead = F.healthyCell(e.outKill, { x, y, r: O.miniR, sides: 6, seed: 11 + i, state: 'apoptotic', emph: 'subject' }).grp;
      return { live, dead };
    });
  }

  // ================================================================ states
  const show = (els, v) => { for (const n of [els].flat()) if (n) gsap.set(n, { autoAlpha: v }); };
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
    netTo(tl, S.net, at, d);
  }
  function netTo(tl, v, at, d) {
    const G = E.G;
    tl.to(E.net.fill.grp, { scaleX: Math.max(0.001, v), svgOrigin: E.netOrigin, duration: d, ease: MOVE }, at);
    tl.to(E.net.marker, { x: G.net.x + v * G.net.w, duration: d, ease: MOVE }, at);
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
    gsap.set(E.net.fill.grp, { scaleX: Math.max(0.001, S.net), svgOrigin: E.netOrigin });
    gsap.set(E.net.marker, { x: E.G.net.x + S.net * E.G.net.w });
  }
  /** show only the in-stage labels of a state: the others leave at `at`, these arrive at `inAt` */
  function labelsTo(tl, key, at, inAt = at + 0.5) {
    const on = new Set(LABELS[key]);
    for (const [k, n] of Object.entries(E.labels)) fade(tl, n, on.has(k) ? 1 : 0, on.has(k) ? inAt : at, on.has(k) ? 0.45 : 0.3);
  }

  function reset() {
    if (!E) return;
    const N = E.G.node;
    // node scene: the helper on its way, no clones yet, no knockout
    show([E.nodeG, E.capsule.grp, E.dc.grp, E.treg, ...E.dcB7], 1);
    gsap.set(E.hWrap, { x: E.dock[0] + N.hFrom[0], y: E.dock[1] + N.hFrom[1] });
    show(E.hNaive, 1); show(E.hAct, 0);
    E.clones.forEach((w) => gsap.set(w, { autoAlpha: 0, x: 0, y: 0 }));
    show(E.koG, 1); show([...E.koCells, E.koArrow, E.bodyG, E.organT], 0);
    // node loupe: hidden until the contact; CD28 bound to every B7, no CTLA-4 yet
    show(E.nlG, 0);
    show(E.ring, 0);
    E.cd28.forEach((c) => { show(c.on, 0); show(c.off, 1); });
    E.ctla4.forEach((c) => gsap.set(c.w, { autoAlpha: 0, x: 0, y: -E.G.nl.s * 3, scale: 1 }));
    E.b7.forEach((b) => gsap.set(b.w, { autoAlpha: 1, x: b.x, y: 0, scale: 1 }));
    show(E.endo, 0);
    // tissue: not yet
    show(E.tisG, 0); show(E.tlG, 0);
    for (const c of E.cells) { show(c.live, 1); if (c.dead) show(c.dead, 0); if (c.stressed) show(c.stressed, 0); show(c.pdl1, 0); }
    gsap.set(E.kWrap, { x: E.kA[0], y: E.kA[1] });
    show(E.kPd1, 1); show(E.kArrow, 0);
    show([...E.ifn, ...E.ifnKO], 0);
    show([E.tPd1, E.tChip], 1); show([E.tChipOff, E.tGran], 0);
    // readouts
    ledgerSet('s0');
    show(E.outB7, 1); show(E.b7Read[8], 1); show(E.b7Read[4], 0); show(E.b7Tiles, 1);
    show(E.outKill, 0); E.killRead.forEach((n, i) => show(n, i === 0 ? 1 : 0));
    E.mini.forEach((m) => { show(m.live, 1); show(m.dead, 0); });
    show(Object.values(E.labels), 0);
  }

  function enterStep(tl, i) {
    if (!E) return;
    const G = E.G;
    switch (i) {
      case 0: { // signals 1 and 2: the helper docks, the T cell activates and divides
        tl.to(E.hWrap, { x: E.dock[0], y: E.dock[1], duration: 1.0, ease: MOVE }, 0);
        fade(tl, E.hAct, 1, 0.7, 0.5);
        fade(tl, E.hNaive, 0, 0.8, 0.4);
        fade(tl, E.nlG, 1, 1.0, 0.5);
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
          tl.to(E.b7[k].w, { x: E.b7To[k], duration: 0.9, ease: MOVE }, 1.0 + j * 0.12);
          fade(tl, E.cd28[k].on, 0, 1.3 + j * 0.12, 0.3);
          fade(tl, E.cd28[k].off, 1, 1.35 + j * 0.12, 0.3);
        });
        ledgerTo(tl, 's2', 1.3);
        break;
      }
      case 2: { // CTLA-4 pulls B7 into the T cell; B7: 8 → 4; Tregs do the same
        labelsTo(tl, 's3', 0);
        E.pull.forEach(({ k, dx, dy }, j) => {
          const at = 0.3 + j * 0.15;
          for (const w of [E.ctla4[k].w, E.b7[k].w]) {
            const isB7 = w === E.b7[k].w;
            const ox = isB7 ? 0 : E.G.nl.ctla4[k];   // B7 is drawn at 0 and placed by x; CTLA-4 is drawn in place
            tl.to(w, { x: (isB7 ? E.b7To[k] : 0) + dx, y: dy, scale: 0.55, svgOrigin: `${F.fx(ox)} ${F.fx(E.yMid)}`, duration: 1.1, ease: MOVE }, at);
            fade(tl, w, 0, at + 0.75, 0.4);
          }
          fade(tl, E.endo[j], 1, at + 0.8, 0.45);
        });
        fade(tl, [E.dcB7[1], E.dcB7[3], E.dcB7[5]], 0, 1.1, 0.5);
        fade(tl, [E.b7Tiles[4], E.b7Tiles[5], E.b7Tiles[6], E.b7Tiles[7]], 0, 1.2, 0.45);
        fade(tl, E.b7Read[8], 0, 1.2, 0.3); fade(tl, E.b7Read[4], 1, 1.35, 0.35);
        ledgerTo(tl, 's3', 1.2);
        break;
      }
      case 3: { // no CTLA-4: nothing caps the response
        if (!ko1) break;
        labelsTo(tl, 'ko1', 0, 2.0);
        fade(tl, E.nlG, 0, 0, 0.45);
        E.koCells.forEach((w, k) => fade(tl, w, 1, 0.3 + (k % 10) * 0.09 + Math.floor(k / 10) * 0.35, 0.4));
        if (E.koArrow) fade(tl, E.koArrow, 1, 1.4, 0.4);
        fade(tl, E.bodyG, 1, 0.6, 0.6);
        fade(tl, E.organT, 1, 1.8, 0.5);
        fade(tl, E.dcB7, 1, 0.4, 0.5);
        fade(tl, E.b7Tiles, 1, 0.5, 0.45);
        fade(tl, E.b7Read[4], 0, 0.5, 0.3); fade(tl, E.b7Read[8], 1, 0.65, 0.35);
        ledgerTo(tl, 'ko1', 0.6);
        break;
      }
      case 4: { // the tissue: the attack sets off its own feedback
        labelsTo(tl, 's5', 0, 4.3);
        fade(tl, [E.nodeG, E.nlG, E.outB7], 0, 0, 0.5);
        fade(tl, [E.tisG, E.outKill], 1, 0.45, 0.5);
        ledgerTo(tl, 's5a', 0.45, 0.7);
        // the killer kills A and releases interferon-gamma
        fade(tl, E.cells[G.tis.A].dead, 1, 1.2, 0.6); fade(tl, E.cells[G.tis.A].live, 0, 1.3, 0.5);
        fade(tl, E.killRead[0], 0, 1.7, 0.25); fade(tl, E.killRead[1], 1, 1.8, 0.3);
        fade(tl, E.mini[0].live, 0, 1.7, 0.3); fade(tl, E.mini[0].dead, 1, 1.7, 0.3);
        E.ifn.forEach((w, k) => tl.fromTo(w, { autoAlpha: 0, x: (E.kA[0] - G.tis.ifn[k][0]) * 0.5, y: (E.kA[1] - G.tis.ifn[k][1]) * 0.5 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.9, ease: MOVE }, 1.4 + k * 0.06));
        // the tissue answers with PD-L1
        E.cells.forEach((c, k) => { if (k !== G.tis.A) fade(tl, c.pdl1, 1, 2.3 + Math.abs(k - G.tis.A) * 0.05, 0.45); });
        // it crawls to B at its usual speed, touches, is braked, and crawls on at the same speed
        const v = (E.kB[0] - E.kA[0]) / 1.3;   // px per second
        tl.to(E.kWrap, { x: E.kB[0], y: E.kB[1], duration: 1.3, ease: 'none' }, 2.8);
        fade(tl, E.tlG, 1, 3.9, 0.45);
        ledgerTo(tl, 's5', 4.2, 0.7);
        tl.to(E.kWrap, { x: E.kEnd[0], y: E.kEnd[1], duration: Math.max(0.15, (E.kEnd[0] - E.kB[0]) / v), ease: 'none' }, 4.7);
        fade(tl, E.kArrow, 1, 4.8, 0.35);
        break;
      }
      case 5: { // no PD-1: the feedback loop is broken
        if (!ko2) break;
        labelsTo(tl, 'ko2', 0, 1.8);
        const B = E.cells[G.tis.B];
        fade(tl, [E.kPd1, E.kArrow], 0, 0, 0.35);
        fade(tl, [E.tPd1, E.tChip], 0, 0.2, 0.4);
        ledgerTo(tl, 'ko2', 0.3);
        tl.to(E.kWrap, { x: E.kB[0], y: E.kB[1] + 2, duration: 0.7, ease: MOVE }, 0.2);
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
    if (E) {
      const lv = LEDGER[stateKey(i)].net;
      for (const z of E.net.zones) { if (!z.tag) continue; const on = z.name === zoneOf(lv); z.tag.classList.toggle('is-on', on); z.tag.style.fill = on ? INK.type : INK.type3; }
    }
  }
  const stateKey = (i) => ['s1', 's2', 's3', ko1 ? 'ko1' : 's3', 's5', ko2 ? 'ko2' : 's5'][i];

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
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 5.3: the signals a T cell receives, in a lymph node and in a tissue' },
    draw: (root, L) => { E = draw(root, L); },
    onLayout: () => { names.hide(); back?.kill(); back = null; stale = false; stepper?.rebuild(); if (stepper) syncControls(stepper.index); names.sync(); },
  });

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 6 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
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

  return {
    destroy() { names.hide(); bar.remove(); },
  };
}
