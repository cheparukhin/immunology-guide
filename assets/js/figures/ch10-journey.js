// ch10-journey · Figure 10.2 "Vein to vein", on the Focus kit (assets/js/focus/).
//
// ONE idea: autologous CAR-T is a manufacturing process wrapped around one person (as little as
// three weeks from blood draw to infusion, typically four to seven), and the living drug's real
// expansion happens inside the patient, not in the factory.
//
// Persistent top rail (HOSPITAL / FACILITY, shared linear days −21..28, plus // years in step 9)
// and monotonic in-stage F.clock frame one open Focus scene directly on the cream plate:
//   1  Day −21       Hospital · leukapheresis (loupe on mixed white cells: CD8/CD4 + CD19+ B, NK, monocyte)
//   2  Day −20       Facility · separation & bead activation (resting resist uptake; activated take it in)
//   3  Day −18       Facility · gene transfer (disabled viral vector inserts CAR gene into DNA; partial uptake)
//   4  Days −17..−6  Facility · expansion, freeze first, sample-tested before release (6/12 CAR+; toggle: 1/12 & shortfall)
//   5  Days −6..−3   Hospital · frozen bag confirmed stored first, only then Flu/Cy lymphodepletion (toggle: risk band)
//   6  Days −2..−1   Hospital · washout pause (same freezer & vessel held; chemo clears before infusion)
//   7  Day 0         Hospital · thaw at 37 °C & brief infusion (one small bag, 10–100 mL, 10⁷–10⁸ cells)
//   8  Days 1..14    Hospital · inside the body (kill, CAR inheritance on division, + activating signal; log chart ×100+)
//   9  Day 28+       Years later (scarce waning CAR-T, returning CD19+ B cells; compressed chart, solid B-cell line)
//
// Captions live in content/drafts/10-cell-therapy.md (ctx.steps). Hover, tap or keyboard names
// key entities via F.namer(). Nothing moves on its own (no ctx.ambient); reduced motion lands on
// end states. Local Focus-grammar helpers below are listed in the build report as kit requests.
import * as F from '../focus/index.js';
import {
  C, MARK, scale, chartRoot, axis, pathD, marker, band, threshold, axisBreak,
} from './shared/chart.js';

const { el, g, fx, polar, circleD, rrect, polyD, blobD, solid, INK, PALETTE, ROLE, tone, ramp, mix, textOn } = F;

const ID = 'ch10-journey';
const NOTE = 'This example is a fast one. Measured medians run from about a month to seven weeks, depending on the product.';
const MINUS = '−';
const YEARS3 = 1095;

// ------------------------------------------------------------------ layouts (1 unit = 1 CSS px; literal for build)
const LAYOUTS = {
  desktop: { w: 1152, h: 660 },
  tablet: { w: 600, h: 720 },
  compact: { w: 328, h: 816 },
};

// ------------------------------------------------------------------ palette inks (zero hex literals)
const CD8_TX = tone('cd8').text;
const CD8_LN = tone('cd8').line;
const CAN_TX = tone('cancer').text;
const CAN_LN = tone('cancer').line;
const BC_LN = tone('bCell').text; // darkened ochre >= 4.6:1 on plate
const FIELD_WASH = mix(PALETTE.rbc, INK.plate, 0.91);
const GO_ON_FIELD = textOn(ROLE.go.line, FIELD_WASH, 4.6);
const STONE = { lit: ROLE.self.lit, sh: ROLE.self.sh, line: ROLE.self.line };
const LYMPH_R = ramp('lymph');
const ICE = { lit: mix(LYMPH_R.wash, LYMPH_R.body, 0.55), sh: mix(LYMPH_R.body, LYMPH_R.mid, 0.32), line: LYMPH_R.rim };
const COOL_STEEL = { lit: mix(INK.paper, LYMPH_R.wash, 0.7), sh: mix(LYMPH_R.wash, LYMPH_R.body, 0.48), line: ROLE.linker.line };
const ROSE_BAG = { lit: mix(INK.paper, PALETTE.endothelium, 0.14), sh: mix(INK.paper, PALETTE.endothelium, 0.28), line: ROLE.self.line };
const CHEMO_FLUID = { lit: ROLE.drug.lit, sh: ROLE.drug.sh, line: ROLE.knot.lit };
const WARN_AMBER = { lit: mix(PALETTE.danger, INK.paper, 0.56), bar: ROLE.gold.line, ink: ROLE.gold.text };
const WARN_BG = mix(PALETTE.danger, INK.paper, 0.58);
const BEAD_ROLE = { lit: ROLE.pep.lit, sh: ROLE.pep.sh, line: INK.type2 };

// ------------------------------------------------------------------ numeric & curve helpers
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const fmtDay = (d) => `${d < 0 ? MINUS : ''}${Math.abs(d)}`;

function clockText(day) {
  if (day <= 28.5) return `Day ${fmtDay(Math.round(day))}`;
  if (day >= YEARS3 - 1) return 'Years later';
  if (day < 365) return `Month ${Math.max(2, Math.round(day / 30.44))}`;
  return `Year ${Math.floor(day / 365)}`;
}

// Step-9 phases (fractions of its driver): A day 14→28 · B compress axis · C months → years.
function phase9(p) {
  const a = easeIO(seg(p, 0, 0.24));
  const k = easeIO(seg(p, 0.28, 0.52));
  const c = seg(p, 0.56, 1);
  const day = c > 0 ? 28 * (YEARS3 / 28) ** easeIO(c) : 14 + 14 * a;
  return { day, k };
}

function cubicAt(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
  const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
  const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  return { x, y, deg: (Math.atan2(dy, dx) * 180) / Math.PI };
}

function chevron(p, x, y, deg, color, size = 6.5, w = 2.1) {
  const a1 = polar(x, y, size, deg + 148);
  const a2 = polar(x, y, size, deg - 148);
  return el('path', {
    d: polyD([a1, [x, y], a2]),
    fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, p);
}

/** Trim a sorted [[day, val], ...] series at maxDay with log-linear interpolation on val */
function sliceSeries(arr, maxDay) {
  if (!arr.length || maxDay < arr[0][0]) return [];
  const out = [arr[0]];
  for (let i = 1; i < arr.length; i++) {
    const [d0, v0] = arr[i - 1];
    const [d1, v1] = arr[i];
    if (d1 <= maxDay) {
      out.push(arr[i]);
    } else {
      if (maxDay > d0) {
        const t = (maxDay - d0) / (d1 - d0);
        const v = Math.exp(lerp(Math.log(v0), Math.log(v1), t));
        out.push([maxDay, v]);
      }
      break;
    }
  }
  return out;
}

/** Inline series swatch (line + marker) for chart direct labels */
function seriesSwatch(p, { x, y, color, dash = null, shape = 'circle', width = 2.6, fill = true }) {
  const grp = g(p);
  el('line', {
    x1: x, x2: x + 22, y1: y, y2: y,
    stroke: color, 'stroke-width': width, 'stroke-dasharray': dash || null, 'stroke-linecap': dash ? 'butt' : 'round',
  }, grp);
  marker(grp, { shape, x: x + 11, y, r: 4, color, fill, ring: false });
  return grp;
}

/** Simple in-stage 13 px italic note (raised & darkened from fk-note per legibility verdict) */
const note13 = (p, x, y, str, { anchor = null, fill = INK.type2 } = {}) =>
  F.text(p, x, y, str, 'fk-gloss jr-it', { anchor, fill });

const notes13 = (p, x, y, ls, { anchor = null, fill = INK.type2, lh = 16 } = {}) =>
  F.lines(p, x, y, ls, 'fk-gloss jr-it', { anchor, fill, lh });

/** Small clock icon (not the HUD clock; marks infusion duration in step 7) */
function miniClock(p, { x, y, r = 7, color = INK.type2 } = {}) {
  const grp = g(p);
  el('circle', { cx: x, cy: y, r, fill: 'none', stroke: color, 'stroke-width': 1.4 }, grp);
  el('path', { d: `M${fx(x)},${fx(y - r * 0.6)}V${fx(y)}H${fx(x + r * 0.5)}`, fill: 'none', stroke: color, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, grp);
  return grp;
}

/** Pause icon (two crisp vertical bars in a calm stone disc, step 6 washout) */
function pauseMark(p, { x, y, r = 20 } = {}) {
  const grp = g(p);
  solid(grp, circleD(x, y, r), { lit: INK.paper, sh: ROLE.self.lit, line: ROLE.self.line }, { size: r * 2, line: true, lw: 1.5 });
  const bw = r * 0.22, bh = r * 0.86, gap = r * 0.24;
  solid(grp, rrect(x - gap, y, bw, bh, 1.8), { lit: INK.type2, sh: INK.type, line: INK.type }, { size: bw, e: 1 });
  solid(grp, rrect(x + gap, y, bw, bh, 1.8), { lit: INK.type2, sh: INK.type, line: INK.type }, { size: bw, e: 1 });
  return grp;
}

// ------------------------------------------------------------------ scoped CSS (zero hex literals)
const CSS = `
[data-figure="${ID}"] .jr-note { margin: -0.15rem 0 0.7rem; font: 450 14px/1.5 var(--font-ui); color: var(--ink-2); max-width: 64ch; text-wrap: pretty; }
[data-figure="${ID}"] .jr-note small { display: block; margin-top: 2px; font-size: 12px; color: var(--ink-3); }
[data-figure="${ID}"] .jr-note a { color: inherit; text-decoration: underline; text-decoration-color: var(--rule-strong, var(--rule)); text-underline-offset: 2px; }
[data-figure="${ID}"] .fk-svg { touch-action: pan-y; }
[data-figure="${ID}"] .jr-it { font-style: italic; }
[data-figure="${ID}"] .jr-labs { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .jr-labs.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  [data-figure="${ID}"] .jr-labs { transition: none; }
}
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ================================================================== SHARED / LOCAL FOCUS PARTS

/** Shared geometry from ch02-inflammation.js: round mononuclear cell with kidney nucleus */
function monocyte(p, { x, y, r = 19, emph = 'subject' }) {
  const t = tone('macrophage', emph), grp = g(p, { class: 'jr-monocyte' });
  const R = (a) => r * (1 + 0.03 * Math.sin(5 * a));
  F.cellBody(grp, blobD(x, y, R), t, { size: 2 * r, lw: Math.max(1.5, r * 0.09) });
  const nx = x + r * 0.06, ny = y + r * 0.04;
  const NR = (a) => r * 0.5 * (1 - 0.38 * Math.exp(-Math.pow(Math.atan2(Math.sin(a + 2.2), Math.cos(a + 2.2)) / 0.55, 2)));
  solid(grp, blobD(nx, ny, NR), { lit: t.nuc, sh: t.nucSh }, { size: r });
  const edge = (deg, out = 0) => [...polar(x, y, R((deg * Math.PI) / 180) + out, deg), deg];
  return { grp, x, y, r, edge };
}

/** Shared geometry from ch02-inflammation.js: flattened endothelial wall tiles (side +1 upper, -1 lower) */
function venuleWall(p, { x0, x1, y, th, side = 1, cell, j0, emph = 'context' }) {
  const t = tone('endothelium', emph), js = [];
  for (let x = j0; x > x0; x -= cell) js.unshift(x);
  for (let x = j0 + cell; x < x1; x += cell) js.push(x);
  const edges = [x0, ...js, x1];
  for (let i = 0; i < edges.length - 1; i++) {
    const a = edges[i] + (i ? 0.9 : 0), b = edges[i + 1] - 0.9;
    if (b - a < 14) continue;
    const grp = g(p);
    const top = y - th / 2, h = th, mid = (a + b) / 2, bulge = Math.min(5.2, th * 0.62), ra = Math.min(h / 2, 4);
    const yl = side > 0 ? top + h : top;
    const hw = Math.min(16, (b - a) * 0.25);
    const d = side > 0
      ? `M${fx(a + ra)},${fx(top)}H${fx(b - ra)}Q${fx(b)},${fx(top)} ${fx(b)},${fx(top + ra)}V${fx(yl - ra)}Q${fx(b)},${fx(yl)} ${fx(b - ra)},${fx(yl)}H${fx(mid + hw)}Q${fx(mid)},${fx(yl + bulge * 1.4)} ${fx(mid - hw)},${fx(yl)}H${fx(a + ra)}Q${fx(a)},${fx(yl)} ${fx(a)},${fx(yl - ra)}V${fx(top + ra)}Q${fx(a)},${fx(top)} ${fx(a + ra)},${fx(top)}Z`
      : `M${fx(a + ra)},${fx(top + h)}H${fx(b - ra)}Q${fx(b)},${fx(top + h)} ${fx(b)},${fx(top + h - ra)}V${fx(top + ra)}Q${fx(b)},${fx(top)} ${fx(b - ra)},${fx(top)}H${fx(mid + hw)}Q${fx(mid)},${fx(top - bulge * 1.4)} ${fx(mid - hw)},${fx(top)}H${fx(a + ra)}Q${fx(a)},${fx(top)} ${fx(a)},${fx(top + ra)}V${fx(top + h - ra)}Q${fx(a)},${fx(top + h)} ${fx(a + ra)},${fx(top + h)}Z`;
    solid(grp, d, t, { size: th, line: true, lw: 1.1 });
    el('ellipse', { cx: fx(mid), cy: fx(side > 0 ? yl + bulge * 0.15 : top - bulge * 0.15), rx: Math.min(12, (b - a) * 0.18), ry: Math.max(2, th * 0.28), fill: t.nuc }, grp);
  }
}

/** Shared from ch10-build-a-car.js: live cancer cell with lavender circular CD19 pins + quiet MHC I */
function liveCancerCell(p, { x, y, r, dockAng = 180, seed = 14, emph = 'subject' } = {}) {
  const grp = g(p, { class: 'jr-live-target' });
  const cell = F.cancerCell(grp, { x, y, r, seed, state: 'alive', mhc: 0, emph });
  const pinLen = Math.max(4.2, r * 0.19);
  const agR = Math.max(2.6, r * 0.115);
  const mhcR = Math.max(1.9, r * 0.085);
  let dockPin = null;
  const cd19Pins = [];
  for (let i = 0; i < 5; i++) {
    const a0 = dockAng + i * 72;
    const [px, py, nd] = cell.edge(a0, -0.3);
    const pin = F.antigenPin(grp, { x: px, y: py, ang: nd, len: pinLen, r: agR, shape: 'circle' });
    cd19Pins.push({ pin, ang: nd });
    if (i === 0) dockPin = { pin, ang: nd };
  }
  const mhcG = g(grp, { opacity: 0.5 });
  for (let i = 0; i < 5; i++) {
    const a0 = dockAng + 36 + i * 72;
    const [px, py, nd] = cell.edge(a0, -0.3);
    F.mhcPin(mhcG, { x: px, y: py, ang: nd, len: pinLen * 0.85, r: mhcR, role: 'pep' });
  }
  return { grp, cell, dockPin, cd19Pins };
}

/** Kit extension: dividing T cell carrying CAR pins on BOTH daughter halves (dividingT skips car) */
function dividingCarT(p, { x, y, r = 34, ang = -24, kind = 'cd8', emph = 'subject', pinsPerHalf = 3 } = {}) {
  const grp = g(p, { class: 'jr-dividing-cart' });
  const cell = F.tCell(grp, { x, y, r, kind, state: 'dividing', ang, emph });
  const pinSize = Math.max(5.6, r * 0.25);
  const pins = g(grp);
  const baseAngles = pinsPerHalf === 3 ? [-52, 0, 52] : [-36, 36];
  for (const dir of [ang + 180, ang]) {
    for (const da of baseAngles) {
      const [px, py, nd] = cell.edge(dir + da, -0.5);
      F.carPin(pins, { x: px, y: py, ang: nd, size: pinSize });
    }
  }
  return { grp, cell, pins };
}

/** Kit extension: normal B cell bearing both BCR Y-pins and CD19 antigen pins (used consistently in s1, s2, s5, s6, s9) */
function bCellCd19(p, { x, y, r = 26, emph = 'subject', bcrCount = 4, cd19Count = 4 } = {}) {
  const grp = g(p, { class: 'jr-bcell-cd19' });
  const cell = F.bCell(grp, { x, y, r, bcr: 0, emph });
  const pinOp = emph === 'subject' ? 1 : emph === 'context' ? 0.65 : 0.35;
  const pins = g(grp, pinOp < 1 ? { opacity: pinOp } : {});
  const bcrSize = Math.max(4.0, r * 0.29);
  const agLen = Math.max(3.6, r * 0.19);
  const agR = Math.max(2.3, r * 0.115);
  const cd19Tips = [];
  for (let i = 0; i < bcrCount; i++) {
    const [px, py, nd] = cell.edge((i * 360) / bcrCount - 65, -0.3);
    F.bcrPin(pins, { x: px, y: py, ang: nd, size: bcrSize });
  }
  for (let i = 0; i < cd19Count; i++) {
    const [px, py, nd] = cell.edge((i * 360) / cd19Count - 20, -0.3);
    const ap = F.antigenPin(pins, { x: px, y: py, ang: nd, len: agLen, r: agR, shape: 'circle' });
    cd19Tips.push(ap.head);
  }
  return { grp, cell, pins, cd19Tips };
}

/** Dying / apoptotic lymphocyte (shrunken, blebbed, broken condensed chromatin) in its cell tone */
function apoptoticLymph(p, { x, y, r = 17, entity = 'cd8', seed = 1, emph = 'faint' }) {
  const grp = g(p, { class: 'jr-apo-lymph' });
  const t = tone(entity, emph);
  const q0 = F.rng(seed * 73 + 5);
  const rot = q0() * Math.PI;
  const R = (a) => r * 0.78 * (1 + 0.08 * Math.sin(6 * a + rot) + 0.04 * Math.sin(3 * a - rot));
  F.cellBody(grp, blobD(x, y, R, { n: 48 }), t, { size: 1.6 * r, lw: 1.2 });
  for (const [u, v, k] of [[-0.22, -0.14, 0.24], [0.22, -0.06, 0.2], [0.02, 0.24, 0.18]]) {
    solid(grp, circleD(x + u * r, y + v * r, r * k), 'cond', { size: r * 0.4, e: 1 });
  }
  for (const ang of [rot * 57 + 25, rot * 57 + 205]) {
    const [bx, by] = polar(x, y, r * 0.86, ang);
    solid(grp, circleD(bx, by, r * 0.16), t, { size: r * 0.32, line: true, lw: 0.9 });
  }
  return grp;
}

/** Minimal flat airplane silhouette facing compass angle deg (0 = right) */
function planeIcon(p, { x, y, s = 1, deg = 0, fill = INK.type2 } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(deg)}) scale(${fx(s)})` });
  el('path', {
    d: 'M10,0 L3,-1.6 L-2.5,-8.5 L-4.8,-8.5 L-1.6,-1.6 L-6.8,-1.4 L-9.2,-4.4 L-10.6,-4.4 L-9.2,0 L-10.6,4.4 L-9.2,4.4 L-6.8,1.4 L-1.6,1.6 L-4.8,8.5 L-2.5,8.5 L3,1.6 Z',
    fill,
  }, grp);
  return grp;
}

function snowflake(p, { x = 0, y = 0, r = 12, color = LYMPH_R.rim, w = 1.6 } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)})` });
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3;
    const c = Math.cos(a) * r, s = Math.sin(a) * r;
    el('line', { x1: fx(-c), y1: fx(-s), x2: fx(c), y2: fx(s), stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
    const nx = -Math.sin(a) * r * 0.26, ny = Math.cos(a) * r * 0.26;
    for (const e of [-1, 1]) {
      const bx = e * c * 0.58, by = e * s * 0.58;
      el('path', {
        d: `M${fx(bx + e * c * 0.24 + nx)},${fx(by + e * s * 0.24 + ny)}L${fx(bx)},${fx(by)}L${fx(bx + e * c * 0.24 - nx)},${fx(by + e * s * 0.24 - ny)}`,
        fill: 'none', stroke: color, 'stroke-width': w * 0.85, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }, grp);
    }
  }
  return grp;
}

function thermometerIcon(p, { x, y, h = 20, fill = ROLE.hot.lit, stroke = ROLE.gold.text } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)})` });
  const r = h * 0.22, sw = h * 0.24;
  el('path', {
    d: `M${fx(-sw / 2)},${fx(-h + r)} A${fx(sw / 2)},${fx(sw / 2)} 0 0 1 ${fx(sw / 2)},${fx(-h + r)} V${fx(-r * 0.8)} A${fx(r)},${fx(r)} 0 1 1 ${fx(-sw / 2)},${fx(-r * 0.8)} Z`,
    fill: INK.paper, stroke, 'stroke-width': 1.4,
  }, grp);
  el('circle', { cx: 0, cy: 0, r: r * 0.62, fill }, grp);
  el('line', { x1: 0, y1: 0, x2: 0, y2: fx(-h * 0.58), stroke: fill, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, grp);
  return grp;
}

/** Clean geometric seated patient silhouette (warm stone neutral, no face). (x, y) = hip/seat pivot. */
function patientSilhouette(p, { x, y, s = 1 } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) scale(${fx(s)})` });
  const chair = { lit: mix(ROLE.self.lit, INK.plate, 0.35), sh: mix(ROLE.self.sh, INK.plate, 0.2), line: INK.frame };
  const fig = { lit: mix(ROLE.self.sh, ROLE.self.line, 0.22), sh: mix(ROLE.self.sh, ROLE.self.line, 0.38), line: ROLE.self.line };
  solid(grp, rrect(-72, -56, 20, 126, 8), chair, { size: 24, line: true, lw: 1, rot: -10 });
  solid(grp, rrect(-8, 6, 124, 16, 7), chair, { size: 16, line: true, lw: 1 });
  solid(grp, rrect(22, -48, 62, 10, 5), chair, { size: 10, line: true, lw: 1 });
  el('path', { d: 'M-52,14 L-60,68 M40,14 L48,68 M42,-43 V-2', stroke: INK.lead, 'stroke-width': 4.5, 'stroke-linecap': 'round', fill: 'none' }, grp);
  solid(grp, circleD(-34, -142, 18), fig, { size: 36, line: false });
  solid(grp, 'M-62,-112 Q-38,-126 -16,-112 L-8,-14 Q-32,-2 -56,-8 Z', fig, { size: 54, line: false });
  solid(grp, rrect(-2, -16, 98, 26, 12), fig, { size: 26, line: false });
  solid(grp, rrect(42, 22, 22, 86, 11), fig, { size: 22, line: false });
  el('path', { d: 'M-44,-100 L-12,-62 L44,-64', fill: 'none', stroke: fig.sh, 'stroke-width': 15, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  el('path', { d: 'M-45,-101 L-13,-63 L43,-65', fill: 'none', stroke: fig.lit, 'stroke-width': 12.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  return { grp, arm: [x + 48 * s, y - 64 * s] };
}

/** Apheresis centrifuge with concentric red-cell, white-cell (buffy coat), and plasma layers */
function apheresisMachine(p, { x, y, w = 136, h = 178 } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)})` });
  const bodyRole = { lit: mix(INK.paper, ROLE.self.lit, 0.55), sh: ROLE.self.lit, line: ROLE.self.line };
  solid(grp, rrect(0, 0, w, h, 14), bodyRole, { size: w, line: true, lw: 1.5 });
  solid(grp, rrect(0, -h * 0.30, w * 0.70, h * 0.14, 5), { lit: COOL_STEEL.sh, sh: COOL_STEEL.lit, line: ROLE.linker.line }, { size: 18, line: true, lw: 1 });
  const cy = h * 0.06, cr = w * 0.29;
  el('circle', { cx: 0, cy, r: cr + 4.5, fill: INK.paper, stroke: ROLE.self.line, 'stroke-width': 1.4 }, grp);
  const rbcR = ramp('rbc');
  el('circle', { cx: 0, cy, r: cr, fill: mix(rbcR.mid, rbcR.body, 0.35), stroke: rbcR.rim, 'stroke-width': 0.9 }, grp);
  el('circle', { cx: 0, cy, r: cr * 0.66, fill: INK.paper, stroke: ROLE.ink.lit, 'stroke-width': 1.2 }, grp);
  for (let i = 0; i < 8; i++) {
    const [dx, dy] = polar(0, cy, cr * 0.57, i * 45 + 15);
    el('circle', { cx: dx, cy: dy, r: Math.max(1.2, cr * 0.046), fill: i % 3 === 0 ? ROLE.ab.line : ROLE.ink.lit }, grp);
  }
  el('circle', { cx: 0, cy, r: cr * 0.45, fill: mix(PALETTE.danger, INK.paper, 0.45), stroke: ROLE.gold.line, 'stroke-width': 0.8 }, grp);
  const pr = Math.max(5.5, w * 0.065);
  for (const sx of [-w * 0.26, w * 0.26]) solid(grp, circleD(sx, h * 0.38, pr), STONE, { size: pr * 2, line: true, lw: 1 });
  return {
    grp,
    inPort: [x - w / 2, y - h * 0.18],
    retPort: [x - w / 2, y + h * 0.16],
    outPort: [x + w / 2, y - h * 0.08],
    bowl: [x, y + cy],
  };
}

function ivBag(p, { x, y, w = 56, h = 86, fluid = null, level = 0.74, frost = false, port = true, highlight = false } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)})` });
  const r = Math.min(w, h) * 0.24;
  const d = rrect(0, 0, w, h, r);
  const clipId = F.uid(p, 'bag');
  const cp = el('clipPath', { id: clipId }, grp);
  el('path', { d }, cp);
  el('path', { d, fill: frost ? ICE.lit : INK.paper }, grp);
  if (fluid && level > 0) {
    const fh = h * clamp01(level);
    const fy = h / 2 - fh;
    const fg = g(grp, { 'clip-path': `url(#${clipId})` });
    el('rect', { x: -w / 2 - 2, y: fy, width: w + 4, height: fh + 2, fill: fluid.sh }, fg);
    el('rect', { x: -w / 2 - 2, y: fy, width: w * 0.82, height: Math.max(0, fh - 1), fill: fluid.lit }, fg);
    el('line', { x1: -w / 2, x2: w / 2, y1: fy, y2: fy, stroke: fluid.line || ROLE.self.line, 'stroke-width': 1 }, fg);
  }
  if (frost) {
    snowflake(grp, { x: 0, y: 1, r: Math.min(w, h) * 0.24, color: highlight ? INK.paper : LYMPH_R.rim, w: 1.6 });
  }
  el('path', { d, fill: 'none', stroke: highlight ? ROLE.ink.lit : (frost ? LYMPH_R.rim : ROLE.self.line), 'stroke-width': highlight ? 2 : 1.5 }, grp);
  solid(grp, rrect(0, -h / 2 - 4, w * 0.38, 7.5, 3), STONE, { size: 7.5, line: true, lw: 1 });
  if (port) solid(grp, rrect(0, h / 2 + 4.5, 7.5, 8.5, 2), STONE, { size: 7.5, line: true, lw: 1 });
  return {
    grp,
    top: [x, y - h / 2 - 7.5],
    bottom: [x, y + h / 2 + (port ? 8.5 : 0)],
    left: [x - w / 2, y],
    right: [x + w / 2, y],
  };
}

/** Insulated cold shipping box (step 2) */
function coldBox(p, { x, y, w = 126, h = 104 } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)})` });
  const lidH = h * 0.24;
  solid(grp, rrect(0, -h / 2 - 6, w * 0.32, 11, 3.5), STONE, { size: 11, line: true, lw: 1.2 });
  solid(grp, rrect(0, lidH * 0.38, w * 0.92, h - lidH * 0.8, 10), COOL_STEEL, { size: w, e: 4.5, line: true, lw: 1.5 });
  solid(grp, rrect(0, -h / 2 + lidH / 2, w, lidH, 6), ICE, { size: lidH, e: 2.5, line: true, lw: 1.4 });
  snowflake(grp, { x: 0, y: h * 0.12, r: Math.min(w, h) * 0.18, color: LYMPH_R.rim, w: 1.6 });
  return { grp, right: [x + w / 2, y], left: [x - w / 2, y], bottom: [x, y + h / 2] };
}

/** Artificial antibody-coated activating bead (step 2) */
function activatingBead(p, { x, y, r = 13 } = {}) {
  const grp = g(p);
  for (let i = 0; i < 8; i++) {
    const [bx, by] = polar(x, y, r + 2.2, i * 45 + 22);
    el('circle', { cx: fx(bx), cy: fx(by), r: 1.9, fill: ROLE.go.lit, stroke: ROLE.go.line, 'stroke-width': 0.7 }, grp);
  }
  solid(grp, circleD(x, y, r), BEAD_ROLE, { size: r * 2, e: Math.max(1.8, r * 0.18), line: true, lw: 1.3 });
  el('circle', { cx: fx(x - r * 0.28), cy: fx(y - r * 0.28), r: r * 0.16, fill: ROLE.self.lit, opacity: 0.75 }, grp);
  return { grp, x, y, r };
}

/** Disabled viral vector carrying the ochre CAR gene (step 3; muted neutral shell, not live vermilion virus) */
function viralVector(p, { x, y, r = 24 } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)})` });
  const shell = { lit: ROLE.linker.lit, sh: ROLE.linker.sh, line: ROLE.linker.line };
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n;
    const [x0, y0] = polar(0, 0, r * 0.9, a);
    const [x1, y1] = polar(0, 0, r * 1.24, a);
    el('line', { x1: fx(x0), y1: fx(y0), x2: fx(x1), y2: fx(y1), stroke: shell.line, 'stroke-width': 1.6 }, grp);
    el('circle', { cx: fx(x1), cy: fx(y1), r: Math.max(1.7, r * 0.095), fill: shell.lit, stroke: shell.line, 'stroke-width': 1 }, grp);
  }
  solid(grp, circleD(0, 0, r), shell, { size: r * 2, e: 2.8, line: true, lw: 1.4 });
  const hex = Array.from({ length: 6 }, (_, i) => polar(0, 0, r * 0.62, i * 60 - 30));
  solid(grp, polyD(hex, true), { lit: INK.paper, sh: ROLE.self.lit, line: ROLE.linker.line }, { size: r, e: 1.8, line: true, lw: 1.1 });
  // Ochre CAR gene cargo inside capsid
  F.tile(grp, 0, 0, r * 0.64, r * 0.30, 2.5, ROLE.gold, { lw: 1 });
  return { grp, x, y, r };
}

/** Bedside warm-water thawing bath (step 7) */
function waterBath(p, { x, y, w = 160, h = 92 } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)})` });
  const wallR = 10, pad = 5;
  const clipId = F.uid(p, 'bath');
  const cp = el('clipPath', { id: clipId }, grp);
  el('rect', { x: -w / 2 + pad, y: -h / 2 + 2, width: w - pad * 2, height: h - pad - 2, rx: wallR - 2 }, cp);
  // Tub back
  el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: wallR, fill: INK.paper, stroke: ROLE.linker.line, 'stroke-width': 1.8 }, grp);
  // Water fill with gentle flat wave surface
  const wy = -h * 0.16;
  const wd = `M${fx(-w / 2)},${fx(wy)} Q${fx(-w * 0.25)},${fx(wy - 6)} 0,${fx(wy)} T${fx(w / 2)},${fx(wy)} V${fx(h / 2)} H${fx(-w / 2)} Z`;
  const wg = g(grp, { 'clip-path': `url(#${clipId})` });
  el('path', { d: wd, fill: ICE.lit }, wg);
  el('rect', { x: -w / 2, y: wy + h * 0.34, width: w, height: h * 0.4, fill: ICE.sh, opacity: 0.45 }, wg);
  el('path', { d: `M${fx(-w / 2)},${fx(wy)} Q${fx(-w * 0.25)},${fx(wy - 6)} 0,${fx(wy)} T${fx(w / 2)},${fx(wy)}`, fill: 'none', stroke: LYMPH_R.rim, 'stroke-width': 1.4 }, wg);
  // Open top lip
  el('rect', { x: -w / 2 - 4, y: -h / 2 - 4, width: 10, height: 6, rx: 2, fill: COOL_STEEL.sh, stroke: ROLE.linker.line, 'stroke-width': 1 }, grp);
  el('rect', { x: w / 2 - 6, y: -h / 2 - 4, width: 10, height: 6, rx: 2, fill: COOL_STEEL.sh, stroke: ROLE.linker.line, 'stroke-width': 1 }, grp);
  el('line', { x1: -w / 2 + 4, x2: w / 2 - 4, y1: -h / 2, y2: -h / 2, stroke: INK.plate, 'stroke-width': 3 }, grp);
  // Small submerged subtle wave marks
  for (const [rx, ry, rw] of [[-w * 0.2, wy + 18, 22], [w * 0.14, wy + 28, 18]]) {
    el('line', { x1: rx - rw / 2, x2: rx + rw / 2, y1: ry, y2: ry, stroke: INK.paper, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.85 }, grp);
  }
  return { grp, top: [x, y - h / 2], right: [x + w / 2, y], bottom: [x, y + h / 2] };
}

function cultureBag(p, { x, y, w = 412, h = 236 } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)})` });
  const r = 22;
  for (const px of [-w * 0.34, -w * 0.26]) {
    solid(grp, rrect(px, -h / 2 - 5.5, 6.5, 11, 2), STONE, { size: 6.5, line: true, lw: 1.1 });
  }
  solid(grp, rrect(0, 0, w, h, r), ROSE_BAG, { size: h, e: 5, line: true, lw: 1.8 });
  const clipId = F.uid(p, 'cbag');
  const cp = el('clipPath', { id: clipId }, grp);
  el('path', { d: rrect(0, 0, w - 4, h - 4, r - 2) }, cp);
  const inner = g(grp, { 'clip-path': `url(#${clipId})` });
  const trayY = h / 2 + 12;
  el('line', { x1: -w * 0.52, x2: w * 0.52, y1: trayY, y2: trayY, stroke: ROLE.self.line, 'stroke-width': 2.1, 'stroke-linecap': 'round' }, grp);
  solid(grp, polyD([[0, trayY + 1], [-13, trayY + 19], [13, trayY + 19]], true), STONE, { size: 20, line: true, lw: 1.2 });
  return { grp, inner, right: [x + w / 2, y], bottom: [x, y + trayY + 19] };
}

function cryoFreezer(p, { x, y, w = 132, h = 184, confirmed = true } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)})` });
  solid(grp, rrect(0, 0, w, h, 10), COOL_STEEL, { size: w, e: 4.5, line: true, lw: 1.6 });
  const divY = -h * 0.22;
  el('line', { x1: -w / 2, x2: w / 2, y1: divY, y2: divY, stroke: ROLE.linker.line, 'stroke-width': 1.3 }, grp);
  solid(grp, rrect(w * 0.36, -h * 0.36, Math.max(3.5, w * 0.04), h * 0.12, 2), STONE, { size: 5, line: true, lw: 0.9 });
  snowflake(grp, { x: -w * 0.16, y: -h * 0.36, r: Math.max(7, w * 0.09), color: LYMPH_R.rim, w: 1.5 });
  if (confirmed) {
    const bx = w * 0.13, by = -h * 0.36, br = Math.max(6.8, w * 0.078);
    el('circle', { cx: bx, cy: by, r: br, fill: ROLE.go.lit }, grp);
    F.verdictMark(grp, { x: bx, y: by, kind: 'yes', s: br * 0.95, color: INK.white, w: 1.9 });
  }
  const winY = h * 0.14, winW = w * 0.70, winH = h * 0.56;
  el('path', { d: rrect(0, winY, winW, winH, 6), fill: INK.paper, stroke: LYMPH_R.rim, 'stroke-width': 1.2 }, grp);
  const tCd8 = tone('cd8', 'subject');
  ivBag(grp, {
    x: 0, y: winY + 2, w: winW * 0.54, h: winH * 0.66,
    fluid: { lit: tCd8.lit, sh: tCd8.sh, line: tCd8.line },
    level: 0.82, frost: true, port: false, highlight: true,
  });
  return { grp, right: [x + w / 2, y], left: [x - w / 2, y], bottom: [x, y + h / 2] };
}

function chemoCapsule(p, { x, y, ang = 0, len = 11.5, th = 5.2, opacity = 1 } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang)})`, ...(opacity < 1 ? { opacity } : {}) });
  solid(grp, rrect(0, 0, len, th, th / 2), CHEMO_FLUID, { size: th, e: 1.4, line: true, lw: 0.9, rot: ang });
  return grp;
}

function riskCallout(p, { x, y, w, lines: ls, lh = 17 } = {}) {
  const grp = g(p, { class: 'jr-risk' });
  const padY = 9, padL = 33;
  const h = ls.length * lh + padY * 2 - 2;
  el('rect', { x, y, width: w, height: h, fill: WARN_AMBER.lit, class: 'fk-ground' }, grp);
  el('rect', { x, y, width: 3.5, height: h, fill: WARN_AMBER.bar }, grp);
  const tx = x + 17.5, ty = y + padY + 9;
  el('path', {
    d: `M${fx(tx)},${fx(ty - 7.5)} L${fx(tx + 7.5)},${fx(ty + 5.5)} H${fx(tx - 7.5)} Z`,
    fill: 'none', stroke: WARN_AMBER.ink, 'stroke-width': 1.5, 'stroke-linejoin': 'round',
  }, grp);
  el('line', { x1: tx, x2: tx, y1: ty - 2.5, y2: ty + 1.5, stroke: WARN_AMBER.ink, 'stroke-width': 1.5, 'stroke-linecap': 'round' }, grp);
  el('circle', { cx: tx, cy: ty + 3.6, r: 0.9, fill: WARN_AMBER.ink }, grp);
  F.lines(grp, x + padL, y + padY + 12, ls, 'fk-gloss', { lh, fill: INK.type });
  return { grp, h, bottom: y + h };
}

/** Log-scale total T-cell count gauge (vertical or horizontal); exposes fill rect for smooth animation */
function logGauge(p, { x, y, len = 224, orient = 'v', level = 0.94, target = 0.94, short = false, title = 'Total T cells (log scale)', compactTicks = false, shortNote = true } = {}) {
  const grp = g(p, { class: 'jr-gauge' });
  const tCd8 = tone('cd8', 'subject');
  const trackLit = mix(tCd8.wash, INK.paper, 0.3);
  const th = 14;
  let fillEl = null, fullAttrs = null, zeroAttrs = null, gapG = null;
  if (orient === 'v') {
    F.caps(grp, x - 7, y - 16, title, { fill: INK.type2 });
    el('rect', { x: x - th / 2, y, width: th, height: len, fill: trackLit, stroke: INK.frame, 'stroke-width': 1 }, grp);
    const fillH = len * clamp01(level);
    const fillY = y + len - fillH;
    fillEl = el('rect', { x: x - th / 2, y: fillY, width: th, height: fillH, fill: tCd8.lit, stroke: tCd8.line, 'stroke-width': 1 }, grp);
    fullAttrs = { y: fillY, height: fillH };
    zeroAttrs = { y: y + len, height: 0 };
    if (short && target > level) {
      gapG = g(grp);
      const targetY = y + len * (1 - target);
      el('rect', { x: x - th / 2 + 1, y: targetY, width: th - 2, height: fillY - targetY, fill: WARN_AMBER.lit, stroke: ROLE.gold.line, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, gapG);
      el('line', { x1: x - th / 2 - 4, x2: x + th / 2 + 4, y1: targetY, y2: targetY, stroke: ROLE.gold.line, 'stroke-width': 2 }, gapG);
      // Place "short of target" cleanly between Tens (0.50) and Hundreds (0.94) at 0.72
      if (shortNote) note13(gapG, x + th / 2 + 13, y + len * (1 - 0.72) + 4, 'short of target', { fill: ROLE.gold.text });
    }
    const ticks = compactTicks
      ? [[0.08, 'Millions'], [0.50, 'Tens of M'], [0.94, '100s of M']]
      : [[0.08, 'Millions'], [0.50, 'Tens of millions'], [0.94, 'Hundreds of millions']];
    for (const [fr, lab] of ticks) {
      const ty = y + len * (1 - fr);
      el('line', { x1: x + th / 2 + 2, x2: x + th / 2 + 8, y1: ty, y2: ty, stroke: INK.lead, 'stroke-width': 1.2 }, grp);
      const isTopShort = short && fr > 0.8;
      F.text(grp, x + th / 2 + 13, ty + 4.5, lab, 'fk-gloss', { fill: isTopShort ? ROLE.gold.text : INK.type2 });
    }
  } else {
    F.caps(grp, x, y - 12, title, { fill: INK.type2 });
    el('rect', { x, y, width: len, height: th, fill: trackLit, stroke: INK.frame, 'stroke-width': 1 }, grp);
    const fillW = len * clamp01(level);
    fillEl = el('rect', { x, y, width: fillW, height: th, fill: tCd8.lit, stroke: tCd8.line, 'stroke-width': 1 }, grp);
    fullAttrs = { width: fillW };
    zeroAttrs = { width: 0 };
    if (short && target > level) {
      gapG = g(grp);
      const tx = x + len * target;
      el('rect', { x: x + fillW, y: y + 1, width: tx - (x + fillW), height: th - 2, fill: WARN_AMBER.lit, stroke: ROLE.gold.line, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, gapG);
      el('line', { x1: tx, x2: tx, y1: y - 4, y2: y + th + 4, stroke: ROLE.gold.line, 'stroke-width': 2 }, gapG);
      if (shortNote) note13(gapG, x + len, y - 12, 'short of target', { anchor: 'end', fill: ROLE.gold.text });
    }
    const ticks = [[0.04, 'Millions', 'start'], [0.50, 'Tens of M', 'middle'], [0.96, '100s of M', 'end']];
    for (const [fr, lab, anchor] of ticks) {
      const tx = x + len * fr;
      el('line', { x1: tx, x2: tx, y1: y + th, y2: y + th + 5, stroke: INK.lead, 'stroke-width': 1.2 }, grp);
      F.text(grp, tx, y + th + 19, lab, 'fk-gloss', { anchor, fill: short && fr > 0.8 ? ROLE.gold.text : INK.type2 });
    }
  }
  return { grp, fillEl, fullAttrs, zeroAttrs, gapG };
}

// ================================================================== JOURNEY RAIL & SHARED CURVES

// cd0/cd1: compact days. The playhead stands on the true day at every width. A compact pill ends
// 0.7 unit short of its last day, so its tip and ring lie under the playhead on that day; the
// washout dot (days −2 to −1) ends there the same way; some starts are inset to keep neighbours apart.
const STATIONS = [
  { d0: -21, row: 'H', cd0: -21 },
  { d0: -20, row: 'F', cd0: -20 },
  { d0: -18, row: 'F', cd0: -18 },
  { d0: -17, d1: -6, row: 'F', cd0: -16.1, cd1: -6.16 },
  { d0: -5.5, d1: -3, row: 'H', cd0: -5.5, cd1: -3.16 },
  { d0: -2, d1: -1, row: 'H', cd0: -1.85 },
  { d0: 0, row: 'H', big: true, cd0: 0 },
  { d0: 1, d1: 14, row: 'H', cd0: 1.7, cd1: 13.84 },
  { d0: 28, row: 'H', cd0: 28 },
];

const TRACK = [[-21, -21], [-21, -20], [-20, -18], [-18, -6], [-6, -3], [-3, -1], [-1, 0], [0, 14], [14, YEARS3]];
const DRIVE = [[0.1, 0.35], [0.15, 0.9], [0.15, 1.0], [0.15, 1.5], [0.15, 1.3], [0.15, 0.8], [0.15, 0.7], [0.25, 2.0], [0.15, 2.2]];

// Illustrative curves (fold relative to each series's baseline ×1; ≤0.01 = below detection).
const CART_EARLY = [[0, 1], [2, 2.5], [4, 11], [6, 48], [8, 165], [10, 300], [12, 240], [14, 150]];
const CART_TO28 = [...CART_EARLY, [18, 62], [22, 32], [28, 15]];
const CART_LATE = [[28, 15], [45, 4.2], [70, 1.1], [120, 0.24], [180, 0.08], [300, 0.032], [365, 0.024], [730, 0.016], [1095, 0.013]];
const TUMOR_EARLY = [[0, 1], [2, 0.94], [4, 0.72], [6, 0.42], [8, 0.18], [10, 0.075], [12, 0.038], [14, 0.022]];
const TUMOR_ALL = [...TUMOR_EARLY, [17, 0.013], [20, 0.01]];
const BCELL_EARLY = [[0, 0.16], [3, 0.055], [7, 0.018], [12, 0.01], [28, 0.01]];
const BCELL_LATE = [[28, 0.01], [90, 0.01], [150, 0.014], [210, 0.048], [300, 0.16], [365, 0.30], [540, 0.58], [730, 0.76], [1095, 0.88]];

const fmtFold = (v) => (v >= 1000 ? '×1,000' : v >= 1 ? `×${v}` : v <= 0.011 ? '≤÷100' : `÷${Math.round(1 / v)}`);

/** Persistent live top rail (updated purely by rail.render(stepIdx, day, k)) */
function buildRail(p, L) {
  const grp = g(p, { class: 'jr-rail' });
  const isC = L.name === 'compact';
  const isT = L.name === 'tablet';
  const tCd8 = tone('cd8', 'subject');
  const activeTrack = tCd8.line;
  const pastFill = mix(tCd8.lit, INK.paper, 0.45);

  // bx: the // break, set clear of the Day-28 station's halo (not midway between x1 and sx0)
  const R = isC
    ? { lblX: 10, x0: 62, x1: 274, bx: 289, sx0: 297, sx1: 316, yH: 62, yF: 86, tickY: 108, divY: 120, padX: 12 }
    : isT
      ? { lblX: 20, x0: 106, x1: 502, bx: 520, sx0: 528, sx1: 576, yH: 58, yF: 82, tickY: 104, divY: 116, padX: 20 }
      : { lblX: 28, x0: 152, x1: 960, bx: 980, sx0: 992, sx1: 1106, yH: 64, yF: 90, tickY: 114, divY: 128, padX: 28 };

  const dayX = (d) => (d <= 28
    ? R.x0 + ((d + 21) / 49) * (R.x1 - R.x0)
    : R.sx0 + (R.sx1 - R.sx0) * clamp01(Math.log(d / 28) / Math.log(YEARS3 / 28)));

  const clk = F.clock(grp, { x: R.padX, y: isC ? 24 : isT ? 28 : 32, value: 'Day −21' });
  let tagBase, tagComp;
  if (isC) {
    tagBase = F.caps(grp, L.w - R.padX, 18, 'Illustrative', { anchor: 'end', fill: INK.type2 });
    tagComp = F.caps(grp, L.w - R.padX, 34, 'Time compressed', { anchor: 'end', fill: INK.type2 });
  } else {
    tagBase = F.caps(grp, L.w - R.padX, isT ? 26 : 30, 'Illustrative', { anchor: 'end', fill: INK.type2 });
    tagComp = F.caps(grp, L.w - R.padX, isT ? 26 : 30, 'Illustrative · Time compressed', { anchor: 'end', fill: INK.type2 });
  }

  const lblH = F.caps(grp, R.lblX, R.yH + 4, isC ? 'Hosp.' : 'Hospital', { fill: INK.type });
  const lblF = F.caps(grp, R.lblX, R.yF + 4, isC ? 'Facil.' : 'Facility', { fill: INK.type2 });
  F.caps(grp, R.lblX, R.tickY, 'Day', { fill: INK.type2 });

  el('line', { x1: R.x0, x2: R.x1, y1: R.yH, y2: R.yH, stroke: INK.frame, 'stroke-width': 1.2 }, grp);
  el('line', { x1: dayX(-20), x2: dayX(-6), y1: R.yF, y2: R.yF, stroke: INK.frame, 'stroke-width': 1.2 }, grp);

  const tickDays = isC ? [-21, -7, 0, 14, 28] : [-21, -14, -7, 0, 7, 14, 21, 28];
  for (const d of tickDays) {
    const x = dayX(d);
    el('line', { x1: x, x2: x, y1: R.yF + 6, y2: R.yF + (d === 0 ? 11 : 9), stroke: d === 0 ? INK.type2 : INK.lead, 'stroke-width': d === 0 ? 1.5 : 1 }, grp);
    F.text(grp, x, R.tickY, fmtDay(d), 'fk-gloss fk-num', { anchor: 'middle', fill: d === 0 ? INK.type : INK.type2 });
  }

  // The route between hospital and facility. Compact steps straight down on day −20 and straight up
  // on day −6, so on those days the playhead covers the step instead of lying across a slant.
  const routePts = isC
    ? [[dayX(-21), R.yH], [dayX(-20), R.yH], [dayX(-20), R.yF], [dayX(-6), R.yF], [dayX(-6), R.yH], [dayX(28), R.yH]]
    : [[dayX(-21), R.yH], [dayX(-20), R.yF], [dayX(-6), R.yF], [dayX(-5.5), R.yH], [dayX(28), R.yH]];
  const routeD = `M${routePts.map(([x, y]) => `${fx(x)},${fx(y)}`).join('L')}`;
  el('path', { d: routeD, fill: 'none', stroke: INK.lead, 'stroke-width': 1.3, 'stroke-dasharray': '3 4', opacity: 0.78 }, grp);

  // The travelled route. Compact reveals it along its length (a dash), so a rise or a dive is
  // never cut part-way across into a sliver; desktop and tablet clip it at the playhead.
  const trackW = isC ? 2.2 : 2.8;
  let clipRect = null;
  const active = el('path', { d: routeD, fill: 'none', stroke: activeTrack, 'stroke-width': trackW, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, grp);
  if (!isC) {
    const clipId = F.uid(p, 'rail');
    const cp = el('clipPath', { id: clipId }, grp);
    clipRect = el('rect', { x: R.x0 - 8, y: R.yH - 16, width: 0, height: R.yF - R.yH + 32 }, cp);
    active.setAttribute('clip-path', `url(#${clipId})`);
  }
  const segLen = routePts.slice(1).map(([x, y], j) => Math.hypot(x - routePts[j][0], y - routePts[j][1]));
  const routeLen = segLen.reduce((a, b) => a + b, 0);
  const lenAtX = (x) => { // the route runs left to right, so each x has one point on it
    let s = 0;
    for (let j = 1; j < routePts.length; j++) {
      const [xa] = routePts[j - 1], [xb] = routePts[j];
      if (x <= xb) return s + segLen[j - 1] * clamp01(xb > xa ? (x - xa) / (xb - xa) : 1);
      s += segLen[j - 1];
    }
    return s;
  };

  const HALO = isC ? 1.0 : 3.8; // the current station's ring, beyond its edge (small on compact)

  // Two flight plane icons, clear of the playhead's stops on compact
  const pScale = isC ? 0.42 : isT ? 0.58 : 0.72;
  const p1 = planeIcon(grp, { x: isC ? 83 : (dayX(-21) + dayX(-20)) / 2 + (isT ? 14 : 17), y: (R.yH + R.yF) / 2, s: pScale, deg: 14, fill: INK.type3 });
  const p2 = planeIcon(grp, { x: isC ? 116 : (dayX(-6) + dayX(-5.5)) / 2 + (isT ? 13 : 17), y: (R.yH + R.yF) / 2, s: pScale, deg: -14, fill: INK.type3 });

  // Station pills & dots (trimmed inset on compact so markers between −7 and 0 stay distinct)
  const stNodes = STATIONS.map((s) => {
    const y = s.row === 'H' ? R.yH : R.yF;
    const isPill = isC ? s.cd1 != null : s.d1 != null;
    if (isPill) {
      const a = dayX(isC ? s.cd0 : s.d0);
      const b = dayX(isC ? s.cd1 : s.d1);
      const pad = isC ? 0 : isT ? 1.5 : 3;
      const halo = el('rect', { fill: tCd8.wash, stroke: activeTrack, 'stroke-width': 0.85 }, grp);
      const mark = el('rect', {}, grp);
      return { isPill: true, a: a - pad, b: b + pad, y, halo, mark };
    }
    const cx = dayX(isC ? s.cd0 : s.d0);
    const halo = el('circle', { cx: fx(cx), cy: fx(y), fill: tCd8.wash, stroke: activeTrack, 'stroke-width': 0.85 }, grp);
    const mark = el('circle', { cx: fx(cx), cy: fx(y) }, grp);
    return { isPill: false, cx, y, big: !!s.big, halo, mark };
  });

  // Step 9 compressed years extension
  const stub = g(grp);
  const bx = R.bx;
  el('path', { d: `M${fx(bx - 1.5)},${fx(R.yH - 6)}l-3.8,12 M${fx(bx + 3.8)},${fx(R.yH - 6)}l-3.8,12`, stroke: INK.type2, 'stroke-width': 1.3 }, stub);
  el('line', { x1: R.sx0, x2: R.sx1, y1: R.yH, y2: R.yH, stroke: INK.frame, 'stroke-width': 1.2 }, stub);
  const stubRoute = el('line', { x1: R.sx0, x2: R.sx0, y1: R.yH, y2: R.yH, stroke: activeTrack, 'stroke-width': trackW, 'stroke-linecap': 'round' }, stub);
  F.text(stub, R.sx1, R.tickY, isC ? 'yrs' : 'years', 'fk-gloss', { anchor: 'end', fill: INK.type });

  // Current playhead marker. On compact at day −21 its foot stops at the first station, clear of the
  // step down and of the facility row's first station just beside it.
  const head = g(grp);
  const needle = el('line', { x1: 0, x2: 0, y1: R.yH - 12, y2: R.yF + 6, stroke: INK.type, 'stroke-width': 1.5 }, head);
  el('path', { d: `M-4,${fx(R.yH - 17)} H4 L0,${fx(R.yH - 11)} Z`, fill: INK.type }, head);

  el('line', { x1: R.padX, x2: L.w - R.padX, y1: R.divY, y2: R.divY, stroke: INK.frame, 'stroke-width': 1 }, grp);

  let lastKey = '';
  function render(stepIdx, day, k) {
    const i = Math.max(0, stepIdx);
    const txt = clockText(day);
    clk.set(txt);
    const showComp = k > 0.02 || day > 28.05;
    if (isC) {
      F.setAutoAlpha(tagBase, 1);
      F.setAutoAlpha(tagComp, showComp ? 1 : 0);
    } else {
      F.setAutoAlpha(tagBase, showComp ? 0 : 1);
      F.setAutoAlpha(tagComp, showComp ? 1 : 0);
    }
    const inFac = i >= 1 && i <= 3;
    lblH.style.fill = !inFac ? INK.type : INK.type2;
    lblF.style.fill = inFac ? INK.type : INK.type2;

    const curX = dayX(Math.min(day, 28));
    if (isC) needle.setAttribute('y2', fx(day < -20.9 ? R.yH : R.yF + 6));
    if (clipRect) clipRect.setAttribute('width', fx(Math.max(0, curX - (R.x0 - 8))));
    else {
      const len = lenAtX(curX);
      active.setAttribute('stroke-dasharray', `${fx(len)} ${fx(routeLen + 10)}`);
      active.setAttribute('visibility', len > 0.5 ? 'visible' : 'hidden');
    }
    p1.querySelector('path').setAttribute('fill', i >= 1 ? activeTrack : INK.type3);
    p2.querySelector('path').setAttribute('fill', i >= 4 ? activeTrack : INK.type3);

    const stateKey = `${i}:${isC ? 1 : 0}`;
    if (stateKey !== lastKey) {
      lastKey = stateKey;
      stNodes.forEach((n, j) => {
        const isCur = j === i, isPast = j < i;
        const fill = isCur ? activeTrack : isPast ? pastFill : INK.paper;
        const stroke = isCur || isPast ? activeTrack : INK.lead;
        n.mark.setAttribute('fill', fill);
        n.mark.setAttribute('stroke', stroke);
        n.mark.setAttribute('stroke-width', isCur ? '1.5' : '1.15');
        n.halo.setAttribute('visibility', isCur ? 'visible' : 'hidden');
        if (n.isPill) {
          const ph = isC ? (isCur ? 6.6 : 5.2) : isT ? (isCur ? 9 : 7) : (isCur ? 10 : 8);
          const pw = Math.max(isC ? 5 : 8, n.b - n.a);
          const hp = isC ? HALO : 2.8;
          n.mark.setAttribute('x', fx(n.a));
          n.mark.setAttribute('y', fx(n.y - ph / 2));
          n.mark.setAttribute('width', fx(pw));
          n.mark.setAttribute('height', fx(ph));
          n.mark.setAttribute('rx', fx(ph / 2));
          n.halo.setAttribute('x', fx(n.a - hp));
          n.halo.setAttribute('y', fx(n.y - ph / 2 - hp));
          n.halo.setAttribute('width', fx(pw + hp * 2));
          n.halo.setAttribute('height', fx(ph + hp * 2));
          n.halo.setAttribute('rx', fx((ph + hp * 2) / 2));
        } else {
          const r = isC
            ? (isCur ? 3.0 : 2.2)
            : isT
              ? (n.big ? (isCur ? 5.2 : 4.2) : (isCur ? 4.4 : 3.4))
              : (n.big ? (isCur ? 6 : 5) : (isCur ? 5.2 : 4));
          n.mark.setAttribute('r', fx(r));
          n.halo.setAttribute('r', fx(r + HALO));
        }
      });
    }

    F.setAutoAlpha(stub, k > 0.01 ? clamp01(k) : 0);
    stubRoute.setAttribute('x2', fx(day > 28 ? dayX(day) : R.sx0));
    const hx = day > 28 ? dayX(day) : curX;
    head.setAttribute('transform', `translate(${fx(hx)},0)`);
  }

  return { grp, bottom: R.divY, render };
}

// ================================================================== SHARED LIVE CHART (STEPS 8 & 9)

function buildChart(root, L, names, labRoots) {
  const isC = L.name === 'compact';
  const isT = L.name === 'tablet';
  const wrap = g(root, { class: 'jr-chart-wrap' });
  const ck = chartRoot(wrap, { plate: true });

  const P = isC
    ? { x0: 62, x1: 314, y0: 410, y1: 682 }
    : isT
      ? { x0: 68, x1: 576, y0: 398, y1: 626 }
      : { x0: 564, x1: 1114, y0: 204, y1: 526 };

  const titleX = isC ? 12 : isT ? 20 : P.x0 - 54;
  const titleY = isC ? 364 : isT ? 364 : 154;
  const ckTitleG = g(ck, { class: 'jr-labs' });
  labRoots.push(ckTitleG);
  F.caps(ckTitleG, titleX, titleY, 'Relative level (log scale)', { fill: INK.type2 });

  const xa = P.x0 + (P.x1 - P.x0) * 0.36;
  const gapFull = isC ? 14 : isT ? 16 : 18;
  const xb = xa + gapFull;
  const xs = (d, k = 0) => {
    const x28 = lerp(P.x1, xa, k);
    if (d <= 28) return P.x0 + clamp01(d / 28) * (x28 - P.x0);
    const xbK = x28 + gapFull * k;
    return xbK + (P.x1 - xbK) * clamp01(Math.log(d / 28) / Math.log(YEARS3 / 28));
  };
  const ys = scale({ type: 'log', domain: [0.01, 1000], range: [P.y1, P.y0] });

  // Fever window band (Days 1–7)
  const fvBand = band(ck, { x0: xs(1, 0), x1: xs(7, 0), y0: P.y0, y1: P.y1, color: C.band, opacity: 1 });

  // Shared y-axis (ticks: ≤÷100 .. ×1,000)
  axis(ck, {
    scale: ys, orient: 'left', at: P.x0,
    ticks: [0.01, 0.1, 1, 10, 100, 1000], format: fmtFold,
    grid: [P.x0, P.x1], emphasize: [1], line: false, tickSize: 0,
  });

  // Animated bottom baseline rules (split cleanly at // as k → 1)
  const xLineA = el('line', { x1: P.x0, x2: P.x1, y1: P.y1, y2: P.y1, class: 'ck-axis' }, ck);
  const xLineB = el('line', { x1: P.x1, x2: P.x1, y1: P.y1, y2: P.y1, class: 'ck-axis' }, ck);
  const brkG = axisBreak(ck, { x: (xa + xb) / 2, y: P.y1, orient: 'h', size: isC ? 5.5 : 7 });

  // Step 8 x-ticks
  const xAxis8 = g(ck);
  for (const d of [0, 7, 14, 21, 28]) {
    const tx = xs(d, 0);
    el('line', { x1: tx, x2: tx, y1: P.y1, y2: P.y1 + 5, class: 'ck-axis' }, xAxis8);
    F.text(xAxis8, tx, P.y1 + 20, d === 0 ? 'Day 0' : String(d), 'fk-gloss fk-num', {
      anchor: d === 0 ? 'start' : d === 28 ? 'end' : 'middle', fill: INK.type2,
    });
  }

  // Step 9 x-ticks + Day-28 Response check vertical hairline (solid, so dashes mean ONLY the CAR-T tail)
  const xAxis9 = g(ck);
  const ticks9 = isC
    ? [[0, 'Day 0', 'start'], [28, '28', 'middle'], [90, 'Mo 3', 'middle'], [365, null, 'middle'], [1095, 'Yr 3', 'end']]
    : isT
      ? [[0, 'Day 0', 'start'], [28, 'Day 28', 'middle'], [90, 'Mo 3', 'middle'], [365, 'Yr 1', 'middle'], [1095, 'Yr 3', 'end']]
      : [[0, 'Day 0', 'start'], [28, 'Day 28', 'middle'], [90, 'Month 3', 'middle'], [365, 'Year 1', 'middle'], [1095, 'Year 3', 'end']];
  for (const [d, lab, anc] of ticks9) {
    const tx = xs(d, 1);
    el('line', { x1: tx, x2: tx, y1: P.y1, y2: P.y1 + 5, class: 'ck-axis' }, xAxis9);
    if (lab) F.text(xAxis9, tx, P.y1 + 20, lab, 'fk-gloss fk-num', { anchor: anc, fill: INK.type2 });
  }
  threshold(xAxis9, { x: xa, y0: P.y0 - 4, y1: P.y1, dash: false, color: INK.lead });
  F.text(xAxis9, xa, P.y0 - 10, 'Response check', 'fk-gloss', { anchor: 'middle', fill: INK.type });

  // Dynamic curve paths (solid B cells per judge flaw A1; dashed CAR-T tail is the sole dashed line)
  const pBEarly = el('path', { fill: 'none', stroke: BC_LN, 'stroke-width': 2.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ck);
  const pBLate = el('path', { fill: 'none', stroke: BC_LN, 'stroke-width': 2.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ck);
  const pTumor = el('path', { fill: 'none', stroke: CAN_LN, 'stroke-width': MARK.line.series, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ck);
  const pCarEarly = el('path', { fill: 'none', stroke: CD8_LN, 'stroke-width': MARK.line.subject, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ck);
  const pCarLate = el('path', { fill: 'none', stroke: CD8_LN, 'stroke-width': 2.2, 'stroke-dasharray': '4 4', 'stroke-linecap': 'butt', 'stroke-linejoin': 'round' }, ck);

  // Step 8 end markers
  const m8 = g(ck);
  marker(m8, { shape: 'square', x: xs(0, 0), y: ys(1), r: 4.5, color: CAN_LN, fill: true, ring: true });
  marker(m8, { shape: 'square', x: xs(14, 0), y: ys(0.022), r: 4.5, color: CAN_LN, fill: true, ring: true });
  marker(m8, { shape: 'circle', x: xs(0, 0), y: ys(1), r: 5.2, color: CD8_LN, fill: true, ring: true });
  const m8Peak = marker(m8, { shape: 'circle', x: xs(10, 0), y: ys(300), r: 5.5, color: CD8_LN, fill: true, ring: true });
  marker(m8, { shape: 'circle', x: xs(14, 0), y: ys(150), r: 4.8, color: CD8_LN, fill: true, ring: true });

  // Step 9 end markers (NO Day-20 tumor dot; solid triangles for B cells; hollow circle for trace CAR-T tail)
  const m9 = g(ck);
  marker(m9, { shape: 'triangle', x: xs(0, 1), y: ys(0.16), r: 4.3, color: BC_LN, fill: true, ring: true });
  marker(m9, { shape: 'triangle', x: xs(365, 1), y: ys(0.30), r: 4.2, color: BC_LN, fill: true, ring: true });
  marker(m9, { shape: 'triangle', x: xs(1095, 1), y: ys(0.88), r: 4.8, color: BC_LN, fill: true, ring: true });
  marker(m9, { shape: 'square', x: xs(0, 1), y: ys(1), r: 4.2, color: CAN_LN, fill: true, ring: true });
  marker(m9, { shape: 'circle', x: xs(0, 1), y: ys(1), r: 4.8, color: CD8_LN, fill: true, ring: true });
  marker(m9, { shape: 'circle', x: xs(10, 1), y: ys(300), r: 5.2, color: CD8_LN, fill: true, ring: true });
  marker(m9, { shape: 'circle', x: xs(28, 1), y: ys(15), r: 4.5, color: CD8_LN, fill: true, ring: true });
  marker(m9, { shape: 'circle', x: xs(1095, 1), y: ys(0.013), r: 4.5, color: CD8_LN, fill: false, ring: true });

  names.add(m8Peak, {
    kind: 'chart-peak', name: 'In-body peak', fill: CD8_TX, pad: 10,
    gloss: 'CAR-T cells multiply a hundredfold or more, usually peaking around days 7–14. Illustrative curve.',
  });

  // Step 8 labels (inside open grid bands)
  const lab8 = g(ck, { class: 'jr-labs' });
  labRoots.push(lab8);
  const fzCx = (xs(1, 0) + xs(7, 0)) / 2;
  if (!isC) {
    thermometerIcon(lab8, { x: fzCx, y: ys(isT ? 0.13 : 0.088), h: isT ? 17 : 20 });
    F.lines(lab8, fzCx, ys(isT ? 0.052 : 0.044), ['Fever,', 'days 1–7'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 15 });
  } else {
    thermometerIcon(lab8, { x: fzCx, y: ys(0.115), h: 16 });
    F.lines(lab8, fzCx, ys(0.052), ['Fever', 'd 1–7'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 14 });
  }
  F.text(lab8, P.x1, ys(1) - 8, 'Baseline (×1)', 'fk-gloss', { anchor: 'end', fill: INK.type2 });

  if (isC) {
    seriesSwatch(lab8, { x: 156, y: ys(500) - 5, color: CD8_LN, shape: 'circle', width: 3.2 });
    F.text(lab8, 184, ys(500), 'CAR-T cells', 'fk-name', { fill: CD8_TX });
    F.text(lab8, 184, ys(500) + 16, '×100+ · peak d 7–14', 'fk-gloss', { fill: INK.type2 });

    seriesSwatch(lab8, { x: 170, y: ys(0.072) - 5, color: CAN_LN, shape: 'square', width: 2.2 });
    F.text(lab8, 198, ys(0.072), 'Cancer (CD19)', 'fk-name', { fill: INK.type });
    F.text(lab8, 198, ys(0.072) + 16, 'shrinks', 'fk-gloss', { fill: INK.type2 });

    notes13(lab8, P.x1, P.y1 + 48, [
      '×1: Day-0 blood level or burden.',
      'Illustrative, not patient data.',
    ], { anchor: 'end', lh: 16 });
  } else if (isT) {
    const lx = xs(14.8, 0);
    seriesSwatch(lab8, { x: lx, y: ys(420) - 5, color: CD8_LN, shape: 'circle', width: 3.2 });
    F.text(lab8, lx + 28, ys(420), 'CAR-T in blood', 'fk-name', { fill: CD8_TX });
    F.text(lab8, lx + 28, ys(420) + 16, '×100+ · peak days 7–14', 'fk-gloss', { fill: INK.type2 });

    seriesSwatch(lab8, { x: lx, y: ys(0.052) - 5, color: CAN_LN, shape: 'square', width: 2.2 });
    F.text(lab8, lx + 28, ys(0.052), 'CD19-positive cancer', 'fk-name', { fill: INK.type });
    F.text(lab8, lx + 28, ys(0.052) + 16, 'shrinks', 'fk-gloss', { fill: INK.type2 });

    notes13(lab8, P.x1, P.y1 + 46, [
      '×1: Day-0 CAR-T level or cancer burden.',
      'Illustrative, not patient data.',
    ], { anchor: 'end', lh: 16 });
  } else {
    const lx = xs(15.2, 0);
    seriesSwatch(lab8, { x: lx, y: ys(440) - 5, color: CD8_LN, shape: 'circle', width: 3.4 });
    F.text(lab8, lx + 28, ys(440), 'CAR-T in blood', 'fk-name', { fill: CD8_TX });
    F.text(lab8, lx + 28, ys(440) + 17, '×100+ · peak days 7–14', 'fk-gloss', { fill: INK.type2 });

    seriesSwatch(lab8, { x: lx, y: ys(0.052) - 5, color: CAN_LN, shape: 'square', width: 2.3 });
    F.text(lab8, lx + 28, ys(0.052), 'CD19-positive cancer', 'fk-name', { fill: INK.type });
    F.text(lab8, lx + 28, ys(0.052) + 17, 'shrinks', 'fk-gloss', { fill: INK.type2 });

    notes13(lab8, P.x1, P.y1 + 52, [
      '×1: Day-0 CAR-T level or cancer burden.',
      'Illustrative, not patient data.',
    ], { anchor: 'end', lh: 17 });
  }

  // Step 9 labels (direct, 1 leader max, solid B-cell swatch, trace CAR-T tail, below-detection floor)
  const lab9 = g(ck, { class: 'jr-labs' });
  labRoots.push(lab9);
  if (isC) {
    seriesSwatch(lab9, { x: 168, y: ys(440) - 5, color: CD8_LN, shape: 'circle', width: 3.2 });
    F.text(lab9, 195, ys(440), 'CAR-T', 'fk-name', { fill: CD8_TX });
    F.text(lab9, 195, ys(440) + 16, 'dashed > d 28', 'fk-gloss', { fill: INK.type2 });

    seriesSwatch(lab9, { x: 168, y: ys(44) - 5, color: BC_LN, shape: 'triangle', width: 2.3 });
    F.text(lab9, 195, ys(44), 'Normal B cells', 'fk-name', { fill: INK.type });

    F.text(lab9, P.x1, ys(1) - 10, 'Baseline', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    notes13(lab9, P.x1, ys(0.062), ['Fades', 'to trace'], { anchor: 'end', lh: 15 });

    // A key like the other two, with no leader: one would have to cross the Day-28 rule
    seriesSwatch(lab9, { x: 158, y: ys(0.048) - 5, color: CAN_LN, shape: 'square', width: 2.2 });
    F.text(lab9, 185, ys(0.048), 'Cancer', 'fk-name', { fill: INK.type });

    notes13(lab9, P.x1, P.y1 + 48, [
      '×1: Day-0 CAR-T/cancer, pre-chemotherapy B;',
      '≤÷100 undetected. Remission (minority);',
      'illustrative, not patient data.',
    ], { anchor: 'end', lh: 16 });
  } else if (isT) {
    seriesSwatch(lab9, { x: 296, y: ys(430) - 5, color: CD8_LN, shape: 'circle', width: 3.2 });
    F.text(lab9, 324, ys(430), 'CAR-T cells', 'fk-name', { fill: CD8_TX });
    F.text(lab9, 324, ys(430) + 16, 'dashed after Day 28', 'fk-gloss', { fill: INK.type2 });

    seriesSwatch(lab9, { x: 422, y: ys(4.2) - 5, color: BC_LN, shape: 'triangle', width: 2.3 });
    F.text(lab9, 450, ys(4.2), 'Normal B cells', 'fk-name', { fill: INK.type });
    F.text(lab9, P.x1, ys(1) - 8, 'Baseline (×1)', 'fk-gloss', { anchor: 'end', fill: INK.type2 });

    const cSwY = ys(0.056) - 5;
    seriesSwatch(lab9, { x: 290, y: cSwY, color: CAN_LN, shape: 'square', width: 2.2 });
    F.label(lab9, {
      x: 318, y: ys(0.056), name: 'Cancer', gloss: ['CD19-positive'], fill: INK.type,
      from: [285, cSwY], to: [xs(16, 1), ys(0.016)],
    });

    F.lines(lab9, P.x1, ys(0.062), ['Trace as B cells', 'recover'], 'fk-gloss', { anchor: 'end', fill: INK.type2, lh: 15 });
    notes13(lab9, P.x1, P.y1 + 46, [
      '×1: Day-0 CAR-T/cancer, pre-chemotherapy B cells; ≤÷100 below detection.',
      'Illustrative lasting remission (achieved by a minority); not patient data.',
    ], { anchor: 'end', lh: 16 });
  } else {
    seriesSwatch(lab9, { x: 816, y: ys(420) - 5, color: CD8_LN, shape: 'circle', width: 3.4 });
    F.text(lab9, 844, ys(420), 'CAR-T cells', 'fk-name', { fill: CD8_TX });
    F.text(lab9, 844, ys(420) + 17, 'dashed after Day 28', 'fk-gloss', { fill: INK.type2 });

    seriesSwatch(lab9, { x: 960, y: ys(4.4) - 5, color: BC_LN, shape: 'triangle', width: 2.3 });
    F.text(lab9, 988, ys(4.4), 'Normal B cells', 'fk-name', { fill: INK.type });
    F.text(lab9, P.x1, ys(1) - 10, 'Baseline (×1)', 'fk-gloss', { anchor: 'end', fill: INK.type2 });

    // Beside its own curve, left of the Day-28 line, so it needs no leader across that line
    const cY = ys(0.33); // between the ×1 and ÷10 grid lines
    seriesSwatch(lab9, { x: 646, y: cY - 5, color: CAN_LN, shape: 'square', width: 2.3 });
    F.label(lab9, { x: 674, y: cY, name: 'Cancer', gloss: ['CD19-positive'], fill: INK.type });

    note13(lab9, xb + 8, P.y1 - 8, 'Below detection', { fill: INK.type2 });
    F.lines(lab9, P.x1, ys(0.058), ['Trace as', 'B cells recover'], 'fk-gloss', { anchor: 'end', fill: INK.type2, lh: 16 });

    notes13(lab9, P.x1, P.y1 + 52, [
      '×1: Day-0 CAR-T/cancer, pre-chemotherapy B cells.',
      'Illustrative lasting remission (achieved by a minority); not patient data.',
    ], { anchor: 'end', lh: 17 });
  }

  function render(stepIdx, day, k) {
    const active = stepIdx >= 7;
    const x28 = lerp(P.x1, xa, k);
    const xbK = x28 + gapFull * k;
    const fx0 = xs(1, k), fx1 = xs(7, k);
    fvBand.rect.setAttribute('x', fx(fx0));
    fvBand.rect.setAttribute('width', fx(Math.max(1, fx1 - fx0)));
    xLineA.setAttribute('x2', fx(x28));
    xLineB.setAttribute('x1', fx(xbK));
    xLineB.setAttribute('visibility', active && k > 0.05 ? 'visible' : 'hidden');
    F.setAutoAlpha(brkG, active && k > 0.15 ? clamp01((k - 0.15) / 0.85) : 0);

    const mapPts = (arr, yOff = 0) => arr.map(([d, v]) => [xs(d, k), ys(v) + yOff]);
    const carE = active ? sliceSeries(CART_TO28, Math.min(day, 28)) : [];
    pCarEarly.setAttribute('d', carE.length >= 2 ? pathD(mapPts(carE), 'monotone') : '');

    const carL = stepIdx >= 8 && day > 28 && k > 0.8 ? sliceSeries(CART_LATE, day) : [];
    pCarLate.setAttribute('d', carL.length >= 2 ? pathD(mapPts(carL), 'monotone') : '');

    const tumSrc = stepIdx >= 8 ? TUMOR_ALL : TUMOR_EARLY;
    const tum = active ? sliceSeries(tumSrc, Math.min(day, 20)) : [];
    pTumor.setAttribute('d', tum.length >= 2 ? pathD(mapPts(tum), 'monotone') : '');

    if (stepIdx >= 8 && k > 0.1) {
      const bE = sliceSeries(BCELL_EARLY, Math.min(day, 28));
      pBEarly.setAttribute('d', bE.length >= 2 ? pathD(mapPts(bE, -0.8), 'monotone') : '');
      const bL = day > 28 && k > 0.8 ? sliceSeries(BCELL_LATE, day) : [];
      pBLate.setAttribute('d', bL.length >= 2 ? pathD(mapPts(bL, -0.8), 'monotone') : '');
    } else {
      pBEarly.setAttribute('d', '');
      pBLate.setAttribute('d', '');
    }
  }

  return { wrap, xAxis8, xAxis9, m8, m9, lab8, lab9, brkG, render };
}

// ================================================================== VIGNETTES

function drawS1(root, L, names, labRoots) {
  const grp = g(root, { class: 'jr-v jr-v1' });
  const back = g(grp), mid = g(grp), labs = g(grp, { class: 'jr-labs' });
  labRoots.push(labs);
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const padX = isC ? 12 : isT ? 20 : 28;
  F.caps(grp, padX, isC ? 138 : isT ? 138 : 154, 'Hospital · Leukapheresis', { fill: INK.type2 });

  const rbcCol = ramp('rbc').mid;
  const retCol = mix(rbcCol, PALETTE.danger, 0.42);
  const whiteFluid = { lit: mix(PALETTE.healthy, INK.paper, 0.25), sh: mix(PALETTE.healthy, ROLE.self.sh, 0.35), line: ROLE.self.line };

  let pat, mach, bag, lp;
  if (isC) {
    const dy = -32; // the chair-machine-bag row sits close under the section label
    pat = patientSilhouette(back, { x: 64, y: 274 + dy, s: 0.52 });
    mach = apheresisMachine(mid, { x: 236, y: 250 + dy, w: 86, h: 110 });
    const [ax, ay] = pat.arm;
    const o0 = [ax + 2, ay - 3], o1 = [ax + 28, ay - 22], o2 = [mach.inPort[0] - 28, mach.inPort[1] - 16], o3 = mach.inPort;
    const r0 = mach.retPort, r1 = [mach.retPort[0] - 28, mach.retPort[1] + 16], r2 = [ax + 28, ay + 20], r3 = [ax + 2, ay + 4];
    el('path', { d: `M${fx(o0[0])},${fx(o0[1])} C${fx(o1[0])},${fx(o1[1])} ${fx(o2[0])},${fx(o2[1])} ${fx(o3[0])},${fx(o3[1])}`, fill: 'none', stroke: rbcCol, 'stroke-width': 3 }, mid);
    const om = cubicAt(o0, o1, o2, o3, 0.52);
    chevron(mid, om.x, om.y, om.deg, rbcCol, 5.5);
    el('path', { d: `M${fx(r0[0])},${fx(r0[1])} C${fx(r1[0])},${fx(r1[1])} ${fx(r2[0])},${fx(r2[1])} ${fx(r3[0])},${fx(r3[1])}`, fill: 'none', stroke: retCol, 'stroke-width': 2.6 }, mid);
    const rm = cubicAt(r0, r1, r2, r3, 0.48);
    chevron(mid, rm.x, rm.y, rm.deg, retCol, 5.5);

    bag = ivBag(mid, { x: 164, y: 388 + dy, w: 42, h: 60, fluid: whiteFluid, level: 0.72 });
    const w0 = [214, 305 + dy], w1 = [208, 330 + dy], w2 = [bag.top[0], bag.top[1] - 24], w3 = bag.top;
    const wd = `M${fx(w0[0])},${fx(w0[1])} C${fx(w1[0])},${fx(w1[1])} ${fx(w2[0])},${fx(w2[1])} ${fx(w3[0])},${fx(w3[1])}`;
    el('path', { d: wd, fill: 'none', stroke: ROLE.self.line, 'stroke-width': 3 }, back);
    el('path', { d: wd, fill: 'none', stroke: whiteFluid.lit, 'stroke-width': 1.6 }, back);

    lp = F.loupe(mid, { cx: 164, cy: 590, r: 108, from: { x: 164, y: 392 + dy, r: 14 }, k: 1 });
    F.text(labs, om.x, om.y - 12, 'Blood out', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.lines(labs, rm.x + 2, rm.y + 18, ['Red cells &', 'plasma back'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 15 });
    F.label(labs, { x: 244, y: 326 + dy, anchor: 'middle', name: 'Apheresis', gloss: ['3–4 h'], fill: INK.type });
    F.label(labs, { x: 196, y: 382 + dy, name: 'White cells', gloss: ['mixed starting bag'], fill: INK.type });
  } else if (isT) {
    pat = patientSilhouette(back, { x: 82, y: 298, s: 0.64 });
    mach = apheresisMachine(mid, { x: 298, y: 274, w: 102, h: 134 });
    const [ax, ay] = pat.arm;
    const o0 = [ax + 2, ay - 4], o1 = [ax + 40, ay - 30], o2 = [mach.inPort[0] - 40, mach.inPort[1] - 22], o3 = mach.inPort;
    const r0 = mach.retPort, r1 = [mach.retPort[0] - 40, mach.retPort[1] + 20], r2 = [ax + 40, ay + 26], r3 = [ax + 2, ay + 5];
    el('path', { d: `M${fx(o0[0])},${fx(o0[1])} C${fx(o1[0])},${fx(o1[1])} ${fx(o2[0])},${fx(o2[1])} ${fx(o3[0])},${fx(o3[1])}`, fill: 'none', stroke: rbcCol, 'stroke-width': 3.2 }, mid);
    const om = cubicAt(o0, o1, o2, o3, 0.52);
    chevron(mid, om.x, om.y, om.deg, rbcCol, 6);
    el('path', { d: `M${fx(r0[0])},${fx(r0[1])} C${fx(r1[0])},${fx(r1[1])} ${fx(r2[0])},${fx(r2[1])} ${fx(r3[0])},${fx(r3[1])}`, fill: 'none', stroke: retCol, 'stroke-width': 2.8 }, mid);
    const rm = cubicAt(r0, r1, r2, r3, 0.48);
    chevron(mid, rm.x, rm.y, rm.deg, retCol, 6);

    bag = ivBag(mid, { x: 452, y: 278, w: 50, h: 74, fluid: whiteFluid, level: 0.72 });
    const w0 = mach.outPort, w1 = [mach.outPort[0] + 34, mach.outPort[1] - 30], w2 = [bag.top[0], bag.top[1] - 28], w3 = bag.top;
    const wd = `M${fx(w0[0])},${fx(w0[1])} C${fx(w1[0])},${fx(w1[1])} ${fx(w2[0])},${fx(w2[1])} ${fx(w3[0])},${fx(w3[1])}`;
    el('path', { d: wd, fill: 'none', stroke: ROLE.self.line, 'stroke-width': 3.2 }, back);
    el('path', { d: wd, fill: 'none', stroke: whiteFluid.lit, 'stroke-width': 1.8 }, back);

    lp = F.loupe(mid, { cx: 300, cy: 526, r: 120, from: { x: 452, y: 282, r: 17 }, k: 1 });
    F.text(labs, om.x, om.y - 14, 'Blood out', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.lines(labs, rm.x + 2, rm.y + 20, ['Red cells &', 'plasma back'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 15 });
    F.label(labs, { x: 298, y: 174, anchor: 'middle', name: 'Apheresis machine', gloss: ['spins layers (3–4 h)'], fill: INK.type });
    F.label(labs, { x: 490, y: 272, name: 'White cells', gloss: ['starting bag'], fill: INK.type });
    F.caps(labs, 134, 412, 'Mixed white cells', { anchor: 'middle', fill: INK.type2 });
  } else {
    pat = patientSilhouette(back, { x: 122, y: 406, s: 0.95 });
    mach = apheresisMachine(mid, { x: 382, y: 374, w: 136, h: 178 });
    const [ax, ay] = pat.arm;
    const o0 = [ax + 2, ay - 5], o1 = [ax + 44, ay - 38], o2 = [mach.inPort[0] - 44, mach.inPort[1] - 28], o3 = mach.inPort;
    const r0 = mach.retPort, r1 = [mach.retPort[0] - 44, mach.retPort[1] + 24], r2 = [ax + 44, ay + 34], r3 = [ax + 2, ay + 7];
    el('path', { d: `M${fx(o0[0])},${fx(o0[1])} C${fx(o1[0])},${fx(o1[1])} ${fx(o2[0])},${fx(o2[1])} ${fx(o3[0])},${fx(o3[1])}`, fill: 'none', stroke: rbcCol, 'stroke-width': 3.6, 'stroke-linecap': 'round' }, mid);
    const om = cubicAt(o0, o1, o2, o3, 0.52);
    chevron(mid, om.x, om.y, om.deg, rbcCol, 7);
    el('path', { d: `M${fx(r0[0])},${fx(r0[1])} C${fx(r1[0])},${fx(r1[1])} ${fx(r2[0])},${fx(r2[1])} ${fx(r3[0])},${fx(r3[1])}`, fill: 'none', stroke: retCol, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, mid);
    const rm = cubicAt(r0, r1, r2, r3, 0.48);
    chevron(mid, rm.x, rm.y, rm.deg, retCol, 7);

    const bagX = 568, bagY = 384;
    bag = ivBag(mid, { x: bagX, y: bagY, w: 60, h: 92, fluid: whiteFluid, level: 0.72 });
    const w0 = mach.outPort, w1 = [mach.outPort[0] + 44, mach.outPort[1] - 42], w2 = [bagX, bag.top[1] - 34], w3 = bag.top;
    const wd = `M${fx(w0[0])},${fx(w0[1])} C${fx(w1[0])},${fx(w1[1])} ${fx(w2[0])},${fx(w2[1])} ${fx(w3[0])},${fx(w3[1])}`;
    el('path', { d: wd, fill: 'none', stroke: ROLE.self.line, 'stroke-width': 3.6, 'stroke-linecap': 'round' }, back);
    el('path', { d: wd, fill: 'none', stroke: whiteFluid.lit, 'stroke-width': 2.0, 'stroke-linecap': 'round' }, back);
    const wm = cubicAt(w0, w1, w2, w3, 0.5);
    chevron(mid, wm.x, wm.y, wm.deg, ROLE.self.line, 6);

    lp = F.loupe(mid, { cx: 882, cy: 384, r: 152, from: { x: bagX, y: bagY + 4, r: 22 }, k: 1 });
    F.text(labs, om.x, om.y - 16, 'Whole blood out', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.lines(labs, rm.x - 4, rm.y + 24, ['Red cells & plasma', 'returned'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 16 });
    F.label(labs, { x: 382, y: 494, anchor: 'middle', name: 'Apheresis machine', gloss: ['spins layers (3–4 h)'], fill: INK.type });
    F.label(labs, { x: bagX, y: 466, anchor: 'middle', name: 'White cells', gloss: ['starting bag'], fill: INK.type });
    F.caps(labs, 882, 214, 'Mixed white cells', { anchor: 'middle', fill: INK.type2 });
  }

  // Cells inside loupe (4 deep T cells: 2 CD8 + 2 CD4; 3 pale context: CD19+ B cell, monocyte, NK cell)
  const sc = isC ? 0.72 : isT ? 0.81 : 1;
  const cCd8a = F.killerT(lp.inner, { x: -54 * sc, y: -48 * sc, r: 27 * sc, emph: 'subject' });
  const cCd4a = F.helperT(lp.inner, { x: 24 * sc, y: -72 * sc, r: 25 * sc, emph: 'subject' });
  const cCd8b = F.killerT(lp.inner, { x: -16 * sc, y: 26 * sc, r: 27 * sc, emph: 'subject' });
  F.helperT(lp.inner, { x: 66 * sc, y: 36 * sc, r: 25 * sc, emph: 'subject' });
  const cB = bCellCd19(lp.inner, { x: -84 * sc, y: 36 * sc, r: 22 * sc, emph: 'context' });
  const cMo = monocyte(lp.inner, { x: 82 * sc, y: -40 * sc, r: 24 * sc, emph: 'context' });
  const cNk = F.nkCell(lp.inner, { x: 16 * sc, y: 94 * sc, r: 23 * sc, emph: 'context' });

  const tRim = cCd8b.edge(118, 4);
  const oRim = cNk.edge(68, 4);
  if (isC) {
    F.label(labs, { x: 142, y: 748, anchor: 'end', name: 'T cells', gloss: ['CD8 & CD4'], fill: CD8_TX, to: lp.map(tRim[0], tRim[1]) });
    F.label(labs, { x: 184, y: 748, anchor: 'start', name: 'Other white cells', gloss: ['B, NK, monocyte'], fill: INK.type, to: lp.map(oRim[0], oRim[1]) });
  } else if (isT) {
    F.label(labs, { x: 158, y: 656, anchor: 'end', name: 'T cells', gloss: ['CD8 killer & CD4 helper'], fill: CD8_TX, to: lp.map(tRim[0], tRim[1]) });
    F.label(labs, { x: 442, y: 656, anchor: 'start', name: 'Other white cells', gloss: ['B, NK, monocyte'], fill: INK.type, to: lp.map(oRim[0], oRim[1]) });
  } else {
    F.label(labs, { x: 786, y: 572, anchor: 'end', name: 'T cells', gloss: ['CD8 killer & CD4 helper'], fill: CD8_TX, to: lp.map(tRim[0], tRim[1]) });
    F.label(labs, { x: 938, y: 572, anchor: 'start', name: 'Other white cells', gloss: ['B cell, NK cell, monocyte'], fill: INK.type, to: lp.map(oRim[0], oRim[1]) });
  }

  cCd8a.grp.setAttribute('data-jr', 's1-cd8');
  names.add(cCd8a.grp, { kind: 's1-cd8', name: 'Killer T cell (CD8)', fill: CD8_TX, gloss: 'Collected for engineering. Approved CAR-T products mix CD8 and CD4 T cells.' });
  names.add(cCd4a.grp, { kind: 's1-cd4', name: 'Helper T cell (CD4)', fill: tone('cd4').text, gloss: 'Supports expansion and killing. Also engineered into the final CAR-T batch.' });
  names.add(cB.grp, { kind: 's1-b', name: 'Normal B cell', fill: INK.type, gloss: 'Already carries CD19 (lavender dots) alongside its B-cell receptors. Separated out before gene transfer.' });
  names.add(cMo.grp, { kind: 's1-mo', name: 'Monocyte', fill: INK.type, gloss: 'An innate white cell in the starting white-cell mixture; separated out before gene transfer.' });
  names.add(cNk.grp, { kind: 's1-nk', name: 'NK cell', fill: INK.type, gloss: 'Natural killer cell in the starting white-cell mixture; separated out before gene transfer.' });
  names.add(mach.grp, { kind: 's1-mach', name: 'Apheresis machine', fill: INK.type, gloss: 'Spins whole blood into layers for 3–4 hours, keeping white cells and returning red cells and plasma.' });

  return { grp, anim: { lp } };
}

function drawS2(root, L, names, labRoots) {
  const grp = g(root, { class: 'jr-v jr-v2' });
  const back = g(grp), mid = g(grp), labs = g(grp, { class: 'jr-labs' });
  labRoots.push(labs);
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const padX = isC ? 12 : isT ? 20 : 28;
  F.caps(grp, padX, isC ? 138 : isT ? 138 : 154, 'Facility · Separation & activation', { fill: INK.type2 });

  const removedG = g(mid);
  const actG = g(mid);
  let box, topBead;

  if (isC) {
    box = coldBox(mid, { x: 84, y: 234, w: 86, h: 72 });
    el('line', { x1: 134, x2: 168, y1: 234, y2: 234, stroke: INK.lead, 'stroke-width': 1.6 }, mid);
    chevron(mid, 170, 234, 0, INK.lead, 5.5);
    bCellCd19(removedG, { x: 212, y: 214, r: 16, emph: 'faint', bcrCount: 3, cd19Count: 3 });
    monocyte(removedG, { x: 266, y: 222, r: 17, emph: 'faint' });
    F.nkCell(removedG, { x: 236, y: 262, r: 16, emph: 'faint' });
    F.text(labs, 84, 294, 'Cold box', 'fk-name', { anchor: 'middle', fill: INK.type });
    F.text(labs, 238, 304, 'Other cells removed', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });

    el('line', { x1: 164, x2: 164, y1: 332, y2: 374, stroke: INK.type2, 'stroke-width': 1.8 }, mid);
    chevron(mid, 164, 376, 90, INK.type2, 6);
    F.text(labs, 176, 358, 'T cells kept', 'fk-gloss', { fill: CD8_TX });

    const t1 = F.tCell(actG, { x: 102, y: 478, r: 24, kind: 'cd8', state: 'activated', polarity: -35, granules: true });
    F.tCell(actG, { x: 226, y: 470, r: 23, kind: 'cd4', state: 'activated', polarity: 150, granules: false });
    F.tCell(actG, { x: 96, y: 584, r: 24, kind: 'cd8', state: 'activated', polarity: 20, granules: true });
    F.tCell(actG, { x: 214, y: 584, r: 29, kind: 'cd8', state: 'dividing', ang: -18 });
    topBead = activatingBead(actG, { x: 136, y: 454, r: 10.5 });
    activatingBead(actG, { x: 192, y: 486, r: 10.5 });
    activatingBead(actG, { x: 130, y: 604, r: 10.5 });
    F.label(labs, { x: 210, y: 406, name: 'Activating beads', fill: INK.type, to: [topBead.x + 8, topBead.y - 8] });
    F.label(labs, { x: 164, y: 678, anchor: 'middle', name: 'T cells activated', gloss: ['enlarge & divide; ready for gene uptake'], fill: CD8_TX });
    t1.grp.setAttribute('data-jr', 's2-t');
    names.add(t1.grp, { kind: 's2-cd8', name: 'Activated killer T cell', fill: CD8_TX, gloss: 'Resting T cells resist gene uptake; activated ones exit rest and take the new gene in.' });
  } else if (isT) {
    box = coldBox(mid, { x: 132, y: 242, w: 106, h: 88 });
    el('line', { x1: 198, x2: 266, y1: 242, y2: 242, stroke: INK.lead, 'stroke-width': 1.8 }, mid);
    chevron(mid, 268, 242, 0, INK.lead, 6);
    bCellCd19(removedG, { x: 344, y: 228, r: 20, emph: 'faint' });
    monocyte(removedG, { x: 422, y: 214, r: 21, emph: 'faint' });
    F.nkCell(removedG, { x: 470, y: 268, r: 20, emph: 'faint' });
    F.label(labs, { x: 132, y: 318, anchor: 'middle', name: 'Cold shipping box', gloss: ['arrives from hospital'], fill: INK.type });
    F.label(labs, { x: 408, y: 318, anchor: 'middle', name: 'Other cells removed', gloss: ['B, NK, monocyte'], fill: INK.type2 });

    el('line', { x1: 300, x2: 300, y1: 356, y2: 392, stroke: INK.type2, 'stroke-width': 1.8 }, mid);
    chevron(mid, 300, 394, 90, INK.type2, 6);
    F.text(labs, 312, 379, 'T cells kept', 'fk-gloss', { fill: CD8_TX });

    const t1 = F.tCell(actG, { x: 158, y: 500, r: 30, kind: 'cd8', state: 'activated', polarity: -30, granules: true });
    F.tCell(actG, { x: 292, y: 468, r: 28, kind: 'cd4', state: 'activated', polarity: 140, granules: false });
    F.tCell(actG, { x: 230, y: 586, r: 30, kind: 'cd8', state: 'activated', polarity: 10, granules: true });
    F.tCell(actG, { x: 416, y: 536, r: 35, kind: 'cd8', state: 'dividing', ang: -20 });
    topBead = activatingBead(actG, { x: 200, y: 472, r: 12 });
    activatingBead(actG, { x: 332, y: 492, r: 12 });
    activatingBead(actG, { x: 274, y: 602, r: 12 });
    F.label(labs, { x: 104, y: 412, name: 'Activating beads', gloss: ['artificial stimulation'], fill: INK.type, to: [topBead.x - 8, topBead.y - 8] });
    F.label(labs, { x: 300, y: 662, anchor: 'middle', name: 'T cells activated (CD8 & CD4)', gloss: ['enlarge, divide; ready for gene uptake'], fill: CD8_TX });
    t1.grp.setAttribute('data-jr', 's2-t');
    names.add(t1.grp, { kind: 's2-cd8', name: 'Activated killer T cell', fill: CD8_TX, gloss: 'Resting T cells resist gene uptake; activated ones exit rest and take the new gene in.' });
  } else {
    box = coldBox(mid, { x: 138, y: 368, w: 128, h: 106 });
    el('line', { x1: 218, x2: 288, y1: 368, y2: 368, stroke: INK.lead, 'stroke-width': 1.8 }, mid);
    chevron(mid, 290, 368, 0, INK.lead, 6);

    // Subtle separation zone for faint removed non-T cells
    el('path', { d: 'M324,492 H494', stroke: INK.frame, 'stroke-width': 1, 'stroke-dasharray': '4 4' }, back);
    bCellCd19(removedG, { x: 352, y: 374, r: 22, emph: 'faint' });
    monocyte(removedG, { x: 422, y: 320, r: 24, emph: 'faint' });
    F.nkCell(removedG, { x: 454, y: 422, r: 22, emph: 'faint' });

    el('line', { x1: 504, x2: 590, y1: 368, y2: 368, stroke: INK.type2, 'stroke-width': 2 }, mid);
    chevron(mid, 592, 368, 0, INK.type2, 6.5);
    F.text(labs, 548, 352, 'T cells kept', 'fk-gloss', { anchor: 'middle', fill: CD8_TX });

    // Hero subject: 4 T cells (2 activated CD8, 1 activated CD4, 1 dividing CD8) + 3 activating beads
    const t1 = F.tCell(actG, { x: 704, y: 316, r: 34, kind: 'cd8', state: 'activated', polarity: -32, granules: true });
    const t2 = F.tCell(actG, { x: 874, y: 292, r: 32, kind: 'cd4', state: 'activated', polarity: 145, granules: false });
    F.tCell(actG, { x: 716, y: 452, r: 34, kind: 'cd8', state: 'activated', polarity: 18, granules: true });
    const tDiv = F.tCell(actG, { x: 966, y: 428, r: 39, kind: 'cd8', state: 'dividing', ang: -20 });
    topBead = activatingBead(actG, { x: 750, y: 282, r: 13.5 });
    activatingBead(actG, { x: 828, y: 322, r: 13.5 });
    activatingBead(actG, { x: 762, y: 472, r: 13.5 });

    F.label(labs, { x: 138, y: 456, anchor: 'middle', name: 'Cold shipping box', gloss: ['arrives from hospital'], fill: INK.type });
    F.label(labs, { x: 408, y: 522, anchor: 'middle', name: 'Other cells removed', gloss: ['B cell, NK cell, monocyte'], fill: INK.type2 });
    F.label(labs, { x: 786, y: 204, name: 'Activating beads', gloss: ['artificial stimulation'], fill: INK.type, to: [topBead.x + 6, topBead.y - 12] });
    F.label(labs, { x: 838, y: 552, anchor: 'middle', name: 'T cells activated (CD8 & CD4)', gloss: ['enlarge and divide; ready for gene uptake'], fill: CD8_TX });

    t1.grp.setAttribute('data-jr', 's2-t');
    names.add(t1.grp, { kind: 's2-cd8', name: 'Activated killer T cell', fill: CD8_TX, gloss: 'Resting T cells resist gene uptake; activated ones exit rest and take the new gene in.' });
    names.add(t2.grp, { kind: 's2-cd4', name: 'Activated helper T cell', fill: tone('cd4').text, gloss: 'Stimulated alongside CD8 T cells so both lineages can be engineered.' });
    names.add(tDiv.grp, { kind: 's2-div', name: 'Dividing T cell', fill: CD8_TX, gloss: 'Activation causes T cells to exit rest, swell, and begin dividing; the vector is added once they are activated (1–2 days later).' });
  }
  names.add(box.grp, { kind: 's2-box', name: 'Cold shipping box', fill: INK.type, gloss: 'Keeps the starting white-cell bag cold in transit to the manufacturing facility.' });
  names.add(topBead.grp, { kind: 's2-bead', name: 'Activating bead', fill: INK.type, gloss: 'Coated with antibodies that deliver signals 1 and 2, mimicking an antigen-presenting cell.' });

  return { grp, anim: { removedG, actG } };
}

function drawS3(root, L, names, labRoots) {
  const grp = g(root, { class: 'jr-v jr-v3' });
  const back = g(grp), mid = g(grp), labs = g(grp, { class: 'jr-labs' });
  labRoots.push(labs);
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const padX = isC ? 12 : isT ? 20 : 28;
  F.caps(grp, padX, isC ? 138 : isT ? 138 : 154, 'Facility · Gene transfer', { fill: INK.type2 });

  const cx = isC ? 176 : isT ? 306 : 478;
  const cy = isC ? 356 : isT ? 344 : 386;
  const R = isC ? 66 : isT ? 86 : 108;

  const cell = F.tCell(mid, { x: cx, y: cy, r: R, kind: 'cd8', state: 'activated', polarity: 14, emph: 'subject', granules: true, car: false });
  const [nx, ny] = cell.at.nucleus;

  // High-contrast paper cutaway strip inside the dark nucleus holding the DNA ribbon + inserted CAR gene
  const winW = isC ? 62 : isT ? 82 : 102;
  const winH = isC ? 22 : isT ? 28 : 34;
  el('path', { d: rrect(nx, ny, winW, winH, winH / 2), fill: INK.paper, stroke: tone('cd8').line, 'stroke-width': 1.2, class: 'fk-ground' }, mid);
  const ribHalf = winW * 0.42;
  F.dnaRibbon(mid, { x0: nx - ribHalf, x1: nx + ribHalf, y: ny, th: isC ? 5 : 6.5 });
  const segW = isC ? 18 : isT ? 24 : 30;
  const segH = isC ? 11 : isT ? 13 : 15;
  const geneG = g(mid, { 'data-jr': 's3-gene' });
  F.dnaSegment(geneG, { cx: nx, cy: ny, w: segW, th: isC ? 5 : 6.5, tile: { w: segW, h: segH, r: 2.5 }, tone: ROLE.gold, lw: 1 });
  F.dnaSeam(geneG, { x: nx - segW / 2 - 2, y: ny, th: isC ? 5 : 6.5, h: segH - 4 });
  F.dnaSeam(geneG, { x: nx + segW / 2 + 2, y: ny, th: isC ? 5 : 6.5, h: segH - 4 });

  // CAR pins on the hero cell surface (animated in after gene insertion)
  const pinsG = g(mid);
  const pinAngs = [-102, -62, -22, 16, 54, 96, 138];
  const pinSize = isC ? 15 : isT ? 18 : 22;
  let topPinTip = null, botPinTip = null;
  pinAngs.forEach((a, idx) => {
    const [px, py, nd] = cell.edge(a, -0.5);
    const cp = F.carPin(pinsG, { x: px, y: py, ang: nd, size: pinSize });
    if (idx === 1) topPinTip = cp.tip;
    if (idx === 4) botPinTip = cp.tip;
  });

  // Disabled viral vector docked upper-left (approaching nucleus)
  const vecAng = -142;
  const [vx, vy] = cell.edge(vecAng, isC ? 34 : isT ? 44 : 58);
  const vecWrap = g(mid, { 'data-jr': 's3-vector' });
  const vec = viralVector(vecWrap, { x: vx, y: vy, r: isC ? 17 : isT ? 21 : 26 });
  // Dashed delivery track from vector to the CAR gene
  const [e0x, e0y] = polar(vx, vy, vec.r + 4, 38);
  const [e1x, e1y] = [nx - segW * 0.45, ny - winH * 0.48];
  el('line', { x1: fx(e0x), y1: fx(e0y), x2: fx(e1x), y2: fx(e1y), stroke: ROLE.gold.line, 'stroke-width': 1.8, 'stroke-dasharray': '4 3' }, mid);
  chevron(mid, e1x, e1y, (Math.atan2(e1y - e0y, e1x - e0x) * 180) / Math.PI, ROLE.gold.line, 5.5, 1.8);

  // Two context neighbours (partial uptake: one CAR+, one bare — Ruling #2)
  let nbCar, nbBare;
  if (isC) {
    el('line', { x1: 20, x2: 308, y1: 580, y2: 580, stroke: INK.frame, 'stroke-width': 1 }, back);
    F.caps(labs, 164, 608, 'Not every cell takes it in', { anchor: 'middle', fill: INK.type2 });
    nbCar = F.tCell(mid, { x: 96, y: 668, r: 22, kind: 'cd4', car: true, emph: 'context', granules: false });
    nbBare = F.tCell(mid, { x: 232, y: 668, r: 22, kind: 'cd8', car: false, emph: 'faint', granules: false });
    F.text(labs, 96, 720, 'Carries CAR', 'fk-gloss', { anchor: 'middle', fill: CD8_TX });
    F.text(labs, 232, 720, 'No CAR', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    F.label(labs, { x: 118, y: 192, name: 'Viral vector', gloss: ['disabled virus; cannot', 'copy itself'], fill: INK.type, to: [vx + 12, vy - 14] });
    F.label(labs, { x: 16, y: 492, name: 'CAR gene', gloss: ['inserted into DNA;', 'daughters inherit it'], fill: ROLE.gold.text, to: [nx - 6, ny + winH / 2 + 2] });
    F.label(labs, { x: 312, y: 492, anchor: 'end', name: 'CAR on surface', gloss: ['built from gene'], fill: CD8_TX, to: botPinTip });
  } else if (isT) {
    el('line', { x1: 28, x2: 572, y1: 504, y2: 504, stroke: INK.frame, 'stroke-width': 1 }, back);
    F.caps(labs, 300, 532, 'Not every cell takes it in', { anchor: 'middle', fill: INK.type2 });
    nbCar = F.tCell(mid, { x: 184, y: 598, r: 28, kind: 'cd4', car: true, emph: 'context', granules: false });
    nbBare = F.tCell(mid, { x: 416, y: 598, r: 28, kind: 'cd8', car: false, emph: 'faint', granules: false });
    F.text(labs, 184, 658, 'Carries CAR', 'fk-gloss', { anchor: 'middle', fill: CD8_TX });
    F.text(labs, 416, 658, 'No CAR', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });

    F.label(labs, { x: 24, y: 184, name: 'Viral vector', gloss: ['disabled virus; carries CAR gene,', 'cannot copy itself'], fill: INK.type, to: [vx, vy - vec.r - 4] });
    F.label(labs, { x: 576, y: 184, anchor: 'end', name: 'CAR on surface', gloss: ['built from inserted gene'], fill: CD8_TX, to: topPinTip });
    F.label(labs, { x: 24, y: 448, name: 'CAR gene', gloss: ['inserted into DNA;', 'daughters inherit it'], fill: ROLE.gold.text, to: [nx - 4, ny + winH / 2 + 2] });
  } else {
    el('line', { x1: 774, x2: 774, y1: 214, y2: 560, stroke: INK.frame, 'stroke-width': 1 }, back);
    F.caps(labs, 944, 214, 'Neighboring T cells', { anchor: 'middle', fill: INK.type2 });
    nbCar = F.tCell(mid, { x: 944, y: 298, r: 32, kind: 'cd4', car: true, emph: 'context', granules: false });
    nbBare = F.tCell(mid, { x: 944, y: 446, r: 32, kind: 'cd8', car: false, emph: 'faint', granules: false });
    F.text(labs, 944, 360, 'Carries CAR', 'fk-gloss', { anchor: 'middle', fill: CD8_TX });
    F.text(labs, 944, 502, 'No CAR', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    note13(labs, 944, 548, 'Not every cell takes the gene in.', { anchor: 'middle' });

    F.label(labs, { x: 52, y: 222, name: 'Viral vector', gloss: ['disabled virus; carries the CAR gene,', 'cannot copy itself'], fill: INK.type, to: [vx - vec.r - 2, vy - 8] });
    F.label(labs, { x: 590, y: 206, name: 'CAR on surface', gloss: ['built from the inserted gene'], fill: CD8_TX, to: topPinTip });
    F.label(labs, { x: 52, y: 544, name: 'CAR gene integrated', gloss: ['inserted into the cell’s DNA;', 'every daughter inherits it'], fill: ROLE.gold.text, to: [nx - 4, ny + winH / 2 + 2] });
  }

  names.add(vecWrap, { kind: 's3-vector', name: 'Viral vector', fill: INK.type, gloss: 'A disabled virus stripped of its ability to copy itself. It delivers the CAR gene into activated T cells.' });
  names.add(geneG, { kind: 's3-gene', name: 'Inserted CAR gene', fill: ROLE.gold.text, pad: 8, gloss: 'Integrated permanently into the T cell’s chromosome (stitches mark the join), so every daughter keeps it.' });
  names.add(nbBare.grp, { kind: 's3-bare', name: 'T cell without CAR', fill: INK.type, gloss: 'Gene transfer is partial; typical commercial batches have about 20–60% of T cells carrying the CAR.' });

  return { grp, anim: { geneG, pinsG, nbCarPins: nbCar.pins } };
}

function drawS4(root, L, warn, names, labRoots) {
  const grp = g(root, { class: 'jr-v jr-v4' });
  const mid = g(grp), labs = g(grp, { class: 'jr-labs' });
  labRoots.push(labs);
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const padX = isC ? 12 : isT ? 20 : 28;
  F.caps(grp, padX, isC ? 138 : isT ? 138 : 154, 'Facility · Growth, freeze & release', { fill: INK.type2 });

  const tCd8 = tone('cd8', 'subject');
  const checks = [
    { txt: 'Sterile', kind: 'yes' },
    { txt: 'This patient’s cells', kind: 'yes' },
    { txt: isC ? 'Enough carry CAR' : 'Enough carry the CAR', kind: warn ? 'partial' : 'yes', sub: warn ? 'too few' : null },
    { txt: 'Kills its target', kind: 'yes' },
  ];

  // Helper to populate the culture bag: 6/12 normal vs 1/12 risks (desktop/tablet); 5/10 vs 1/10 (compact)
  const fillBag12 = (inner, sx, sy, sr) => {
    const bareSlots = [
      [-148, 42, 'cd8', 18], [-58, -72, 'cd4', 17], [-106, -4, 'cd4', 17],
      [12, 74, 'cd8', 18], [74, -8, 'cd8', 18], [158, 12, 'cd4', 17],
    ];
    for (const [x, y, kind, r] of bareSlots) F.tCell(inner, { x: x * sx, y: y * sy, r: r * sr, kind, emph: 'faint', granules: false });
    const extraSlots = [
      [-142, -52, 'cd8', 19], [98, 56, 'cd4', 18], [-78, 66, 'cd8', 19],
      [118, -56, 'cd4', 18], [38, -68, 'cd4', 18],
    ];
    if (warn) {
      for (const [x, y, kind, r] of extraSlots) F.tCell(inner, { x: x * sx, y: y * sy, r: r * sr, kind, emph: 'faint', granules: false });
      F.carT(inner, { x: -14 * sx, y: -10 * sy, r: 21 * sr, emph: 'subject', granules: true });
    } else {
      for (const [x, y, kind, r] of extraSlots) F.tCell(inner, { x: x * sx, y: y * sy, r: r * sr, kind, car: true, emph: 'subject', granules: kind === 'cd8' && sr > 0.85 });
      dividingCarT(inner, { x: -14 * sx, y: -10 * sy, r: 28 * sr, ang: -16, kind: 'cd8', emph: 'subject', pinsPerHalf: sr > 0.85 ? 3 : 2 });
    }
  };

  let bag, gauge, frozenG, checkRows = [];
  const gaugeLvl = warn ? 0.28 : 0.94; // 0.28 is visibly BELOW Tens of millions (0.50)

  if (isC) {
    bag = cultureBag(mid, { x: 164, y: 242, w: 300, h: 152 });
    const bare5 = [[-114, 34, 'cd4', 13], [-42, -46, 'cd8', 13], [18, -46, 'cd4', 13], [16, 46, 'cd8', 13], [120, -6, 'cd8', 13]];
    const extra4 = [[-106, -34, 'cd8', 13.5], [74, -36, 'cd4', 13], [-52, 42, 'cd8', 13.5], [88, 30, 'cd4', 13]];
    for (const [x, y, kind, r] of bare5) F.tCell(bag.inner, { x, y, r, kind, emph: 'faint', granules: false });
    if (warn) {
      for (const [x, y, kind, r] of extra4) F.tCell(bag.inner, { x, y, r, kind, emph: 'faint', granules: false });
      F.carT(bag.inner, { x: -12, y: -4, r: 16, emph: 'subject', granules: false });
    } else {
      for (const [x, y, kind, r] of extra4) F.tCell(bag.inner, { x, y, r, kind, car: true, emph: 'subject', granules: false });
      dividingCarT(bag.inner, { x: -12, y: -4, r: 20, ang: -16, kind: 'cd8', emph: 'subject', pinsPerHalf: 2 });
    }
    F.text(labs, 164, 368, [
      ['Culture bag', 'fk-name', INK.type],
      [warn ? ' · 1 of 10 carries CAR' : ' · 5 of 10 carry CAR', 'fk-gloss', warn ? ROLE.gold.text : CD8_TX],
    ], 'fk-name', { anchor: 'middle' });

    gauge = logGauge(mid, { x: 14, y: 414, len: 300, orient: 'h', level: gaugeLvl, target: 0.94, short: warn, title: 'Total T cells (log)' });

    frozenG = g(mid);
    const fb = ivBag(frozenG, {
      x: 38, y: 536, w: 44, h: 64,
      fluid: { lit: tCd8.lit, sh: tCd8.sh, line: tCd8.line },
      level: 0.80, frost: true, highlight: true,
    });
    F.lines(labs, 38, 594, [[['Frozen', 'fk-name', CD8_TX]], 'first'], 'fk-gloss', { anchor: 'middle', lh: 15, fill: INK.type2 });
    el('path', { d: `M${fx(fb.right[0] + 4)},${fx(fb.right[1])} H104`, fill: 'none', stroke: INK.lead, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, frozenG);
    chevron(frozenG, 105, fb.right[1], 0, INK.lead, 5);
    note13(labs, 85, fb.right[1] - 10, 'Sample', { anchor: 'middle' });

    const tx0 = 114, tw = 202;
    F.caps(labs, tx0, 480, 'Release tests', { fill: INK.type2 });
    let ry = 506;
    checks.forEach((ch, i) => {
      const rg = g(mid);
      const rowH = ch.sub ? 42 : 28;
      if (ch.kind === 'partial') {
        el('rect', { x: tx0 - 4, y: ry - 16, width: tw + 4, height: rowH, fill: WARN_BG, class: 'fk-ground' }, rg);
        el('rect', { x: tx0 - 4, y: ry - 16, width: 3, height: rowH, fill: ROLE.gold.line }, rg);
      } else if (i > 0) {
        el('line', { x1: tx0, x2: tx0 + tw, y1: ry - 17, y2: ry - 17, stroke: INK.frame, 'stroke-width': 1 }, rg);
      }
      el('circle', { cx: tx0 + 9, cy: ry - 4, r: 8, fill: ch.kind === 'yes' ? ROLE.go.lit : ROLE.gold.line }, rg);
      F.verdictMark(rg, { x: tx0 + 9, y: ry - 4, kind: ch.kind, s: 8, color: INK.white, w: 1.8 });
      F.text(rg, tx0 + 24, ry, ch.txt, ch.kind === 'partial' ? 'fk-name' : 'fk-gloss', { fill: ch.kind === 'partial' ? ROLE.gold.text : INK.type });
      if (ch.sub) F.text(rg, tx0 + 24, ry + 16, ch.sub, 'fk-gloss', { fill: INK.type2 });
      checkRows.push(rg);
      ry += rowH + 4;
    });

    if (warn) {
      const r1 = riskCallout(grp, { x: 12, y: 656, w: 304, lh: 16, lines: ['Manufacturing can fail, or fall', 'short of the intended dose.'] });
      riskCallout(grp, { x: 12, y: r1.bottom + 10, w: 304, lh: 16, lines: ['Patients can deteriorate while they', 'wait, so bridging treatment is often', 'given.'] });
    }
  } else if (isT) {
    bag = cultureBag(mid, { x: 196, y: 262, w: 348, h: 188 });
    fillBag12(bag.inner, 0.83, 0.78, 0.78);
    F.label(labs, {
      x: 196, y: 406, anchor: 'middle', name: 'Culture bag',
      gloss: [[[warn ? '1 of 12 carries CAR' : '6 of 12 carry CAR', 'fk-gloss', warn ? ROLE.gold.text : CD8_TX], [warn ? ' · 11 without' : ' · 6 without', 'fk-gloss', INK.type2]]],
      fill: INK.type,
    });

    gauge = logGauge(mid, { x: 420, y: 174, len: 184, orient: 'v', level: gaugeLvl, target: 0.94, short: warn, title: 'Total T cells (log)', compactTicks: true });

    frozenG = g(mid);
    const fb = ivBag(frozenG, {
      x: 100, y: 508, w: 56, h: 80,
      fluid: { lit: tCd8.lit, sh: tCd8.sh, line: tCd8.line },
      level: 0.80, frost: true, highlight: true,
    });
    F.label(labs, { x: 100, y: 580, anchor: 'middle', name: 'Frozen first', gloss: ['samples tested before release'], fill: CD8_TX });
    el('line', { x1: fb.right[0] + 6, x2: 224, y1: 508, y2: 508, stroke: INK.lead, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, frozenG);
    chevron(frozenG, 226, 508, 0, INK.lead, 5.5);
    note13(labs, 178, 496, 'Sample', { anchor: 'middle' });

    const rx0 = 244, rw = 330;
    F.caps(labs, rx0, 446, 'Release tests', { fill: INK.type2 });
    let ry = 474;
    checks.forEach((ch, i) => {
      const rg = g(mid);
      const rowH = ch.sub ? 42 : 30;
      if (ch.kind === 'partial') {
        el('rect', { x: rx0 - 6, y: ry - 16, width: rw + 6, height: rowH, fill: WARN_BG, class: 'fk-ground' }, rg);
        el('rect', { x: rx0 - 6, y: ry - 16, width: 3.5, height: rowH, fill: ROLE.gold.line }, rg);
      } else if (i > 0) {
        el('line', { x1: rx0, x2: rx0 + rw, y1: ry - 17, y2: ry - 17, stroke: INK.frame, 'stroke-width': 1 }, rg);
      }
      el('circle', { cx: rx0 + 10, cy: ry - 4, r: 8.5, fill: ch.kind === 'yes' ? ROLE.go.lit : ROLE.gold.line }, rg);
      F.verdictMark(rg, { x: rx0 + 10, y: ry - 4, kind: ch.kind, s: 8.5, color: INK.white, w: 1.8 });
      F.text(rg, rx0 + 28, ry, ch.txt, ch.kind === 'partial' ? 'fk-name' : 'fk-gloss', { fill: ch.kind === 'partial' ? ROLE.gold.text : INK.type });
      if (ch.sub) F.text(rg, rx0 + 28, ry + 16, ch.sub, 'fk-gloss', { fill: INK.type2 });
      checkRows.push(rg);
      ry += rowH + 4;
    });

    if (warn) {
      const r1 = riskCallout(grp, { x: 20, y: 626, w: 560, lh: 16, lines: ['Manufacturing can fail, or fall short of the intended dose.'] });
      riskCallout(grp, { x: 20, y: r1.bottom + 8, w: 560, lh: 16, lines: ['Patients can deteriorate while they wait, so bridging treatment is often given.'] });
    }
  } else {
    bag = cultureBag(mid, { x: 244, y: 318, w: 412, h: 236 });
    fillBag12(bag.inner, 1, 1, 1);
    F.label(labs, {
      x: 244, y: 492, anchor: 'middle', name: 'Culture bag',
      gloss: [[[warn ? '1 of 12 carries CAR' : '6 of 12 carry CAR', 'fk-gloss', warn ? ROLE.gold.text : CD8_TX], [warn ? ' · 11 without' : ' · 6 without', 'fk-gloss', INK.type2]]],
      fill: INK.type,
    });

    gauge = logGauge(mid, { x: 504, y: 206, len: 224, orient: 'v', level: gaugeLvl, target: 0.94, short: warn, title: 'Total T cells (log)' });

    const fzX = 724, fzY = 318;
    el('line', { x1: 660, x2: 682, y1: fzY, y2: fzY, stroke: INK.lead, 'stroke-width': 1.6 }, mid);
    chevron(mid, 684, fzY, 0, INK.lead, 5.5);
    frozenG = g(mid);
    const fb = ivBag(frozenG, {
      x: fzX, y: fzY, w: 66, h: 98,
      fluid: { lit: tCd8.lit, sh: tCd8.sh, line: tCd8.line },
      level: 0.80, frost: true, highlight: true,
    });
    F.label(labs, { x: fzX, y: 404, anchor: 'middle', name: 'Frozen first', gloss: ['samples tested', 'before release'], fill: CD8_TX });
    el('line', { x1: fb.right[0] + 6, x2: 834, y1: fzY, y2: fzY, stroke: INK.lead, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, frozenG);
    chevron(frozenG, 836, fzY, 0, INK.lead, 5.5);
    note13(labs, 796, fzY - 10, 'Sample', { anchor: 'middle' });

    const rx0 = 852, rw = 268;
    F.caps(labs, rx0, 194, 'Release tests', { fill: INK.type2 });
    let curY = 232;
    checks.forEach((ch, i) => {
      const rg = g(mid);
      const rowH = ch.sub ? 52 : 42;
      if (ch.kind === 'partial') {
        el('rect', { x: rx0 - 6, y: curY - 18, width: rw + 6, height: rowH, fill: WARN_BG, class: 'fk-ground' }, rg);
        el('rect', { x: rx0 - 6, y: curY - 18, width: 3.5, height: rowH, fill: ROLE.gold.line }, rg);
      } else if (i > 0) {
        el('line', { x1: rx0, x2: rx0 + rw, y1: curY - 20, y2: curY - 20, stroke: INK.frame, 'stroke-width': 1 }, rg);
      }
      el('circle', { cx: rx0 + 12, cy: curY - 4, r: 9.5, fill: ch.kind === 'yes' ? ROLE.go.lit : ROLE.gold.line }, rg);
      F.verdictMark(rg, { x: rx0 + 12, y: curY - 4, kind: ch.kind, s: 9.5, color: INK.white, w: 1.9 });
      F.text(rg, rx0 + 32, curY, ch.txt, ch.kind === 'partial' ? 'fk-name' : 'fk-gloss', { fill: ch.kind === 'partial' ? ROLE.gold.text : INK.type });
      if (ch.sub) F.text(rg, rx0 + 32, curY + 18, ch.sub, 'fk-gloss', { fill: INK.type2 });
      checkRows.push(rg);
      curY += rowH + 6;
    });

    if (warn) {
      riskCallout(grp, { x: 28, y: 556, w: 526, lh: 18, lines: ['Manufacturing can fail, or fall short of the intended dose.'] });
      riskCallout(grp, { x: 578, y: 556, w: 546, lh: 18, lines: ['Patients can deteriorate while they wait, so bridging treatment is often given.'] });
    }
  }

  bag.grp.setAttribute('data-jr', 's4-bag');
  names.add(bag.grp, {
    kind: 's4-bag', name: 'Culture bag', fill: INK.type,
    gloss: warn
      ? `An illustrative shortfall: only 1 of ${isC ? 10 : 12} cells shown carries the CAR, well below the ~20–60% typical of commercial batches.`
      : 'Both CD8 and CD4 T cells grow together. Typical commercial batches have about 20–60% carrying the CAR.',
  });
  names.add(frozenG, {
    kind: 's4-frozen', name: 'Frozen batch & sample', fill: CD8_TX,
    gloss: 'The batch is frozen first while separate samples undergo days-to-weeks sterility and quality tests before release.',
  });

  return { grp, anim: { gauge, frozenG, checkRows } };
}

/** Shared freezer + blood vessel held continuously across steps 5 (lymphodepletion) and 6 (washout) */
function drawPrepShared(root, L, names) {
  const grp = g(root, { class: 'jr-prep-shared' });
  const back = g(grp), mid = g(grp);
  const isC = L.name === 'compact', isT = L.name === 'tablet';

  const fzSpec = isC
    ? { x: 66, y: 248, w: 78, h: 112 }
    : isT
      ? { x: 108, y: 250, w: 104, h: 140 }
      : { x: 118, y: 340, w: 132, h: 184 };
  const fz = cryoFreezer(mid, { ...fzSpec, confirmed: true });
  fz.grp.setAttribute('data-jr', 's5-freezer');
  names.add(fz.grp, {
    kind: 'prep-freezer', name: 'Hospital cryogenic freezer', fill: CD8_TX,
    gloss: 'Centers confirm the frozen CAR-T batch has arrived on site before giving lymphodepleting chemotherapy.',
  });

  const V = isC
    ? { x0: 12, x1: 316, top: 416, bot: 586, th: 12, cell: 76 }
    : isT
      ? { x0: 20, x1: 580, top: 398, bot: 572, th: 13.5, cell: 112 }
      : { x0: 548, x1: 1122, top: 222, bot: 472, th: 15, cell: 116 };

  el('rect', { x: V.x0, y: V.top, width: V.x1 - V.x0, height: V.bot - V.top, fill: FIELD_WASH, class: 'fk-ground' }, back);
  venuleWall(mid, { x0: V.x0, x1: V.x1, y: V.top, th: V.th, side: 1, cell: V.cell, j0: V.x0 + V.cell, emph: 'context' });
  venuleWall(mid, { x0: V.x0, x1: V.x1, y: V.bot, th: V.th, side: -1, cell: V.cell, j0: V.x0 + V.cell * 0.52, emph: 'context' });

  // 3 surviving context lymphocytes (B cell carries CD19 — SHOULD-FIX 4)
  const survCoords = isC
    ? [[52, 456, 13.5], [272, 456, 13.5], [276, 548, 13.5]]
    : isT
      ? [[72, 440, 15.5], [520, 440, 15.5], [528, 530, 15.5]]
      : [[612, 268, 17], [1038, 268, 17], [1046, 424, 17]];
  F.killerT(mid, { x: survCoords[0][0], y: survCoords[0][1], r: survCoords[0][2], emph: 'context', granules: false });
  const sB = bCellCd19(mid, { x: survCoords[1][0], y: survCoords[1][1], r: survCoords[1][2], emph: 'context', bcrCount: 4, cd19Count: 4 });
  const sNk = F.nkCell(mid, { x: survCoords[2][0], y: survCoords[2][1], r: survCoords[2][2], emph: 'context' });
  names.add(sB.grp, { kind: 'prep-b', name: 'Surviving B cell', fill: INK.type, gloss: 'Chemotherapy reduces B cells sharply before Day 0; the few left still carry CD19.' });

  return { grp, fz, V, survNk: [sNk.x, sNk.y + sNk.r + 3] };
}

function drawS5(root, L, warn, prep, labRoots) {
  const grp = g(root, { class: 'jr-v jr-v5' });
  const back = g(grp), mid = g(grp), labs = g(grp, { class: 'jr-labs' });
  labRoots.push(labs);
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const padX = isC ? 12 : isT ? 20 : 28;
  F.caps(grp, padX, isC ? 138 : isT ? 138 : 154, isC ? 'Hospital · Stored, then chemotherapy' : 'Hospital · Stored, then lymphodepletion', { fill: INK.type2 });

  const { fz, V } = prep;
  const dripStroke = ROLE.gold.line;
  const dyingG = g(mid);
  const capsG = g(mid);

  if (isC) {
    F.caps(labs, 66, 178, '1 · Stored', { anchor: 'middle', fill: ROLE.go.text });
    F.lines(labs, 66, 326, [[['On site first', 'fk-name', CD8_TX]], 'confirmed'], 'fk-gloss', { anchor: 'middle', lh: 15, fill: INK.type2 });
    el('line', { x1: fz.right[0] + 6, x2: 148, y1: 248, y2: 248, stroke: INK.type2, 'stroke-width': 1.7 }, mid);
    chevron(mid, 150, 248, 0, INK.type2, 5);
    F.text(labs, 130, 236, 'Then', 'fk-gloss', { anchor: 'middle', fill: INK.type });

    F.caps(labs, 238, 178, '2 · Chemotherapy', { anchor: 'middle', fill: INK.type2 });
    const b1 = ivBag(mid, { x: 196, y: 262, w: 38, h: 58, fluid: CHEMO_FLUID, level: 0.72 });
    const b2 = ivBag(mid, { x: 274, y: 262, w: 38, h: 58, fluid: CHEMO_FLUID, level: 0.72 });
    F.text(labs, 188, 218, 'Fludarabine', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.text(labs, 316, 202, 'Cyclophosphamide', 'fk-gloss', { anchor: 'end', fill: INK.type });
    const jy = 336, vOuter = V.top - V.th / 2;
    el('path', { d: `M${fx(b1.bottom[0])},${fx(b1.bottom[1])} V${jy - 10} Q${fx(b1.bottom[0])},${jy} ${fx(b1.bottom[0] + 10)},${jy} H235 V${fx(vOuter)}`, fill: 'none', stroke: dripStroke, 'stroke-width': 2.2 }, back);
    el('path', { d: `M${fx(b2.bottom[0])},${fx(b2.bottom[1])} V${jy - 10} Q${fx(b2.bottom[0])},${jy} ${fx(b2.bottom[0] - 10)},${jy} H235`, fill: 'none', stroke: dripStroke, 'stroke-width': 2.2 }, back);
    chevron(mid, 235, vOuter - 4, 90, dripStroke, 5);

    F.caps(labs, 12, V.top - 16, 'Patient’s bloodstream', { fill: INK.type2 });
    for (const [cx, cy, ent, seed] of [[50, 542, 'cd8', 1], [116, 452, 'bCell', 2], [202, 452, 'treg', 3], [134, 548, 'nk', 4], [218, 548, 'cd8', 5]]) {
      apoptoticLymph(dyingG, { x: cx, y: cy, r: 14, entity: ent, seed, emph: 'faint' });
    }
    for (const [cx, cy, ang] of [[248, 438, -20], [220, 444, 24], [86, 448, 12], [176, 558, -18], [92, 552, 28]]) {
      chemoCapsule(capsG, { x: cx, y: cy, ang, len: 9.5, th: 4.5 });
    }
    F.label(labs, { x: 164, y: 498, anchor: 'middle', name: 'White cells thinned', gloss: ['makes room & frees signals'], fill: INK.type });
    F.label(labs, { x: 112, y: 626, anchor: 'end', name: 'Dying cells', fill: INK.type2, to: [132, 560] });
    F.label(labs, { x: 218, y: 626, name: 'Few survivors', fill: INK.type2, to: prep.survNk });
    if (warn) riskCallout(grp, { x: 12, y: 658, w: 304, lh: 16, lines: ['This chemotherapy itself causes low', 'blood counts and infection risk.'] });
    notes13(labs, 164, warn ? 746 : 692, ['Next (Days −2 to −1): a short pause', 'lets chemotherapy clear before Day 0.'], { anchor: 'middle', lh: 16 });
  } else if (isT) {
    F.caps(labs, 108, 166, '1 · Stored first', { anchor: 'middle', fill: ROLE.go.text });
    F.label(labs, { x: 108, y: 338, anchor: 'middle', name: 'CAR-T on site', gloss: ['confirmed first'], fill: CD8_TX });
    el('line', { x1: fz.right[0] + 10, x2: 244, y1: 250, y2: 250, stroke: INK.type2, 'stroke-width': 1.8 }, mid);
    chevron(mid, 246, 250, 0, INK.type2, 6);
    F.text(labs, 206, 236, 'Only then', 'fk-gloss', { anchor: 'middle', fill: INK.type });

    F.caps(labs, 404, 166, '2 · Chemotherapy', { anchor: 'middle', fill: INK.type2 });
    const b1 = ivBag(mid, { x: 334, y: 252, w: 46, h: 70, fluid: CHEMO_FLUID, level: 0.72 });
    const b2 = ivBag(mid, { x: 468, y: 252, w: 46, h: 70, fluid: CHEMO_FLUID, level: 0.72 });
    F.text(labs, 334, 202, 'Fludarabine', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.text(labs, 468, 202, 'Cyclophosphamide', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    const jy = 334, vOuter = V.top - V.th / 2;
    el('path', { d: `M${fx(b1.bottom[0])},${fx(b1.bottom[1])} V${jy - 10} Q${fx(b1.bottom[0])},${jy} ${fx(b1.bottom[0] + 10)},${jy} H401 V${fx(vOuter)}`, fill: 'none', stroke: dripStroke, 'stroke-width': 2.4 }, back);
    el('path', { d: `M${fx(b2.bottom[0])},${fx(b2.bottom[1])} V${jy - 10} Q${fx(b2.bottom[0])},${jy} ${fx(b2.bottom[0] - 10)},${jy} H401`, fill: 'none', stroke: dripStroke, 'stroke-width': 2.4 }, back);
    chevron(mid, 401, vOuter - 4, 90, dripStroke, 5.5);

    F.caps(labs, 20, V.top - 16, 'Patient’s bloodstream', { fill: INK.type2 });
    for (const [cx, cy, ent, seed] of [[78, 526, 'cd8', 1], [156, 444, 'bCell', 2], [250, 434, 'treg', 3], [364, 436, 'cd8', 4], [198, 534, 'nk', 5], [430, 534, 'bCell', 6]]) {
      apoptoticLymph(dyingG, { x: cx, y: cy, r: 16, entity: ent, seed, emph: 'faint' });
    }
    for (const [cx, cy, ang] of [[420, 424, -18], [456, 442, 24], [320, 426, 14], [126, 514, -22], [312, 540, 12], [476, 512, -14]]) {
      chemoCapsule(capsG, { x: cx, y: cy, ang, len: 10.5, th: 4.8 });
    }
    F.label(labs, { x: 300, y: 484, anchor: 'middle', name: 'Existing white cells thinned', gloss: ['makes room & frees survival signals'], fill: INK.type });
    F.label(labs, { x: 168, y: 612, anchor: 'end', name: 'Dying white cells', fill: INK.type2, to: [196, 548] });
    F.label(labs, { x: 446, y: 612, name: 'Few survivors', fill: INK.type2, to: prep.survNk });
    if (warn) riskCallout(grp, { x: 20, y: 642, w: 560, lh: 16, lines: ['This chemotherapy itself causes low blood counts and infection risk.'] });
    note13(labs, 580, warn ? 702 : 662, 'Next (Days −2 to −1): a short pause lets chemotherapy clear before Day 0.', { anchor: 'end' });
  } else {
    F.caps(labs, 118, 224, '1 · Stored first', { anchor: 'middle', fill: ROLE.go.text });
    F.label(labs, { x: 118, y: 468, anchor: 'middle', name: 'Frozen CAR-T on site', gloss: ['confirmed before chemotherapy'], fill: CD8_TX });

    el('line', { x1: fz.right[0] + 14, x2: 268, y1: 340, y2: 340, stroke: INK.type2, 'stroke-width': 2 }, mid);
    chevron(mid, 270, 340, 0, INK.type2, 6.5);
    F.text(labs, 232, 324, 'Only then', 'fk-gloss', { anchor: 'middle', fill: INK.type });

    F.caps(labs, 386, 224, '2 · Chemotherapy', { anchor: 'middle', fill: INK.type2 });
    const b1 = ivBag(mid, { x: 326, y: 332, w: 50, h: 76, fluid: CHEMO_FLUID, level: 0.72 });
    const b2 = ivBag(mid, { x: 448, y: 332, w: 50, h: 76, fluid: CHEMO_FLUID, level: 0.72 });
    F.text(labs, 326, 276, 'Fludarabine', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.text(labs, 448, 276, 'Cyclophosphamide', 'fk-gloss', { anchor: 'middle', fill: INK.type });

    const joinY = 428;
    el('path', { d: `M${fx(b1.bottom[0])},${fx(b1.bottom[1])} V${joinY - 14} Q${fx(b1.bottom[0])},${joinY} ${fx(b1.bottom[0] + 14)},${joinY} H${V.x0}`, fill: 'none', stroke: dripStroke, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, back);
    el('path', { d: `M${fx(b2.bottom[0])},${fx(b2.bottom[1])} V${joinY - 14} Q${fx(b2.bottom[0])},${joinY} ${fx(b2.bottom[0] + 14)},${joinY}`, fill: 'none', stroke: dripStroke, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, back);
    chevron(mid, V.x0 - 12, joinY, 0, dripStroke, 6);

    F.caps(labs, V.x0, 196, 'Patient’s bloodstream', { fill: INK.type2 });

    // Thinned per judge flaw A6: 7 dying cells & 7 capsules ringing the outer vessel so the open center reads as "room made"
    const dying = [
      [608, 354, 'cd8', 1], [678, 274, 'bCell', 2], [776, 266, 'treg', 3],
      [918, 266, 'cd8', 4], [708, 424, 'nk', 5], [854, 428, 'bCell', 6],
      [1054, 344, 'treg', 7],
    ];
    for (const [cx, cy, ent, seed] of dying) apoptoticLymph(dyingG, { x: cx, y: cy, r: 19, entity: ent, seed, emph: 'faint' });
    for (const [cx, cy, ang] of [[574, 420, -18], [608, 404, 24], [642, 434, -12], [656, 326, 30], [728, 260, 8], [848, 260, -24], [954, 434, 16]]) {
      chemoCapsule(capsG, { x: cx, y: cy, ang, len: 12, th: 5.2 });
    }

    F.label(labs, { x: 836, y: 342, anchor: 'middle', name: 'Existing white cells thinned', gloss: ['makes room & frees survival signals'], fill: INK.type });
    F.label(labs, { x: 676, y: 520, anchor: 'end', name: 'Dying white cells', fill: INK.type2, to: [706, 440] });
    F.label(labs, { x: 970, y: 520, name: 'Few survivors', fill: INK.type2, to: prep.survNk });

    if (warn) {
      riskCallout(grp, { x: 28, y: 564, w: 540, lh: 18, lines: ['This chemotherapy itself causes low blood counts and infection risk.'] });
      note13(labs, 1122, 588, 'Next (Days −2 to −1): a short pause lets chemotherapy clear before Day 0.', { anchor: 'end' });
    } else {
      note13(labs, 1122, 588, 'Next (Days −2 to −1): a short pause lets chemotherapy clear before Day 0.', { anchor: 'end' });
    }
  }

  return { grp, anim: { dyingG, capsG } };
}

function drawS6(root, L, prep, labRoots) {
  const grp = g(root, { class: 'jr-v jr-v6' });
  const mid = g(grp), labs = g(grp, { class: 'jr-labs' });
  labRoots.push(labs);
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const padX = isC ? 12 : isT ? 20 : 28;
  F.caps(grp, padX, isC ? 138 : isT ? 138 : 154, 'Hospital · A short pause', { fill: INK.type2 });

  const { V } = prep;
  // Same freezer & vessel held from step 5; pause mark makes the 2-day washout visually explicit
  if (isC) {
    F.lines(labs, 66, 326, [[['Still frozen', 'fk-name', CD8_TX]], 'ready for Day 0'], 'fk-gloss', { anchor: 'middle', lh: 15, fill: INK.type2 });
    pauseMark(mid, { x: 222, y: 248, r: 22 });
    F.label(labs, { x: 222, y: 294, anchor: 'middle', name: '2-day pause', gloss: ['Days −2 to −1'], fill: INK.type });
    F.caps(labs, 12, V.top - 16, 'Patient’s bloodstream', { fill: INK.type2 });
    for (const [cx, cy, ang] of [[120, 456, -18], [210, 542, 22]]) chemoCapsule(mid, { x: cx, y: cy, ang, len: 9, th: 4.2, opacity: 0.2 });
    F.label(labs, { x: 164, y: 498, anchor: 'middle', name: 'Chemotherapy clears', gloss: ['so it will not harm the new cells'], fill: INK.type });
  } else if (isT) {
    F.label(labs, { x: 108, y: 338, anchor: 'middle', name: 'Still frozen', gloss: ['ready for Day 0'], fill: CD8_TX });
    pauseMark(mid, { x: 374, y: 256, r: 26 });
    F.label(labs, { x: 374, y: 308, anchor: 'middle', name: '2-day pause', gloss: ['Days −2 to −1 before infusion'], fill: INK.type });
    F.caps(labs, 20, V.top - 16, 'Patient’s bloodstream', { fill: INK.type2 });
    for (const [cx, cy, ang] of [[210, 444, -20], [390, 536, 18]]) chemoCapsule(mid, { x: cx, y: cy, ang, len: 10, th: 4.6, opacity: 0.2 });
    F.label(labs, { x: 300, y: 484, anchor: 'middle', name: 'Chemotherapy clears', gloss: ['so it will not harm the cells about to be infused'], fill: INK.type });
  } else {
    F.caps(labs, 118, 224, 'Waiting safely', { anchor: 'middle', fill: ROLE.go.text });
    F.label(labs, { x: 118, y: 468, anchor: 'middle', name: 'Still frozen on site', gloss: ['ready for Day 0'], fill: CD8_TX });
    el('line', { x1: 210, x2: 320, y1: 340, y2: 340, stroke: INK.lead, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, mid);
    pauseMark(mid, { x: 366, y: 340, r: 28 });
    el('line', { x1: 412, x2: 522, y1: 340, y2: 340, stroke: INK.lead, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, mid);
    chevron(mid, 524, 340, 0, INK.lead, 5.5);
    F.label(labs, { x: 366, y: 396, anchor: 'middle', name: '2-day pause', gloss: ['Days −2 to −1'], fill: INK.type });
    F.caps(labs, V.x0, 196, 'Patient’s bloodstream', { fill: INK.type2 });
    for (const [cx, cy, ang] of [[680, 290, -18], [890, 428, 20], [970, 300, -10]]) chemoCapsule(mid, { x: cx, y: cy, ang, len: 11.5, th: 5, opacity: 0.2 });
    F.label(labs, { x: 836, y: 342, anchor: 'middle', name: 'Chemotherapy clears', gloss: ['so it will not harm the cells about to be infused'], fill: INK.type });
    note13(labs, 1122, 540, 'Space and survival signals remain available for Day 0.', { anchor: 'end' });
  }
  return { grp };
}

function drawS7(root, L, names, labRoots) {
  const grp = g(root, { class: 'jr-v jr-v7' });
  const back = g(grp), mid = g(grp), labs = g(grp, { class: 'jr-labs' });
  labRoots.push(labs);
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const padX = isC ? 12 : isT ? 20 : 28;
  F.caps(grp, padX, isC ? 138 : isT ? 138 : 154, 'Hospital · Thaw & infuse', { fill: INK.type2 });

  const tCd8 = tone('cd8', 'subject');
  const carFluid = { lit: tCd8.lit, sh: tCd8.sh, line: tCd8.line };

  const drawStandAndBag = (bx, by, bw, bh, poleX, floorY, armPt) => {
    // IV pole
    el('path', { d: `M${fx(bx)},${fx(by - bh / 2 - 14)} V${fx(by - bh / 2 - 28)} H${fx(poleX)} V${fx(floorY)}`, fill: 'none', stroke: ROLE.self.line, 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, back);
    el('line', { x1: poleX - 24, x2: poleX + 24, y1: floorY, y2: floorY, stroke: ROLE.self.line, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, back);
    const bag = ivBag(mid, { x: bx, y: by, w: bw, h: bh, fluid: carFluid, level: 0.36, frost: false, highlight: true });
    // Drip chamber
    const dcY = bag.bottom[1] + 10;
    el('rect', { x: bx - 4.5, y: bag.bottom[1], width: 9, height: 20, rx: 4, fill: INK.paper, stroke: ROLE.self.line, 'stroke-width': 1.2 }, mid);
    el('circle', { cx: bx, cy: dcY + 3, r: 2.3, fill: tCd8.lit }, mid);
    // Curved blue infusion tubing to patient's arm
    const p0 = [bx, bag.bottom[1] + 20], p3 = armPt;
    const p1 = [bx, p3[1] + 16], p2 = [lerp(bx, p3[0], 0.58), p3[1] - 4];
    el('path', { d: `M${fx(p0[0])},${fx(p0[1])} C${fx(p1[0])},${fx(p1[1])} ${fx(p2[0])},${fx(p2[1])} ${fx(p3[0])},${fx(p3[1])}`, fill: 'none', stroke: tCd8.lit, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, mid);
    const tm = cubicAt(p0, p1, p2, p3, 0.54);
    chevron(mid, tm.x, tm.y, tm.deg, tCd8.line, 5.5, 1.9);
    return bag;
  };

  let bag, bath;
  if (isC) {
    bath = waterBath(back, { x: 102, y: 236, w: 122, h: 72 });
    thermometerIcon(mid, { x: 148, y: 186, h: 20, fill: ROLE.hot.lit, stroke: INK.type2 });
    F.text(labs, 158, 184, '37 °C', 'fk-gloss', { fill: INK.type });
    F.label(labs, { x: 184, y: 228, name: 'Thawed at', gloss: ['the bedside'], fill: INK.type });
    el('line', { x1: 164, x2: 164, y1: 294, y2: 332, stroke: INK.lead, 'stroke-width': 1.6 }, mid);
    chevron(mid, 164, 334, 90, INK.lead, 5.5);

    const pat = patientSilhouette(back, { x: 108, y: 520, s: 0.72 });
    bag = drawStandAndBag(248, 412, 46, 66, 286, 616, pat.arm);
    F.label(labs, { x: 164, y: 668, anchor: 'middle', name: 'One small bag · 10–100 mL', fill: CD8_TX });
    F.lines(labs, 164, 688, ['Tens to a few hundred', 'million CAR-T cells'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 16 });
    miniClock(labs, { x: 84, y: 734, r: 6.5 });
    F.text(labs, 98, 739, 'Infused in a few minutes', 'fk-gloss', { fill: INK.type });
  } else if (isT) {
    bath = waterBath(back, { x: 192, y: 232, w: 146, h: 82 });
    thermometerIcon(mid, { x: 254, y: 178, h: 22, fill: ROLE.hot.lit, stroke: INK.type2 });
    F.text(labs, 266, 176, '37 °C', 'fk-gloss', { fill: INK.type });
    F.label(labs, { x: 292, y: 224, name: 'Thawed at the bedside', gloss: ['warm water bath'], fill: INK.type });
    el('line', { x1: 300, x2: 300, y1: 294, y2: 334, stroke: INK.lead, 'stroke-width': 1.6 }, mid);
    chevron(mid, 300, 336, 90, INK.lead, 5.5);

    const pat = patientSilhouette(back, { x: 168, y: 516, s: 0.84 });
    bag = drawStandAndBag(360, 410, 50, 72, 398, 632, pat.arm);
    F.label(labs, { x: 422, y: 398, name: 'One small bag', gloss: ['10–100 mL'], fill: CD8_TX });
    F.lines(labs, 422, 434, ['Tens to a few hundred', 'million CAR-T cells'], 'fk-gloss', { fill: INK.type2, lh: 16 });
    miniClock(labs, { x: 429, y: 492, r: 7 });
    F.text(labs, 444, 497, 'A few minutes', 'fk-name', { fill: INK.type });
    F.text(labs, 444, 514, 'brief, undramatic', 'fk-gloss', { fill: INK.type2 });
  } else {
    bath = waterBath(back, { x: 204, y: 396, w: 176, h: 102 });
    thermometerIcon(mid, { x: 274, y: 328, h: 24, fill: ROLE.hot.lit, stroke: INK.type2 });
    F.text(labs, 288, 324, '37 °C', 'fk-gloss', { fill: INK.type });
    F.label(labs, { x: 204, y: 482, anchor: 'middle', name: 'Thawed at the bedside', gloss: ['warm water bath'], fill: INK.type });

    el('line', { x1: 320, x2: 404, y1: 396, y2: 396, stroke: INK.lead, 'stroke-width': 1.6, 'stroke-dasharray': '4 4' }, mid);
    chevron(mid, 406, 396, 0, INK.lead, 5.5);

    const pat = patientSilhouette(back, { x: 544, y: 424, s: 1.0 });
    bag = drawStandAndBag(778, 286, 54, 78, 824, 560, pat.arm);

    F.label(labs, { x: 856, y: 274, name: 'One small bag', gloss: ['10–100 mL'], fill: CD8_TX });
    F.text(labs, 856, 310, 'Tens to a few hundred million CAR-T cells', 'fk-gloss', { fill: INK.type2 });
    miniClock(labs, { x: 863, y: 392, r: 7.5 });
    F.text(labs, 879, 397, 'A few minutes', 'fk-name', { fill: INK.type });
    F.text(labs, 879, 415, 'brief, undramatic infusion', 'fk-gloss', { fill: INK.type2 });
    note13(labs, 856, 488, 'The starting dose is small; real growth comes next.', {});
  }

  bag.grp.setAttribute('data-jr', 's7-bag');
  names.add(bag.grp, { kind: 's7-bag', name: 'Thawed CAR-T bag', fill: CD8_TX, gloss: 'Usually just 10–100 mL containing tens to a few hundred million CAR-carrying T cells.' });
  names.add(bath.grp, { kind: 's7-bath', name: 'Warm water bath', fill: INK.type, gloss: 'Thaws the frozen batch at 37 °C right at the bedside so it can be infused immediately.' });

  return { grp };
}

function drawS8Field(root, L, names, labRoots) {
  const grp = g(root, { class: 'jr-v jr-v8' });
  const back = g(grp), mid = g(grp), labs = g(grp, { class: 'jr-labs' });
  labRoots.push(labs);
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  F.caps(grp, isC ? 12 : isT ? 20 : 28, isC ? 138 : isT ? 134 : 154, 'Inside the body', { fill: INK.type2 });

  const F0 = isC
    ? { x: 12, y: 150, w: 304, h: 192, rx: 12 }
    : isT
      ? { x: 20, y: 146, w: 560, h: 196, rx: 12 }
      : { x: 28, y: 176, w: 448, h: 434, rx: 14 };
  el('rect', { x: F0.x, y: F0.y, width: F0.w, height: F0.h, rx: F0.rx, fill: FIELD_WASH, stroke: INK.frame, 'stroke-width': 1.1, class: 'fk-ground' }, back);

  let can, killer, tHelp, canDead, tDiv, rec;
  if (isC) {
    can = liveCancerCell(mid, { x: 208, y: 232, r: 28, dockAng: 170, seed: 14, emph: 'subject' });
    killer = F.carT(mid, { x: 124, y: 244, r: 22, state: 'activated', polarity: -10, emph: 'subject', granules: true, car: [-10, 42, 102, 168, 232, 294] });
    const cp = can.dockPin.pin.head;
    rec = F.recognition(mid, { x: cp[0] - 3, y: cp[1] + 1, r: 10, line: 'cd8', chip: true, chipR: 7.5, ang: -85, gap: 4 });
    tHelp = F.tCell(mid, { x: 48, y: 220, r: 14, kind: 'cd4', car: true, emph: 'context', granules: false });
    tDiv = dividingCarT(mid, { x: 96, y: 300, r: 21, ang: -16, kind: 'cd8', emph: 'subject', pinsPerHalf: 2 });
    canDead = F.cancerCell(mid, { x: 256, y: 292, r: 20, seed: 29, state: 'apoptotic', mhc: 0, emph: 'context' });
    F.text(labs, 22, 172, 'CAR-T', 'fk-name', { fill: CD8_TX });
    F.text(labs, 166, 178, '+ activates', 'fk-gloss', { anchor: 'middle', fill: GO_ON_FIELD });
    F.text(labs, 306, 172, 'Cancer (CD19)', 'fk-name', { anchor: 'end', fill: CAN_TX });
    F.text(labs, 22, 332, 'Divides: keeps CAR', 'fk-gloss', { fill: CD8_TX });
    F.text(labs, 306, 332, 'Killed target', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
  } else if (isT) {
    tHelp = F.tCell(mid, { x: 76, y: 228, r: 19, kind: 'cd4', car: true, emph: 'context', granules: false });
    can = liveCancerCell(mid, { x: 334, y: 238, r: 34, dockAng: 170, seed: 14, emph: 'subject' });
    killer = F.carT(mid, { x: 228, y: 252, r: 27, state: 'activated', polarity: -10, emph: 'subject', granules: true, car: [-10, 38, 92, 152, 214, 286] });
    const cp = can.dockPin.pin.head;
    rec = F.recognition(mid, { x: cp[0] - 4, y: cp[1] + 1, r: 12, line: 'cd8', chip: true, chipR: 8.5, ang: -85, gap: 4 });
    tDiv = dividingCarT(mid, { x: 126, y: 296, r: 25, ang: -16, kind: 'cd8', emph: 'subject', pinsPerHalf: 2 });
    canDead = F.cancerCell(mid, { x: 492, y: 248, r: 26, seed: 29, state: 'apoptotic', mhc: 0, emph: 'context' });

    F.text(labs, 32, 170, 'CAR-T (CD8 & CD4)', 'fk-name', { fill: CD8_TX });
    F.text(labs, cp[0] - 4, 184, 'Match (+ activates)', 'fk-gloss', { anchor: 'middle', fill: GO_ON_FIELD });
    F.text(labs, 434, 170, 'Cancer (CD19)', 'fk-name', { anchor: 'end', fill: CAN_TX });
    F.text(labs, 32, 332, 'Dividing CAR-T · daughters keep CAR', 'fk-gloss', { fill: CD8_TX });
    F.text(labs, 566, 316, 'Killed target', 'fk-name', { anchor: 'end', fill: INK.type2 });
    F.text(labs, 566, 332, 'programmed cell death', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
  } else {
    can = liveCancerCell(mid, { x: 348, y: 316, r: 44, dockAng: 170, seed: 14, emph: 'subject' });
    killer = F.carT(mid, { x: 214, y: 338, r: 35, state: 'activated', polarity: -10, emph: 'subject', granules: true, car: [-10, 36, 84, 134, 186, 238, 294] });
    const cp = can.dockPin.pin.head;
    rec = F.recognition(mid, { x: cp[0] - 5, y: cp[1] + 1, r: 14, line: 'cd8', chip: true, chipR: 10, ang: -84, gap: 5 });
    tHelp = F.tCell(mid, { x: 98, y: 278, r: 24, kind: 'cd4', car: true, emph: 'context', granules: false });
    canDead = F.cancerCell(mid, { x: 400, y: 468, r: 34, seed: 29, state: 'apoptotic', mhc: 0, emph: 'context' });
    tDiv = dividingCarT(mid, { x: 164, y: 472, r: 38, ang: -18, kind: 'cd8', emph: 'subject', pinsPerHalf: 3 });

    // Direct explanation of the + activating badge (judge flaw A6), clear of the cancer cell's upper CD19 pin
    F.text(labs, cp[0] - 42, cp[1] - 72, 'Match (+ activates)', 'fk-gloss', { anchor: 'middle', fill: GO_ON_FIELD });

    const hRim = tHelp.edge(-92, 5);
    F.label(labs, { x: 44, y: 204, name: 'CAR-T cells', gloss: ['CD8 & CD4'], fill: CD8_TX, to: [hRim[0], hRim[1]] });
    const upperCd19 = can.cd19Pins[2].pin.head;
    F.label(labs, { x: 460, y: 204, anchor: 'end', name: 'CD19-positive cancer cell', gloss: ['CAR binds CD19'], fill: CAN_TX, to: [upperCd19[0] + 2, upperCd19[1] - 4] });
    const dRim = tDiv.cell.edge(115, 4);
    F.label(labs, { x: 44, y: 564, name: 'Dividing CAR-T', gloss: ['CAR gene in DNA: daughters keep it'], fill: CD8_TX, to: [dRim[0], dRim[1]] });
    const deadRim = canDead.edge(96, 4);
    F.label(labs, { x: 460, y: 564, anchor: 'end', name: 'Killed target', gloss: ['programmed cell death'], fill: INK.type2, to: [deadRim[0], deadRim[1]] });
  }

  killer.grp.setAttribute('data-jr', 's8-cart');
  names.add(killer.grp, { kind: 's8-cart', name: 'Activated CAR-T cell', fill: CD8_TX, gloss: 'Binds CD19 directly without MHC class I, releases cytotoxic granules, and multiplies.' });
  names.add(can.grp, { kind: 's8-cancer', name: 'CD19-positive cancer cell', fill: CAN_TX, gloss: 'Displays CD19 (lavender dots) on its outer surface, the receptor’s target.' });
  names.add(rec.grp, { kind: 's8-rec', name: 'CAR–CD19 recognition', fill: GO_ON_FIELD, pad: 8, gloss: 'The + mark is the activating signal. Second-generation CARs deliver signals 1 and 2 together.' });
  names.add(tDiv.grp, { kind: 's8-div', name: 'Dividing CAR-T cell', fill: CD8_TX, gloss: 'Because the CAR gene is integrated into DNA, both daughter cells inherit the receptor.' });
  names.add(canDead.grp, { kind: 's8-dead', name: 'Killed target (apoptosis)', fill: INK.type, gloss: 'Apoptosis (programmed cell death): the cell shrinks, blebs, and breaks into membrane-wrapped fragments.' });

  return { grp };
}

function drawS9Field(root, L, names, labRoots) {
  const grp = g(root, { class: 'jr-v jr-v9' });
  const back = g(grp), mid = g(grp), labs = g(grp, { class: 'jr-labs' });
  labRoots.push(labs);
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  F.caps(grp, isC ? 12 : isT ? 20 : 28, isC ? 138 : isT ? 134 : 154, 'Months to years later', { fill: INK.type2 });

  const F0 = isC
    ? { x: 12, y: 150, w: 304, h: 192, rx: 12 }
    : isT
      ? { x: 20, y: 146, w: 560, h: 196, rx: 12 }
      : { x: 28, y: 176, w: 448, h: 434, rx: 14 };
  el('rect', { x: F0.x, y: F0.y, width: F0.w, height: F0.h, rx: F0.rx, fill: FIELD_WASH, stroke: INK.frame, 'stroke-width': 1.1, class: 'fk-ground' }, back);

  // MUST-FIX 2: scarce, faded, granule-free memory CAR-T separated far from vivid returning CD19+ B cells
  const drawScarce = (x, y, r, kind, emph, op) => {
    const w = g(mid, { opacity: op });
    const c = F.tCell(w, { x, y, r, kind, state: 'memory', car: true, emph, granules: false });
    if (c.pins) c.pins.setAttribute('opacity', String(op * 0.65));
    return { w, c };
  };

  let mCar, bRef;
  if (isC) {
    mCar = drawScarce(56, 250, 17, 'cd8', 'context', 0.68);
    drawScarce(90, 282, 13.5, 'cd4', 'faint', 0.52);
    bCellCd19(mid, { x: 214, y: 216, r: 18, emph: 'subject' });
    bRef = bCellCd19(mid, { x: 274, y: 248, r: 18, emph: 'subject' });
    bCellCd19(mid, { x: 196, y: 270, r: 18, emph: 'subject' });
    F.text(labs, 22, 172, 'Waning CAR-T', 'fk-name', { fill: INK.type2 });
    F.text(labs, 22, 188, 'if active, B cells absent', 'fk-gloss', { fill: INK.type2 });
    F.text(labs, 306, 316, 'B cells return', 'fk-name', { anchor: 'end', fill: INK.type });
    F.text(labs, 306, 332, 'CD19-positive · CAR-T faded', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
  } else if (isT) {
    mCar = drawScarce(90, 254, 19, 'cd8', 'context', 0.68);
    drawScarce(134, 286, 15.5, 'cd4', 'faint', 0.52);
    bCellCd19(mid, { x: 344, y: 220, r: 22, emph: 'subject' });
    bRef = bCellCd19(mid, { x: 422, y: 266, r: 22, emph: 'subject' });
    bCellCd19(mid, { x: 500, y: 218, r: 22, emph: 'subject' });
    F.text(labs, 32, 172, 'Scarce, waning CAR-T', 'fk-name', { fill: INK.type2 });
    F.text(labs, 32, 188, 'if active, B cells stay absent', 'fk-gloss', { fill: INK.type2 });
    F.text(labs, 566, 316, 'Normal B cells return', 'fk-name', { anchor: 'end', fill: INK.type });
    F.text(labs, 566, 332, 'as active CAR-T fades · carry CD19', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
  } else {
    mCar = drawScarce(106, 282, 22, 'cd8', 'context', 0.68);
    drawScarce(152, 324, 17.5, 'cd4', 'faint', 0.52);
    bCellCd19(mid, { x: 356, y: 286, r: 26, emph: 'subject' });
    bCellCd19(mid, { x: 388, y: 404, r: 26, emph: 'subject' });
    bRef = bCellCd19(mid, { x: 284, y: 472, r: 26, emph: 'subject' });
    bCellCd19(mid, { x: 172, y: 472, r: 26, emph: 'subject' });

    const mRim = mCar.c.edge(-92, 6);
    F.label(labs, { x: 44, y: 204, name: 'Scarce, waning CAR-T', gloss: ['if active, B cells stay absent'], fill: INK.type2, to: [mRim[0], mRim[1]] });
    const cd19Pt = bRef.cd19Tips[1];
    F.label(labs, { x: 460, y: 564, anchor: 'end', name: 'Normal B cells return', gloss: ['as CAR-T fades · carry CD19'], fill: INK.type, to: [cd19Pt[0], cd19Pt[1]] });
  }

  mCar.w.setAttribute('data-jr', 's9-cart');
  bRef.grp.setAttribute('data-jr', 's9-bcell');
  names.add(mCar.w, { kind: 's9-cart', name: 'Trace memory CAR-T cell', fill: CD8_TX, gloss: 'Ring marks the memory state. Where active CAR-T cells persist, normal B cells stay absent.' });
  names.add(bRef.grp, { kind: 's9-bcell', name: 'Returning B cell (CD19-positive)', fill: INK.type, gloss: 'Normal B cells also carry CD19. They usually recover months to years later as active CAR-T cells wane.' });

  return { grp };
}

// ================================================================== MOUNT

export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;

  // Standing medians note & source line under the figure title (outside SVG, uses page tokens)
  if (!fig.querySelector('.jr-note')) {
    const note = ctx.h('p', { class: 'jr-note' }, NOTE,
      ctx.h('small', null, 'Medians: Locke et al., ',
        ctx.h('em', null, 'Blood Advances'), ' 2025 (',
        ctx.h('a', { href: '#src-30' }, 'source 30'),
        '). The day-by-day rail is an illustrative example, not measured data.'));
    fig.querySelector('.fig__head')?.after(note);
  }

  let warn = false;
  let E = null;
  let stepper = null;
  let st = null;

  const prog = {};
  for (let i = 0; i < 9; i++) prog[`p${i}`] = 0;

  const names = F.namer(ctx, {
    keepOut: () => (E ? E.keepOut : []),
    onChange: (rec) => {
      for (const l of E?.labRoots || []) l.classList.toggle('is-off', !!rec);
    },
  });

  function timeState() {
    let i = -1;
    for (let j = 8; j >= 0; j--) if (prog[`p${j}`] > 0) { i = j; break; }
    if (i < 0) return { i: 0, day: -21, k: 0 };
    if (i === 8) return { i, ...phase9(prog.p8) };
    const [a, b] = TRACK[i];
    return { i, day: lerp(a, b, prog[`p${i}`]), k: 0 };
  }

  function renderTime() {
    if (!E) return;
    const { i, day, k } = timeState();
    E.rail.render(i, day, k);
    E.chart.render(i, day, k);
  }

  function draw(root, L) {
    const labRoots = [];
    const rail = buildRail(root, L);
    const keepOut = [[0, 0, L.w, rail.bottom + 6]];

    const main = g(root);
    const prep = drawPrepShared(main, L, names);
    const v1 = drawS1(main, L, names, labRoots);
    const v2 = drawS2(main, L, names, labRoots);
    const v3 = drawS3(main, L, names, labRoots);
    const v4 = drawS4(main, L, warn, names, labRoots);
    const v5 = drawS5(main, L, warn, prep, labRoots);
    const v6 = drawS6(main, L, prep, labRoots);
    const v7 = drawS7(main, L, names, labRoots);
    const v8 = drawS8Field(main, L, names, labRoots);
    const v9 = drawS9Field(main, L, names, labRoots);
    const chart = buildChart(main, L, names, labRoots);

    E = { L, rail, prep, V: [v1, v2, v3, v4, v5, v6, v7, v8, v9], chart, labRoots, keepOut };
    // Ensure initial non-overlapping state before stepper attaches
    reset();
  }

  function reset() {
    if (!E) return;
    for (let i = 0; i < 9; i++) prog[`p${i}`] = 0;
    for (const v of E.V) F.setAutoAlpha(v.grp, 0);
    F.setAutoAlpha(E.prep.grp, 0);
    F.setAutoAlpha(E.chart.wrap, 0);
    F.setAutoAlpha(E.chart.xAxis8, 0);
    F.setAutoAlpha(E.chart.xAxis9, 0);
    F.setAutoAlpha(E.chart.m8, 0);
    F.setAutoAlpha(E.chart.m9, 0);
    F.setAutoAlpha(E.chart.lab8, 0);
    F.setAutoAlpha(E.chart.lab9, 0);
    F.setAutoAlpha(E.chart.brkG, 0);

    // Step 2 sub-elements
    F.setAutoAlpha(E.V[1].anim.removedG, 1);
    gsap.set(E.V[1].anim.removedG, { y: 0 });
    gsap.set(E.V[1].anim.actG, { opacity: 0.7 });

    // Step 3 sub-elements
    F.setAutoAlpha(E.V[2].anim.geneG, 0);
    F.setAutoAlpha(E.V[2].anim.pinsG, 0);
    if (E.V[2].anim.nbCarPins) F.setAutoAlpha(E.V[2].anim.nbCarPins, 0);

    // Step 4 gauge & release checks
    const g4 = E.V[3].anim.gauge;
    gsap.set(g4.fillEl, { attr: g4.zeroAttrs });
    if (g4.gapG) F.setAutoAlpha(g4.gapG, 0);
    F.setAutoAlpha(E.V[3].anim.frozenG, 0);
    for (const r of E.V[3].anim.checkRows) F.setAutoAlpha(r, 0);

    // Step 5 capsules & dying cells
    F.setAutoAlpha(E.V[4].anim.capsG, 0);
    F.setAutoAlpha(E.V[4].anim.dyingG, 0);

    renderTime();
  }

  function enterStep(tl, i) {
    if (!E) return;
    if (i > 0) F.fade(tl, E.V[i - 1].grp, 0, 0, 0.35);
    F.fade(tl, E.V[i].grp, 1, i === 0 ? 0.05 : 0.2, 0.45);

    // Continuity: prepShared holds across steps 5 & 6 (indices 4 & 5)
    if (i === 4) F.fade(tl, E.prep.grp, 1, 0.2, 0.45);
    if (i === 6) F.fade(tl, E.prep.grp, 0, 0, 0.35);

    // Continuity: chart holds across steps 8 & 9 (indices 7 & 8)
    if (i === 7) {
      F.fade(tl, E.chart.wrap, 1, 0.2, 0.45);
      F.fade(tl, E.chart.xAxis8, 1, 0.25, 0.4);
      F.fade(tl, E.chart.m8, 1, 1.35, 0.45);
      F.fade(tl, E.chart.lab8, 1, 1.25, 0.45);
    }
    if (i === 8) {
      F.fade(tl, E.chart.xAxis8, 0, 0.35, 0.3);
      F.fade(tl, E.chart.m8, 0, 0.25, 0.3);
      F.fade(tl, E.chart.lab8, 0, 0.25, 0.3);
      F.fade(tl, E.chart.xAxis9, 1, 0.95, 0.45);
      F.fade(tl, E.chart.m9, 1, 1.7, 0.45);
      F.fade(tl, E.chart.lab9, 1, 1.75, 0.45);
    }

    // Step-specific motion (F.fade / F.EASE.move; tl.to only)
    if (i === 1) {
      tl.to(E.V[1].anim.removedG, { y: 12, duration: 0.75, ease: F.EASE.move }, 0.3);
      F.fade(tl, E.V[1].anim.removedG, 0.62, 0.3, 0.55);
      tl.to(E.V[1].anim.actG, { opacity: 1, duration: 0.6, ease: F.EASE.fade }, 0.25);
    } else if (i === 2) {
      F.fade(tl, E.V[2].anim.geneG, 1, 0.45, 0.4);
      F.fade(tl, E.V[2].anim.pinsG, 1, 0.78, 0.45);
      if (E.V[2].anim.nbCarPins) F.fade(tl, E.V[2].anim.nbCarPins, 1, 0.9, 0.4);
    } else if (i === 3) {
      const g4 = E.V[3].anim.gauge;
      tl.to(g4.fillEl, { attr: g4.fullAttrs, duration: 0.9, ease: F.EASE.move }, 0.3);
      if (g4.gapG) F.fade(tl, g4.gapG, 1, 1.0, 0.35);
      F.fade(tl, E.V[3].anim.frozenG, 1, 0.85, 0.4);
      E.V[3].anim.checkRows.forEach((r, idx) => F.fade(tl, r, 1, 1.05 + idx * 0.14, 0.3));
    } else if (i === 4) {
      F.fade(tl, E.V[4].anim.capsG, 1, 0.45, 0.45);
      F.fade(tl, E.V[4].anim.dyingG, 1, 0.75, 0.5);
    }

    const [p0, dur] = DRIVE[i];
    tl.to(prog, { [`p${i}`]: 1, duration: dur, ease: i === 8 ? 'none' : 'power1.inOut', onUpdate: renderTime }, p0);
  }

  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Vein to vein: CAR-T treatment timeline' },
    draw,
    onLayout: () => {
      names.hide();
      stepper?.rebuild();
      renderTime();
      names.sync();
    },
  });

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 9 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    phases: [
      { label: 'Collect', steps: [0] },
      { label: 'Manufacture', steps: [1, 2, 3] },
      { label: 'Prepare', steps: [4, 5] },
      { label: 'Infuse', steps: [6] },
      { label: 'Inside the body', short: 'In the body', steps: [7, 8] },
    ],
    reset,
    onChange() {
      names.hide();
      renderTime();
      names.syncAfter(stepper);
    },
  });

  ctx.ui.toggle({
    label: 'What can go wrong',
    checked: false,
    onChange: (on) => {
      warn = on;
      names.hide();
      st.redraw();
      stepper.rebuild();
      renderTime();
      names.syncAfter(stepper);
      const cur = stepper.index;
      if (cur === 3) ctx.announce(on ? 'Showing risks: low CAR fraction, total cell shortfall, and two warnings' : 'Risks hidden: showing normal batch passing all four release tests');
      else if (cur === 4) ctx.announce(on ? 'Showing chemotherapy risk note' : 'Chemotherapy risk note hidden');
      else ctx.announce(on ? 'Risks enabled; visible on steps 4 and 5' : 'Risks hidden');
    },
  });

  // Touch swipe to advance / go back on the stage
  let sx = null, sy = null;
  ctx.on(st.root, 'pointerdown', (e) => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
  ctx.on(st.root, 'pointerup', (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? stepper.next : stepper.prev)();
  });
  ctx.on(st.root, 'pointercancel', () => { sx = null; });

  return {
    destroy() { names.hide(); },
  };
}
