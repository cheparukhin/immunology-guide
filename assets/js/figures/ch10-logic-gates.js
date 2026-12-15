// ch10-logic-gates · Figure 10.4 "Giving a CAR-T cell a safety check" (Chapter 10, Cell Therapies).
//
// One idea: requiring two markers (A AND B) spares healthy lung sharing marker A, at the cost of
// escape when tumor cells drop marker B.
//   • Left (top on tablet/phone): organic lung tissue patch (fk-ground) with sand lung cells
//     (1–3 A squares, never B) surrounding a plum tumor nest (4 A squares + 3 B triangles; B-loss
//     strips only B, leaving 4 A squares), patrolled by Prussian CAR-T cells.
//   • Right (middle on tablet/phone): molecular loupe(s) at the fixed 18-nm two-slot synapse
//     showing *why* each rule fires (+) or stays off (dashed off-ring). Under A AND B (0% loss),
//     two stacked lenses on desktop (split magnifier on tablet/phone) show BOTH the tumor contact
//     (anti-A sensor → nuclear envelope + anti-B CAR gene + clock → surface anti-B CAR on B, +)
//     AND the healthy lung contact (sensor on A, no B → surface anti-B CAR off, spared).
//   • Bottom: tumor cells over time (shared/chart.js, plate style, no area fill) and two 6-segment
//     illustrative meters (no percentages). Under reduced motion, clearance states mark a snapshot
//     dot on the descending curve with a dashed tail to 0 and matching meter sliver so the readouts
//     never contradict the live cell being killed at the loupe.
//
// Kit requests (local Focus-grammar fallbacks below, zero hex):
//   - segmentMeter, activeCarTicks (shared concept with ch10-build-a-car)
//   - synNotchSensor, geneSwitchArc (with nuclear envelope arc), sensorPin, primingArc (solid track),
//     miniClock, tissueGround, inlineMarkerKey
import * as F from '../focus/index.js';
import { rng, fixedStep, spatialHash, walk, relax } from './shared/agents.js';
import { C, scale as ckScale, chartRoot, axis as ckAxis, pathD } from './shared/chart.js';

const ID = 'ch10-logic-gates';
const RUN_S = 46;
const ARM_PAUSE = 1.6;     // visible pause standing in for hours of anti-B CAR gene induction
const ARMED_FOR = 9.0;     // persistence window before induced anti-B CAR decays without re-priming
const TAU = Math.PI * 2;
const D2R = Math.PI / 180;

const {
  el, g, fx, uid, rrect, polyD, polar, solid, chain,
  caps, text, lines, label, badge, key: drawKey, chip, recognition,
  dnaRibbon, tile, membrane, synapseBands, loupe, magnifier,
  INK, ROLE, PALETTE, SYN, tone, membraneTone, mix, emphOpacity,
  clamp, lerp, setAutoAlpha,
} = F;

// Literal layouts (1 unit = 1 CSS px at narrowest width per tier) — parsed by build-content.mjs
const LAYOUTS = {
  desktop: { w: 1152, h: 672 },
  tablet:  { w: 600,  h: 704 },
  compact: { w: 328,  h: 780 },
};

const NOTE_A = 'How much healthy tissue is hit depends on how much antigen those cells carry.';
const NOTE_AND = 'Another vital organ carries B — attacking B alone is unsafe.';

const CSS = `
[data-figure="${ID}"] .lg-labels { transition: opacity 0.18s ease-out; }
[data-figure="${ID}"] .lg-labels.is-off { opacity: 0; visibility: hidden; }
[data-figure="${ID}"] .lg-footer {
  display: inline-block; margin: 0.65rem 0 0; padding: 0.45rem 0.85rem;
  border-radius: var(--r-md, 10px); background: var(--paper-2);
  box-shadow: inset 0 0 0 1px var(--rule);
  font: 500 var(--text-xs, 13px)/1.35 var(--font-ui); color: var(--ink-2);
}
[data-figure="${ID}"] .lg-footer b { color: var(--ink); font-weight: 650; }
[data-figure="${ID}"] .lg-hint {
  flex-basis: 100%; margin: 0.15rem 0 0;
  font: 400 var(--text-xs, 13px)/1.4 var(--font-ui); color: var(--ink-3);
}
[data-figure="${ID}"] .lg-hint[hidden] { display: none; }
[data-figure="${ID}"] .slider.is-disabled > :not(.slider__value) { opacity: 0.52; }
[data-figure="${ID}"] .slider.is-disabled .slider__value { color: var(--ink-2); }
[data-figure="${ID}"].is-compact .fig__controls { gap: 0.5rem 0.6rem; }
[data-figure="${ID}"].is-compact .fig__controls .segmented { flex: 1 1 100%; display: grid; grid-template-columns: 1fr; }
[data-figure="${ID}"].is-compact .fig__controls .segmented__track { display: grid; grid-template-columns: repeat(2, 1fr); }
[data-figure="${ID}"].is-compact .fig__controls .segmented__opt { justify-content: center; }
[data-figure="${ID}"].is-compact .fig__controls .slider { flex: 1 1 100%; }
@media (prefers-reduced-motion: reduce) {
  [data-figure="${ID}"] .lg-labels { transition: none; }
}
`;

function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// ====================================================================== local Focus parts (kit grammar)

function segmentMeter(p, { x, y, w, h = 19, count = 6, gap = 6, role = 'plum', title = null } = {}) {
  const grp = g(p, { class: 'fk-seg-meter' });
  if (title) caps(grp, x, y - 9, title, { fill: INK.type2 });
  const sw = (w - gap * (count - 1)) / count;
  const segs = [];
  for (let i = 0; i < count; i++) {
    const sx = x + i * (sw + gap);
    el('rect', {
      x: fx(sx), y: fx(y), width: fx(sw), height: fx(h), rx: 2,
      fill: INK.paper, stroke: INK.frame, 'stroke-width': 1,
    }, grp);
    const fillSol = solid(grp, rrect(sx + sw / 2, y + h / 2, sw, h, 1.5), role, { size: h, e: 1.8 });
    setAutoAlpha(fillSol.grp, 0);
    segs.push({ sx, fillSol });
  }
  function set(value = 0) {
    const v = clamp(value, 0, 1);
    for (let i = 0; i < count; i++) {
      const vf = clamp(v * count - i, 0, 1);
      const { sx, fillSol } = segs[i];
      if (vf > 0.008) {
        const vw = Math.max(2.5, sw * vf);
        fillSol.set(rrect(sx + vw / 2, y + h / 2, vw, h, 1.5));
        setAutoAlpha(fillSol.grp, 1);
      } else {
        setAutoAlpha(fillSol.grp, 0);
      }
    }
  }
  return { grp, set, bottom: y + h };
}

function activeCarTicks(p, { carAt, s = 7.0, side = 1 } = {}) {
  const grp = g(p, { class: 'fk-car-firing' });
  const [zx, zy] = carAt.cd3z;
  const tickW = Math.max(1.4, 0.3 * s);
  for (const dy of [-1.92 * s, 0, 1.92 * s]) {
    el('line', {
      x1: fx(zx - 0.44 * s), y1: fx(zy + dy),
      x2: fx(zx + 0.44 * s), y2: fx(zy + dy),
      stroke: PALETTE.b7, 'stroke-width': fx(tickW), 'stroke-linecap': 'round',
    }, grp);
  }
  const bx = zx + side * (1.05 * s);
  const bIn = zx + side * (0.76 * s);
  el('path', {
    d: `M${fx(bIn)},${fx(zy - 1.92 * s)}H${fx(bx)}V${fx(zy + 1.92 * s)}H${fx(bIn)}`,
    fill: 'none', stroke: ROLE.go.line, 'stroke-width': 1.4, 'stroke-linejoin': 'round',
  }, grp);
  return grp;
}

/**
 * Synthetic Notch anti-A sensor at molecular scale (distinct from killing F.car()).
 * Jaws reach down around the upper half of square Marker A so the binding fit reads physically.
 */
function synNotchSensor(p, { x, y, s = 6.8, dir = 1, th = SYN.th, bound = true, showTail = true, emph = 'subject', opacity = null } = {}) {
  const op = emphOpacity(emph, opacity);
  const grp = g(p, { class: 'fk-synnotch', ...(op != null && op < 1 ? { opacity: op } : {}) });
  const X = (n) => x + n * s;
  const Y = (u) => y + dir * u * s;
  const lw = Math.max(0.95, Math.min(1.5, 0.13 * s));
  const cw = 0.34 * s;

  chain(grp, X(0), Y(-th - 0.5), X(0), Y(5.5), ROLE.linker.line, cw);
  solid(grp, rrect(X(0), Y(2.5), 2.1 * s, 1.9 * s, 0.65 * s), 'rcpt', { size: 2.0 * s, line: true, lw });

  // Extracellular square-notched binder seating squarely over square A (top at ~10.68 nm, half-side 1.42 nm)
  const hw = 2.45, sw = 1.56, topU = 5.4, cutU = 10.35, rimU = 12.1;
  const pts = [
    [-hw, topU], [hw, topU], [hw, rimU], [sw, rimU],
    [sw, cutU], [-sw, cutU], [-sw, rimU], [-hw, rimU],
  ].map(([xn, u]) => [X(xn), Y(u)]);
  solid(grp, polyD(pts, true), 'corec', { size: 4.8 * s, line: true, lw });

  const cleaveU = -th - 0.8;
  const tfU = bound ? cleaveU - 2.4 : cleaveU - 1.0;
  if (showTail) {
    if (bound) {
      el('line', {
        x1: fx(X(-0.9)), y1: fx(Y(cleaveU - 0.45)),
        x2: fx(X(0.9)), y2: fx(Y(cleaveU - 0.45)),
        stroke: ROLE.ink.line, 'stroke-width': 1.1, 'stroke-dasharray': '2 2',
      }, grp);
    }
    solid(grp, rrect(X(0), Y(tfU), 2.25 * s, 1.5 * s, 0.45 * s), 'ink', { size: 2.0 * s, line: true, lw });
  }
  return {
    grp,
    at: {
      foot: [X(0), Y(0)],
      head: [X(0), Y(7.8)],
      socket: [X(0), Y(cutU)],
      tail: [X(0), Y(tfU)],
    },
  };
}

function miniClock(p, { x, y, r = 6.2, color = INK.type2 } = {}) {
  const grp = g(p, { class: 'fk-mini-clock' });
  el('circle', { cx: fx(x), cy: fx(y), r: fx(r), fill: INK.paper, stroke: color, 'stroke-width': 1.25 }, grp);
  el('path', {
    d: `M${fx(x)},${fx(y - r * 0.56)}V${fx(y)}L${fx(x + r * 0.44)},${fx(y + r * 0.22)}`,
    fill: 'none', stroke: color, 'stroke-width': 1.25, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, grp);
  return grp;
}

function arrowHead(p, [x, y], angDeg, color, len = 5.5) {
  const a1 = polar(x, y, len, angDeg + 150);
  const a2 = polar(x, y, len, angDeg - 150);
  el('path', { d: polyD([a1, [x, y], a2], true), fill: color }, p);
}

/**
 * Intracellular synNotch gene-induction pathway inside the T cell (SHOULD-FIX 1):
 *   - curved nuclear envelope arc (fk-ground) holding the mini DNA ribbon + ochre anti-B CAR gene tile
 *   - pause clock beside/above the gene tile
 *   - solid arrow from cleaved sensor tail into the nucleus (DNA ribbon)
 *   - dashed ochre arrow from the nucleus aimed at the T-cell membrane insertion of surface anti-B CAR
 */
function geneSwitchArc(p, { from, memTarget, geneAt, s = 6.8, small = false } = {}) {
  const grp = g(p, { class: 'fk-gene-switch' });
  const [gx, gy] = geneAt;
  const k = clamp(s / 6.8, 0.58, 1.05);
  const ribW = (small ? 14 : 21) * k;
  const tileW = (small ? 12 : 19) * k;
  const tileH = (small ? 8 : 11) * k;

  // Curved nuclear envelope dome enclosing the DNA ribbon (kept cleanly left of CAR's CD3ζ rod)
  const nucRx = ribW + (small ? 14 : 21) * k;
  const nucRy = (small ? 18 : 26) * k;
  const nucCx = gx - (small ? 2 : 3) * k;
  const nucCy = gy - (small ? 5.5 : 7.5) * k;
  const nucFill = mix(tone('cd8', 'faint').wash, tone('cd8', 'context').nuc, 0.28);
  const nucStroke = mix(tone('cd8', 'subject').line, tone('cd8', 'context').line, 0.42);
  el('ellipse', {
    cx: fx(nucCx), cy: fx(nucCy), rx: fx(nucRx), ry: fx(nucRy),
    fill: nucFill, stroke: nucStroke, 'stroke-width': 1.2,
    class: 'fk-ground', 'data-fk-ground': '1',
  }, grp);

  // Mini double-stranded DNA ribbon + ochre anti-B CAR gene tile inside the nucleus
  const geneHit = g(grp, { 'data-hit': 'gene' });
  dnaRibbon(geneHit, { x0: gx - ribW, x1: gx + ribW, y: gy, th: Math.max(3.4, 4.6 * k) });
  tile(geneHit, gx, gy, tileW, tileH, 2.2 * k, 'drug', { lw: 1.0 });

  // Pause clock cleanly above the gene tile inside the nuclear dome
  const clkR = Math.max(4.2, (small ? 4.4 : 5.8) * k);
  const clockAt = [gx, gy - tileH * 0.5 - clkR - Math.max(3.0, 4.0 * k)];
  miniClock(geneHit, { x: clockAt[0], y: clockAt[1], r: clkR, color: ROLE.ink.text });

  // Arrow 1: cleaved sensor tail -> left end of gene ribbon inside nucleus
  const [fx0, fy0] = from;
  const a1Start = [fx0, fy0 - Math.max(3.5, 5.0 * k)];
  const a1End = [gx - ribW - 3.0 * k, gy + 1.5 * k];
  const c1 = [fx0 - 1 * k, gy + 3 * k];
  el('path', {
    d: `M${fx(a1Start[0])},${fx(a1Start[1])}Q${fx(c1[0])},${fx(c1[1])} ${fx(a1End[0])},${fx(a1End[1])}`,
    fill: 'none', stroke: ROLE.ink.line, 'stroke-width': Math.max(1.15, 1.45 * k),
  }, grp);
  arrowHead(grp, a1End, Math.atan2(a1End[1] - c1[1], a1End[0] - c1[0]) / D2R, ROLE.ink.line, Math.max(3.8, 5.0 * k));

  // Arrow 2: right end of gene ribbon -> sweeping cleanly between slots down to membrane insertion (clear of 4-1BB & CD3ζ)
  const [mx, my] = memTarget;
  const a2Start = [gx + ribW + 2.5 * k, gy + 2 * k];
  const dropX = mx - Math.max(9, 15 * k);
  const c2a = [dropX - 1 * k, gy + 10 * k];
  const c2b = [dropX - 2 * k, my - 2 * k];
  el('path', {
    d: `M${fx(a2Start[0])},${fx(a2Start[1])}C${fx(c2a[0])},${fx(c2a[1])} ${fx(c2b[0])},${fx(c2b[1])} ${fx(mx)},${fx(my)}`,
    fill: 'none', stroke: ROLE.drug.line, 'stroke-width': Math.max(1.15, 1.45 * k), 'stroke-dasharray': '3.5 2.5',
  }, grp);
  arrowHead(grp, [mx, my], Math.atan2(my - c2b[1], mx - c2b[0]) / D2R, ROLE.drug.line, Math.max(3.8, 5.0 * k));

  return { grp, geneHit, at: { gene: [gx - ribW * 0.55, gy], clock: clockAt } };
}

function sensorPin(p, { x, y, ang, size = 6.6 } = {}) {
  const grp = g(p);
  const st = size * 0.56, w = size * 0.72, h = size * 0.44;
  const [sx, sy] = polar(x, y, st, ang);
  el('line', { x1: fx(x), y1: fx(y), x2: fx(sx), y2: fx(sy), stroke: ROLE.linker.line, 'stroke-width': Math.max(1.2, size * 0.19) }, grp);
  const [cx, cy] = polar(x, y, st + h * 0.5, ang);
  el('path', {
    d: rrect(cx, cy, h, w, h * 0.25),
    fill: ROLE.corec.lit, stroke: ROLE.ink.line, 'stroke-width': 0.9,
    transform: `rotate(${fx(ang)} ${fx(cx)} ${fx(cy)})`,
  }, grp);
  return { grp, tip: polar(x, y, st + h, ang) };
}

/**
 * Progress arc round a pausing CAR-T cell expressing the anti-B CAR gene.
 * Uses a SOLID pale track (never dashed, preserving dashed ring exclusively for chip 'off', rule 10).
 */
function primingArcD(x, y, R, frac) {
  const f = clamp(frac, 0.04, 0.985);
  const a0 = -90, a1 = a0 + 360 * f;
  const [x0, y0] = polar(x, y, R, a0), [x1, y1] = polar(x, y, R, a1);
  return `M${fx(x0)},${fx(y0)}A${fx(R)},${fx(R)} 0 ${f > 0.5 ? 1 : 0} 1 ${fx(x1)},${fx(y1)}`;
}

function primingArc(p, { x, y, r, frac = 0.62 } = {}) {
  const grp = g(p, { class: 'fk-priming-arc' });
  const R = r + 6.5;
  el('circle', { cx: fx(x), cy: fx(y), r: fx(R), fill: 'none', stroke: INK.frame, 'stroke-width': 1.7 }, grp);
  const arc = el('path', {
    d: primingArcD(x, y, R, frac),
    fill: 'none', stroke: ROLE.ink.lit, 'stroke-width': 2.6, 'stroke-linecap': 'round',
  }, grp);
  return { grp, arc, R };
}

function tissueGround(p, { cx, cy, rx, ry, seed = 7 } = {}) {
  const pts = [];
  const n = 72;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const mod = 1 + 0.028 * Math.sin(3 * a + seed) + 0.02 * Math.cos(5 * a - seed * 0.7);
    pts.push([cx + Math.cos(a) * rx * mod, cy + Math.sin(a) * ry * mod]);
  }
  return el('path', {
    d: polyD(pts, true),
    fill: mix(PALETTE.healthy, INK.plate, 0.87),
    stroke: mix(PALETTE.healthy, INK.frame, 0.25),
    'stroke-width': 1.1,
    class: 'fk-ground', 'data-fk-ground': '1',
  }, p);
}

function inlineMarkerKey(p, { x, y, gap = 42, pr = 4.5, len = 6.5 } = {}) {
  const grp = g(p, { class: 'fk-marker-key' });
  const put = (px, shape, txt) => {
    F.antigenPin(grp, { x: px, y: y + 4.5, ang: -90, len, r: pr, shape });
    text(grp, px + pr + 6, y + 1, txt, 'fk-gloss', { fill: INK.type2 });
  };
  put(x, 'square', 'A');
  put(x + gap, 'triangle', 'B');
  return grp;
}

/** Crisp dashed off-ring sitting on a subtle paper disc so it never visually tangles with a cell outline. */
function cleanOffChip(p, { x, y, r = 6.4 } = {}) {
  const grp = g(p, { class: 'fk-off-chip' });
  el('circle', { cx: fx(x), cy: fx(y), r: fx(r + 1.1), fill: INK.paper, 'fill-opacity': 0.88 }, grp);
  chip(grp, { x, y, r, sign: 1, state: 'off' });
  return grp;
}

// ====================================================================== cell factories (exact antigen counts)
// MUST-FIX 1: Healthy lung carries 1–3 A squares (never B). Tumor carries strictly MORE A:
// 4 A squares + 3 B triangles when B+; B-loss strips ONLY the 3 B triangles, leaving the exact 4 A squares.
const TUMOR_PIN_SHAPES = ['square', 'triangle', 'square', 'triangle', 'square', 'triangle', 'square'];
const HEALTHY_LINE_STRONG = mix(tone('healthy', 'subject').line, tone('healthy', 'context').line, 0.28);
const HEALTHY_DEAD_LINE = mix(tone('healthy', 'subject').line, tone('healthy', 'context').line, 0.42);

function strengthenOutline(cell, stroke, lw) {
  const outer = cell?.body?.grp?.querySelector(':scope > path');
  if (!outer) return;
  outer.setAttribute('stroke', stroke);
  if (lw != null) outer.setAttribute('stroke-width', String(fx(lw)));
}

function drawAntigenPinCrisp(p, opts) {
  const pin = F.antigenPin(p, opts);
  const head = pin.grp.querySelector('path');
  if (head) head.setAttribute('stroke-width', '1.05');
  return pin;
}

// angs: this drawing's own pin angles; slotAngs: the slot's (a cell at the tissue edge keeps its pins inside)
function drawLungCell(p, { x, y, r, nA = 2, seed = 1, state = 'healthy', emph = 'context', pinLen, pinR, angs: customAngs = null, slotAngs = null, hit = false } = {}) {
  const wrap = g(p, hit ? { 'data-hit': 'lung' } : {});
  const cell = F.healthyCell(wrap, { x, y, r, sides: 6, seed, state, mhc: 0, emph });
  // B.6: keep context lung cells crisp and readable against the lens rim; B.4: keep dead lung clearly pale sand
  if (state === 'healthy' && emph === 'context') strengthenOutline(cell, HEALTHY_LINE_STRONG, 1.85);
  if (state === 'apoptotic') strengthenOutline(cell, HEALTHY_DEAD_LINE, 1.45);
  const baseAng = ((seed * 53) % 360) - 180;
  const angs = customAngs || slotAngs || (
    nA === 1 ? [baseAng]
      : nA === 2 ? [baseAng - 45, baseAng + 135]
      : [baseAng - 70, baseAng + 48, baseAng + 166]
  );
  const pinG = g(cell.grp, state === 'apoptotic' ? { opacity: 0.72 } : {});
  for (const a0 of angs) {
    const [px, py, ang] = cell.edge(a0, 0.2);
    drawAntigenPinCrisp(pinG, { x: px, y: py, ang, len: pinLen, r: pinR, shape: 'square' });
  }
  return { ...cell, wrap };
}

function drawTumorCell(p, { x, y, r, hasB = true, seed = 1, state = 'alive', emph = 'subject', ang = -25, pinLen, pinR, pinOff = null, hit = false } = {}) {
  const wrap = g(p, hit ? { 'data-hit': 'tumor' } : {});
  // B.4: pass emph='subject' on apoptotic tumor so cells.js steps it down to 'context' plum (clearly deeper than dead sand lung!)
  const cellEmph = state === 'apoptotic' ? 'subject' : emph;
  const cell = F.cancerCell(wrap, { x, y, r, seed, state, mhc: 0, neo: false, emph: cellEmph, ang });
  const pinG = g(cell.grp, state === 'apoptotic' ? { opacity: 0.78 } : {});
  const pinAG = g(pinG, { class: 'fk-pins-a' });
  const pinBG = g(pinG, { class: 'fk-pins-b' });
  // pinOff: a staged still turns a cell's pins so none points straight at a close neighbour's
  const offset = pinOff ?? (((seed * 37) % 40) - 20);
  if (state === 'dividing') {
    // 4 A squares (+ 3 B triangles when hasB); B-loss strips only B (no added A)
    for (let i = 0; i < 4; i++) {
      const a0 = ang + 38 + i * 90;
      const [px, py, normal] = cell.edge(a0, 0.2);
      drawAntigenPinCrisp(pinAG, { x: px, y: py, ang: normal, len: pinLen, r: pinR, shape: 'square' });
    }
    if (hasB) {
      for (let i = 0; i < 3; i++) {
        const a0 = ang + 83 + i * 90;
        const [px, py, normal] = cell.edge(a0, 0.2);
        drawAntigenPinCrisp(pinBG, { x: px, y: py, ang: normal, len: pinLen, r: pinR, shape: 'triangle' });
      }
    }
  } else {
    const n = TUMOR_PIN_SHAPES.length;
    for (let i = 0; i < n; i++) {
      const shape = TUMOR_PIN_SHAPES[i];
      if (shape === 'triangle' && !hasB) continue;
      const a0 = offset + (i * 360) / n;
      const [px, py, normal] = cell.edge(a0, 0.2);
      drawAntigenPinCrisp(shape === 'triangle' ? pinBG : pinAG, { x: px, y: py, ang: normal, len: pinLen, r: pinR, shape });
    }
  }
  return { ...cell, wrap, pinAG, pinBG };
}

function drawCarT(p, { x, y, r, polarity = 0, mode = 'a', emph = 'subject', seed = 1, docked = false, frac = 0.62, hit = false } = {}) {
  const wrap = g(p, hit ? { 'data-hit': 'cart' } : {});
  // SHOULD-FIX 3: front-polarize granules on docked killers; keep rear uropod granules on patrolling cells
  const cell = F.tCell(wrap, {
    x, y, r, kind: 'cd8', state: 'activated', polarity, emph, seed,
    granules: docked ? true : 'rear', car: false,
  });
  const pinG = g(cell.grp);
  const pinSz = Math.max(6.2, r * 0.48);
  const angles = [-150, -90, -30, 30, 90, 150];
  angles.forEach((a0, i) => {
    const [px, py, ang] = cell.edge(a0 + polarity * 0.15, 0.2);
    if (mode === 'a') {
      F.carPin(pinG, { x: px, y: py, ang, size: pinSz });
    } else if (mode === 'primed') {
      if (i % 2 === 0) F.carPin(pinG, { x: px, y: py, ang, size: pinSz });
      else sensorPin(pinG, { x: px, y: py, ang, size: pinSz * 0.94 });
    } else {
      sensorPin(pinG, { x: px, y: py, ang, size: pinSz * 0.94 });
    }
  });
  let pArc = null;
  if (mode === 'priming') pArc = primingArc(cell.grp, { x, y, r: r * 1.12, frac });
  return { ...cell, wrap, pArc };
}

// ====================================================================== slot geometry per layout
// Desktop: 14 healthy lung (4 nA=1, 5 nA=2, 5 nA=3) + 10 tumor = 24 enlarged cells (B.2)
const DESK_SLOTS = [
  { x: 86,  y: 160, kind: 'lung', nA: 1, seed: 11 }, // 0: surviving 1-A top-left (label target)
  { x: 168, y: 140, kind: 'lung', nA: 2, seed: 12 }, // 1
  { x: 254, y: 136, kind: 'lung', nA: 3, seed: 13 }, // 2: destroyed lung label target
  { x: 340, y: 142, kind: 'lung', nA: 1, seed: 14 }, // 3: surviving 1-A top-right
  { x: 420, y: 158, kind: 'lung', nA: 2, seed: 15 }, // 4
  { x: 70,  y: 242, kind: 'lung', nA: 3, seed: 16 }, // 5: nA=3 (good for priming)
  { x: 152, y: 226, kind: 'lung', nA: 2, seed: 17 }, // 6: nA=2 (priming CAR-T neighbor!)
  { x: 76,  y: 326, kind: 'lung', nA: 1, seed: 18 }, // 7: surviving 1-A mid-left
  { x: 158, y: 312, kind: 'lung', nA: 3, seed: 19 }, // 8: nA=3 (priming CAR-T neighbor!)
  { x: 118, y: 396, kind: 'lung', nA: 2, seed: 20, angs: [-140, 10] }, // 9 (pins kept inside the tissue edge)
  { x: 202, y: 406, kind: 'lung', nA: 3, seed: 21, angs: [-145, -99, 19] }, // 10 (pins kept inside the tissue edge)
  { x: 288, y: 408, kind: 'lung', nA: 1, seed: 22 }, // 11: surviving 1-A bottom
  { x: 370, y: 398, kind: 'lung', nA: 2, seed: 23 }, // 12
  { x: 444, y: 368, kind: 'lung', nA: 3, seed: 24 }, // 13: lower-right lung (featured in and-no-loss bottom lens & attack-a)

  // Tumor nest (10 cells: indices 14..23; bRank selects 20% = 2, 40% = 4 cleanly)
  { x: 238, y: 214, kind: 'tumor', bRank: 0.08, seed: 31 }, // 14
  { x: 320, y: 210, kind: 'tumor', bRank: 0.55, seed: 32 }, // 15
  { x: 396, y: 228, kind: 'tumor', bRank: 0.30, seed: 33 }, // 16
  { x: 458, y: 224, kind: 'tumor', bRank: 0.36, seed: 34, featured: true }, // 17: featured right-flank tumor
  { x: 244, y: 288, kind: 'tumor', bRank: 0.72, seed: 35 }, // 18
  { x: 318, y: 282, kind: 'tumor', bRank: 0.16, seed: 36 }, // 19
  { x: 386, y: 294, kind: 'tumor', bRank: 0.85, seed: 37 }, // 20
  { x: 288, y: 344, kind: 'tumor', bRank: 0.62, seed: 38 }, // 21
  { x: 362, y: 342, kind: 'tumor', bRank: 0.04, seed: 39 }, // 22
  { x: 448, y: 298, kind: 'tumor', bRank: 0.90, seed: 40 }, // 23
];

// Tablet: 11 lung (3 nA=1, 4 nA=2, 4 nA=3) + 8 tumor = 19 cells
const TAB_SLOTS = [
  { x: 74,  y: 120, kind: 'lung', nA: 1, seed: 11 }, // 0
  { x: 146, y: 108, kind: 'lung', nA: 2, seed: 12 }, // 1
  { x: 220, y: 104, kind: 'lung', nA: 3, seed: 13 }, // 2
  { x: 294, y: 106, kind: 'lung', nA: 1, seed: 14 }, // 3
  { x: 368, y: 112, kind: 'lung', nA: 2, seed: 15 }, // 4
  { x: 66,  y: 188, kind: 'lung', nA: 3, seed: 16 }, // 5
  { x: 140, y: 180, kind: 'lung', nA: 2, seed: 17 }, // 6
  { x: 96,  y: 256, kind: 'lung', nA: 1, seed: 18 }, // 7
  { x: 174, y: 262, kind: 'lung', nA: 3, seed: 19 }, // 8
  { x: 250, y: 264, kind: 'lung', nA: 2, seed: 20 }, // 9
  { x: 328, y: 260, kind: 'lung', nA: 3, seed: 21 }, // 10

  { x: 226, y: 174, kind: 'tumor', bRank: 0.10, seed: 31 }, // 11
  { x: 300, y: 172, kind: 'tumor', bRank: 0.55, seed: 32 }, // 12
  { x: 374, y: 178, kind: 'tumor', bRank: 0.28, seed: 33 }, // 13
  { x: 446, y: 134, kind: 'tumor', bRank: 0.72, seed: 34 }, // 14
  { x: 448, y: 204, kind: 'tumor', bRank: 0.18, seed: 35, featured: true }, // 15
  { x: 404, y: 252, kind: 'tumor', bRank: 0.84, seed: 36 }, // 16
  { x: 514, y: 164, kind: 'tumor', bRank: 0.36, seed: 37 }, // 17
  { x: 512, y: 234, kind: 'tumor', bRank: 0.65, seed: 38 }, // 18
];

// Compact phone: 8 lung (2 nA=1, 3 nA=2, 3 nA=3) + 5 tumor = 13 enlarged cells (B.2, B.6)
const PHONE_SLOTS = [
  { x: 46,  y: 96,  kind: 'lung', nA: 1, seed: 11 }, // 0: 1-A survivor
  { x: 108, y: 86,  kind: 'lung', nA: 3, seed: 12 }, // 1
  { x: 172, y: 88,  kind: 'lung', nA: 2, seed: 13 }, // 2
  { x: 236, y: 94,  kind: 'lung', nA: 1, seed: 14 }, // 3: 1-A survivor
  { x: 40,  y: 150, kind: 'lung', nA: 2, seed: 15 }, // 4
  { x: 92,  y: 146, kind: 'lung', nA: 3, seed: 16 }, // 5: nA=3
  { x: 64,  y: 198, kind: 'lung', nA: 3, seed: 17, angs: [-130, -80, -28] }, // 6 (pins kept inside the tissue edge)
  { x: 128, y: 204, kind: 'lung', nA: 2, seed: 18 }, // 7

  { x: 168, y: 140, kind: 'tumor', bRank: 0.12, seed: 31 }, // 8
  { x: 228, y: 144, kind: 'tumor', bRank: 0.56, seed: 32 }, // 9
  { x: 284, y: 136, kind: 'tumor', bRank: 0.32, seed: 33 }, // 10
  { x: 184, y: 196, kind: 'tumor', bRank: 0.78, seed: 34 }, // 11
  { x: 274, y: 194, kind: 'tumor', bRank: 0.06, seed: 35, featured: true }, // 12
];

function layoutMeta(name) {
  if (name === 'compact') {
    return {
      name, compact: true, tablet: false,
      slots: PHONE_SLOTS, rCell: 17.2, rT: 11.8, pinLen: 4.5, pinR: 3.8, nT: 3,
      ground: { cx: 164, cy: 146, rx: 148, ry: 78, seed: 5 },
      bounds: { x0: 26, y0: 74, x1: 302, y1: 218 },
    };
  }
  if (name === 'tablet') {
    return {
      name, compact: false, tablet: true,
      slots: TAB_SLOTS, rCell: 19.6, rT: 13.6, pinLen: 5.2, pinR: 4.3, nT: 4,
      ground: { cx: 298, cy: 184, rx: 266, ry: 102, seed: 6 },
      bounds: { x0: 44, y0: 90, x1: 552, y1: 278 },
    };
  }
  return {
    name, compact: false, tablet: false,
    slots: DESK_SLOTS, rCell: 22.8, rT: 15.5, pinLen: 6.2, pinR: 4.8, nT: 5,
    ground: { cx: 266, cy: 272, rx: 246, ry: 164, seed: 7 },
    bounds: { x0: 38, y0: 116, x1: 506, y1: 428 },
  };
}

// ====================================================================== still-state model (MUST-FIX 3 & 4)
// All A AND B curves hold the EXACT same priming-delayed decline onset at t = 0.24 regardless of B-loss.
// Clearance states mark a snapshot point (tSnap) on the descending leg with a matching meter sliver.
function evalCurve(pts, t) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t0, v0] = pts[i - 1], [t1, v1] = pts[i];
    if (t <= t1) return lerp(v0, v1, (t - t0) / (t1 - t0 || 1));
  }
  return pts[pts.length - 1][1];
}

function splitCurve(pts, tSnap) {
  if (tSnap >= 0.999) return { solid: pts, tail: null, dot: pts[pts.length - 1] };
  const sPts = [];
  const tPts = [];
  let inserted = false;
  for (let i = 0; i < pts.length; i++) {
    const [t, v] = pts[i];
    if (t < tSnap - 1e-4) {
      sPts.push([t, v]);
    } else if (!inserted) {
      const vs = evalCurve(pts, tSnap);
      sPts.push([tSnap, vs]);
      tPts.push([tSnap, vs]);
      inserted = true;
      if (t > tSnap + 1e-4) tPts.push([t, v]);
    } else {
      tPts.push([t, v]);
    }
  }
  if (!inserted) sPts.push([tSnap, evalCurve(pts, tSnap)]);
  return { solid: sPts, tail: tPts.length > 1 ? tPts : null, dot: sPts[sPts.length - 1] };
}

function stillSpec(rule, loss, nTumor, nLung, nLungLow) {
  const pct = Math.round(loss * 100);
  const dmgFull = (nLung - nLungLow) / nLung;
  if (rule === 'a') {
    const base = [[0, 1], [0.14, 1], [0.22, 0.90], [0.30, 0.72], [0.38, 0.48], [0.46, 0.24], [0.54, 0.08], [0.60, 0], [1, 0]];
    if (pct === 0) {
      // All tumor cells apoptotic (0/6); 9 of 10 higher-A lung dead while 10th (featured 3-A) is being killed right now
      return {
        rule, loss, pct,
        cap: 'ATTACK A · SINGLE TARGET',
        capShort: 'ATTACK A',
        loupeTarget: 'lung',
        curve: base, tSnap: 0.60,
        tumorVal: 0, dmgVal: (nLung - nLungLow - 1) / nLung,
        note: NOTE_A,
      };
    }
    // 1 remaining B-loss tumor cell actively being killed at the loupe -> matching tumor sliver + snapshot dot
    const liveFrac = 1 / nTumor;
    const tSnap = nTumor >= 8 ? 0.52 : 0.48;
    const curve = base.map(([t, v]) => [t, v]);
    curve.splice(6, 0, [tSnap, liveFrac]);
    return {
      rule, loss, pct,
      cap: `ATTACK A · ${pct}% LACK B`,
      capShort: `ATTACK A · ${pct}% NO B`,
      loupeTarget: 'tumor-a',
      curve, tSnap,
      tumorVal: liveFrac, dmgVal: dmgFull,
      note: NOTE_A,
    };
  }
  // A AND B — priming lag fixed at t = 0.24 for ALL loss values (MUST-FIX 3)
  if (pct === 0) {
    const liveFrac = 1 / nTumor;
    const tSnap = 0.55;
    const curve = [[0, 1], [0.24, 1], [0.32, 0.82], [0.40, 0.54], [0.48, 0.28], [tSnap, liveFrac], [0.63, 0], [1, 0]];
    return {
      rule, loss, pct,
      cap: 'A AND B',
      capShort: 'A AND B',
      loupeTarget: 'dual',
      curve, tSnap,
      tumorVal: liveFrac, dmgVal: 0,
      note: NOTE_AND,
    };
  }
  const u = clamp(loss / 0.4, 0, 1); // 0.5 at 20%, 1.0 at 40%
  const dip = lerp(0.12, 0.62, Math.pow(u, 0.85));
  const dipT = lerp(0.54, 0.40, u);
  const endLive = pct >= 35 ? nTumor : Math.max(2, Math.round(nTumor * lerp(0.45, 0.92, u)));
  const endFrac = pct === 20 ? (nTumor === 10 ? 0.80 : Math.min(0.85, Math.round(nTumor * 0.8) / nTumor)) : endLive / nTumor;
  const curve = pct >= 35
    ? [[0, 1], [0.24, 1], [0.32, 0.80], [0.40, 0.62], [0.50, 0.78], [0.60, 0.94], [0.66, 1], [1, 1]]
    : [[0, 1], [0.24, 1], [0.32, 0.76], [0.40, lerp(0.42, 0.62, u)], [dipT, dip], [lerp(dipT, 0.82, 0.5), lerp(dip, endFrac, 0.52)], [0.84, lerp(dip, endFrac, 0.92)], [1, endFrac]];
  return {
    rule, loss, pct,
    cap: `A AND B · ${pct}% LACK B`,
    capShort: `A AND B · ${pct}% NO B`,
    loupeTarget: 'tumor-a',
    curve, tSnap: 1.0,
    tumorVal: endFrac, dmgVal: 0,
    endLiveCount: Math.round(endFrac * nTumor),
    note: NOTE_AND,
  };
}

// ====================================================================== molecular synapse drawing
function drawSynapse(inner, {
  cx = 0, cy = 0, s = 6.8, dy = 22, slotDx = 42,
  rule = 'a', target = 'lung', showGene = true, small = false, span = 186,
  registerHit = null,
} = {}) {
  const bands = synapseBands(s);
  const yT = cy + bands.yT + dy, yTf = cy + bands.yTf + dy;
  const yB = cy + bands.yB + dy, yBf = cy + bands.yBf + dy;
  const th = bands.th;

  const isLung = target === 'lung';
  const targetEntity = isLung ? 'healthy' : 'cancer';
  const hasB = target === 'tumor-ab';
  const isAnd = rule === 'and';

  // Cytoplasm washes (fk-ground)
  el('rect', {
    x: fx(cx - span), y: fx(cy - 180), width: fx(span * 2), height: fx(yT - (cy - 180)),
    fill: tone('cd8', 'faint').wash, class: 'fk-ground', 'data-fk-ground': '1',
  }, inner);
  el('rect', {
    x: fx(cx - span), y: fx(yB), width: fx(span * 2), height: fx((cy + 180) - yB),
    fill: tone(targetEntity, 'context').wash, class: 'fk-ground', 'data-fk-ground': '1',
  }, inner);

  membrane(inner, cx - span, cx + span, yT, th, membraneTone('cd8', 'subject'));
  membrane(inner, cx - span, cx + span, yB, th, membraneTone(targetEntity, 'subject'));

  const lx = cx - slotDx;
  const rx = cx + slotDx;
  const at = { yT, yB, yTf, yBf };

  // Bottom membrane: Marker A density (tumor strictly >= lung; B-loss keeps exact same A)
  const agAW = g(inner, { 'data-hit': 'agA' });
  const agA = F.antigen(agAW, { x: lx, y: yBf, s, dir: -1, shape: 'square', labels: false, tm: !small });
  at.agA = agA.at.head;
  registerHit?.(agAW, 'agA');

  if (!isAnd) {
    // Second A copy on both; tumor-a gets a third faint A to reinforce strictly higher tumor A density
    F.antigen(inner, { x: cx + (small ? 0 : 2), y: yBf, s, dir: -1, shape: 'square', labels: false, emph: 'context', tm: !small });
    if (!isLung && slotDx >= 34) {
      F.antigen(inner, { x: lx - 4.8 * s, y: yBf, s, dir: -1, shape: 'square', labels: false, emph: 'context', tm: !small });
    }
  } else if (!isLung && slotDx >= 24) {
    // Tumor under A AND B shows 2 A squares (vs lung's 1 A in the companion lens), unchanged on B-loss
    F.antigen(inner, { x: cx - 0.5 * s, y: yBf, s, dir: -1, shape: 'square', labels: false, emph: 'context', tm: !small });
  }

  // Bottom membrane right slot: Marker B (triangle) or bare membrane
  if (hasB) {
    const agBW = g(inner, { 'data-hit': 'agB' });
    const agB = F.antigen(agBW, { x: rx, y: yBf, s, dir: -1, shape: 'triangle', labels: false, tm: !small });
    at.agB = agB.at.head;
    registerHit?.(agBW, 'agB');
  } else {
    const bareW = g(inner, { 'data-hit': 'bareB' });
    const bw = Math.max(9, 2.0 * s);
    el('rect', { x: fx(rx - bw), y: fx(yBf - 5.5 * s), width: fx(bw * 2), height: fx(5.5 * s), fill: 'transparent' }, bareW);
    el('line', {
      x1: fx(rx - bw), y1: fx(yBf - 2.6), x2: fx(rx + bw), y2: fx(yBf - 2.6),
      stroke: INK.lead, 'stroke-width': 1.35, 'stroke-dasharray': '3 3',
    }, bareW);
    at.bareB = [rx, yBf - 1.8 * s];
    registerHit?.(bareW, isLung ? 'bareBLung' : 'bareBTumor');
  }

  // Top membrane receptors
  if (!isAnd) {
    const carAW = g(inner, { 'data-hit': 'carA' });
    const carA = F.car(carAW, { x: lx, y: yTf, s, dir: 1, costim: '41bb', labels: false });
    activeCarTicks(carAW, { carAt: carA.at, s, side: 1 });
    registerHit?.(carAW, 'carA');
    const contactY = (carA.at.tip[1] + agA.at.face[1]) / 2;
    recognition(inner, { x: lx, y: contactY, r: 3.1 * s, line: 'cd8', chip: true, chipR: small ? 7.0 : 9.2, ang: -35 });
    at.carA = carA.at.scfv;
    at.cd3z = carA.at.cd3z;
  } else {
    const sensW = g(inner, { 'data-hit': 'sensor' });
    const sensor = synNotchSensor(sensW, { x: lx, y: yTf, s, dir: 1, bound: true, showTail: true });
    registerHit?.(sensW, 'sensor');
    at.sensor = sensor.at.head;

    const carBW = g(inner, { 'data-hit': 'carB' });
    const carB = F.car(carBW, { x: rx, y: yTf, s, dir: 1, costim: '41bb', labels: false });
    if (hasB) activeCarTicks(carBW, { carAt: carB.at, s, side: 1 });
    registerHit?.(carBW, 'carB');
    at.carB = carB.at.scfv;
    at.cd3z = carB.at.cd3z;

    if (showGene) {
      const geneY = yT - (small ? 6.0 * s : 7.4 * s);
      const gs = geneSwitchArc(inner, {
        from: sensor.at.tail,
        memTarget: [rx - 0.5 * s, yT - th * 0.55],
        geneAt: [cx - 2.0 * s, geneY],
        s, small,
      });
      registerHit?.(gs.geneHit, 'gene');
      at.gene = gs.at.gene;
      at.clock = gs.at.clock;
    }

    const contactY = (carB.at.tip[1] + (yBf - 7.8 * s)) / 2;
    if (hasB) {
      recognition(inner, { x: rx, y: contactY, r: 3.1 * s, line: 'cd8', chip: true, chipR: small ? 6.6 : 9.0, ang: -35 });
    } else {
      const chipAt = [rx + (small ? 3.5 * s : 4.2 * s), contactY - (small ? 0.5 * s : 0.8 * s)];
      cleanOffChip(inner, { x: chipAt[0], y: chipAt[1], r: small ? 6.2 : 9.0 });
      at.offChip = chipAt;
    }
  }
  return at;
}

// ====================================================================== population chart
function createChart(root, { x0, x1, y0, y1, titleX, titleY, compact = false } = {}) {
  const ck = chartRoot(root, { plate: true });
  caps(ck, titleX, titleY, 'Tumor cells over time', { fill: INK.type2 });
  const xs = ckScale({ domain: [0, 1], range: [x0, x1] });
  const ys = ckScale({ domain: [0, 1.12], range: [y1, y0] });
  ckAxis(ck, { scale: ys, orient: 'left', at: x0, ticks: [0, 1], format: (v) => (v ? 'at start' : '0'), grid: [x0, x1], tickSize: 0 });
  ckAxis(ck, { scale: xs, orient: 'bottom', at: y1, ticks: [], labels: false, tickSize: 0 });
  text(ck, x1, y1 + (compact ? 14 : 17), 'time →', 'fk-gloss', { anchor: 'end', fill: INK.type3 });

  const snapLine = el('line', {
    x1: fx(x0), y1: fx(y0), x2: fx(x0), y2: fx(y1),
    stroke: INK.lead, 'stroke-width': 1, 'stroke-dasharray': '2.5 2.5',
    opacity: 0, visibility: 'hidden',
  }, ck);
  const tailPath = el('path', {
    d: '', fill: 'none', stroke: C.stroke('cancer'),
    'stroke-width': compact ? 1.8 : 2.1, 'stroke-dasharray': '4 3.5',
    opacity: 0.62, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, ck);
  const mainPath = el('path', {
    d: '', fill: 'none', stroke: C.stroke('cancer'),
    'stroke-width': compact ? 2.6 : 3.2,
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, ck);
  const dotEl = el('circle', {
    cx: fx(x0), cy: fx(ys(1)), r: compact ? 3.8 : 4.5,
    fill: C.stroke('cancer'), stroke: INK.plate, 'stroke-width': 1.5,
    opacity: 0, visibility: 'hidden',
  }, ck);
  const snapLbl = text(ck, x0, y0 - 4, 'shown', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
  setAutoAlpha(snapLbl, 0);

  function setCurve(pts, tSnap = 1.0) {
    if (!pts || !pts.length) {
      mainPath.setAttribute('d', '');
      tailPath.setAttribute('d', '');
      setAutoAlpha(dotEl, 0);
      setAutoAlpha(snapLine, 0);
      setAutoAlpha(snapLbl, 0);
      return;
    }
    const sp = splitCurve(pts, tSnap);
    mainPath.setAttribute('d', pathD(sp.solid.map(([t, v]) => [xs(t), ys(v)]), 'monotone'));
    tailPath.setAttribute('d', sp.tail ? pathD(sp.tail.map(([t, v]) => [xs(t), ys(v)]), 'monotone') : '');
    const [dt, dv] = sp.dot;
    const dx = xs(dt), dy = ys(dv);
    dotEl.setAttribute('cx', fx(dx));
    dotEl.setAttribute('cy', fx(dy));
    setAutoAlpha(dotEl, 1);
    if (sp.tail && tSnap < 0.98) {
      snapLine.setAttribute('x1', fx(dx));
      snapLine.setAttribute('x2', fx(dx));
      snapLine.setAttribute('y1', fx(y0 + 1));
      snapLine.setAttribute('y2', fx(y1));
      setAutoAlpha(snapLine, 0.75);
      snapLbl.setAttribute('x', fx(Math.max(x0 + 26, Math.min(x1 - 24, dx))));
      setAutoAlpha(snapLbl, 1);
    } else {
      setAutoAlpha(snapLine, 0);
      setAutoAlpha(snapLbl, 0);
    }
  }
  return { ck, setCurve };
}

// ====================================================================== namer() copy (Rule 22 + Packet Doubts)
function buildNamerDefs(getState) {
  return {
    carA: () => [
      'Anti-A CAR',
      'Single-target receptor (scFv + 4-1BB + CD3ζ). Fires a “+” kill signal once a cell carries enough marker A (≥2 pins here), even without B.',
    ],
    sensor: () => [
      'Anti-A sensor (synNotch)',
      'Synthetic Notch receptor (Roybal et al., 2016). On cells with enough A (≥2 pins here), binding cleaves its tail to induce expression of the anti-B CAR gene; it does not kill.',
    ],
    gene: () => [
      'Anti-B CAR gene',
      'Transcribed (copied into RNA) in the nucleus after the anti-A sensor is cleaved, creating an hours-long delay before the new receptor reaches the surface.',
    ],
    carB: () => [
      'Surface anti-B CAR',
      'Induced by A, it persists for hours before decaying. Triggers killing only on B; distant B-carrying organs remain at risk if primed cells reach them before decay.',
    ],
    agA: () => [
      'Marker A (square)',
      'Shared surface protein, drawn as 4 pins on tumor and 1–3 on lung to show relative density (real cells carry thousands). Under a synNotch gate, losing A lets tumor cells escape only if A disappears across the local priming niche.',
    ],
    agB: () => [
      'Marker B (triangle)',
      'Second surface protein, absent from lung here but on another vital organ. In cis AND gates (both markers on one cell), losing either marker lets tumor cells escape.',
    ],
    bareBLung: () => [
      'No marker B (lung)',
      'Healthy lung lacks marker B, so the surface anti-B CAR stays off and the lung cell is spared.',
    ],
    bareBTumor: () => {
      const s = getState();
      return s.rule === 'and'
        ? ['No marker B (B-loss tumor)', 'Tumor subclone that dropped B while keeping the same 4 A pins (same relative density). The surface anti-B CAR cannot fire, so these cells escape and divide.']
        : ['No marker B (ignored)', 'Tumor subclone that dropped B while keeping A. The single-target anti-A CAR does not check B and still fires.'];
    },
    lung: () => [
      'Healthy lung cell',
      'Carries marker A only (1–3 drawn pins showing relative density; real cells carry thousands). In Morgan et al. (2010), 10¹⁰ third-generation HER2 CAR-T cells caused respiratory distress within 15 minutes and cytokine release syndrome (death 5 days later); low-level lung HER2 was suspected.',
    ],
    tumor: () => {
      const s = getState();
      return s.loss > 0
        ? ['Tumor cell', 'Carries 4 A squares plus 3 B triangles, or 4 A only when B is lost. Losing B keeps the same A density; survivors divide into open space.']
        : ['Tumor cell', 'Irregular cancer cell carrying strictly more A (4 squares) than healthy lung, plus marker B (3 triangles).'];
    },
    cart: () => {
      const s = getState();
      if (s.rule === 'a') return ['CAR-T cell (Attack A)', 'Engineered killer T cell carrying anti-A CARs. Kills any cell with enough marker A; granules polarize (shift) to the contact when docked.'];
      return ['CAR-T cell (A AND B)', 'Starts pale with only anti-A sensors, pauses (progress arc) to express the anti-B CAR gene, then displays ochre anti-B CARs to kill B-positive cells.'];
    },
  };
}

// ====================================================================== mount
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;

  const state = {
    rule: 'a',       // 'a' | 'and'
    loss: 0,         // 0..0.4
    mode: 'still',   // 'still' | 'live'
    ended: false,
    tried: { a: false, and: false },
    unlocked: false,
    seedBump: 0,
    liveLoupe: 'lung',
  };

  let V = null;
  let st = null;
  let fadeTw = null;
  let sim = null;

  // Single lifetime ctx.track handle (FIGURES.md §8)
  ctx.track({
    pause() { fadeTw?.pause(); },
    resume() { if (fadeTw && fadeTw.progress() < 1) fadeTw.resume(); },
    stop() { fadeTw?.kill(); fadeTw = null; },
  });

  // Stage tags (max 2, rule 17; "Illustrative" appears ONCE on the entire stage, B.5)
  ctx.tag('Illustrative', 'top-right');
  ctx.tag('Time compressed', 'top-right');

  const nameDefs = buildNamerDefs(() => state);
  const names = F.namer(ctx, {
    order: () => (state.rule === 'a'
      ? ['carA', 'agA', 'agB', 'bareBLung', 'bareBTumor', 'cart', 'lung', 'tumor']
      : ['sensor', 'gene', 'carB', 'agB', 'bareBLung', 'bareBTumor', 'agA', 'cart', 'tumor', 'lung']),
    // Resolve leaf <text> elements to root-unit boxes (kit's shownBox skips childless nodes)
    keepOut: () => {
      if (!V?.keepOutEls) return [];
      const inv = V.root?.getScreenCTM?.()?.inverse();
      return V.keepOutEls.filter(Boolean).map((k) => {
        if (k instanceof Element && k.childElementCount === 0 && typeof k.getBBox === 'function') {
          if (!k.isConnected) return null;
          let b;
          try { b = k.getBBox(); } catch { return null; }
          if (!b || (!b.width && !b.height)) return null;
          const s = inv && k.getScreenCTM?.();
          if (!s) return [b.x, b.y, b.width, b.height];
          const m = inv.multiply(s);
          const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]
            .map(([px, py]) => [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f]);
          return {
            x0: Math.min(...pts.map((q) => q[0])), x1: Math.max(...pts.map((q) => q[0])),
            y0: Math.min(...pts.map((q) => q[1])), y1: Math.max(...pts.map((q) => q[1])),
          };
        }
        return k;
      }).filter(Boolean);
    },
    onChange: (rec) => {
      V?.labelLayer?.classList.toggle('is-off', !!rec);
    },
  });

  function regHit(node, kind, extra = null) {
    if (!node || !nameDefs[kind]) return;
    const fillMap = {
      carA: ROLE.drug.text, carB: ROLE.drug.text,
      sensor: ROLE.ink.text, gene: ROLE.ink.text, cart: ROLE.ink.text,
      agA: ROLE.antigen.text, agB: ROLE.antigen.text,
      bareBLung: INK.type2, bareBTumor: ROLE.plum.text,
      lung: tone('healthy', 'subject').text, tumor: ROLE.plum.text,
    };
    names.add(node, {
      kind,
      fill: fillMap[kind] || INK.type,
      name: () => nameDefs[kind]()[0],
      gloss: () => nameDefs[kind]()[1],
      ...(extra || {}),
    });
  }

  // -------------------------------------------------------------------- controls (100% parity with main)
  const loop = ctx.loop((dt) => {
    if (!V || state.mode !== 'live' || !sim) return;
    stepFixed(dt);
    syncLiveDOM();
  }, { autoplay: false });

  const playCtrl = ctx.ui.playPause({
    loop,
    onChange: (on) => {
      if (!on) return;
      if (ctx.reducedMotion) {
        loop.pause();
        playCtrl.set(false);
        enterStill();
        return;
      }
      if (state.mode !== 'live' || state.ended) startLive();
    },
  });

  ctx.ui.button({
    label: 'Replay', icon: 'replay', variant: 'ghost',
    onClick: () => {
      state.seedBump++;
      if (ctx.reducedMotion) {
        enterStill();
        ctx.announce('Replayed view.');
        return;
      }
      startLive();
      if (!loop.playing) loop.play();
    },
  });

  ctx.ui.segmented({
    label: 'Targeting rule',
    options: [{ value: 'a', label: 'Attack A' }, { value: 'and', label: 'A AND B' }],
    value: state.rule,
    onChange: (v) => {
      if (v === state.rule) return;
      state.rule = v;
      state.liveLoupe = v === 'a' ? (state.loss > 0 ? 'tumor-a' : 'lung') : (state.loss > 0 ? 'tumor-a' : 'dual');
      if (ctx.reducedMotion) {
        enterStill();
      } else {
        startLive(true);
        if (!loop.playing) loop.play();
      }
      ctx.announce(v === 'a'
        ? 'Rule: attack cells carrying enough marker A.'
        : 'Rule: marker A induces a receptor for marker B; only then can the cell kill a cell carrying B.');
    },
  });

  function applyLoss(v) {
    const next = clamp(Number(v) || 0, 0, 40) / 100;
    if (Math.abs(next - state.loss) < 1e-4) return;
    state.loss = next;
    state.liveLoupe = state.rule === 'a' ? (next > 0 ? 'tumor-a' : 'lung') : (next > 0 ? 'tumor-a' : 'dual');
    if (ctx.reducedMotion) {
      enterStill();
    } else {
      startLive(true);
      if (!loop.playing) loop.play();
    }
  }

  const lossSlider = ctx.ui.slider({
    label: 'Antigen loss', min: 0, max: 40, step: 5, value: 0,
    format: (v) => `${v}% of tumor cells lack B`,
    describe: (v) => `${v} percent of tumor cells lack marker B`,
    onInput: applyLoss,
    onChange: applyLoss,
  });
  lossSlider.input.disabled = true;
  lossSlider.el.classList.add('is-disabled');

  const hint = ctx.h('p', {
    class: 'lg-hint',
    text: 'Antigen loss unlocks after you have watched both targeting rules.',
  });
  lossSlider.el.after(hint);

  function markTriedAndMaybeUnlock() {
    state.tried[state.rule] = true;
    if (state.tried.a && state.tried.and && !state.unlocked) {
      state.unlocked = true;
      lossSlider.input.disabled = false;
      lossSlider.el.classList.remove('is-disabled');
      hint.hidden = true;
      ctx.announce('Antigen loss slider unlocked.');
    }
  }

  const footer = ctx.h('p', {
    class: 'lg-footer',
    html: '<b>Experimental.</b> Two-marker CAR-T cells are experimental. Every approved product today uses a single target.',
  });
  ctx.controls.after(footer);

  // -------------------------------------------------------------------- live simulation (shared/agents.js)
  const hash = spatialHash(52);
  const near = [];

  function initSim(M) {
    // Same base seed per rule across loss so pre-kill priming onset stays aligned (MUST-FIX 3)
    const R = rng((state.rule === 'and' ? 911 : 313) + state.seedBump * 17);
    const rl = rng(2024);
    const slots = M.slots.map((s, i) => ({ ...s, i, cell: null, nb: [] }));
    const maxNb = M.rCell * 4.4;
    for (const s of slots) {
      s.nb = slots.filter((q) => q !== s && q.kind === 'tumor' && Math.hypot(q.x - s.x, q.y - s.y) < maxNb);
    }
    const tumorSlots = slots.filter((s) => s.kind === 'tumor');
    const nLoss = Math.round(tumorSlots.length * state.loss);
    const lossSet = new Set(
      [...tumorSlots].sort((a, b) => a.bRank - b.bRank).slice(0, nLoss).map((s) => s.i),
    );
    const cells = slots.map((s, i) => {
      const c = {
        id: i + 1, slot: s, x: s.x, y: s.y, r: M.rCell,
        kind: s.kind, seed: s.seed, nA: s.nA || 4,
        hasB: s.kind === 'tumor' ? !lossSet.has(s.i) : false,
        state: 'alive', // 'alive' | 'dividing' | 'apoptotic'
        divTimer: rl.range(6.5, 10.5),
        divFrac: 0,
        claimed: false,
      };
      s.cell = c;
      return c;
    });
    const ts = [];
    const B = M.bounds;
    for (let i = 0; i < M.nT; i++) {
      ts.push({
        id: 100 + i,
        x: B.x0 - 18 - i * 24,
        y: lerp(B.y0 + 30, B.y1 - 30, (i + 0.5) / M.nT),
        r: M.rT,
        heading: R.range(-0.32, 0.32),
        rng: rng(4000 + i + state.seedBump * 31),
        busy: 0, armed: 0, arming: 0, prey: null,
        ignore: new Map(),
      });
    }
    return {
      M, R, slots, cells, ts,
      nTumor0: tumorSlots.length,
      nLung0: slots.length - tumorSlots.length,
      simT: 0,
      series: [[0, 1]],
      lastLoupeSwitch: -5,
    };
  }

  function stepSim(dt) {
    if (!sim || sim.simT >= RUN_S) return;
    sim.simT += dt;
    const { M, R, cells, ts, simT } = sim;
    const B = M.bounds;
    const live = cells.filter((c) => c.state !== 'apoptotic');
    hash.build(live);

    for (const a of ts) {
      const inside = a.x > B.x0 + a.r * 0.5;
      for (const [cid, until] of a.ignore) if (until < simT) a.ignore.delete(cid);

      if (a.arming > 0) {
        a.arming -= dt;
        if (a.arming <= 0) {
          a.armed = ARMED_FOR;
          if (a.prey && a.prey.hasB && a.prey.state !== 'apoptotic' && !a.prey.claimed) {
            beginKill(a, a.prey);
          } else {
            a.prey = null;
          }
        }
        continue;
      }
      if (a.armed > 0) a.armed = Math.max(0, a.armed - dt);

      if (a.busy > 0) {
        a.busy -= dt;
        if (a.prey) a.heading = Math.atan2(a.prey.y - a.y, a.prey.x - a.x);
        if (a.busy <= 0.25 && a.prey && a.prey.state !== 'apoptotic') {
          a.prey.state = 'apoptotic';
        }
        if (a.busy <= 0) a.prey = null;
        continue;
      }

      let goal = null, bd = 1e9;
      const wantB = state.rule === 'and' && a.armed > 0;
      for (const c of live) {
        if (c.claimed || a.ignore.has(c.id)) continue;
        if (state.rule === 'and' && !wantB && c.kind === 'lung' && c.nA < 2) continue;
        if (wantB && !c.hasB) continue;
        const d = Math.hypot(c.x - a.x, c.y - a.y);
        if (d < bd) { bd = d; goal = c; }
      }
      const speed = (M.compact ? 42 : M.tablet ? 50 : 58) * (inside ? 1 : 1.25);
      const bias = !inside ? { angle: 0, strength: 3.2 } : goal ? { x: goal.x, y: goal.y, strength: 1.9 } : null;
      walk(a, dt, { speed, turn: 1.35, bias, bounds: inside ? B : null });
      if (!inside) continue;

      hash.near(a.x, a.y, a.r + M.rCell + 5, near);
      for (const c of near) {
        if (c.state === 'apoptotic' || c.claimed || a.ignore.has(c.id)) continue;
        if (state.rule === 'a') {
          if (c.kind === 'lung' && c.nA === 1) {
            a.ignore.set(c.id, simT + 14);
            continue;
          }
          beginKill(a, c);
          maybeUpdateLiveLoupe(c.kind === 'lung' ? 'lung' : (c.hasB ? 'tumor-ab' : 'tumor-a'));
          break;
        }
        // A AND B
        if (a.armed > 0) {
          if (c.hasB) {
            beginKill(a, c);
            maybeUpdateLiveLoupe(state.loss > 0 ? 'tumor-ab' : 'dual');
            break;
          }
          if (c.nA >= 2) a.armed = ARMED_FOR;
          a.ignore.set(c.id, simT + 9);
          if (c.kind === 'tumor' && !c.hasB) maybeUpdateLiveLoupe('tumor-a');
          continue;
        }
        // Unprimed: requires nA >= 2 (or tumor) to prime (SHOULD-FIX 5 / ruling 2)
        if (c.kind === 'lung' && c.nA < 2) {
          a.ignore.set(c.id, simT + 10);
          continue;
        }
        a.arming = ARM_PAUSE;
        a.prey = c;
        a.heading = Math.atan2(c.y - a.y, c.x - a.x);
        if (!c.hasB) a.ignore.set(c.id, simT + 9);
        break;
      }
    }
    relax(ts.filter((a) => a.x > B.x0), { strength: 0.45, pad: 3 });

    // Surviving tumor cells divide into freed neighboring tumor slots, keeping hasB
    for (const c of cells) {
      if (c.kind !== 'tumor' || c.state === 'apoptotic') continue;
      if (c.state === 'dividing') {
        c.divFrac += dt / 1.4;
        if (c.divFrac >= 1) {
          c.state = 'alive';
          c.divFrac = 0;
          const free = c.slot.nb.filter((s) => !s.cell || s.cell.state === 'apoptotic');
          if (free.length) {
            const ns = free[Math.floor(R() * free.length)];
            const target = ns.cell;
            target.hasB = c.hasB;
            target.state = 'alive';
            target.claimed = false;
            target.divTimer = R.range(5.5, 9.0);
          }
        }
        continue;
      }
      c.divTimer -= dt;
      if (c.divTimer > 0) continue;
      c.divTimer = R.range(5.0, 8.2);
      const free = c.slot.nb.filter((s) => !s.cell || s.cell.state === 'apoptotic');
      if (free.length) { c.state = 'dividing'; c.divFrac = 0.01; }
    }

    const tc = cells.filter((c) => c.kind === 'tumor' && c.state !== 'apoptotic').length;
    if (simT / RUN_S - sim.series[sim.series.length - 1][0] >= 0.01) {
      sim.series.push([clamp(simT / RUN_S, 0, 1), tc / sim.nTumor0]);
    }
    if (simT >= 10) markTriedAndMaybeUnlock();
    if (simT >= RUN_S) finishLive();
  }

  function beginKill(a, c) {
    c.claimed = true;
    a.prey = c;
    a.busy = 0.9;
    a.heading = Math.atan2(c.y - a.y, c.x - a.x);
  }

  function maybeUpdateLiveLoupe(nextTarget) {
    if (!sim || !st) return;
    if (state.liveLoupe === nextTarget || sim.simT - sim.lastLoupeSwitch < 2.5) return;
    sim.lastLoupeSwitch = sim.simT;
    state.liveLoupe = nextTarget;
    st.redraw();
    syncLiveDOM();
  }

  function finishLive() {
    state.ended = true;
    loop.pause();
    playCtrl.set(false);
    syncLiveDOM();
    if (!sim) return;
    const tum = sim.cells.filter((c) => c.kind === 'tumor' && c.state !== 'apoptotic').length;
    const dead = sim.cells.filter((c) => c.kind === 'lung' && c.state === 'apoptotic').length;
    const lungWord = dead === 0 ? 'no healthy lung cells were harmed'
      : dead > sim.nLung0 * 0.5 ? 'most healthy lung cells were killed'
      : 'some healthy lung cells were killed';
    const tumWord = tum === 0 ? 'the tumor was cleared'
      : tum >= sim.nTumor0 * 0.6 ? 'the tumor grew back from cells lacking marker B'
      : 'some tumor cells survived';
    ctx.announce(`${state.rule === 'a' ? 'Attack A' : 'A AND B'}: ${tumWord}, and ${lungWord}.`);
  }

  const stepFixed = fixedStep(stepSim, { dt: 1 / 60, max: 6 });

  function enterStill() {
    loop.pause();
    playCtrl.set(false);
    state.mode = 'still';
    state.ended = true;
    sim = null;
    if (ctx.reducedMotion) markTriedAndMaybeUnlock();
    st?.redraw();
  }

  function startLive(withFade = false) {
    state.mode = 'live';
    state.ended = false;
    state.liveLoupe = state.rule === 'a' ? (state.loss > 0 ? 'tumor-a' : 'lung') : (state.loss > 0 ? 'tumor-a' : 'dual');
    if (st) {
      sim = initSim(layoutMeta(st.layout.name));
      st.redraw();
      syncLiveDOM();
      if (withFade && V?.sceneG && !ctx.reducedMotion && ctx.visible) {
        fadeTw?.kill();
        fadeTw = gsap.fromTo(V.sceneG, { opacity: 0.72 }, { opacity: 1, duration: F.DUR.quick, ease: F.EASE.fade });
      }
    }
  }

  // -------------------------------------------------------------------- live SVG pool (zero alloc/frame)
  function buildLiveField(parent, M) {
    const cellG = g(parent, { class: 'fk-live-cells' });
    const tG = g(parent, { class: 'fk-live-t' });
    const fxG = g(parent, { class: 'fk-live-fx' });
    const cNodes = sim.cells.map((c, idx) => {
      const wrap = g(cellG);
      const isHit = (c.kind === 'lung' && idx === 0) || (c.kind === 'tumor' && idx === sim.nLung0);
      if (c.kind === 'lung') {
        const alive = drawLungCell(wrap, { x: c.x, y: c.y, r: c.r, nA: c.nA, seed: c.seed, slotAngs: c.slot.angs, state: 'healthy', emph: state.rule === 'a' && c.nA === 1 ? 'subject' : 'context', pinLen: M.pinLen, pinR: M.pinR, hit: isHit });
        const dead = drawLungCell(wrap, { x: c.x, y: c.y, r: c.r, nA: c.nA, seed: c.seed, slotAngs: c.slot.angs, state: 'apoptotic', emph: 'context', pinLen: M.pinLen, pinR: M.pinR });
        if (isHit) regHit(alive.wrap, 'lung');
        return { kind: 'lung', alive: alive.wrap, dead: dead.wrap };
      }
      const aliveB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r, hasB: true, seed: c.seed, state: 'alive', pinLen: M.pinLen, pinR: M.pinR, hit: isHit });
      const aliveNoB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r, hasB: false, seed: c.seed, state: 'alive', pinLen: M.pinLen, pinR: M.pinR });
      const divB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r * 0.94, hasB: true, seed: c.seed, state: 'dividing', pinLen: M.pinLen, pinR: M.pinR, ang: (idx % 2 ? 22 : -28) });
      const divNoB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r * 0.94, hasB: false, seed: c.seed, state: 'dividing', pinLen: M.pinLen, pinR: M.pinR, ang: (idx % 2 ? 22 : -28) });
      const deadB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r, hasB: true, seed: c.seed, state: 'apoptotic', pinLen: M.pinLen, pinR: M.pinR });
      const deadNoB = drawTumorCell(wrap, { x: c.x, y: c.y, r: c.r, hasB: false, seed: c.seed, state: 'apoptotic', pinLen: M.pinLen, pinR: M.pinR });
      if (isHit) regHit(aliveB.wrap, 'tumor');
      return { kind: 'tumor', aliveB: aliveB.wrap, aliveNoB: aliveNoB.wrap, divB: divB.wrap, divNoB: divNoB.wrap, deadB: deadB.wrap, deadNoB: deadNoB.wrap };
    });

    const tNodes = sim.ts.map((a, idx) => {
      const wrap = g(tG);
      const isHit = idx === 0;
      const mk = (mode, docked, emph = 'subject') => drawCarT(wrap, { x: 0, y: 0, r: a.r, polarity: 0, mode, emph, seed: idx + 1, docked, hit: isHit && docked === false && mode === (state.rule === 'a' ? 'a' : 'primed') });
      const aRear = state.rule === 'a' ? mk('a', false) : null;
      const aFront = state.rule === 'a' ? mk('a', true) : null;
      const unp = state.rule === 'and' ? mk('unprimed', false, 'context') : null;
      const prm = state.rule === 'and' ? mk('priming', false, 'subject') : null;
      const pRear = state.rule === 'and' ? mk('primed', false, 'subject') : null;
      const pFront = state.rule === 'and' ? mk('primed', true, 'subject') : null;
      if (isHit) regHit((aRear || pRear).wrap, 'cart');
      const ring = recognition(fxG, { x: 0, y: 0, r: M.rT * 0.65, line: 'cd8', chip: true, chipR: M.compact ? 5.2 : 6.0, ang: -45 });
      setAutoAlpha(ring.grp, 0);
      return { wrap, aRear, aFront, unp, prm, pRear, pFront, ring };
    });
    return { cNodes, tNodes };
  }

  function syncLiveDOM() {
    if (!sim || !V?.live) return;
    const { cells, ts, nTumor0, nLung0, series } = sim;
    const { cNodes, tNodes } = V.live;
    let aliveTumor = 0, deadLung = 0;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i], nd = cNodes[i];
      if (nd.kind === 'lung') {
        const isDead = c.state === 'apoptotic';
        if (isDead) deadLung++;
        setAutoAlpha(nd.alive, isDead ? 0 : 1);
        setAutoAlpha(nd.dead, isDead ? 1 : 0);
      } else {
        const isDead = c.state === 'apoptotic';
        const isDiv = c.state === 'dividing';
        if (!isDead) aliveTumor++;
        setAutoAlpha(nd.aliveB, !isDead && !isDiv && c.hasB ? 1 : 0);
        setAutoAlpha(nd.aliveNoB, !isDead && !isDiv && !c.hasB ? 1 : 0);
        setAutoAlpha(nd.divB, isDiv && c.hasB ? 1 : 0);
        setAutoAlpha(nd.divNoB, isDiv && !c.hasB ? 1 : 0);
        setAutoAlpha(nd.deadB, isDead && c.hasB ? 1 : 0);
        setAutoAlpha(nd.deadNoB, isDead && !c.hasB ? 1 : 0);
      }
    }
    const B = sim.M.bounds;
    for (let i = 0; i < ts.length; i++) {
      const a = ts[i], nd = tNodes[i];
      const vis = a.x > B.x0 - a.r * 1.4;
      setAutoAlpha(nd.wrap, vis ? 1 : 0);
      const deg = (a.heading / D2R) * (a.busy > 0 ? 1 : 0.35); // full aim when docked so granules face the synapse; gentle tilt while patrolling
      nd.wrap.setAttribute('transform', `translate(${fx(a.x)} ${fx(a.y)}) rotate(${fx(deg)})`);
      if (state.rule === 'a') {
        setAutoAlpha(nd.aRear.wrap, a.busy > 0 ? 0 : 1);
        setAutoAlpha(nd.aFront.wrap, a.busy > 0 ? 1 : 0);
      } else {
        const isArming = a.arming > 0;
        const isArmed = a.armed > 0;
        setAutoAlpha(nd.unp.wrap, !isArming && !isArmed ? 1 : 0);
        setAutoAlpha(nd.prm.wrap, isArming ? 1 : 0);
        setAutoAlpha(nd.pRear.wrap, isArmed && a.busy <= 0 ? 1 : 0);
        setAutoAlpha(nd.pFront.wrap, isArmed && a.busy > 0 ? 1 : 0);
        if (isArming && nd.prm.pArc) {
          nd.prm.pArc.arc.setAttribute('d', primingArcD(0, 0, nd.prm.pArc.R, 1 - a.arming / ARM_PAUSE));
        }
      }
      if (a.busy > 0.2 && a.prey) {
        const mx = (a.x + a.prey.x) / 2, my = (a.y + a.prey.y) / 2;
        nd.ring.grp.setAttribute('transform', `translate(${fx(mx)} ${fx(my)})`);
        setAutoAlpha(nd.ring.grp, 1);
      } else {
        setAutoAlpha(nd.ring.grp, 0);
      }
    }
    V.chart.setCurve(series, 1.0);
    V.mTumor.set(aliveTumor / nTumor0);
    V.mDmg.set(deadLung / nLung0);
  }

  // -------------------------------------------------------------------- staged still field: DESKTOP
  function drawStillDesktop(fieldG, labelG, M, spec) {
    const { slots, rCell, rT, pinLen, pinR } = M;
    const targets = {};
    let sources = { main: { x: 482, y: 264, r: 38 } };

    if (spec.rule === 'a') {
      const apoLungIdx = new Set([1, 2, 5, 10, 12]);
      const apoTumorIdx = new Set([14, 16, 18, 21, 22]);
      // pins turned off the line to a close neighbour, so no two glyphs touch in the cluster's centre
      const tumorPinOff = { 18: 25, 22: 11.5 };
      const lungPinAngs = { 11: [-150], 12: [-20, 160] };
      let lungHitDone = false, tumorHitDone = false;
      slots.forEach((slot, idx) => {
        if (slot.kind === 'lung') {
          if (slot.nA === 1) {
            const c = drawLungCell(fieldG, { x: slot.x, y: slot.y, r: rCell, nA: 1, seed: slot.seed, state: 'healthy', emph: 'subject', pinLen, pinR, angs: lungPinAngs[idx] ?? null, slotAngs: slot.angs, hit: !lungHitDone });
            if (!lungHitDone) { regHit(c.wrap, 'lung'); lungHitDone = true; }
            if (idx === 0) targets.survLung = c;
          } else if (idx === 13 && spec.pct === 0) {
            // Featured higher-A (3-A) lung cell on right flank being killed
            drawLungCell(fieldG, { x: 460, y: 264, r: rCell, nA: 3, seed: slot.seed, state: 'healthy', emph: 'subject', pinLen, pinR, angs: [-4, 118, -124] });
            sources = { main: { x: 482, y: 264, r: 38 } };
          } else if (apoLungIdx.has(idx) || (idx === 13 && spec.pct > 0)) {
            const c = drawLungCell(fieldG, { x: slot.x, y: slot.y, r: rCell, nA: slot.nA, seed: slot.seed, state: 'apoptotic', emph: 'context', pinLen, pinR, angs: lungPinAngs[idx] ?? null, slotAngs: slot.angs });
            if (idx === 2) targets.apoLung = c;
          }
        } else {
          const hasB = spec.pct === 0 ? true : (slot.bRank >= spec.loss);
          if (slot.featured && spec.pct > 0) {
            // 1 remaining B-loss tumor cell being killed at the loupe (matches 1/10 meter sliver!)
            const c = drawTumorCell(fieldG, { x: 460, y: 264, r: rCell, hasB: false, seed: slot.seed, state: 'alive', pinLen, pinR, hit: true });
            regHit(c.wrap, 'tumor'); tumorHitDone = true;
            sources = { main: { x: 482, y: 264, r: 38 } };
          } else if (apoTumorIdx.has(idx)) {
            const c = drawTumorCell(fieldG, { x: slot.x, y: slot.y, r: rCell, hasB, seed: slot.seed, state: 'apoptotic', pinLen, pinR, pinOff: tumorPinOff[idx] ?? null, hit: !tumorHitDone && idx === 16 });
            if (!tumorHitDone && idx === 16) { regHit(c.wrap, 'tumor'); tumorHitDone = true; }
            if (idx === 16) targets.apoTumor = c;
          }
        }
      });

      const patrols = [
        { x: 148, y: 208, pol: -150, seed: 1 },
        { x: 300, y: 226, pol: 18, seed: 2 },
        { x: 338, y: 282, pol: -35, seed: 3 },
        { x: 174, y: 344, pol: 18, seed: 4 },
      ];
      patrols.forEach((tp, i) => {
        const ct = drawCarT(fieldG, { x: tp.x, y: tp.y, r: rT, polarity: tp.pol, mode: 'a', seed: tp.seed, docked: false, hit: i === 3 });
        if (i === 3) { regHit(ct.wrap, 'cart'); targets.cart = ct; }
      });
      // Featured docked killer CAR-T with front-polarized granules (SHOULD-FIX 3)
      drawCarT(fieldG, { x: 506, y: 264, r: rT, polarity: 180, mode: 'a', seed: 5, docked: true });
      recognition(fieldG, { x: 483, y: 264, r: 10.5, line: 'cd8', chip: true, chipR: 6.2, ang: -45 });

      // Minimal, crisp field labels in open cream (B.5)
      label(labelG, { x: 28, y: 68, name: 'Surviving lung', gloss: ['1 A only'], fill: tone('healthy', 'subject').text, to: targets.survLung.edge(-110, 2) });
      label(labelG, { x: 210, y: 68, name: 'Killed lung', gloss: ['2–3 A'], fill: INK.type2, to: targets.apoLung.edge(-100, 2) });
      label(labelG, { x: 350, y: 68, name: 'Killed tumor', gloss: [spec.pct > 0 ? 'A+B & B-loss' : '4 A + 3 B'], fill: ROLE.plum.text, to: targets.apoTumor.edge(-88, 2) });
      label(labelG, { x: 28, y: 446, name: 'CAR-T cell', fill: ROLE.ink.text, to: targets.cart.edge(135, 2) });

    } else {
      // A AND B: all 14 healthy lung cells stay intact with strengthened outlines (B.6)
      slots.forEach((slot, idx) => {
        if (slot.kind !== 'lung') return;
        const isBotLensLung = idx === 13 && spec.pct === 0;
        // lower-left lung cell stands clear of the unprimed CAR-T cell's leader
        const isLeaderSide = idx === 9 && spec.pct === 0;
        // pins turned off the "Killed tumor" leader (top) and the unprimed CAR-T cell's leader (lower left)
        const stillAngs = isBotLensLung ? [-4, 128, -128]
          : isLeaderSide ? [-100, 30]
          : idx === 2 && spec.pct === 0 ? [112, 197, 315]
          : null;
        const c = drawLungCell(fieldG, {
          x: isBotLensLung ? 444 : isLeaderSide ? slot.x + 20 : slot.x, y: isBotLensLung ? 372 : slot.y,
          r: rCell, nA: slot.nA, seed: slot.seed, state: 'healthy', emph: 'context',
          pinLen, pinR, hit: idx === 0,
          angs: stillAngs, slotAngs: slot.angs,
        });
        if (idx === 0) { regHit(c.wrap, 'lung'); targets.lung = c; }
      });

      if (spec.pct === 0) {
        // 3 apoptotic plum tumor remnants; 1 last live A+B tumor cell at top lens (matches 1/10 sliver, MUST-FIX 4)
        [14, 19, 21].forEach((idx, k) => {
          const s = slots[idx];
          const c = drawTumorCell(fieldG, { x: s.x, y: s.y, r: rCell, hasB: true, seed: s.seed, state: 'apoptotic', pinLen, pinR });
          if (k === 2) targets.apoTumor = c;
        });
        const featT = drawTumorCell(fieldG, { x: 452, y: 218, r: rCell, hasB: true, seed: 34, state: 'alive', pinLen, pinR, hit: true });
        regHit(featT.wrap, 'tumor');

        // Unprimed pale-blue CAR-T (sensor only) clearly separated & labeled (B.3)
        const unp = drawCarT(fieldG, { x: 112, y: 274, r: rT, polarity: 14, mode: 'unprimed', emph: 'context', seed: 1 });
        targets.unp = unp;
        // Priming CAR-T directly beside nA=2 lung cell (slot 6 at 152,226) and nA=3 (slot 8 at 158,312) — NEVER beside 1-A! (SHOULD-FIX 5)
        const prm = drawCarT(fieldG, { x: 196, y: 256, r: rT, polarity: -155, mode: 'priming', emph: 'subject', seed: 2, frac: 0.64 });
        targets.prm = prm;
        // Primed CAR-T docked at top lens killing the last A+B tumor cell (front-polarized granules!)
        drawCarT(fieldG, { x: 500, y: 218, r: rT, polarity: 180, mode: 'primed', seed: 5, docked: true });
        recognition(fieldG, { x: 477, y: 218, r: 10.2, line: 'cd8', chip: true, chipR: 6.0, ang: -45 });
        // Primed CAR-T at bottom lens beside intact 3-A lung cell (off-chip in clean gap!)
        const skipT = drawCarT(fieldG, { x: 492, y: 372, r: rT, polarity: 180, mode: 'primed', seed: 4, docked: false, hit: true });
        regHit(skipT.wrap, 'cart');
        cleanOffChip(fieldG, { x: 470, y: 372, r: 6.2 });

        sources = {
          top: { x: 476, y: 218, r: 36 },
          bot: { x: 468, y: 372, r: 34 },
        };

        // Clean, zero-crossing labels in open cream (B.3 + B.5; dropped "Tumor cleared" per MUST-FIX 4)
        label(labelG, { x: 28, y: 68, name: 'Healthy lung', gloss: ['A only'], fill: tone('healthy', 'subject').text, to: targets.lung.edge(-110, 2) });
        label(labelG, { x: 182, y: 68, name: 'Priming (hours)', fill: ROLE.ink.text, to: targets.prm.edge(-86, 4) });
        label(labelG, { x: 344, y: 68, name: 'Killed tumor', fill: ROLE.plum.text, to: slots[14] ? [slots[14].x + 2, slots[14].y - rCell * 0.85] : [240, 194] });
        label(labelG, { x: 28, y: 446, name: 'Unprimed CAR-T cell', gloss: ['sensor only'], fill: ROLE.ink.text, to: targets.unp.edge(118, 2) });

      } else {
        const liveTarget = spec.endLiveCount ?? 10;
        const isFull = liveTarget >= 10;
        const dividingIdx = isFull ? new Set() : new Set([14, 19]);
        const openIdx = isFull ? new Set() : new Set([20, 23, 21, 18, 22].slice(0, Math.max(0, 10 - liveTarget - 1)));
        const apoIdx = isFull ? new Set() : new Set([16]);
        let tumorHitDone = false;

        slots.forEach((slot, idx) => {
          if (slot.kind !== 'tumor') return;
          if (openIdx.has(idx)) return;
          if (apoIdx.has(idx)) {
            drawTumorCell(fieldG, { x: slot.x, y: slot.y, r: rCell, hasB: true, seed: slot.seed, state: 'apoptotic', pinLen, pinR });
            return;
          }
          if (dividingIdx.has(idx)) {
            const c = drawTumorCell(fieldG, { x: slot.x, y: slot.y, r: rCell * 0.94, hasB: false, seed: slot.seed, state: 'dividing', pinLen, pinR, ang: idx === 14 ? 18 : -30 });
            if (idx === 14) targets.dividing = c;
            return;
          }
          const tx = slot.featured ? 454 : (idx === 23 ? 430 : slot.x);
          const ty = slot.featured ? 264 : (idx === 23 ? 314 : slot.y);
          const c = drawTumorCell(fieldG, { x: tx, y: ty, r: rCell, hasB: false, seed: slot.seed, state: 'alive', pinLen, pinR, hit: !tumorHitDone && idx === 15 });
          if (!tumorHitDone && idx === 15) { regHit(c.wrap, 'tumor'); tumorHitDone = true; targets.escape = c; }
        });
        sources = { main: { x: 478, y: 264, r: 38 } };

        const patrols = isFull
          ? [{ x: 196, y: 268, pol: 16, seed: 1 }, { x: 278, y: 238, pol: -18, seed: 2 }, { x: 356, y: 258, pol: 140, seed: 3 }]
          : [{ x: 198, y: 262, pol: 16, seed: 1 }, { x: 382, y: 292, pol: -28, seed: 2 }, { x: 356, y: 250, pol: 155, seed: 3 }];
        patrols.forEach((tp, i) => {
          const ct = drawCarT(fieldG, { x: tp.x, y: tp.y, r: rT, polarity: tp.pol, mode: 'primed', seed: tp.seed, docked: false, hit: i === 0 });
          if (i === 0) regHit(ct.wrap, 'cart');
        });
        // Featured primed CAR-T facing B-loss tumor with clean gap for dashed off-chip
        drawCarT(fieldG, { x: 502, y: 264, r: rT, polarity: 180, mode: 'primed', seed: 5, docked: false });
        cleanOffChip(fieldG, { x: 480, y: 264, r: 6.2 });

        label(labelG, { x: 28, y: 68, name: 'Healthy lung', gloss: ['A only'], fill: tone('healthy', 'subject').text, to: targets.lung.edge(-110, 2) });
        if (!isFull && targets.dividing) {
          label(labelG, { x: 222, y: 68, name: 'B-loss tumor dividing', fill: ROLE.plum.text, to: targets.dividing.edge(-86, 2) });
        } else if (targets.escape) {
          label(labelG, { x: 286, y: 68, name: 'B-loss tumor', gloss: ['A only'], fill: ROLE.plum.text, to: targets.escape.edge(-86, 2) });
        }
      }
    }
    return sources;
  }

  // -------------------------------------------------------------------- staged still field: TABLET & COMPACT
  function drawStillCompactOrTablet(fieldG, labelG, M, spec, isTab) {
    const { slots, rCell, rT, pinLen, pinR } = M;
    const fT = isTab ? [464, 198] : [206, 152];
    const fCar = isTab ? [508, 198] : [244, 152];
    const fChip = isTab ? [486, 198] : [226, 152];

    if (spec.rule === 'a') {
      const apoLung = isTab ? new Set([1, 2, 5, 8, 10]) : new Set([1, 4, 6]);
      const apoTumor = isTab ? new Set([11, 13, 14, 16]) : new Set([8, 10, 11]);
      let lungHit = false, tumHit = false;
      slots.forEach((slot, idx) => {
        if (slot.kind === 'lung') {
          if (slot.nA === 1) {
            const c = drawLungCell(fieldG, { x: slot.x, y: slot.y, r: rCell, nA: 1, seed: slot.seed, state: 'healthy', emph: 'subject', pinLen, pinR, slotAngs: slot.angs, hit: !lungHit });
            if (!lungHit) { regHit(c.wrap, 'lung'); lungHit = true; }
          } else if (apoLung.has(idx)) {
            drawLungCell(fieldG, { x: slot.x, y: slot.y, r: rCell, nA: slot.nA, seed: slot.seed, state: 'apoptotic', emph: 'context', pinLen, pinR, slotAngs: slot.angs });
          }
        } else {
          const hasB = spec.pct === 0 ? true : slot.bRank >= spec.loss;
          if (apoTumor.has(idx)) {
            const c = drawTumorCell(fieldG, { x: slot.x, y: slot.y, r: rCell, hasB, seed: slot.seed, state: 'apoptotic', pinLen, pinR, hit: !tumHit });
            if (!tumHit) { regHit(c.wrap, 'tumor'); tumHit = true; }
          }
        }
      });
      if (spec.pct === 0) {
        drawLungCell(fieldG, { x: fT[0], y: fT[1], r: rCell, nA: 3, seed: 99, state: 'healthy', emph: 'subject', pinLen, pinR, angs: [-4, 120, -124] });
      } else {
        const c = drawTumorCell(fieldG, { x: fT[0], y: fT[1], r: rCell, hasB: false, seed: 99, state: 'alive', pinLen, pinR, hit: true });
        regHit(c.wrap, 'tumor');
      }
      const dk = drawCarT(fieldG, { x: fCar[0], y: fCar[1], r: rT, polarity: 180, mode: 'a', seed: 1, docked: true, hit: true });
      regHit(dk.wrap, 'cart');
      recognition(fieldG, { x: fChip[0], y: fChip[1], r: isTab ? 9.5 : 8.5, line: 'cd8', chip: true, chipR: isTab ? 5.8 : 5.2, ang: -45 });
      if (isTab) {
        drawCarT(fieldG, { x: 146, y: 162, r: rT, polarity: 20, mode: 'a', seed: 2 });
        drawCarT(fieldG, { x: 268, y: 214, r: rT, polarity: -25, mode: 'a', seed: 3 });
        text(labelG, 20, 314, '1 A lung survives', 'fk-gloss', { fill: tone('healthy', 'subject').text });
        text(labelG, 580, 314, spec.pct > 0 ? '2–3 A lung & B-loss tumor killed' : '2–3 A lung & tumor killed', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      } else {
        drawCarT(fieldG, { x: 112, y: 136, r: rT, polarity: 30, mode: 'a', seed: 2 });
        text(labelG, 14, 244, '1 A survives', 'fk-gloss', { fill: tone('healthy', 'subject').text });
        text(labelG, 314, 244, spec.pct > 0 ? 'Lung & B-loss killed' : '2–3 A & tumor killed', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      }
    } else {
      slots.forEach((slot, idx) => {
        if (slot.kind !== 'lung') return;
        const c = drawLungCell(fieldG, { x: slot.x, y: slot.y, r: rCell, nA: slot.nA, seed: slot.seed, state: 'healthy', emph: 'context', pinLen, pinR, slotAngs: slot.angs, hit: idx === 0 });
        if (idx === 0) regHit(c.wrap, 'lung');
      });
      if (spec.pct === 0) {
        const apoT = isTab ? [11, 13, 16] : [8, 11];
        apoT.forEach((idx) => {
          const s = slots[idx];
          drawTumorCell(fieldG, { x: s.x, y: s.y, r: rCell, hasB: true, seed: s.seed, state: 'apoptotic', pinLen, pinR });
        });
        const ft = drawTumorCell(fieldG, { x: fT[0], y: fT[1], r: rCell, hasB: true, seed: 35, state: 'alive', pinLen, pinR, hit: true });
        regHit(ft.wrap, 'tumor');
        const dk = drawCarT(fieldG, { x: fCar[0], y: fCar[1], r: rT, polarity: 180, mode: 'primed', seed: 1, docked: true, hit: true });
        regHit(dk.wrap, 'cart');
        recognition(fieldG, { x: fChip[0], y: fChip[1], r: isTab ? 9.2 : 8.2, line: 'cd8', chip: true, chipR: isTab ? 5.6 : 5.0, ang: -45 });
        // Priming CAR-T beside nA=2/3 lung cell
        if (isTab) {
          drawCarT(fieldG, { x: 184, y: 196, r: rT, polarity: -155, mode: 'priming', seed: 2, frac: 0.62 });
          drawCarT(fieldG, { x: 106, y: 152, r: rT, polarity: 10, mode: 'unprimed', emph: 'context', seed: 3 });
          text(labelG, 20, 314, 'Lung spared (A only)', 'fk-gloss', { fill: tone('healthy', 'subject').text });
          text(labelG, 580, 314, 'Last tumor cell targeted', 'fk-gloss', { anchor: 'end', fill: ROLE.plum.text });
        } else {
          drawCarT(fieldG, { x: 126, y: 148, r: rT, polarity: -160, mode: 'priming', seed: 2, frac: 0.62 });
          text(labelG, 14, 244, 'Lung spared', 'fk-gloss', { fill: tone('healthy', 'subject').text });
          text(labelG, 314, 244, 'Tumor targeted', 'fk-gloss', { anchor: 'end', fill: ROLE.plum.text });
        }
      } else {
        const nTumor = slots.filter((s) => s.kind === 'tumor').length;
        const liveTarget = spec.endLiveCount ?? nTumor;
        const isFull = liveTarget >= nTumor;
        const openPool = isTab ? [13, 14, 18, 12, 17] : [9, 10];
        const openIdx = isFull ? new Set() : new Set(openPool.slice(0, Math.max(0, nTumor - liveTarget - 1)));
        let tumHit = false;
        slots.forEach((slot, idx) => {
          if (slot.kind !== 'tumor') return;
          if (openIdx.has(idx)) return;
          if (!isFull && ((isTab && idx === 16) || (!isTab && idx === 11))) {
            drawTumorCell(fieldG, { x: slot.x, y: slot.y, r: rCell, hasB: true, seed: slot.seed, state: 'apoptotic', pinLen, pinR });
            return;
          }
          if (!isFull && ((isTab && idx === 11) || (!isTab && idx === 8))) {
            drawTumorCell(fieldG, { x: slot.x, y: slot.y, r: rCell * 0.94, hasB: false, seed: slot.seed, state: 'dividing', pinLen, pinR, ang: -24 });
            return;
          }
          const c = drawTumorCell(fieldG, { x: slot.x, y: slot.y, r: rCell, hasB: false, seed: slot.seed, state: 'alive', pinLen, pinR, hit: !tumHit });
          if (!tumHit) { regHit(c.wrap, 'tumor'); tumHit = true; }
        });
        if (isTab) {
          const p1 = drawCarT(fieldG, { x: 262, y: 214, r: rT, polarity: 14, mode: 'primed', seed: 1, hit: true });
          regHit(p1.wrap, 'cart');
          drawCarT(fieldG, { x: 386, y: 214, r: rT, polarity: -30, mode: 'primed', seed: 2 });
          drawCarT(fieldG, { x: 486, y: 196, r: rT, polarity: 165, mode: 'primed', seed: 3 });
          cleanOffChip(fieldG, { x: 468, y: 196, r: 5.8 });
          text(labelG, 20, 314, 'Lung spared (A only)', 'fk-gloss', { fill: tone('healthy', 'subject').text });
          text(labelG, 580, 314, isFull ? 'B-loss tumor regrows' : 'B-loss tumor dividing', 'fk-gloss', { anchor: 'end', fill: ROLE.plum.text });
        } else {
          // B.6: keep patrolling CAR-Ts & dashed off-chip cleanly spaced in open gaps, never overlapping outlines
          const p1 = drawCarT(fieldG, { x: 132, y: 162, r: rT, polarity: 12, mode: 'primed', seed: 1, hit: true });
          regHit(p1.wrap, 'cart');
          drawCarT(fieldG, { x: 230, y: 196, r: rT, polarity: 0, mode: 'primed', seed: 2 });
          cleanOffChip(fieldG, { x: 251, y: 195, r: 5.0 });
          text(labelG, 14, 244, 'Lung spared', 'fk-gloss', { fill: tone('healthy', 'subject').text });
          text(labelG, 314, 244, isFull ? 'B-loss regrows' : 'B-loss dividing', 'fk-gloss', { anchor: 'end', fill: ROLE.plum.text });
        }
      }
    }
  }

  // -------------------------------------------------------------------- molecular loupe builders
  function drawDesktopLoupes(container, labelG, targetKind, spec, sources) {
    container.replaceChildren();
    const isLive = state.mode === 'live';
    const capY = targetKind === 'dual' ? 30 : 76;
    const capEl = caps(container, 790, capY, spec.cap, { anchor: 'middle', fill: INK.type2 });

    if (targetKind === 'dual') {
      // B.1: Two stacked circular lenses showing BOTH tumor kill (top) AND healthy lung sparing (bottom)
      const topLp = loupe(container, { cx: 790, cy: 160, r: 108, from: isLive ? null : sources?.top, k: 1, layout: 'desktop' });
      // the sensor's name card keeps off the lens's working half and off the docked pair it magnifies
      const src = sources?.top || { x: 476, y: 218, r: 36 };
      const sensorCardOff = { keepOut: [[770, 52, 128, 216], [src.x - src.r - 20, src.y - src.r, 2 * src.r + 50, 2 * src.r]] };
      const topSyn = drawSynapse(topLp.inner, {
        cx: 0, cy: 0, s: 4.85, dy: 10, slotDx: 32,
        rule: 'and', target: 'tumor-ab', showGene: true, small: false, span: 130,
        registerHit: (node, kind) => regHit(node, kind, kind === 'sensor' ? sensorCardOff : null),
      });
      const topBotCap = caps(topLp.labels, 790, 160 + 86, 'Tumor (A + B)', { anchor: 'middle', fill: ROLE.plum.text });

      const botLp = loupe(container, { cx: 790, cy: 374, r: 84, from: isLive ? null : sources?.bot, k: 1, layout: 'desktop' });
      const botSyn = drawSynapse(botLp.inner, {
        cx: 0, cy: 0, s: 3.6, dy: 1, slotDx: 25,
        rule: 'and', target: 'lung', showGene: false, small: true, span: 104, registerHit: regHit,
      });
      // caption raised where the circle is wide enough for it
      const botBotCap = caps(botLp.labels, 790, 374 + 60, 'Healthy lung', { anchor: 'middle', fill: tone('healthy', 'subject').text });

      // Left labels cross no connector: the top one's leader runs above the lens and drops onto the gene
      // (entering clear of the upper tangent); the bottom one sits inside its lens's connector cone
      const rxTop = 922, rxBot = 898;
      const geneT = topLp.map(topSyn.gene[0] - 3, topSyn.gene[1]);
      label(labelG, {
        x: 656, y: 52, anchor: 'end',
        name: '1. Primed by A', gloss: ['induces anti-B CAR', 'gene (hours)'],
        fill: ROLE.ink.text, to: geneT, via: [[geneT[0], 47]],
      });
      label(labelG, {
        x: rxTop, y: 138,
        name: '2. Surface anti-B CAR', gloss: ['kills on B (+)'],
        fill: ROLE.drug.text, to: topLp.map(topSyn.carB[0] + 13, topSyn.carB[1]),
      });
      label(labelG, {
        x: rxTop, y: 206,
        name: 'Marker B', gloss: ['on tumor'],
        fill: ROLE.antigen.text, to: topLp.map(topSyn.agB[0] + 11, topSyn.agB[1]),
      });
      const sensT = botLp.map(botSyn.sensor[0] - 10, botSyn.sensor[1]);
      label(labelG, {
        x: 680, y: sensT[1] + 5, anchor: 'end',
        name: 'Anti-A sensor',
        fill: ROLE.ink.text, to: sensT,
      });
      label(labelG, {
        x: rxBot, y: 348,
        name: 'Anti-B CAR', gloss: ['off (primed)'],
        fill: ROLE.drug.text, to: botLp.map(botSyn.carB[0] + 11, botSyn.carB[1]),
      });
      label(labelG, {
        x: rxBot, y: 408,
        name: 'No B', gloss: ['spared'],
        fill: tone('healthy', 'subject').text, to: botLp.map(botSyn.bareB[0] + 7, botSyn.bareB[1]),
      });
      return [capEl, topBotCap, botBotCap];
    }

    // Single large circular loupe (Attack A or A AND B with B-loss)
    const lcx = 790, lcy = 258, lr = 158;
    const lp = loupe(container, { cx: lcx, cy: lcy, r: lr, from: isLive ? null : sources?.main, k: 1, layout: 'desktop' });
    const syn = drawSynapse(lp.inner, {
      cx: 0, cy: 0, s: 6.9, dy: 24, slotDx: 44,
      rule: spec.rule, target: targetKind, showGene: spec.rule === 'and', small: false, span: 186, registerHit: regHit,
    });
    const botCap = targetKind === 'lung' ? 'Healthy lung' : targetKind === 'tumor-ab' ? 'Tumor (A + B)' : 'Tumor (B lost)';
    const botCapEl = caps(lp.labels, lcx, lcy + 132, botCap, { anchor: 'middle', fill: targetKind === 'lung' ? tone('healthy', 'subject').text : ROLE.plum.text });

    const rx = 974;
    if (spec.rule === 'a') {
      label(labelG, { x: rx, y: 170, name: 'Anti-A CAR', gloss: ['kills on A (+)'], fill: ROLE.drug.text, to: lp.map(syn.carA[0] + 18, syn.carA[1]) });
      label(labelG, { x: rx, y: 262, name: 'Marker A', gloss: [targetKind === 'lung' ? 'on lung too' : targetKind === 'tumor-a' ? 'kept on tumor' : 'on tumor'], fill: ROLE.antigen.text, to: lp.map(syn.agA[0] + 14, syn.agA[1]) });
      if (targetKind === 'tumor-ab' && syn.agB) {
        label(labelG, { x: rx, y: 344, name: 'Marker B', gloss: ['ignored'], fill: INK.type2, to: lp.map(syn.agB[0] + 14, syn.agB[1]) });
      } else if (syn.bareB) {
        label(labelG, { x: rx, y: 344, name: 'No B', gloss: targetKind === 'lung' ? [] : ['ignored'], fill: INK.type2, to: lp.map(syn.bareB[0], syn.bareB[1]) });
      }
    } else {
      label(labelG, {
        x: 642, y: 112, anchor: 'end',
        name: '1. Primed by A', gloss: ['induces anti-B CAR', 'gene (hours)'],
        fill: ROLE.ink.text, to: lp.map(syn.gene[0] - 10, syn.gene[1]),
      });
      label(labelG, {
        x: 632, y: 398, anchor: 'end',
        name: 'Anti-A sensor',
        fill: ROLE.ink.text, to: lp.map(syn.sensor[0] - 18, syn.sensor[1]),
      });
      label(labelG, {
        x: rx, y: 228,
        name: '2. Surface anti-B CAR', gloss: targetKind === 'tumor-ab' ? ['kills on B (+)'] : ['off'],
        fill: ROLE.drug.text, to: lp.map(syn.carB[0] + 16, syn.carB[1]),
      });
      if (targetKind === 'tumor-ab' && syn.agB) {
        label(labelG, { x: rx, y: 326, name: 'Marker B', gloss: ['on tumor'], fill: ROLE.antigen.text, to: lp.map(syn.agB[0] + 14, syn.agB[1]) });
      } else if (syn.bareB) {
        label(labelG, { x: rx, y: 326, name: 'No B', gloss: ['tumor escapes'], fill: ROLE.plum.text, to: lp.map(syn.bareB[0] + 12, syn.bareB[1]) });
      }
    }
    return [capEl, botCapEl];
  }

  function drawBoxedSynapse(container, keyG, { x, y, w, h, keyY, chars, targetKind, spec, useCircle = false } = {}) {
    container.replaceChildren();
    keyG.replaceChildren();
    const badgeLayer = g(container, { class: 'fk-mag-badges' });
    let items = [];

    if (targetKind === 'dual') {
      // Split rectangular magnifier: left = Tumor (A + B), right = Healthy lung (spared)
      const mg = magnifier(container, { x, y, w, h });
      const splitX = x + Math.round(w * 0.56);
      const s = h >= 200 ? 4.0 : 3.7;
      const leftG = g(mg.inner);
      const lid = uid(container, 'cl');
      const cpL = el('clipPath', { id: lid }, container);
      el('rect', { x: fx(x), y: fx(y), width: fx(splitX - x), height: fx(h) }, cpL);
      leftG.setAttribute('clip-path', `url(#${lid})`);
      const synL = drawSynapse(leftG, {
        cx: (x + splitX) / 2, cy: y + h * 0.49, s, dy: 9, slotDx: h >= 200 ? 27 : 25,
        rule: 'and', target: 'tumor-ab', showGene: true, small: true, span: (splitX - x) * 0.6, registerHit: regHit,
      });
      const rightG = g(mg.inner);
      const rid = uid(container, 'cr');
      const cpR = el('clipPath', { id: rid }, container);
      el('rect', { x: fx(splitX), y: fx(y), width: fx(x + w - splitX), height: fx(h) }, cpR);
      rightG.setAttribute('clip-path', `url(#${rid})`);
      const synR = drawSynapse(rightG, {
        cx: (splitX + x + w) / 2, cy: y + h * 0.49, s, dy: 9, slotDx: h >= 200 ? 22 : 20,
        rule: 'and', target: 'lung', showGene: false, small: true, span: (x + w - splitX) * 0.6, registerHit: regHit,
      });
      el('line', { x1: fx(splitX), y1: fx(y), x2: fx(splitX), y2: fx(y + h), stroke: INK.lead, 'stroke-width': 1.2 }, container);
      caps(badgeLayer, (x + splitX) / 2, y + h - 8, 'Tumor (A+B)', { anchor: 'middle', fill: ROLE.plum.text });
      caps(badgeLayer, (splitX + x + w) / 2, y + h - 8, 'Lung', { anchor: 'middle', fill: tone('healthy', 'subject').text });

      badge(badgeLayer, synL.sensor[0] - 28, synL.sensor[1], 1, { fill: ROLE.ink.text });
      badge(badgeLayer, synL.carB[0] + 24, synL.carB[1] - 15, 2, { fill: ROLE.drug.text });
      badge(badgeLayer, synR.bareB[0] + 18, synR.bareB[1] - 11, 3, { fill: tone('healthy', 'subject').text });
      items = [
        { n: 1, name: 'Anti-A sensor → anti-B CAR gene (hours)', fill: ROLE.ink.text },
        { n: 2, name: 'Surface anti-B CAR (kills on B, +)', fill: ROLE.drug.text },
        { n: 3, name: 'Lung: no B (primed CAR off, spared)', fill: tone('healthy', 'subject').text },
      ];
    } else {
      let inner, cx, cy, s;
      if (useCircle) {
        const r = Math.min(w, h) / 2;
        cx = x + w / 2; cy = y + h / 2; s = 5.0;
        const lp = loupe(container, { cx, cy, r, from: null, k: 1 });
        inner = lp.inner;
        const syn = drawSynapse(inner, {
          cx: 0, cy: 0, s, dy: 14, slotDx: 34,
          rule: spec.rule, target: targetKind, showGene: spec.rule === 'and', small: true, span: r + 8, registerHit: regHit,
        });
        const botCap = targetKind === 'lung' ? 'Healthy lung' : targetKind === 'tumor-ab' ? 'Tumor (A + B)' : 'Tumor (B lost)';
        caps(badgeLayer, cx, cy + r - 20, botCap, { anchor: 'middle', fill: targetKind === 'lung' ? tone('healthy', 'subject').text : ROLE.plum.text });
        const map = (pt) => lp.map(pt[0], pt[1]);
        items = placeSingleBadges(badgeLayer, syn, spec, targetKind, map);
      } else {
        const mg = magnifier(container, { x, y, w, h });
        cx = x + w / 2; cy = y + h * 0.48; s = h >= 200 ? 4.6 : 4.2;
        const syn = drawSynapse(mg.inner, {
          cx, cy, s, dy: h >= 200 ? 11 : 9, slotDx: 40,
          rule: spec.rule, target: targetKind, showGene: spec.rule === 'and', small: true, span: w * 0.55, registerHit: regHit,
        });
        const botCap = targetKind === 'lung' ? 'Healthy lung' : targetKind === 'tumor-ab' ? 'Tumor (A + B)' : 'Tumor (B lost)';
        caps(badgeLayer, cx, y + h - 8, botCap, { anchor: 'middle', fill: targetKind === 'lung' ? tone('healthy', 'subject').text : ROLE.plum.text });
        items = placeSingleBadges(badgeLayer, syn, spec, targetKind, (pt) => pt);
      }
    }
    // Lift badgeLayer above the magnifier/loupe paper fill so badges & bottom caps render on top
    container.append(badgeLayer);
    return drawKey(keyG, x, keyY, items, { chars, gap: 2 });
  }

  function placeSingleBadges(badgeLayer, syn, spec, targetKind, map) {
    if (spec.rule === 'a') {
      const p1 = map(syn.carA), p2 = map(syn.agA), p3 = map(syn.bareB || syn.agB || [syn.carA[0] + 64, syn.agA[1]]);
      badge(badgeLayer, p1[0] - 42, p1[1] - 4, 1, { fill: ROLE.drug.text });
      badge(badgeLayer, p2[0] - 42, p2[1] + 2, 2, { fill: ROLE.antigen.text });
      badge(badgeLayer, p3[0] + 38, syn.bareB ? p3[1] - 12 : p3[1] + 2, 3, { fill: INK.type2 });
      return [
        { n: 1, name: 'Anti-A CAR (kills on A, +)', fill: ROLE.drug.text },
        { n: 2, name: targetKind === 'lung' ? 'Marker A (on lung too)' : targetKind === 'tumor-a' ? 'Marker A (kept on tumor)' : 'Marker A (on tumor)', fill: ROLE.antigen.text },
        { n: 3, name: targetKind === 'lung' ? 'No B' : targetKind === 'tumor-ab' ? 'Marker B (ignored)' : 'No B (ignored)', fill: INK.type2 },
      ];
    }
    const p1 = map(syn.sensor), p2 = map(syn.carB), p3 = map(syn.bareB || syn.agB);
    const b3Fill = targetKind === 'tumor-ab' ? ROLE.antigen.text : ROLE.plum.text;
    badge(badgeLayer, p1[0] - 40, p1[1], 1, { fill: ROLE.ink.text });
    badge(badgeLayer, p2[0] + 44, p2[1] - 10, 2, { fill: ROLE.drug.text });
    badge(badgeLayer, p3[0] + 42, syn.bareB ? p3[1] - 11 : p3[1] + 2, 3, { fill: b3Fill });
    return [
      { n: 1, name: 'Anti-A sensor → anti-B CAR gene (hours)', fill: ROLE.ink.text },
      { n: 2, name: targetKind === 'tumor-ab' ? 'Surface anti-B CAR (kills on B, +)' : 'Surface anti-B CAR (off)', fill: ROLE.drug.text },
      { n: 3, name: targetKind === 'tumor-ab' ? 'Marker B (on tumor)' : 'No B (tumor escapes)', fill: b3Fill },
    ];
  }

  // -------------------------------------------------------------------- master draw per layout
  function draw(root, L) {
    fadeTw?.kill(); fadeTw = null;
    root.setAttribute('tabindex', '-1');
    const M = layoutMeta(L.name);
    const nTumor = M.slots.filter((s) => s.kind === 'tumor').length;
    const nLung = M.slots.length - nTumor;
    const nLungLow = M.slots.filter((s) => s.kind === 'lung' && s.nA === 1).length;
    const spec = stillSpec(state.rule, state.loss, nTumor, nLung, nLungLow);
    const keepOutEls = [];
    const sceneG = g(root, { class: 'lg-scene' });
    const labelLayer = g(root, { class: 'lg-labels', style: 'pointer-events:none' });
    if (state.mode === 'live' && (!sim || sim.M.name !== M.name)) sim = initSim(M);
    let chart, mTumor, mDmg, live = null;

    if (L.name === 'desktop') {
      // No redundant 17-px in-plate headline (B.5); single crisp top-left header + marker key
      const hdr = caps(root, 28, 30, 'Lung tissue with a tumor', { fill: INK.type2 });
      const mk = inlineMarkerKey(root, { x: 244, y: 28, gap: 44, pr: 4.7, len: 6.4 });
      keepOutEls.push(hdr, mk);

      tissueGround(sceneG, M.ground);
      const fieldG = g(sceneG, { class: 'fk-field' });
      const loupeG = g(sceneG, { class: 'fk-loupes' });

      let sources = null;
      if (state.mode === 'live' && sim) {
        live = buildLiveField(fieldG, M);
      } else {
        sources = drawStillDesktop(fieldG, labelLayer, M, spec);
      }
      const loupeLabelsG = g(labelLayer, { class: 'lg-loupe-labels' });
      const tgt = state.mode === 'live' ? state.liveLoupe : spec.loupeTarget;
      const loupeCapEls = drawDesktopLoupes(loupeG, loupeLabelsG, tgt, spec, sources);
      if (loupeCapEls) keepOutEls.push(...loupeCapEls);

      el('line', { x1: 28, y1: 472, x2: L.w - 28, y2: 472, stroke: INK.frame, 'stroke-width': 1 }, root);
      chart = createChart(root, { x0: 84, x1: 564, y0: 516, y1: 626, titleX: 28, titleY: 496 });

      const mx = 626, mw = 498;
      // "Illustrative" appears once top-right; meters say "Not measured" (B.5 + rule 19)
      const nm = caps(root, mx + mw, 496, 'Not measured', { anchor: 'end', fill: INK.type3 });
      mTumor = segmentMeter(root, { x: mx, y: 524, w: mw, h: 19, count: 6, gap: 6, role: 'plum', title: 'Tumor cells remaining' });
      mDmg = segmentMeter(root, { x: mx, y: 582, w: mw, h: 19, count: 6, gap: 6, role: 'brake', title: 'Healthy tissue damage' });
      const nt = lines(root, mx, 634, F.wrap(spec.note, 88), 'fk-note', { fill: INK.type2, lh: 16 });
      keepOutEls.push(nm, mTumor.grp, mDmg.grp, nt);

    } else if (L.name === 'tablet') {
      const hdr = caps(root, 20, 28, 'Lung tissue with a tumor', { fill: INK.type2 });
      const mk = inlineMarkerKey(root, { x: 232, y: 26, gap: 40, pr: 4.4, len: 5.8 });
      keepOutEls.push(hdr, mk);

      tissueGround(sceneG, M.ground);
      const fieldG = g(sceneG, { class: 'fk-field' });
      if (state.mode === 'live' && sim) live = buildLiveField(fieldG, M);
      else drawStillCompactOrTablet(fieldG, labelLayer, M, spec, true);

      el('line', { x1: 20, y1: 328, x2: L.w - 20, y2: 328, stroke: INK.frame, 'stroke-width': 1 }, root);
      const capEl = caps(root, 20, 352, spec.capShort, { fill: INK.type2 });
      keepOutEls.push(capEl);
      const boxG = g(sceneG);
      const keyG = g(root, { class: 'lg-key' });
      const tgt = state.mode === 'live' ? state.liveLoupe : spec.loupeTarget;
      drawBoxedSynapse(boxG, keyG, { x: 20, y: 364, w: 288, h: 214, keyY: 604, chars: 38, targetKind: tgt, spec, useCircle: false });

      chart = createChart(root, { x0: 380, x1: 580, y0: 380, y1: 464, titleX: 332, titleY: 352 });
      const mx = 332, mw = 248;
      caps(root, mx + mw, 508, 'Not measured', { anchor: 'end', fill: INK.type3 });
      mTumor = segmentMeter(root, { x: mx, y: 538, w: mw, h: 17, count: 6, gap: 5, role: 'plum', title: 'Tumor cells remaining' });
      mDmg = segmentMeter(root, { x: mx, y: 590, w: mw, h: 17, count: 6, gap: 5, role: 'brake', title: 'Healthy tissue damage' });
      const nt = lines(root, mx, 638, F.wrap(spec.note, 38), 'fk-note', { fill: INK.type2, lh: 16 });
      keepOutEls.push(keyG, chart.ck, mTumor.grp, mDmg.grp, nt);

    } else {
      // Compact phone (328 × 772 — 102 px shorter than proto's 874! Fixes B.6)
      // Left-stacked header + marker key stay completely clear of top-right HTML ctx.tag pills
      const hdr = caps(root, 14, 24, 'Lung tissue', { fill: INK.type2 });
      const mk = inlineMarkerKey(root, { x: 20, y: 46, gap: 38, pr: 4.0, len: 5.0 });
      keepOutEls.push(hdr, mk);

      tissueGround(sceneG, M.ground);
      const fieldG = g(sceneG, { class: 'fk-field' });
      if (state.mode === 'live' && sim) live = buildLiveField(fieldG, M);
      else drawStillCompactOrTablet(fieldG, labelLayer, M, spec, false);

      const capEl = caps(root, 14, 266, spec.capShort, { fill: INK.type2 });
      keepOutEls.push(capEl);
      const boxG = g(sceneG);
      const keyG = g(root, { class: 'lg-key' });
      const tgt = state.mode === 'live' ? state.liveLoupe : spec.loupeTarget;
      const afterKey = drawBoxedSynapse(boxG, keyG, { x: 14, y: 274, w: 300, h: 176, keyY: 472, chars: 44, targetKind: tgt, spec, useCircle: false });

      const chY = Math.max(554, afterKey + 6);
      chart = createChart(root, { x0: 62, x1: 314, y0: chY + 24, y1: chY + 66, titleX: 14, titleY: chY, compact: true });
      const mY = chY + 98;
      caps(root, L.w - 14, mY + 11, 'Not measured', { anchor: 'end', fill: INK.type3 });
      mTumor = segmentMeter(root, { x: 14, y: mY + 20, w: 300, h: 14, count: 6, gap: 5, role: 'plum', title: 'Tumor cells remaining' });
      mDmg = segmentMeter(root, { x: 14, y: mY + 64, w: 300, h: 14, count: 6, gap: 5, role: 'brake', title: 'Healthy tissue damage' });
      const nt = lines(root, 14, mY + 98, F.wrap(spec.note, 50), 'fk-note', { fill: INK.type2, lh: 14.5 });
      keepOutEls.push(keyG, mTumor.grp, mDmg.grp, nt);
    }

    if (state.mode === 'still') {
      chart.setCurve(spec.curve, spec.tSnap);
      mTumor.set(spec.tumorVal);
      mDmg.set(spec.dmgVal);
    }
    V = { root, L, M, sceneG, labelLayer, keepOutEls, chart, mTumor, mDmg, live };
    if (state.mode === 'live' && live) syncLiveDOM();
  }

  // Initial state: still snapshot on mount (nothing moves on its own, §4 F; Play starts live sim)
  if (ctx.reducedMotion) markTriedAndMaybeUnlock();
  state.ended = true;

  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 10.4: lung tissue with a tumor, molecular contact close-up, and outcome chart' },
    draw,
    onLayout() {
      names.sync();
    },
  });

  // Ensure namer hides cleanly when page shrinks/focus shifts
  return {
    destroy() {
      loop.pause();
      fadeTw?.kill(); fadeTw = null;
      names.hide();
      footer.remove();
      hint.remove();
    },
  };
}
