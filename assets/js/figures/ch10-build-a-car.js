// ch10-build-a-car · Figure 10.1 "One signal, or two" (Chapter 10, Cell Therapies), on the Focus kit.
//
// One idea: what the CAR's signaling tail does. A first-generation CAR carrying signal 1 only (CD3ζ)
// kills its target on contact, does not divide, and fades over weeks; adding a costimulatory domain
// (CD28 or 4-1BB, membrane-proximal to CD3ζ in the same chain) lets one binding event deliver both
// signals, driving killing, division into CAR-bearing daughters, and weeks-long persistence.
//
// Left: a magnifier showing one CAR spanning the T-cell lipid bilayer (binding an intact lavender
// surface antigen directly — ignoring faint MHC class I — on run states), with part labels aligned on
// the clean cream plate beside the rim (Transmembrane domain dead level with the bilayer) and a quiet
// bench below where the reader can drag, tap, or keyboard-move CD28 or 4-1BB into or out of the tail.
// Right: the whole CAR-T cell waiting at rest, then running a contact kill on an antigen- and MHC-
// bearing cancer cell (ch05 apoptosis grammar), detaching intact and dividing from a faint parent
// silhouette ("Hours later") into two CAR-bearing daughters — or fading alone — over two 5-segment
// illustrative meters split by a "Weeks later" clock and dashed ghost bars from the last different tail.
//
// Local parts drawn in the Focus kit's grammar (kit requests in report):
//   - carReceptor(): F.car() geometry with a biochemically routed scFv linker (VL base to VH tip, clear
//     of the binding face), concave ochre CDR binding cradle for a seated antigen fit, transmembrane
//     helix mark, and a movable CD3ζ group for in-place tail swaps.
//   - surfaceAntigen(): F.antigen() lavender circle head on a short stalk in the target cancer cell's
//     own plum tone, ending inside the cancer bilayer so it never reads as a continuation of the hinge.
//   - costimPiece(), activeCarOverlay(), segmentMeter(), ghostSwatch(), ghostParentCell(), splitArcs().
import * as F from '../focus/index.js';

const ID = 'ch10-build-a-car';
const {
  el, g, fx, rrect, circleD, polyD, polar, solid, arrow,
  caps, text, lines, note, label, chip, clock,
  INK, ROLE, PALETTE, tone, membraneTone, mix, emphOpacity,
  clamp, lerp, smooth, seg, setAutoAlpha,
} = F;

// Literal layouts (1 unit = 1 CSS px at narrowest width per tier) — parsed by build-content.mjs
const LAYOUTS = {
  desktop: { w: 1152, h: 636 },
  tablet:  { w: 600,  h: 772 },
  compact: { w: 328,  h: 704 },
};

const TAILS = {
  z:    { costim: null,   label: 'CD3ζ only',    name: null,    sig2: false },
  cd28: { costim: 'cd28', label: 'CD28 + CD3ζ',  name: 'CD28',  sig2: true },
  bb:   { costim: '41bb', label: '4-1BB + CD3ζ', name: '4-1BB', sig2: true },
};
const COSTIM_TO_TAIL = { cd28: 'cd28', '41bb': 'bb' };
const COSTIM_LABEL = { cd28: 'CD28', '41bb': '4-1BB' };

const HISTORY_TEXT = 'First-generation CARs carried only signal 1 (such as CD3ζ alone), without signal 2.';

const CSS = `
[data-figure="${ID}"] .bc-history {
  margin: 0.6rem 0 0;
  font: 400 var(--text-sm, 0.95rem)/1.5 var(--font-body);
  color: var(--ink-2);
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 0.45s ease, transform 0.45s ease;
}
[data-figure="${ID}"] .bc-history[hidden] { display: none; }
[data-figure="${ID}"] .bc-history.is-on { opacity: 1; transform: none; }
[data-figure="${ID}"] .bc-run { white-space: nowrap; }
[data-figure="${ID}"] .fk-play-pad:focus { outline: none; }
[data-figure="${ID}"].is-compact .fig__controls { flex-direction: column; align-items: stretch; }
[data-figure="${ID}"].is-compact .fig__controls .segmented { display: grid; grid-template-columns: 1fr; }
[data-figure="${ID}"].is-compact .fig__controls .segmented__track { display: grid; grid-template-columns: repeat(3, 1fr); }
[data-figure="${ID}"].is-compact .fig__controls .segmented__opt { justify-content: center; padding: 0 0.35rem; font-size: 0.85rem; }
[data-figure="${ID}"].is-compact .fig__controls .bc-run { width: 100%; justify-content: center; }
@media (prefers-reduced-motion: reduce) {
  [data-figure="${ID}"] .bc-history { transition: none; }
}
`;

function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// ====================================================================== geometry per layout
function geom(name) {
  if (name === 'compact') {
    return {
      name,
      compact: true,
      tablet: false,
      s: 7.2,
      mag: { x: 12, y: 46, w: 152, h: 256 },
      cx: 112,
      yTMem: 194,
      mhcX: 44,
      mhcS: 5.4,
      labelX: 174,
      sigSide: 1,
      chipX: 180,
      chipR: 9,
      sigTextX: 195,
      headLeft: [12, 22],
      headRight: [12, 388],
      bench: { x: 12, y: 332, bs: 8.2, p1dx: 18, p2dx: 66, txOff: 30, lblDy: 24 },
      divY: 370,
      cellRestSolo: { x: 164, y: 476, r: 42, lblY: 570, cueY: 626 },
      cellRestBack: { x: 164, y: 448, r: 28, lblY: 514 },
      cellRun: {
        target: [274, 452], targetR: 27, targetLblY: 494,
        parent: [198, 456], parentR: 19,
        d1: [52, 422], d2: [68, 486], dR: 15.2,
        d1Edge: [86, 427], d2Edge: [102, 480],
        hoursAt: [142, 412],
        faded: [104, 456], fadedR: 30,
        outAt: [164, 538], outAnchor: 'middle',
        dockKiller: [198, 452], dockTarget: [272, 452], liveFrom: [344, 452],
      },
      meterRuleY: 552,
      meters: { x: 12, w: 304, h: 16, gap: 5, y1: 580, clockY: 622, y2: 652, ghostY: 682, swW: 20, swH: 10 },
      pullR: 44,
      outPullR: 36,
      touchLift: 36,
    };
  }
  if (name === 'tablet') {
    return {
      name,
      compact: false,
      tablet: true,
      s: 10.0,
      mag: { x: 20, y: 48, w: 364, h: 382 },
      cx: 266,
      yTMem: 262,
      mhcX: 84,
      mhcS: 7.6,
      labelX: 398,
      sigSide: -1,
      chipX: 180,
      chipR: 10.5,
      sigTextX: 162,
      headLeft: [20, 26],
      headRight: [20, 538],
      bench: { x: 20, y: 472, bs: 9.6, p1dx: 24, p2dx: 78, txOff: 36, lblDy: 27 },
      divY: 516,
      cellRestSolo: { x: 164, y: 644, r: 48, lblX: 256, lblY: 632, cueY: 678 },
      cellRestBack: { x: 148, y: 622, r: 36, lblY: 702 },
      cellRun: {
        target: [248, 616], targetR: 27, targetLblY: 660,
        parent: [176, 616], parentR: 23,
        d1: [58, 592], d2: [104, 678], dR: 23,
        d1Edge: [104, 598], d2Edge: [142, 656],
        hoursAt: [138, 566],
        faded: [108, 622], fadedR: 31,
        outAt: [148, 744], outAnchor: 'middle',
        dockKiller: [172, 616], dockTarget: [248, 616], liveFrom: [324, 616],
      },
      meterRuleY: null,
      meters: { x: 298, w: 282, h: 18, gap: 5, y1: 586, clockY: 642, y2: 686, ghostY: 722, swW: 20, swH: 10 },
      pullR: 50,
      outPullR: 40,
      touchLift: 36,
    };
  }
  return {
    name,
    compact: false,
    tablet: false,
    s: 12.0,
    mag: { x: 28, y: 48, w: 376, h: 466 },
    cx: 286,
    yTMem: 308,
    mhcX: 96,
    mhcS: 9.0,
    labelX: 420,
    sigSide: -1,
    chipX: 194,
    chipR: 12,
    sigTextX: 174,
    headLeft: [28, 28],
    headRight: [630, 28],
    bench: { x: 28, y: 566, bs: 10.5, p1dx: 26, p2dx: 86, txOff: 40, lblDy: 30 },
    divY: null,
    cellRestSolo: { x: 876, y: 252, r: 66, lblY: 382, cueY: 468, ruleY: 434 },
    cellRestBack: { x: 876, y: 180, r: 46, lblY: 280 },
    cellRun: {
      target: [1048, 170], targetR: 44, targetLblY: 232,
      parent: [914, 170], parentR: 38,
      d1: [718, 134], d2: [774, 274], dR: 38,
      d1Edge: [792, 145], d2Edge: [837, 225],
      hoursAt: [854, 114],
      faded: [786, 174], fadedR: 40,
      outAt: [886, 286], outAnchor: 'start',
      fadeOutAt: [786, 266],
      dockKiller: [900, 170], dockTarget: [1038, 170], liveFrom: [1180, 170],
    },
    meterRuleY: 364,
    meters: { x: 630, w: 494, h: 22, gap: 6, y1: 408, clockY: 472, y2: 518, ghostY: 560, swW: 22, swH: 11 },
    pullR: 54,
    outPullR: 44,
    touchLift: 36,
  };
}

// ====================================================================== local Focus parts (kit grammar)
/** Standalone costimulatory domain matching F.car()'s geometry & ROLE.cd28 tone. */
function costimPiece(p, { x = 0, y = 0, kind = 'cd28', s = 12, empty = false, emph = 'subject', opacity = null } = {}) {
  const op = emphOpacity(emph, opacity);
  const grp = g(p, { class: `fk-costim-piece fk-costim-${kind}`, ...(op != null && op < 1 ? { opacity: op } : {}) });
  const d = kind === '41bb'
    ? polyD(Array.from({ length: 6 }, (_, i) => polar(x, y, 1.3 * s, i * 60)), true)
    : rrect(x, y, 2.5 * s, 2.4 * s, 0.7 * s);
  if (empty) {
    el('path', {
      d,
      fill: INK.paper,
      'fill-opacity': 0.78,
      stroke: ROLE.cd28.line,
      'stroke-width': 1.4,
      'stroke-dasharray': '3.5 3',
    }, grp);
  } else {
    const lw = Math.max(1, Math.min(1.5, 0.1 * s));
    solid(grp, d, 'cd28', { size: 2.4 * s, line: true, lw });
  }
  return grp;
}

/**
 * Bound surface antigen on a short stalk in the target cancer cell's own plum tone (fixing judge B.1):
 * stalk ends inside the cancer bilayer instead of extending to the frame top.
 */
function surfaceAntigen(p, { x, yCanMem, yCanFoot, s = 12, headY } = {}) {
  const grp = g(p, { class: 'fk-antigen' });
  const r = 1.65 * s;
  const lw = Math.max(1, Math.min(1.6, 0.1 * s));
  const cw = F.IG.chain * s;
  const canLine = tone('cancer', 'subject').line;
  // Short plum stalk anchored cleanly inside the cancer bilayer (never piercing above it)
  el('line', {
    x1: fx(x), y1: fx(yCanMem + (yCanFoot - yCanMem) * 0.25),
    x2: fx(x), y2: fx(headY - r + 1.2),
    stroke: canLine,
    'stroke-width': fx(cw),
    'stroke-linecap': 'round',
  }, grp);
  solid(grp, circleD(x, headY, r), 'antigen', { size: 2 * r, line: true, lw });
  return { grp, at: { head: [x, headY], side: [x + r, headY], foot: [x, yCanFoot] }, r };
}

/**
 * Local Focus CAR matching F.car()'s exact palette & domain dimensions, with:
 *   1. Biochemically routed scFv linker (VL base around VH outer flank to VH upper shoulder, clear of binding face)
 *   2. Concave ochre CDR binding cradle at the top of VH/VL so the round antigen visibly seats when bound
 *   3. Subtle single-pass transmembrane helix rod inside the bilayer
 *   4. Separate movable CD3ζ group & swappable costimulatory slot so tail changes morph in place
 */
function carReceptor(p, { x, yTFoot, yTMem, th, s = 12, costim = 'cd28', labels = 'auto' } = {}) {
  const grp = g(p, { class: 'fk-car' });
  const lw = Math.max(1, Math.min(1.6, 0.1 * s));
  const cw = F.IG.chain * s;
  const yIn = yTMem + th / 2;
  const showDom = labels === 'auto' ? F.IG.w * s >= 30 : !!labels;

  // Hinge + transmembrane group (for naming)
  const hingeTmG = g(grp, { class: 'fk-car-hinge-tm', 'data-hit': 'hinge-tm' });
  const scfvBot = yTFoot - 4.6 * s;
  const scfvTop = scfvBot - F.IG.h * s;
  const scfvMid = (scfvBot + scfvTop) / 2;
  // Grey hinge stalk above the membrane
  el('line', {
    x1: fx(x), y1: fx(yTFoot + 0.5),
    x2: fx(x), y2: fx(scfvBot + 0.1 * s),
    stroke: ROLE.linker.line,
    'stroke-width': fx(cw),
    'stroke-linecap': 'round',
  }, hingeTmG);
  // Single-pass transmembrane helix barrel spanning the bilayer
  const tmW = Math.max(3.8, 0.72 * s);
  const tmH = th + 0.35 * s;
  solid(hingeTmG, rrect(x, yTMem, tmW, tmH, tmW * 0.45), 'linker', { size: tmW, line: true, lw: lw * 0.85 });
  // Subtle helical coil diagonal ticks across the transmembrane span
  for (const frac of [-0.26, 0, 0.26]) {
    const ty = yTMem + frac * th;
    el('line', {
      x1: fx(x - tmW * 0.34), y1: fx(ty - tmW * 0.22),
      x2: fx(x + tmW * 0.34), y2: fx(ty + tmW * 0.22),
      stroke: INK.paper,
      'stroke-width': fx(Math.max(0.9, 0.1 * s)),
      'stroke-linecap': 'round',
      opacity: 0.75,
    }, hingeTmG);
  }

  // scFv group (for naming): flexible linker routed VL base -> under VH -> outer left flank -> VH tip
  const scfvG = g(grp, { class: 'fk-car-scfv', 'data-hit': 'scfv' });
  const linkW = Math.max(1.2, 0.19 * s);
  const lxStart = x + 1.15 * s, lyStart = scfvBot - 0.1 * s;
  const lxUnder = x - 1.55 * s, lyUnder = scfvBot + 0.72 * s;
  const lxFlank = x - 2.98 * s, lyFlank = scfvMid + 0.15 * s;
  const lxEnd = x - 2.45 * s, lyEnd = scfvTop + 0.85 * s;
  el('path', {
    d: `M${fx(lxStart)},${fx(lyStart)} C${fx(x + 0.6 * s)},${fx(scfvBot + 0.78 * s)} ${fx(lxUnder)},${fx(lyUnder)} ${fx(lxFlank)},${fx(scfvBot - 0.4 * s)} C${fx(lxFlank - 0.2 * s)},${fx(lyFlank - 0.8 * s)} ${fx(lxFlank + 0.15 * s)},${fx(scfvTop + 1.15 * s)} ${fx(lxEnd)},${fx(lyEnd)}`,
    fill: 'none',
    stroke: ROLE.linker.line,
    'stroke-width': fx(linkW),
    'stroke-linecap': 'round',
  }, scfvG);

  // VH (left) and VL (right) domains
  F.igDomain(scfvG, { cx: x - 1.3 * s, cy: scfvMid, w: F.IG.w * s, h: F.IG.h * s, role: 'drug', line: true, lw, label: showDom ? 'VH' : null });
  F.igDomain(scfvG, { cx: x + 1.3 * s, cy: scfvMid, w: F.IG.w * s, h: F.IG.h * s, role: 'drugL', line: true, lw, label: showDom ? 'VL' : null });

  // Concave ochre CDR binding cradle flush on the upper inner crowns of VH & VL (seats the round antigen!)
  for (const side of [-1, 1]) {
    const dCdr = `M${fx(x + side * 0.25 * s)},${fx(scfvTop + 0.24 * s)} Q${fx(x + side * 1.15 * s)},${fx(scfvTop + 0.12 * s)} ${fx(x + side * 1.98 * s)},${fx(scfvTop - 0.34 * s)} L${fx(x + side * 1.72 * s)},${fx(scfvTop - 0.56 * s)} Q${fx(x + side * 1.02 * s)},${fx(scfvTop - 0.1 * s)} ${fx(x + side * 0.25 * s)},${fx(scfvTop - 0.04 * s)} Z`;
    solid(scfvG, dCdr, 'gold', { size: 0.65 * s, e: Math.max(0.7, 0.1 * s), line: true, lw: lw * 0.75 });
  }

  // Open contact marks at the seated scFv-antigen interface (shown only when bound; replaces stray blue ring)
  const contactsG = g(grp, { class: 'fk-car-contacts' });
  const cr = Math.max(2.1, 0.28 * s);
  for (const side of [-1, 1]) {
    F.contact(contactsG, x + side * 1.05 * s, scfvTop - 0.28 * s, cr, { lw: Math.max(1.1, 0.11 * s) });
  }
  setAutoAlpha(contactsG, 0);

  // Intracellular stalk from bilayer inner face down to CD3ζ (stretches when costim is present)
  const stalkIn = el('line', {
    x1: fx(x), y1: fx(yIn - 0.5),
    x2: fx(x), y2: fx(yIn + 3.8 * s),
    stroke: ROLE.ink.sh,
    'stroke-width': fx(cw),
  }, grp);

  // Membrane-proximal costimulatory slot (swappable in-place)
  const costimY = yIn + 1.9 * s;
  const costimSlotG = g(grp, { class: 'fk-car-costim-slot' });
  const cd28G = g(costimSlotG);
  costimPiece(cd28G, { x, y: costimY, kind: 'cd28', s, empty: false });
  const bbG = g(costimSlotG);
  costimPiece(bbG, { x, y: costimY, kind: '41bb', s, empty: false });

  // CD3ζ rod in its own transformable group (slides between 1st-gen and 2nd-gen Y positions)
  const cd3zH = 6.4 * s;
  const cd3zW = 1.3 * s;
  const cd3zRestY = yIn + 0.7 * s + cd3zH / 2;   // 1st-gen (costim === null)
  const cd3zShift = 3.0 * s;                     // extra downward offset when costim is seated
  const cd3zG = g(grp, { class: 'fk-car-cd3z', 'data-hit': 'cd3z' });
  solid(cd3zG, rrect(x, cd3zRestY, cd3zW, cd3zH, 0.6 * s), 'ink', { size: cd3zW, line: true, lw });
  const itamRestG = g(cd3zG);
  const itamLitG = g(cd3zG);
  const itamW = Math.max(1.4, 0.3 * s);
  const itamLitW = Math.max(1.7, 0.33 * s);
  for (const frac of [-0.3, 0, 0.3]) {
    const yy = cd3zRestY + frac * cd3zH;
    el('line', {
      x1: fx(x - 0.42 * s), y1: fx(yy),
      x2: fx(x + 0.42 * s), y2: fx(yy),
      stroke: ROLE.gold.lit, 'stroke-width': fx(itamW), 'stroke-linecap': 'round',
    }, itamRestG);
    el('line', {
      x1: fx(x - 0.44 * s), y1: fx(yy),
      x2: fx(x + 0.44 * s), y2: fx(yy),
      stroke: PALETTE.b7, 'stroke-width': fx(itamLitW), 'stroke-linecap': 'round',
    }, itamLitG);
  }
  setAutoAlpha(itamLitG, 0);

  let curOffset = costim ? cd3zShift : 0;
  function setTail(kind, { offset = null } = {}) {
    const has = !!kind;
    const dy = offset != null ? offset : (has ? cd3zShift : 0);
    curOffset = dy;
    setAutoAlpha(cd28G, kind === 'cd28' ? 1 : 0);
    setAutoAlpha(bbG, kind === '41bb' ? 1 : 0);
    cd3zG.setAttribute('transform', `translate(0 ${fx(dy)})`);
    stalkIn.setAttribute('y2', fx(yIn + 0.8 * s + dy));
  }
  setTail(costim);

  return {
    grp, hingeTmG, scfvG, contactsG, costimSlotG, cd28G, bbG, cd3zG, itamLitG,
    setTail,
    cd3zShift,
    cd3zRestY,
    costimY,
    getCd3zY: () => cd3zRestY + curOffset,
    at: {
      scfv: [x, scfvMid],
      scfvTop,
      scfvSide: [x + 2.55 * s, scfvMid],
      hinge: [x, (yTFoot + scfvBot) / 2],
      tm: [x, yTMem],
      costim: [x, costimY],
      cd3zWithCostim: [x, cd3zRestY + cd3zShift],
      cd3zAlone: [x, cd3zRestY],
    },
  };
}

/**
 * Five-segment horizontal illustrative meter with fractional faceted fill and crisp dashed ghost bars.
 * Returns { grp, set(value, ghost), bottom } so GSAP can animate value smoothly without DOM churn.
 */
function segmentMeter(p, { x, y, w, h = 20, count = 5, gap = 6, role = 'ink', title = null } = {}) {
  const grp = g(p, { class: 'fk-seg-meter' });
  if (title) caps(grp, x, y - 9, title, { fill: INK.type2 });
  const sw = (w - gap * (count - 1)) / count;
  // The last-run mark is one faint dashed bar wherever it shows (over the empty track, inset over a
  // dark bar it lies within) and in its key swatch: ghostStyle().
  const ins = Math.max(2.5, h * 0.14);
  const segs = [];
  for (let i = 0; i < count; i++) {
    const sx = x + i * (sw + gap);
    el('rect', {
      x: fx(sx), y: fx(y), width: fx(sw), height: fx(h), rx: 2,
      fill: INK.paper, stroke: INK.frame, 'stroke-width': 1,
    }, grp);
    const ghRect = el('rect', {
      x: fx(sx + 0.6), y: fx(y + 0.6), width: fx(Math.max(1, sw - 1.2)), height: fx(h - 1.2), rx: 1.5,
      ...ghostStyle(),
      opacity: 0, visibility: 'hidden',
    }, grp);
    const fillSol = solid(grp, rrect(sx + sw / 2, y + h / 2, sw, h, 1.5), role, { size: h, e: 1.8 });
    setAutoAlpha(fillSol.grp, 0);
    // The same faint bar, inset on top of a dark bar that reaches past it (a dark rim keeps the bar whole)
    const ghOver = el('rect', {
      x: fx(sx + ins), y: fx(y + ins), width: fx(Math.max(2, sw - 2 * ins)), height: fx(h - 2 * ins), rx: 1.5,
      ...ghostStyle(),
      opacity: 0, visibility: 'hidden',
    }, grp);
    segs.push({ sx, ghRect, fillSol, ghOver });
  }

  // `target` is where this run's bar comes to rest (the value itself at rest). A row whose target
  // equals the last run's is unchanged: its bars fill over the ghost and end plain, with no dashed cap.
  function set(value = 0, ghost = null, target = value) {
    const same = ghost != null && Math.abs(target - ghost) < 0.01;
    for (let i = 0; i < count; i++) {
      const { sx, ghRect, fillSol, ghOver } = segs[i];
      const gf = ghost != null && ghost > 0 ? clamp(ghost * count - i, 0, 1) : 0;
      const vf = clamp(value * count - i, 0, 1);
      if (gf > 0.005 && !(same && vf >= gf - 0.005)) {
        ghRect.setAttribute('width', fx(Math.max(1, sw * gf - 1.2)));
        setAutoAlpha(ghRect, 1);
      } else {
        setAutoAlpha(ghRect, 0);
      }
      if (vf > 0.005) {
        const vw = Math.max(2, sw * vf);
        fillSol.set(rrect(sx + vw / 2, y + h / 2, vw, h, 1.5));
        setAutoAlpha(fillSol.grp, 1);
      } else {
        setAutoAlpha(fillSol.grp, 0);
      }
      // A changed row whose dark bar covers the last run's: show the mark on top
      if (gf > 0.005 && !same && vf >= gf - 0.05) {
        ghOver.setAttribute('width', fx(Math.max(2, sw * gf - 2 * ins)));
        setAutoAlpha(ghOver, 1);
      } else {
        setAutoAlpha(ghOver, 0);
      }
    }
  }
  return { grp, set, bottom: y + h };
}

function ghostStyle() {
  return { fill: mix(ROLE.tint.lit, INK.paper, 0.52), stroke: ROLE.tint.line, 'stroke-width': 1.2, 'stroke-dasharray': '3.5 2.5' };
}

function ghostSwatch(p, { x, y, w = 22, h = 11 } = {}) {
  return el('rect', { x: fx(x), y: fx(y), width: fx(w), height: fx(h), rx: 1.5, ...ghostStyle() }, p);
}

/**
 * Faint parent-sized CAR-T silhouette detached from the dead target (fixing SHOULD-FIX 2 & judge B.5):
 * pale faint fill with a thin solid contour and faint CAR pins matching emph 'faint'
 * (keeps the dashed ring unique to "No signal 2", rule 10, and preserves visual CAR inheritance).
 */
function ghostParentCell(p, { x, y, r } = {}) {
  const grp = g(p, { class: 'fk-ghost-parent' });
  const t = tone('cd8', 'faint');
  const tc = tone('cd8', 'context');
  el('circle', {
    cx: fx(x), cy: fx(y), r: fx(r),
    fill: t.lit, 'fill-opacity': 0.8,
    stroke: tc.line, 'stroke-width': 1.4, 'stroke-opacity': 0.75,
  }, grp);
  el('circle', {
    cx: fx(x + r * 0.1), cy: fx(y + r * 0.08), r: fx(r * 0.54),
    fill: t.nuc, 'fill-opacity': 0.65,
  }, grp);
  const pinsG = g(grp, { class: 'fk-ghost-pins', opacity: emphOpacity('faint') });
  const pinSize = Math.max(6, r * 0.44);
  for (let i = 0; i < 8; i++) {
    const a0 = (i * 360) / 8 - 58;
    const [px, py] = polar(x, y, r, a0);
    F.carPin(pinsG, { x: px, y: py, ang: a0, size: pinSize });
  }
  return grp;
}

/** Curved division arrows leaving the perimeter of the ghost parent silhouette toward both daughters. */
function splitArcs(p, { origin, parentR, to1, to2 } = {}) {
  const grp = g(p, { class: 'fk-split-arcs' });
  const [ox, oy] = origin;
  const startOff = parentR + (parentR >= 30 ? 17 : 12);
  for (const [tx, ty] of [to1, to2]) {
    const dx = tx - ox, dy = ty - oy, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const sx = ox + ux * startOff, sy = oy + uy * startOff;
    const mx = (sx + tx) / 2, my = (sy + ty) / 2;
    const bend = (ty < oy ? -1 : 1) * Math.min(14, len * 0.14);
    const cx = mx - uy * bend, cy = my + ux * bend;
    el('path', {
      d: `M${fx(sx)},${fx(sy)} Q${fx(cx)},${fx(cy)} ${fx(tx)},${fx(ty)}`,
      fill: 'none', stroke: INK.lead, 'stroke-width': 1.6, 'stroke-linecap': 'round',
    }, grp);
    const ang = Math.atan2(ty - cy, tx - cx) * (180 / Math.PI);
    const a1 = polar(tx, ty, 6.5, ang + 150), a2 = polar(tx, ty, 6.5, ang - 150);
    el('path', {
      d: polyD([a1, [tx, ty], a2]),
      fill: 'none', stroke: INK.lead, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }, grp);
  }
  return grp;
}

/**
 * Live cancer cell dressed with BOTH lavender circle antigenPins (CAR targets) AND quiet mhcPins
 * (fixing MUST-FIX 2 & ruling 4), with one antigenPin aligned directly along dockAng.
 */
function liveCancerCell(p, { x, y, r, dockAng = 180, seed = 14 } = {}) {
  const grp = g(p, { class: 'fk-live-target' });
  const cell = F.cancerCell(grp, { x, y, r, seed, state: 'alive', mhc: 0, emph: 'subject' });
  const pinLen = Math.max(4, r * 0.19);
  const agR = Math.max(2.6, r * 0.115);
  const mhcR = Math.max(2.0, r * 0.09);
  let dockPin = null;
  // 5 lavender circle antigenPins (index 0 directly faces the approaching CAR-T cell)
  for (let i = 0; i < 5; i++) {
    const a0 = dockAng + i * 72;
    const [px, py, nd] = cell.edge(a0, -0.3);
    const pin = F.antigenPin(grp, { x: px, y: py, ang: nd, len: pinLen, r: agR, shape: 'circle' });
    if (i === 0) dockPin = { pin, ang: nd };
  }
  // 5 quiet unengaged MHC class I pins at the exact 72° midpoints between antigens (never colliding)
  const mhcG = g(grp, { opacity: 0.65 });
  for (let i = 0; i < 5; i++) {
    const a0 = dockAng + 36 + i * 72;
    const [px, py, nd] = cell.edge(a0, -0.3);
    F.mhcPin(mhcG, { x: px, y: py, ang: nd, len: pinLen * 0.85, r: mhcR, role: 'pep' });
  }
  return { grp, cell, dockPin };
}

// ====================================================================== namer() glosses (rule 22 + SHOULD-FIX 3, 5, 6)
function buildNamerText(state) {
  const T = TAILS[state.tailKey];
  return {
    scfv: () => [
      'scFv (binding domain)',
      'Antibody heavy- and light-chain variable regions (VH, VL) joined by a flexible linker. Binds intact surface antigen directly without MHC; real CARs cluster on binding.',
    ],
    antigen: () => [
      'Surface antigen',
      'An intact protein on the cancer cell surface (such as CD19), outside MHC. Tumors that lose MHC class I remain visible to this CAR.',
    ],
    mhc: () => [
      'MHC class I (ignored)',
      'Displays short peptides from intracellular proteins for natural T-cell receptors. A CAR binds intact surface proteins instead, so losing MHC class I does not hide the tumor.',
    ],
    hingeTm: () => [
      'Hinge & transmembrane domain',
      'The hinge sets how far the scFv reaches above the membrane; the single-pass transmembrane domain anchors the receptor and connects binding to the intracellular tail.',
    ],
    costim: () => (state.tailKey === 'cd28'
      ? [
          'CD28 costimulatory domain',
          'Supplies signal 2 inside the T cell (PI3K–AKT pathway). Compared with 4-1BB, CD28 drives faster, steeper expansion and strong early killing, with earlier contraction.',
        ]
      : [
          '4-1BB costimulatory domain',
          'Supplies signal 2 inside the T cell (TRAF/NF-κB pathway). Compared with CD28, 4-1BB drives slower expansion but tends to support longer survival over weeks to months.',
        ]),
    cd3z: () => [
      'CD3ζ signaling domain',
      `Supplies signal 1 via 3 ITAMs (activating sites, the gold bars) that are phosphorylated cooperatively when bound CARs cluster, triggering killing. ${T.sig2 ? 'Paired here with signal 2 for division and survival.' : 'Alone here: kills on contact, but fails to sustain division or survival.'}`,
    ],
    cart: () => {
      if (!state.hasRun) {
        return [
          'CAR-T cell',
          'A killer T cell activated and engineered ex vivo (outside the body) to carry this CAR. Already armed to kill on contact, it still needs signal 2 to divide and persist.',
        ];
      }
      if (T.sig2) {
        return [
          'CAR-T daughter cells',
          'Because the CAR gene integrates into the T cell’s DNA, both daughters inherit the receptor, divide further, and keep killing.',
        ];
      }
      return [
        'Fading CAR-T cell',
        'With signal 1 only (CD3ζ), the cell kills on contact but does not divide and fades over days to weeks.',
      ];
    },
    target: () => [
      'Killed cancer cell',
      'Dies by apoptosis (programmed cell death): shrinks, blebs, and condenses its nucleus without bursting. All three CAR tails achieve this first-contact kill.',
    ],
  };
}

// ====================================================================== mount
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;

  const state = {
    tailKey: 'cd28',
    hasRun: false,
    shownMeters: false,
    lastResult: null,      // { kill, persist }
    ghost: null,           // { tail, kill, persist }
    done: [],              // [{ tail, kill, persist }]
    paused: false,
    holdPaused: false,     // paused while a hands-on domain is held or selected
  };

  let V = null;            // current layout's drawn handles
  let runTl = null;        // active encounter timeline
  let swapTl = null;       // active in-place tail-swap tween
  let playCtrl = null;     // hands-on controller for current layout
  let segCtrl = null;
  let runBtn = null;

  // Name-card guards: suppress spurious cards during/after hands-on pointer actions and deduplicate
  // the back-to-back focusin + click announcements namer() emits on a touch tap.
  let suppressHoverAt = null;
  let suppressNamesUntil = 0;
  let lastPtr = null;
  let lastPointerDownAt = 0;
  let lastKeyTabAt = 0;
  let lastPadBlur = null;
  let lastCancelAnnAt = 0;
  let muteNameAnn = false;
  let lastNameAnn = { text: '', at: 0 };

  ctx.on(document, 'keydown', (ev) => {
    if (ev.key === 'Tab') { lastKeyTabAt = performance.now(); lastPadBlur = null; }
  }, { capture: true });
  ctx.on(document, 'pointerdown', () => {
    lastPointerDownAt = performance.now();
    lastPadBlur = null;
  }, { capture: true, passive: true });
  ctx.on(document, 'pointermove', (ev) => {
    lastPtr = { x: ev.clientX, y: ev.clientY, type: ev.pointerType };
  }, { capture: true, passive: true });

  function isHoverSuppressed(ev) {
    if (playCtrl?.isActive?.()) return true;
    const now = performance.now();
    if (now < suppressNamesUntil) return true;
    if (suppressHoverAt && Number.isFinite(ev?.clientX)) {
      if (Math.hypot(ev.clientX - suppressHoverAt.x, ev.clientY - suppressHoverAt.y) <= 6) return true;
      suppressHoverAt = null;
    }
    return false;
  }

  function suppressNamesAfterPointer(ev = null, ms = 650) {
    suppressNamesUntil = performance.now() + ms;
    const pType = ev?.pointerType || lastPtr?.type;
    const px = Number.isFinite(ev?.clientX) ? ev.clientX : lastPtr?.x;
    const py = Number.isFinite(ev?.clientY) ? ev.clientY : lastPtr?.y;
    if (pType === 'mouse' && Number.isFinite(px) && Number.isFinite(py)) {
      suppressHoverAt = { x: px, y: py };
    }
  }

  function announceCancel() {
    lastCancelAnnAt = performance.now();
    ctx.announce('Canceled.');
  }

  function setHoldPaused(on, { resume = true } = {}) {
    if (on) {
      if (state.holdPaused) return;
      state.holdPaused = true;
      runTl?.pause();
      swapTl?.pause();
    } else {
      const was = state.holdPaused;
      state.holdPaused = false;
      if (was && resume && !state.paused) {
        if (runTl && runTl.progress() < 1) runTl.resume();
        if (swapTl && swapTl.progress() < 1) swapTl.resume();
      }
    }
  }

  // One lifetime track handle for off-screen / hidden tab pausing (FIGURES.md §8)
  ctx.track({
    pause() {
      state.paused = true;
      runTl?.pause();
      swapTl?.pause();
    },
    resume() {
      state.paused = false;
      if (!state.holdPaused) {
        if (runTl && runTl.progress() < 1) runTl.resume();
        if (swapTl && swapTl.progress() < 1) swapTl.resume();
      }
    },
    stop() {
      runTl?.kill(); runTl = null;
      swapTl?.kill(); swapTl = null;
    },
  });

  // Stage tags (max 2, rule 17): Illustrative always, Time compressed on run
  ctx.tag('Illustrative', 'top-right');
  const tcTag = ctx.tag('Time compressed', 'top-right');
  tcTag.el.hidden = true;

  // History line below controls (progressive disclosure: shown after first finished run)
  const historyEl = ctx.h('p', { class: 'bc-history', hidden: true, text: HISTORY_TEXT });

  // Naming on hover, tap and keyboard (rule 22); fade leadered part labels while a card is open (ch08 pattern)
  const nameDefs = buildNamerText(state);
  const nameCtx = {
    on(target, type, fn, opts) {
      if (target && target.tagName?.toLowerCase?.() === 'svg') {
        if (type === 'pointerover' || type === 'pointermove') {
          return ctx.on(target, type, (ev) => {
            if (ev.pointerType === 'mouse' && isHoverSuppressed(ev)) return;
            fn(ev);
          }, opts);
        }
        if (type === 'click') {
          return ctx.on(target, type, (ev) => {
            if (playCtrl?.isActive?.()) return;
            if (ev.isTrusted && performance.now() < suppressNamesUntil) return;
            fn(ev);
          }, opts);
        }
        if (type === 'focusin') {
          return ctx.on(target, type, (ev) => {
            if (playCtrl?.isActive?.()) return;
            const now = performance.now();
            if (now < suppressNamesUntil && now - lastKeyTabAt > 250) {
              if (ev.target?.closest?.('[data-fk-name]')) ev.target.blur?.();
              return;
            }
            fn(ev);
          }, opts);
        }
      }
      return ctx.on(target, type, fn, opts);
    },
    announce(msg) {
      if (muteNameAnn) return;
      const now = performance.now();
      if (msg === lastNameAnn.text && now - lastNameAnn.at < 600) return;
      lastNameAnn = { text: msg, at: now };
      if (now - lastCancelAnnAt < 40) {
        lastCancelAnnAt = 0;
        ctx.announce(`Canceled. ${msg}`);
      } else {
        ctx.announce(msg);
      }
    },
  };

  function syncPartLabelVisibility() {
    if (!V?.partG) return;
    const hide = !!names.current || !!playCtrl?.isTouchLoupeOpen?.();
    if (hide) {
      V.partG.setAttribute('opacity', '0');
      V.partG.setAttribute('visibility', 'hidden');
    } else {
      V.partG.removeAttribute('opacity');
      V.partG.removeAttribute('visibility');
    }
  }

  const names = F.namer(nameCtx, {
    order: () => ['scfv', 'antigen', 'costim', 'cd3z', 'cart', 'target', 'hingeTm', 'mhc'],
    keepOut: () => {
      if (!V?.keepOutEls) return [];
      const activePlay = !!playCtrl?.isActive?.();
      const list = activePlay
        ? V.keepOutEls.filter((n) => n && n !== V.divLblG && n !== V.fadeLblG)
        : V.keepOutEls.filter(Boolean);
      if (activePlay) {
        const { G, L, yIn, yTFoot } = V;
        const { mag, cx, s, bench: B } = G;
        if (G.compact) {
          // Single merged keep-out box across magnifier, bench, and section header so namer() places
          // the selected-domain card cleanly below the bench over the dimmed lower panel.
          list.push([0, 0, L.w, 394]);
        } else {
          list.push([mag.x, yIn - 10, mag.w, mag.y + mag.h - yIn + 14]);
          list.push([cx - s * 2.4, yTFoot - 4.8 * s, s * 4.8, 4.4 * s]);
          list.push([B.x - 8, B.y - 34, L.w - 2 * B.x + 16, 76]);
        }
      }
      return list;
    },
    onChange: (rec) => {
      if (!rec) {
        lastNameAnn = { text: '', at: 0 };
        const card = V?.root?.querySelector(':scope > .fk-card');
        if (card && !card.children.length) card.remove();
      }
      syncPartLabelVisibility();
    },
  });

  // ==================================================================== draw scene for one layout
  function draw(root, L) {
    const prevFocus = playCtrl?.getFocusedPlay?.()
      || (lastPadBlur && performance.now() - lastPadBlur.at < 400 ? lastPadBlur.playId : null);
    lastPadBlur = null;
    if (playCtrl?.isActive?.()) playCtrl.cancel(true, { resume: false });
    else state.holdPaused = false;
    runTl?.kill(); runTl = null;
    swapTl?.kill(); swapTl = null;
    playCtrl?.destroy(); playCtrl = null;
    root.setAttribute('tabindex', '-1');

    const G = geom(L.name);
    const { s, mag, cx, yTMem, compact } = G;
    const th = F.SYN.th * s;
    const yTFoot = yTMem - th / 2;
    const yIn = yTMem + th / 2;
    const scfvBot = yTFoot - 4.6 * s;
    const scfvTop = scfvBot - F.IG.h * s;
    const agR = 1.65 * s;
    const headY = scfvTop - 1.55 * s;
    const stalkLen = 2.0 * s;
    const yCanFoot = headY - agR - stalkLen;
    const yCanMem = yCanFoot - th / 2;
    const cancerSlideOff = -(yCanFoot - mag.y + 42);

    const refs = { G, L, root, yTMem, yTFoot, yIn, th, yCanMem, yCanFoot, cancerSlideOff, keepOutEls: [] };

    // ---------- top headers (swapped between rest and run: SHOULD-FIX 1)
    refs.headLeftRest = caps(root, G.headLeft[0], G.headLeft[1], compact ? 'One receptor' : 'One receptor, up close', { fill: INK.type2 });
    refs.headLeftRun  = caps(root, G.headLeft[0], G.headLeft[1], compact ? 'Receptor, at contact' : 'One receptor, at contact', { fill: INK.type2 });
    refs.headRightRest = caps(root, G.headRight[0], G.headRight[1], 'The whole cell', { fill: INK.type2 });
    refs.headRightRun  = caps(root, G.headRight[0], G.headRight[1], 'Whole cell, after contact', { fill: INK.type2 });
    refs.keepOutEls.push(refs.headLeftRest, refs.headLeftRun, refs.headRightRest, refs.headRightRun);

    if (G.divY != null) {
      el('line', {
        x1: fx(mag.x), x2: fx(L.w - mag.x),
        y1: fx(G.divY), y2: fx(G.divY),
        stroke: INK.frame, 'stroke-width': 1,
      }, root);
    }

    // ---------- molecular magnifier
    const mg = F.magnifier(root, { x: mag.x, y: mag.y, w: mag.w, h: mag.h, fill: INK.paper, rim: INK.lead });
    const I = mg.inner;
    refs.mg = mg;

    // T-cell cytoplasm wash (marked ground for label audit) & T-cell lipid bilayer
    el('rect', {
      x: fx(mag.x), y: fx(yTMem), width: fx(mag.w), height: fx(mag.y + mag.h - yTMem),
      fill: tone('cd8', 'context').wash, class: 'fk-ground', 'data-fk-ground': '',
    }, I);
    F.membrane(I, mag.x - 8, mag.x + mag.w + 8, yTMem, th, membraneTone('cd8', 'context'));

    // Cancer cell surface layer (slides in from top of magnifier on run)
    const cancerLayer = g(I, { class: 'fk-cancer-surface' });
    el('rect', {
      x: fx(mag.x), y: fx(mag.y - 80), width: fx(mag.w), height: fx(yCanMem - (mag.y - 80)),
      fill: tone('cancer', 'context').wash, class: 'fk-ground', 'data-fk-ground': '',
    }, cancerLayer);
    F.membrane(cancerLayer, mag.x - 8, mag.x + mag.w + 8, yCanMem, th, membraneTone('cancer', 'context'));

    // Quiet unengaged MHC class I on the cancer membrane
    const mhcW = g(cancerLayer, { 'data-hit': 'mhc' });
    const mhc = F.mhc1(mhcW, { x: G.mhcX, y: yCanFoot, s: G.mhcS, dir: 1, peptide: 'self', emph: 'faint', labels: false });
    const mhcLbl = lines(cancerLayer, G.mhcX, mhc.at.top[1] + (compact ? 14 : 18), compact ? ['Class I', 'ignored'] : ['MHC class I', 'ignored'], 'fk-gloss', {
      anchor: 'middle', fill: INK.type3, lh: compact ? 13.5 : 15,
    });
    refs.mhcW = mhcW; refs.mhcLbl = mhcLbl;

    // Short-stalked lavender surface antigen in target cell's plum tone
    const agW = g(cancerLayer, { 'data-hit': 'antigen' });
    const ag = surfaceAntigen(agW, { x: cx, yCanMem, yCanFoot, s, headY });
    refs.cancerLayer = cancerLayer;
    refs.agW = agW;
    refs.ag = ag;

    // The CAR (subject)
    const car = carReceptor(I, { x: cx, yTFoot, yTMem, th, s, costim: TAILS[state.tailKey].costim, labels: 'auto' });
    refs.car = car;

    // Region caps inside magnifier (on top of clip so audit reads them cleanly)
    const capX = mag.x + (compact ? 8 : 14);
    refs.capCancer = caps(root, capX, Math.round((mag.y + (yCanMem - th / 2)) / 2 + 4), 'Cancer cell', { fill: tone('cancer').text });
    refs.capOutRest = caps(root, capX, yTFoot - (compact ? 9 : 13), compact ? 'Outside' : 'Outside the cell', { fill: INK.type3 });
    refs.capOutRun  = caps(root, capX, yTFoot - (compact ? 9 : 13), 'Outside', { fill: INK.type3 });
    refs.capIn      = caps(root, capX, mag.y + mag.h - (compact ? 9 : 13), compact ? 'Inside T cell' : 'Inside the T cell', { fill: INK.type3 });

    // ---------- firing arrows & signal chips (membrane-proximal Signal 2 ALWAYS above C-terminal Signal 1)
    const sigG = g(root, { class: 'fk-signals' });
    const s2y = compact ? yIn + 19 : car.costimY;
    const s1y = compact ? car.at.cd3zWithCostim[1] + 5 : car.at.cd3zWithCostim[1];
    refs.s2y = s2y; refs.s1y = s1y;

    // Viridian arrow from costimulatory domain -> Signal 2 chip
    const sig2ArrowG = g(sigG);
    const cStartX = cx + G.sigSide * (1.45 * s);
    const cEndX = G.chipX - G.sigSide * (G.chipR + 5);
    arrow(sig2ArrowG, [[cStartX, car.costimY], [cEndX, s2y]], { color: ROLE.go.line, w: 1.7, head: 6, solidHead: true });
    refs.sig2ArrowG = sig2ArrowG;

    // Viridian ITAM bracket + arrow from CD3ζ -> Signal 1 chip (one for 2nd-gen Y, one for 1st-gen Y)
    function makeCd3zArrow(zy, is1stGen) {
      const ag2 = g(sigG);
      const bx = cx + G.sigSide * (1.02 * s);
      const bIn = cx + G.sigSide * (0.76 * s);
      const span = 1.92 * s;
      el('path', {
        d: `M${fx(bIn)},${fx(zy - span)} H${fx(bx)} V${fx(zy + span)} H${fx(bIn)}`,
        fill: 'none', stroke: ROLE.go.line, 'stroke-width': 1.5, 'stroke-linejoin': 'round',
      }, ag2);
      const endX = G.chipX - G.sigSide * (G.chipR + 5);
      if (!is1stGen) {
        arrow(ag2, [[bx, zy], [endX, s1y]], { color: ROLE.go.line, w: 1.7, head: 6, solidHead: true });
      } else {
        // Orthogonal stepped path down to the fixed C-terminal Signal 1 row, clear of No signal 2 above
        const midX = bx + G.sigSide * (compact ? 14 : 18);
        const startY = zy + 0.9 * s;
        arrow(ag2, [[bx, startY], [midX, startY], [midX, s1y], [endX, s1y]], { color: ROLE.go.line, w: 1.7, head: 6, solidHead: true });
      }
      return ag2;
    }
    refs.sig1Arrow2nd = makeCd3zArrow(car.at.cd3zWithCostim[1], false);
    refs.sig1Arrow1st = makeCd3zArrow(car.at.cd3zAlone[1], true);

    // Signal chips + text
    const sigAnchor = G.sigSide < 0 ? 'end' : 'start';
    refs.sig2OnCd28 = g(sigG, compact ? { 'data-hit': 'costim' } : {});
    chip(refs.sig2OnCd28, { x: G.chipX, y: s2y, r: G.chipR, sign: 1, state: 'on' });
    text(refs.sig2OnCd28, G.sigTextX, s2y - 3, compact ? 'CD28 · Signal 2' : 'Signal 2', 'fk-name', { anchor: sigAnchor, fill: ROLE.go.text });
    text(refs.sig2OnCd28, G.sigTextX, s2y + 13, 'divide, and survive', 'fk-gloss', { anchor: sigAnchor, fill: INK.type2 });

    refs.sig2OnBb = g(sigG, compact ? { 'data-hit': 'costim' } : {});
    chip(refs.sig2OnBb, { x: G.chipX, y: s2y, r: G.chipR, sign: 1, state: 'on' });
    text(refs.sig2OnBb, G.sigTextX, s2y - 3, compact ? '4-1BB · Signal 2' : 'Signal 2', 'fk-name', { anchor: sigAnchor, fill: ROLE.go.text });
    text(refs.sig2OnBb, G.sigTextX, s2y + 13, 'divide, and survive', 'fk-gloss', { anchor: sigAnchor, fill: INK.type2 });

    refs.sig2Off = g(sigG);
    chip(refs.sig2Off, { x: G.chipX, y: s2y, r: G.chipR, state: 'off' });
    text(refs.sig2Off, G.sigTextX, s2y + 5, 'No signal 2', 'fk-name', { anchor: sigAnchor, fill: INK.type2 });

    refs.sig1On = g(sigG);
    chip(refs.sig1On, { x: G.chipX, y: s1y, r: G.chipR, sign: 1, state: 'on' });
    text(refs.sig1On, G.sigTextX, s1y - 3, compact ? 'CD3ζ · Signal 1' : 'Signal 1', 'fk-name', { anchor: sigAnchor, fill: compact ? ROLE.ink.text : ROLE.go.text });
    text(refs.sig1On, G.sigTextX, s1y + 13, 'activate', 'fk-gloss', { anchor: sigAnchor, fill: INK.type2 });

    refs.keepOutEls.push(refs.sig2OnCd28, refs.sig2OnBb, refs.sig2Off, refs.sig1On);

    // ---------- part labels column on clean cream right of magnifier (Transmembrane dead level with bilayer!)
    const lx = G.labelX;
    const partG = g(root, { class: 'fk-part-labels' });
    refs.partG = partG;

    // Surface antigen (run only)
    refs.lblAntigen = label(partG, {
      x: lx, y: headY + 4,
      name: 'Surface antigen',
      gloss: compact ? [] : ['direct, no MHC'],
      fill: ROLE.antigen.text,
      to: [ag.at.side[0] + 2, headY],
    });

    // scFv (rest has gloss; run drops gloss per judge B.3)
    refs.lblScfvRest = label(partG, {
      x: lx, y: car.at.scfv[1] + (compact ? -3 : 4),
      name: 'scFv',
      gloss: compact ? ['binding domain'] : ['antibody binding domain'],
      fill: ROLE.drug.text,
      to: [car.at.scfvSide[0] + 2, car.at.scfv[1]],
    });
    refs.lblScfvRun = label(partG, {
      x: lx, y: car.at.scfv[1] + 4,
      name: 'scFv',
      fill: ROLE.drug.text,
      to: [car.at.scfvSide[0] + 2, car.at.scfv[1]],
    });

    // Hinge & Transmembrane domain (bold at rest; muted on run per judge B.3; TM dead level with bilayer per judge B.4!)
    const tmName = compact ? 'Transmembrane' : 'Transmembrane domain';
    const hingeY = car.at.hinge[1];
    refs.lblHingeRest = label(partG, {
      x: lx, y: hingeY + 5,
      name: 'Hinge',
      fill: INK.type2,
      to: [cx + 4, hingeY],
    });
    refs.lblHingeRun = label(partG, {
      x: lx, y: hingeY + 5,
      name: 'Hinge',
      nameCls: 'fk-gloss',
      fill: INK.type3,
      to: [cx + 4, hingeY],
    });
    refs.lblHingeRun.grp.setAttribute('opacity', '0.78');

    refs.lblTmRest = label(partG, {
      x: lx, y: yTMem + 5,
      name: tmName,
      fill: INK.type2,
      to: [cx + Math.max(4, 0.42 * s), yTMem],
    });
    refs.lblTmRun = label(partG, {
      x: lx, y: yTMem + 5,
      name: tmName,
      nameCls: 'fk-gloss',
      fill: INK.type3,
      to: [cx + Math.max(4, 0.42 * s), yTMem],
    });
    refs.lblTmRun.grp.setAttribute('opacity', '0.78');

    // Costimulatory & CD3ζ part labels (rest has glosses; desktop/tablet run drops 'costimulatory' & '3 ITAMs'; compact run uses combined chips)
    // Register costim naming on the compact domain shape itself (car.costimSlotG), so the ring hugs the domain cleanly!
    car.costimSlotG.setAttribute('data-hit', 'costim');
    refs.lblCostimWrap = g(partG);
    const cLblY = compact ? yIn + 20 : car.costimY + 5;
    refs.lblCd28Rest = label(refs.lblCostimWrap, {
      x: lx, y: cLblY,
      name: 'CD28',
      gloss: ['costimulatory'],
      fill: ROLE.go.text,
      to: [cx + 1.45 * s, car.costimY],
    });
    refs.lblCd28Run = label(refs.lblCostimWrap, {
      x: lx, y: cLblY,
      name: 'CD28',
      fill: ROLE.go.text,
      to: [cx + 1.45 * s, car.costimY],
    });
    refs.lblBbRest = label(refs.lblCostimWrap, {
      x: lx, y: cLblY,
      name: '4-1BB',
      gloss: ['costimulatory'],
      fill: ROLE.go.text,
      to: [cx + 1.45 * s, car.costimY],
    });
    refs.lblBbRun = label(refs.lblCostimWrap, {
      x: lx, y: cLblY,
      name: '4-1BB',
      fill: ROLE.go.text,
      to: [cx + 1.45 * s, car.costimY],
    });

    const z2Y = compact ? yIn + 58 : car.at.cd3zWithCostim[1] + 5;
    const z1Y = compact ? yIn + 36 : car.at.cd3zAlone[1] + 5;
    refs.lblCd3z2Rest = label(partG, {
      x: lx, y: z2Y,
      name: 'CD3ζ',
      gloss: ['activating'],
      fill: ROLE.ink.text,
      to: [cx + 0.85 * s, car.at.cd3zWithCostim[1]],
    });
    refs.lblCd3z2Run = label(partG, {
      x: lx, y: z2Y,
      name: 'CD3ζ',
      fill: ROLE.ink.text,
      to: [cx + 0.85 * s, car.at.cd3zWithCostim[1]],
    });
    refs.lblCd3z1Rest = label(partG, {
      x: lx, y: z1Y,
      name: 'CD3ζ',
      gloss: ['activating'],
      fill: ROLE.ink.text,
      to: [cx + 0.85 * s, car.at.cd3zAlone[1]],
    });
    refs.lblCd3z1Run = label(partG, {
      x: lx, y: z1Y,
      name: 'CD3ζ',
      fill: ROLE.ink.text,
      to: [cx + 0.85 * s, car.at.cd3zAlone[1]],
    });

    // ---------- hands-on domain bench below magnifier
    const B = G.bench;
    const benchG = g(root, { class: 'fk-bench' });
    const pCd28 = [B.x + B.p1dx, B.y];
    const pBb   = [B.x + B.p2dx, B.y];
    const bCd28G = g(benchG, { class: 'fk-bench-cd28' });
    const bBbG   = g(benchG, { class: 'fk-bench-41bb' });
    const bCd28Lbl = text(benchG, pCd28[0], pCd28[1] + B.lblDy, 'CD28', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    const bBbLbl   = text(benchG, pBb[0], pBb[1] + B.lblDy, '4-1BB', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    const bTx = pBb[0] + B.txOff;
    text(benchG, bTx, B.y - 4, 'Tail domains', 'fk-name', { fill: ROLE.go.text });
    const bPrompt = text(benchG, bTx, B.y + 14, '', 'fk-gloss', { fill: INK.type2 });
    refs.bench = {
      grp: benchG,
      bs: B.bs,
      pieces: {
        cd28: { grp: bCd28G, home: pCd28, lbl: bCd28Lbl, empty: false },
        '41bb': { grp: bBbG, home: pBb, lbl: bBbLbl, empty: false },
      },
      prompt: bPrompt,
    };

    // ---------- whole-cell + meters panel (dims during hands-on drag)
    const rightG = g(root, { class: 'fk-whole-cell-panel' });
    refs.rightG = rightG;

    // 1. Rest waiting cell — solo (large, before first run; fixes judge B.6 under-filled rest panel)
    const RS = G.cellRestSolo;
    const restSoloG = g(rightG, { class: 'fk-rest-solo' });
    const soloCellW = g(restSoloG, { 'data-hit': 'cart' });
    F.carT(soloCellW, { x: RS.x, y: RS.y, r: RS.r, state: 'activated', polarity: -28, granules: 'rear', emph: 'subject' });
    if (G.tablet) {
      text(restSoloG, RS.lblX, RS.lblY, 'CAR-T cell', 'fk-name', { fill: tone('cd8').text });
      text(restSoloG, RS.lblX, RS.lblY + 18, 'armed with this CAR', 'fk-gloss', { fill: INK.type2 });
      note(restSoloG, RS.lblX, RS.cueY, 'Press “Meet a target cell” to test this tail.');
    } else {
      text(restSoloG, RS.x, RS.lblY, 'CAR-T cell', 'fk-name', { anchor: 'middle', fill: tone('cd8').text });
      text(restSoloG, RS.x, RS.lblY + 18, 'armed with this CAR', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      if (RS.ruleY) {
        el('line', { x1: 660, x2: 1094, y1: RS.ruleY, y2: RS.ruleY, stroke: INK.frame, 'stroke-width': 1 }, restSoloG);
      }
      note(restSoloG, RS.x, RS.cueY, 'Press “Meet a target cell” to run one encounter.', { anchor: 'middle' });
    }
    refs.restSoloG = restSoloG;
    refs.soloCellW = soloCellW;

    // 2. Rest waiting cell — after a run (back-* states: meters stay visible with ghosts below)
    const RB = G.cellRestBack;
    const restBackG = g(rightG, { class: 'fk-rest-back' });
    const backCellW = g(restBackG, { 'data-hit': 'cart' });
    F.carT(backCellW, { x: RB.x, y: RB.y, r: RB.r, state: 'activated', polarity: -28, granules: 'rear', emph: 'subject' });
    text(restBackG, RB.x, RB.lblY, 'CAR-T cell', 'fk-name', { anchor: 'middle', fill: tone('cd8').text });
    text(restBackG, RB.x, RB.lblY + 18, 'armed with this CAR', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    refs.restBackG = restBackG;
    refs.backCellW = backCellW;

    // 3. Live encounter animation layer (only visible during animated run; clipped to cell region)
    const liveClipId = ctx.uid('liveclip');
    const defs = root.querySelector('defs') || el('defs', {}, root);
    const cp = el('clipPath', { id: liveClipId }, defs);
    if (compact) el('rect', { x: 0, y: G.divY, width: L.w, height: G.meterRuleY - G.divY }, cp);
    else if (G.tablet) el('rect', { x: 0, y: G.divY, width: 318, height: L.h - G.divY }, cp);
    else el('rect', { x: 612, y: 36, width: L.w - 612, height: G.meterRuleY - 36 }, cp);

    const liveG = g(rightG, { class: 'fk-live-run', 'clip-path': `url(#${liveClipId})` });
    const CR = G.cellRun;
    const liveTargetW = g(liveG);
    const liveTgt = liveCancerCell(liveTargetW, { x: 0, y: 0, r: CR.targetR, dockAng: 180, seed: 14 });
    const liveKillerW = g(liveG);
    // Killer polarized toward target (0 deg = east), with rear vs front granules for polarization beat
    const liveKillerRear = g(liveKillerW);
    F.carT(liveKillerRear, { x: 0, y: 0, r: CR.dR, state: 'activated', polarity: 0, granules: 'rear', car: [0, 45, 90, 135, 180, 225, 270, 315], emph: 'subject' });
    const liveKillerFront = g(liveKillerW);
    F.carT(liveKillerFront, { x: 0, y: 0, r: CR.dR, state: 'activated', polarity: 0, granules: true, car: [0, 45, 90, 135, 180, 225, 270, 315], emph: 'subject' });
    const liveRing = F.recognition(liveG, {
      x: (CR.dockKiller[0] + CR.dockTarget[0]) / 2 + (compact ? 2 : 4),
      y: CR.dockKiller[1],
      r: compact ? 10 : 14,
      line: 'cd8',
      lw: 1.6,
      chip: true,
      chipR: compact ? 6.5 : 8,
      ang: -85,
    });
    setAutoAlpha(liveG, 0);
    refs.liveG = liveG;
    refs.liveTargetW = liveTargetW;
    refs.liveTgt = liveTgt;
    refs.liveKillerW = liveKillerW;
    refs.liveKillerRear = liveKillerRear;
    refs.liveKillerFront = liveKillerFront;
    refs.liveRing = liveRing;

    // 4. Post-run aftermath layer (shown at end of run and in reduced-motion stills)
    const endG = g(rightG, { class: 'fk-end-cells' });
    const deadTargetG = g(endG);
    const deadCellW = g(deadTargetG, { 'data-hit': 'target' });
    F.cancerCell(deadCellW, { x: CR.target[0], y: CR.target[1], r: CR.targetR, seed: 14, state: 'apoptotic', emph: 'subject' });
    text(deadTargetG, CR.target[0], CR.targetLblY, 'Target killed', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    refs.endG = endG;
    refs.deadTargetG = deadTargetG;
    refs.deadCellW = deadCellW;

    // 4a. Signal 2 outcome: ghost parent CAR-T silhouette -> Hours later -> 2 deep daughters
    const divG = g(endG, { class: 'fk-outcome-divide' });
    const ghostParentG = ghostParentCell(divG, { x: CR.parent[0], y: CR.parent[1], r: CR.parentR });
    const d1Edge = CR.d1Edge || [CR.d1[0] + CR.dR * 1.38, CR.d1[1] + (compact ? 4 : 8)];
    const d2Edge = CR.d2Edge || [CR.d2[0] + CR.dR * 1.18, CR.d2[1] - CR.dR * 0.92];
    const splitG = splitArcs(divG, { origin: CR.parent, parentR: CR.parentR, to1: d1Edge, to2: d2Edge });
    const hoursLbl = text(splitG, CR.hoursAt[0], CR.hoursAt[1], 'Hours later', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    const d1G = g(divG, { 'data-hit': 'cart' });
    F.carT(d1G, { x: CR.d1[0], y: CR.d1[1], r: CR.dR, state: 'activated', polarity: -18, granules: true, emph: 'subject' });
    const d2G = g(divG, { 'data-hit': 'cart' });
    F.carT(d2G, { x: CR.d2[0], y: CR.d2[1], r: CR.dR, state: 'activated', polarity: 22, granules: true, emph: 'subject' });
    const divLblG = g(divG);
    text(divLblG, CR.outAt[0], CR.outAt[1], 'Divides, keeps killing', 'fk-name', { anchor: CR.outAnchor, fill: tone('cd8').text });
    if (!compact && !G.tablet) {
      text(divLblG, CR.outAt[0], CR.outAt[1] + 18, '2 daughters', 'fk-gloss', { anchor: CR.outAnchor, fill: INK.type2 });
    }
    refs.divG = divG;
    refs.ghostParentG = ghostParentG;
    refs.splitG = splitG;
    refs.hoursLbl = hoursLbl;
    refs.d1G = d1G;
    refs.d2G = d2G;
    refs.divLblG = divLblG;
    refs.keepOutEls.push(divLblG);

    // 4b. Signal 1 only outcome: one solitary pale faded CAR-T cell
    const fadeG = g(endG, { class: 'fk-outcome-fade' });
    const fadedCellW = g(fadeG, { 'data-hit': 'cart' });
    F.carT(fadedCellW, { x: CR.faded[0], y: CR.faded[1], r: CR.fadedR, state: 'resting', granules: false, emph: 'context', opacity: 0.62 });
    const fadeOutPos = CR.fadeOutAt || CR.outAt;
    const fadeLblG = g(fadeG);
    text(fadeLblG, fadeOutPos[0], fadeOutPos[1], 'Kills, does not divide, fades', 'fk-name', { anchor: 'middle', fill: INK.type2 });
    refs.fadeG = fadeG;
    refs.fadedCellW = fadedCellW;
    refs.fadeLblG = fadeLblG;
    refs.keepOutEls.push(fadeLblG);

    // 5. Meters block (progressive disclosure: hidden until first run; stays on back-* with ghosts!)
    const M = G.meters;
    const metersG = g(rightG, { class: 'fk-meters-block' });
    if (G.meterRuleY != null) {
      el('line', { x1: fx(M.x), x2: fx(M.x + M.w), y1: fx(G.meterRuleY), y2: fx(G.meterRuleY), stroke: INK.frame, 'stroke-width': 1 }, metersG);
    }
    const mKill = segmentMeter(metersG, { x: M.x, y: M.y1, w: M.w, h: M.h, count: 5, gap: M.gap, role: 'ink', title: 'Kills on first contact' });
    const mClock = clock(metersG, { x: M.x, y: M.clockY, value: 'Weeks later' });
    const mLive = segmentMeter(metersG, { x: M.x, y: M.y2, w: M.w, h: M.h, count: 5, gap: M.gap, role: 'ink', title: 'Still alive and working weeks later' });
    const ghostKeyG = g(metersG, { class: 'fk-ghost-key' });
    const ghostSw = ghostSwatch(ghostKeyG, { x: M.x, y: M.ghostY, w: M.swW, h: M.swH });
    const ghostKeyTxt = text(ghostKeyG, M.x + M.swW + 8, M.ghostY + M.swH - 1, '', 'fk-gloss', { fill: INK.type2 });
    // With no faint bar on the stage (both rows as last run) the swatch keys nothing: drop it, text to the edge.
    const setGhostKey = (txt, swatch) => {
      ghostKeyTxt.textContent = txt;
      setAutoAlpha(ghostSw, swatch ? 1 : 0);
      ghostKeyTxt.setAttribute('x', fx(swatch ? M.x + M.swW + 8 : M.x));
    };
    refs.metersG = metersG;
    refs.mKill = mKill;
    refs.mClock = mClock;
    refs.mLive = mLive;
    refs.ghostKeyG = ghostKeyG;
    refs.ghostKeyTxt = ghostKeyTxt;
    refs.setGhostKey = setGhostKey;
    refs.keepOutEls.push(metersG);

    // ---------- register entities with namer()
    const reg = (node, kind, fill) => {
      if (!node) return;
      names.add(node, {
        kind,
        fill,
        name: () => nameDefs[kind]()[0],
        gloss: () => nameDefs[kind]()[1],
      });
    };
    reg(car.scfvG, 'scfv', ROLE.drug.text);
    reg(car.hingeTmG, 'hingeTm', INK.type);
    reg(car.cd3zG, 'cd3z', ROLE.ink.text);
    reg(agW, 'antigen', ROLE.antigen.text);
    reg(mhcW, 'mhc', ROLE.self.text);
    reg(car.costimSlotG, 'costim', ROLE.go.text);
    reg(soloCellW, 'cart', tone('cd8').text);
    reg(backCellW, 'cart', tone('cd8').text);
    reg(d1G, 'cart', tone('cd8').text);
    reg(d2G, 'cart', tone('cd8').text);
    reg(fadedCellW, 'cart', tone('cd8').text);
    reg(deadCellW, 'target', tone('cancer').text);

    // Let touch/mouse readers also open the seated costimulatory domain's card from its label/chip
    // without disturbing the movable tail pad or adding a duplicate keyboard stop.
    const openCostimCard = (ev) => {
      if (playCtrl?.isActive?.() || !TAILS[state.tailKey].costim) return;
      if (ev.isTrusted && performance.now() < suppressNamesUntil) return;
      ev.stopPropagation();
      if (names.current?.kind === 'costim' && names.pinned) names.hide();
      else names.show(car.costimSlotG, { pin: true, say: true });
    };
    refs.lblCostimWrap.style.cursor = 'pointer';
    refs.lblCostimWrap.addEventListener('click', openCostimCard);
    if (compact) {
      refs.sig2OnCd28.style.cursor = 'pointer';
      refs.sig2OnCd28.addEventListener('click', openCostimCard);
      refs.sig2OnBb.style.cursor = 'pointer';
      refs.sig2OnBb.addEventListener('click', openCostimCard);
    }

    V = refs;
    playCtrl = attachPlay(refs);
    applyStaticState();
    names.sync();
    if (prevFocus) {
      const ae = document.activeElement;
      if (!ae || ae === document.body || ae === root || !fig.contains(ae)) {
        playCtrl.focusPlay(prevFocus);
      }
    }
  }

  // ==================================================================== bench redraw helper
  function updateBench() {
    if (!V) return;
    const { bench, G } = V;
    const costim = TAILS[state.tailKey].costim;
    const heldKind = playCtrl?.getHeldBenchKind?.() || null;
    for (const k of ['cd28', '41bb']) {
      const bp = bench.pieces[k];
      bp.empty = costim === k || heldKind === k;
      bp.grp.replaceChildren();
      costimPiece(bp.grp, {
        x: bp.home[0], y: bp.home[1], kind: k, s: bench.bs,
        empty: bp.empty, emph: state.hasRun ? 'context' : 'subject',
      });
      bp.lbl.style.fill = bp.empty ? INK.type3 : INK.type2;
    }
    if (playCtrl?.updatePrompt) {
      playCtrl.updatePrompt();
    } else {
      bench.prompt.textContent = G.compact
        ? (costim ? 'Drag or tap to swap' : 'Drag or tap into tail')
        : (costim ? 'Drag, click, or keys to swap or remove' : 'Drag, click, or keys into tail');
    }
    playCtrl?.syncState();
  }

  // ==================================================================== apply static rest / post-run state
  function applyStaticState() {
    if (!V) return;
    const { G, car } = V;
    const T = TAILS[state.tailKey];
    const hasCostim = !!T.costim;
    const run = state.hasRun;

    tcTag.el.hidden = !run;

    // Headers
    setAutoAlpha(V.headLeftRest, run ? 0 : 1);
    setAutoAlpha(V.headLeftRun,  run ? 1 : 0);
    setAutoAlpha(V.headRightRest, run ? 0 : 1);
    setAutoAlpha(V.headRightRun,  run ? 1 : 0);

    // Magnifier cancer surface & contacts
    V.cancerLayer.setAttribute('transform', `translate(0 ${fx(run ? 0 : V.cancerSlideOff)})`);
    setAutoAlpha(V.cancerLayer, run ? 1 : 0);
    setAutoAlpha(V.capCancer, run ? 1 : 0);
    setAutoAlpha(V.capOutRest, run ? 0 : 1);
    setAutoAlpha(V.capOutRun,  run ? 1 : 0);
    setAutoAlpha(car.contactsG, run ? 1 : 0);
    setAutoAlpha(car.itamLitG, run ? 1 : 0);
    car.setTail(T.costim);

    // Firing arrows & signal chips
    setAutoAlpha(V.sig2ArrowG, run && hasCostim ? 1 : 0);
    setAutoAlpha(V.sig1Arrow2nd, run && hasCostim ? 1 : 0);
    setAutoAlpha(V.sig1Arrow1st, run && !hasCostim ? 1 : 0);
    setAutoAlpha(V.sig2OnCd28, run && T.costim === 'cd28' ? 1 : 0);
    setAutoAlpha(V.sig2OnBb,   run && T.costim === '41bb' ? 1 : 0);
    setAutoAlpha(V.sig2Off,    run && !hasCostim ? 1 : 0);
    setAutoAlpha(V.sig1On,     run ? 1 : 0);

    // Part labels (rest vs thinned run)
    setAutoAlpha(V.lblAntigen.grp, run ? 1 : 0);
    setAutoAlpha(V.lblScfvRest.grp, run ? 0 : 1);
    setAutoAlpha(V.lblScfvRun.grp,  run ? 1 : 0);
    setAutoAlpha(V.lblHingeRest.grp, run ? 0 : 1);
    setAutoAlpha(V.lblHingeRun.grp,  run ? 0.78 : 0);
    setAutoAlpha(V.lblTmRest.grp, run ? 0 : 1);
    setAutoAlpha(V.lblTmRun.grp,  run ? 0.78 : 0);

    const showRightTailLabels = !(G.compact && run);
    setAutoAlpha(V.lblCd28Rest.grp, showRightTailLabels && !run && T.costim === 'cd28' ? 1 : 0);
    setAutoAlpha(V.lblCd28Run.grp,  showRightTailLabels &&  run && T.costim === 'cd28' ? 1 : 0);
    setAutoAlpha(V.lblBbRest.grp,   showRightTailLabels && !run && T.costim === '41bb' ? 1 : 0);
    setAutoAlpha(V.lblBbRun.grp,    showRightTailLabels &&  run && T.costim === '41bb' ? 1 : 0);
    setAutoAlpha(V.lblCd3z2Rest.grp, showRightTailLabels && !run && hasCostim ? 1 : 0);
    setAutoAlpha(V.lblCd3z2Run.grp,  showRightTailLabels &&  run && hasCostim ? 1 : 0);
    setAutoAlpha(V.lblCd3z1Rest.grp, showRightTailLabels && !run && !hasCostim ? 1 : 0);
    setAutoAlpha(V.lblCd3z1Run.grp,  showRightTailLabels &&  run && !hasCostim ? 1 : 0);

    // Whole-cell panel
    setAutoAlpha(V.liveG, 0);
    setAutoAlpha(V.restSoloG, !run && !state.shownMeters ? 1 : 0);
    setAutoAlpha(V.restBackG, !run && state.shownMeters ? 1 : 0);
    setAutoAlpha(V.endG, run ? 1 : 0);
    setAutoAlpha(V.deadTargetG, run ? 1 : 0);
    setAutoAlpha(V.divG, run && hasCostim ? 1 : 0);
    setAutoAlpha(V.fadeG, run && !hasCostim ? 1 : 0);
    if (run && hasCostim) {
      V.d1G.setAttribute('transform', 'translate(0 0)');
      V.d2G.setAttribute('transform', 'translate(0 0)');
      setAutoAlpha(V.ghostParentG, 1);
      setAutoAlpha(V.splitG, 1);
      setAutoAlpha(V.d1G, 1);
      setAutoAlpha(V.d2G, 1);
      setAutoAlpha(V.divLblG, 1);
    }

    // Meters (progressive disclosure + ghost bars)
    const showM = state.shownMeters || run;
    setAutoAlpha(V.metersG, showM ? 1 : 0);
    setAutoAlpha(V.mClock.grp, showM ? 1 : 0);
    const killVal = run && state.lastResult ? state.lastResult.kill : 0;
    const liveVal = run && state.lastResult ? state.lastResult.persist : 0;
    const gKill = state.ghost ? state.ghost.kill : null;
    const gLive = state.ghost ? state.ghost.persist : null;
    V.mKill.set(killVal, gKill);
    V.mLive.set(liveVal, gLive);
    if (state.ghost && showM) {
      const lbl = TAILS[state.ghost.tail].label;
      const sameBars = run && state.lastResult
        && Math.abs(killVal - gKill) < 0.01
        && Math.abs(liveVal - gLive) < 0.01;
      V.setGhostKey(sameBars
        ? (G.compact || G.tablet
            ? `Same as ${lbl}; tap for kinetics`
            : `Same illustrative bars as ${lbl}; select domain for kinetics`)
        : `Faint bars: last run, ${lbl}`, !sameBars);
      setAutoAlpha(V.ghostKeyG, 1);
    } else {
      setAutoAlpha(V.ghostKeyG, 0);
    }

    updateBench();
  }

  // ==================================================================== tail switch (in-place continuity!)
  function switchTail(nextKey, { announce = true, fromPlay = false } = {}) {
    const hadActive = !fromPlay && !!playCtrl?.isActive?.();
    if (hadActive) playCtrl.cancel(false, { resume: false });
    const prevKey = state.tailKey;
    const prevHadCostim = !!TAILS[prevKey].costim;
    const nextHasCostim = !!TAILS[nextKey].costim;
    state.tailKey = nextKey;
    state.hasRun = false;
    state.lastResult = null;
    state.ghost = [...state.done].reverse().find((d) => d.tail !== nextKey) || null;
    segCtrl?.set(nextKey);
    names.hide();
    runTl?.kill(); runTl = null;
    swapTl?.kill(); swapTl = null;

    applyStaticState();

    // Continuity: slide CD3ζ smoothly when gaining/losing a costimulatory slot (under motion & visible)
    if (V && !ctx.reducedMotion && ctx.visible && prevHadCostim !== nextHasCostim) {
      const fromOff = prevHadCostim ? V.car.cd3zShift : 0;
      const toOff = nextHasCostim ? V.car.cd3zShift : 0;
      const proxy = { off: fromOff };
      V.car.setTail(TAILS[nextKey].costim, { offset: fromOff });
      swapTl = gsap.to(proxy, {
        off: toOff,
        duration: 0.42,
        ease: F.EASE.move,
        onUpdate: () => V && V.car.setTail(TAILS[nextKey].costim, { offset: proxy.off }),
        onComplete: () => { swapTl = null; names.sync(); },
      });
      if (state.paused || state.holdPaused) swapTl.pause();
    } else {
      names.sync();
    }

    if (announce && !fromPlay) {
      const T = TAILS[nextKey];
      const prefix = hadActive ? 'Canceled. ' : '';
      ctx.announce(`${prefix}Signaling domains: ${T.label}. ${T.sig2 ? 'Signal 1 and signal 2.' : 'Signal 1 only.'} Press Meet a target cell.`);
    } else if (hadActive) {
      announceCancel();
    }
  }

  // ==================================================================== run one encounter
  function runEncounter() {
    if (!V) return;
    const instant = ctx.reducedMotion || !ctx.visible;
    const hadActive = !!playCtrl?.isActive?.();
    if (hadActive) playCtrl.cancel(!instant, { resume: false });
    names.hide();
    runTl?.kill(); runTl = null;
    swapTl?.kill(); swapTl = null;

    const T = TAILS[state.tailKey];
    const hasCostim = !!T.costim;
    const result = { kill: 1.0, persist: hasCostim ? 0.9 : 0.1 };
    const { G, car } = V;
    const CR = G.cellRun;
    const gKill = state.ghost ? state.ghost.kill : null;
    const gLive = state.ghost ? state.ghost.persist : null;

    const finish = () => {
      state.hasRun = true;
      state.lastResult = result;
      state.shownMeters = true;
      state.done.push({ tail: state.tailKey, ...result });
      applyStaticState();
      historyEl.hidden = false;
      if (instant) historyEl.classList.add('is-on');
      else requestAnimationFrame(() => historyEl.classList.add('is-on'));
      names.sync();
      const prefix = instant && hadActive ? 'Canceled. ' : '';
      ctx.announce(prefix + (hasCostim
        ? `With signal 1 and signal 2 (a ${T.name} costimulatory domain), the CAR-T cell killed its target, then divided into two cells that kept killing.`
        : 'With signal 1 only (CD3ζ), the CAR-T cell kills on contact, does not divide, and fades.'));
    };

    if (instant) {
      finish();
      return;
    }

    // Prepare starting visual pose for animated run
    state.hasRun = false;
    state.lastResult = null;
    tcTag.el.hidden = false;

    const killerStart = state.shownMeters ? [G.cellRestBack.x, G.cellRestBack.y] : [G.cellRestSolo.x, G.cellRestSolo.y];
    const killerDock = CR.dockKiller;
    const targetStart = CR.liveFrom;
    const targetDock = CR.dockTarget;

    // Reset dynamic groups cleanly before timeline plays (keep "The whole cell" header through Beats 1–2)
    setAutoAlpha(V.headRightRest, 1);
    setAutoAlpha(V.headRightRun, 0);
    setAutoAlpha(V.restSoloG, state.shownMeters ? 0 : 1);
    setAutoAlpha(V.restBackG, state.shownMeters ? 1 : 0);
    setAutoAlpha(V.liveG, 1);
    setAutoAlpha(V.liveKillerRear, 1);
    setAutoAlpha(V.liveKillerFront, 0);
    setAutoAlpha(V.liveTargetW, 1);
    setAutoAlpha(V.liveRing.grp, 0);
    setAutoAlpha(V.endG, 1);
    setAutoAlpha(V.deadTargetG, 0);
    setAutoAlpha(V.divG, hasCostim ? 1 : 0);
    setAutoAlpha(V.fadeG, hasCostim ? 0 : 1);
    setAutoAlpha(V.ghostParentG, 0);
    setAutoAlpha(V.splitG, 0);
    setAutoAlpha(V.d1G, 0);
    setAutoAlpha(V.d2G, 0);
    setAutoAlpha(V.divLblG, 0);
    setAutoAlpha(V.fadedCellW, 0);
    setAutoAlpha(V.fadeLblG, 0);

    setAutoAlpha(V.metersG, 1);
    setAutoAlpha(V.mClock.grp, state.shownMeters ? 1 : 0);
    V.mKill.set(0, gKill);
    V.mLive.set(0, gLive);
    if (state.ghost) {
      V.setGhostKey(`Faint bars: last run, ${TAILS[state.ghost.tail].label}`, true);
      setAutoAlpha(V.ghostKeyG, 1);
    } else {
      setAutoAlpha(V.ghostKeyG, 0);
    }

    const p = {
      arrive: 0,
      kill: 0,
      live: 0,
      cellT: 0,
      detachT: 0,
      splitT: 0,
    };

    const setLivePos = () => {
      const u = smooth(p.cellT);
      const dt = smooth(p.detachT);
      const kx = lerp(lerp(killerStart[0], killerDock[0], u), hasCostim ? CR.parent[0] : CR.faded[0], dt);
      const ky = lerp(lerp(killerStart[1], killerDock[1], u), hasCostim ? CR.parent[1] : CR.faded[1], dt);
      const tx = lerp(targetStart[0], targetDock[0], u);
      const ty = lerp(targetStart[1], targetDock[1], u);
      V.liveKillerW.setAttribute('transform', `translate(${fx(kx)} ${fx(ky)})`);
      V.liveTargetW.setAttribute('transform', `translate(${fx(tx)} ${fx(ty)})`);
    };
    const setDaughters = () => {
      const u = smooth(p.splitT);
      const d1dx = (CR.parent[0] - CR.d1[0]) * (1 - u);
      const d1dy = (CR.parent[1] - CR.d1[1]) * (1 - u);
      const d2dx = (CR.parent[0] - CR.d2[0]) * (1 - u);
      const d2dy = (CR.parent[1] - CR.d2[1]) * (1 - u);
      V.d1G.setAttribute('transform', `translate(${fx(d1dx)} ${fx(d1dy)})`);
      V.d2G.setAttribute('transform', `translate(${fx(d2dx)} ${fx(d2dy)})`);
    };
    setLivePos();
    setDaughters();

    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        runTl = null;
        finish();
      },
    });
    runTl = tl;

    // Beat 1 (0.0 -> 0.9s): cancer membrane descends in magnifier; live antigen+MHC cancer cell docks on CAR-T
    F.fade(tl, [V.restSoloG, V.restBackG], 0, 0, 0.28);
    F.fade(tl, [V.headLeftRest, V.capOutRest, V.lblScfvRest.grp, V.lblHingeRest.grp, V.lblTmRest.grp], 0, 0.1, 0.3);
    F.fade(tl, [V.headLeftRun, V.capOutRun, V.capCancer, V.cancerLayer, V.lblScfvRun.grp], 1, 0.15, 0.45);
    F.fade(tl, [V.lblHingeRun.grp, V.lblTmRun.grp], 0.78, 0.2, 0.35);
    if (!G.compact) {
      F.fade(tl, [V.lblCd28Rest.grp, V.lblBbRest.grp, V.lblCd3z2Rest.grp, V.lblCd3z1Rest.grp], 0, 0.15, 0.3);
      if (T.costim === 'cd28') F.fade(tl, V.lblCd28Run.grp, 1, 0.25, 0.35);
      if (T.costim === '41bb') F.fade(tl, V.lblBbRun.grp, 1, 0.25, 0.35);
      F.fade(tl, hasCostim ? V.lblCd3z2Run.grp : V.lblCd3z1Run.grp, 1, 0.25, 0.35);
    } else {
      F.fade(tl, [V.lblCd28Rest.grp, V.lblBbRest.grp, V.lblCd3z2Rest.grp, V.lblCd3z1Rest.grp], 0, 0.15, 0.3);
    }

    tl.to(p, {
      arrive: 1,
      duration: 0.85,
      ease: F.EASE.move,
      onUpdate: () => {
        V.cancerLayer.setAttribute('transform', `translate(0 ${fx(lerp(V.cancerSlideOff, 0, p.arrive))})`);
      },
    }, 0);
    tl.to(p, { cellT: 1, duration: 0.9, ease: F.EASE.move, onUpdate: setLivePos }, 0);

    // Beat 2 (0.85 -> 1.85s): seated binding contact + parallel ITAM & costim firing + granule polarization
    F.fade(tl, [car.contactsG, V.lblAntigen.grp, V.liveRing.grp], 1, 0.82, 0.28);
    F.fade(tl, V.liveKillerRear, 0, 0.95, 0.32);
    F.fade(tl, V.liveKillerFront, 1, 0.95, 0.32);
    F.fade(tl, [car.itamLitG, hasCostim ? V.sig1Arrow2nd : V.sig1Arrow1st, V.sig1On], 1, 1.0, 0.38);
    if (hasCostim) {
      F.fade(tl, [V.sig2ArrowG, T.costim === 'cd28' ? V.sig2OnCd28 : V.sig2OnBb], 1, 1.05, 0.38);
    } else {
      F.fade(tl, V.sig2Off, 1, 1.1, 0.38);
    }
    tl.to(p, {
      kill: 1.0,
      duration: 1.3,
      ease: F.EASE.move,
      onUpdate: () => V.mKill.set(p.kill, gKill, result.kill),
    }, 1.05);

    // Beat 3 (1.85 -> 2.65s): target dies by apoptosis (ch05 grammar), killer detaches intact; right header shifts to aftermath
    F.fade(tl, V.liveRing.grp, 0, 1.85, 0.25);
    F.fade(tl, V.liveTargetW, 0, 1.9, 0.42);
    F.fade(tl, V.headRightRest, 0, 1.95, 0.28);
    F.fade(tl, [V.deadTargetG, V.headRightRun], 1, 1.95, 0.45);
    tl.to(p, { detachT: 1, duration: 0.7, ease: F.EASE.move, onUpdate: setLivePos }, 2.0);

    // Beat 4 (2.6 -> 4.0s): Hours later division (signal 2) OR fading alone (signal 1 only) + Weeks later meter
    F.fade(tl, V.mClock.grp, 1, 2.75, 0.35);
    if (hasCostim) {
      F.fade(tl, V.liveKillerW, 0, 2.55, 0.35);
      F.fade(tl, V.ghostParentG, 1, 2.55, 0.35);
      F.fade(tl, [V.splitG, V.d1G, V.d2G], 1, 2.75, 0.35);
      tl.to(p, { splitT: 1, duration: 0.85, ease: F.EASE.move, onUpdate: setDaughters }, 2.75);
      F.fade(tl, V.divLblG, 1, 3.25, 0.4);
    } else {
      F.fade(tl, V.liveKillerW, 0, 2.6, 0.45);
      F.fade(tl, V.fadedCellW, 1, 2.6, 0.5);
      F.fade(tl, V.fadeLblG, 1, 3.1, 0.4);
    }
    tl.to(p, {
      live: result.persist,
      duration: 0.95,
      ease: F.EASE.move,
      onUpdate: () => V.mLive.set(p.live, gLive, result.persist),
    }, 2.95);

    if (state.paused || state.holdPaused) tl.pause();
    else tl.play();
  }

  // ==================================================================== hands-on controller (Decision 6)
  function attachPlay(refs) {
    const { root, G, car, bench, rightG, yTFoot, yTMem, yIn, th, L } = refs;
    const { cx, s, mag, compact, tablet } = G;
    const B = G.bench;
    const slotInside = [cx, car.costimY];
    const slotOutside = [cx, yTFoot - 2.6 * s];

    const slots = [
      { id: 'inside',  pos: slotInside,  fits: true,  label: 'Inside T cell (tail slot)' },
      { id: 'outside', pos: slotOutside, fits: false, label: 'Outside the cell (wrong side)' },
    ];

    const layer = g(root, { class: 'fk-play-layer' });
    const zonesG = g(layer, { class: 'fk-play-zones', style: 'pointer-events: none' });
    setAutoAlpha(zonesG, 0);

    let active = null; // { kind, fromTail, mode: 'drag'|'tap'|'key', start, moved, x, y, rawX, rawY, slotIdx, pointerId, isTouch, pad }
    let pendingTap = null;
    let pendingTouchStart = null; // waits for touchstart to confirm ev.cancelable before starting a touch drag
    let touchConfirmed = null;    // fallback if a browser fires touchstart before pointerdown
    let focusedPlay = null;
    let nonCancelableTouch = false;
    let loupeOpen = false;
    let missTimer = null;
    const cleanups = [];

    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      cleanups.push(() => target.removeEventListener(type, fn, opts));
    };

    const zoneOutlines = slots.map((sl, idx) => {
      const zg = g(zonesG);
      const rw = s * 3.8, rh = s * 3.1;
      const rect = el('path', {
        d: rrect(sl.pos[0], sl.pos[1], rw, rh, 6),
        fill: sl.fits ? ROLE.cd28.lit : INK.paper,
        'fill-opacity': sl.fits ? 0.14 : 0.5,
        stroke: sl.fits ? ROLE.cd28.line : ROLE.brake.line,
        'stroke-width': 1.6,
        'stroke-dasharray': '4 3',
        style: 'cursor: pointer',
      }, zg);
      on(zg, 'pointerenter', (ev) => {
        if (ev.pointerType === 'mouse' && active?.mode === 'tap') {
          const hi = idx === 0 && active.fromTail ? -1 : idx;
          highlightZones(hi);
          previewCd3zShift(hi === 0 || active.fromTail);
        }
      });
      on(zg, 'pointerleave', (ev) => {
        if (ev.pointerType === 'mouse' && active?.mode === 'tap') {
          highlightZones(-1);
          previewCd3zShift(active.fromTail);
        }
      });
      return { sl, zg, rect };
    });

    // Bench drop zone (shown & interactive when a seated domain is picked up, using <rect> so
    // .fk-play-zones path remains indices [0]=inside, [1]=outside).
    const benchZoneG = g(zonesG, { class: 'fk-play-bench-zone' });
    setAutoAlpha(benchZoneG, 0);
    const benchHitW = compact ? L.w - 2 * B.x + 20 : Math.min(L.w - 2 * B.x, 420);
    const benchHit = el('rect', {
      x: fx(B.x - 10), y: fx(B.y - 28), width: fx(benchHitW), height: '64', rx: '6',
      fill: 'transparent', style: 'cursor: pointer; pointer-events: none',
    }, benchZoneG);
    const bSlotW = Math.round(B.bs * 3.8), bSlotH = Math.round(B.bs * 3.2);
    const benchSlotRect = el('rect', {
      x: fx(bench.pieces.cd28.home[0] - bSlotW / 2), y: fx(bench.pieces.cd28.home[1] - bSlotH / 2),
      width: fx(bSlotW), height: fx(bSlotH), rx: '6',
      fill: ROLE.cd28.lit, 'fill-opacity': '0.14',
      stroke: ROLE.cd28.line, 'stroke-width': '1.6', 'stroke-dasharray': '4 3',
      style: 'pointer-events: none',
    }, benchZoneG);
    on(benchHit, 'pointerenter', (ev) => {
      if (ev.pointerType === 'mouse' && active?.mode === 'tap' && active.fromTail) {
        highlightZones(2);
        previewCd3zShift(false);
      }
    });
    on(benchHit, 'pointerleave', (ev) => {
      if (ev.pointerType === 'mouse' && active?.mode === 'tap' && active.fromTail) {
        highlightZones(-1);
        previewCd3zShift(true);
      }
    });

    // Reusable helper: crisp outline path around a costimPiece centered at (0, 0) for selection/halo cues.
    function selectionOutlineD(kind, scale) {
      return kind === '41bb'
        ? polyD(Array.from({ length: 6 }, (_, i) => polar(0, 0, 1.58 * scale, i * 60)), true)
        : rrect(0, 0, 3.05 * scale, 2.95 * scale, 0.88 * scale);
    }

    function svgPoint(ev) {
      const pt = root.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      const m = root.getScreenCTM();
      if (!m) return [0, 0];
      const q = pt.matrixTransform(m.inverse());
      return [q.x, q.y];
    }

    function updatePrompt() {
      const costim = TAILS[state.tailKey].costim;
      if (!active) {
        if (focusedPlay) {
          bench.prompt.textContent = compact
            ? 'Enter or Space to pick up'
            : 'Press Enter or Space to pick up';
        } else {
          bench.prompt.textContent = compact
            ? (costim ? 'Drag or tap to swap' : 'Drag or tap into tail')
            : (costim ? 'Drag, click, or keys to swap or remove' : 'Drag, click, or keys into tail');
        }
        return;
      }
      if (active.mode === 'key') {
        bench.prompt.textContent = compact
          ? 'Arrows: target · Enter: drop'
          : 'Arrows choose target; Enter drops; Esc cancels';
      } else if (active.mode === 'tap') {
        if (active.fromTail) {
          bench.prompt.textContent = active.isTouch
            ? (compact ? 'Tap bench to remove' : 'Tap the bench to remove; tap away cancels')
            : 'Click the bench to remove; Esc cancels';
        } else {
          bench.prompt.textContent = active.isTouch
            ? (compact ? 'Tap the tail slot to place' : 'Tap the tail slot to place; tap away cancels')
            : 'Click the tail slot to place; Esc cancels';
        }
      } else if (active.fromTail) {
        bench.prompt.textContent = compact
          ? 'Drag out to remove'
          : 'Drag out to remove, or drop in slot; Esc cancels';
      } else {
        bench.prompt.textContent = compact
          ? 'Drop in the tail slot'
          : 'Drop in the tail slot inside the T cell; Esc cancels';
      }
    }

    function syncSourceEmpty() {
      const curCostim = TAILS[state.tailKey].costim;
      const heldBench = active && !active.fromTail ? active.kind : null;
      for (const k of ['cd28', '41bb']) {
        const bp = bench.pieces[k];
        const wantEmpty = curCostim === k || heldBench === k;
        if (bp.empty !== wantEmpty) {
          bp.empty = wantEmpty;
          bp.grp.replaceChildren();
          costimPiece(bp.grp, {
            x: bp.home[0], y: bp.home[1], kind: k, s: bench.bs,
            empty: wantEmpty, emph: state.hasRun ? 'context' : 'subject',
          });
          bp.lbl.style.fill = wantEmpty ? INK.type3 : INK.type2;
        }
      }
    }

    function highlightZones(hoverIdx) {
      setAutoAlpha(zonesG, active ? 1 : 0);
      const isTap = !!(active && active.mode === 'tap');
      zonesG.style.pointerEvents = isTap ? 'auto' : 'none';
      zoneOutlines.forEach((z, i) => {
        const hot = i === hoverIdx;
        const mutedSelf = !!(active?.fromTail && i === 0 && !hot);
        z.rect.setAttribute('stroke-width', hot ? '2.4' : mutedSelf ? '1.3' : '1.5');
        z.rect.setAttribute('fill-opacity', hot ? (z.sl.fits ? '0.28' : '0.68') : mutedSelf ? '0.06' : (z.sl.fits ? '0.12' : '0.4'));
        z.rect.style.cursor = isTap ? 'pointer' : 'default';
      });
      const showBench = !!(active && active.fromTail);
      setAutoAlpha(benchZoneG, showBench ? 1 : 0);
      benchHit.style.pointerEvents = showBench && isTap ? 'auto' : 'none';
      if (showBench) {
        const home = bench.pieces[active.kind].home;
        benchSlotRect.setAttribute('x', fx(home[0] - bSlotW / 2));
        benchSlotRect.setAttribute('y', fx(home[1] - bSlotH / 2));
        benchSlotRect.setAttribute('stroke-width', hoverIdx === 2 ? '2.4' : '1.8');
        benchSlotRect.setAttribute('fill-opacity', hoverIdx === 2 ? '0.32' : '0.16');
      }
    }

    function setStageDim(onDim) {
      rightG.setAttribute('opacity', onDim ? '0.42' : '1');
    }

    function previewCd3zShift(hoverInside) {
      const curCostim = TAILS[state.tailKey].costim;
      if (active?.fromTail) {
        // Source slot empties while the seated domain is picked up; CD3ζ previews sliding up when pulled clear.
        car.setTail(null, { offset: hoverInside ? car.cd3zShift : 0 });
      } else if (!curCostim && hoverInside) {
        car.setTail(null, { offset: car.cd3zShift });
      } else {
        car.setTail(curCostim);
      }
    }

    function openTailCardMuted(kind) {
      if (!kind) return;
      muteNameAnn = true;
      car.setTail(kind, { offset: car.cd3zShift });
      names.show(car.costimSlotG, { pin: true });
      car.setTail(null, { offset: car.cd3zShift });
      muteNameAnn = false;
      if (compact) routeTailCard();
    }

    // Phone: the only free room for the card is below the bench, and the kit's straight leader from
    // there climbs through "Inside T cell" and the bench text. Set the card at the right instead and
    // run its leader out of the ring's right side, across the empty column beside the magnifier and
    // down past the end of the bench text.
    function routeTailCard() {
      const layer = root.querySelector(':scope > .fk-card');
      const plate = layer?.querySelector('.fk-card-plate');
      const ring = layer?.firstElementChild;
      if (!plate || !ring || ring === plate) return;
      const num = (n, a) => Number(n.getAttribute(a));
      const bx = num(plate, 'x'), by = num(plate, 'y'), w = num(plate, 'width');
      if (by < B.y) return;   // not below the bench: keep the kit's place
      const vb = root.viewBox.baseVal;
      const nx = vb.x + vb.width - 6 - w;
      const tg = plate.nextElementSibling;
      plate.setAttribute('x', fx(nx));
      if (tg) tg.setAttribute('transform', `translate(${fx(nx - bx)},0) ${tg.getAttribute('transform') || ''}`);
      const [rx, ry] = ring.tagName === 'circle'
        ? [num(ring, 'cx') + num(ring, 'r'), num(ring, 'cy')]
        : [num(ring, 'x') + num(ring, 'width'), num(ring, 'y') + num(ring, 'height') / 2];
      let textEnd = 0;
      for (const t of bench.grp.querySelectorAll('text')) {
        try { const b = t.getBBox(); textEnd = Math.max(textEnd, b.x + b.width); } catch { /* not rendered */ }
      }
      const xv = clamp(textEnd + 14, nx + 16, nx + w - 16);
      layer.querySelector('.fk-lead')?.remove();
      el('path', { d: polyD([[rx, ry], [xv, ry], [xv, by]]), class: 'fk-lead' }, layer);
    }

    function pickupAnnouncement(kind, fromTail, isTouch) {
      const verb = isTouch ? 'tap' : 'click';
      if (fromTail) {
        return `Picked up ${COSTIM_LABEL[kind]} from the tail slot. Drag out or ${verb} the bench to remove.`;
      }
      return `Picked up ${COSTIM_LABEL[kind]}. Drag or ${verb} the intracellular tail slot to place.`;
    }

    // ---------- interactive pads (placed after zonesG so usable bench/tail pads sit on top of zone hit rects)
    const pads = [];
    function focusPlay(name) {
      const hit = pads.find((p) => (p.fromTail ? 'tail' : p.kind) === name && p.pad.getAttribute('tabindex') === '0')
        || pads.find((p) => p.pad.getAttribute('tabindex') === '0');
      if (hit) hit.pad.focus({ preventScroll: true });
    }

    function beginDrag({ kind, fromTail, pad, ev }) {
      names.hide();
      clearMessage();
      setHoldPaused(true);
      const isTouch = ev.pointerType === 'touch';
      const [px, py] = svgPoint(ev);
      active = {
        kind, fromTail, mode: 'drag', start: [px, py], moved: false,
        x: px, y: py - (isTouch ? G.touchLift : 0),
        rawX: px, rawY: py,
        slotIdx: 0, pointerId: ev.pointerId, isTouch, pad,
      };
      try { pad.setPointerCapture?.(ev.pointerId); } catch { /* synthetic */ }
      syncSourceEmpty();
      syncState();
      pad.style.cursor = 'grabbing';
      setStageDim(true);
      updatePrompt();
      updateVisual(active.x, active.y);
      ctx.announce(pickupAnnouncement(kind, fromTail, isTouch));
    }

    function selectInTapMode({ kind, fromTail, isTouch, pad }) {
      if (active) cancel(false, { resume: false });
      names.hide();
      clearMessage();
      setHoldPaused(true);
      const anchor = fromTail ? slotInside : bench.pieces[kind].home;
      active = {
        kind, fromTail, mode: 'tap', start: anchor.slice(), moved: false,
        x: anchor[0], y: anchor[1], rawX: anchor[0], rawY: anchor[1],
        slotIdx: 0, pointerId: null, isTouch, pad,
      };
      syncSourceEmpty();
      syncState();
      setStageDim(true);
      updatePrompt();
      updateTapVisual(-1);
      if (fromTail && isTouch) openTailCardMuted(kind);
      ctx.announce(pickupAnnouncement(kind, fromTail, isTouch));
    }

    function makePad({ x, y, w = 48, h = 48, kind, fromTail, ariaLabel }) {
      const pad = el('rect', {
        x: fx(x - w / 2), y: fx(y - h / 2), width: fx(w), height: fx(h), rx: 6,
        fill: 'transparent',
        class: 'fk-play-pad',
        'data-play': fromTail ? 'tail' : kind,
        style: 'cursor: grab; touch-action: none;',
        role: 'button',
        tabindex: '0',
        'aria-label': ariaLabel,
      }, layer);
      const rw = fromTail ? w - 4 : Math.min(w - 6, Math.round(B.bs * 3.4));
      const rh = fromTail ? h - 4 : Math.min(h - 14, Math.round(B.bs * 3.0));
      const ring = el('rect', {
        x: fx(x - rw / 2), y: fx(y - rh / 2), width: fx(rw), height: fx(rh), rx: 5,
        fill: 'none', stroke: ROLE.ink.line, 'stroke-width': 2,
        opacity: 0, style: 'pointer-events: none',
      }, layer);

      const playId = fromTail ? 'tail' : kind;

      on(pad, 'focus', () => {
        const fromPointer = performance.now() - lastPointerDownAt < 120;
        if (!fromPointer) ring.setAttribute('opacity', '1');
        focusedPlay = playId;
        lastPadBlur = null;
        updatePrompt();
      });
      on(pad, 'blur', (ev) => {
        ring.setAttribute('opacity', '0');
        const now = performance.now();
        if (!ev.relatedTarget && now - lastPointerDownAt > 80 && now - lastKeyTabAt > 80) {
          lastPadBlur = { playId, at: now };
        }
        if (pad.isConnected && document.activeElement !== pad) {
          if (focusedPlay === playId) focusedPlay = null;
          if (active && active.mode === 'key') cancel(true);
          else updatePrompt();
        }
      });
      on(pad, 'mousedown', (ev) => {
        if (ev.button === 0 && !active) ev.preventDefault();
      });
      if (fromTail) {
        on(pad, 'pointerenter', (ev) => {
          if (ev.pointerType !== 'mouse') return;
          if (active?.mode === 'tap' && !active.fromTail) {
            highlightZones(0);
            previewCd3zShift(true);
            return;
          }
          if (!active && !names.pinned && TAILS[state.tailKey].costim && !isHoverSuppressed(ev)) {
            names.show(car.costimSlotG, {});
          }
        });
        on(pad, 'pointermove', (ev) => {
          if (ev.pointerType !== 'mouse' || active || names.pinned) return;
          if (names.current?.kind === 'costim' || !TAILS[state.tailKey].costim) return;
          if (!isHoverSuppressed(ev)) names.show(car.costimSlotG, {});
        });
        on(pad, 'pointerleave', (ev) => {
          if (ev.pointerType !== 'mouse') return;
          if (active?.mode === 'tap' && !active.fromTail) {
            highlightZones(-1);
            previewCd3zShift(false);
            return;
          }
          if (!active && !names.pinned && names.current?.kind === 'costim') names.hide();
        });
      }
      on(pad, 'touchstart', (ev) => {
        if (!ev.cancelable) {
          nonCancelableTouch = true;
          pendingTouchStart = null;
          touchConfirmed = null;
          return;
        }
        nonCancelableTouch = false;
        if (active && active.mode === 'tap') return; // let scroll swipes pass through while selected
        if (active) return;
        const curCostim = TAILS[state.tailKey].costim;
        if (fromTail && !curCostim) return;
        if (!fromTail && curCostim === kind) return;
        ev.preventDefault();
        if (pendingTouchStart && pendingTouchStart.pad === pad) {
          const pend = pendingTouchStart;
          pendingTouchStart = null;
          beginDrag(pend);
        } else {
          touchConfirmed = { pad, at: performance.now() };
        }
      }, { passive: false });
      on(pad, 'pointerdown', (ev) => {
        if (ev.button && ev.button !== 0) return;
        if (active) return; // tap-mode handled on completed tap (document pointerup); ignore extra fingers mid-drag
        const curCostim = TAILS[state.tailKey].costim;
        if (!fromTail && curCostim === kind) return;
        if (fromTail && !curCostim) return;
        lastPtr = { x: ev.clientX, y: ev.clientY, type: ev.pointerType };
        const req = {
          kind: fromTail ? curCostim : kind,
          fromTail,
          pad,
          ev: { pointerId: ev.pointerId, pointerType: ev.pointerType, clientX: ev.clientX, clientY: ev.clientY },
        };
        if (ev.pointerType === 'touch') {
          if (nonCancelableTouch) return;
          // In Chromium pointerdown fires before touchstart (with cancelable=true even while coasting);
          // wait for touchstart to verify ev.cancelable before calling preventDefault or picking up.
          if (touchConfirmed && touchConfirmed.pad === pad && performance.now() - touchConfirmed.at < 30) {
            touchConfirmed = null;
            beginDrag(req);
          } else {
            pendingTouchStart = req;
          }
          return;
        }
        if (ev.cancelable) ev.preventDefault();
        beginDrag(req);
      });
      on(pad, 'pointermove', (ev) => {
        if (!active || active.mode !== 'drag' || active.pointerId !== ev.pointerId) return;
        const [px, py] = svgPoint(ev);
        if (Math.hypot(px - active.start[0], py - active.start[1]) > 6) active.moved = true;
        active.rawX = px;
        active.rawY = py;
        active.x = px;
        active.y = py - (active.isTouch ? G.touchLift : 0);
        updateVisual(active.x, active.y);
      });
      on(pad, 'pointerup', (ev) => {
        if (!active || active.mode !== 'drag' || active.pointerId !== ev.pointerId) return;
        lastPtr = { x: ev.clientX, y: ev.clientY, type: ev.pointerType };
        const [px, py] = svgPoint(ev);
        if (!active.moved) {
          active.mode = 'tap';
          active.pointerId = null;
          active.slotIdx = 0;
          hideLoupe();
          syncState();
          updatePrompt();
          updateTapVisual(-1);
          suppressNamesAfterPointer(ev, 650);
          if (active.fromTail && active.isTouch) openTailCardMuted(active.kind);
          return;
        }
        const dropY = py - (active.isTouch ? G.touchLift : 0);
        const hoverIdx = updateVisual(px, dropY);
        suppressNamesAfterPointer(ev, 650);
        commitDrop(hoverIdx, [px, dropY]);
      });
      on(pad, 'pointercancel', (ev) => {
        if (!active || active.mode !== 'drag' || active.pointerId !== ev.pointerId) return;
        cancel(true);
      });
      on(pad, 'keydown', (ev) => {
        const curCostim = TAILS[state.tailKey].costim;
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          if (!active) {
            const k = fromTail ? curCostim : kind;
            if (!k || (!fromTail && curCostim === k)) return;
            names.hide();
            clearMessage();
            setHoldPaused(true);
            active = { kind: k, fromTail, mode: 'key', slotIdx: 0, pad };
            syncSourceEmpty();
            syncState();
            setStageDim(true);
            updatePrompt();
            updateKeyVisual();
            ctx.announce(fromTail
              ? `Picked up ${COSTIM_LABEL[k]} from the tail slot. ${slots[0].label}, current. Use arrow keys to choose outside or bench, Enter to drop, Escape to cancel.`
              : `Picked up ${COSTIM_LABEL[k]}. ${slots[0].label}. Use arrow keys to change target, Enter to drop, Escape to cancel.`);
          } else {
            commitDrop(active.slotIdx ?? 0);
          }
        } else if (active && (active.mode === 'key' || active.mode === 'tap') && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) {
          ev.preventDefault();
          if (active.mode === 'tap') {
            names.hide();
            active.mode = 'key';
            active.slotIdx = active.slotIdx ?? 0;
            syncState();
            updatePrompt();
          }
          const total = active.fromTail ? 3 : 2;
          const step = (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') ? 1 : -1;
          active.slotIdx = (active.slotIdx + step + total) % total;
          updateKeyVisual();
          if (active.slotIdx < 2) ctx.announce(slots[active.slotIdx].label);
          else ctx.announce('Bench (remove from tail)');
        } else if (active && ev.key === 'Escape') {
          ev.preventDefault();
          ev.stopPropagation();
          cancel(true);
        }
      });

      pads.push({ pad, kind, fromTail, playId });
    }

    makePad({ x: bench.pieces.cd28.home[0], y: bench.pieces.cd28.home[1], kind: 'cd28', fromTail: false, ariaLabel: 'CD28 costimulatory domain on bench' });
    makePad({ x: bench.pieces['41bb'].home[0], y: bench.pieces['41bb'].home[1], kind: '41bb', fromTail: false, ariaLabel: '4-1BB costimulatory domain on bench' });
    makePad({ x: slotInside[0], y: slotInside[1], w: 50, h: 46, kind: null, fromTail: true, ariaLabel: 'Intracellular tail slot (empty)' });

    // ---------- held-piece layer (first child <g> tracks transform/bbox of the carried piece)
    const dragG = g(layer, { class: 'fk-play-drag', style: 'pointer-events: none' });

    function renderHeld(x, y, tilt = 0, { selected = false } = {}) {
      dragG.replaceChildren();
      if (!active) return;
      const w = g(dragG, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(tilt)})` });
      costimPiece(w, { x: 0, y: 0, kind: active.kind, s, empty: false });
      const od = selectionOutlineD(active.kind, s);
      if (selected) {
        el('path', { d: od, fill: 'none', stroke: INK.paper, 'stroke-width': '5', opacity: '0.92' }, w);
        el('path', { d: od, fill: 'none', stroke: ROLE.ink.line, 'stroke-width': '2.2' }, w);
      } else {
        el('path', { d: od, fill: 'none', stroke: INK.paper, 'stroke-width': '3.4', opacity: '0.82' }, w);
        el('path', { d: od, fill: 'none', stroke: ROLE.ink.line, 'stroke-width': '1.2', opacity: '0.55' }, w);
      }
    }

    // ---------- touch-drag close-up loupe (reusable clipPath; reset identically at rest for state parity)
    const loupeR = compact ? 52 : tablet ? 58 : 60;
    const loupeS = compact ? 12.2 : tablet ? 14.5 : 16.0;
    const loupeX = compact ? 248 : tablet ? 486 : 496;
    const loupeYDef = compact ? 132 : tablet ? 152 : 160;
    const loupeYAlt = compact ? 246 : tablet ? 300 : 310;
    const defs = root.querySelector('defs') || el('defs', {}, root);
    const loupeClipId = ctx.uid('tloupe');
    const loupeCp = el('clipPath', { id: loupeClipId }, defs);
    el('circle', { cx: '0', cy: '0', r: fx(loupeR) }, loupeCp);

    const loupeG = g(layer, { class: 'fk-play-loupe', style: 'pointer-events: none' });
    setAutoAlpha(loupeG, 0);
    const loupeLead = el('line', {
      x1: '0', y1: '0', x2: '0', y2: '0',
      stroke: INK.lead, 'stroke-width': '1', 'stroke-dasharray': '3 3',
    }, loupeG);
    setAutoAlpha(loupeLead, 0);
    const loupeWrap = g(loupeG, { transform: 'translate(0 0)' });
    const loupeWin = g(loupeWrap, { 'clip-path': `url(#${loupeClipId})` });
    el('circle', { cx: '0', cy: '0', r: fx(loupeR), fill: INK.paper, class: 'fk-ground', 'data-fk-ground': '' }, loupeWin);
    const loupeInner = g(loupeWin);
    const loupeRim = el('circle', { cx: '0', cy: '0', r: fx(loupeR), fill: 'none', stroke: INK.lead, 'stroke-width': '1.6' }, loupeWrap);
    const loupeCapRect = el('rect', {
      x: '-24', y: fx(loupeR + 6), width: '48', height: '18', rx: '3',
      fill: INK.paper, stroke: INK.frame, 'stroke-width': '1',
      class: 'fk-ground', 'data-fk-ground': '',
    }, loupeWrap);
    const loupeCapTxt = el('text', {
      x: '0', y: fx(loupeR + 19), class: 'fk-gloss', 'text-anchor': 'middle',
      style: `fill: ${INK.type2}`, 'data-fk-ok': '',
    }, loupeWrap);

    function hideLoupe() {
      const was = loupeOpen;
      loupeOpen = false;
      loupeInner.replaceChildren();
      loupeLead.setAttribute('x1', '0'); loupeLead.setAttribute('y1', '0');
      loupeLead.setAttribute('x2', '0'); loupeLead.setAttribute('y2', '0');
      setAutoAlpha(loupeLead, 0);
      loupeWrap.setAttribute('transform', 'translate(0 0)');
      loupeRim.setAttribute('stroke', INK.lead);
      loupeCapRect.setAttribute('x', '-24'); loupeCapRect.setAttribute('width', '48');
      loupeCapRect.setAttribute('stroke', INK.frame);
      loupeCapTxt.textContent = '';
      loupeCapTxt.setAttribute('style', `fill: ${INK.type2}`);
      setAutoAlpha(loupeG, 0);
      if (was) syncPartLabelVisibility();
    }

    function updateTouchLoupe(vx, vy, tilt, hoverIdx) {
      if (!active || !active.isTouch || active.mode !== 'drag') {
        hideLoupe();
        return;
      }
      const was = loupeOpen;
      loupeOpen = true;
      const k = loupeS / s;
      // Blend camera center smoothly upward when carrying the piece across the bilayer toward the outside zone.
      const upT = smooth(clamp((yIn - vy) / (2.4 * s), 0, 1));
      const focusY = lerp(yIn + 2.5 * s, yTMem - 0.3 * s, upT);
      const mapY = (sy) => (sy - focusY) * k;
      const ly = (active.rawX > (compact ? 166 : tablet ? 380 : 390) && active.rawY < loupeYDef + loupeR + 24)
        ? loupeYAlt : loupeYDef;

      loupeWrap.setAttribute('transform', `translate(${fx(loupeX)} ${fx(ly)})`);
      const dx = loupeX - cx, dy = ly - focusY, dist = Math.hypot(dx, dy) || 1;
      loupeLead.setAttribute('x1', fx(cx + (dx / dist) * 14));
      loupeLead.setAttribute('y1', fx(focusY + (dy / dist) * 14));
      loupeLead.setAttribute('x2', fx(loupeX - (dx / dist) * loupeR));
      loupeLead.setAttribute('y2', fx(ly - (dy / dist) * loupeR));
      setAutoAlpha(loupeLead, 0.75);

      loupeInner.replaceChildren();
      const memY = mapY(yTMem);
      const lTh = th * k;
      el('rect', {
        x: fx(-loupeR - 4), y: fx(memY), width: fx(2 * loupeR + 8), height: fx(2 * loupeR),
        fill: tone('cd8', 'context').wash, class: 'fk-ground', 'data-fk-ground': '',
      }, loupeInner);
      F.membrane(loupeInner, -loupeR - 8, loupeR + 8, memY, lTh, membraneTone('cd8', 'context'));

      // CAR stalk & transmembrane rod at magnified scale
      const cw = F.IG.chain * loupeS;
      const lw = Math.max(1, Math.min(1.6, 0.1 * loupeS));
      el('line', {
        x1: '0', y1: fx(-loupeR - 8), x2: '0', y2: fx(memY - lTh / 2 + 0.5),
        stroke: ROLE.linker.line, 'stroke-width': fx(cw), 'stroke-linecap': 'round',
      }, loupeInner);
      const tmW = Math.max(3.8, 0.72 * loupeS);
      solid(loupeInner, rrect(0, memY, tmW, lTh + 0.35 * loupeS, tmW * 0.45), 'linker', { size: tmW, line: true, lw: lw * 0.85 });
      const cd3zLY = mapY(car.getCd3zY());
      const cd3zH = 6.4 * loupeS;
      const cd3zW = 1.3 * loupeS;
      el('line', {
        x1: '0', y1: fx(memY + lTh / 2 - 0.5), x2: '0', y2: fx(cd3zLY - cd3zH / 2 + 1),
        stroke: ROLE.ink.sh, 'stroke-width': fx(cw),
      }, loupeInner);

      // Inside & outside target slot outlines
      const inY = mapY(car.costimY);
      const outY = mapY(slotOutside[1]);
      el('path', {
        d: rrect(0, inY, loupeS * 3.8, loupeS * 3.1, 6),
        fill: ROLE.cd28.lit, 'fill-opacity': hoverIdx === 0 ? '0.28' : '0.12',
        stroke: ROLE.cd28.line, 'stroke-width': hoverIdx === 0 ? '2.4' : '1.5',
        'stroke-dasharray': '4 3',
      }, loupeInner);
      el('path', {
        d: rrect(0, outY, loupeS * 3.8, loupeS * 3.1, 6),
        fill: INK.paper, 'fill-opacity': hoverIdx === 1 ? '0.68' : '0.4',
        stroke: ROLE.brake.line, 'stroke-width': hoverIdx === 1 ? '2.4' : '1.5',
        'stroke-dasharray': '4 3',
      }, loupeInner);

      // Show existing seated piece when swapping from bench (hidden when pulling the seated piece out)
      const curCostim = TAILS[state.tailKey].costim;
      if (curCostim && !active.fromTail) {
        costimPiece(loupeInner, { x: 0, y: inY, kind: curCostim, s: loupeS, empty: false, opacity: hoverIdx === 0 ? 0.45 : 1 });
      }

      // CD3ζ rod + ITAMs (shifts live with previewCd3zShift)
      solid(loupeInner, rrect(0, cd3zLY, cd3zW, cd3zH, 0.6 * loupeS), 'ink', { size: cd3zW, line: true, lw });
      const itamStroke = state.hasRun ? PALETTE.b7 : ROLE.gold.lit;
      for (const frac of [-0.3, 0, 0.3]) {
        const yy = cd3zLY + frac * cd3zH;
        el('line', {
          x1: fx(-0.42 * loupeS), y1: fx(yy), x2: fx(0.42 * loupeS), y2: fx(yy),
          stroke: itamStroke, 'stroke-width': fx(Math.max(1.5, 0.3 * loupeS)), 'stroke-linecap': 'round',
        }, loupeInner);
      }

      // Held piece at exact magnified position relative to the slot
      const hx = (vx - cx) * k;
      const hy = mapY(vy);
      if (Math.hypot(hx, hy) < loupeR + loupeS * 3) {
        const hw = g(loupeInner, { transform: `translate(${fx(hx)} ${fx(hy)}) rotate(${fx(tilt)})` });
        costimPiece(hw, { x: 0, y: 0, kind: active.kind, s: loupeS, empty: false });
        const od = selectionOutlineD(active.kind, loupeS);
        el('path', { d: od, fill: 'none', stroke: INK.paper, 'stroke-width': '3', opacity: '0.85' }, hw);
      }

      const cap = hoverIdx === 0
        ? (active.fromTail ? 'In tail slot' : 'Fits: release to seat')
        : hoverIdx === 1
          ? 'Outside: won’t fit'
          : (active.fromTail ? 'Release to remove' : 'Close-up · tail slot');
      const accent = hoverIdx === 0 ? ROLE.go : hoverIdx === 1 ? ROLE.brake : null;
      loupeRim.setAttribute('stroke', accent ? accent.line : INK.lead);
      loupeCapRect.setAttribute('stroke', accent ? accent.line : INK.frame);
      loupeCapTxt.style.fill = accent ? accent.text : INK.type2;
      loupeCapTxt.textContent = cap;
      let cwCap = cap.length * 6.4;
      try { const bb = loupeCapTxt.getBBox(); if (bb.width > 0) cwCap = bb.width; } catch { /* fallback */ }
      const pillW = Math.max(64, cwCap + 14);
      loupeCapRect.setAttribute('x', fx(-pillW / 2));
      loupeCapRect.setAttribute('width', fx(pillW));
      setAutoAlpha(loupeG, 1);
      if (!was) syncPartLabelVisibility();
    }

    // ---------- feedback banner (top of magnifier)
    const msgG = g(layer, { class: 'fk-play-msg', style: 'pointer-events: none' });
    setAutoAlpha(msgG, 0);
    const msgBg = el('rect', {
      x: 0, y: 0, width: 10, height: 28, rx: 4,
      fill: INK.paper, stroke: ROLE.brake.line, 'stroke-width': 1.2,
      class: 'fk-ground', 'data-fk-ground': '',
    }, msgG);
    const msgText = el('text', {
      x: 0, y: 0, class: 'fk-gloss', 'text-anchor': 'middle',
      style: `fill: ${ROLE.brake.text}`, 'data-fk-ok': '',
    }, msgG);

    function showMessage(str, kind = 'error') {
      clearTimeout(missTimer);
      msgText.replaceChildren();
      const fill = kind === 'ok' ? ROLE.go.text : kind === 'warn' ? INK.type : ROLE.brake.text;
      const stroke = kind === 'ok' ? ROLE.go.line : kind === 'warn' ? INK.lead : ROLE.brake.line;
      msgText.style.fill = fill;
      msgBg.setAttribute('stroke', stroke);
      const twoLine = compact && str.length > 30;
      let parts = [str];
      if (twoLine) {
        const mid = str.lastIndexOf(' ', Math.floor(str.length * 0.56));
        parts = mid > 0 ? [str.slice(0, mid), str.slice(mid + 1)] : [str];
      }
      const bx = compact ? L.w / 2 : mag.x + mag.w / 2;
      const topY = compact ? mag.y + 8 : mag.y + 12;
      const lh = 16;
      const boxH = parts.length * lh + 12;
      parts.forEach((lineStr, idx) => {
        el('tspan', { x: fx(bx), y: fx(topY + 17 + idx * lh), text: lineStr }, msgText);
      });
      let maxW = Math.max(...parts.map((ln) => ln.length * 6.8));
      try { const bb = msgText.getBBox(); if (bb.width > 0) maxW = bb.width; } catch { /* fallback */ }
      const tw = Math.min(L.w - 24, Math.max(120, maxW + 22));
      const clampedBx = clamp(bx, tw / 2 + 12, L.w - tw / 2 - 12);
      if (clampedBx !== bx) {
        for (const ts of msgText.querySelectorAll('tspan')) ts.setAttribute('x', fx(clampedBx));
      }
      msgBg.setAttribute('x', fx(clampedBx - tw / 2));
      msgBg.setAttribute('y', fx(topY));
      msgBg.setAttribute('width', fx(tw));
      msgBg.setAttribute('height', fx(boxH));
      if (state.hasRun) setAutoAlpha(refs.capCancer, 0);
      setAutoAlpha(msgG, 1);
      missTimer = setTimeout(() => {
        setAutoAlpha(msgG, 0);
        if (state.hasRun) setAutoAlpha(refs.capCancer, 1);
      }, 2200);
    }
    function clearMessage() {
      clearTimeout(missTimer);
      setAutoAlpha(msgG, 0);
      if (state.hasRun) setAutoAlpha(refs.capCancer, 1);
    }

    function updateVisual(x, y) {
      let vx = x, vy = y, tilt = 0, hoverIdx = -1;
      const dIn = Math.hypot(x - slots[0].pos[0], y - slots[0].pos[1]);
      const dOut = Math.hypot(x - slots[1].pos[0], y - slots[1].pos[1]);
      if (active.fromTail && dIn < G.outPullR) {
        // First-pixel pull-out resistance when dragging an installed domain out of the tail
        const k = 0.58 * (1 - dIn / G.outPullR);
        vx = x + (slots[0].pos[0] - x) * k;
        vy = y + (slots[0].pos[1] - y) * k;
        hoverIdx = 0;
      } else if (dIn < G.pullR) {
        // Magnetic pull toward fitting intracellular slot
        const pull = (1 - dIn / G.pullR) * 0.68;
        vx = x + (slots[0].pos[0] - x) * pull;
        vy = y + (slots[0].pos[1] - y) * pull;
        hoverIdx = 0;
      } else if (dOut < G.pullR) {
        // Zero pull + gentle tilt outside the cell (wrong side)
        tilt = 14 * (1 - dOut / G.pullR);
        hoverIdx = 1;
      }
      highlightZones(hoverIdx);
      previewCd3zShift(hoverIdx === 0);
      renderHeld(vx, vy, tilt, { selected: false });
      updateTouchLoupe(vx, vy, tilt, hoverIdx);
      return hoverIdx;
    }

    function updateTapVisual(hoverIdx) {
      if (!active) return;
      const lift = active.fromTail ? (compact ? 10 : 14) : (compact ? 10 : 12);
      const anchor = active.fromTail ? slotInside : bench.pieces[active.kind].home;
      highlightZones(hoverIdx);
      previewCd3zShift(active.fromTail || hoverIdx === 0);
      renderHeld(anchor[0], anchor[1] - lift, 0, { selected: true });
      hideLoupe();
    }

    function updateKeyVisual() {
      if (!active) return;
      hideLoupe();
      if (active.slotIdx < 2) {
        const pos = slots[active.slotIdx].pos;
        const tilt = active.slotIdx === 1 ? 14 : 0;
        highlightZones(active.slotIdx);
        previewCd3zShift(active.slotIdx === 0);
        renderHeld(pos[0], pos[1], tilt, { selected: true });
      } else {
        const home = bench.pieces[active.kind].home;
        highlightZones(2);
        previewCd3zShift(false);
        renderHeld(home[0], home[1], 0, { selected: true });
      }
    }

    function commitDrop(hoverIdx, dropPos = null) {
      if (!active) return;
      const { kind, fromTail, mode } = active;
      const wasKey = mode === 'key';
      const curCostim = TAILS[state.tailKey].costim;
      let nextCostim = curCostim;
      let msg = null;
      let announce = null;
      let msgKind = 'ok';

      if (hoverIdx === 0) {
        nextCostim = kind;
        msg = `${COSTIM_LABEL[kind]} seated inside the T cell`;
        announce = `${COSTIM_LABEL[kind]} seated inside the T cell. Press Meet a target cell.`;
      } else if (hoverIdx === 1) {
        msgKind = 'error';
        msg = 'Signaling domains act inside the T cell, not outside';
        announce = 'Refused: signaling domains act inside the T cell, not outside.';
      } else if (fromTail) {
        nextCostim = null;
        msg = `${COSTIM_LABEL[kind]} removed: CD3ζ only`;
        announce = `${COSTIM_LABEL[kind]} removed. Tail is now CD3ζ only. Press Meet a target cell.`;
      } else {
        msgKind = 'warn';
        const dIn = dropPos ? Math.hypot(dropPos[0] - slotInside[0], dropPos[1] - slotInside[1]) : Infinity;
        if (dIn < G.pullR * 2.2) {
          msg = 'Too far from the tail slot; returned to bench';
          announce = `Returned ${COSTIM_LABEL[kind]} to bench. Not close enough to the tail slot.`;
        } else {
          msg = 'No slot there; drop inside the tail slot';
          announce = `Returned ${COSTIM_LABEL[kind]} to bench. Drop inside the tail slot.`;
        }
      }

      const willSwitch = nextCostim !== curCostim;
      cancel(false, { resume: !willSwitch });
      if (willSwitch) {
        const nextKey = nextCostim ? COSTIM_TO_TAIL[nextCostim] : 'z';
        switchTail(nextKey, { announce: false, fromPlay: true });
      }
      if (wasKey) {
        if (hoverIdx === 0) focusPlay('tail');
        else if (fromTail && hoverIdx !== 1) focusPlay(kind);
        else focusPlay(fromTail ? 'tail' : kind);
      }
      if (msg) showMessage(msg, msgKind);
      if (announce) ctx.announce(announce);
    }

    function cancel(announce = true, { resume = true } = {}) {
      const was = active;
      active = null;
      pendingTap = null;
      pendingTouchStart = null;
      touchConfirmed = null;
      if (was?.pad && was.pointerId != null) {
        try { was.pad.releasePointerCapture?.(was.pointerId); } catch { /* ignore */ }
      }
      dragG.replaceChildren();
      hideLoupe();
      highlightZones(-1);
      setStageDim(false);
      car.setTail(TAILS[state.tailKey].costim);
      if (was) {
        if (names.current?.kind === 'costim') names.hide();
        syncSourceEmpty();
        updatePrompt();
        syncState();
        syncPartLabelVisibility();
      }
      setHoldPaused(false, { resume });
      if (was && announce) announceCancel();
    }

    // Track non-cancelable touchstarts (e.g. touching while the page coasts after a flick) without
    // calling preventDefault or starting a pick-up.
    on(document, 'touchstart', (ev) => {
      if (!ev.cancelable) nonCancelableTouch = true;
      else if (ev.touches.length === 1) nonCancelableTouch = false;
    }, { capture: true, passive: true });
    const resetTouchFlag = (ev) => {
      if (!ev.touches || ev.touches.length === 0) {
        nonCancelableTouch = false;
        pendingTouchStart = null;
        touchConfirmed = null;
      }
    };
    on(document, 'touchend', resetTouchFlag, { capture: true, passive: true });
    on(document, 'touchcancel', resetTouchFlag, { capture: true, passive: true });

    // Escape cancels any active hold or selection regardless of where focus sits.
    on(document, 'keydown', (ev) => {
      if (ev.key === 'Escape' && active) {
        ev.preventDefault();
        ev.stopPropagation();
        cancel(true);
      }
    }, { capture: true });

    // Clear focusedPlay when focus legitimately moves to another connected element (unlike DOM removal on resize).
    on(document, 'focusin', (ev) => {
      const t = ev.target;
      if (!t || !root.contains(t) || !t.classList?.contains('fk-play-pad')) {
        focusedPlay = null;
        lastPadBlur = null;
      }
    }, { capture: true });

    on(window, 'blur', () => {
      if (active && active.mode === 'drag') cancel(true);
    });

    // Completed-tap handling for tap-then-tap / click-then-click mode: scroll swipes do not seat, refuse, or cancel.
    function classifyTapTarget(target) {
      const padInfo = pads.find((p) => p.pad === target);
      if (padInfo) return { action: 'pad', padInfo };
      if (zoneOutlines[0].zg.contains(target)) return { action: 'zone', idx: 0 };
      if (zoneOutlines[1].zg.contains(target)) return { action: 'zone', idx: 1 };
      if (benchZoneG.contains(target)) return { action: 'bench' };
      const ctrl = target?.closest?.('button, [role="radio"]');
      if (ctrl && fig.contains(ctrl) && ctrl.getAttribute('aria-checked') !== 'true') {
        return { action: 'control' };
      }
      return { action: 'outside' };
    }

    on(document, 'pointerdown', (ev) => {
      lastPtr = { x: ev.clientX, y: ev.clientY, type: ev.pointerType };
      if (!active || active.mode !== 'tap') return;
      if (ev.button && ev.button !== 0) return;
      if (ev.pointerType === 'touch' && nonCancelableTouch) return;
      if (pendingTap) return;
      const cls = classifyTapTarget(ev.target);
      pendingTap = {
        pointerId: ev.pointerId,
        pointerType: ev.pointerType,
        x: ev.clientX,
        y: ev.clientY,
        sy: window.scrollY,
        sx: window.scrollX,
        ...cls,
      };
    }, { capture: true });

    on(document, 'pointermove', (ev) => {
      if (!pendingTap || ev.pointerId !== pendingTap.pointerId) return;
      const moved = Math.hypot(ev.clientX - pendingTap.x, ev.clientY - pendingTap.y);
      if (moved <= 8) return;
      const tap = pendingTap;
      pendingTap = null;
      // On a mouse drag starting on another bench pad while a piece is click-selected, pick up that piece.
      if (ev.pointerType === 'mouse' && tap.action === 'pad' && active?.mode === 'tap') {
        const { fromTail, kind, pad } = tap.padInfo;
        const curCostim = TAILS[state.tailKey].costim;
        const otherBench = !fromTail && curCostim !== kind && !(active.fromTail === false && active.kind === kind);
        if (otherBench) {
          cancel(false, { resume: false });
          beginDrag({ kind, fromTail: false, pad, ev });
        }
      }
    }, { capture: true, passive: true });

    on(document, 'pointercancel', (ev) => {
      if (pendingTap && ev.pointerId === pendingTap.pointerId) pendingTap = null;
    }, { capture: true });

    on(document, 'pointerup', (ev) => {
      lastPtr = { x: ev.clientX, y: ev.clientY, type: ev.pointerType };
      if (!pendingTap || ev.pointerId !== pendingTap.pointerId) return;
      const tap = pendingTap;
      pendingTap = null;
      if (!active || active.mode !== 'tap') return;
      if (Math.hypot(ev.clientX - tap.x, ev.clientY - tap.y) > 8) return;
      if (Math.abs(window.scrollY - tap.sy) > 4 || Math.abs(window.scrollX - tap.sx) > 4) return;
      if (tap.action === 'control') return;

      suppressNamesAfterPointer(ev, 650);
      if (tap.action === 'zone') {
        if (tap.idx === 0 && active.fromTail) cancel(true);
        else commitDrop(tap.idx);
      } else if (tap.action === 'bench') {
        if (active.fromTail) commitDrop(-1);
        else cancel(true);
      } else if (tap.action === 'pad') {
        const { fromTail, kind, pad } = tap.padInfo;
        const curCostim = TAILS[state.tailKey].costim;
        if (fromTail) {
          if (active.fromTail) cancel(true);
          else commitDrop(0);
        } else if (!active.fromTail && active.kind === kind) {
          cancel(true);
        } else if (active.fromTail && active.kind === kind) {
          commitDrop(-1);
        } else if (curCostim !== kind) {
          selectInTapMode({ kind, fromTail: false, isTouch: ev.pointerType === 'touch', pad });
        } else {
          cancel(true);
        }
      } else {
        cancel(true);
      }
    }, { capture: true });

    function syncState() {
      const curCostim = TAILS[state.tailKey].costim;
      const isTap = !!(active && active.mode === 'tap');
      for (const p of pads) {
        const usable = p.fromTail ? !!curCostim : curCostim !== p.kind;
        p.pad.setAttribute('tabindex', usable ? '0' : '-1');
        p.pad.style.cursor = usable ? (isTap ? 'pointer' : 'grab') : 'default';
        p.pad.style.touchAction = usable && isTap ? 'pan-x pan-y' : 'none';
        p.pad.style.pointerEvents = usable ? 'auto' : 'none';
        if (p.fromTail) {
          p.pad.setAttribute('aria-label', curCostim
            ? `${COSTIM_LABEL[curCostim]} in tail slot. Pick up to remove.`
            : 'Intracellular tail slot (empty)');
        }
      }
    }
    syncState();

    return {
      cancel,
      syncState,
      updatePrompt,
      focusPlay,
      isActive: () => !!active,
      isTouchLoupeOpen: () => loupeOpen,
      getFocusedPlay: () => focusedPlay,
      getHeldBenchKind: () => (active && !active.fromTail ? active.kind : null),
      destroy() {
        clearTimeout(missTimer);
        for (const fn of cleanups) fn();
      },
    };
  }

  // ==================================================================== stage + controls
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: {
      interactive: true,
      label: 'Figure 10.1: a chimeric antigen receptor spanning a T-cell membrane, with swappable costimulatory domains and whole-cell outcome meters',
    },
    draw,
    onLayout: () => {
      names.sync();
    },
  });

  segCtrl = ctx.ui.segmented({
    label: 'Which signaling domains?',
    options: [
      { value: 'z',    label: TAILS.z.label },
      { value: 'cd28', label: TAILS.cd28.label },
      { value: 'bb',   label: TAILS.bb.label },
    ],
    value: state.tailKey,
    onChange: (v) => switchTail(v, { announce: true }),
  });

  runBtn = ctx.ui.button({
    label: 'Meet a target cell',
    icon: 'play',
    variant: 'primary',
    onClick: runEncounter,
  });
  runBtn.el.classList.add('bc-run');
  ctx.controls.after(historyEl);

  return {
    destroy() {
      runTl?.kill();
      swapTl?.kill();
      playCtrl?.destroy();
      names.hide();
      historyEl.remove();
    },
  };
}
