// ch10-build-a-car · Figure 10.1 "One signal, or two" (Chapter 10, Cell Therapies), on the Focus kit.
//
// One idea: what the CAR's signaling tail does. A first-generation CAR carrying signal 1 only (CD3ζ)
// kills its target on contact, does not divide, and fades over weeks; adding a costimulatory domain
// (CD28 or 4-1BB, membrane-proximal to CD3ζ in the same chain) lets one binding event deliver both
// signals, driving killing, division into CAR-bearing daughters, and weeks-long persistence. Which domain it is
// shows in the weeks after: CD28's cells peak early and fall sooner, 4-1BB's rise later and last.
//
// Left: a window on one CAR through the T cell's membrane, its part labels on the plate beside it, and a bench below
// from which the reader can drag, tap or keyboard-move CD28 or 4-1BB into or out of the tail. On a run the cancer
// cell's surface comes down into the window and its antigen seats in the scFv; MHC class I hangs beside it, ignored.
// Right: the whole CAR-T cell waiting at rest; then, left to right, the target it killed, the cell dividing ("Hours
// later") and its two CAR-bearing daughters, or one cell fading alone; under them a slim five-segment meter of the kill,
// the same for every tail, and the number of CAR-T cells over weeks as a curve, each with the last different tail's
// in dashes.
//
// The receptor, antigen, membranes and cells are the kit's. Drawn here, with the kit's painter: the two costimulatory
// domains as pieces that stand alone (COSTIM, costimPiece); of the receptor, the scFv as one chain (its two traced
// domains, the linker between them, the pocket), the hinge that goes on from VH, the helix through the membrane and the
// phosphates on the ITAMs; the meter and the curve.
import * as F from '../focus/index.js';
import { MOLECULES } from '../focus/shapes.js';

const ID = 'ch10-build-a-car';
const {
  el, g, fx, rrect, ellipseD, polyD, solid, arrow,
  caps, text, lines, note, label, chip, clock,
  INK, ROLE, MOL, tone, mix,
  clamp, lerp, smooth, setAutoAlpha,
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
// s: px per nm. In every layout the window holds, from its top: a strip of the cancer cell, its membrane (4 nm), the
// 18 nm between the two cells, the T cell's membrane, and the tail (10.1 nm) with a little room under it.
function geom(name) {
  if (name === 'compact') {
    return {
      name,
      compact: true,
      tablet: false,
      s: 6.87,
      mag: { x: 12, y: 34, w: 152, h: 277 },
      cx: 90,
      yTFoot: 205.6,
      mhcX: 37,
      mhcS: 6.2,
      labelX: 174,
      sigSide: 1,
      chipX: 180,
      chipR: 9,
      sigTextX: 195,
      headLeft: [12, 22],
      headRight: [12, 391],
      bench: { x: 12, y: 338, bs: 8.4, p1dx: 18, p2dx: 66, txOff: 30, lblDy: 26 },
      divY: 375,
      cellRestSolo: { x: 164, y: 494, r: 53, lblY: 605, cueY: 662 },
      cellRestBack: { x: 196, y: 446, r: 31, lblY: 523 },
      cellRun: {
        target: [50, 456], targetR: 28, targetLblY: 501,
        parent: [138, 462], parentR: 25,
        d1: [282, 427], d2: [260, 494], dR: 18,
        hoursAt: [186, 413],
        faded: [206, 458], fadedR: 30,
        outAt: [146, 541], outAnchor: 'middle',
        fadeOutAt: [164, 541],
        targetFrom: [-34, 456],
      },
      meterRuleY: 552,
      meters: { x: 12, w: 304, h: 9, gap: 5, y1: 579, end: 'strong, any tail' },
      weeks: { x: 12, w: 192, titleY: 612, y0: 622, y1: 676, wordsY: 693, wide: false },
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
      mag: { x: 20, y: 46, w: 364, h: 405 },
      cx: 266,
      yTFoot: 291,
      mhcX: 84,
      mhcS: 10,
      labelX: 398,
      sigSide: -1,
      chipX: 180,
      chipR: 10.5,
      sigTextX: 162,
      headLeft: [20, 26],
      headRight: [20, 546],
      bench: { x: 20, y: 481, bs: 10, p1dx: 24, p2dx: 78, txOff: 36, lblDy: 28 },
      divY: 524,
      cellRestSolo: { x: 186, y: 652, r: 56, lblX: 312, lblY: 638, cueY: 686 },
      cellRestBack: { x: 148, y: 630, r: 38, lblY: 714 },
      cellRun: {
        target: [54, 630], targetR: 29, targetLblY: 680,
        parent: [138, 634], parentR: 27,
        d1: [246, 602], d2: [226, 680], dR: 20,
        hoursAt: [172, 577],
        faded: [194, 630], fadedR: 34,
        outAt: [150, 742], outAnchor: 'middle',
        fadeOutAt: [150, 724],
        targetFrom: [-34, 630],
      },
      meterRuleY: null,
      meters: { x: 298, w: 282, h: 11, gap: 5, y1: 594, end: 'strong, any tail' },
      weeks: { x: 298, w: 176, titleY: 638, y0: 650, y1: 724, wordsY: 742, wide: false },
      pullR: 50,
      outPullR: 40,
      touchLift: 36,
    };
  }
  return {
    name,
    compact: false,
    tablet: false,
    s: 12.5,
    mag: { x: 28, y: 46, w: 376, h: 494 },
    cx: 286,
    yTFoot: 349,
    mhcX: 98,
    mhcS: 12.5,
    labelX: 420,
    sigSide: -1,
    chipX: 194,
    chipR: 12,
    sigTextX: 174,
    headLeft: [28, 28],
    headRight: [630, 28],
    bench: { x: 28, y: 577, bs: 12.5, p1dx: 26, p2dx: 88, txOff: 42, lblDy: 35 },
    divY: null,
    cellRestSolo: { x: 877, y: 280, r: 92, lblY: 466, cueY: 550, ruleY: 516 },
    cellRestBack: { x: 877, y: 178, r: 50, lblY: 286 },
    cellRun: {
      target: [694, 180], targetR: 50, targetLblY: 254,
      parent: [842, 188], parentR: 48,
      d1: [1056, 144], d2: [996, 272], dR: 37,
      hoursAt: [950, 130],
      faded: [946, 180], fadedR: 50,
      outAt: [900, 318], outAnchor: 'end',
      fadeOutAt: [946, 286],
      targetFrom: [650, 180],
    },
    meterRuleY: 364,
    meters: { x: 630, w: 494, h: 13, gap: 6, y1: 406, end: 'strong with any tail' },
    weeks: { x: 630, w: 330, titleY: 456, y0: 470, y1: 580, wordsY: 600, wide: true },
    pullR: 54,
    outPullR: 44,
    touchLift: 36,
  };
}

// ====================================================================== local parts, in the kit's hand
const { hand, lump, paintParts, paintFor, levelFor, ropes, wavy, partOf } = F.PAINT;
const { I } = F;
/** one lobe of a folded domain, in ångströms: an uneven round with the light on its shoulder */
const lobe = (id, cx, cy, rx, ry, turn = 0) => {
  const c = Math.cos(turn * F.D2R), n = Math.sin(turn * F.D2R);
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = i * 36 * F.D2R, w = 1 + 0.05 * Math.sin(i * 2.7 + cx), u = Math.cos(a) * rx * w, v = Math.sin(a) * ry * w;
    return [cx + u * c - v * n, cy + u * n + v * c];
  });
  return hand(id, 'cd28', lump(pts, 0.5), { at: [cx, cy], depth: 5, glint: true });
};
// The two costimulatory domains about their middles, back to front: CD28's of two lobes, 4-1BB's of three, so that
// their silhouettes tell them apart in the tail, on the bench and in the hand.
const COSTIM = {
  cd28: [lobe('cd28a', 3, 6.4, 12.4, 8.2, -8), lobe('cd28b', -3, -6, 12, 8.4, -10)],
  '41bb': [lobe('bb1', 0, -7, 8.8, 8.4), lobe('bb2', 7.6, 5.2, 8.6, 8.2, 20), lobe('bb3', -7.4, 5.4, 8.8, 8.2, -15)],
};
/** the outer edge of a whole piece, its lobes as one (each lobe is reached by a ray from the middle) */
const EDGE = Object.fromEntries(Object.entries(COSTIM).map(([kind, lobes]) => {
  const polys = lobes.map((pt) => I.flat(I.parse(pt.M.outline)[0], 4));
  const reach = (ux, uy) => Math.max(...polys.flatMap((poly) => poly.map(([x0, y0], i) => {
    const [x1, y1] = poly[(i + 1) % poly.length], ex = x1 - x0, ey = y1 - y0, den = ux * ey - uy * ex;
    const v = (x0 * uy - y0 * ux) / den;
    return Math.abs(den) > 1e-9 && v >= 0 && v <= 1 ? (x0 * ey - y0 * ex) / den : 0;
  })));
  const pts = Array.from({ length: 60 }, (_, i) => { const a = i * 6 * F.D2R, ux = Math.cos(a), uy = Math.sin(a), t = reach(ux, uy); return [ux * t, uy * t]; });
  return [kind, I.toD(lump(pts, 0.5), 2)];
}));
/** a group in which a costimulatory domain is drawn about (x, y) at s px per nm */
const costimFrame = (p, { x = 0, y = 0, s, ...attrs }) => g(p, { ...attrs, transform: `translate(${fx(x)} ${fx(y)}) scale(${(s / 10).toFixed(3)})` });

/** One costimulatory domain as a piece; empty: the dashed place it has left. */
function costimPiece(p, { x = 0, y = 0, kind = 'cd28', s = 12, empty = false, emph = 'subject', opacity = null } = {}) {
  const k = s / 10, grp = costimFrame(p, { x, y, s, class: `fk-costim-piece fk-costim-${kind}`, ...(opacity != null && opacity < 1 ? { opacity } : {}) });
  if (empty) {
    el('path', { d: EDGE[kind], fill: INK.paper, stroke: ROLE.cd28.line, 'stroke-width': fx(1.3 / k), 'stroke-dasharray': `${fx(3.4 / k)} ${fx(2.8 / k)}`, 'stroke-linecap': 'round' }, grp);
  } else {
    grp.innerHTML = paintParts(COSTIM[kind], { k, level: levelFor(k), paint: paintFor(k), emph, id: `costim/${kind}`, node: p });
  }
  return grp;
}
/** The line round a piece in the hand: its own silhouette, `off` px out and `w` px wide, on paper. */
function costimHalo(p, { kind, s, off, w, color, opacity = 1 }) {
  const k = s / 10, grp = costimFrame(p, { s, opacity }), d = EDGE[kind];
  el('path', { d, fill: color, stroke: color, 'stroke-width': fx((2 * (off + w)) / k), 'stroke-linejoin': 'round' }, grp);
  el('path', { d, fill: INK.paper, stroke: INK.paper, 'stroke-width': fx((2 * off) / k), 'stroke-linejoin': 'round' }, grp);
  return grp;
}

// Both membranes are the plain ribbon at every width and in the lens, and rise a little toward the receptor: one
// gentle curve for both cells, level under the receptor, so that the 18 nm between them hold everywhere.
const MEMBRANE = 'bands';
const riseTo = (cx, amp, length) => {
  const W = (x) => (amp * (1 - Math.cos((2 * Math.PI * (x - cx)) / length))) / 2;
  W.slope = (x) => Math.atan((amp * Math.PI * Math.sin((2 * Math.PI * (x - cx)) / length)) / length) / F.D2R;
  return W;
};

// ---------- the receptor outside the cell and through the membrane, in ångströms about its foot (y down)
/** the way along a run of points as a smooth line → { d, at(y): its x at a height } */
const runOf = (pts) => {
  const ch = I.spline(pts, false, 0.5), line = I.flat(ch, 8);
  return { d: I.toD(ch, 1), at: (y) => { const i = Math.max(1, line.findIndex((q) => q[1] <= y)), a = line[i - 1], b = line[i]; return lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1)); } };
};
// One chain: VL, the linker slung in a loop from its foot to VH's, and from VH's own foot the hinge down to the membrane
const HINGE = runOf(Array.from({ length: 16 }, (_, i) => { const t = i / 15; return [13.4 * t * t * (3 - 2 * t) - 4 * Math.sin(Math.PI * 3 * t) * (1 - 0.6 * t ** 4), 3 - 62 * t]; }));
const LINKER = runOf([[-13, -58], [-13.8, -50.5], [-8.4, -45.4], [-2.6, -50], [-0.2, -61]]);
const LINKER_TONE = F.T(mix(MOL.light.base, MOL.heavy.base, 0.3), mix(MOL.light.deep, MOL.heavy.base, 0.4), MOL.light.core);
/**
 * The scFv: an antibody arm's VL and VH as traced, drawn up on both sides of the antigen's head to a smooth hollow of its
 * outline, and in the hollow the pocket: three of the binding loops, round and close, in a deep amber.
 */
const SCFV = (() => {
  const lift = -22, tip = 74.5, R = 14, head = I.flat(I.parse(F.antigenHeadD('circle', 0, 0, R, 90))[0], 8);
  // how far above the hollow's floor its wall stands at x
  const rise = (x) => {
    let y = -Infinity;
    head.forEach(([x1, y1], i) => { const [x0, y0] = head[(i + head.length - 1) % head.length]; if ((x0 > x) !== (x1 > x)) y = Math.max(y, y0 + ((x - x0) / (x1 - x0)) * (y1 - y0)); });
    const a = Math.min(R + 10, R - y), h = Math.max(0, 3 - Math.abs(a - 10.5)) / 3;
    return Math.min(a, 10.5) - h * h * 0.75;
  };
  const domain = (id, edge) => {
    const src = partOf(MOLECULES.fab, id), pts = [];
    for (const [x, y] of I.flat(I.parse(src.M.outline)[0], 10)) {
      const w = clamp((-y - 50) / (edge - 50), 0, 1), q = [x, y - w * w * (3 - 2 * w) * (tip + rise(x) - edge) + lift], last = pts[pts.length - 1];
      if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 2.4) pts.push(q);
    }
    if (Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1.6) pts.pop();
    return hand(id, src.chain, lump(pts, 0.5), { at: [src.at[0], src.at[1] + lift], glint: true });
  };
  // the pocket lines the wall and swells into the domains in three soft rounds, the middle one the deepest
  const cy = lift - tip - R, loops = [[0, 0.32, 2.4], [0.32, 0.68, 3.3], [0.68, 1, 2.4]], up = [], low = [];
  for (let i = 0; i <= 36; i++) {
    const u = i / 36, x = 15.4 * Math.sin((u - 0.5) * 2.7) / Math.sin(1.35), y = lift - tip - rise(x), l = Math.hypot(x, y - cy) || 1, [a, b, deep] = loops.find((q) => u <= q[1]) || loops[2];
    const d = 0.4 + (3 + deep * Math.pow(Math.sin(Math.PI * clamp((u - a) / (b - a), 0, 1)), 0.9)) * Math.min(1, Math.pow(Math.min(u, 1 - u) * 7, 0.6));
    if (i % 3 === 0) up.push([x, y]);
    low.unshift([x + (x / l) * d, y + ((y - cy) / l) * d]);
  }
  return [domain('VL', 66), domain('VH', 69), hand('pocket', 'cdr', lump([...up, ...low], 0.5), { at: [0, cy], depth: 1.6, tag: 'cdr' })];
})();
const POCKET_TONE = F.T(mix(MOL.cdr.base, MOL.cdr.deep, 0.6), mix(MOL.cdr.deep, MOL.cdr.core, 0.35), MOL.cdr.core, MOL.cdr.paper);
/** the helix through a membrane th thick: four turns of ribbon, right-handed, over the shadow of their far side */
const helixParts = (th) => {
  const n = 4, y0 = -1.5, y1 = th + 3, step = (y1 - y0) / n;
  const turn = (i) => {
    const yc = y0 + (i + 0.5) * step, up = [], low = [];
    for (let j = -3; j <= 3; j++) { const x = j * 1.55, y = yc - Math.sin(j * 25 * F.D2R) * step * 0.34, h = step * (0.33 - 0.018 * j * j); up.push([x, y - h]); low.unshift([x, y + h]); }
    return hand(`turn${i}`, 'linker', lump([...up, ...low], 0.5), { at: [0, yc], depth: 1.7 });
  };
  const far = hand('far', 'linker', lump([[-3.9, y0 + 3], [0, y0 + 0.5], [3.9, y0 + 3], [4.1, (y0 + y1) / 2], [3.9, y1 - 3], [0, y1 - 0.5], [-3.9, y1 - 3], [-4.1, (y0 + y1) / 2]], 0.5), { at: [0, (y0 + y1) / 2], tag: 'far' });
  return [far, ...Array.from({ length: n }, (_, i) => turn(i))];
};
const HELIX_TONE = F.T(mix(MOL.linker.base, MOL.linker.paper, 0.3), mix(MOL.linker.base, MOL.linker.deep, 0.5), MOL.linker.core, MOL.linker.paper);
const HELIX_FAR = F.T(MOL.linker.deep, mix(MOL.linker.deep, MOL.linker.core, 0.6), MOL.linker.core, MOL.linker.base);

/**
 * The kit's CAR with a tail that can be changed in place: car() without a costimulatory domain, its CD3ζ in a group
 * that slides, the two costimulatory domains waiting in the slot, and a thread that spans the slot while CD3ζ is down;
 * its scFv, hinge and helix drawn again as one chain (SCFV, LINKER, HINGE, helixParts).
 * Its places come from car() itself, drawn once more, off the stage, with a domain in the slot.
 */
function carReceptor(p, { x, yFoot, s = 12, costim = 'cd28', labels = 'auto' } = {}) {
  const k = s / 10, th = F.SYN.th * s;
  const { grp, at, parts } = F.car(p, { x, y: yFoot, s, dir: -1, costim: null, labels });
  const seated = F.car(g(null), { x, y: yFoot, s, dir: -1, costim: 'cd28', labels: false }).at;
  const costimY = seated.costim[1], cd3zShift = seated.cd3z[1] - at.cd3z[1];
  const domainNames = [...grp.children].filter((n) => !Object.values(parts).includes(n));
  const pen = { k, level: levelFor(k), paint: paintFor(k), node: p }, thA = F.SYN.th * 10;
  parts.scfv.innerHTML = ropes([{ d: LINKER.d, set: LINKER_TONE, w: 2.8, flat: true }], pen) + paintParts(SCFV, { ...pen, id: 'scfv', tones: (q) => (q.tag === 'cdr' ? POCKET_TONE : null) });
  parts.hinge.innerHTML = ropes([{ d: HINGE.d, set: MOL.linker }], pen);
  parts.tm.innerHTML = ropes([{ d: wavy([0, thA], [0, thA + 10], 1.6, 14), set: MOL.pd1, w: 4.6 }], pen) + paintParts(helixParts(thA), { ...pen, id: `tm${thA}`, sw: 1.1, tones: (q) => (q.tag === 'far' ? HELIX_FAR : HELIX_TONE) });

  const threadY = yFoot + th + 0.8 * s;
  const thread = F.chain(grp, x, threadY, x, threadY, mix(MOL.pd1.base, MOL.pd1.deep, 0.35), 0.46 * s, { cased: true });
  const hingeTmG = g(grp, { class: 'fk-car-hinge-tm' });
  hingeTmG.append(parts.hinge, parts.tm);
  const costimSlotG = g(grp, { class: 'fk-car-costim-slot' });
  const cd28G = g(costimSlotG), bbG = g(costimSlotG);
  costimPiece(cd28G, { x, y: costimY, kind: 'cd28', s });
  costimPiece(bbG, { x, y: costimY, kind: '41bb', s });
  const cd3zG = g(grp, { class: 'fk-car-cd3z' });
  cd3zG.append(parts.zeta, parts.itams);
  const scfvG = g(grp, { class: 'fk-car-scfv' });
  scfvG.append(parts.scfv, ...domainNames);

  // Signal 1 firing: a phosphate on each of an ITAM's two tyrosines, one at either edge of the tail
  const phosphates = [[1.3, -19.2], [0, 0], [-1.5, 19.2]].flatMap(([sway, u], i) => [-1, 1].map((sd) => hand(`phos${i}${sd}`, 'phos', I.ellipse(sway + sd * 9.6, u, 2.9, 2.9, 0, 8), { at: [sway + sd * 9.6, u], depth: 1, tag: 'phosphate' })));
  const itamLitG = F.put(cd3zG, paintParts(phosphates, { k, level: levelFor(k), paint: paintFor(k), id: 'itamP', node: p }), { transform: `translate(${fx(at.cd3z[0])} ${fx(at.cd3z[1])}) scale(${k.toFixed(3)})` });
  setAutoAlpha(itamLitG, 0);

  let offset = 0;
  function setTail(kind, { offset: to = null } = {}) {
    offset = to != null ? to : kind ? cd3zShift : 0;
    setAutoAlpha(cd28G, kind === 'cd28' ? 1 : 0);
    setAutoAlpha(bbG, kind === '41bb' ? 1 : 0);
    cd3zG.setAttribute('transform', `translate(0 ${fx(offset)})`);
    thread.setAttribute('y2', fx(threadY + offset));
    setAutoAlpha([thread, thread.casing], offset > 1 ? 1 : 0);
  }
  setTail(costim);

  return {
    grp, hingeTmG, scfvG, costimSlotG, cd28G, bbG, cd3zG, itamLitG,
    setTail, cd3zShift, costimY,
    offset: () => offset,
    at: {
      scfv: at.scfv,
      hinge: [x + (HINGE.at(-27) + 3.4) * k, yFoot - 2.7 * s],
      tm: [x, yFoot + th / 2],
      costim: [x, costimY],
      cd3zWithCostim: seated.cd3z,
      cd3zAlone: at.cd3z,
    },
  };
}

/**
 * Five-segment horizontal illustrative meter with fractional faceted fill and crisp dashed ghost bars.
 * title, end: the words at the two ends of the row over it. Returns { grp, set(value, ghost), bottom } so GSAP can animate value smoothly without DOM churn.
 */
function segmentMeter(p, { x, y, w, h = 20, count = 5, gap = 6, role = 'ink', title = null, end = null } = {}) {
  const grp = g(p, { class: 'fk-seg-meter' });
  if (title) caps(grp, x, y - 9, title, { fill: INK.type2 });
  const sw = (w - gap * (count - 1)) / count;
  // The last-run mark is one faint dashed bar wherever it shows (over the empty track, inset over a
  // dark bar it lies within): ghostStyle(). It is named at the row's right end, in place of `end`.
  const ins = Math.max(2.5, h * 0.14);
  const last = text(grp, x + w, y - 9, 'last run', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
  const word = end && text(grp, x + w, y - 9, end, 'fk-gloss', { anchor: 'end', fill: INK.type2 });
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
    setAutoAlpha(last, ghost != null && !same ? 1 : 0);
    if (word) setAutoAlpha(word, ghost != null && !same ? 0 : 1);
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

// How many CAR-T cells there are in the weeks after contact, 0..1 over t 0..1. Illustrative: only the order of events is
// meant. Every tail starts from the same cells.
const START = 0.17;
const burst = (t, peak, p) => Math.pow(t / peak, p) * Math.exp(p * (1 - t / peak));   // rises to 1 at `peak`, then falls
const WEEKS = {
  z:    { name: 'CD3ζ only', last: 'CD3ζ, last run',  wide: 'never divides',               short: 'never divides', n: (t) => START * Math.exp(-2.7 * t) },
  cd28: { name: 'CD28',      last: 'CD28, last run',  wide: 'peaks early, falls sooner',   short: 'falls sooner',  n: (t) => START + 0.03 * t + 0.75 * burst(t, 0.25, 2.1) },
  bb:   { name: '4-1BB',     last: '4-1BB, last run', wide: 'rises later, lasts longer',   short: 'lasts longer',  n: (t) => START + 0.6 * burst(t, 0.6, 1.7) },
};
/**
 * The number of CAR-T cells over weeks: this run's curve over its pale mass, drawn as far as t, and the last different
 * tail's in dashes; each is named at its end. → { set(t, tail, ghostTail) }
 */
function weeksCurve(p, { x, w, titleY, y0, y1, wordsY, wide }, clipId) {
  const grp = g(p, { class: 'fk-weeks' }), N = 60, h = y1 - y0, X = (t) => x + w * t, Y = (n) => y1 - h * n;
  caps(grp, x, titleY, 'Number of CAR-T cells over weeks', { fill: INK.type2 });
  const D = Object.fromEntries(Object.entries(WEEKS).map(([key, q]) => [key, I.toD(I.spline(Array.from({ length: N + 1 }, (_, i) => [X(i / N), Y(q.n(i / N))]), false, 0.5), 1)]));
  const clip = el('rect', { x: fx(x - 4), y: fx(y0 - 6), width: 0, height: fx(h + 12) }, el('clipPath', { id: clipId }, el('defs', {}, grp)));
  const run = g(grp, { 'clip-path': `url(#${clipId})` });
  const mass = el('path', { fill: tone('cd8').wash }, run);
  const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const ghost = el('path', { ...line, stroke: ROLE.tint.line, 'stroke-width': 1.5, 'stroke-dasharray': '4.5 4' }, grp);
  const course = el('path', { ...line, stroke: ROLE.ink.lit, 'stroke-width': 2.6 }, run);
  el('path', { d: `M${fx(x)},${fx(y1)}H${fx(x + w)}`, stroke: INK.lead, 'stroke-width': 1, fill: 'none' }, grp);
  const end = el('circle', { r: 3.6, fill: ROLE.ink.lit, stroke: INK.plate, 'stroke-width': 1.2 }, grp);
  text(grp, x, wordsY, 'Contact', 'fk-gloss', { fill: INK.type2 });
  const later = clock(grp, { x: x + w - 109, y: wordsY, value: 'Weeks later' });
  later.text.setAttribute('class', 'fk-gloss');
  later.text.style.fill = INK.type2;
  // the names, in the column right of the curves
  const nx = x + w + 12, lh = wide ? 17 : 15, nameG = g(grp), lastG = g(grp);
  const name = text(nameG, nx, 0, '', 'fk-name', { fill: ROLE.ink.text }), gloss = text(nameG, nx, lh, '', 'fk-gloss', { fill: INK.type2 });
  const last = text(lastG, nx, 0, '', 'fk-gloss', { fill: INK.type2 });

  function set(t = 0, tail = null, ghostTail = null) {
    const on = !!tail && t > 0.002;
    if (on) { course.setAttribute('d', D[tail]); mass.setAttribute('d', `${D[tail]}V${fx(y1)}H${fx(x)}Z`); }
    clip.setAttribute('width', fx(4 + w * t + (t >= 1 ? 4 : 0)));
    if (on) { end.setAttribute('cx', fx(X(t))); end.setAttribute('cy', fx(Y(WEEKS[tail].n(t)))); }
    setAutoAlpha([run, end], on ? 1 : 0);
    if (ghostTail) ghost.setAttribute('d', D[ghostTail]);
    setAutoAlpha([ghost, lastG], ghostTail ? 1 : 0);
    setAutoAlpha(nameG, on && t >= 0.999 ? 1 : 0);
    // each name level with its curve's end; where the two would meet, both give way, the lower no further than the axis's words
    const at = (key, rows) => ({ y: Y(WEEKS[key].n(1)) + 5, rows }), a = tail && at(tail, 2), b = ghostTail && at(ghostTail, 1), [up, low] = a && b ? (a.y <= b.y ? [a, b] : [b, a]) : [null, a || b];
    if (low) {
      const need = up ? up.rows * lh + 6 : 0;
      if (up) low.y += Math.max(0, up.y + need - low.y) / 2;
      low.y = Math.min(low.y, wordsY - (low.rows - 1) * lh);
      if (up) up.y = Math.min(up.y, low.y - need);
    }
    if (a) { name.textContent = WEEKS[tail].name; gloss.textContent = wide ? WEEKS[tail].wide : WEEKS[tail].short; nameG.setAttribute('transform', `translate(0 ${fx(a.y)})`); }
    if (b) { last.textContent = WEEKS[ghostTail].last; lastG.setAttribute('transform', `translate(0 ${fx(b.y)})`); }
  }
  set();
  return { grp, set, later };
}

const BLAST = 1.2;   // an activated cell's drawn radius, in shares of its r
/** Arrows from the two halves of the dividing cell to the daughters they became, each bowed a little outward. */
function splitArcs(p, { halves, pin, daughters, dR }) {
  halves.forEach((h, i) => {
    const [dx, dy] = daughters[i], L = Math.hypot(dx - h.x, dy - h.y) || 1, ux = (dx - h.x) / L, uy = (dy - h.y) / L;
    const sx = h.x + ux * (h.r + pin + 5), sy = h.y + uy * (h.r + pin + 5);
    const reach = dR * BLAST + 0.42 * dR + 5, tx = dx - ux * reach, ty = dy - uy * reach;
    const bow = (i ? 1 : -1) * Math.min(10, Math.hypot(tx - sx, ty - sy) * 0.14);
    const qx = (sx + tx) / 2 - uy * bow, qy = (sy + ty) / 2 + ux * bow, a = Math.atan2(ty - qy, tx - qx) / F.D2R;
    el('path', {
      d: `M${fx(sx)},${fx(sy)} Q${fx(qx)},${fx(qy)} ${fx(tx)},${fx(ty)}${polyD([F.polar(tx, ty, 6.5, a + 150), [tx, ty], F.polar(tx, ty, 6.5, a - 150)])}`,
      fill: 'none', stroke: INK.lead, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }, p);
  });
}

/**
 * A CAR-T cell of this figure: the kit's. The nucleolus is left out of a nucleus too small to be more than a disc round
 * a dot, and the centrosome of the large one, two specks beside the nucleus.
 */
function carCell(p, o) {
  const cell = F.carT(p, { ...o, nucleus: { nucleolus: o.r >= 80 } });
  for (const n of cell.body.grp.querySelectorAll('.fk-b-tex[fill="none"]:not([stroke-linecap])')) n.remove();
  return cell;
}
// where the CARs stand on each of them (degrees), never at even steps; the daughters' leave room where their arrows arrive
const CARS = {
  waiting: [4, 41, 96, 131, 184, 229, 262, 321],
  killer: [6, 42, 97, 136, 180, 231, 266, 317],
  first: [-9, 34, 74, 116, 148, 214, 252, 311],
  second: [-52, -8, 38, 81, 123, 165, 243, 276],
  faded: [12, 57, 91, 146, 188, 226, 283, 327],
};

/** The target, alive: five surface antigens, one of them straight toward the CAR-T cell, and MHC class I between them. */
function liveCancerCell(p, { x, y, r, dockAng, seed = 14, level = null } = {}) {
  const around = [0, 66, 141, 212, 291].map((a) => dockAng + a), between = [31, 104, 178, 253, 322].map((a) => dockAng + a);
  const ag = { pin: 'antigen', len: Math.max(4, r * 0.19), r: Math.max(2.8, r * 0.12) };
  return F.cancerCell(p, { x, y, r, seed, level, pins: [...around.map((deg) => ({ deg, ...ag })), ...between.map((deg) => ({ deg, pin: 'mhc' }))] });
}

// ====================================================================== namer() glosses (rule 22)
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
      `Supplies signal 1 via 3 ITAMs (activating sites, the orange bands) that are phosphorylated cooperatively when bound CARs cluster, triggering killing. ${T.sig2 ? 'Paired here with signal 2 for division and survival.' : 'Alone here: kills on contact, but fails to sustain division or survival.'}`,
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
    lastResult: null,      // { kill }
    ghost: null,           // { tail, kill }
    done: [],              // [{ tail, kill }]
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

  // What the receptor's parts are called stands aside while a card is open; on the phone, where the card takes the
  // column beside the window, so do the signals written there.
  const RECEPTOR = new Set(['scfv', 'antigen', 'costim', 'cd3z', 'hingeTm', 'mhc']);
  function syncPartLabelVisibility() {
    if (!V?.partG) return;
    const put = (node, hide) => {
      if (hide) { node.setAttribute('opacity', '0'); node.setAttribute('visibility', 'hidden'); }
      else { node.removeAttribute('opacity'); node.removeAttribute('visibility'); }
    };
    put(V.partG, !!names.current || !!playCtrl?.isTouchLoupeOpen?.());
    put(V.sigG, V.G.compact && RECEPTOR.has(names.current?.kind));
  }

  const names = F.namer(nameCtx, {
    chars: 28,
    order: () => ['scfv', 'antigen', 'costim', 'cd3z', 'cart', 'target', 'hingeTm', 'mhc'],
    keepOut: (rec) => {
      if (!V?.keepOutEls) return [];
      // on the phone the hinge's card, wider than the column beside the window, goes below the bench as a held piece's does
      const activePlay = !!playCtrl?.isActive?.() || (V.G.compact && rec?.kind === 'hingeTm');
      const { G, L, yIn, yTFoot } = V;
      const { mag, cx, s, bench: B } = G;
      const list = activePlay
        ? V.keepOutEls.filter((n) => n && n !== V.divLblG && n !== V.fadeLblG)
        : [...V.keepOutEls, [cx - 1.4 * s, mag.y, 2.8 * s, mag.h], [cx - 2.6 * s, yTFoot - 10 * s, 5.2 * s, 5 * s],   // no card lies across the receptor
          [B.x, B.y - 18, G.compact ? L.w - 2 * B.x : 380, 46]];   // nor on the bench's words
      if (activePlay) {
        if (G.compact) {
          // Single merged keep-out box across window, bench, and section header so namer() places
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
      if (rec?.kind === 'hingeTm' && V.G.compact) routeCard();
      if (rec?.kind === 'mhc') {
        // MHC class I hangs left of the receptor. Where its card has to stand on the right (always, on the phone), the
        // ring alone ties the two: a line between them would cross the antigen.
        if (V.G.compact) moveCard(V.G.cx + 2.6 * V.G.s + 6, 57);
        const card = V.root.querySelector(':scope > .fk-card');
        if (Number(card?.querySelector('.fk-card-plate')?.getAttribute('x')) > V.G.cx) card.querySelector('.fk-lead')?.remove();
      }
    },
  });

  /** Set the open card down at (nx, ny); its ring stays. → what a new leader needs, or null without a card */
  function moveCard(nx, ny = null) {
    const layer = V?.root?.querySelector(':scope > .fk-card'), plate = layer?.querySelector('.fk-card-plate'), ring = layer?.firstElementChild;
    if (!plate || !ring || ring === plate) return null;
    const num = (n, a) => Number(n.getAttribute(a)), bx = num(plate, 'x'), by = num(plate, 'y');
    const words = plate.nextElementSibling, y = ny ?? by;
    plate.setAttribute('x', fx(nx)); plate.setAttribute('y', fx(y));
    words?.setAttribute('transform', `translate(${fx(nx - bx)},${fx(y - by)}) ${words.getAttribute('transform') || ''}`);
    return { layer, ring, num, y, w: num(plate, 'width') };
  }
  /**
   * Phone: a card below the bench. The kit's straight leader from there would climb through "Inside T cell" and the
   * bench text: set the card at the right, and run its leader out of the ring's right side, across the empty column
   * beside the window and down past the end of the bench text.
   */
  function routeCard() {
    const { root, bench, G } = V, plate = root.querySelector(':scope > .fk-card > .fk-card-plate');
    if (!plate || Number(plate.getAttribute('y')) < G.bench.y) return;   // not below the bench: keep the kit's place
    const vb = root.viewBox.baseVal, nx = vb.x + vb.width - 6 - Number(plate.getAttribute('width')), card = moveCard(nx);
    if (!card) return;
    const { layer, ring, num, y, w } = card;
    const [rx, ry] = ring.tagName === 'circle'
      ? [num(ring, 'cx') + num(ring, 'r'), num(ring, 'cy')]
      : [num(ring, 'x') + num(ring, 'width'), num(ring, 'y') + num(ring, 'height') / 2];
    let textEnd = 0;
    for (const t of bench.grp.querySelectorAll('text')) {
      try { const b = t.getBBox(); textEnd = Math.max(textEnd, b.x + b.width); } catch { /* not rendered */ }
    }
    const xv = clamp(textEnd + 14, nx + 16, nx + w - 16);
    layer.querySelector('.fk-lead')?.remove();
    el('path', { d: polyD([[rx, ry], [xv, ry], [xv, y]]), class: 'fk-lead' }, layer);
  }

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
    const { s, mag, cx, yTFoot, compact } = G;   // yTFoot: the T cell membrane's outer face
    const th = F.SYN.th * s;
    const yTMem = yTFoot + th / 2;
    const yIn = yTFoot + th;
    const yCanFoot = yTFoot - F.SYN.gap * s;      // the cancer cell's
    const cancerSlideOff = -(yCanFoot - mag.y + 9.5 * s);

    const refs = { G, L, root, yTMem, yTFoot, yIn, th, yCanFoot, cancerSlideOff, keepOutEls: [] };

    // ---------- top headers (swapped between rest and run)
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

    // ---------- the window on one receptor
    const mg = F.magnifier(root, { x: mag.x, y: mag.y, w: mag.w, h: mag.h });
    const I = mg.inner;
    refs.mg = mg;
    const band = { s, x0: mag.x, x1: mag.x + mag.w, over: 8, emph: 'context', level: MEMBRANE, wave: riseTo(cx, 0.5 * s, 34 * s) };
    F.cellBand(I, { ...band, entity: 'cd8', y: yTFoot, dir: -1, far: mag.y + mag.h });

    // The cancer cell's surface, which comes down into the window on a run
    const cancerLayer = g(I, { class: 'fk-cancer-surface' });
    const cBand = F.cellBand(cancerLayer, { ...band, entity: 'cancer', y: yCanFoot, dir: 1, far: mag.y - 14 * s });

    // MHC class I on it, unengaged
    const mhcW = g(cancerLayer, { 'data-hit': 'mhc' });
    const mhc = F.mhc1(mhcW, { ...cBand.foot(G.mhcX), s: G.mhcS, peptide: 'self', emph: 0.2, labels: false });
    const mhcLbl = lines(cancerLayer, G.mhcX, mhc.at.top[1] + (compact ? 21 : 27), compact ? ['Class I', 'ignored'] : ['MHC class I', 'ignored'], 'fk-gloss', {
      anchor: 'middle', fill: INK.type3, lh: compact ? 13.5 : 15,
    });
    refs.mhcW = mhcW; refs.mhcLbl = mhcLbl;

    const agW = g(cancerLayer, { 'data-hit': 'antigen' });
    const ag = F.antigen(agW, { ...cBand.foot(cx), s, labels: false });
    refs.cancerLayer = cancerLayer;
    refs.agW = agW;
    refs.ag = ag;

    // The CAR
    const car = carReceptor(I, { x: cx, yFoot: yTFoot, s, costim: TAILS[state.tailKey].costim });
    car.scfvG.setAttribute('data-hit', 'scfv');
    car.hingeTmG.setAttribute('data-hit', 'hinge-tm');
    car.cd3zG.setAttribute('data-hit', 'cd3z');
    refs.car = car;

    // What each region is, in capitals along the window's left side
    const capX = mag.x + (compact ? 6 : 14), foot = mag.y + mag.h;
    refs.capCancer = caps(root, capX, mag.y + (compact ? 14.5 : 18.5), 'Cancer cell', { fill: tone('cancer').text });
    refs.capOutRest = caps(root, capX, mag.y + (compact ? 14.5 : 18.5), compact ? 'Outside' : 'Outside the cell', { fill: INK.type3 });
    refs.capOutRun  = caps(root, capX, yTFoot - (compact ? 7 : 13), 'Outside', { fill: INK.type3 });
    if (compact) {
      caps(root, capX, foot - 24, 'Inside', { fill: INK.type3 });
      caps(root, capX, foot - 9, 'T cell', { fill: INK.type3 });
    } else caps(root, capX, foot - 13, 'Inside the T cell', { fill: INK.type3 });

    // ---------- firing arrows & signal chips (membrane-proximal Signal 2 ALWAYS above C-terminal Signal 1)
    const sigG = g(root, { class: 'fk-signals' });
    refs.sigG = sigG;
    const s2y = car.costimY + (compact ? 4 : 0.5 * s);
    const s1y = car.at.cd3zWithCostim[1] + (compact ? 9 : 0);
    refs.s2y = s2y; refs.s1y = s1y;

    // Viridian arrow from costimulatory domain -> Signal 2 chip
    const sig2ArrowG = g(sigG);
    const cStartX = cx + G.sigSide * (1.95 * s);
    const cEndX = G.chipX - G.sigSide * (G.chipR + 5);
    arrow(sig2ArrowG, [[cStartX, car.costimY + 0.5 * s], [cEndX, s2y]], { color: ROLE.go.line, w: 1.7, head: 6, solidHead: true });
    refs.sig2ArrowG = sig2ArrowG;

    // Viridian ITAM bracket + arrow from CD3ζ -> Signal 1 chip (one for 2nd-gen Y, one for 1st-gen Y)
    function makeCd3zArrow(zy, is1stGen) {
      const ag2 = g(sigG);
      const bx = cx + G.sigSide * (1.75 * s);
      const bIn = cx + G.sigSide * (1.45 * s);
      const span = 2.1 * s;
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

    if (!compact) refs.keepOutEls.push(refs.sig2OnCd28, refs.sig2OnBb, refs.sig2Off, refs.sig1On);

    // ---------- part labels column on the plate, right of the window (Transmembrane dead level with the bilayer)
    const lx = G.labelX;
    const partG = g(root, { class: 'fk-part-labels' });
    refs.partG = partG;

    // Each leader ends on the rim of the part it names.
    const onAntigen = [cx + 1.5 * s, ag.at.head[1]];
    const onScfv = [cx + 2.35 * s, car.at.scfv[1]];
    const onHinge = car.at.hinge;
    const onTm = [cx + 0.47 * s, yTMem];
    const onCostim = (out) => [cx + out * s, car.costimY + 0.5 * s], onCd28 = onCostim(1.52), onBb = onCostim(1.62);
    const onZeta = ([zx, zy]) => [zx + 0.52 * s, zy + 0.95 * s];

    // Surface antigen (run only)
    refs.lblAntigen = label(partG, {
      x: lx, y: onAntigen[1] + 5,
      name: 'Surface antigen',
      gloss: compact ? [] : ['direct, no MHC'],
      fill: ROLE.antigen.text,
      to: onAntigen,
    });

    // At rest the parts carry their glosses; on a run they thin out, and the hinge and the membrane span go quiet
    const scfvY = onScfv[1] + (compact ? 0 : 5);
    refs.lblScfvRest = label(partG, {
      x: lx, y: scfvY,
      name: 'scFv',
      gloss: compact ? ['binding domain'] : ['antibody binding domain'],
      fill: ROLE.drug.text,
      to: onScfv,
    });
    refs.lblScfvRun = label(partG, { x: lx, y: scfvY, name: 'scFv', fill: ROLE.drug.text, to: onScfv });

    const quietPart = (name, y, to) => {
      const rest = label(partG, { x: lx, y, name, fill: INK.type2, to });
      const run = label(partG, { x: lx, y, name, nameCls: 'fk-gloss', fill: INK.type3, to });
      return [rest, run];
    };
    [refs.lblHingeRest, refs.lblHingeRun] = quietPart('Hinge', onHinge[1] + 5, onHinge);
    [refs.lblTmRest, refs.lblTmRun] = quietPart(compact ? 'Transmembrane' : 'Transmembrane domain', yTMem + 5, onTm);

    // The tail's parts. On the phone a run writes them together with their signals instead.
    car.costimSlotG.setAttribute('data-hit', 'costim');
    refs.lblCostimWrap = g(partG);
    refs.lblZetaWrap = g(partG);
    const cLblY = onCd28[1] + (compact ? 2 : 5);
    const tailPart = (parent, name, gloss, fill, y, to) => [label(parent, { x: lx, y, name, gloss: [gloss], fill, to }), label(parent, { x: lx, y, name, fill, to })];
    [refs.lblCd28Rest, refs.lblCd28Run] = tailPart(refs.lblCostimWrap, 'CD28', 'costimulatory', ROLE.go.text, cLblY, onCd28);
    [refs.lblBbRest, refs.lblBbRun] = tailPart(refs.lblCostimWrap, '4-1BB', 'costimulatory', ROLE.go.text, cLblY, onBb);
    const z2 = onZeta(car.at.cd3zWithCostim), z1 = onZeta(car.at.cd3zAlone);
    [refs.lblCd3z2Rest, refs.lblCd3z2Run] = tailPart(refs.lblZetaWrap, 'CD3ζ', 'activating', ROLE.ink.text, z2[1] + (compact ? 4 : 5), z2);
    [refs.lblCd3z1Rest, refs.lblCd3z1Run] = tailPart(refs.lblZetaWrap, 'CD3ζ', 'activating', ROLE.ink.text, z1[1] + 5, z1);

    // ---------- hands-on domain bench below the window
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

    // 1. Rest waiting cell — solo (large, before the first run)
    const RS = G.cellRestSolo;
    const restSoloG = g(rightG, { class: 'fk-rest-solo' });
    const soloCellW = g(restSoloG, { 'data-hit': 'cart' });
    carCell(soloCellW, { x: RS.x, y: RS.y, r: RS.r, state: 'activated', polarity: -28, granules: 'rear', car: CARS.waiting });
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

    // What only a run brings on (the cells of 2, 3 and 4) is drawn when it is first wanted: the groups stand ready,
    // and applyStaticState() and runEncounter() call for their contents.
    const once = (paint) => { let done = false; return () => { if (!done) { done = true; paint(); } }; };

    // 2. Rest waiting cell — after a run (back-* states: meters stay visible with ghosts below)
    const RB = G.cellRestBack;
    const restBackG = g(rightG, { class: 'fk-rest-back' });
    const backCellW = g(restBackG, { 'data-hit': 'cart' });
    refs.paintBack = once(() => carCell(backCellW, { x: RB.x, y: RB.y, r: RB.r, state: 'activated', polarity: -28, granules: 'rear', level: 'M', car: CARS.waiting }));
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
    refs.liveG = liveG;
    refs.liveTargetW = g(liveG);
    refs.liveKillerW = g(liveG);
    refs.liveKillerRear = g(refs.liveKillerW);
    refs.liveKillerFront = g(refs.liveKillerW);
    setAutoAlpha(liveG, 0);
    refs.paintLive = once(() => {
      // The two cells meet pin on pin: the CAR on the killer's left side closes on the antigen on the target's right
      const target = liveCancerCell(refs.liveTargetW, { x: 0, y: 0, r: CR.targetR, dockAng: 0, level: 'M' });
      const killer = { x: 0, y: 0, r: CR.dR, state: 'activated', polarity: 180, level: 'M', car: CARS.killer };
      // (granules behind the nucleus while it approaches, massed at the contact once it has bound)
      const killerCell = carCell(refs.liveKillerRear, { ...killer, granules: 'rear' });
      carCell(refs.liveKillerFront, { ...killer, granules: true });
      const agTip = target.pinList[0].tip, carTip = killerCell.at.pins[4], bite = 0.13 * Math.max(6, 0.44 * CR.dR);
      const meet = [CR.target[0] + agTip[0] - bite, CR.target[1] + agTip[1]];
      refs.dockKiller = [meet[0] - carTip[0], meet[1] - carTip[1]];
      refs.liveRing = F.recognition(liveG, { x: meet[0], y: meet[1], r: compact ? 10 : 14, line: 'cd8', lw: 1.6, chipR: compact ? 6.5 : 8, ang: -90 });
      // the cell that divides, in full colour while it does (its pale trace is what the still keeps)
      refs.liveDivide = F.dividingCell(liveG, { ...refs.parent, progress: 0 });
    });

    // 4. Post-run aftermath layer (shown at end of run and in reduced-motion stills), left to right in time
    const endG = g(rightG, { class: 'fk-end-cells' });
    const deadTargetG = g(endG);
    const deadCellW = g(deadTargetG, { 'data-hit': 'target' });
    text(deadTargetG, CR.target[0], CR.targetLblY, 'Target killed', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    refs.endG = endG;
    refs.deadTargetG = deadTargetG;
    refs.deadCellW = deadCellW;

    // 4a. Signal 2 outcome: the cell as it divided, a step paler, and the two daughters its halves became
    const divG = g(endG, { class: 'fk-outcome-divide' });
    const axis = Math.atan2(CR.d2[1] - CR.d1[1], CR.d2[0] - CR.d1[0]) / F.D2R;
    refs.parent = { x: CR.parent[0], y: CR.parent[1], r: CR.parentR, entity: 'cd8', ang: axis, level: 'M', pins: { pin: 'car', at: [-68, -6, 55] } };
    const ghostParentG = g(divG, { class: 'fk-ghost-parent' });
    const splitG = g(divG, { class: 'fk-split-arcs' });
    const hoursLbl = text(splitG, CR.hoursAt[0], CR.hoursAt[1], 'Hours later', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    const d1G = g(divG, { 'data-hit': 'cart' });
    const d2G = g(divG, { 'data-hit': 'cart' });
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

    // 4b. Signal 1 only outcome: one CAR-T cell, pale, alone
    const fadeG = g(endG, { class: 'fk-outcome-fade' });
    const fadedCellW = g(fadeG, { 'data-hit': 'cart' });
    const fadeLblG = g(fadeG);
    text(fadeLblG, CR.fadeOutAt[0], CR.fadeOutAt[1], 'Kills, does not divide, fades', 'fk-name', { anchor: 'middle', fill: INK.type2 });
    refs.fadeG = fadeG;
    refs.fadedCellW = fadedCellW;
    refs.fadeLblG = fadeLblG;
    refs.keepOutEls.push(fadeLblG);

    refs.paintEnd = once(() => {
      F.cancerCell(deadCellW, { x: CR.target[0], y: CR.target[1], r: CR.targetR, seed: 14, state: 'apoptotic', emph: 'context', level: 'M' });
      // paler than its daughters, an earlier moment, and well short of the fading cell's pallor; its granules stay green
      const parted = F.dividingCell(ghostParentG, { ...refs.parent, progress: 0.72, emph: 0.62 });
      for (const half of parted.halves) half.firstElementChild.setAttribute('fill', F.GRANULE.base);
      refs.halves = parted.at.halves.map((h) => ({ x: h.x, y: h.y, r: h.r }));
      splitArcs(splitG, { halves: refs.halves, pin: 0.4 * CR.parentR, daughters: [CR.d1, CR.d2], dR: CR.dR });
      carCell(d1G, { x: CR.d1[0], y: CR.d1[1], r: CR.dR, state: 'activated', polarity: -18, granules: true, level: 'M', car: CARS.first });
      carCell(d2G, { x: CR.d2[0], y: CR.d2[1], r: CR.dR * 0.96, state: 'activated', polarity: 24, granules: true, seed: 4, level: 'M', car: CARS.second });
      const faded = carCell(fadedCellW, { x: CR.faded[0], y: CR.faded[1], r: CR.fadedR, state: 'resting', granules: false, emph: 'faint', level: 'M', car: CARS.faded });
      for (const n of faded.nucleus.grp.querySelectorAll('.fk-n-core')) n.remove();   // one soft tone, nothing in it
    });

    // 5. The kill and the weeks after (progressive disclosure: hidden until first run; stays on back-* with ghosts)
    const M = G.meters;
    const metersG = g(rightG, { class: 'fk-meters-block' });
    if (G.meterRuleY != null) {
      el('line', { x1: fx(M.x), x2: fx(M.x + M.w), y1: fx(G.meterRuleY), y2: fx(G.meterRuleY), stroke: INK.frame, 'stroke-width': 1 }, metersG);
    }
    const mKill = segmentMeter(metersG, { x: M.x, y: M.y1, w: M.w, h: M.h, count: 5, gap: M.gap, role: 'ink', title: 'Kills on first contact', end: M.end });
    const weeks = weeksCurve(metersG, G.weeks, ctx.uid('weeksclip'));
    refs.metersG = metersG;
    refs.mKill = mKill;
    refs.weeks = weeks;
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

    // The cancer cell's surface in the window, and the phosphates on the ITAMs
    V.cancerLayer.setAttribute('transform', `translate(0 ${fx(run ? 0 : V.cancerSlideOff)})`);
    setAutoAlpha(V.cancerLayer, run ? 1 : 0);
    setAutoAlpha(V.capCancer, run ? 1 : 0);
    setAutoAlpha(V.capOutRest, run ? 0 : 1);
    setAutoAlpha(V.capOutRun,  run ? 1 : 0);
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
    setAutoAlpha(V.lblHingeRun.grp,  run ? 1 : 0);
    setAutoAlpha(V.lblTmRest.grp, run ? 0 : 1);
    setAutoAlpha(V.lblTmRun.grp,  run ? 1 : 0);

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
    if (run) V.paintEnd(); else if (state.shownMeters) V.paintBack();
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

    // The kill and the weeks after (progressive disclosure + the last different tail in dashes)
    const showM = state.shownMeters || run;
    setAutoAlpha(V.metersG, showM ? 1 : 0);
    setAutoAlpha(V.weeks.later.grp, showM ? 1 : 0);
    V.mKill.set(run && state.lastResult ? state.lastResult.kill : 0, state.ghost ? state.ghost.kill : null);
    V.weeks.set(run ? 1 : 0, run ? state.tailKey : null, state.ghost ? state.ghost.tail : null);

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
    const result = { kill: 1.0 };
    const { G, car } = V;
    const CR = G.cellRun;
    const gKill = state.ghost ? state.ghost.kill : null;
    const gTail = state.ghost ? state.ghost.tail : null;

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

    V.paintLive(); V.paintEnd();
    const waiting = state.shownMeters ? G.cellRestBack : G.cellRestSolo;
    const killerStart = [waiting.x, waiting.y], startScale = waiting.r / CR.dR;
    const killerDock = V.dockKiller;
    const targetStart = CR.targetFrom;
    const targetDock = CR.target;
    V.liveDivide.set(0);
    setAutoAlpha(V.liveDivide.grp, 0);

    // Reset dynamic groups cleanly before timeline plays (keep "The whole cell" header through Beats 1–2)
    setAutoAlpha(V.headRightRest, 1);
    setAutoAlpha(V.headRightRun, 0);
    setAutoAlpha(V.restSoloG, state.shownMeters ? 0 : 1);
    setAutoAlpha(V.restBackG, state.shownMeters ? 1 : 0);
    setAutoAlpha(V.liveG, 1);
    setAutoAlpha(V.liveKillerW, 1);
    setAutoAlpha(V.liveKillerRear, 1);
    setAutoAlpha(V.liveKillerFront, 0);
    setAutoAlpha(V.liveTargetW, 0);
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
    setAutoAlpha(V.weeks.later.grp, state.shownMeters ? 1 : 0);
    V.mKill.set(0, gKill);
    V.weeks.set(0, state.tailKey, gTail);

    const p = {
      arrive: 0,
      kill: 0,
      weeks: 0,
      cellT: 0,
      detachT: 0,
      divideT: 0,
      splitT: 0,
    };

    const setLivePos = () => {
      const u = smooth(p.cellT);
      const dt = smooth(p.detachT);
      const kx = lerp(lerp(killerStart[0], killerDock[0], u), hasCostim ? CR.parent[0] : CR.faded[0], dt);
      const ky = lerp(lerp(killerStart[1], killerDock[1], u), hasCostim ? CR.parent[1] : CR.faded[1], dt);
      const tx = lerp(targetStart[0], targetDock[0], u);
      const ty = lerp(targetStart[1], targetDock[1], u);
      const k = lerp(startScale, 1, u);
      V.liveKillerW.setAttribute('transform', `translate(${fx(kx)} ${fx(ky)}) scale(${k.toFixed(3)})`);
      V.liveTargetW.setAttribute('transform', `translate(${fx(tx)} ${fx(ty)})`);
    };
    const setDaughters = () => {
      const u = 1 - smooth(p.splitT);
      [V.d1G, V.d2G].forEach((node, i) => {
        const [x, y] = i ? CR.d2 : CR.d1, from = V.halves[i], k = lerp(1, from.r / (BLAST * CR.dR), u);
        node.setAttribute('transform', `translate(${fx(lerp(x, from.x, u) - x * k)} ${fx(lerp(y, from.y, u) - y * k)}) scale(${k.toFixed(3)})`);
      });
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

    // Beat 1 (0.0 -> 0.9s): the cancer cell's surface comes down in the window; live antigen+MHC cancer cell docks on CAR-T
    F.fade(tl, [V.restSoloG, V.restBackG], 0, 0, 0.28);
    F.fade(tl, [V.headLeftRest, V.capOutRest, V.lblScfvRest.grp, V.lblHingeRest.grp, V.lblTmRest.grp], 0, 0.1, 0.3);
    F.fade(tl, [V.headLeftRun, V.capOutRun, V.capCancer, V.cancerLayer, V.lblScfvRun.grp], 1, 0.15, 0.45);
    F.fade(tl, [V.lblHingeRun.grp, V.lblTmRun.grp], 1, 0.2, 0.35);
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
    F.fade(tl, V.liveTargetW, 1, 0.05, 0.3);

    // Beat 2 (0.85 -> 1.85s): seated binding contact + parallel ITAM & costim firing + granule polarization
    F.fade(tl, [V.lblAntigen.grp, V.liveRing.grp], 1, 0.82, 0.28);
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

    // Beat 4 (2.55 -> 4.0s): Hours later division (signal 2) OR fading alone (signal 1 only) + the weeks after
    F.fade(tl, V.weeks.later.grp, 1, 2.75, 0.35);
    if (hasCostim) {
      F.fade(tl, V.liveKillerW, 0, 2.55, 0.25);
      F.fade(tl, V.liveDivide.grp, 1, 2.55, 0.2);
      tl.to(p, { divideT: 0.8, duration: 0.7, ease: 'power1.inOut', onUpdate: () => V.liveDivide.set(p.divideT) }, 2.6);
      F.fade(tl, [V.d1G, V.d2G], 1, 3.15, 0.12);
      F.fade(tl, V.liveDivide.grp, 0, 3.22, 0.12);
      tl.to(p, { splitT: 1, duration: 0.8, ease: F.EASE.move, onUpdate: setDaughters }, 3.2);
      F.fade(tl, V.ghostParentG, 1, 3.45, 0.35);
      F.fade(tl, V.splitG, 1, 3.45, 0.35);
      F.fade(tl, V.divLblG, 1, 3.55, 0.35);
    } else {
      F.fade(tl, V.liveKillerW, 0, 2.6, 0.45);
      F.fade(tl, V.fadedCellW, 1, 2.6, 0.5);
      F.fade(tl, V.fadeLblG, 1, 3.1, 0.4);
    }
    tl.to(p, {
      weeks: 1,
      duration: 1.25,
      ease: 'power1.inOut',
      onUpdate: () => V.weeks.set(p.weeks, state.tailKey, gTail),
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

    // a place for a costimulatory domain: a dashed oval with room round the piece (its half-axes, nm)
    const PLACE = compact ? [1.8, 1.72] : [2.1, 1.85];
    const zoneOutlines = slots.map((sl, idx) => {
      const zg = g(zonesG);
      const rect = el('path', {
        d: ellipseD(sl.pos[0], sl.pos[1], ...PLACE.map((r) => r * s)),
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

    // Bench drop zone (shown & interactive when a seated domain is picked up; no <path>s, so that the
    // paths of .fk-play-zones stay [0]=inside, [1]=outside).
    const benchZoneG = g(zonesG, { class: 'fk-play-bench-zone' });
    setAutoAlpha(benchZoneG, 0);
    const benchHitW = compact ? L.w - 2 * B.x + 20 : Math.min(L.w - 2 * B.x, 420);
    const benchHit = el('rect', {
      x: fx(B.x - 10), y: fx(B.y - 28), width: fx(benchHitW), height: '64', rx: '6',
      fill: 'transparent', style: 'cursor: pointer; pointer-events: none',
    }, benchZoneG);
    const benchSlot = el('ellipse', {
      cx: fx(bench.pieces.cd28.home[0]), cy: fx(bench.pieces.cd28.home[1]), rx: fx(PLACE[0] * B.bs), ry: fx(PLACE[1] * B.bs),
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
        benchSlot.setAttribute('cx', fx(home[0]));
        benchSlot.setAttribute('cy', fx(home[1]));
        benchSlot.setAttribute('stroke-width', hoverIdx === 2 ? '2.4' : '1.8');
        benchSlot.setAttribute('fill-opacity', hoverIdx === 2 ? '0.32' : '0.16');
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
      syncTailLabels();
    }
    // The tail's part labels stand by the state that is set: while a held piece moves CD3ζ off that place, they go
    function syncTailLabels() {
      const away = Math.abs(car.offset() - (TAILS[state.tailKey].costim ? car.cd3zShift : 0)) > 1;
      for (const n of [refs.lblCostimWrap, refs.lblZetaWrap]) n.style.visibility = away ? 'hidden' : '';
    }

    function openTailCardMuted(kind) {
      if (!kind) return;
      muteNameAnn = true;
      car.setTail(kind, { offset: car.cd3zShift });
      names.show(car.costimSlotG, { pin: true });
      car.setTail(null, { offset: car.cd3zShift });
      muteNameAnn = false;
      if (compact) routeCard();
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
      const rs = fromTail ? s : B.bs, rw = Math.max(28, rs * 3.9), rh = Math.max(26, rs * 3.3);
      const ring = el('rect', {
        x: fx(x - rw / 2), y: fx(y - rh / 2), width: fx(rw), height: fx(rh), rx: fx(rh * 0.36),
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
      if (selected) costimHalo(w, { kind: active.kind, s, off: 2.4, w: 2.2, color: ROLE.ink.line });
      else costimHalo(w, { kind: active.kind, s, off: 1.8, w: 1, color: mix(ROLE.ink.line, INK.paper, 0.4) });
      costimPiece(w, { kind: active.kind, s });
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

    // What the lens shows: the same membrane and receptor, drawn once for each drag about the receptor's foot, then
    // moved. The tail's state, the two places and the held piece follow the finger.
    let lens = null;
    function buildLens() {
      loupeInner.replaceChildren();
      const cam = g(loupeInner), S = loupeS, k = S / s, R = loupeR + 8;
      F.cellBand(cam, { entity: 'cd8', y: 0, dir: -1, s: S, x0: -R, x1: R, far: 18 * S, emph: 'context', level: MEMBRANE });
      const twin = carReceptor(cam, { x: 0, yFoot: 0, s: S, costim: null, labels: false });
      setAutoAlpha(twin.itamLitG, state.hasRun ? 1 : 0);
      const places = slots.map((sl) => el('path', {
        d: ellipseD(0, (sl.pos[1] - yTFoot) * k, ...PLACE.map((r) => r * S)),
        fill: sl.fits ? ROLE.cd28.lit : INK.paper, stroke: sl.fits ? ROLE.cd28.line : ROLE.brake.line, 'stroke-dasharray': '4 3',
      }, cam));
      const seated = TAILS[state.tailKey].costim && !active.fromTail
        ? costimPiece(cam, { x: 0, y: (car.costimY - yTFoot) * k, kind: TAILS[state.tailKey].costim, s: S }) : null;
      const held = g(cam);
      costimHalo(held, { kind: active.kind, s: S, off: 1.8, w: 1, color: mix(ROLE.ink.line, INK.paper, 0.4) });
      costimPiece(held, { kind: active.kind, s: S });
      lens = { cam, twin, places, seated, held, k };
    }

    function hideLoupe() {
      const was = loupeOpen;
      loupeOpen = false;
      lens = null;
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
      if (!lens) buildLens();
      // Blend camera center smoothly upward when carrying the piece across the bilayer toward the outside zone.
      const upT = smooth(clamp((yIn - vy) / (2.4 * s), 0, 1));
      const focusY = lerp(yIn + 2.5 * s, yTMem - 0.3 * s, upT);
      const ly = (active.rawX > (compact ? 166 : tablet ? 380 : 390) && active.rawY < loupeYDef + loupeR + 24)
        ? loupeYAlt : loupeYDef;

      loupeWrap.setAttribute('transform', `translate(${fx(loupeX)} ${fx(ly)})`);
      const dx = loupeX - cx, dy = ly - focusY, dist = Math.hypot(dx, dy) || 1;
      loupeLead.setAttribute('x1', fx(cx + (dx / dist) * 14));
      loupeLead.setAttribute('y1', fx(focusY + (dy / dist) * 14));
      loupeLead.setAttribute('x2', fx(loupeX - (dx / dist) * loupeR));
      loupeLead.setAttribute('y2', fx(ly - (dy / dist) * loupeR));
      setAutoAlpha(loupeLead, 0.75);

      const { k } = lens, up = (sy) => (sy - yTFoot) * k;
      lens.cam.setAttribute('transform', `translate(0 ${fx(-up(focusY))})`);
      lens.twin.setTail(null, { offset: car.offset() * k });
      lens.places.forEach((place, i) => {
        const hot = hoverIdx === i;
        place.setAttribute('stroke-width', hot ? '2.4' : '1.5');
        place.setAttribute('fill-opacity', i ? (hot ? '0.68' : '0.4') : (hot ? '0.28' : '0.12'));
      });
      lens.seated?.setAttribute('opacity', hoverIdx === 0 ? '0.45' : '1');
      lens.held.setAttribute('transform', `translate(${fx((vx - cx) * k)} ${fx(up(vy))}) rotate(${fx(tilt)})`);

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

    // ---------- feedback banner (top of the window)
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

    /** what stands in the window's top corner gives way to a message (while an encounter runs, its timeline has them) */
    function showCornerCap(on) {
      if (!runTl) setAutoAlpha(state.hasRun ? refs.capCancer : refs.capOutRest, on ? 1 : 0);
    }
    function showMessage(str, kind = 'error') {
      clearTimeout(missTimer);
      msgText.replaceChildren();
      const fill = kind === 'ok' ? ROLE.go.text : kind === 'warn' ? INK.type : ROLE.brake.text;
      const stroke = kind === 'ok' ? ROLE.go.line : kind === 'warn' ? INK.lead : ROLE.brake.line;
      msgText.style.fill = fill;
      msgBg.setAttribute('stroke', stroke);
      // inside the window at every width
      const parts = compact ? F.wrap(str.replace('T cell', 'T\u00a0cell'), 20) : [str];
      const bx = mag.x + mag.w / 2;
      const topY = compact ? mag.y + 8 : mag.y + 12;
      const lh = 16;
      const boxH = parts.length * lh + 12;
      parts.forEach((lineStr, idx) => {
        el('tspan', { x: fx(bx), y: fx(topY + 17 + idx * lh), text: lineStr }, msgText);
      });
      let maxW = Math.max(...parts.map((ln) => ln.length * 6.8));
      try { const bb = msgText.getBBox(); if (bb.width > 0) maxW = bb.width; } catch { /* fallback */ }
      const tw = Math.min(mag.w - 8, Math.max(120, maxW + (compact ? 16 : 22)));
      msgBg.setAttribute('x', fx(bx - tw / 2));
      msgBg.setAttribute('y', fx(topY));
      msgBg.setAttribute('width', fx(tw));
      msgBg.setAttribute('height', fx(boxH));
      showCornerCap(false);
      setAutoAlpha(msgG, 1);
      missTimer = setTimeout(() => {
        setAutoAlpha(msgG, 0);
        showCornerCap(true);
      }, 2200);
    }
    function clearMessage() {
      clearTimeout(missTimer);
      setAutoAlpha(msgG, 0);
      showCornerCap(true);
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
      syncTailLabels();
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
      label: 'Figure 10.1: a chimeric antigen receptor spanning a T-cell membrane, with swappable costimulatory domains and the whole cell, its kill and its numbers over the weeks after',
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
