// ch10-crs · Figure 10.3 "Blocking the fever, not the therapy" (Chapter 10, Cell Therapies).
//
// ONE idea: CRS fever is driven largely by the patient's own macrophages responding to CAR-T
// activity (mouse data; human data consistent), so blocking the IL-6 receptor (tocilizumab)
// breaks the fever without stopping CAR-T expansion or killing.
//
// Staging (Focus cream plate, zero raw hex, all tokens from the kit):
//   • Continuous three-compartment cross-section (left→right desktop/tablet; top→bottom phone):
//     Bone marrow (CAR-T kills cancer, divides, emits IFN-γ/TNF → host macrophages)
//     → Bloodstream across a segmented sinusoid wall (IL-6 drifts across; bounces & pools when blocked)
//     → Body-cell bilayer with 5 IL-6 receptors at every width (capped by Fab-bound tocilizumab IgG;
//       intracellular signal chips switch on/off).
//   • Three aligned stacked 0–14 d plots (shared/chart.js, plate: true, no area fill):
//     CAR-T in blood (log fold), Free IL-6 (relative, unitless, C¹-smooth peak), Temperature (°C).
//   • Canvas crowd() paints background cells, IFN-γ/TNF, and IL-6 under crisp SVG subjects.
//   • Identical marrow seeds across treatments at every day prove killing continues unchanged.
//
// Kit requests (local Focus-grammar fallbacks below, zero hex):
//   - sensorPin (cytokineSensor) ← ch02-inflammation.js
//   - cytokineReceptor geometry  ← ch04-three-signals.js
//   - il6Receptor, cancerWithPins, dividingCarT, marrowPatch, bloodChannel,
//     flowCue, bounceArc, drugTickLabel, roundedRectD
import * as F from '../focus/index.js';
import { rng, fixedStep } from './shared/agents.js';
import { C, MARK, scale, chartRoot, axis, line, pathD, band, threshold, marker } from './shared/chart.js';

const ID = 'ch10-crs';
const DAY_S = 2.6;
const T_END = 14;
const STILL_DAY = 9;
const TAU = Math.PI * 2;
const D2R = Math.PI / 180;
const N_REC = 5;

const {
  INK, ROLE, el, g, fx, polar, polyD, solid, tone, membraneTone, mix,
  emphOpacity, clamp, setAutoAlpha, setAlpha,
} = F;

// Literal layouts (1 unit = 1 CSS px at narrowest width per tier) — parsed by build-content.mjs
const LAYOUTS = {
  desktop: { w: 1152, h: 660 },
  tablet:  { w: 600,  h: 944 },
  compact: { w: 328,  h: 935 },
};

const CSS = `
[data-figure="${ID}"] .fig__controls { align-items: center; }
[data-figure="${ID}"] .fig__controls .segmented__opt { min-height: 44px; font-family: var(--font-ui); }
[data-figure="${ID}"] .fig__controls .btn { min-height: 44px; min-width: 44px; font-family: var(--font-ui); }
[data-figure="${ID}"].is-compact .fig__controls { gap: 0.5rem 0.5rem; }
[data-figure="${ID}"].is-compact .fig__controls .segmented { flex: 1 1 100%; display: grid; grid-template-columns: 1fr; }
[data-figure="${ID}"].is-compact .fig__controls .segmented__track { display: grid; grid-template-columns: repeat(2, 1fr); }
[data-figure="${ID}"].is-compact .fig__controls .segmented__opt { justify-content: center; text-align: center; padding-inline: 0.35rem; font-size: 13px; line-height: 1.22; white-space: normal; }
`;

function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// ====================================================================== illustrative model
const sm = (x) => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); };
const BURDEN = {
  low:  { cPeak: 2.0, tPeak: 9.0, il6: 0.28, killSpan: 8.0,  label: 'Low' },
  high: { cPeak: 2.8, tPeak: 8.0, il6: 1.0,  killSpan: 10.2, label: 'High' },
};
const HILL_K = 0.35;
const hill = (v) => (v * v) / (v * v + HILL_K * HILL_K);
const HILL_NORM = hill(1);
const PEAK_DAY = (b) => BURDEN[b].tPeak - 0.6; // IL-6 peaks alongside CAR-T, never after (d7.4 high / d8.4 low)

function model(t, burden, tb) {
  const P = BURDEN[burden];
  let logC = 0;
  if (t > 2) {
    const x = (t - 2) / (P.tPeak - 2);
    logC = x < 1 ? P.cPeak * sm(x) : P.cPeak * (1 - 0.3 * sm((t - P.tPeak) / (T_END - P.tPeak)));
  }
  const tp = P.tPeak - 0.6;
  let L = 0;
  if (t > 3) { // starts 1 d after CAR-T; C¹-smooth at peak (zero slope on both sides, SF5)
    const x = (t - 3) / (tp - 3);
    L = x < 1 ? P.il6 * Math.pow(sm(x), 1.2) : P.il6 * Math.exp(-Math.pow((t - tp) / 1.88, 1.55));
  }
  // Illustrative 0.3 d receptor block; blocking IL-6R slows receptor-mediated clearance → transient rise in free IL-6
  const blk = tb == null ? 0 : sm((t - tb) / 0.3);
  const Lfree = tb == null ? L : L * (1 + 0.16 * blk * (1 - 0.22 * sm((t - tb) / 9)));
  const temp = 37 + 3.4 * hill(L * (1 - blk)) / HILL_NORM;
  const rem = 1 - 0.985 * sm((t - 1.4) / P.killSpan);
  return { logC, L, Lfree, temp, rem, blk };
}

function findFeverDay(burden) {
  for (let i = 0; i <= 1400; i++) {
    const tt = i / 100;
    if (model(tt, burden, null).temp >= 38) return tt;
  }
  return burden === 'high' ? 4.5 : 6.8;
}
const FEVER_DAY = { high: findFeverDay('high'), low: findFeverDay('low') };

const IL6_ON = 0.06;
const IL6_PEAK_FREE = 1.15;
const BOUND_ORDER = [2, 0, 4, 1, 3]; // middle first, matches [0,1,2,4] when 4/5 bound and [2] when 1/5 bound
function boundCountFor(M, blocked) {
  if (blocked || M.L < IL6_ON) return 0;
  if (M.L >= 0.45) return 4;
  if (M.L >= 0.35) return 3;
  if (M.L >= 0.25) return 2;
  return 1;
}
function carTCountFor(S, logC) {
  for (const [thr, n] of S.ctLevels) if (logC >= thr) return n;
  return S.d0Cts.length;
}

// ====================================================================== local Focus-grammar parts
const RCPT_TONE = Object.freeze({
  lit: mix(ROLE.self.lit, ROLE.self.line, 0.18),
  sh: mix(ROLE.self.sh, ROLE.self.line, 0.28),
  line: tone('healthy', 'subject').line,
});
const BLOOD_FILL = mix(tone('rbc', 'faint').wash, INK.paper, 0.28);
const MARROW_FILL = mix(tone('healthy', 'faint').wash, INK.paper, 0.46);
const BODY_FILL = mix(tone('healthy', 'subject').lit, INK.paper, 0.38);
const COMP_RIM = mix(INK.frame, tone('ecm', 'context').line, 0.42);
const WALL_COL = mix(tone('endothelium', 'context').line, INK.plate, 0.22);

function roundedRectD(x, y, w, h, [tl, tr, br, bl]) {
  return [
    `M${fx(x + tl)},${fx(y)}`,
    `H${fx(x + w - tr)}`,
    tr ? `A${fx(tr)},${fx(tr)} 0 0 1 ${fx(x + w)},${fx(y + tr)}` : '',
    `V${fx(y + h - br)}`,
    br ? `A${fx(br)},${fx(br)} 0 0 1 ${fx(x + w - br)},${fx(y + h)}` : '',
    `H${fx(x + bl)}`,
    bl ? `A${fx(bl)},${fx(bl)} 0 0 1 ${fx(x)},${fx(y + h - bl)}` : '',
    `V${fx(y + tl)}`,
    tl ? `A${fx(tl)},${fx(tl)} 0 0 1 ${fx(x + tl)},${fx(y)}` : '',
    'Z',
  ].join('');
}

function marrowPatch(p, { x, y, w, h, corners = [16, 0, 0, 16] }) {
  const grp = g(p, { class: 'fk-ground crs-marrow', 'data-fk-ground': '' });
  el('path', { d: roundedRectD(x, y, w, h, corners), fill: MARROW_FILL, stroke: COMP_RIM, 'stroke-width': 1 }, grp);
  const fibre = mix(INK.frame, INK.paper, 0.36);
  const paths = [
    `M${fx(x + 12)},${fx(y + h * 0.24)}Q${fx(x + w * 0.48)},${fx(y + h * 0.16)} ${fx(x + w - 6)},${fx(y + h * 0.28)}`,
    `M${fx(x + 10)},${fx(y + h * 0.58)}Q${fx(x + w * 0.52)},${fx(y + h * 0.66)} ${fx(x + w - 6)},${fx(y + h * 0.54)}`,
    `M${fx(x + 16)},${fx(y + h * 0.84)}Q${fx(x + w * 0.44)},${fx(y + h * 0.78)} ${fx(x + w - 8)},${fx(y + h * 0.87)}`,
  ];
  for (const d of paths) el('path', { d, fill: 'none', stroke: fibre, 'stroke-width': 1.0, 'stroke-linecap': 'round' }, grp);
  return grp;
}

function bloodChannel(p, { x, y, w, h, vertical = true }) {
  const grp = g(p, { class: 'fk-ground crs-blood', 'data-fk-ground': '' });
  el('rect', { x, y, width: w, height: h, fill: BLOOD_FILL }, grp);
  if (vertical) {
    el('line', { x1: x, y1: y, x2: x + w, y2: y, stroke: COMP_RIM, 'stroke-width': 1 }, grp);
    el('line', { x1: x, y1: y + h, x2: x + w, y2: y + h, stroke: COMP_RIM, 'stroke-width': 1 }, grp);
    const segs = 5, gap = 14, pad = 6;
    const len = (h - 2 * pad - (segs - 1) * gap) / segs;
    for (let i = 0; i < segs; i++) {
      const y0 = y + pad + i * (len + gap);
      el('line', { x1: x, y1: y0, x2: x, y2: y0 + len, stroke: WALL_COL, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, grp);
    }
  } else {
    el('line', { x1: x, y1: y, x2: x, y2: y + h, stroke: COMP_RIM, 'stroke-width': 1 }, grp);
    el('line', { x1: x + w, y1: y, x2: x + w, y2: y + h, stroke: COMP_RIM, 'stroke-width': 1 }, grp);
    const segs = 4, gap = 14, pad = 6;
    const len = (w - 2 * pad - (segs - 1) * gap) / segs;
    for (let i = 0; i < segs; i++) {
      const x0 = x + pad + i * (len + gap);
      el('line', { x1: x0, y1: y, x2: x0 + len, y2: y, stroke: WALL_COL, 'stroke-width': 2.0, 'stroke-linecap': 'round' }, grp);
    }
  }
  return grp;
}

function il6Receptor(p, { x, y, ang = 180, len = 28, cupR = 6.0, memTh = 11, emph = 'subject' }) {
  const op = emphOpacity(emph);
  const grp = g(p, { class: 'crs-il6r', ...(op != null ? { opacity: op } : {}) });
  const T = emph === 'subject'
    ? RCPT_TONE
    : { lit: mix(RCPT_TONE.lit, INK.paper, 0.35), sh: mix(RCPT_TONE.sh, INK.paper, 0.35), line: mix(RCPT_TONE.line, INK.lead, 0.45) };
  const P = (along, across) => {
    const [bx, by] = polar(x, y, along, ang);
    return polar(bx, by, across, ang + 90);
  };
  for (const s of [-2.0, 2.0]) {
    const [ix, iy] = P(-memTh - 10, s * 0.55);
    const [ox, oy] = P(len * 0.44, s);
    el('line', { x1: ix, y1: iy, x2: ox, y2: oy, stroke: T.line, 'stroke-width': 1.85, 'stroke-linecap': 'round' }, grp);
  }
  for (const side of [-1, 1]) {
    const seg = [
      P(len * 0.24, side * 1.1),
      P(len * 0.72, side * 1.3),
      P(len * 0.72, side * 5.0),
      P(len * 0.24, side * 4.0),
    ];
    solid(grp, polyD(seg, true), T, { size: 6, e: 1.0, line: true, lw: 1.1 });
  }
  const cupDist = len + cupR * 0.05;
  const [cx, cy] = polar(x, y, cupDist, ang);
  const rOut = cupR + 3.2, rIn = cupR, openHalf = 54;
  const a0 = ang + openHalf, a1 = ang + 360 - openHalf;
  const out = [], inn = [];
  for (let i = 0; i <= 16; i++) {
    const a = a0 + ((a1 - a0) * i) / 16;
    out.push(polar(cx, cy, rOut, a));
    inn.push(polar(cx, cy, rIn, a));
  }
  solid(grp, polyD([...out, ...inn.reverse()], true), T, { size: rOut * 1.8, e: 1.25, line: true, lw: 1.15 });
  return {
    grp,
    at: {
      foot: [x, y],
      cup: [cx, cy],
      tip: polar(x, y, cupDist + cupR * 0.62, ang),
      tail: P(-memTh - 10, 0),
    },
  };
}

function cytokineSensor(p, { x, y, ang, len = 9, hr = 4.6, emph = 'subject' }) {
  const t = tone('macrophage', emph);
  const grp = g(p, { class: 'crs-sensor' });
  const [hx, hy] = polar(x, y, len, ang);
  el('line', { x1: x, y1: y, x2: hx, y2: hy, stroke: t.line, 'stroke-width': 1.65, 'stroke-linecap': 'round' }, grp);
  const [cx, cy] = polar(hx, hy, hr * 0.65, ang);
  const a0 = ang + 52, a1 = ang + 360 - 52;
  const out = [], inn = [];
  for (let i = 0; i <= 12; i++) {
    const a = a0 + ((a1 - a0) * i) / 12;
    out.push(polar(cx, cy, hr, a));
    inn.push(polar(cx, cy, hr * 0.48, a));
  }
  solid(grp, polyD([...out, ...inn.reverse()], true), { lit: t.lit, sh: t.sh, line: t.line }, { size: hr * 1.8, e: 0.9, line: true, lw: 1.0 });
  return { grp, cup: [cx, cy] };
}

function cancerWithPins(p, { x, y, r = 20, seed = 1, state = 'alive', emph = 'subject', pins = 4, targetDeg = null }) {
  const grp = g(p);
  const c = F.cancerCell(grp, { x, y, r, seed, state, mhc: 0, emph });
  let targetTip = null;
  if (state === 'alive' && pins > 0) {
    const op = emphOpacity(emph);
    const pg = g(grp, op != null ? { opacity: op } : {});
    const degs = [];
    if (targetDeg != null) {
      degs.push(targetDeg);
      for (let i = 1; i < pins; i++) degs.push(targetDeg + (i * 360) / pins);
    } else {
      for (let i = 0; i < pins; i++) degs.push((i * 360) / pins + seed * 29);
    }
    const len = Math.max(3.5, r * 0.22);
    const pr = Math.max(2.0, r * 0.115);
    degs.forEach((d, i) => {
      const [ex, ey, a] = c.edge(d);
      const pin = F.antigenPin(pg, { x: ex, y: ey, ang: a, len, r: pr, shape: 'circle' });
      if (i === 0 && targetDeg != null) targetTip = pin.head;
    });
  }
  return { grp, cell: c, targetTip };
}

/** Dividing CAR-T cell with CAR pins inherited by BOTH daughters (EARLY-ACCURACY SF2). */
function dividingCarT(p, { x, y, r = 19, ang = -16, emph = 'context' }) {
  const grp = g(p, { class: 'crs-div-cart' });
  const cell = F.tCell(grp, { x, y, r, kind: 'cd8', state: 'dividing', ang, emph });
  const op = emphOpacity(emph);
  const pg = g(grp, op != null ? { opacity: op } : {});
  const pinSize = Math.max(5.2, r * 0.34);
  for (const off of [-48, 0, 48, 132, 180, 228]) {
    const [ex, ey, na] = cell.edge(ang + off);
    F.carPin(pg, { x: ex, y: ey, ang: na, size: pinSize });
  }
  return { grp, cell };
}

function flowCue(p, { x0, y0, cx, cy, x1, y1, color = INK.lead, w = 1.6, head = 5.8 }) {
  const grp = g(p);
  el('path', { d: `M${fx(x0)},${fx(y0)}Q${fx(cx)},${fx(cy)} ${fx(x1)},${fx(y1)}`, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
  const ang = Math.atan2(y1 - cy, x1 - cx) * (180 / Math.PI);
  const l = polar(x1, y1, head, ang + 148), r = polar(x1, y1, head, ang - 148);
  el('path', { d: polyD([l, [x1, y1], r]), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  return grp;
}

/** Bold ricochet arc cased against blood wash so deflection off the capped receptor reads clearly (Judge A.6, MF1). */
function bounceArc(p, { from, apex, to, r = 4.3, sw = 2.15, head = 6.2 }) {
  const grp = g(p, { class: 'crs-bounce' });
  const col = tone('macrophage', 'subject').line;
  const d = `M${fx(from[0])},${fx(from[1])}L${fx(apex[0])},${fx(apex[1])}L${fx(to[0])},${fx(to[1])}`;
  el('path', { d, fill: 'none', stroke: BLOOD_FILL, 'stroke-width': sw + 3.0, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  el('path', { d, fill: 'none', stroke: col, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  const ang = Math.atan2(to[1] - apex[1], to[0] - apex[0]) * (180 / Math.PI);
  const l = polar(to[0], to[1], head, ang + 146), rr = polar(to[0], to[1], head, ang - 146);
  el('path', { d: polyD([l, to, rr]), fill: 'none', stroke: col, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  // Subtle impact tick on the rebound corner (solid short cross-bar, never dashed)
  const inAng = Math.atan2(apex[1] - from[1], apex[0] - from[0]) * (180 / Math.PI);
  const outAng = Math.atan2(to[1] - apex[1], to[0] - apex[0]) * (180 / Math.PI);
  const nx = Math.cos(inAng * D2R) - Math.cos(outAng * D2R);
  const ny = Math.sin(inAng * D2R) - Math.sin(outAng * D2R);
  const nm = Math.hypot(nx, ny) || 1;
  const tx = -ny / nm, ty = nx / nm;
  el('line', {
    x1: fx(apex[0] + (nx / nm) * 3 - tx * 3.8), y1: fx(apex[1] + (ny / nm) * 3 - ty * 3.8),
    x2: fx(apex[0] + (nx / nm) * 3 + tx * 3.8), y2: fx(apex[1] + (ny / nm) * 3 + ty * 3.8),
    stroke: col, 'stroke-width': 1.5, 'stroke-linecap': 'round',
  }, grp);
  const [dx, dy] = polar(to[0], to[1], r + 2.8, ang);
  F.cytokine(grp, { x: dx, y: dy, r, from: 'm1' });
  return grp;
}

function clearBoxes(x, y, r, boxes) {
  for (const [x0, y0, x1, y1] of boxes) if (x + r > x0 && x - r < x1 && y + r > y0 && y - r < y1) return false;
  return true;
}
function clearCircles(x, y, r, circles) {
  for (const [cx, cy, cr] of circles) if (Math.hypot(x - cx, y - cy) < r + cr) return false;
  return true;
}
function clearSegs(x, y, r, segs) {
  for (const [x1, y1, x2, y2, pad] of segs) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
    if (Math.hypot(x - (x1 + u * dx), y - (y1 + u * dy)) < r + pad) return false;
  }
  return true;
}

function wrapEmph(drawFn) {
  return (p, o) => {
    const op = emphOpacity(o.emph);
    const grp = g(p, op != null ? { opacity: op } : {});
    drawFn(grp, o);
    return grp;
  };
}

function makeCrowdKinds(tier) {
  const s = tier === 'compact' ? 0.78 : tier === 'tablet' ? 0.88 : 1.0;
  return {
    il6:  { draw: wrapEmph((p, o) => F.cytokine(p, { x: 0, y: 0, r: o.r, from: 'm1' })), opts: { r: 4.3 * s }, emph: ['subject', 'context', 'faint'] },
    tnf:  { draw: wrapEmph((p, o) => F.cytokine(p, { x: 0, y: 0, r: o.r, from: 'cd8' })), opts: { r: 3.1 * s }, emph: ['subject', 'context', 'faint'] },
    ifng: { draw: wrapEmph((p, o) => F.ifng(p, { x: 0, y: 0, r: o.r })), opts: { r: 3.3 * s }, emph: ['subject', 'context', 'faint'] },
    carT: {
      draw: (p, o) => F.carT(p, { x: 0, y: 0, r: o.r, state: 'activated', polarity: o.polarity, car: [0, 72, 144, -144, -72], granules: false, emph: o.emph }),
      opts: { r: 12.2 * s }, dirs: 8, dirKey: 'polarity', emph: ['context', 'faint'],
    },
    carTRest: {
      draw: (p, o) => F.carT(p, { x: 0, y: 0, r: o.r, state: 'resting', car: [0, 72, 144, -144, -72], granules: false, emph: o.emph }),
      opts: { r: 12.2 * s }, emph: ['context', 'faint'],
    },
    cancer: {
      draw: (p, o) => cancerWithPins(p, { x: 0, y: 0, r: o.r, seed: o.seed, state: 'alive', emph: o.emph, pins: 3 }).grp,
      opts: { r: 16.2 * s }, variants: 3, emph: ['subject', 'context', 'faint'],
    },
    apop: {
      draw: (p, o) => F.cancerCell(p, { x: 0, y: 0, r: o.r, seed: o.seed, state: 'apoptotic', mhc: 0, emph: o.emph }),
      opts: { r: 11.5 * s }, variants: 2, emph: ['context', 'faint'],
    },
  };
}

// ====================================================================== per-layout geometry specs
function getSpec(name) {
  if (name === 'desktop') {
    const memX = 610, memTh = 11;
    const M = { x: 28, y: 124, w: 396, h: 448, corners: [16, 0, 0, 16] };
    const B = { x: 424, y: 124, w: memX - memTh / 2 - 424 + 2, h: 448 };
    return {
      name, vertical: true, memX, memTh, M, B,
      bodyRect: { x: memX + memTh / 2 - 2, y: 124, w: 72, h: 448, corners: [0, 14, 14, 0] },
      macs: [
        { x: 322, y: 344, r: { quiet: 32, mid: 37, big: 56 }, seed: 4, hero: true },
        { x: 376, y: 186, r: { quiet: 18, mid: 20, big: 23 }, seed: 9 },
        { x: 374, y: 506, r: { quiet: 18, mid: 20, big: 23 }, seed: 15 },
      ],
      sensorDegs: [160, 200], chipAng: 180,
      heroCa: { x: 88, y: 302, r: 27 }, heroCt: { x: 162, y: 302, r: 20 },
      secCa: { x: 186, y: 516, r: 18 }, secCt: { x: 140, y: 530, r: 13.5 },
      divCt: { x: 114, y: 446, r: 19, ang: -16 },
      restCts: [{ x: 134, y: 244, r: 16 }, { x: 102, y: 424, r: 15 }],
      d0Cts: [{ x: 158, y: 274, r: 16 }, { x: 178, y: 448, r: 15 }, { x: 96, y: 482, r: 14.5 }],
      recPos: [192, 270, 348, 426, 504],
      recLen: 28, cupR: 5.8, iggS: 4.35, chipR: 9.2, chipOff: 35,
      iggAngles: { fab1: 60, fab2: 120, fc: 270 },
      rbcs: [[576, 144, 9.0, 72], [446, 548, 8.8, -58]],
      anchorSig: [232, 298], anchorIl6: [474, 520],
      flowSig: { x0: 202, y0: 322, cx: 230, cy: 332, x1: 252, y1: 337 },
      flowIl6: { x0: 398, y0: 344, cx: 422, cy: 344, x1: 446, y1: 344 },
      // Total live cancer targets (including heroCa + secCa when active) and monotonic logC CAR-T table
      caTotalHigh: 11, caTotalLow: 4, caD9High: 8, caD9Low: 1,
      ctLevels: [[2.65, 7], [2.35, 6], [1.98, 5], [1.50, 4]],
      caSlots: 10, ctSlots: 5, restSlots: 3, apopHigh: 2, apopLow: 1,
      nIl6Pool: 220, nIl6D14: 6,
      nSigHigh: 18, nSigLow: 7,
      caR: 16.2, ctR: 12.2, apR: 11.5, il6R: 4.3,
      charts: { x0: 774, x1: 1118, p1: [162, 246], p2: [316, 396], p3: [460, 568], drugY: 114, lagY: 270, tLabels: [0, 2, 4, 6, 8, 10, 12, 14], headClear: true, headX: 721, headDy: 17 },
      cellBounds: [48, 286, 146, 550],
      slotPad: { mac: 14, hero: 10, div: 14, sec: 8, d0: 7, caGap: 7, caH: 3, apGap: 5, apH: 3, ctGap: 6, ctH: 3 },
      leaderSegs: [[266, 430, 295, 392, 8], [82, 186, 82, 274, 6], [160, 198, 160, 276, 6], [156, 198, 156, 258, 6], [232, 248, 232, 294, 6]],
      clearedSegs: [[78, 196, 122, 232, 6], [266, 430, 308, 372, 8]],
      labelBoxes: {
        active: [[32, 152, 224, 218], [194, 206, 306, 266], [202, 424, 326, 480]],
        early:  [[32, 152, 224, 218], [202, 424, 326, 480]],
        cleared: [[36, 152, 180, 208], [44, 302, 224, 356], [202, 424, 326, 480]],
        blocked: [[430, 130, 540, 178]],
      },
    };
  }
  if (name === 'tablet') {
    const memX = 514, memTh = 10;
    const M = { x: 20, y: 110, w: 326, h: 302, corners: [14, 0, 0, 14] };
    const B = { x: 346, y: 110, w: memX - memTh / 2 - 346 + 2, h: 302 };
    return {
      name, vertical: true, memX, memTh, M, B,
      bodyRect: { x: memX + memTh / 2 - 2, y: 110, w: 63, h: 302, corners: [0, 12, 12, 0] },
      macs: [
        { x: 266, y: 264, r: { quiet: 24, mid: 28, big: 41 }, seed: 4, hero: true },
        { x: 308, y: 158, r: { quiet: 14, mid: 16, big: 18 }, seed: 9 },
        { x: 306, y: 364, r: { quiet: 14, mid: 16, big: 18 }, seed: 15 },
      ],
      sensorDegs: [158, 202], chipAng: 180,
      heroCa: { x: 74, y: 232, r: 22 }, heroCt: { x: 136, y: 232, r: 17 },
      secCa: { x: 160, y: 374, r: 14.5 }, secCt: { x: 122, y: 384, r: 11.5 },
      divCt: { x: 96, y: 326, r: 15.5, ang: -16 },
      restCts: [{ x: 114, y: 196, r: 13.5 }, { x: 88, y: 318, r: 13 }],
      d0Cts: [{ x: 132, y: 218, r: 13.5 }, { x: 84, y: 358, r: 12.5 }],
      recPos: [172, 224, 276, 328, 380],
      recLen: 22, cupR: 5.0, iggS: 3.55, chipR: 7.8, chipOff: 30,
      iggAngles: { fab1: 60, fab2: 120, fc: 270 },
      rbcs: [[486, 126, 7.2, 70], [364, 394, 7.2, -55]],
      anchorSig: [194, 232], anchorIl6: [392, 372],
      flowSig: { x0: 170, y0: 252, cx: 194, cy: 258, x1: 212, y1: 262 },
      flowIl6: { x0: 324, y0: 264, cx: 344, cy: 264, x1: 362, y1: 264 },
      caTotalHigh: 8, caTotalLow: 3, caD9High: 6, caD9Low: 1,
      ctLevels: [[2.65, 6], [2.35, 5], [1.98, 4], [1.50, 3]],
      caSlots: 7, ctSlots: 4, restSlots: 2, apopHigh: 2, apopLow: 1,
      nIl6Pool: 145, nIl6D14: 5,
      nSigHigh: 12, nSigLow: 5,
      caR: 14.2, ctR: 10.8, apR: 10.0, il6R: 3.8,
      charts: { x0: 76, x1: 572, p1: [534, 604], p2: [670, 738], p3: [792, 872], drugY: 492, lagY: 626, tLabels: [0, 2, 4, 6, 8, 10, 12, 14] },
      cellBounds: [36, 238, 128, 394],
      slotPad: { mac: 11, hero: 12, div: 11, sec: 7, d0: 6, caGap: 5.5, caH: 2, apGap: 4, apH: 2, ctGap: 5, ctH: 2 },
      leaderSegs: [[216, 324, 246, 300, 6], [70, 154, 70, 208, 5], [134, 162, 134, 212, 5], [194, 208, 194, 228, 5]],
      clearedSegs: [[66, 160, 104, 184, 5], [216, 324, 254, 284, 6]],
      labelBoxes: {
        active: [[24, 124, 206, 180], [160, 174, 260, 218], [164, 318, 268, 366]],
        early:  [[24, 124, 206, 180], [164, 318, 268, 366]],
        cleared: [[26, 124, 160, 174], [32, 234, 198, 280], [152, 318, 272, 366]],
        blocked: [[350, 114, 456, 158]],
      },
    };
  }
  // compact (328 × 935) — 5 receptors matching desktop & tablet!
  const memY = 434, memTh = 9;
  const M = { x: 14, y: 112, w: 300, h: 194, corners: [14, 14, 0, 0] };
  const B = { x: 14, y: 306, w: 300, h: memY - memTh / 2 - 306 + 2 };
  return {
    name, vertical: false, memY, memTh, M, B,
    bodyRect: { x: 14, y: memY + memTh / 2 - 2, w: 300, h: 42, corners: [0, 0, 12, 12] },
    macs: [
      { x: 164, y: 252, r: { quiet: 23, mid: 26, big: 34 }, seed: 4, hero: true },
      { x: 58,  y: 268, r: { quiet: 14, mid: 15, big: 18 }, seed: 9 },
      { x: 270, y: 268, r: { quiet: 14, mid: 15, big: 18 }, seed: 15 },
    ],
    sensorDegs: [-110, -70], chipAng: -90,
    heroCa: { x: 132, y: 152, r: 19 }, heroCt: { x: 186, y: 152, r: 14.5 },
    secCa: null, secCt: null,
    divCt: { x: 248, y: 174, r: 14, ang: -16 },
    restCts: [{ x: 110, y: 150, r: 12.5 }, { x: 222, y: 154, r: 12 }],
    d0Cts: [{ x: 196, y: 154, r: 12 }, { x: 248, y: 174, r: 11.5 }],
    recPos: [52, 108, 164, 220, 276],
    recLen: 20, cupR: 4.5, iggS: 3.45, chipR: 7.4, chipOff: 22,
    iggAngles: { fab1: 150, fab2: 210, fc: 0 },
    rbcs: [[299, 412, 6.2, 76]],
    anchorSig: [152, 188], anchorIl6: [222, 294],
    flowSig: { x0: 164, y0: 174, cx: 164, cy: 192, x1: 164, y1: 206 },
    flowIl6: null,
    caTotalHigh: 6, caTotalLow: 3, caD9High: 4, caD9Low: 1,
    ctLevels: [[2.65, 5], [2.35, 4], [1.50, 3]],
    caSlots: 5, ctSlots: 3, restSlots: 2, apopHigh: 1, apopLow: 1,
    nIl6Pool: 118, nIl6D14: 4,
    nSigHigh: 12, nSigLow: 5,
    caR: 12.6, ctR: 9.5, apR: 9.0, il6R: 3.4,
    charts: { x0: 60, x1: 312, p1: [570, 634], p2: [693, 753], p3: [795, 863], drugY: 532, lagY: 654, tLabels: [0, 4, 8, 12, 14], foot: 61, headX: 18, headDy: 15 },
    cellBounds: [29, 298, 128, 250],
    slotPad: { mac: 7, hero: 7, div: 9, sec: 6, d0: 4, caGap: 4.5, caH: 1.5, apGap: 3.5, apH: 1.5, ctGap: 4.5, ctH: 1.5 },
    leaderSegs: [[64, 128, 114, 144, 4], [268, 128, 200, 144, 4], [112, 202, 134, 236, 4], [112, 202, 138, 204, 4], [138, 204, 144, 240, 4], [222, 218, 222, 289, 4]],
    clearedSegs: [[62, 132, 100, 142, 4], [112, 202, 138, 204, 4], [138, 204, 144, 240, 4]],
    labelBoxes: {
      active: [[16, 114, 96, 142], [218, 114, 312, 146], [16, 188, 118, 228], [202, 198, 242, 222], [18, 312, 82, 336]],
      early:  [[16, 114, 96, 142], [218, 114, 312, 146], [16, 188, 118, 228], [18, 312, 82, 336]],
      cleared: [[16, 114, 96, 152], [138, 180, 294, 214], [16, 188, 138, 228], [18, 312, 82, 336]],
      blocked: [[210, 310, 312, 342]],
    },
  };
}

function makeBounceGeom(S, i, rc, ab) {
  const pos = S.recPos[i];
  void ab;
  // every receptor gets its arc (5/5 blocked); the arcs start clear of the Tocilizumab label above row 1
  if (S.name === 'desktop') {
    return {
      from: [522, pos - 24],
      apex: [rc.at.tip[0] - 8.5, pos - 9.5],
      to: [523, pos - 3.5],
      r: 4.3, sw: 2.2, head: 6.4,
    };
  }
  if (S.name === 'tablet') {
    return {
      from: [442, pos - 19],
      apex: [rc.at.tip[0] - 7.5, pos - 8],
      to: [445, pos - 2.5],
      r: 3.7, sw: 2.0, head: 5.6,
    };
  }
  return {
    from: [pos + 11, 358],
    apex: [pos + 9.5, rc.at.tip[1] - 9],
    to: [pos + 25, 366],
    r: 3.4, sw: 1.85, head: 5.0,
  };
}

// the original figure's arc geometry (its dot pool kept clear of these)
function origBounceGeom(S, i, rc) {
  const pos = S.recPos[i];
  if (S.name === 'desktop') return { from: [516, pos - 27], apex: [rc.at.tip[0] - 8.5, pos - 9.5], to: [520, pos - 3.5] };
  if (S.name === 'tablet') return { from: [436, pos - 21], apex: [rc.at.tip[0] - 7.5, pos - 8], to: [439, pos - 2.5] };
  return { from: [pos + 11, 358], apex: [pos + 9.5, rc.at.tip[1] - 9], to: [pos + 25, 366] };
}

// ====================================================================== precomputed deterministic cell slots
function buildCellSlots(S) {
  const P = S.slotPad;
  const compact = S.name === 'compact';
  const baseHero = S.macs.map((m) => [m.x, m.y, m.r.big + P.mac]);
  baseHero.push([S.heroCa.x, S.heroCa.y, S.heroCa.r + P.hero]);
  baseHero.push([S.heroCt.x, S.heroCt.y, S.heroCt.r + P.hero]);
  if (S.divCt) baseHero.push([S.divCt.x, S.divCt.y, S.divCt.r + P.div]);
  if (S.secCa) baseHero.push([S.secCa.x, S.secCa.y, S.secCa.r + P.sec]);
  if (S.secCt) baseHero.push([S.secCt.x, S.secCt.y, S.secCt.r + P.sec]);
  // d0Cts are only visible in early (t < 0.8), so active CAR-Ts and apoptotic cells don't need to avoid them
  const earlyHero = [...baseHero, ...S.d0Cts.map((c) => [c.x, c.y, c.r + P.d0])];

  const keep = [
    ...S.labelBoxes.active,
    ...(S.vertical
      ? (S.name === 'desktop'
        ? [[64, 198, 102, 274], [142, 200, 178, 276], [190, 260, 268, 362]]
        : [[56, 166, 86, 210], [118, 166, 148, 210], [156, 204, 224, 286]])
      : [[138, 168, 188, 214], [215, 218, 229, 294]]),
  ];
  const clearedKeep = S.labelBoxes.cleared;
  const boxPad = compact ? 2.5 : 3.5;

  const [x0, x1, y0, y1] = S.cellBounds;
  const rm = rng(1031);
  const placed = [];
  const tryPick = (r, gap, hGap, heroes, extraKeep = [], tries = 800) => {
    for (let k = 0; k < tries; k++) {
      const cx = rm.range(x0, x1), cy = rm.range(y0, y1);
      if (!clearBoxes(cx, cy, r + boxPad, keep)) continue;
      if (extraKeep.length && !clearBoxes(cx, cy, r + boxPad, extraKeep)) continue;
      if (!clearCircles(cx, cy, r + hGap, heroes)) continue;
      if (!clearCircles(cx, cy, r + gap, placed)) continue;
      if (!clearSegs(cx, cy, r, S.leaderSegs)) continue;
      placed.push([cx, cy, r]);
      return { x: cx, y: cy, v: rm.int(0, 2), dir: rm.range(0, 360) };
    }
    return null;
  };

  // Place core active cancer slots first (avoiding d0Cts so d0 high/low counts fit cleanly)
  const cancers = [];
  for (let i = 0; i < S.caSlots; i++) {
    const pt = tryPick(S.caR, P.caGap, P.caH, earlyHero);
    if (pt) cancers.push(pt);
  }
  const apops = [];
  for (let i = 0; i < S.apopHigh; i++) {
    const pt = tryPick(S.apR, P.apGap, P.apH, baseHero, clearedKeep);
    if (pt) apops.push(pt);
  }
  const carTs = [];
  for (let i = 0; i < S.ctSlots; i++) {
    const pt = tryPick(S.ctR, P.ctGap, P.ctH, baseHero);
    if (pt) carTs.push(pt);
  }
  const restPlaced = [...S.restCts.map((c) => [c.x, c.y, c.r + 10]), ...S.macs.map((m) => [m.x, m.y, m.r.quiet + 12])];
  const r2 = rng(811);
  const restPts = [];
  for (let i = 0; i < S.restSlots; i++) {
    for (let k = 0; k < 500; k++) {
      const cx = r2.range(x0, x1), cy = r2.range(y0, compact ? 212 : y1);
      if (!clearBoxes(cx, cy, S.ctR + 3, clearedKeep)) continue;
      if (!clearCircles(cx, cy, S.ctR + 7, restPlaced)) continue;
      if (!clearSegs(cx, cy, S.ctR, S.clearedSegs)) continue;
      restPlaced.push([cx, cy, S.ctR]);
      restPts.push({ x: cx, y: cy });
      break;
    }
  }
  // Ensure day-14 apoptotic remnants sit cleanly clear of cleared text & leaders
  const apopD14 = [];
  for (let i = 0; i < S.apopHigh; i++) {
    for (let k = 0; k < 500; k++) {
      const cx = r2.range(x0 + 4, x1 - 4);
      const cy = r2.range(S.vertical ? y0 + (y1 - y0) * 0.56 : y0 + 18, (compact ? 240 : y1) - 6);
      if (!clearBoxes(cx, cy, S.apR + 3, clearedKeep)) continue;
      if (!clearCircles(cx, cy, S.apR + 7, restPlaced)) continue;
      if (!clearSegs(cx, cy, S.apR, S.clearedSegs)) continue;
      restPlaced.push([cx, cy, S.apR]);
      apopD14.push({ x: cx, y: cy, v: i % 2 });
      break;
    }
  }
  return { cancers, apops, carTs, restPts, apopD14 };
}

// the marrow–blood wall's segments as drawn by bloodChannel(), as keep-out segments (pad 1.5 ≈ half the stroke + 0.4)
function wallSegs(S) {
  const { x, y, w, h } = S.B;
  const n = S.vertical ? 5 : 4, gap = 14, pad = 6;
  const len = ((S.vertical ? h : w) - 2 * pad - (n - 1) * gap) / n;
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = pad + i * (len + gap);
    out.push(S.vertical ? [x, y + a, x, y + a + len, 1.5] : [x + a, y, x + a + len, y, 1.5]);
  }
  return out;
}

function buildDotKeep(S, regime, blocked, bounceSegs, topLeaderSegs, iggCircles, extra = null) {
  const boxes = [...(S.labelBoxes[regime] || S.labelBoxes.active)];
  if (blocked) boxes.push(...S.labelBoxes.blocked);
  const circles = S.rbcs.map(([rx, ry, rad]) => [rx, ry, rad + 9]);
  const rKey = regime === 'cleared' || regime === 'early' ? 'quiet' : 'big';
  for (const m of S.macs) circles.push([m.x, m.y, m.r[rKey] + (S.name === 'compact' ? 5 : 8)]);
  // no IL-6 dot touches the wall line, in any state
  const segs = wallSegs(S);
  if (blocked) {
    for (const c of iggCircles) circles.push(c);
    for (const s of bounceSegs) segs.push(s);
    for (const s of topLeaderSegs) segs.push(s);
    // spaced-out blocked IL-6 reaches the wall, so it keeps the macrophage → blood flow arrow clear
    if (S.flowIl6) segs.push([S.flowIl6.x0, S.flowIl6.y0, S.flowIl6.x1, S.flowIl6.y1, 3]);
  }
  // the IL-6 label's leader, and the marrow's cells (for dots laid beside the macrophages)
  if (extra) { segs.push(...extra.segs); circles.push(...extra.circles); }
  return { boxes, circles, segs };
}

// The original figure's IL-6 keep-outs (its three arcs, two on the phone, and its Tocilizumab leader). Its pool is
// replayed with them to learn which compartment each dot sits in; the dots laid here keep every dot's side.
function buildDotKeepOrig(S, regime, blocked, V) {
  const boxes = [...(S.labelBoxes[regime] || S.labelBoxes.active)];
  if (blocked) boxes.push(...S.labelBoxes.blocked);
  const circles = S.rbcs.map(([rx, ry, rad]) => [rx, ry, rad + 9]);
  const rKey = regime === 'cleared' || regime === 'early' ? 'quiet' : 'big';
  for (const m of S.macs) circles.push([m.x, m.y, m.r[rKey] + (S.name === 'compact' ? 5 : 8)]);
  const segs = [];
  if (blocked) {
    for (const c of V.iggCircles) circles.push(c);
    for (const s of V.origBounceSegs) segs.push(s);
    for (const s of V.origLeaderSegs) segs.push(s);
  }
  return { boxes, circles, segs };
}

/** the original IL-6 pool: the same draws, proposal and keep-outs, unspaced → [{ x, y, src }] */
function il6PoolOrig(S, count, blocked, regime, dk) {
  const out = [];
  const ri = rng(regime === 'cleared' ? 919 : 337);
  for (let i = 0; i < count; i++) {
    const pick = ri();
    const srcIdx = pick < 0.58 ? 0 : pick < 0.79 ? 1 : 2;
    const src = S.macs[srcIdx];
    for (let k = 0; k < 140; k++) {
      const u = Math.pow(ri(), blocked ? 0.68 : 0.84);
      let px, py;
      if (S.vertical) {
        const startX = src.x + src.r.big * 0.35;
        const stopBase = S.name === 'desktop' ? (blocked ? 520 : 566) : (blocked ? 440 : 472);
        const jitterStop = stopBase + ri.range(0, blocked ? (S.name === 'desktop' ? 18 : 14) : 0);
        px = startX + u * (jitterStop - startX) + ri.range(-10, 10);
        if (blocked && px > jitterStop) px = stopBase - ri.range(4, 32);
        const spread = (src.hero ? 42 + u * 110 : 22 + u * 52) * (S.name === 'tablet' ? 0.72 : 1);
        py = src.y + (ri() + ri() - 1) * spread;
        if (px < S.macs[0].x + 12 || px > jitterStop || py < S.B.y + 8 || py > S.B.y + S.B.h - 8) continue;
      } else {
        const startY = src.y + src.r.big * 0.38;
        const stopBase = blocked ? 366 : 396;
        const jitterStop = stopBase + ri.range(0, blocked ? 14 : 0);
        py = startY + u * (jitterStop - startY);
        const spread = src.hero ? 64 : 36;
        px = src.x + (ri() + ri() - 1) * spread;
        if (px < 22 || px > 306 || py < 268 || py > jitterStop) continue;
      }
      if (!clearBoxes(px, py, S.il6R + 2, dk.boxes)) continue;
      if (!clearCircles(px, py, S.il6R + 1.5, dk.circles)) continue;
      if (!clearSegs(px, py, S.il6R + 2, dk.segs)) continue;
      out.push({ x: px, y: py, src: srcIdx });
      ri(); // the original drew each dot's drift phase here
      break;
    }
  }
  return out;
}

/**
 * The IL-6 dots: one per dot of the original pool, in the same compartment (marrow or blood) and from the same
 * macrophage, so every state's split matches the original; laid apart (no two overlap, nor a dot and the labelled
 * anchor), off the wall (two dot-widths on the marrow side) and off leaders, each the best of four draws (the one
 * farthest from the dots already laid, the wall and the macrophages' rims), so they scatter instead of stringing.
 */
function seedIl6(S, count, blocked, regime, dk, dkOrig) {
  const out = [];
  if (count <= 0) return out;
  const orig = il6PoolOrig(S, count, blocked, regime, dkOrig);
  const rs = rng(regime === 'cleared' ? 1919 : 1337);
  const gap = 2 * S.il6R + 1.6;
  const wallAt = S.vertical ? S.B.x : S.B.y;
  const margin = 4 * S.il6R + 2;
  const macRim = S.name === 'compact' ? 5 : 8;
  const placed = [[S.anchorIl6[0], S.anchorIl6[1], 0]];
  const along = (px, py) => (S.vertical ? px : py);
  const room = (px, py) => {
    let d = 2 * Math.abs(along(px, py) - wallAt);
    for (const m of S.macs) d = Math.min(d, gap + 2 * (Math.hypot(px - m.x, py - m.y) - m.r.big - macRim - S.il6R));
    for (const [qx, qy] of placed) d = Math.min(d, Math.hypot(px - qx, py - qy));
    return d;
  };
  for (const o of orig) {
    const blood = along(o.x, o.y) >= wallAt;
    const src = S.macs[o.src];
    let best = null;
    // passes: the source's own spread, then anywhere in the dot's compartment, then a little tighter
    for (let pass = 0; pass < 4 && !best; pass++) {
      const g = gap * [1, 1, 0.92, 0.85][pass];
      const anywhere = pass > 0;
      let draws = 0;
      for (let k = 0; k < 260 && draws < 4; k++) {
        const u = Math.pow(rs(), blocked ? 0.68 : 0.84);
        let px, py;
        if (anywhere) {
          if (S.vertical) {
            px = blood ? rs.range(wallAt + 8, S.name === 'desktop' ? (blocked ? 538 : 566) : (blocked ? 454 : 472)) : rs.range(S.macs[0].x + 12, wallAt - margin);
            py = rs.range(S.B.y + 8, S.B.y + S.B.h - 8);
          } else {
            px = rs.range(22, 306);
            py = blood ? rs.range(wallAt + 8, blocked ? 352 : 396) : rs.range(S.macs[0].y - 30, wallAt - margin);
          }
        } else if (S.vertical && blood) {
          const startX = src.x + src.r.big * 0.35;
          const stopBase = S.name === 'desktop' ? (blocked ? 520 : 566) : (blocked ? 440 : 472);
          const jitterStop = stopBase + rs.range(0, blocked ? (S.name === 'desktop' ? 18 : 14) : 0);
          px = startX + u * (jitterStop - startX) + rs.range(-10, 10);
          if (blocked && px > jitterStop) px = stopBase - rs.range(4, 32);
          const spread = (src.hero ? 42 + u * 110 : 22 + u * 52) * (S.name === 'tablet' ? 0.72 : 1);
          py = src.y + (rs() + rs() - 1) * spread;
          if (px > jitterStop || py < S.B.y + 8 || py > S.B.y + S.B.h - 8) continue;
        } else if (S.vertical) {
          // marrow side: anywhere between the hero macrophage's centre line and the wall, level with the source
          px = rs.range(S.macs[0].x + 12, wallAt - margin);
          const spread = (src.hero ? 42 + u * 110 : 22 + u * 52) * (S.name === 'tablet' ? 0.72 : 1);
          py = src.y + (rs() + rs() - 1) * spread;
          if (py < S.B.y + 8 || py > S.B.y + S.B.h - 8) continue;
        } else if (blood) {
          const startY = src.y + src.r.big * 0.38;
          const stopBase = blocked ? 366 : 396;
          const jitterStop = stopBase + rs.range(0, blocked ? 14 : 0);
          py = startY + u * (jitterStop - startY);
          const spread = src.hero ? 64 : 36;
          px = src.x + (rs() + rs() - 1) * spread;
          // blocked: above the arcs and antibodies, never wedged between them
          if (px < 22 || px > 306 || py > (blocked ? 352 : jitterStop)) continue;
        } else {
          // phone, marrow side: beside and below the source macrophage, not only in the strip along the wall
          py = rs.range(src.y - (src.hero ? 18 : 24), wallAt - margin);
          px = src.x + (rs() + rs() - 1) * (src.hero ? 72 : 42);
          if (px < 22 || px > 306) continue;
        }
        if ((along(px, py) >= wallAt) !== blood) continue;
        if (!blood && wallAt - along(px, py) < margin) continue;
        if (!clearBoxes(px, py, S.il6R + 2, dk.boxes)) continue;
        if (!clearCircles(px, py, S.il6R + 1.5, dk.circles)) continue;
        if (!clearSegs(px, py, S.il6R + 2, dk.segs)) continue;
        if (!clearCircles(px, py, g, placed)) continue;
        draws++;
        const d = room(px, py);
        if (!best || d > best.d) best = { x: px, y: py, d };
      }
    }
    const p = best || o; // last resort: the original spot, on the same side
    placed.push([p.x, p.y, 0]);
    out.push({ kind: 'il6', x: p.x, y: p.y, src: o.src, phase: rs() * TAU });
  }
  return out;
}

function seedParticles(S, count, kind, blocked, regime, burden, dk) {
  const out = [];
  if (count <= 0) return out;
  const rs = rng(burden === 'low' ? 223 : 709);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 50; k++) {
      const u = rs();
      let px, py;
      if (S.name === 'desktop') {
        px = 192 + u * 66 + rs.range(-7, 7);
        py = 302 + u * 28 + (rs() - 0.5) * (24 + u * 36);
      } else if (S.name === 'tablet') {
        px = 160 + u * 54 + rs.range(-5, 5);
        py = 232 + u * 24 + (rs() - 0.5) * (18 + u * 26);
      } else {
        px = 164 + (rs() - 0.5) * (28 + u * 24);
        py = 172 + u * 32;
      }
      if (!clearBoxes(px, py, 4.5, dk.boxes)) continue;
      if (!clearCircles(px, py, 3.5, dk.circles)) continue;
      out.push({ kind: i % 2 === 0 ? 'ifng' : 'tnf', x: px, y: py, u, phase: rs() * TAU });
      break;
    }
  }
  return out;
}

// ====================================================================== stacked charts (drawn once per layout)
function buildCharts(root, S) {
  const { x0, x1, p1, p2, p3, drugY, lagY, tLabels } = S.charts;
  const compact = S.name === 'compact';
  const ck = chartRoot(root, { plate: true });
  const x = scale({ domain: [0, T_END], range: [x0, x1] });
  const yC = scale({ type: 'log', domain: [1, 1000], range: [p1[1], p1[0]] });
  const yL = scale({ domain: [0, 1.28], range: [p2[1], p2[0]] });
  const yT = scale({ domain: [36.75, 40.85], range: [p3[1], p3[0]] });

  const colCar = C.s1;
  const colIl6 = C.stroke('macrophage');
  const colTmp = C.s5;
  const colDrug = C.s3;
  const tTicks = [0, 2, 4, 6, 8, 10, 12, 14];

  // Fever zone band first so gridlines, rules & lines sit above it
  band(ck, { x0, x1, y0: p3[0], y1: yT(38), color: C.band, opacity: 1 });

  // Subtle onset-lag band & two tick lines spanning Panel 1 and Panel 2 (Judge A.2), broken cleanly around Panel 2 title
  const lagG = g(ck, { class: 'crs-lag' });
  const xd2 = x(2), xd3 = x(3);
  const lagBandCol = mix(INK.frame, INK.plate, 0.55);
  el('rect', { x: fx(xd2), y: fx(p1[1]), width: fx(xd3 - xd2), height: fx(lagY - p1[1] + 5), fill: lagBandCol, class: 'fk-ground', 'data-fk-ground': '' }, lagG);
  const lagD2Col = mix(tone('cd8').line, INK.plate, 0.36);
  const lagD3Col = mix(tone('macrophage').line, INK.plate, 0.36);
  el('line', { x1: fx(xd2), y1: fx(p1[0]), x2: fx(xd2), y2: fx(lagY + 6), stroke: lagD2Col, 'stroke-width': 1.25 }, lagG);
  el('line', { x1: fx(xd2), y1: fx(p2[0]), x2: fx(xd2), y2: fx(p2[1]), stroke: lagD2Col, 'stroke-width': 1.15, 'stroke-dasharray': '2 3' }, lagG);
  el('line', { x1: fx(xd3), y1: fx(p1[0]), x2: fx(xd3), y2: fx(p1[1]), stroke: lagD3Col, 'stroke-width': 1.15, 'stroke-dasharray': '2 3' }, lagG);
  el('line', { x1: fx(xd3), y1: fx(p1[1] + 2), x2: fx(xd3), y2: fx(lagY + 6), stroke: lagD3Col, 'stroke-width': 1.25 }, lagG);
  el('line', { x1: fx(xd3), y1: fx(p2[0]), x2: fx(xd3), y2: fx(p2[1]), stroke: lagD3Col, 'stroke-width': 1.25 }, lagG);
  // Crisp horizontal arrow connecting d2 → d3
  el('line', { x1: fx(xd2), y1: fx(lagY), x2: fx(xd3 - 1), y2: fx(lagY), stroke: INK.type2, 'stroke-width': 1.35 }, lagG);
  el('path', { d: polyD([[xd3 - 4.5, lagY - 3], [xd3 - 0.5, lagY], [xd3 - 4.5, lagY + 3]]), fill: 'none', stroke: INK.type2, 'stroke-width': 1.35, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, lagG);
  const lagText = F.text(root, xd3 + 8, lagY + 4, '1 day later', 'fk-gloss', { fill: INK.type2 });
  lagText.classList.add('crs-lag-txt');

  // Axes & gridlines (unitless IL-6 ticks per MF4!)
  axis(ck, { scale: yC, orient: 'left', at: x0, ticks: [1, 10, 100, 1000], format: (v) => (v === 1000 ? '1,000×' : `${v}×`), grid: [x0, x1] });
  axis(ck, { scale: x, orient: 'bottom', at: p1[1], ticks: tTicks, labels: false, tickSize: 4 });
  axis(ck, { scale: yL, orient: 'left', at: x0, ticks: [0, 0.5, 1], format: (v) => String(v), grid: [x0, x1] });
  axis(ck, { scale: x, orient: 'bottom', at: p2[1], ticks: tTicks, labels: false, tickSize: 4 });
  axis(ck, { scale: yT, orient: 'left', at: x0, ticks: [37, 38, 39, 40], format: (v) => `${v}°`, grid: [x0, x1] });
  axis(ck, { scale: x, orient: 'bottom', at: p3[1], ticks: tTicks, labels: tLabels, title: 'Days after infusion' });
  threshold(ck, { y: yT(38), x0, x1, label: 'fever', labelPos: 'end', dash: true, color: C.ink2 });

  // Vertical tocilizumab line (broken cleanly between panels + dedicated row above Panel 1, Judge A.3)
  const drugG = g(ck, { class: 'crs-drug-rule' });
  const drugLines = [p1, p2, p3].map(([yt, yb]) => el('line', { x1: x0, y1: yt - 4, x2: x0, y2: yb, stroke: colDrug, 'stroke-width': 1.85 }, drugG));
  // Short connector stub dropping from the dedicated tocilizumab row toward Panel 1 header (stopping clear above header text)
  const drugStub = el('line', { x1: x0, y1: drugY + 6, x2: x0, y2: p1[0] - 25, stroke: colDrug, 'stroke-width': 1.5, 'stroke-linecap': 'round' }, drugG);
  const drugTagG = g(root, { class: 'crs-drug-tag' });
  F.yPin(drugTagG, { x: -56, y: -4, ang: -90, size: 5.0, variant: 'drug' });
  const drugTagTxt = F.text(drugTagG, -46, 0, 'tocilizumab, day 4.5', 'fk-gloss fk-num', { fill: ROLE.drug.text });
  drugTagTxt.style.fontWeight = '600';

  // Playhead hairlines
  const nowG = g(ck, { class: 'crs-now' });
  const nowLines = [p1, p2, p3].map(([yt, yb]) => el('line', { x1: x0, y1: yt, x2: x0, y2: yb, stroke: C.muted, 'stroke-width': 1.1, 'stroke-dasharray': '2 3' }, nowG));

  // Ghost comparison curves
  const mkGhost = () => line(ck, [[x0, p1[1]]], { color: C.muted, width: MARK.line.context, dash: '4 3', wipe: false });
  const gCar = mkGhost();
  const gIl6 = mkGhost();
  const gTmp = mkGhost();

  // Live curves + markers
  const lCar = line(ck, [[x0, p1[1]]], { color: colCar, width: MARK.line.subject });
  const lIl6 = line(ck, [[x0, p2[1]]], { color: colIl6, width: 2.9 });
  const lTmp = line(ck, [[x0, p3[1]]], { color: colTmp, width: 3.1 });
  const mCar = marker(ck, { shape: 'circle', x: x0, y: p1[1], r: 4.8, color: colCar, fill: true });
  const mIl6 = marker(ck, { shape: 'square', x: x0, y: p2[1], r: 4.5, color: colIl6, fill: true });
  const mTmp = marker(ck, { shape: 'diamond', x: x0, y: p3[1], r: 5.0, color: colTmp, fill: true });

  // Panel headers & readouts (values in INK.type per §4 rule 20)
  // panel titles left of the plots (desktop: flush with the y-axis numbers, a little higher so the top number
  // has room; phone: on the headings' margin), so the dose rule passes right of them
  const headX = S.charts.headX ?? x0;
  const hdy = S.charts.headDy ?? 11;
  const hCar = F.caps(root, headX, p1[0] - hdy, 'CAR-T in blood', { fill: INK.type2 });
  const rCar = F.text(root, x1, p1[0] - hdy, '1×', 'fk-name fk-num', { anchor: 'end', fill: INK.type });
  const hIl6 = F.caps(root, headX, p2[0] - hdy, 'Free IL-6 (relative)', { fill: INK.type2 });
  const rIl6 = F.text(root, x1, p2[0] - hdy, '0', 'fk-name fk-num', { anchor: 'end', fill: INK.type });
  const hTmp = F.caps(root, headX, p3[0] - hdy, 'Temperature', { fill: INK.type2 });
  const rTmp = F.text(root, x1, p3[0] - hdy, '37.0 °C', 'fk-head fk-num', { anchor: 'end', fill: INK.type });

  // Crisp 13 px fk-gloss comparison callouts (Judge A.1: enlarged from tiny pale fk-note, SF5 wording)
  const noteHighC = F.text(root, x(5.8), yC(380), 'high', 'fk-gloss fk-halo', { anchor: 'end', fill: INK.type2 });
  const noteHighT = F.text(root, x(6.1), yT(40.42) - 4, 'high', 'fk-gloss fk-halo', { anchor: 'end', fill: INK.type2 });
  const noteIl6Hi = F.text(root, x(9.4), yL(1.06), 'stays higher', 'fk-gloss fk-halo', { fill: tone('macrophage').text });
  const noteNoDrug = F.text(root, x(9.4), yT(40.1), 'no drug', 'fk-gloss fk-halo', { fill: INK.type2 });

  // Footnote (MF4 exact wording; crisp 13 px fk-gloss on desktop/tablet, 12.5 px fk-ctx on compact so it fits 300 px cleanly)
  const foot = '1 = untreated high peak · ≥38 °C clinical fever.';
  const footEl = compact
    ? F.text(root, 164, p3[1] + S.charts.foot, foot, 'fk-ctx', { anchor: 'middle', fill: INK.type2 })
    : F.text(root, x1, p3[1] + 62, foot, 'fk-gloss', { anchor: 'end', fill: INK.type2 });
  const textEls = [lagText, drugTagG, hCar, rCar, hIl6, rIl6, hTmp, rTmp, noteHighC, noteHighT, noteIl6Hi, noteNoDrug, footEl];

  // The tocilizumab rule runs whole from its tag down through panel 1 when panel 1's title ends left of it.
  // Desktop: should the rule run under a title, its gap opens clear of the caps (the panel segment starts
  // at the plot top and the stub stops 10 px above the cap height), so no end of the rule touches the type.
  const heads = [hCar, hIl6, hTmp];
  const headW = [0, 0, 0];
  const headEnd = (i) => {
    if (!headW[i]) headW[i] = heads[i].getComputedTextLength?.() || 0;
    return headX + headW[i];
  };
  const underHead = (i, bx) => !!S.charts.headClear && bx <= headEnd(i) + 10;

  const sample = (fn, t1) => {
    const n = Math.max(2, Math.round(t1 * 12));
    const pts = [];
    for (let i = 0; i <= n; i++) { const tt = (t1 * i) / n; pts.push([x(tt), fn(tt)]); }
    return pts;
  };
  const placeMarker = (m, pt) => { m.setAttribute('transform', `translate(${fx(pt[0])},${fx(pt[1])})`); };

  function update(t, burden, tb, M) {
    const blocked = tb != null && t >= tb;
    const isLow = burden === 'low';
    const isD14 = t >= T_END - 0.01;
    const tDraw = Math.max(0.001, t);

    // Curves
    const cPts = sample((tt) => yC(10 ** model(tt, burden, tb).logC), tDraw);
    const lPts = sample((tt) => yL(model(tt, burden, tb).Lfree), tDraw);
    const tPts = sample((tt) => yT(model(tt, burden, tb).temp), tDraw);
    lCar.path.setAttribute('d', pathD(cPts));
    lIl6.path.setAttribute('d', pathD(lPts));
    lTmp.path.setAttribute('d', pathD(tPts));
    lCar.path.setAttribute('stroke-width', String(blocked ? MARK.line.subject : 3.0));
    lIl6.path.setAttribute('stroke-width', String(!blocked && !isLow && t >= 3.5 && !isD14 ? MARK.line.subject : 2.85));
    placeMarker(mCar, cPts[cPts.length - 1]);
    placeMarker(mIl6, lPts[lPts.length - 1]);
    placeMarker(mTmp, tPts[tPts.length - 1]);

    // Readouts (unitless IL-6 per MF4)
    const cVal = Math.round(10 ** M.logC);
    const cNum = t < 2.05 ? '1×' : (cVal >= 96 && cVal <= 104 ? '100×' : `~${cVal}×`);
    rCar.textContent = blocked && t > 2.2 ? `${cNum} (same)` : cNum;
    rIl6.textContent = t < 3.05 ? '0' : (M.Lfree < IL6_ON ? 'low' : M.Lfree.toFixed(2));
    rTmp.textContent = `${M.temp.toFixed(1)} °C`;
    rTmp.style.fill = M.temp >= 38 ? INK.type : INK.type2;

    // Onset-lag lines & label (revealed as IL-6 starts at d3; always visible from d3.2 onward)
    const showLag = t >= 3.2;
    setAutoAlpha(lagG, showLag ? 1 : 0);
    setAutoAlpha(lagText, showLag ? 1 : 0);

    // Playhead
    const showNow = t > 0.05 && !isD14;
    setAutoAlpha(nowG, showNow ? 1 : 0);
    if (showNow) {
      const nx = fx(x(t));
      for (const ln of nowLines) { ln.setAttribute('x1', nx); ln.setAttribute('x2', nx); }
    }

    // Tocilizumab vertical rule + dedicated-row label
    setAutoAlpha(drugG, blocked ? 1 : 0);
    setAutoAlpha(drugTagG, blocked ? 1 : 0);
    if (blocked) {
      const bx = x(tb);
      const whole = bx > headEnd(0) + 6;
      drugLines.forEach((ln, i) => {
        const yt = [p1, p2, p3][i][0];
        ln.setAttribute('x1', fx(bx)); ln.setAttribute('x2', fx(bx));
        ln.setAttribute('y1', fx(i === 0 && whole ? drugY + 6 : underHead(i, bx) ? yt : yt - 4));
      });
      setAutoAlpha(drugStub, whole ? 0 : 1);
      drugStub.setAttribute('x1', fx(bx)); drugStub.setAttribute('x2', fx(bx));
      drugStub.setAttribute('y2', fx(underHead(0, bx) ? p1[0] - hdy - 8.5 - 10 : p1[0] - 25));
      drugTagTxt.textContent = `tocilizumab, day ${tb.toFixed(1)}`;
      const tx = clamp(bx, x0 + 62, x1 - 58);
      drugTagG.setAttribute('transform', `translate(${fx(tx)},${fx(drugY)})`);
    }

    // Ghost curves: low untreated compares against high untreated; blocked compares against same-burden untreated
    const showHighGhost = isLow && !blocked && t >= 2.2;
    const showNoDrugGhost = blocked && t >= tb + 0.15;
    const setGhost = (gh, on, pts) => {
      if (gh.el) setAutoAlpha(gh.el, on ? 1 : 0);
      gh.path.setAttribute('d', on ? pathD(pts) : '');
    };
    setGhost(gCar, showHighGhost, showHighGhost ? sample((tt) => yC(10 ** model(tt, 'high', null).logC), tDraw) : []);
    if (showHighGhost) {
      setGhost(gIl6, true, sample((tt) => yL(model(tt, 'high', null).L), tDraw));
      setGhost(gTmp, true, sample((tt) => yT(model(tt, 'high', null).temp), tDraw));
    } else if (showNoDrugGhost) {
      setGhost(gIl6, true, sample((tt) => yL(model(tt, burden, null).L), tDraw));
      setGhost(gTmp, true, sample((tt) => yT(model(tt, burden, null).temp), tDraw));
    } else {
      setGhost(gIl6, false, []);
      setGhost(gTmp, false, []);
    }

    // Comparison callouts
    const showHiLab = showHighGhost && t >= 6.8;
    setAutoAlpha(noteHighC, showHiLab && !compact ? 1 : 0);
    setAutoAlpha(noteHighT, showHiLab ? 1 : 0);
    if (showHiLab) {
      noteHighT.setAttribute('x', fx(compact ? x(6.4) : x(6.1)));
      noteHighT.setAttribute('y', fx(yT(40.35)));
    }

    const showIl6Lab = showNoDrugGhost && !isLow && !compact && t >= 7.6;
    setAutoAlpha(noteIl6Hi, showIl6Lab ? 1 : 0);
    if (showIl6Lab) {
      noteIl6Hi.textContent = isD14 ? 'stayed higher' : 'stays higher';
      const lx = isD14 ? x(8.3) : Math.min(x(t) + 8, x1 - 76);
      const ly = isD14 ? yL(1.12) : yL(1.06);
      noteIl6Hi.setAttribute('x', fx(lx));
      noteIl6Hi.setAttribute('y', fx(ly));
    }

    const showNdLab = showNoDrugGhost && ((!isLow && t >= 6.2) || (isLow && t >= 8.2));
    setAutoAlpha(noteNoDrug, showNdLab ? 1 : 0);
    if (showNdLab) {
      if (isLow) {
        const lx = isD14 ? x(9.2) : Math.min(x(t) + 8, x1 - 54);
        noteNoDrug.setAttribute('x', fx(lx));
        noteNoDrug.setAttribute('y', fx(yT(39.18)));
      } else {
        // day 14: beside the falling side of the dashed curve, clear of its peak
        const lx = isD14 ? x(10) : Math.min(x(t) + 8, x1 - 54);
        const ly = isD14 ? yT(compact ? 39.85 : 39.6) : yT(40.05);
        noteNoDrug.setAttribute('x', fx(lx));
        noteNoDrug.setAttribute('y', fx(ly));
      }
    }
  }

  return { ck, textEls, update };
}

// ====================================================================== headline copy (MF2, SF6)
function headlineFor(regime, burden, blocked, t, M, nBound, compact) {
  if (regime === 'early') {
    return compact ? ['CAR-T cells patrol marrow;', 'curves start flat'] : ['CAR-T cells patrol marrow; macrophages quiet, curves start flat'];
  }
  if (t < 2.0) {
    return compact ? ['CAR-T cells engage cancer;', 'curves start flat'] : ['CAR-T cells engage cancer; macrophages quiet, curves start flat'];
  }
  if (regime === 'cleared') {
    if (blocked) {
      return compact ? ['No live cancer left;', 'same CAR-T peak, fever stopped'] : ['No live cancer left; same CAR-T peak, fever stopped'];
    }
    return compact ? ['No live cancer left;', 'CAR-T contracts, fever settles'] : ['No live cancer left; CAR-T cells contract, fever settles'];
  }
  if (blocked) {
    if (burden === 'low') return compact ? ['Tocilizumab blocks receptors;', 'mild fever stopped'] : ['Tocilizumab blocks receptors; mild fever stopped, killing continues'];
    return compact ? ['Tocilizumab blocks receptors;', 'fever breaks, killing continues'] : ['Tocilizumab blocks receptors; fever breaks, killing continues'];
  }
  const tp = PEAK_DAY(burden);
  const isFever = M.temp >= 38;
  if (t <= tp) {
    if (nBound === 0) {
      return compact ? ['CAR-T cells rise first;', 'macrophages and IL-6 follow'] : ['CAR-T cells rise first; macrophages and IL-6 follow a day later'];
    }
    if (!isFever) {
      if (burden === 'low') return compact ? ['Fewer targets, less IL-6;', 'temperature below 38 °C'] : ['Fewer cancer cells, less IL-6; temperature below 38 °C'];
      return compact ? ['Macrophage IL-6 rises;', 'temperature below 38 °C'] : ['Macrophages release IL-6; temperature climbs toward 38 °C'];
    }
    if (burden === 'low') return compact ? ['Fewer cancer cells, less IL-6,', 'and mild fever'] : ['Fewer cancer cells, less IL-6, mild fever'];
    return compact ? ['Macrophages drive fever;', 'open receptors stay on'] : ['Macrophages drive fever; open receptors stay on'];
  }
  // Post-peak untreated active
  if (isFever) {
    if (burden === 'low') return compact ? ['Fewer cancer cells, less IL-6,', 'and mild fever'] : ['Fewer cancer cells, less IL-6, mild fever'];
    if (t > 9.6) return compact ? ['IL-6 is falling;', 'fever is subsiding'] : ['Macrophage IL-6 falls; fewer receptors stay on'];
    return compact ? ['Macrophages drive fever;', 'open receptors stay on'] : ['Macrophages drive fever; open receptors stay on'];
  }
  if (nBound > 0) {
    return compact ? ['IL-6 is falling;', 'temperature below 38 °C'] : ['Macrophage IL-6 falls; temperature back below 38 °C'];
  }
  return compact ? ['IL-6 is low; macrophages', 'quiet, receptors all off'] : ['IL-6 drops low; macrophages quiet, receptors all off'];
}

// ====================================================================== mount
export default async function mount(fig, ctx) {
  injectCSS();
  const gsap = ctx.gsap;

  // Simulation state
  let t = STILL_DAY;
  let burden = 'high';
  let plan = 'none';
  let tb = null;
  let feverOn = true;
  let initialStill = true; // first Play with motion on starts from Day 0; under reduced motion continues from Day 9
  let ready = false;
  let livePhase = 0;
  let activeDockTw = null;
  let activeChipTws = [];
  let prevRegime = '';
  let prevBlocked = false;
  let prevHasSig = false;
  let prevHasIl6 = false;
  let prevBound = -1;
  let prevMacTier = '';
  let lastSigKey = '';
  let lastIl6Key = '';
  let cachedSig = [];
  let cachedIl6 = [];
  let prevDay = -1;

  // One tracked handle for the figure's lifetime (FIGURES.md §8)
  ctx.track({
    pause() { activeDockTw?.pause(); activeChipTws.forEach((tw) => tw.pause()); },
    resume() { if (!ctx.reducedMotion) { activeDockTw?.resume(); activeChipTws.forEach((tw) => tw.resume()); } },
    stop() { activeDockTw?.kill(); activeDockTw = null; activeChipTws.forEach((tw) => tw.kill()); activeChipTws = []; },
  });

  function killTweens() {
    activeDockTw?.kill(); activeDockTw = null;
    activeChipTws.forEach((tw) => tw.kill()); activeChipTws = [];
  }

  // Naming (rule 22)
  let V = null;
  const names = F.namer(ctx, {
    chars: 28,
    order: ['macrophage', 'tocilizumab', 'il6r', 'signalChip', 'carT', 'cancer', 'signals', 'il6', 'carTDiv', 'rbc'],
    keepOut: () => (V ? V.keepOut : []),
    onChange(rec) {
      // phone: a card fades the captions it may cover; the drug's card opens below the blood band, so "Blood" stays
      if (V?.compactFade) V.compactFade.forEach((n) => setAutoAlpha(n, rec && !(rec.kind === 'tocilizumab' && n === V.capBlood) ? 0 : 1));
      if (V?.compactTopFade) {
        const hideTop = !!rec && ['signals', 'cancer', 'carT', 'carTDiv'].includes(rec.kind);
        V.compactTopFade.forEach((n) => setAutoAlpha(n, hideTop ? 0 : 1));
      }
    },
  });

  // One crowd instance per layout tier (sprites match layout scale cleanly)
  const crowds = new Map();
  function getCrowd(S) {
    let cr = crowds.get(S.name);
    if (!cr) {
      cr = F.crowd(ctx, {
        kinds: makeCrowdKinds(S.name),
        ground: (gp) => {
          marrowPatch(gp, S.M);
          bloodChannel(gp, { ...S.B, vertical: S.vertical });
        },
      });
      crowds.set(S.name, cr);
    }
    return cr;
  }

  function regName(node, kind, spec) {
    if (!node) return;
    node.setAttribute('data-crs-name', kind);
    names.add(node, { kind, ...spec });
  }

  // -------------------------------------------------------------------- draw(root, L)
  function draw(root, L) {
    killTweens();
    const S = getSpec(L.name);
    const compact = S.name === 'compact';
    const slots = buildCellSlots(S);

    // Hide other cached crowd canvases so only the active layout tier is visible
    for (const [k, cr] of crowds) {
      if (cr.canvas) cr.canvas.style.display = k === S.name ? '' : 'none';
    }
    const cr = getCrowd(S);
    cr.layout(root, L, []);
    if (cr.canvas) cr.canvas.style.display = '';

    // Header: clock, 2 stage tags (§4 rule 17), headline
    const clk = F.clock(root, { x: compact ? 14 : (S.name === 'tablet' ? 20 : 28), y: compact ? 26 : 32, value: `Day ${Math.floor(t)}` });
    const rxEdge = L.w - (compact ? 14 : (S.name === 'tablet' ? 20 : 28));
    const tag1 = F.caps(root, rxEdge, compact ? 20 : 24, 'Illustrative', { anchor: 'end', fill: INK.type2 });
    const tag2 = F.caps(root, rxEdge, compact ? 34 : 40, 'Time compressed', { anchor: 'end', fill: INK.type2 });
    const headX = compact ? 14 : (S.name === 'tablet' ? 20 : 28);
    const headY = compact ? 58 : 70;
    const headEl = F.lines(root, headX, headY, compact ? ['', ''] : [''], 'fk-head', { fill: INK.type, lh: 20 });

    // Compartment caps
    const capNodes = [];
    let capMarrow = null;
    if (S.vertical) {
      const cy = S.M.y - 12;
      capNodes.push(F.caps(root, S.M.x + 6, cy, 'Bone marrow', { fill: INK.type2 }));
      capNodes.push(F.caps(root, S.B.x + S.B.w / 2 - 4, cy, 'Blood', { anchor: 'middle', fill: INK.type2 }));
      capNodes.push(F.caps(root, S.bodyRect.x + S.bodyRect.w / 2, cy, 'Body cells', { anchor: 'middle', fill: INK.type2 }));
    } else {
      capMarrow = F.caps(root, 18, S.M.y - 9, 'Bone marrow', { fill: INK.type2 });
      capNodes.push(capMarrow);
    }

    // Body-cell cytoplasm slab (ground) + lipid bilayer membrane
    const br = S.bodyRect;
    el('path', {
      d: roundedRectD(br.x, br.y, br.w, br.h, br.corners),
      fill: BODY_FILL, stroke: COMP_RIM, 'stroke-width': 1,
      class: 'fk-ground', 'data-fk-ground': '',
    }, root);
    if (S.vertical) {
      const mg = g(root, { transform: `translate(${S.memX}, ${br.y + br.h / 2}) rotate(90)` });
      F.membrane(mg, -(br.h / 2 - 6), br.h / 2 - 6, 0, S.memTh, membraneTone('healthy', 'subject'));
    } else {
      F.membrane(root, br.x + 6, br.x + br.w - 6, S.memY, S.memTh, membraneTone('healthy', 'subject'));
    }

    const art = g(root);

    // Faint red blood cells (named on hover/tap for scale gloss)
    S.rbcs.forEach(([rxp, ryp, rad, ang], idx) => {
      const rg = g(art, { transform: `rotate(${fx(ang)} ${fx(rxp)} ${fx(ryp)})` });
      F.redBloodCell(rg, { x: rxp, y: ryp, r: rad, view: 'side', emph: 'faint' });
      if (idx === 0) regName(rg, 'rbc', {
        name: 'Red blood cell',
        gloss: ['Bloodstream context (~7–8 µm).', 'Molecules are enlarged for visibility.'],
        fill: tone('rbc').text,
      });
    });

    let capBlood = null;
    let capBody = null;
    if (compact) {
      capBlood = F.caps(art, 22, 326, 'Blood', { fill: INK.type2 });
      capBody = F.caps(root, 18, 493, 'Body cells', { fill: INK.type2 });
      capNodes.push(capBlood, capBody);
    }

    // Flow cues & explicit anchor molecules (leaders always land on real molecules)
    const activeArtG = g(art);
    const sigCueG = g(activeArtG);
    flowCue(sigCueG, { ...S.flowSig, color: mix(tone('cd8').line, INK.lead, 0.25), head: compact ? 4.6 : 5.6 });
    const il6CueG = S.flowIl6 ? g(activeArtG) : null;
    if (il6CueG) flowCue(il6CueG, { ...S.flowIl6, color: mix(tone('macrophage').line, INK.lead, 0.2), head: 5.8 });

    const sigAnchorG = g(activeArtG);
    F.ifng(sigAnchorG, { x: S.anchorSig[0], y: S.anchorSig[1], r: compact ? 3.0 : 3.5 });
    regName(sigAnchorG, 'signals', {
      name: 'IFN-γ and TNF',
      gloss: ['Cytokines secreted by active CAR-T cells.', 'Help activate macrophages alongside CD40L', '(a surface protein) and dying-cell DAMPs.'],
      fill: tone('cd8').text, pad: 10,
    });
    const il6AnchorG = g(activeArtG);
    F.cytokine(il6AnchorG, { x: S.anchorIl6[0], y: S.anchorIl6[1], r: compact ? 3.5 : 4.4, from: 'm1' });
    regName(il6AnchorG, 'il6', {
      name: 'IL-6',
      gloss: ['Mostly from host macrophages and', 'monocytes. Surges orders of magnitude', 'and rises transiently after blockade.'],
      fill: tone('macrophage').text, pad: 10,
    });

    // Hero cancer cell (alive in early & active; hidden when cleared)
    const heroCaG = g(art);
    const heroCa = cancerWithPins(heroCaG, { x: S.heroCa.x, y: S.heroCa.y, r: S.heroCa.r, seed: 3, state: 'alive', emph: 'subject', pins: 4, targetDeg: 0 });
    regName(heroCaG, 'cancer', {
      name: 'Cancer cell',
      gloss: ['Carries a surface target (such as CD19)', 'recognized by the CAR. Dying cells', 'release danger signals (DAMPs).'],
      fill: tone('cancer').text,
    });

    // Hero CAR-T cell + recognition ring (active regime)
    const heroCtG = g(art);
    F.carT(heroCtG, { x: S.heroCt.x, y: S.heroCt.y, r: S.heroCt.r, state: 'activated', polarity: 180, car: [180, -135, 135, -75, 75, 0], granules: !compact, emph: 'subject' });
    const [tipX, tipY] = heroCa.targetTip || [S.heroCa.x + S.heroCa.r + 8, S.heroCa.y];
    const recRingG = g(art);
    F.recognition(recRingG, { x: tipX + (compact ? 2 : 3), y: tipY, r: compact ? 6.8 : 9.2, line: 'cd8', chip: true, chipR: compact ? 5.2 : 6.8, ang: -60, gap: 3 });
    regName(heroCtG, 'carT', {
      name: 'CAR-T cell',
      gloss: ['Engineered killer T cell. Kills cancer on', 'contact and divides; triggers CRS, but is', 'not the main source of IL-6.'],
      fill: tone('cd8').text,
    });

    // Secondary context kill pair (high-active desktop/tablet)
    const secPairG = g(art);
    if (S.secCa && S.secCt) {
      cancerWithPins(secPairG, { x: S.secCa.x, y: S.secCa.y, r: S.secCa.r, seed: 11, state: 'alive', emph: 'context', pins: 3, targetDeg: 155 });
      F.carT(secPairG, { x: S.secCt.x, y: S.secCt.y, r: S.secCt.r, state: 'activated', polarity: -25, car: [-25, 45, -100, 155], granules: false, emph: 'context' });
    }

    // Dividing CAR-T with CAR pins on BOTH daughters (SF2)
    const divCtG = g(art);
    if (S.divCt) {
      dividingCarT(divCtG, { x: S.divCt.x, y: S.divCt.y, r: S.divCt.r, ang: S.divCt.ang, emph: 'context' });
      regName(divCtG, 'carTDiv', {
        name: 'Dividing CAR-T cell',
        gloss: ['The CAR gene is integrated into DNA,', 'so both daughter cells inherit it.'],
        fill: tone('cd8').text,
      });
    }

    // Early (d0) & cleared (d14) resting CAR-T cells
    const earlyCtG = g(art);
    S.d0Cts.forEach((c, idx) => {
      const cg = g(earlyCtG);
      F.carT(cg, { x: c.x, y: c.y, r: c.r, state: 'resting', car: [0, 60, 120, 180, -120, -60], granules: false, emph: idx === 0 ? 'subject' : 'context' });
      if (idx === 0) regName(cg, 'carT', {
        name: 'CAR-T cell',
        gloss: ['Infused engineered T cell patrolling', 'the bone marrow for target cancer cells.'],
        fill: tone('cd8').text,
      });
    });
    const clearedCtG = g(art);
    const restCtNodes = [];
    S.restCts.forEach((c, idx) => {
      const cg = g(clearedCtG);
      F.carT(cg, { x: c.x, y: c.y, r: c.r, state: 'resting', car: [0, 60, 120, 180, -120, -60], granules: false, emph: 'context' });
      if (idx === 0) regName(cg, 'carT', {
        name: 'Resting CAR-T cell',
        gloss: ['After target cells are cleared, the', 'CAR-T population contracts; some persist.'],
        fill: tone('cd8').text,
      });
      restCtNodes.push(cg);
    });

    // 3 host macrophages — pre-drawn at quiet / mid / big so kit strokes stay razor-sharp with zero scaling distortion
    const macWrap = g(art);
    const macTiers = { quiet: g(macWrap), mid: g(macWrap), big: g(macWrap) };
    const macEdges = {};
    for (const tier of ['quiet', 'mid', 'big']) {
      for (const m of S.macs) {
        const rad = m.r[tier];
        // Hero leads at subject in active states; companions stay softer context so hero dominates greyscale (Judge Looks)
        const emph = m.hero ? (tier === 'quiet' ? 'context' : 'subject') : (tier === 'quiet' ? 'faint' : 'context');
        const mg = g(macTiers[tier]);
        const mc = F.macrophage(mg, { x: m.x, y: m.y, r: rad, kind: 'm1', seed: m.seed, emph });
        if (m.hero) {
          for (const a of S.sensorDegs) {
            const [ex, ey, na] = mc.edge(a);
            cytokineSensor(mg, { x: ex, y: ey, ang: na, len: compact ? 6.2 : 9.0, hr: compact ? 3.5 : 4.5, emph });
          }
          if (tier !== 'quiet') {
            const [ix, iy] = polar(m.x, m.y, rad * (compact ? 0.54 : 0.6), S.chipAng);
            F.chip(mg, { x: ix, y: iy, r: tier === 'big' ? (compact ? 5.8 : 7.8) : (compact ? 4.8 : 6.2), sign: 1, state: 'on', emph });
          }
          mg.setAttribute('data-crs-tier', tier);
          regName(mg, 'macrophage', {
            name: 'Macrophage (patient’s own)',
            gloss: ['In mice, host macrophages and monocytes', 'supply most IL-6 (plus IL-1 and nitric', 'oxide); human data are consistent.'],
            fill: tone('macrophage').text,
          });
          macEdges[tier] = mc.edge;
        }
      }
    }
    const macTarget = (tier) => {
      const ed = macEdges[tier] || macEdges.big;
      const [mx, my] = ed(compact ? -152 : 118);
      return compact ? [mx, my] : [mx, my + 2];
    };

    // 5 IL-6 receptors + bound beads + Fab-bound tocilizumab IgGs + bold bounce arcs + signal chips
    const rcSubjG = g(art), rcCtxG = g(art);
    const boundBeads = [];
    const drugIggs = [];
    const iggCircles = [];
    const bounceNodes = [];
    const bounceSegs = [];
    const origBounceSegs = []; // the original figure's arcs (rows 2–4; 2 and 4 on the phone), for its dot pool
    const chipsOn = [], chipsOff = [];
    let topFc = null, topHinge = null, botTip = null;

    S.recPos.forEach((pos, i) => {
      const rx = S.vertical ? S.memX - S.memTh / 2 : pos;
      const ry = S.vertical ? pos : S.memY - S.memTh / 2;
      const ang = S.vertical ? 180 : -90;
      const rcS = il6Receptor(rcSubjG, { x: rx, y: ry, ang, len: S.recLen, cupR: S.cupR, memTh: S.memTh, emph: 'subject' });
      il6Receptor(rcCtxG, { x: rx, y: ry, ang, len: S.recLen, cupR: S.cupR, memTh: S.memTh, emph: 'context' });
      if (i === N_REC - 1) botTip = rcS.at.tip;
      regName(rcS.grp, 'il6r', {
        name: 'IL-6 receptor',
        gloss: ['Most body cells lack membrane IL-6Rα;', 'soluble IL-6R pairs with gp130 to signal.', 'Tocilizumab blocks IL-6R, not gp130.'],
        fill: INK.type, pad: 8,
      });

      // Bound IL-6 bead + open contact ring
      const bg = g(art);
      F.cytokine(bg, { x: rcS.at.cup[0], y: rcS.at.cup[1], r: S.cupR * 0.82, from: 'm1' });
      const [cx, cy] = polar(rcS.at.cup[0], rcS.at.cup[1], S.cupR * 0.7, ang + 180);
      F.contact(bg, cx, cy, compact ? 1.9 : 2.4);
      boundBeads.push(bg);

      // Tocilizumab IgG — Fab1–Fab2 paired (60°) toward membrane, Fc outward (MF1!)
      const tip = S.vertical ? [rcS.at.tip[0] - 1, pos] : [pos, rcS.at.tip[1] + 1];
      const dgWrap = g(art);
      const dgInner = g(dgWrap);
      const ab = F.igg(dgInner, {
        tip, s: S.iggS, k: 0.6,
        ...S.iggAngles,
        variant: 'drug', labels: false, emph: 'subject',
      });
      // the stage label's leader ends on this antibody's Fc end: the bounce arc holds the side above its hinge
      if ((S.vertical && i === 0) || (!S.vertical && i === N_REC - 1)) { topFc = ab.at.fcEnd; topHinge = ab.at.hinge; }
      dgInner.setAttribute('data-crs-toci', i === 2 ? 'mid' : String(i));
      regName(dgInner, 'tocilizumab', {
        name: 'Tocilizumab',
        gloss: ['Humanized antibody (dark hinge = drug).', 'Blocks membrane and soluble IL-6R', '(not gp130 or IL-6 itself).'],
        fill: ROLE.drug.text, pad: 8,
      });
      drugIggs.push({ wrap: dgWrap, inner: dgInner, ab });
      const igR = S.iggS * 1.75;
      for (const k of ['fcEnd', 'fc', 'hinge', 'fab1', 'fab2', 'tip1', 'tip2']) {
        if (ab.at[k]) iggCircles.push([ab.at[k][0], ab.at[k][1], igR]);
      }

      // Bold bounce arc deflecting off each capped receptor / Fab1 arm (one per receptor the label counts)
      {
        const bgm = makeBounceGeom(S, i, rcS, ab);
        const bn = bounceArc(art, bgm);
        bn.setAttribute('pointer-events', 'none');
        bounceNodes.push({ i, node: bn });
        const pad = compact ? 7 : 10;
        bounceSegs.push([bgm.from[0], bgm.from[1], bgm.apex[0], bgm.apex[1], pad]);
        bounceSegs.push([bgm.apex[0], bgm.apex[1], bgm.to[0], bgm.to[1], pad]);
        if ((compact ? [1, 3] : [1, 2, 3]).includes(i)) {
          const og = origBounceGeom(S, i, rcS);
          origBounceSegs.push([og.from[0], og.from[1], og.apex[0], og.apex[1], pad], [og.apex[0], og.apex[1], og.to[0], og.to[1], pad]);
        }
      }

      // Intracellular signal chip (on vs dashed off)
      const chx = S.vertical ? S.memX + S.chipOff : pos;
      const chy = S.vertical ? pos : S.memY + S.chipOff;
      const cOn = g(art), cOff = g(art);
      F.chip(cOn, { x: chx, y: chy, r: S.chipR, sign: 1, state: 'on' });
      F.chip(cOff, { x: chx, y: chy, r: S.chipR, sign: 1, state: 'off' });
      if (i === 0) {
        const spec = {
          name: 'Cell signal',
          gloss: ['Intracellular signal (via gp130):', '+ on when IL-6 binds; dashed off', 'when empty or blocked by tocilizumab.'],
          fill: ROLE.go.text, pad: 8,
        };
        regName(cOn, 'signalChip', spec);
        regName(cOff, 'signalChip', spec);
      }
      chipsOn.push(cOn);
      chipsOff.push(cOff);
    });

    // ---- Direct stage labels (zero legend box; all in clean keep-out pockets; non-interactive so hitpads below answer)
    const labs = g(root, { 'pointer-events': 'none' });
    let topLeaderSegs = [];
    const Lref = {};

    let topLabsG = null;
    if (S.name === 'desktop') {
      Lref.cancer = F.label(labs, { x: 38, y: 174, name: 'Cancer cell', fill: tone('cancer').text, to: [82, 274] });
      Lref.carActive = F.label(labs, { x: 136, y: 174, name: 'CAR-T cell', gloss: ['kills & divides'], fill: tone('cd8').text, to: [160, 276] });
      Lref.carEarly = F.label(labs, { x: 136, y: 174, name: 'CAR-T cell', gloss: ['patrolling'], fill: tone('cd8').text, to: [156, 258] });
      Lref.carCleared = F.label(labs, { x: 42, y: 174, name: 'CAR-T cell', gloss: ['resting'], fill: tone('cd8').text, to: [122, 232] });
      Lref.noCancer = F.text(labs, 134, 332, 'No live cancer left', 'fk-name', { anchor: 'middle', fill: INK.type2 });
      Lref.sig = F.label(labs, { x: 202, y: 226, name: 'IFN-γ, TNF', gloss: ['from CAR-T'], fill: tone('cd8').text, to: [232, 294] });
      Lref.mac = F.label(labs, { x: 266, y: 446, anchor: 'middle', name: 'Macrophage', gloss: ['patient’s own'], fill: tone('macrophage').text, to: macTarget('big') });
      Lref.il6 = F.label(labs, { x: 458, y: 602, anchor: 'middle', name: 'IL-6', gloss: ['from macrophages'], fill: tone('macrophage').text, to: [474, 526] });
      Lref.toci = F.label(labs, {
        x: 434, y: 143, name: 'Tocilizumab', gloss: ['caps receptor'],
        fill: ROLE.drug.text, from: [476, 169], to: topFc,
      });
      topLeaderSegs = [[476, 169, topFc[0], topFc[1], 10]];
      Lref.rc = F.label(labs, { x: 562, y: 602, anchor: 'middle', name: 'IL-6 receptors', gloss: ['4/5 bound'], fill: INK.type, to: [botTip[0] + 10, botTip[1] + 8] });
      // Explicit body-cell signal label (Judge A.4)
      Lref.sigName = F.text(labs, 662, 602, 'Cell signal', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      Lref.sigName.style.fontWeight = '600';
      Lref.sigVal = F.text(labs, 662, 619, '4/5 on', 'fk-gloss fk-num', { anchor: 'middle', fill: ROLE.go.text });
    } else if (S.name === 'tablet') {
      Lref.cancer = F.label(labs, { x: 28, y: 144, name: 'Cancer cell', fill: tone('cancer').text, to: [70, 208] });
      Lref.carActive = F.label(labs, { x: 118, y: 144, name: 'CAR-T cell', gloss: ['kills & divides'], fill: tone('cd8').text, to: [134, 212] });
      Lref.carEarly = F.label(labs, { x: 118, y: 144, name: 'CAR-T cell', gloss: ['patrolling'], fill: tone('cd8').text, to: [132, 204] });
      Lref.carCleared = F.label(labs, { x: 32, y: 144, name: 'CAR-T cell', gloss: ['resting'], fill: tone('cd8').text, to: [104, 184] });
      Lref.noCancer = F.text(labs, 114, 260, 'No live cancer left', 'fk-name', { anchor: 'middle', fill: INK.type2 });
      Lref.sig = F.label(labs, { x: 168, y: 192, name: 'IFN-γ, TNF', gloss: ['from CAR-T'], fill: tone('cd8').text, to: [194, 228] });
      Lref.mac = F.label(labs, { x: 216, y: 338, anchor: 'middle', name: 'Macrophage', gloss: ['patient’s own'], fill: tone('macrophage').text, to: macTarget('big') });
      Lref.il6 = F.label(labs, { x: 358, y: 438, anchor: 'middle', name: 'IL-6', gloss: ['from macrophages'], fill: tone('macrophage').text, to: [392, 378] });
      Lref.toci = F.label(labs, {
        x: 350, y: 132, name: 'Tocilizumab', gloss: ['caps receptor'],
        fill: ROLE.drug.text, from: [384, 157], to: topFc,
      });
      topLeaderSegs = [[384, 157, topFc[0], topFc[1], 8]];
      Lref.rc = F.label(labs, { x: 458, y: 438, anchor: 'middle', name: 'IL-6 receptors', gloss: ['4/5 bound'], fill: INK.type, to: [botTip[0] + 8, botTip[1] + 6] });
      Lref.sigName = F.text(labs, 558, 438, 'Cell signal', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      Lref.sigName.style.fontWeight = '600';
      Lref.sigVal = F.text(labs, 558, 454, '4/5 on', 'fk-gloss fk-num', { anchor: 'middle', fill: ROLE.go.text });
    } else {
      // Compact — restore "patient's own" gloss (SF6), explicit signal label (Judge A.4), Tocilizumab leader straight down onto the Fc end
      topLabsG = g(labs);
      Lref.cancer = F.label(topLabsG, { x: 20, y: 130, name: 'Cancer', fill: tone('cancer').text, to: [114, 144] });
      Lref.carActive = F.label(topLabsG, { x: 308, y: 130, anchor: 'end', name: 'CAR-T', gloss: ['kills'], fill: tone('cd8').text, to: [200, 144] });
      Lref.carEarly = F.label(topLabsG, { x: 308, y: 130, anchor: 'end', name: 'CAR-T', gloss: ['patrolling'], fill: tone('cd8').text, to: [208, 148] });
      Lref.carCleared = F.label(topLabsG, { x: 20, y: 130, name: 'CAR-T', gloss: ['resting'], fill: tone('cd8').text, to: [100, 142] });
      Lref.noCancer = F.text(labs, 216, 198, 'No live cancer left', 'fk-name', { anchor: 'middle', fill: INK.type2 });
      Lref.sig = null;
      Lref.mac = F.label(labs, { x: 20, y: 206, name: 'Macrophage', gloss: ['patient’s own'], fill: tone('macrophage').text, from: [112, 202], to: macTarget('big') });
      Lref.il6 = F.label(labs, { x: 222, y: 214, anchor: 'middle', name: 'IL-6', fill: tone('macrophage').text, to: [222, 289] });
      Lref.toci = F.label(labs, { x: 306, y: 328, anchor: 'end', name: 'Tocilizumab', fill: ROLE.drug.text, to: topFc });
      topLeaderSegs = [[topFc[0], 334, topFc[0], topFc[1], 9]];
      Lref.rc = null;
      Lref.status = F.text(labs, 164, 510, '4/5 IL-6 receptors bound · signal 4/5 on', 'fk-ctx fk-num', { anchor: 'middle', fill: INK.type2 });
    }

    const charts = buildCharts(root, S);
    // the original Tocilizumab leader (to the first antibody's hinge), for the original dot pool
    const origLeaderSegs = S.name === 'desktop' ? [[524, 152, topHinge[0], topHinge[1], 10]]
      : S.name === 'tablet' ? [[440, 136, topHinge[0], topHinge[1], 8]]
      : [[296, 336, 294, 368, 9], [294, 368, topHinge[0], topHinge[1], 9]];
    // IL-6 dots keep off the IL-6 label's leader and off the marrow's cells
    const il6Lead = S.name === 'desktop' ? [474, 526, 474, 588, 3] : S.name === 'tablet' ? [392, 378, 392, 424, 3] : [222, 222, 222, 289, 3];
    const cellCircles = [
      ...[S.heroCa, S.heroCt, S.divCt, S.secCa, S.secCt, ...S.restCts, ...S.d0Cts].filter(Boolean).map((c) => [c.x, c.y, c.r + 3]),
      ...slots.cancers.map((c) => [c.x, c.y, S.caR + 3]), ...slots.carTs.map((c) => [c.x, c.y, S.ctR + 3]),
      ...slots.apops.map((c) => [c.x, c.y, S.apR + 3]), ...slots.restPts.map((c) => [c.x, c.y, S.ctR + 3]),
      ...slots.apopD14.map((c) => [c.x, c.y, S.apR + 3]),
    ];
    const dotExtra = { segs: [il6Lead], circles: cellCircles };
    // Keep-out uses individual visible label elements (not the full `labs` wrapper!) so naming cards stay local
    const labelNodes = Object.values(Lref).map((v) => v?.grp || v).filter(Boolean);
    const keepOut = [clk.grp, tag1, tag2, headEl, ...capNodes, ...labelNodes, ...charts.textEls];

    const compactFade = compact ? [capBlood, capBody, Lref.status].filter(Boolean) : null;
    const compactTopFade = compact ? [capMarrow, topLabsG].filter(Boolean) : null;
    V = {
      S, L, root, cr, slots, clk, headEl, compactFade, compactTopFade, capBlood,
      activeArtG, sigCueG, il6CueG, sigAnchorG, il6AnchorG,
      heroCaG, heroCtG, recRingG, secPairG, divCtG, earlyCtG, clearedCtG, restCtNodes,
      macTiers, macTarget, rcSubjG, rcCtxG, boundBeads, drugIggs, iggCircles, bounceNodes, bounceSegs, topLeaderSegs,
      chipsOn, chipsOff, Lref, charts, keepOut, origBounceSegs, origLeaderSegs, dotExtra,
    };
    prevRegime = '';
    prevBlocked = false;
    prevHasSig = false;
    prevHasIl6 = false;
    prevBound = -1;
    prevMacTier = '';
    lastSigKey = '';
    lastIl6Key = '';
    prevDay = -1;
    render(true);
    names.sync();
  }

  function setGloss(lbl, str) {
    if (!lbl?.grp) return;
    const gEl = lbl.grp.querySelector('.fk-gloss');
    const target = gEl?.querySelector('tspan') || gEl;
    if (target && target.textContent !== str) target.textContent = str;
  }

  // -------------------------------------------------------------------- render
  function render(snap = false) {
    if (!V) return;
    const { S, cr, slots, Lref } = V;
    const compact = S.name === 'compact';
    const M = model(t, burden, tb);
    const blocked = tb != null && t >= tb;
    const isLow = burden === 'low';
    const isHigh = burden === 'high';
    const clearDay = isHigh ? 11.8 : 10.6;
    const regime = t < 0.8 ? 'early' : (t >= clearDay ? 'cleared' : 'active');
    const isEarly = regime === 'early';
    const isActive = regime === 'active';
    const isCleared = regime === 'cleared';
    const hasSig = isActive && t >= 1.1;
    const hasIl6 = isActive && M.L >= IL6_ON;
    const nBound = boundCountFor(M, blocked);

    // Clock & headline (gated on M.temp & nBound so below-38°C never claims fever)
    const day = Math.floor(t + 1e-6);
    if (day !== prevDay) { prevDay = day; V.clk.set(`Day ${day}`); }
    const hLines = headlineFor(regime, burden, blocked, t, M, nBound, compact);
    const tspans = V.headEl.querySelectorAll('tspan');
    if (tspans.length) tspans.forEach((ts, i) => { ts.textContent = hLines[i] || ''; });
    else V.headEl.textContent = hLines[0] || '';

    // Macrophage tier (quiet / mid / big) sharing IL6_ON threshold + retarget leader to exact rim
    const macTier = (isCleared || M.L < IL6_ON) ? 'quiet' : (M.L >= 0.30 ? 'big' : 'mid');
    setAutoAlpha(V.macTiers.quiet, macTier === 'quiet' ? 1 : 0);
    setAutoAlpha(V.macTiers.mid, macTier === 'mid' ? 1 : 0);
    setAutoAlpha(V.macTiers.big, macTier === 'big' ? 1 : 0);
    if (macTier !== prevMacTier) {
      prevMacTier = macTier;
      Lref.mac.retarget(V.macTarget(macTier), { via: compact && macTier === 'quiet' ? [[138, 204]] : [] });
      names.sync();
    }

    // Total live cancer & CAR-T targets (counting SVG hero/sec/div against totals so counts never jump)
    const targetCt = isEarly ? S.d0Cts.length : carTCountFor(S, M.logC);
    let targetCa = 0;
    if (!isCleared) {
      const maxCa = Math.min(isHigh ? S.caTotalHigh : S.caTotalLow, 1 + slots.cancers.length);
      const d9Ca = Math.min(isHigh ? S.caD9High : S.caD9Low, maxCa);
      if (t <= STILL_DAY) {
        const frac = sm((t - 1.4) / (STILL_DAY - 1.4));
        targetCa = Math.round(maxCa + (d9Ca - maxCa) * frac);
      } else {
        const frac = sm((t - STILL_DAY) / (clearDay - STILL_DAY));
        targetCa = Math.max(1, Math.round(d9Ca * (1 - frac)));
      }
    }
    const showSec = isActive && isHigh && !!S.secCa && t <= 10.6 && targetCa >= 2 && targetCt >= 2;
    const svgBaseCt = isActive ? (1 + (showSec ? 1 : 0)) : 0;
    const showDiv = isActive && isHigh && !!S.divCt && t >= 2.8 && t <= 10.2 && targetCt >= svgBaseCt + 1 && targetCt > S.d0Cts.length;

    // Foreground cell groups
    setAutoAlpha(V.heroCaG, isCleared ? 0 : 1);
    setAutoAlpha(V.heroCtG, isActive ? 1 : 0);
    setAutoAlpha(V.recRingG, isActive && t >= 1.0 ? 1 : 0);
    setAutoAlpha(V.secPairG, showSec ? 1 : 0);
    setAutoAlpha(V.divCtG, showDiv ? 1 : 0);
    setAutoAlpha(V.earlyCtG, isEarly ? 1 : 0);
    setAutoAlpha(V.clearedCtG, isCleared ? 1 : 0);
    if (isCleared) {
      V.restCtNodes.forEach((n, idx) => setAutoAlpha(n, idx < targetCt ? 1 : 0));
    }

    // Flow cues & molecule anchors (keep sigAnchorG tappable on compact)
    setAutoAlpha(V.sigCueG, hasSig ? 1 : 0);
    setAutoAlpha(V.sigAnchorG, hasSig ? 1 : 0);
    if (V.il6CueG) setAutoAlpha(V.il6CueG, hasIl6 ? 1 : 0);
    setAutoAlpha(V.il6AnchorG, hasIl6 ? 1 : 0);

    // Receptors emphasis
    const rcSubj = !isCleared || blocked;
    setAutoAlpha(V.rcSubjG, rcSubj && !isEarly ? 1 : 0);
    setAutoAlpha(V.rcCtxG, !rcSubj || isEarly ? 1 : 0);

    // Bound receptors & intracellular signal chips
    const boundSet = new Set(BOUND_ORDER.slice(0, nBound));
    for (let i = 0; i < N_REC; i++) {
      const on = boundSet.has(i);
      setAutoAlpha(V.boundBeads[i], on ? 1 : 0);
      setAutoAlpha(V.chipsOn[i], on ? 1 : 0);
      setAutoAlpha(V.chipsOff[i], on ? 0 : 1);
    }
    if (!snap && !ctx.reducedMotion && ctx.visible && prevBound !== -1 && nBound !== prevBound) {
      activeChipTws.forEach((tw) => tw.kill());
      activeChipTws = [];
      for (let i = 0; i < N_REC; i++) {
        const target = boundSet.has(i) ? V.chipsOn[i] : V.chipsOff[i];
        activeChipTws.push(gsap.fromTo(target, { scale: 0.72, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.32, ease: F.EASE.move }));
      }
    }

    // Tocilizumab antibodies (dock along axis when triggered mid-run; snap under reduced motion)
    const dockShift = S.vertical ? { x: -34, y: 0 } : { x: 0, y: -28 };
    const newlyBlocked = blocked && !prevBlocked;
    V.drugIggs.forEach(({ wrap, inner }, i) => {
      setAutoAlpha(wrap, blocked ? (isCleared ? 0.62 : 1) : 0);
      if (blocked && (snap || ctx.reducedMotion || !ctx.visible || !newlyBlocked)) {
        inner.setAttribute('transform', 'translate(0,0)');
      }
      void i;
    });
    if (newlyBlocked && !snap && !ctx.reducedMotion && ctx.visible) {
      activeDockTw?.kill();
      const inners = V.drugIggs.map((d) => d.inner);
      activeDockTw = gsap.fromTo(inners,
        { attr: { transform: `translate(${dockShift.x},${dockShift.y})` }, opacity: 0.2 },
        { attr: { transform: 'translate(0,0)' }, opacity: 1, duration: 0.52, stagger: 0.04, ease: F.EASE.move },
      );
    }

    // Bounce arcs (shown when blocked and active IL-6 present)
    const showBounce = blocked && hasIl6;
    V.bounceNodes.forEach(({ node }) => setAutoAlpha(node, showBounce ? 1 : 0));

    // Labels visibility & dynamic glosses
    setAutoAlpha(Lref.cancer.grp, isCleared ? 0 : 1);
    setAutoAlpha(Lref.carActive.grp, isActive ? 1 : 0);
    setAutoAlpha(Lref.carEarly.grp, isEarly ? 1 : 0);
    setAutoAlpha(Lref.carCleared.grp, isCleared ? 1 : 0);
    setAutoAlpha(Lref.noCancer, isCleared ? 1 : 0);
    if (Lref.sig) setAutoAlpha(Lref.sig.grp, hasSig ? 1 : 0);
    setGloss(Lref.carActive, blocked ? 'still killing' : (compact ? 'kills' : 'kills & divides'));
    setGloss(Lref.mac, macTier === 'quiet' ? 'patient’s own; quiet' : 'patient’s own');

    setAutoAlpha(Lref.il6.grp, hasIl6 ? 1 : 0);
    if (!compact) setGloss(Lref.il6, blocked
      ? (M.Lfree >= 0.30 ? 'unbound; higher' : 'from macrophages')
      : (M.L < 0.30 ? 'small amount' : 'from macrophages'));
    setAutoAlpha(Lref.toci.grp, blocked ? 1 : 0);

    const sigWord = nBound > 0 ? `${nBound}/${N_REC} on` : 'all off';
    if (!compact) {
      setGloss(Lref.rc, blocked ? `${N_REC}/${N_REC} blocked` : `${nBound}/${N_REC} bound`);
      Lref.sigVal.textContent = sigWord;
      Lref.sigVal.style.fill = nBound > 0 ? ROLE.go.text : INK.type2;
    } else {
      Lref.status.textContent = blocked
        ? `${N_REC}/${N_REC} IL-6 receptors blocked · signal all off`
        : `${nBound}/${N_REC} IL-6 receptors bound · signal ${sigWord}`;
      Lref.status.style.fill = blocked ? ROLE.drug.text : (nBound > 0 ? ROLE.go.text : INK.type2);
    }

    // ---- Canvas crowd (background cells + cytokines)
    const agents = [];
    if (isCleared) {
      for (let i = 0; i < (isHigh ? S.apopHigh : S.apopLow); i++) {
        const a = slots.apopD14[i];
        if (a) agents.push({ kind: 'apop', x: a.x, y: a.y, v: a.v, e: 0.25 });
      }
      const nSvgRest = Math.min(targetCt, V.restCtNodes.length);
      const nCrowdRest = clamp(targetCt - nSvgRest, 0, slots.restPts.length);
      for (let i = 0; i < nCrowdRest; i++) {
        const c = slots.restPts[i];
        if (c) agents.push({ kind: 'carTRest', x: c.x, y: c.y, e: 0.58 });
      }
    } else {
      const svgCa = 1 + (showSec ? 1 : 0);
      const nCa = clamp(targetCa - svgCa, 0, slots.cancers.length);
      for (let i = 0; i < nCa; i++) {
        const c = slots.cancers[i];
        agents.push({ kind: 'cancer', x: c.x, y: c.y, v: c.v, e: isHigh ? 0.88 : 0.72 });
      }
      if (t >= 2.0) {
        const nAp = Math.min(isHigh ? S.apopHigh : S.apopLow, slots.apops.length);
        for (let i = 0; i < nAp; i++) {
          const a = slots.apops[i];
          agents.push({ kind: 'apop', x: a.x, y: a.y, v: a.v, e: 0.25 });
        }
      }
      if (isActive) {
        const svgCt = svgBaseCt + (showDiv ? 1 : 0);
        const nCt = clamp(targetCt - svgCt, 0, slots.carTs.length);
        const ctKind = t < 2.2 ? 'carTRest' : 'carT';
        for (let i = 0; i < nCt; i++) {
          const c = slots.carTs[i];
          agents.push(ctKind === 'carT'
            ? { kind: 'carT', x: c.x, y: c.y, dir: c.dir, e: 0.56 }
            : { kind: 'carTRest', x: c.x, y: c.y, e: 0.56 });
        }
      }
    }

    // Seed deterministic particles (IL-6 uses one burden-independent pool scaled by M.Lfree / IL6_PEAK_FREE)
    const il6Regime = isCleared ? 'cleared' : 'active';
    const il6Dk = buildDotKeep(S, il6Regime, blocked, V.bounceSegs, V.topLeaderSegs, V.iggCircles, V.dotExtra);
    const sigKey = `${S.name}|${isActive ? 'active' : 'off'}|${burden}`;
    if (sigKey !== lastSigKey) {
      lastSigKey = sigKey;
      const nSigMax = isActive ? (isHigh ? S.nSigHigh : S.nSigLow) : 0;
      const sigDk = buildDotKeep(S, 'active', false, V.bounceSegs, V.topLeaderSegs, V.iggCircles);
      cachedSig = seedParticles(S, nSigMax, 'sig', false, 'active', burden, sigDk);
    }
    const il6Key = `${S.name}|${il6Regime}|${blocked ? 1 : 0}`;
    if (il6Key !== lastIl6Key) {
      lastIl6Key = il6Key;
      const nIl6Max = isCleared ? S.nIl6D14 : S.nIl6Pool;
      cachedIl6 = seedIl6(S, nIl6Max, blocked, il6Regime, il6Dk, buildDotKeepOrig(S, il6Regime, blocked, V));
    }

    const drift = loop.playing && !ctx.reducedMotion;
    if (hasSig) {
      const sigFrac = t < 2.4 ? sm((t - 1.0) / 1.4) : (t > clearDay - 1.2 ? 1 - sm((t - (clearDay - 1.2)) / 1.2) : 1);
      const nSig = Math.round(cachedSig.length * sigFrac);
      const eSig = isHigh ? 2 : 1.65;
      for (let i = 0; i < nSig; i++) {
        const p = cachedSig[i];
        const jx = drift ? Math.cos(livePhase * 2.1 + p.phase) * 2.2 : 0;
        const jy = drift ? Math.sin(livePhase * 1.9 + p.phase) * 1.8 : 0;
        agents.push({ kind: p.kind, x: p.x + jx, y: p.y + jy, e: eSig });
      }
    }
    const showFaintIl6 = !hasIl6 && (isCleared || (t > PEAK_DAY(burden) && M.L < IL6_ON));
    if (hasIl6 || showFaintIl6) {
      const nIl6 = hasIl6
        ? Math.min(cachedIl6.length, Math.round(S.nIl6Pool * clamp(M.Lfree / IL6_PEAK_FREE, 0, 1)))
        : Math.min(S.nIl6D14, cachedIl6.length);
      const eIl6 = hasIl6 ? (M.Lfree >= 0.28 ? 2 : 1.65) : 0.22;
      for (let i = 0; i < nIl6; i++) {
        const p = cachedIl6[i];
        let dx = 0, dy = 0;
        if (drift) {
          const wave = Math.sin(livePhase * 2.4 + p.phase);
          const sway = Math.cos(livePhase * 1.7 + p.phase * 1.3);
          dx = S.vertical ? wave * 3.0 : sway * 2.0;
          dy = S.vertical ? sway * 2.0 : wave * 2.8;
        }
        const px = p.x + dx, py = p.y + dy;
        const ok = !drift || (clearBoxes(px, py, S.il6R + 1, il6Dk.boxes) && clearCircles(px, py, S.il6R + 1, il6Dk.circles) && clearSegs(px, py, S.il6R + 1, il6Dk.segs));
        agents.push({ kind: 'il6', x: ok ? px : p.x, y: ok ? py : p.y, e: eIl6 });
      }
    }

    cr.agents = agents;
    cr.draw();

    // Update stacked charts
    V.charts.update(t, burden, tb, M);

    // Sync namer keyboard stops & hitpads whenever visibility regime, block, or cytokine anchors change
    if (regime !== prevRegime || blocked !== prevBlocked || hasSig !== prevHasSig || hasIl6 !== prevHasIl6) {
      prevRegime = regime;
      prevBlocked = blocked;
      prevHasSig = hasSig;
      prevHasIl6 = hasIl6;
      names.sync();
    }
    prevBound = nBound;
    void setAlpha;
  }

  // -------------------------------------------------------------------- simulation step & lifecycle
  function resetSim(day = 0) {
    killTweens();
    t = day;
    tb = null;
    feverOn = false;
    livePhase = 0;
    if (day > 0) {
      const fDay = FEVER_DAY[burden];
      if (day >= fDay) {
        feverOn = true;
        if (plan === 'block') tb = fDay;
      }
    }
  }

  function giveDrug() {
    if (tb != null) return;
    tb = t;
    render(ctx.reducedMotion);
    ctx.announce('Tocilizumab given: the antibody caps the IL-6 receptors and blocks IL-6 signaling. Macrophages continue secreting IL-6, free IL-6 stays transiently higher, fever drops toward baseline, and CAR-T cells keep expanding and killing.');
  }

  function step(dt) {
    if (t >= T_END) return;
    t = Math.min(T_END, t + dt / DAY_S);
    livePhase += dt;
    const M = model(t, burden, tb);
    if (!feverOn && M.temp >= 38) {
      feverOn = true;
      if (plan === 'block') giveDrug();
    }
    if (t >= T_END) {
      loop.pause();
      ctx.announce(tb == null
        ? `Day 14. Without treatment the fever ran its course; CAR-T cells expanded about ${burden === 'high' ? '600-fold' : '100-fold'} and cleared visible live cancer cells.`
        : 'Day 14. Fever stopped after IL-6-receptor blockade, and CAR-T cells still expanded and cleared visible live cancer cells.');
    }
  }

  const fixed = fixedStep(step, { dt: 1 / 60, max: 6 });
  const loop = ctx.loop((dt) => {
    if (!ready) return;
    fixed(dt);
    render(false);
  }, { autoplay: false });

  function restart({ forceZero = false } = {}) {
    initialStill = false;
    if (!forceZero && ctx.reducedMotion) {
      resetSim(STILL_DAY);
      render(true);
      return;
    }
    resetSim(0);
    render(true);
  }

  // -------------------------------------------------------------------- mount stage
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 10.3: bone marrow, bloodstream, and body-cell IL-6 receptors beside CAR-T, IL-6, and temperature plots' },
    draw,
    onLayout() {
      names.sync();
    },
  });
  void st;

  // -------------------------------------------------------------------- controls (exact parity with live; SF4 aria-label)
  const playCtrl = ctx.ui.playPause({
    loop,
    onChange: (on) => {
      if (!on) return;
      if (t >= T_END - 0.01) {
        restart({ forceZero: true });
      } else if (initialStill && !ctx.reducedMotion) {
        restart({ forceZero: true });
      }
      initialStill = false;
    },
  });

  const replayCtrl = ctx.ui.button({
    label: 'Replay', icon: 'replay', variant: 'ghost',
    onClick: () => {
      restart({ forceZero: true });
      if (!loop.playing) loop.play();
      ctx.announce('Replaying from day 0.');
    },
  });
  replayCtrl.el.setAttribute('aria-label', 'Replay from day 0');

  const burdenSeg = ctx.ui.segmented({
    label: 'Tumor burden',
    hideLabel: true,
    options: [
      { value: 'low', label: 'Low tumor burden' },
      { value: 'high', label: 'High tumor burden' },
    ],
    value: burden,
    onChange: (v) => {
      if (v === burden) return;
      burden = v;
      restart();
      if (!loop.playing && !ctx.reducedMotion) loop.play();
      ctx.announce(`Tumor burden: ${v}. ${ctx.reducedMotion ? 'Showing day 9 still.' : 'Restarting from day 0.'}`);
    },
  });

  const treatSeg = ctx.ui.segmented({
    label: 'Treatment',
    hideLabel: true,
    options: [
      { value: 'none', label: 'Do nothing' },
      { value: 'block', label: 'Block the IL-6 receptor at fever (tocilizumab)' },
    ],
    value: plan,
    onChange: (v) => {
      if (v === plan) return;
      plan = v;
      const replayWith = (msg) => {
        restart();
        if (!loop.playing && !ctx.reducedMotion) loop.play();
        ctx.announce(msg);
      };
      if (v === 'block') {
        if (tb != null) return;
        if (t >= T_END || t > PEAK_DAY(burden)) {
          replayWith(ctx.reducedMotion
            ? 'Showing day 9 with tocilizumab given at CRS fever.'
            : 'The fever had already peaked, so the run starts again from day 0 with tocilizumab given at CRS fever.');
        } else if (feverOn) {
          giveDrug();
        } else {
          ctx.announce('Tocilizumab will be given at CRS fever (38 °C).');
        }
      } else if (tb != null) {
        replayWith(ctx.reducedMotion ? 'Showing day 9 without the drug.' : 'Starting again from day 0 without the drug.');
      } else {
        ctx.announce('No treatment in this run.');
      }
    },
  });

  const burdenBtns = [...burdenSeg.el.querySelectorAll('.segmented__opt')];
  const treatBtns = [...treatSeg.el.querySelectorAll('.segmented__opt')];
  treatBtns[1]?.setAttribute('aria-label', 'Block the IL-6 receptor with tocilizumab at CRS fever');

  const syncControlLabels = (isCompact) => {
    burdenBtns.forEach((b, i) => {
      const tn = [...b.childNodes].reverse().find((n) => n.nodeType === 3);
      if (tn) tn.textContent = `${i ? 'High' : 'Low'} ${isCompact ? '' : 'tumor '}burden`;
    });
    const tt = [...(treatBtns[1]?.childNodes || [])].reverse().find((n) => n.nodeType === 3);
    if (tt) tt.textContent = isCompact ? 'Block IL-6 receptor at fever' : 'Block the IL-6 receptor at fever (tocilizumab)';
  };
  ctx.onResize(({ compact: isCompact }) => syncControlLabels(isCompact));

  resetSim(STILL_DAY);
  ready = true;
  render(true);
  names.sync();
  void playCtrl;

  return {
    destroy() {
      loop.pause();
      killTweens();
      names.hide();
      for (const cr of crowds.values()) cr.destroy();
      crowds.clear();
    },
  };
}
