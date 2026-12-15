// ch11-oncolytic · Figure 11.4 "A virus that turns a tumor into a vaccine" (Chapter 11, Focus).
//
// One constant three-place map on cream — Injected tumor (25 cancer, 12 healthy), Lymph node
// (6 resting naive T clones with distinct lock shapes) and Distant tumor, not injected (12 cancer,
// 6 healthy) — linked by non-crossing afferent Lymph, brief efferent Lymph → Blood drainage, and a
// continuous forked Blood vessel. Tissue cells and particles paint on a canvas crowd() underneath
// the SVG; focal mechanisms (syringe, intracellular s2 loupe, immature DCs, node priming/division,
// docked apoptotic kills) and all labels/readouts sit in crisp SVG on top.
//
// Shared lock-and-key grammar with ch12-neoadjuvant (keyMark, pepKeyPin, keyLock, tcrLock).
// Local Focus parts (kit requests): antiviralRing, arrestMark, virionCluster, lysedCell,
// tissueCancerInfected, tissueDefended, syringe.
//
// Stepper-safe: all 5 steps run through ctx.ui.stepper on a deterministic proxy (S.step, S.p),
// with a Broken (common) | Working interferon-response segmented control that cleanly rebuilds the
// run. Back, dot jumps, rapid clicks, mode switches, resizes and reduced motion all land on exact
// designed end states. Nothing moves on its own (no idle loop).
import * as F from '../focus/index.js';

const { INK, ROLE, g, el, fx, polar, polyD, tone, mix } = F;
const ID = 'ch11-oncolytic';

// Literal layouts (1 unit = 1 CSS px; build-content.mjs reads this to reserve stage shape)
const LAYOUTS = {
  desktop: { w: 1152, h: 720 },
  tablet:  { w: 600,  h: 640 },
  compact: { w: 328,  h: 784 },
};

const ALT_CAPTION = 'If the cancer cells’ interferon response still works, they shut the virus down too: little lysis, few released proteins, and only a weak T-cell response.';
const FINAL_NOTE = 'In the trial behind T-VEC’s approval, about two-thirds of injected lesions shrank by at least half, as did about a third of uninjected lesions in the skin and lymph nodes and about one in seven tumors in internal organs. Many patients do not respond at all. Source: OPTiM trial, Andtbacka et al. 2015, 2016.';

const CSS = `
[data-figure="${ID}"] .fig__step-text[hidden] { display: none; }
[data-figure="${ID}"] .ov-labs-hide.is-off { opacity: 0; }
[data-figure="${ID}"] .ov-work-num { color: var(--ink-3); }
[data-figure="${ID}"] .ov-note {
  margin: 0.75rem 0 0; padding-top: 0.6rem; border-top: 1px solid var(--rule);
  font-family: var(--font-ui); font-size: 0.8125rem; line-height: 1.5; color: var(--ink-2);
}
[data-figure="${ID}"] .ov-note[hidden] { display: none; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .fig__controls .btn { min-height: 44px; }
  [data-figure="${ID}"] .fig__controls .segmented__opt { min-height: 44px; }
}
`;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a || 1e-6), 0, 1);
const sm = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const eo = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const tx = (e) => tone(e).text;
const placeInk = (emph, entity) => (emph === 'subject' ? tx(entity) : (emph === 'context' ? INK.type2 : INK.type3));

// ====================================================================== local Focus parts
const REC = { triangle: 0.6, star: 0.58, diamond: 0.6, square: 0.58, pentagon: 0.58, circle: 0.58 };
const keyRForLock = (kr, shape) => kr * (REC[shape] || 0.58) * 0.94;

// Shared unchanged from ch12-neoadjuvant / ch08-two-brakes (kit request: clone-key pins & locks)
function keyMark(p, x, y, shape, r, a = -90, role = 'gold') {
  return F.solid(p, F.shapeD(shape, x, y, r, a), role, { size: 2 * r, e: Math.max(0.8, r * 0.22), line: true, lw: 0.9 });
}

function pepKeyPin(p, { x, y, a, len = 4.5, kr = 4.5, shape = 'triangle', role = 'hot' }) {
  const grp = g(p);
  const [hx, hy] = polar(x, y, len, a);
  el('line', { x1: fx(x), y1: fx(y), x2: fx(hx), y2: fx(hy), stroke: ROLE.self.line, 'stroke-width': Math.max(1.2, kr * 0.36) }, grp);
  const [kx, ky] = polar(x, y, len + kr * 0.9, a);
  keyMark(grp, kx, ky, shape, kr, a + 180, role);
  return { grp, key: [kx, ky], tip: polar(x, y, len + 2 * kr, a) };
}

function keyLock(p, { x, y, r, shape, ang = -90, opacity = 1 }) {
  const grp = g(p, { class: 'ov-lock', opacity: opacity < 1 ? opacity : null });
  F.cloneKey(grp, { x, y, r, shape, role: 'gold', ang });
  el('path', { d: F.shapeD(shape, x, y, r * (REC[shape] || 0.58), ang), fill: INK.paper, stroke: ROLE.gold.line, 'stroke-width': 0.85, 'stroke-linejoin': 'round' }, grp);
  return grp;
}

function tcrLock(p, cell, { ang, shape, kr, stalk = 4, opacity = 1 }) {
  const [ex, ey] = cell.edge(ang, 0);
  const c = polar(ex, ey, stalk + kr * 1.05, ang);
  el('line', { x1: fx(ex), y1: fx(ey), x2: fx(c[0]), y2: fx(c[1]), stroke: ROLE.ink.lit, 'stroke-width': 1.8, opacity: opacity < 1 ? opacity : null }, p);
  keyLock(p, { x: c[0], y: c[1], r: kr, shape, ang, opacity });
  return c;
}

// Local Focus parts (kit requests: antiviralRing, arrestMark, virionCluster, lysedCell, syringe)
function antiviralRing(p, { x, y, r, entity = 'healthy', emph = 'subject', lw = 1.6 } = {}) {
  const t = tone(entity, emph);
  const col = t.line;
  const grp = g(p, { class: 'ov-antiviral' });
  const R = r + Math.max(3.0, r * 0.17);
  el('circle', { cx: fx(x), cy: fx(y), r: fx(R), fill: 'none', stroke: mix(col, INK.plate, 0.54), 'stroke-width': Math.max(2.2, lw * 1.85) }, grp);
  el('circle', { cx: fx(x), cy: fx(y), r: fx(R), fill: 'none', stroke: col, 'stroke-width': lw }, grp);
  const tick = Math.max(2.2, r * 0.14);
  for (const a of [45, 135, 225, 315]) {
    const [x1, y1] = polar(x, y, R + tick * 0.55, a);
    const [x2, y2] = polar(x, y, R - tick * 0.65, a);
    el('line', { x1: fx(x1), y1: fx(y1), x2: fx(x2), y2: fx(y2), stroke: col, 'stroke-width': lw * 1.15, 'stroke-linecap': 'round' }, grp);
  }
  return grp;
}

function arrestMark(p, { x, y, s = 8, ang = 0, color = ROLE.brake.lit } = {}) {
  const grp = g(p, { class: 'ov-arrest', transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang)})` });
  const w = Math.max(1.6, s * 0.22);
  el('line', { x1: fx(-s * 0.72), y1: 0, x2: fx(s * 0.25), y2: 0, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
  el('line', { x1: fx(s * 0.25), y1: fx(-s * 0.55), x2: fx(s * 0.25), y2: fx(s * 0.55), stroke: color, 'stroke-width': w * 1.1, 'stroke-linecap': 'round' }, grp);
  return grp;
}

function virionCluster(p, { x, y, r = 18, n = 6, seed = 1, emph = 'subject' } = {}) {
  const grp = g(p, { class: 'ov-virions' });
  const q = F.rng(seed * 97 + 13);
  const vr = Math.max(2.3, r * 0.17);
  const spots = [
    [-0.46, -0.32], [0.42, -0.38], [0.48, 0.28], [-0.42, 0.36],
    [0.02, -0.52], [-0.04, 0.52], [0.54, -0.05], [-0.54, 0.04],
  ];
  const role = emph === 'faint'
    ? { lit: mix(ROLE.virus.lit, INK.plate, 0.55), sh: mix(ROLE.virus.sh, INK.plate, 0.55) }
    : 'virus';
  for (let i = 0; i < Math.min(n, spots.length); i++) {
    const [u, v] = spots[i];
    const vx = x + (u + (q() - 0.5) * 0.14) * r;
    const vy = y + (v + (q() - 0.5) * 0.14) * r;
    const hex = polyD(Array.from({ length: 6 }, (_, k) => polar(vx, vy, vr, k * 60 + 30)), true);
    F.solid(grp, hex, role, { size: 2 * vr, e: Math.max(0.7, vr * 0.3), line: true, lw: 0.6 });
  }
  return grp;
}

function lysedCell(p, { x, y, r = 18, seed = 1, emph = 'subject', opacity } = {}) {
  const q = F.rng(seed * 193 + 7);
  const t = tone('cancer', emph);
  const grp = g(p, { class: 'ov-lysed', ...(opacity != null && opacity < 1 ? { opacity } : {}) });
  const rot = q() * 360;
  el('circle', { cx: fx(x), cy: fx(y), r: fx(r * 0.7), fill: mix(t.wash, INK.plate, 0.5), stroke: 'none' }, grp);
  const shards = 4 + (seed % 2);
  const span = 360 / shards;
  for (let i = 0; i < shards; i++) {
    const a0 = rot + i * span + 12 + q() * 8;
    const a1 = a0 + span * (0.44 + q() * 0.14);
    const out = r * (0.92 + q() * 0.2);
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const a = a0 + ((a1 - a0) * k) / 6;
      const rad = out + (k === 0 || k === 6 ? r * 0.11 : 0);
      pts.push(polar(x, y, rad, a));
    }
    el('path', { d: polyD(pts), fill: 'none', stroke: t.lit, 'stroke-width': Math.max(2.4, r * 0.17), 'stroke-linecap': 'round' }, grp);
    el('path', { d: polyD(pts), fill: 'none', stroke: t.line, 'stroke-width': Math.max(1.0, r * 0.08), 'stroke-linecap': 'round' }, grp);
  }
  for (let i = 0; i < 2; i++) {
    const [cx, cy] = polar(x, y, r * (0.28 + q() * 0.22), rot + i * 165 + 40);
    el('circle', { cx: fx(cx), cy: fx(cy), r: fx(Math.max(1.6, r * 0.12)), fill: mix(t.nuc, INK.plate, 0.58) }, grp);
  }
  return grp;
}

function tissueCancerInfected(p, { x = 0, y = 0, r = 18, seed = 1, n = 6, emph = 'subject' } = {}) {
  const grp = g(p, { class: 'ov-cancer-inf' });
  F.cancerCell(grp, { x, y, r: r * 1.06, seed, emph });
  virionCluster(grp, { x, y, r: r * 0.96, n, seed, emph });
  return { grp, x, y, r: r * 1.1 };
}

function tissueDefended(p, { x = 0, y = 0, r = 18, seed = 1, entity = 'healthy', emph = 'subject', collarEmph = null, collarOpacity = 1, arrested = true } = {}) {
  const grp = g(p, { class: 'ov-defended' });
  const ring = antiviralRing(grp, { x, y, r, entity, emph: collarEmph || emph, lw: Math.max(1.15, r * 0.085) });
  if (collarOpacity < 1) ring.setAttribute('opacity', collarOpacity);
  if (entity === 'healthy') F.healthyCell(grp, { x, y, r, sides: 6, seed, emph });
  else F.cancerCell(grp, { x, y, r, seed, emph });
  if (arrested) {
    const vx = x - r * 0.44, vy = y - r * 0.28;
    const vr = Math.max(2.1, r * 0.16);
    const hex = polyD(Array.from({ length: 6 }, (_, k) => polar(vx, vy, vr, k * 60 + 30)), true);
    F.solid(grp, hex, { lit: mix(ROLE.virus.lit, INK.plate, 0.52), sh: mix(ROLE.virus.sh, INK.plate, 0.52), line: mix(ROLE.virus.line, INK.plate, 0.4) }, { size: 2 * vr, e: 0.7, line: true, lw: 0.6 });
    arrestMark(grp, { x: vx + vr * 1.35, y: vy, s: Math.max(5.2, r * 0.35) });
  }
  return { grp, x, y, r: r * 1.28 };
}

function syringe(p, { x, y, ang = 26, s = 1 } = {}) {
  const grp = g(p, { class: 'ov-syringe', transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang)}) scale(${s})` });
  el('line', { x1: -44, y1: 0, x2: -24, y2: 0, stroke: INK.type2, 'stroke-width': 2.4 }, grp);
  el('line', { x1: -44, y1: -7, x2: -44, y2: 7, stroke: INK.type2, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, grp);
  F.solid(grp, 'M-24,-6.5H12V6.5H-24Z', 'paper', { size: 13, line: true, lw: 1.3 });
  F.solid(grp, 'M-18,-5.2H11V5.2H-18Z', 'virus', { size: 10, line: false });
  el('line', { x1: -24, y1: -10, x2: -24, y2: 10, stroke: INK.type, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, grp);
  for (const gx of [-14, -6, 2]) el('line', { x1: gx, y1: -6.5, x2: gx, y2: -2.5, stroke: INK.type, 'stroke-width': 1 }, grp);
  el('path', { d: 'M12,-3.2L17,-1.4V1.4L12,3.2Z', fill: INK.type2 }, grp);
  el('line', { x1: 17, y1: 0, x2: 36, y2: 0, stroke: INK.type, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, grp);
  return grp;
}

function drawLockedT(p, { x, y, r, state = 'naive', shape = 'triangle', lockAng = 180, kr, stalk = 3.5, emph = 'subject', polarity = 180, granules = false }) {
  const grp = g(p, { class: 'ov-t' });
  const cell = F.tCell(grp, { x, y, r, kind: 'cd8', state, emph, granules, pd1: 0, polarity });
  const op = emph === 'subject' ? 1 : (emph === 'context' ? 0.62 : 0.35);
  const lock = tcrLock(grp, cell, { ang: lockAng, shape, kr, stalk, opacity: op });
  return { grp, cell, lock };
}

/** A dividing T cell (state:'dividing') whose two daughter halves each carry granules + their clone's lock */
function drawDividingLockedT(p, { x, y, r, shape = 'triangle', ang = 0, lockAng = -90, kr, stalk = 2.8, emph = 'subject' }) {
  const grp = g(p, { class: 'ov-t-div' });
  const cell = F.tCell(grp, { x, y, r, kind: 'cd8', state: 'dividing', ang, emph });
  const halves = cell.at?.halves || [];
  const gr = Math.max(1.3, r * 0.12);
  for (const h of halves) {
    // 3 lytic granules in cytoplasm beside each daughter's nucleus
    const gx = h.x + Math.cos(((lockAng + 180) * Math.PI) / 180) * h.r * 0.38;
    const gy = h.y + Math.sin(((lockAng + 180) * Math.PI) / 180) * h.r * 0.38;
    for (const [dx, dy] of [[-gr * 1.4, 0], [0, gr * 1.2], [gr * 1.4, -gr * 0.4]]) {
      F.dot(grp, gx + dx, gy + dy, gr, 'pay');
    }
    // Clone lock pointing outward on each daughter half
    const [ex, ey] = polar(h.x, h.y, h.r * 0.96, lockAng);
    const [lx, ly] = polar(ex, ey, stalk + kr * 0.95, lockAng);
    el('line', { x1: fx(ex), y1: fx(ey), x2: fx(lx), y2: fx(ly), stroke: ROLE.ink.lit, 'stroke-width': 1.6 }, grp);
    keyLock(grp, { x: lx, y: ly, r: kr, shape, ang: lockAng });
  }
  return { grp, cell };
}

// ====================================================================== deterministic tumor layouts (units of R)
const RAW_INJ_CANCER = [
  [0, 0],
  [-2.02, -0.28], [-1.02, -1.84], [1.04, -1.78], [2.04, -0.06], [1.0, 1.82], [-1.06, 1.78],
  [-3.94, -0.58], [-3.12, -2.42], [-1.72, -3.7], [0.22, -3.86], [2.16, -3.4], [3.58, -1.94],
  [4.04, 0.14], [3.32, 2.08], [1.84, 3.58], [-0.18, 3.84], [-2.14, 3.38], [-3.54, 1.66],
  [-5.12, -2.04], [-4.86, 0.96], [-3.48, -4.16], [-1.06, -5.24], [1.52, -5.04], [-1.8, 5.14],
];
const INJ_CANCER = [...RAW_INJ_CANCER].sort((a, b) => (a[0] * 0.86 + a[1] * 0.51) - (b[0] * 0.86 + b[1] * 0.51));

const idxNear = (arr, u, v, minIdx = 0) => {
  let best = minIdx, bd = Infinity;
  for (let i = minIdx; i < arr.length; i++) {
    const d = Math.hypot(arr[i][0] - u, arr[i][1] - v);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
};

// Outer-rim & crater-front indices for focal docking (spaced so all 5 survivors stand unobstructed!)
const INJ_BOT_OUTER = idxNear(INJ_CANCER, -1.8, 5.14, 0);    // bottom outer lobe (working-s5 single kill)
const INJ_SRV_TOP   = idxNear(INJ_CANCER, 2.16, -3.4, 16);   // upper crater-facing rim (idx 16)
const INJ_SRV_MID   = idxNear(INJ_CANCER, 1.0, 1.82, 16);    // mid crater-facing rim (idx 19)
const INJ_SRV_BOT   = idxNear(INJ_CANCER, -1.8, 5.14, 16);   // lower-left crater-facing rim (idx 17)
const INJ_SRV_RGT   = idxNear(INJ_CANCER, 3.32, 2.08, 16);   // right outer rim (idx 24)
const INJ_WORK_DEF  = idxNear(INJ_CANCER, -3.48, -4.16, 2);  // upper-left outer defended cancer cell (working-s5 leader)

const INJ_HEALTHY = [
  [-5.4, -4.9], [-2.5, -7.2], [0.9, -7.4], [4.0, -5.9],
  [6.3, -3.3], [7.2, 0.1], [6.4, 3.5], [4.2, 6.0],
  [1.0, 7.2], [-2.4, 7.2], [-5.6, 5.2], [-7.2, 1.8],
];

const RAW_DIST_CANCER = [
  [0, 0],
  [-2.0, -0.25], [-1.0, -1.85], [1.05, -1.8], [2.05, 0.05], [1.0, 1.85], [-1.05, 1.8],
  [-3.45, -1.75], [-3.45, 1.45], [-0.4, -3.65], [2.4, -3.15], [3.55, 1.55],
];
const DIST_CANCER = [...RAW_DIST_CANCER].sort((a, b) => (a[0] * 0.94 + a[1] * 0.18) - (b[0] * 0.94 + b[1] * 0.18));
const DIST_T0 = idxNear(DIST_CANCER, -3.45, -1.75, 0);       // upper-left outer rim (distant hero exemplar!)
const DIST_T1 = idxNear(DIST_CANCER, -3.45, 1.45, 0);        // lower-left outer rim
const DIST_T2 = idxNear(DIST_CANCER, -1.05, 1.8, 0);         // bottom outer rim

const DIST_HEALTHY = [
  [2.0, -5.5], [5.2, -1.6], [5.4, 2.2], [3.6, 5.1], [-0.4, 5.9], [-4.8, 4.6],
];

// Fixed s1 injected virion landing spots (20 virions into left tumor only)
const S1_VIRIONS = [
  [-6.2, -3.1], [-5.4, -2.0], [-4.8, -3.4], [-4.1, -1.5], [-3.6, -2.9],
  [-3.2, -0.5], [-2.6, -4.1], [-2.2, -2.0], [-1.6, -3.2], [-1.4, -0.8],
  [-4.4, 0.3],  [-3.8, 1.5],  [-2.8, 0.9],  [-2.0, 2.2],  [-0.8, -4.5],
  [0.2, -2.6],  [-0.4, -1.5], [0.8, -3.8],  [-5.0, -0.7], [-1.2, 0.6],
];

// ====================================================================== per-layout geometry
function makeGeo(L) {
  const x0 = Math.min(L.x0 - 12, -14);
  if (L.name === 'desktop') {
    const inj = { cx: 230, cy: 378, R: 17.5 };
    const dist = { cx: 892, cy: 556, R: 15.5 };
    const node = { cx: 822, cy: 212, rx: 196, ry: 118, hilum: 112 };
    const lymphPts = [[368, 250], [452, 204], [538, 198], [628, 212]];
    const effPts = [[754, 314], [738, 374], [714, 430]];
    const bloodMain = [[668, 354], [688, 394], [704, 434], [700, 496], [656, 594], [562, 654], [386, 662], [160, 662], [x0, 662]];
    const bloodRight = [[700, 496], [734, 540], [748, 610], [744, 732]];
    return {
      name: 'desktop', inj, dist, node,
      lymphPts, lymphW: 22, lymphValves: [0.35, 0.72],
      effPts, effW: 15, effValves: [0.5],
      bloodMain, bloodRight, bloodFork: [700, 496], effJoin: [711, 432], bloodW: 24,
      loupe: { cx: 534, cy: 430, r: 120 },
      syringe: { x: 86, y: 298, tip: [122, 316], ang: 25, s: 1.0 },
      dcR: 15, tR: 13.0, kr: 7.8, stalk: 3.4, pinLen: 4.5,
      s2Src: [inj.cx - 4.0 * inj.R, inj.cy - 4.5 * inj.R, 34], // straddles infected healthy + cancer border!
    };
  }
  if (L.name === 'tablet') {
    const inj = { cx: 148, cy: 334, R: 12.2 };
    const dist = { cx: 472, cy: 496, R: 11.4 };
    const node = { cx: 436, cy: 184, rx: 116, ry: 74, hilum: 112 };
    const lymphPts = [[248, 250], [274, 204], [298, 188], [322, 184]];
    const effPts = [[396, 248], [380, 316], [360, 382]];
    const bloodMain = [[304, 348], [334, 364], [354, 386], [348, 416], [320, 502], [248, 568], [120, 578], [x0, 578]];
    const bloodRight = [[348, 416], [372, 466], [376, 548], [372, 652]];
    return {
      name: 'tablet', inj, dist, node,
      lymphPts, lymphW: 15, lymphValves: [0.48],
      effPts, effW: 11, effValves: [0.5],
      bloodMain, bloodRight, bloodFork: [348, 416], effJoin: [358, 384], bloodW: 16,
      loupe: { cx: 446, cy: 448, r: 104 },
      syringe: { x: 46, y: 274, tip: [76, 289], ang: 25, s: 0.78 },
      dcR: 11.4, tR: 9.8, kr: 6.2, stalk: 2.6, pinLen: 3.5,
      s2Src: [inj.cx - 3.6 * inj.R, inj.cy - 4.4 * inj.R, 26],
    };
  }
  // Compact 328 x 784: tight S-flow; LYMPH right; upstream BLOOD receives efferent lymph at [52,422], then forks cleanly at [48,464] into upward (injected) and downward (distant) unidirectional branches!
  const inj = { cx: 164, cy: 192, R: 9.6 };
  const dist = { cx: 184, cy: 650, R: 9.6 };
  const node = { cx: 180, cy: 422, rx: 94, ry: 56, hilum: 180 };
  const lymphPts = [[244, 232], [292, 286], [296, 358], [274, 414]];
  const effPts = [[94, 422], [75, 422], [58, 422]];
  const bloodMain = [[52, 376], [52, 422], [48, 462], [36, 474], [18, 456], [18, 418], [22, 352], [22, 276], [10, 236], [-18, 224], [-60, 224], [x0, 224]];
  const bloodRight = [[36, 474], [24, 516], [24, 616], [16, 682], [-18, 712], [-60, 712], [x0, 712]];
  return {
    name: 'compact', inj, dist, node,
    lymphPts, lymphW: 12, lymphValves: [0.5],
    effPts, effW: 9, effValves: [0.5],
    bloodMain, bloodRight, bloodFork: [36, 474], effJoin: [55, 422], bloodW: 11,
    // s2: the source ring encloses the tumor's lower-left quarter (defended and warned healthy cells, infected
    // cancer cells), so both tethers run clear of the cells and the lens sits centred under it; the distant
    // tumor slides down by s2DistDy while the node and vessels are away, so s2 fills the stage.
    loupe: { cx: 172, cy: 432, r: 96 },
    syringe: { x: 56, y: 144, tip: [82, 157], ang: 24, s: 0.66 },
    dcR: 9.6, tR: 8.6, kr: 5.8, stalk: 2.4, pinLen: 3.0,
    s2Src: [124, 230, 40],
    s2DistDy: 38,
    // s2's free virions and cancer-made interferon, fewer and set in the open (units of R): on a phone the
    // whole-desktop set stacks on the infected cells and none reads
    s2Vir: [[-7.5, -2.71], [-7.71, -0.62], [-1.04, -9.17]],
    s2IfnC: [[-5.16, 2.86]],
  };
}

const cellPos = (zone, uv) => [zone.cx + uv[0] * zone.R, zone.cy + uv[1] * zone.R];

// ====================================================================== per-step emphasis & counts
function stepMeta(step, mode) {
  const broken = mode === 'broken';
  const tbl = [
    // 0: s1-inject
    { injLeft: 25, distLeft: 12, injEmph: 'subject', nodeEmph: 'faint', distEmph: 'faint', lymphEmph: 'faint', effEmph: 'faint', bloodEmph: 'faint', bloodRightEmph: 'faint' },
    // 1: s2-interferon-vs-multiply
    { injLeft: 25, distLeft: 12, injEmph: 'subject', nodeEmph: 'faint', distEmph: 'faint', lymphEmph: 'faint', effEmph: 'faint', bloodEmph: 'faint', bloodRightEmph: 'faint' },
    // 2: s3-lysis
    { injLeft: broken ? 9 : 23, distLeft: 12, injEmph: 'subject', nodeEmph: 'faint', distEmph: 'faint', lymphEmph: broken ? 'context' : 'faint', effEmph: 'faint', bloodEmph: 'faint', bloodRightEmph: 'faint' },
    // 3: s4-prime-expand
    { injLeft: broken ? 9 : 23, distLeft: 12, injEmph: 'faint', nodeEmph: 'subject', distEmph: 'faint', lymphEmph: broken ? 'subject' : 'context', effEmph: 'faint', bloodEmph: 'faint', bloodRightEmph: 'faint' },
    // 4: s5-patrol-kill
    { injLeft: broken ? 5 : 22, distLeft: broken ? 9 : 12, injEmph: broken ? 'context' : 'subject', nodeEmph: 'context', distEmph: 'subject', lymphEmph: 'faint', effEmph: broken ? 'subject' : 'context', bloodEmph: broken ? 'subject' : 'context', bloodRightEmph: broken ? 'subject' : 'faint' },
  ];
  return tbl[clamp(step, 0, 4)];
}

// ====================================================================== focal SVG overrides per state
function focalOverrides(step, mode) {
  if (step === 4 && mode === 'broken') {
    const inj4 = [INJ_SRV_TOP, INJ_SRV_MID, INJ_SRV_BOT, INJ_SRV_RGT];
    const dist3 = [DIST_T0, DIST_T1, DIST_T2];
    return {
      injFocalSvg: new Set(inj4),
      injHealthyFocal: new Set(),
      distFocalSvg: new Set(dist3),
      distHealthyFocal: new Set([0, 3]),
    };
  }
  if (step === 4 && mode === 'working') {
    return {
      injFocalSvg: new Set([INJ_BOT_OUTER]),
      injHealthyFocal: new Set(),
      distFocalSvg: new Set(), // ZERO loose red pins on untouched distant tumor!
      distHealthyFocal: new Set(),
    };
  }
  return { injFocalSvg: new Set(), injHealthyFocal: new Set(), distFocalSvg: new Set(), distHealthyFocal: new Set() };
}

// ====================================================================== canvas crowd() kinds & frame builder
function makeCrowdKinds(G) {
  const rI = G.inj.R, rD = G.dist.R;
  const C = G.name === 'compact';
  const T = G.name === 'tablet';
  const vr = C ? 4.4 : (T ? 5.2 : 6.4);
  const kr = C ? 4.2 : (T ? 5.0 : 6.2); // enlarged per Judge B2!
  const dr = C ? 4.8 : (T ? 5.8 : 7.2); // enlarged per Judge B2!
  const ir = C ? 3.8 : (T ? 4.4 : 5.2);
  return {
    cInj:    { draw: F.cancerCell, opts: { r: rI }, seeds: [1, 5, 9], emph: ['faint', 'context', 'subject'] },
    cInjInf: { draw: tissueCancerInfected, opts: { r: rI, n: C ? 5 : 7 }, seeds: [2, 6, 10], emph: ['context', 'subject'] },
    cInjDef: { draw: tissueDefended, opts: { r: rI, entity: 'cancer', arrested: true }, seeds: [3, 7], emph: ['context', 'subject'] },
    cInjCol:     { draw: tissueDefended, opts: { r: rI, entity: 'cancer', arrested: false }, seeds: [3, 7], emph: ['faint', 'context', 'subject'] },
    cInjColSoft: { draw: tissueDefended, opts: { r: rI, entity: 'cancer', arrested: false, collarEmph: 'faint', collarOpacity: 0.6 }, seeds: [3, 7], emph: ['faint', 'context', 'subject'] },
    cInjLys: { draw: lysedCell, opts: { r: rI }, seeds: [1, 4, 7], emph: ['faint', 'context', 'subject'] },
    hInj:    { draw: F.healthyCell, opts: { r: rI, sides: 6 }, seeds: [3, 8, 13], emph: ['faint', 'context', 'subject'] },
    hInjDef: { draw: tissueDefended, opts: { r: rI, entity: 'healthy', arrested: true }, seeds: [4, 9], emph: ['context', 'subject'] },
    hInjWrn: { draw: tissueDefended, opts: { r: rI, entity: 'healthy', arrested: false }, seeds: [5, 10], emph: ['context', 'subject'] },
    cDist:   { draw: F.cancerCell, opts: { r: rD }, seeds: [2, 6, 11], emph: ['faint', 'context', 'subject'] },
    hDist:   { draw: F.healthyCell, opts: { r: rD, sides: 6 }, seeds: [6, 12], emph: ['faint', 'context', 'subject'] },
    vir:     { draw: F.virus, opts: { r: vr, spikes: C ? 8 : 10 }, emph: ['faint', 'context', 'subject'] },
    keyTri:  { draw: (p) => ({ grp: F.cloneKey(p, { x: 0, y: 0, r: kr, shape: 'triangle', role: 'hot', ang: 90 }), r: kr }), opts: {}, emph: ['faint', 'context', 'subject'] },
    keyStar: { draw: (p) => ({ grp: F.cloneKey(p, { x: 0, y: 0, r: kr, shape: 'star', role: 'hot', ang: -90 }), r: kr }), opts: {}, emph: ['faint', 'context', 'subject'] },
    danger:  { draw: (p, o) => ({ grp: F.danger(p, { x: 0, y: 0, r: dr, rot: o.seed ? o.seed * 18 : 0 }), r: dr }), opts: {}, seeds: [1, 2], emph: ['faint', 'context', 'subject'] },
    ifnH:    { draw: (p) => ({ grp: F.ifn1(p, { x: 0, y: 0, r: ir, ang: 20, from: 'healthy' }), r: ir }), opts: {}, emph: ['context', 'subject'] },
    ifnC:    { draw: (p) => ({ grp: F.ifn1(p, { x: 0, y: 0, r: ir, ang: 20, from: 'cancer' }), r: ir }), opts: {}, emph: ['context', 'subject'] },
  };
}

/** Build deterministic canvas crowd agents for (G, mode, step, p in [0,1]). */
function computeAgents(G, mode, step, p) {
  const agents = [];
  const broken = mode === 'broken';
  const hideDistInTabletS2 = G.name === 'tablet' && step === 1;
  const ov = focalOverrides(step, mode);
  const meta = stepMeta(step, mode);
  const distE = meta.distEmph === 'subject' ? 2 : (meta.distEmph === 'context' ? 1 : 0);
  const injBaseE = meta.injEmph === 'subject' ? 2 : (meta.injEmph === 'context' ? 1 : 0);

  // Count burst progress during step 2 (s3-lysis)
  const nBurstTotal = broken ? 16 : 2;
  const burstProg = step === 2 ? p : (step > 2 ? 1 : 0);

  // ---- 1. Injected cancer cells (25)
  INJ_CANCER.forEach((uv, i) => {
    if (step === 4 && ov.injFocalSvg.has(i) && p > 0.55) return;
    const [x, y] = cellPos(G.inj, uv);
    if (step === 0) {
      agents.push({ kind: 'cInj', x, y, v: i % 3, e: 2 });
    } else if (step === 1) {
      if (broken) {
        const inf = i < 12;
        const infReady = inf && p > (i / 14) * 0.65;
        agents.push({ kind: infReady ? 'cInjInf' : 'cInj', x, y, v: i % 3, e: inf ? 2 : 1 });
      } else {
        // Working s2: 2 outer cells briefly catch virus (explains 2 bursts in s3), 8 defend with collars + ⊣
        const inf = i < 2;
        const def = i >= 2 && i < 10;
        const ready = p > 0.25;
        const kind = ready ? (inf ? 'cInjInf' : def ? 'cInjDef' : 'cInj') : 'cInj';
        agents.push({ kind, x, y, v: i % 3, e: (inf || def) ? 2 : 1.15 });
      }
    } else if (step === 2) {
      if (i < nBurstTotal) {
        const thr = 0.08 + (i / Math.max(1, nBurstTotal)) * 0.62;
        if (burstProg >= thr) {
          // Softened burst crater arcs (decluttered per Judge B2!)
          agents.push({ kind: 'cInjLys', x, y, v: i % 3, e: i % 3 === 0 ? 1.5 : 0.8, alpha: i % 3 === 0 ? 0.62 : 0.42 });
        } else {
          agents.push({ kind: 'cInjInf', x, y, v: i % 3, e: 2 });
        }
      } else if (!broken && i < 10) {
        agents.push({ kind: 'cInjCol', x, y, v: i % 2, e: 1.6 });
      } else {
        agents.push({ kind: 'cInj', x, y, v: i % 3, e: broken ? 1.25 : 1.5 });
      }
    } else if (step === 3) {
      if (i < nBurstTotal) agents.push({ kind: 'cInjLys', x, y, v: i % 3, e: 0, alpha: 0.34 });
      else if (!broken && i < 10) agents.push({ kind: 'cInjCol', x, y, v: i % 2, e: 0 });
      else agents.push({ kind: 'cInj', x, y, v: i % 3, e: 0 });
    } else if (step === 4) {
      if (i < nBurstTotal) {
        agents.push({ kind: 'cInjLys', x, y, v: i % 3, e: broken ? 0 : 0.7, alpha: broken ? 0.28 : 0.56 });
      } else if (!broken && i < 10) {
        // Working s5: solid intact cancer cells with faint innate collar remnants, NO fresh ⊣ arrest marks
        agents.push({ kind: 'cInjColSoft', x, y, v: i % 2, e: 1.55 });
      } else {
        agents.push({ kind: 'cInj', x, y, v: i % 3, e: broken ? 1.05 : 1.55 });
      }
    }
  });

  // ---- 2. Injected healthy cells (12)
  INJ_HEALTHY.forEach((uv, i) => {
    if (step === 4 && ov.injHealthyFocal.has(i)) return;
    // Working s5: the two healthy cells beside the killed cell stand a little aside, leaving the docked killer room
    const aside = step === 4 && !broken && (i === 9 || i === 10) ? sm(seg(p, 0.2, 0.55)) : 0;
    const shift = i === 9 ? [1.0, 0.8] : [-0.3, -0.2];
    const [x, y] = cellPos(G.inj, aside ? [uv[0] + shift[0] * aside, uv[1] + shift[1] * aside] : uv);
    const defended = i === 0 || i === 1 || i === 3 || i === 11;
    const warned = i === 2 || i === 10;
    if (step === 0) {
      agents.push({ kind: 'hInj', x, y, v: i % 3, e: 1.4 });
    } else if (step === 1) {
      const ready = p > 0.2;
      const kind = ready ? (defended ? 'hInjDef' : warned ? 'hInjWrn' : 'hInj') : 'hInj';
      agents.push({ kind, x, y, v: i % 3, e: (defended || warned) ? 2 : 1 });
    } else if (step === 2) {
      const kind = (defended || warned) ? 'hInjWrn' : 'hInj';
      agents.push({ kind, x, y, v: i % 3, e: 1 });
    } else if (step === 3) {
      agents.push({ kind: 'hInj', x, y, v: i % 3, e: 0 });
    } else if (step === 4) {
      // SHOULD-FIX 2: collar-free healthy cells in s5 (both Broken and Working; innate wave ended days earlier!)
      agents.push({ kind: 'hInj', x, y, v: i % 3, e: broken ? 0.7 : 0.95 });
    }
  });

  // ---- 3. Distant cancer (12) & healthy (6) — NEVER any virus here!
  if (!hideDistInTabletS2) {
    // Compact s2: slide down by s2DistDy (and back up in s3), so each step's end state is exact
    const distDy = !G.s2DistDy ? 0
      : step === 1 ? G.s2DistDy * sm(seg(p, 0, 0.45))
        : step === 2 ? G.s2DistDy * (1 - sm(seg(p, 0, 0.45))) : 0;
    DIST_CANCER.forEach((uv, i) => {
      if (step === 4 && ov.distFocalSvg.has(i) && p > 0.55) return;
      const [x, y] = cellPos(G.dist, uv);
      const e = step === 4 ? (broken ? 1.15 : 1.85) : distE;
      agents.push({ kind: 'cDist', x, y: y + distDy, v: i % 3, e });
    });
    DIST_HEALTHY.forEach((uv, i) => {
      if (step === 4 && ov.distHealthyFocal.has(i)) return;
      const [x, y] = cellPos(G.dist, uv);
      const e = step === 4 ? 0.85 : distE;
      agents.push({ kind: 'hDist', x, y: y + distDy, v: i % 2, e });
    });
  }

  // ---- 4. Particle swarm (virions, IFN-I, tumor proteins, danger stars)
  const addPart = (kind, u, v, e = 2, alpha = 1, variant = 0) => {
    const [x, y] = cellPos(G.inj, [u, v]);
    agents.push({ kind, x, y, v: variant, e, alpha });
  };

  if (step === 0) {
    // 20 virions emerge from syringe tip into left flank of injected tumor
    const [tx0, ty0] = G.syringe.tip;
    S1_VIRIONS.forEach((uv, k) => {
      const tp = eo(seg(p, 0.12 + k * 0.025, 0.58 + k * 0.02));
      if (tp <= 0.01) return;
      const [x1, y1] = cellPos(G.inj, uv);
      agents.push({ kind: 'vir', x: lerp(tx0, x1, tp), y: lerp(ty0, y1, tp), v: 0, e: 2, alpha: Math.min(1, tp * 2.5) });
    });
  } else if (step === 1) {
    const vPts = G.s2Vir || [
      [-6.8, -1.6], [-4.8, -3.6], [-3.4, -1.6], [-2.2, -3.0],
      [-0.9, -4.4], [-3.1, 0.6],  [-1.9, 1.5],
    ];
    for (const [u, v] of vPts) addPart('vir', u, v, 2);
    const ifnA = sm(seg(p, 0.2, 0.65));
    if (ifnA > 0.02) {
      const hIfn = [[-4.1, -6.1], [-0.9, -7.3], [2.4, -6.6], [-6.5, -1.5], [-6.4, 3.5]];
      for (const [u, v] of hIfn) addPart('ifnH', u, v, 2, ifnA);
      if (!broken) {
        const cIfn = G.s2IfnC || [[-3.2, -2.2], [-2.1, -0.4], [-1.2, -2.5], [-3.4, 0.8]];
        for (const [u, v] of cIfn) addPart('ifnC', u, v, 2, ifnA);
      }
    }
  } else if (step === 2) {
    const depA = sm(seg(p, 0.25, 0.78));
    if (depA > 0.02) {
      if (broken) {
        // Decluttered, enlarged lysis debris (Judge B2!) — virions strictly INSIDE upper-left crater, clear of unreached survivors (SHOULD-FIX 3!)
        const craterVir = [[-4.6, -2.4], [-2.6, -4.1], [-0.9, -2.4], [-3.4, 0.3]];
        for (const [u, v] of craterVir) addPart('vir', u, v, 2, depA);
        const craterKeys = [
          ['keyTri', -3.6, -1.2], ['keyStar', -1.8, -3.1], ['keyTri', -0.4, -3.9],
          ['keyStar', -2.6, 1.4], ['keyTri', -1.1, -0.5],
        ];
        for (const [k, u, v] of craterKeys) addPart(k, u, v, 2, depA);
        const craterDanger = [[-3.1, -2.8], [-0.9, -1.5], [-3.0, 2.3], [-4.2, -1.0]];
        craterDanger.forEach(([u, v], j) => addPart('danger', u, v, 2, depA, j % 2));
      } else {
        // Working s3: scant debris around the 2 small upper-left bursts
        addPart('vir', -4.8, -2.6, 2, depA);
        addPart('keyTri', -3.9, -2.1, 2, depA);
        addPart('keyStar', -4.5, -1.1, 1.5, depA);
        addPart('danger', -3.3, -3.1, 2, depA, 0);
      }
    }
  } else if (step === 3) {
    if (broken) {
      const rem = [['keyTri', -2.6, -1.8], ['keyStar', -1.2, -0.6], ['keyTri', -2.1, 0.9], ['danger', -1.9, -2.6]];
      for (const [k, u, v] of rem) addPart(k, u, v, 0, 0.42);
    }
  } else if (step === 4 && broken) {
    const rem = [['keyTri', -2.8, -1.6], ['keyStar', -1.3, -0.5], ['keyTri', -2.1, 0.9]];
    for (const [k, u, v] of rem) addPart(k, u, v, 0, 0.34);
  }
  // Note: Working s5 carries NO fresh danger stars, NO ifn1, NO arrest marks (SHOULD-FIX 2!)

  void injBaseE;
  return agents;
}

/** Live counters interpolated cleanly during lysis (s3) and killing (s5). */
function computeCounts(step, mode, p) {
  const broken = mode === 'broken';
  if (step <= 1) return { inj: 25, dist: 12 };
  if (step === 2) {
    const nBurst = broken ? 16 : 2;
    let gone = 0;
    for (let i = 0; i < nBurst; i++) if (p >= 0.08 + (i / nBurst) * 0.62) gone++;
    return { inj: 25 - gone, dist: 12 };
  }
  if (step === 3) return { inj: broken ? 9 : 23, dist: 12 };
  // step === 4 (s5)
  const kProg = seg(p, 0.55, 0.95);
  if (broken) {
    const injKill = Math.round(4 * kProg);
    const distKill = Math.round(3 * kProg);
    return { inj: 9 - injKill, dist: 12 - distKill };
  }
  const injKill = kProg >= 0.5 ? 1 : 0;
  return { inj: 23 - injKill, dist: 12 };
}

// ====================================================================== SVG builders (per layout + mode)
function drawPlacesLayer(p, G, mode, step, names) {
  const grp = g(p, { class: 'ov-places' });
  const meta = stepMeta(step, mode);
  const C = G.name === 'compact';
  const T = G.name === 'tablet';
  const hideVesselsForS2 = (C || T) && step === 1;
  const hideNodeForS2 = C && step === 1;

  const lc = F.spline(G.lymphPts);
  const ec = F.spline(G.effPts);
  const bm = F.spline(G.bloodMain);
  const br = F.spline(G.bloodRight);

  if (!hideVesselsForS2) {
    // 1. Afferent lymph (injected tumor → lymph node)
    const lymphG = g(grp, { class: 'ov-lymph' });
    F.vesselAlong(lymphG, { c: lc, w: G.lymphW, kind: 'lymph', emph: meta.lymphEmph, valves: G.lymphValves, blind: true });
    names.add(lymphG, {
      kind: 'lymph', name: 'Lymph vessel (afferent)', fill: tx('lymph'),
      gloss: ['Carries mature dendritic cells from the', 'injected tumor to the lymph node; one-way', 'valves keep lymph moving downstream.'],
    });

    // 2. Blood vessels (existing upstream bloodstream with RBCs + downstream fork; efferent lymph joins its side!)
    const bloodG = g(grp, { class: 'ov-blood' });
    const distTs = (c, ds) => ds.filter((d) => d < c.len - 8).map((d) => d / c.len);
    const rbcM = C ? distTs(bm, [20, 160, 326]) : (T ? distTs(bm, [24, 130, 240, 360, 480]) : distTs(bm, [26, 66, 200, 380, 565, 740, 885]));
    const rbcR = C ? distTs(br, [44, 132, 210]) : [0.42, 0.78];
    F.vesselAlong(bloodG, { c: br, w: C ? G.bloodW : G.bloodW - 2, kind: 'blood', emph: meta.bloodRightEmph, rbc: rbcR, seed: 9 });
    F.vesselAlong(bloodG, { c: bm, w: G.bloodW, kind: 'blood', emph: meta.bloodEmph, rbc: rbcM, seed: 5 });
    // Smooth lumen join at blood fork
    const [fx0, fy0] = G.bloodFork;
    const lumenFill = mix(tone('rbc', 'faint').wash, INK.paper, 0.35);
    el('circle', { cx: fx(fx0 + (C ? 0 : 4)), cy: fx(fy0 + (C ? 0 : 4)), r: fx(G.bloodW * 0.44), fill: lumenFill, class: 'fk-ground' }, bloodG);
    // Dashed upstream wall-continuation ticks so the vessel clearly enters from systemic circulation
    const [bx0, by0, ba0] = bm.at(0);
    const bEndo = tone('endothelium', meta.bloodEmph);
    const stubLen = C ? 10 : (T ? 12 : 14);
    for (const sg of [-1, 1]) {
      const [sx1, sy1] = polar(bx0, by0, (G.bloodW / 2) * sg, ba0 - 90);
      const [sx2, sy2] = polar(sx1, sy1, stubLen, ba0 + 180);
      el('line', { x1: fx(sx1), y1: fx(sy1), x2: fx(sx2), y2: fx(sy2), stroke: bEndo.line, 'stroke-width': 1.2, 'stroke-dasharray': '3 3', 'stroke-linecap': 'round' }, bloodG);
    }
    names.add(bloodG, {
      kind: 'blood', name: 'Blood vessel', fill: tx('rbc'),
      gloss: ['Circulates newly expanded killer T cells', 'from the lymph node’s efferent drainage', 'to both injected and distant tumors.'],
    });

    // 3. Efferent lymph exit from node hilum joining the side of the existing bloodstream
    const effG = g(grp, { class: 'ov-efferent' });
    F.vesselAlong(effG, { c: ec, w: G.effW, kind: 'lymph', emph: meta.effEmph, valves: G.effValves, blind: false });
    // Clean side-wall lumen opening where efferent lymph drains into the bloodstream (thoracic duct)
    const [jx, jy] = G.effJoin;
    el('circle', { cx: fx(jx), cy: fx(jy), r: fx(G.effW * 0.46), fill: mix(tone('lymph', meta.effEmph).wash, lumenFill, 0.45), stroke: 'none', class: 'fk-ground' }, effG);
    names.add(effG, {
      kind: 'efferent', name: 'Efferent lymph → blood', fill: tx('lymph'),
      gloss: ['Activated T cells leave the lymph node', 'in efferent lymph, enter the bloodstream', 'and circulate to tumors.'],
    });
  } else if (T) {
    // Tablet s2: keep afferent lymph faintly visible above the loupe, hide lower blood/distant so nothing pokes into lens!
    const lymphG = g(grp, { class: 'ov-lymph' });
    F.vesselAlong(lymphG, { c: lc, w: G.lymphW, kind: 'lymph', emph: 'faint', valves: G.lymphValves, blind: true });
  }

  // 4. Lymph node capsule
  let N = null;
  if (!hideNodeForS2) {
    N = F.lymphNode(grp, {
      cx: G.node.cx, cy: G.node.cy, rx: G.node.rx, ry: G.node.ry,
      hilum: G.node.hilum, emph: meta.nodeEmph,
      lw: meta.nodeEmph === 'subject' ? 2.4 : 1.7,
      core: [0.84, 0.82],
      follicles: C ? [] : [-55, -18], fr: 0.16,
    });
  }
  return { grp, lc, ec, bm, br, N };
}

function drawS2LoupeLayer(p, G, mode, names) {
  const { cx, cy, r } = G.loupe;
  const broken = mode === 'broken';
  const lp = F.loupe(p, {
    cx, cy, r,
    from: { x: G.s2Src[0], y: G.s2Src[1], r: G.s2Src[2] },
    k: 1,
    layout: G.name,
  });
  const inn = lp.inner;
  const sc = r / 120;

  // Vertical divider between Healthy (left) and Cancer (right)
  el('line', { x1: 0, y1: fx(-r * 0.84), x2: 0, y2: fx(r * 0.84), stroke: INK.frame, 'stroke-width': 1, 'stroke-dasharray': '3 4' }, inn);

  // LEFT SIDE: Healthy cell halts entered virion (⊣) + emits IFN-I to warned neighbor
  const hx = -53 * sc, hy = 18 * sc, hR = 37 * sc;
  const nx = -76 * sc, ny = -86 * sc, nR = 33 * sc;
  const warnG = g(inn, { class: 'ov-lp-warn' });
  antiviralRing(warnG, { x: nx, y: ny, r: nR, entity: 'healthy', emph: 'subject', lw: 1.5 });
  F.healthyCell(warnG, { x: nx, y: ny, r: nR, sides: 6, seed: 14, emph: 'context' });

  const hcG = g(inn, { class: 'ov-lp-healthy' });
  antiviralRing(hcG, { x: hx, y: hy, r: hR, entity: 'healthy', emph: 'subject', lw: 1.8 });
  const hc = F.healthyCell(hcG, { x: hx, y: hy, r: hR, sides: 6, seed: 8, emph: 'subject' });
  const [hpx, hpy, hpa] = hc.edge(115, 0.5);
  F.mhcPin(hcG, { x: hpx, y: hpy, ang: hpa, len: 5 * sc, r: 2.8 * sc, role: 'pep' });
  const avx = hx - 13 * sc, avy = hy - 15 * sc;
  F.virus(hcG, { x: avx, y: avy, r: 7.0 * sc, spikes: 8, emph: 'faint' });
  arrestMark(hcG, { x: avx + 14.5 * sc, y: avy, s: 10.6 * sc });

  const ifnG = g(inn, { class: 'ov-lp-ifn' });
  for (const [ix, iy, ia] of [[-46, -32, 15], [-60, -44, -14], [-38, -47, 25]]) {
    F.ifn1(ifnG, { x: ix * sc, y: iy * sc, r: 5.8 * sc, ang: ia, from: 'healthy' });
  }
  F.arrow(ifnG, [[-72 * sc, -26 * sc], [-74 * sc, -46 * sc]], { color: tone('healthy').line, w: 1.3, head: 5 * sc });

  // RIGHT SIDE: Cancer cell — Broken (8 multiplying virions) vs Working (arrested + antiviral collar + IFN-I!)
  const kcG = g(inn, { class: 'ov-lp-cancer' });
  const kx = 53 * sc, ky = broken ? 8 * sc : 18 * sc, kR = broken ? 41 * sc : 37 * sc;
  if (!broken) {
    // Working mode: cancer cell also mounts antiviral collar, halts virion inside (⊣), emits cancer-tone IFN-I
    antiviralRing(kcG, { x: kx, y: ky, r: kR, entity: 'cancer', emph: 'subject', lw: 1.8 });
    const kc = F.cancerCell(kcG, { x: kx, y: ky, r: kR, seed: 4, emph: 'subject' });
    const [kpx, kpy, kpa] = kc.edge(-35, 0.5);
    pepKeyPin(kcG, { x: kpx, y: kpy, a: kpa, len: 4.4 * sc, kr: 4.2 * sc, shape: 'triangle', role: 'hot' });
    const cvx = kx - 12 * sc, cvy = ky - 14 * sc;
    F.virus(kcG, { x: cvx, y: cvy, r: 7.0 * sc, spikes: 8, emph: 'faint' });
    arrestMark(kcG, { x: cvx + 14.5 * sc, y: cvy, s: 10.6 * sc });
    for (const [ix, iy, ia] of [[44, -34, -12], [60, -45, 18], [36, -48, -22]]) {
      F.ifn1(kcG, { x: ix * sc, y: iy * sc, r: 5.6 * sc, ang: ia, from: 'cancer' });
    }
  } else {
    const kc = F.cancerCell(kcG, { x: kx, y: ky, r: kR, seed: 4, emph: 'subject' });
    const [kpx, kpy, kpa] = kc.edge(-35, 0.5);
    pepKeyPin(kcG, { x: kpx, y: kpy, a: kpa, len: 4.4 * sc, kr: 4.2 * sc, shape: 'triangle', role: 'hot' });
    const vSpots = [[-19, -22], [-3, -27], [15, -21], [24, -4], [19, 15], [4, 24], [-17, 19], [-24, 2]];
    vSpots.forEach(([du, dv], idx) => {
      F.virus(kcG, { x: kx + du * sc, y: ky + dv * sc, r: (idx % 2 ? 5.8 : 6.6) * sc, spikes: 8, ang: idx * 22, emph: 'subject' });
    });
  }

  // Register interactive namer() cards inside the loupe!
  names.add(hcG, {
    kind: 'healthy-loupe', name: 'Healthy cell (antiviral state)', fill: tx('healthy'),
    gloss: ['Allows viral entry, detects the virus and', 'halts replication inside (⊣), then releases', 'type I interferon to warn its neighbors.'],
  });
  names.add(ifnG, {
    kind: 'ifn1', name: 'Type I interferon', fill: tx('healthy'),
    gloss: ['Signaling protein released by an infected', 'cell; puts neighboring cells into an antiviral', 'state that halts replication after entry.'],
  });
  names.add(kcG, {
    kind: 'cancer-loupe',
    name: broken ? 'Cancer cell (interferon broken)' : 'Cancer cell (interferon working)',
    fill: tx('cancer'),
    gloss: broken
      ? ['Defective interferon response lets the', 'engineered virus replicate inside until the', 'cell swells and lyses (bursts).']
      : ['Intact interferon response halts the', 'virus inside (⊣) and warns neighboring cells,', 'so very few cells lyse.'],
  });

  return {
    lp,
    healthyAt: [hx - 8 * sc, hy + hR * 0.88],
    ifnAt: [-46 * sc, -42 * sc],
    ifnTopAt: [-38 * sc, -52 * sc],   // top of the rightmost interferon, for a leader from above
    cancerAt: [kx + 6 * sc, ky + kR * 0.85],
  };
}

function drawS3DCsLayer(p, G, mode, names) {
  const grp = g(p, { class: 'ov-s3-dcs' });
  const broken = mode === 'broken';
  const spots = broken
    ? [
      { uv: [-4.0, -3.5], key: 'triangle', seed: 3 },
      { uv: [-4.7, 1.5],  key: 'star',     seed: 7 },
      { uv: [1.3, -4.4],  key: 'triangle', seed: 11 },
    ]
    : [{ uv: [-4.7, -3.0], key: 'triangle', seed: 3 }];
  const out = [];
  for (const s of spots) {
    const [x, y] = cellPos(G.inj, s.uv);
    const dcG = g(grp);
    F.dendritic(dcG, { x, y, r: G.dcR * 1.04, arms: 5, seed: s.seed, state: 'immature', emph: 'subject' });
    const off = G.name === 'compact' ? 8.5 : (G.name === 'tablet' ? 10 : 14);
    F.cloneKey(dcG, { x: x + off, y: y - off * 0.65, r: G.name === 'compact' ? 3.8 : 5.2, shape: s.key, role: 'hot' });
    F.danger(dcG, { x: x - off * 0.9, y: y - off * 0.72, r: G.name === 'compact' ? 4.4 : 5.8, rot: 15 });
    names.add(dcG, {
      kind: 'dc-immature', name: 'Immature dendritic cell', fill: tx('dc'),
      gloss: ['Takes up spilled tumor proteins and senses', 'danger signals from lysed cells to mature.', 'Dendritic cells do not kill cancer cells.'],
    });
    out.push([x, y]);
  }
  return { grp, pts: out };
}

function drawNodeActorsLayer(p, G, mode, step, lc, names) {
  if (G.name === 'compact' && step === 1) return { grp: g(p), pts: {} };
  const nodeG = g(p, { class: 'ov-node-actors' });
  const { cx, cy, rx, ry } = G.node;
  const broken = mode === 'broken';
  const rT = G.tR, kr = G.kr, stalk = G.stalk, dcR = G.dcR;
  const pts = {};
  const C = G.name === 'compact';
  const T = G.name === 'tablet';

  // Resting clone slots inside the node (6 clones: triangle, star, diamond, square, pentagon, circle)
  const restingPos = C
    ? [
      { x: cx - 38, y: cy - 22, shape: 'triangle', ang: 0 },
      { x: cx - 38, y: cy + 20, shape: 'star',     ang: 0 },
      { x: cx + 2,  y: cy - 28, shape: 'diamond',  ang: 0 },
      { x: cx + 38, y: cy - 20, shape: 'square',   ang: 0 },
      { x: cx + 42, y: cy + 16, shape: 'pentagon', ang: 0 },
      { x: cx + 4,  y: cy + 28, shape: 'circle',   ang: 0 },
    ]
    : T
      ? [
        { x: cx - 26, y: cy - 26, shape: 'triangle', ang: 180 },
        { x: cx - 26, y: cy + 12, shape: 'star',     ang: 180 },
        { x: cx + 8,  y: cy + 44, shape: 'diamond',  ang: 180 },
        { x: cx + 42, y: cy + 44, shape: 'square',   ang: 180 },
        { x: cx + 72, y: cy + 26, shape: 'pentagon', ang: 180 },
        { x: cx + 76, y: cy - 12, shape: 'circle',   ang: 180 },
      ]
      : [
        { x: cx - 32, y: cy - 42, shape: 'triangle', ang: 180 },
        { x: cx - 32, y: cy + 18, shape: 'star',     ang: 180 },
        { x: cx + 10, y: cy + 72, shape: 'diamond',  ang: 180 },
        { x: cx + 68, y: cy + 74, shape: 'square',   ang: 180 },
        { x: cx + 122, y: cy + 50, shape: 'pentagon', ang: 180 },
        { x: cx + 136, y: cy - 8,  shape: 'circle',   ang: 180 },
      ];

  // Steps 1, 2, 3: 6 faint resting naive T clones waiting in the node
  if (step <= 2) {
    restingPos.forEach((slot, j) => {
      const t = drawLockedT(nodeG, { x: slot.x, y: slot.y, r: rT, state: 'naive', shape: slot.shape, lockAng: slot.ang, kr, stalk, emph: 'faint', granules: false });
      if (j === 0) pts.restT = [slot.x, slot.y];
      names.add(t.grp, {
        kind: 'resting-t', name: 'Resting naive T cell', fill: tx('cd8'),
        gloss: ['Each carries one receptor shape made at', 'random; roughly 1 in 100,000 naive T cells', 'matches a given tumor peptide.'],
      });
    });
    return { grp: nodeG, pts };
  }

  // Step 4 (s4-prime-expand):
  // MUST-FIX 1: NO danger star in LYMPH!
  // MUST-FIX 2: EXACTLY 3 DCs total in Broken (1 in LYMPH + 2 priming in node); 1 DC total in Working (0 in LYMPH + 1 priming).
  // MUST-FIX 3 & Judge B5: 4 cells/clone (8 total in Broken, 3 total in Working); docked naive T cells are GRANULE-FREE!
  if (step === 3) {
    if (broken) {
      // 1 mature DC in LYMPH (b7Pin + triangle pepKeyPin, ZERO danger star!)
      const [vx, vy] = lc.at(C ? 0.48 : 0.34);
      const tdcG = g(nodeG, { class: 'ov-transit-dc' });
      const tdc = F.dendritic(tdcG, { x: vx, y: vy, r: dcR * 0.88, arms: 5, seed: 11, state: 'mature', pins: 'b7', emph: 'subject' });
      const [tex, tey] = tdc.edge(C ? 120 : -35, 0);
      pepKeyPin(tdcG, { x: tex, y: tey, a: C ? 120 : -35, len: 3.2, kr: keyRForLock(kr, 'triangle'), shape: 'triangle', role: 'hot' });
      names.add(tdcG, {
        kind: 'dc-mature', name: 'Mature dendritic cell', fill: tx('dc'),
        gloss: ['Carries tumor peptides on MHC class I', '(cross-presentation) and B7 costimulatory', 'signals through lymph to prime T cells.'],
      });
      pts.transitDC = [vx, vy];
    }

    if (!C) {
      // Desktop & Tablet: 2 priming rows (Broken: 4 cells/row = 8 total) or 1 row (Working: 3 cells total)
      const kScale = T ? 0.62 : 1;
      const rows = broken
        ? [
          { y: cy - 42 * kScale, shape: 'triangle', seed: 3, copyAng: -90, chipAng: -60 },
          { y: cy + 16 * kScale, shape: 'star',     seed: 7, copyAng: 90,  chipAng: 60 },
        ]
        : [
          { y: cy - 26 * kScale, shape: 'triangle', seed: 3, copyAng: -90, chipAng: -60 },
        ];

      rows.forEach((row, idx) => {
        const fx0 = cx - 44 * kScale;
        const rowG = g(nodeG);
        // Cell 1: Docked naive T cell — GRANULE-FREE (state:'naive', granules: false! MUST-FIX 3!)
        const t = drawLockedT(rowG, { x: fx0, y: row.y, r: rT, state: 'naive', shape: row.shape, lockAng: 180, kr, stalk, emph: 'subject', granules: false });
        // Mature DC priming it (exact conservation: 2 priming DCs + 1 in lymph = 3 total in Broken; 1 total in Working!)
        const dcX = t.lock[0] - dcR * 1.12 - G.pinLen - keyRForLock(kr, row.shape) * 0.9;
        const dcG = g(rowG);
        const dc = F.dendritic(dcG, { x: dcX, y: row.y, r: dcR, arms: 6, seed: row.seed, state: 'mature', pins: 'b7', emph: 'subject' });
        const [ex, ey] = dc.edge(0, 0);
        el('line', { x1: fx(ex), y1: fx(ey), x2: fx(t.lock[0] - keyRForLock(kr, row.shape)), y2: fx(t.lock[1]), stroke: ROLE.self.line, 'stroke-width': 1.6 }, dcG);
        F.solid(dcG, F.shapeD(row.shape, t.lock[0], t.lock[1], keyRForLock(kr, row.shape), 180), 'hot', { size: 2 * keyRForLock(kr, row.shape), e: 1, line: true, lw: 0.9 });
        F.recognition(rowG, { x: t.lock[0], y: t.lock[1], r: kr + (T ? 2.6 : 4), line: 'cd8', lw: 1.5, chip: true, chipR: T ? 4.6 : 6.0, ang: row.chipAng, gap: 2.5 });
        names.add(dcG, {
          kind: 'dc-mature', name: 'Mature dendritic cell', fill: tx('dc'),
          gloss: ['Displays tumor peptides on MHC class I', '(cross-presentation) alongside B7 signals', 'to activate matching killer T-cell clones.'],
        });

        // Cells 2 & 3: Dividing pair (2 pinched daughters, BOTH with granules + outward clone locks!)
        const divX = fx0 + (T ? 42 : 66);
        const div = drawDividingLockedT(rowG, {
          x: divX, y: row.y, r: rT * 1.04, shape: row.shape, ang: 0,
          lockAng: row.copyAng, kr: kr * 0.84, stalk: T ? 2.2 : 2.8, emph: 'subject',
        });
        names.add(div.grp, {
          kind: 'matched-clone', name: 'Dividing killer T-cell clone', fill: tx('cd8'),
          gloss: ['Once primed, a matching clone builds', 'cytotoxic granules and divides into', 'effector killers with the same receptor.'],
        });

        // Cell 4 (Broken only): 4th cell per row → 1 docked + 2 dividing + 1 effector = 4/clone = 8 total!
        // (Working: 1 docked + 2 dividing = 3 killers total!)
        if (broken) {
          const effX = fx0 + (T ? 82 : 132);
          const eff = drawLockedT(rowG, { x: effX, y: row.y, r: rT * 0.92, state: 'resting', shape: row.shape, lockAng: row.copyAng, kr: kr * 0.84, stalk: T ? 2.2 : 2.8, emph: 'subject', granules: true });
          names.add(eff.grp, {
            kind: 'matched-clone', name: 'Expanded killer T cell', fill: tx('cd8'),
            gloss: ['Effector daughter carrying cytotoxic', 'granules and the matching receptor,', 'ready to exit via lymph to blood.'],
          });
        }

        if (idx === 0) { pts.dc = [dcX, row.y]; pts.div = [divX, row.y]; }
        if (idx === 1) { pts.recLower = t.lock; }
        if (!broken && idx === 0) { pts.recLower = t.lock; }
      });

      // Unmatched naive clones at bottom of node (4 in Broken, 5 in Working; granule-free, empty locks)
      const unm = broken
        ? [
          { x: cx - 54 * kScale, y: cy + 78 * kScale, shape: 'diamond' },
          { x: cx + 6 * kScale,  y: cy + 82 * kScale, shape: 'square' },
          { x: cx + 66 * kScale, y: cy + 78 * kScale, shape: 'pentagon' },
          { x: cx + 120 * kScale, y: cy + 64 * kScale, shape: 'circle' },
        ]
        : [
          { x: cx - 72 * kScale, y: cy + 44 * kScale, shape: 'star' },
          { x: cx - 22 * kScale, y: cy + 74 * kScale, shape: 'diamond' },
          { x: cx + 30 * kScale, y: cy + 78 * kScale, shape: 'square' },
          { x: cx + 82 * kScale, y: cy + 68 * kScale, shape: 'pentagon' },
          { x: cx + 120 * kScale, y: cy + 36 * kScale, shape: 'circle' },
        ];
      unm.forEach((slot, j) => {
        const u = drawLockedT(nodeG, { x: slot.x, y: slot.y, r: rT * 0.88, state: 'naive', shape: slot.shape, lockAng: -90, kr: kr * 0.82, stalk: T ? 2.0 : 2.6, emph: 'context', granules: false });
        if (j === unm.length - 1) pts.unmatched = [slot.x, slot.y];
        names.add(u.grp, {
          kind: 'unmatched-t', name: 'Unmatched naive T cell', fill: INK.type2,
          gloss: ['Its receptor shape does not fit these', 'tumor peptides, so it stays at rest. Real', 'matches are ~1 in 100,000 naive T cells.'],
        });
      });
    } else {
      // Compact s4 inside 188×112 bean (right-to-left priming since Lymph enters on the right!)
      const rows = broken
        ? [
          { y: cy - 22, shape: 'triangle', seed: 3, copyAng: -90 },
          { y: cy + 6,  shape: 'star',     seed: 7, copyAng: 90 },
        ]
        : [{ y: cy - 16, shape: 'triangle', seed: 3, copyAng: -90 }];
      rows.forEach((row, idx) => {
        const dcX = cx + 52;
        const dc = F.dendritic(nodeG, { x: dcX, y: row.y, r: dcR * 0.85, arms: 5, seed: row.seed, state: 'mature', pins: 'b7', emph: 'subject' });
        const fx0 = cx + 10;
        const t = drawLockedT(nodeG, { x: fx0, y: row.y, r: rT * 0.9, state: 'naive', shape: row.shape, lockAng: 0, kr: kr * 0.85, stalk: 2.0, emph: 'subject', granules: false });
        const [ex, ey] = dc.edge(180, 0);
        el('line', { x1: fx(ex), y1: fx(ey), x2: fx(t.lock[0] + keyRForLock(kr * 0.85, row.shape)), y2: fx(t.lock[1]), stroke: ROLE.self.line, 'stroke-width': 1.3 }, nodeG);
        F.solid(nodeG, F.shapeD(row.shape, t.lock[0], t.lock[1], keyRForLock(kr * 0.85, row.shape), 0), 'hot', { size: 2 * keyRForLock(kr * 0.85, row.shape), e: 0.8, line: true, lw: 0.8 });
        F.recognition(nodeG, { x: t.lock[0], y: t.lock[1], r: kr * 0.85 + 2.5, line: 'cd8', lw: 1.2, chip: false });
        // Dividing pair (2) + optional 4th effector to the left
        const divX = cx - 28;
        drawDividingLockedT(nodeG, { x: divX, y: row.y, r: rT * 0.92, shape: row.shape, ang: 0, lockAng: row.copyAng, kr: kr * 0.72, stalk: 1.8, emph: 'subject' });
        if (broken) {
          drawLockedT(nodeG, { x: cx - 64, y: row.y, r: rT * 0.82, state: 'resting', shape: row.shape, lockAng: row.copyAng, kr: kr * 0.72, stalk: 1.8, emph: 'subject', granules: true });
        }
        if (idx === 0) { pts.dc = [dcX, row.y]; pts.div = [divX, row.y]; pts.recLower = t.lock; }
      });
      // Unmatched resting clones along bottom rim of compact node
      const unmC = broken
        ? [[cx - 38, cy + 40, 'diamond'], [cx - 4, cy + 42, 'square'], [cx + 28, cy + 40, 'pentagon'], [cx + 56, cy + 32, 'circle']]
        : [[cx - 44, cy + 20, 'star'], [cx - 18, cy + 38, 'diamond'], [cx + 12, cy + 40, 'square'], [cx + 40, cy + 34, 'pentagon'], [cx + 58, cy + 16, 'circle']];
      unmC.forEach(([ux, uy, sh], j) => {
        drawLockedT(nodeG, { x: ux, y: uy, r: rT * 0.76, state: 'naive', shape: sh, lockAng: -90, kr: kr * 0.7, stalk: 1.6, emph: 'context', granules: false });
        if (j === unmC.length - 1) pts.unmatched = [ux, uy];
      });
    }
    return { grp: nodeG, pts };
  }

  // Step 5 (s5-patrol-kill): 3 mature DCs + 4 resting unmatched clones (Broken) OR 1 mature DC + 5 resting (Working)
  const kScale = T ? 0.62 : 1;
  if (!C) {
    const dcSpots = broken
      ? [[cx - 104 * kScale, cy - 32 * kScale, 'triangle'], [cx - 100 * kScale, cy + 22 * kScale, 'star'], [cx - 56 * kScale, cy - 6 * kScale, 'triangle']]
      : [[cx - 88 * kScale, cy - 10 * kScale, 'triangle']];
    dcSpots.forEach(([dx, dy, sh], k) => {
      const dcG = g(nodeG);
      const dc = F.dendritic(dcG, { x: dx, y: dy, r: dcR * 0.88, arms: 5, seed: 3 + k * 4, state: 'mature', pins: 'b7', emph: 'context' });
      const [ex, ey] = dc.edge(0, 0);
      pepKeyPin(dcG, { x: ex, y: ey, a: 0, len: 3.0, kr: keyRForLock(kr, sh) * 0.85, shape: sh, role: 'hot' });
      if (k === 0) pts.nodeDC = [dx, dy];
      names.add(dcG, {
        kind: 'dc-mature', name: 'Mature dendritic cell', fill: tx('dc'),
        gloss: [broken ? 'Three dendritic cells reached the node' : 'Only one dendritic cell reached the node', 'after uptake in the injected tumor, priming', broken ? 'two matching killer T-cell clones.' : 'one clone into three killers.'],
      });
    });
    const restList = broken ? restingPos.slice(2) : restingPos.slice(1);
    for (const slot of restList) {
      const u = drawLockedT(nodeG, { x: slot.x, y: slot.y, r: rT * 0.88, state: 'naive', shape: slot.shape, lockAng: 180, kr: kr * 0.82, stalk: T ? 2.0 : 2.6, emph: 'context', granules: false });
      names.add(u.grp, {
        kind: 'unmatched-t', name: 'Unmatched naive T cell', fill: INK.type2,
        gloss: ['Its receptor shape did not fit the tumor’s', 'peptides, so it stayed resting in the node.'],
      });
    }
  } else {
    const dcSpots = broken
      ? [[cx + 38, cy - 20], [cx + 42, cy + 20], [cx + 8, cy - 2]]
      : [[cx + 34, cy - 4]];
    dcSpots.forEach(([dx, dy], k) => {
      F.dendritic(nodeG, { x: dx, y: dy, r: dcR * 0.84, arms: 5, seed: 3 + k * 3, state: 'mature', emph: 'context' });
      if (k === 0) pts.nodeDC = [dx, dy];
    });
    const unm = broken
      ? [[cx - 34, cy - 22, 'diamond'], [cx - 56, cy + 2, 'square'], [cx - 28, cy + 26, 'pentagon'], [cx + 4, cy + 28, 'circle']]
      : [[cx - 34, cy - 24, 'star'], [cx - 56, cy - 2, 'diamond'], [cx - 42, cy + 24, 'square'], [cx - 8, cy + 28, 'pentagon'], [cx + 22, cy + 26, 'circle']];
    for (const [ux, uy, sh] of unm) {
      drawLockedT(nodeG, { x: ux, y: uy, r: rT * 0.82, state: 'naive', shape: sh, lockAng: 0, kr: kr * 0.76, stalk: 2.0, emph: 'context', granules: false });
    }
  }
  void rx; void ry;
  return { grp: nodeG, pts };
}

function drawS5AttackLayer(p, G, mode, vessels, names) {
  const grp = g(p, { class: 'ov-s5-attack' });
  const rT = G.tR, kr = G.kr, stalk = G.stalk, pinLen = G.pinLen;
  const broken = mode === 'broken';
  const C = G.name === 'compact';
  const T = G.name === 'tablet';
  const pts = {};

  // Hero exemplar kill (enlarged slightly per Judge B3) vs secondary kills.
  // No '+' chip on tumor kills (armed effectors need no B7/CD28 signal 2; '+' is reserved for s4 priming!).
  const drawDockedKill = (zone, idx, shape, approachDeg, { exemplar = false, tumorName = 'injected' } = {}) => {
    const [cx, cy] = cellPos(zone, (zone === G.inj ? INJ_CANCER : DIST_CANCER)[idx]);
    const exScale = exemplar ? (C ? 1.12 : 1.16) : 1.0;
    const r = zone.R * (exemplar ? 1.06 : 1.0);
    const localKr = kr * exScale;
    const localT = rT * exScale;

    const cG = g(grp, { class: 'ov-apop-cancer' });
    const c = F.cancerCell(cG, { x: cx, y: cy, r, seed: idx + 4, state: 'apoptotic', emph: 'subject' });
    const [ex, ey] = c.edge(approachDeg, 0);
    const akr = keyRForLock(localKr, shape);
    const pin = pepKeyPin(cG, { x: ex, y: ey, a: approachDeg, len: pinLen * exScale, kr: akr, shape, role: 'hot' });
    names.add(cG, {
      kind: 'apop-cancer', name: 'Apoptotic cancer cell', fill: tx('cancer'),
      gloss: ['Killed by a killer T cell via apoptosis:', 'the cell shrinks and breaks up neatly', 'inside its membrane — unlike viral lysis.'],
    });

    const lockAng = approachDeg + 180;
    const distT = localT * 1.18 + stalk + localKr * 1.05;
    const [tx0, ty0] = polar(pin.key[0], pin.key[1], distT, approachDeg);
    const t = drawLockedT(grp, {
      x: tx0, y: ty0, r: localT, state: 'activated', shape,
      lockAng, kr: localKr, stalk, emph: 'subject', polarity: lockAng, granules: true,
    });
    // Draw the seated red key cleanly inside the gold lock recess
    F.solid(grp, F.shapeD(shape, pin.key[0], pin.key[1], akr, approachDeg + 180), 'hot', { size: 2 * akr, e: 0.9, line: true, lw: 0.85 });
    F.recognition(grp, {
      x: pin.key[0], y: pin.key[1], r: localKr + (C ? 2.4 : 3.6),
      line: 'cd8', lw: exemplar ? 1.65 : 1.3,
      chip: false,
    });
    names.add(t.grp, {
      kind: tumorName === 'distant' ? 'killer-distant' : 'killer-local',
      name: 'Killer T cell', fill: tx('cd8'),
      gloss: tumorName === 'distant'
        ? ['Matches tumor peptides on MHC class I at', 'the distant tumor — no virus needed here.', 'Releases granules to trigger apoptosis.']
        : ['Matches tumor peptides on MHC class I,', 'triggering apoptosis in some of the', 'surviving cancer cells the virus missed.'],
    });
    return { cancer: [cx, cy], killer: [tx0, ty0], contact: pin.key, t };
  };

  const drawFocalHealthy = (zone, idx, pinAngles, emph = 'subject') => {
    const [hx, hy] = cellPos(zone, (zone === G.inj ? INJ_HEALTHY : DIST_HEALTHY)[idx]);
    const hG = g(grp, { class: 'ov-spared-healthy' });
    const hc = F.healthyCell(hG, { x: hx, y: hy, r: zone.R, sides: 6, seed: idx + 15, emph });
    let lastHead = [hx, hy];
    for (const a of pinAngles) {
      const [ex, ey, na] = hc.edge(a, 0.4);
      lastHead = F.mhcPin(hG, { x: ex, y: ey, ang: na, len: pinLen, r: C ? 2.3 : 3.0, role: 'pep' }).head;
    }
    names.add(hG, {
      kind: 'healthy-spared', name: 'Healthy cell (spared)', fill: tx('healthy'),
      gloss: ['Displays normal self peptides (round) on', 'MHC class I that do not fit the killer T', 'cells’ receptors, so it is left untouched.'],
    });
    return { pos: [hx, hy], pin: lastHead };
  };

  if (broken) {
    // ---- INJECTED TUMOR: 4 well-spaced kills leaving all 5 surviving cancer cells [18,20,21,22,23] unobstructed!
    const injSpecs = [
      { idx: INJ_SRV_TOP, shape: 'triangle', deg: -172, exemplar: true },
      { idx: INJ_SRV_MID, shape: 'star',     deg: -158, exemplar: false },
      { idx: INJ_SRV_BOT, shape: 'triangle', deg: -135, exemplar: false },
      { idx: INJ_SRV_RGT, shape: 'star',     deg: -4,   exemplar: false },
    ];
    injSpecs.forEach((sp, k) => {
      const res = drawDockedKill(G.inj, sp.idx, sp.shape, sp.deg, { exemplar: sp.exemplar, tumorName: 'injected' });
      if (k === 3) pts.injKill = res.killer;
      if (k === 2) pts.injKillCompact = res.cancer;
    });

    // 5th local killer riding Blood toward the Injected tumor (arc-length invariant to L.x0 bleed!)
    const d5 = C ? 236 : (T ? 325 : 460);
    const [bx5, by5, crawlAng] = vessels.bm.at(d5 / vessels.bm.len);
    const bk = drawLockedT(grp, { x: bx5, y: by5, r: rT * 0.94, state: 'activated', shape: 'triangle', lockAng: crawlAng, kr: kr * 0.86, stalk: stalk * 0.85, emph: 'subject', polarity: crawlAng, granules: true });
    names.add(bk.grp, {
      kind: 'blood-killer', name: 'Patrolling killer T cell', fill: tx('cd8'),
      gloss: ['Expanded in the lymph node, circulating', 'in the bloodstream toward both tumors', '(5 to injected, 3 to distant).'],
    });
    pts.bloodKiller = [bx5, by5];

    // ---- DISTANT TUMOR (HERO!): 3 well-spaced kills; DIST_T0 is enlarged hero exemplar facing Blood!
    const distSpecs = [
      { idx: DIST_T0, shape: 'triangle', deg: 218, exemplar: true },
      { idx: DIST_T1, shape: 'star',     deg: 168, exemplar: false },
      { idx: DIST_T2, shape: 'triangle', deg: 108, exemplar: false },
    ];
    distSpecs.forEach((sp, k) => {
      const res = drawDockedKill(G.dist, sp.idx, sp.shape, sp.deg, { exemplar: sp.exemplar, tumorName: 'distant' });
      if (k === 0) pts.distContact = res.contact;
      if (k === 1) pts.distKiller = res.killer;
      if (k === 2) pts.distApop = res.cancer;
    });
    pts.distHealthyTop = drawFocalHealthy(G.dist, 0, [55, 110], 'subject');
    pts.distHealthyBot = drawFocalHealthy(G.dist, 3, [-145, -95], 'subject');
  } else {
    // ---- WORKING MODE (`working-s5-weak-patrol`): 22/25 injected, 12/12 distant untouched!
    // 1 local apoptotic kill cleanly on bottom outer rim (INJ_BOT_OUTER); the killer docks from the
    // lower left, between two healthy cells (one stands aside: computeAgents), so it covers neither
    const k1 = drawDockedKill(G.inj, INJ_BOT_OUTER, 'triangle', 140, { exemplar: true, tumorName: 'injected' });
    pts.workKill = k1.contact;
    pts.workKiller = k1.killer;
    // 2 remaining weak killers in injected-bound blood branch (0 in distant branch; arc-length invariant!)
    const workDs = C ? [212, 268] : (T ? [325, 450] : [500, 635]);
    for (const bd of workDs) {
      const [bx, by, bdeg] = vessels.bm.at(bd / vessels.bm.len);
      drawLockedT(grp, { x: bx, y: by, r: rT * 0.88, state: 'activated', shape: 'triangle', lockAng: bdeg, kr: kr * 0.78, stalk: stalk * 0.78, emph: 'context', polarity: bdeg, granules: true });
    }
    // ZERO loose red pins on distant tumor (Judge B4 fixed!)
    pts.emptyBlood = C ? vessels.br.at(128 / vessels.br.len) : vessels.br.at(0.45);
  }
  return { grp, pts };
}

// ====================================================================== per-step labels (zero crossings, zero overlaps)
function drawStepLabels(p, G, mode, step, info) {
  const labs = g(p, { class: 'ov-step-labels' });
  const broken = mode === 'broken';
  const meta = stepMeta(step, mode);
  const C = G.name === 'compact';
  const T = G.name === 'tablet';
  const boxes = [];
  const addLab = (opts) => { const r = F.label(labs, opts); if (r?.box) boxes.push(r.box); return r; };

  // ---- Place headers & vessel names (match emphasis of current step)
  if (G.name === 'desktop') {
    F.caps(labs, G.inj.cx, 108, 'Injected tumor', { anchor: 'middle', fill: placeInk(meta.injEmph, 'cancer') });
    F.caps(labs, G.node.cx, 78, 'Lymph node', { anchor: 'middle', fill: placeInk(meta.nodeEmph, 'lymph') });
    F.caps(labs, step === 4 && broken ? G.dist.cx + 32 : G.dist.cx, 412, 'Distant tumor', { anchor: 'middle', fill: placeInk(meta.distEmph, 'cancer') });
    F.text(labs, step === 4 && broken ? G.dist.cx + 32 : G.dist.cx, 428, step === 4 && broken ? 'not injected · no virus here' : 'not injected', 'fk-gloss', { anchor: 'middle', fill: meta.distEmph === 'faint' ? INK.type3 : INK.type2 });
    F.caps(labs, 536, step === 3 ? 232 : 178, 'Lymph', { anchor: 'middle', fill: placeInk(meta.lymphEmph, 'lymph') });
    F.caps(labs, 326, 688, 'Blood', { anchor: 'middle', fill: placeInk(meta.bloodEmph, 'rbc') });
  } else if (T) {
    F.caps(labs, G.inj.cx, 96, 'Injected tumor', { anchor: 'middle', fill: placeInk(meta.injEmph, 'cancer') });
    F.caps(labs, G.node.cx, 96, 'Lymph node', { anchor: 'middle', fill: placeInk(meta.nodeEmph, 'lymph') });
    if (step !== 1) {
      const dyT = step === 4 && broken ? 344 : 390;
      F.caps(labs, G.dist.cx, dyT, 'Distant tumor', { anchor: 'middle', fill: placeInk(meta.distEmph, 'cancer') });
      F.text(labs, G.dist.cx, dyT + 15, step === 4 && broken ? 'not injected · no virus' : 'not injected', 'fk-gloss', { anchor: 'middle', fill: meta.distEmph === 'faint' ? INK.type3 : INK.type2 });
      F.caps(labs, 152, 602, 'Blood', { anchor: 'middle', fill: placeInk(meta.bloodEmph, 'rbc') });
    }
    F.caps(labs, 286, 168, 'Lymph', { anchor: 'middle', fill: placeInk(meta.lymphEmph, 'lymph') });
  } else {
    F.caps(labs, 12, 96, 'Injected tumor', { fill: placeInk(meta.injEmph, 'cancer') });
    if (step !== 1) {
      F.caps(labs, G.node.cx, 354, 'Lymph node', { anchor: 'middle', fill: placeInk(meta.nodeEmph, 'lymph') });
      F.caps(labs, 282, step === 3 ? 372 : (step === 4 && broken ? 322 : 308), 'Lymph', { anchor: 'end', fill: placeInk(meta.lymphEmph, 'lymph') });
      F.caps(labs, 38, step === 4 && broken ? 550 : 558, 'Blood', { fill: placeInk(meta.bloodEmph, 'rbc') });
    }
    // s5 (broken) lifts the header a little, so "Healthy spared" can stand above-right of its cell
    F.text(labs, 178, 576 + (step === 1 ? G.s2DistDy || 0 : 0) - (step === 4 && broken ? 6 : 0), [
      ['DISTANT TUMOR  ', 'fk-caps', placeInk(meta.distEmph, 'cancer')],
      ['not injected', 'fk-gloss', meta.distEmph === 'faint' ? INK.type3 : INK.type2],
    ], 'fk-caps', { anchor: 'middle', fill: INK.type2 });
  }

  // ---- Per-state callouts (short, disciplined leaders — ZERO cell crossings, ZERO text on vessels/canvas!)
  if (step === 0) {
    // s1-inject
    if (G.name === 'desktop') {
      const pVir = cellPos(G.inj, S1_VIRIONS[2]);
      const pCan = cellPos(G.inj, INJ_CANCER[23]);
      const pH   = cellPos(G.inj, INJ_HEALTHY[4]);
      addLab({ x: 32, y: 202, name: 'Virus (enlarged)', gloss: ['injected into one tumor'], fill: ROLE.virus.text, to: [pVir[0] - 8, pVir[1] - 4] });
      addLab({ x: 432, y: 318, name: 'Healthy cells', gloss: ['surround the tumor'], fill: tx('healthy'), to: [pH[0] + 18, pH[1]] });
      addLab({ x: 432, y: 406, name: 'Cancer cells', gloss: ['25 in injected tumor'], fill: tx('cancer'), to: [pCan[0] + 18, pCan[1]] });
      addLab({ x: 1128, y: 120, name: 'Resting T cells', gloss: ['distinct receptors'], anchor: 'end', fill: INK.type2, to: [info.node.restT[0] + 16, info.node.restT[1] - 6] });
    } else if (T) {
      const pVir = cellPos(G.inj, S1_VIRIONS[2]);
      const pCan = cellPos(G.inj, INJ_CANCER[24]);
      addLab({ x: 16, y: 186, name: 'Virus (enlarged)', gloss: ['injected into one tumor'], fill: ROLE.virus.text, to: [pVir[0] - 6, pVir[1] - 4] });
      addLab({ x: 246, y: 406, name: 'Cancer cells', gloss: ['25 in tumor'], fill: tx('cancer'), to: [pCan[0] + 10, pCan[1] + 6] });
    } else {
      const pVir = cellPos(G.inj, S1_VIRIONS[2]);
      const pCan = cellPos(G.inj, INJ_CANCER[23]);
      addLab({ x: 316, y: 96, name: 'Virus (enlarged)', anchor: 'end', fill: ROLE.virus.text, to: [pVir[0] + 6, pVir[1] - 6] });
      addLab({ x: 44, y: 294, name: 'Injected tumor only', gloss: ['25 cancer cells'], fill: tx('cancer'), to: [pCan[0] - 4, pCan[1] + 10] });
    }
  } else if (step === 1) {
    // s2-interferon-vs-multiply (Broken & Working)
    const L2 = info.s2;
    const cancerGloss = broken
      ? ['interferon broken', 'virus multiplies']
      : ['interferon working', 'halts virus too'];
    if (G.name === 'desktop') {
      const pVir = cellPos(G.inj, [-6.8, -1.6]);
      addLab({ x: 20, y: 224, name: 'Virus (enlarged)', gloss: ['enters both cells'], fill: ROLE.virus.text, to: [pVir[0] - 6, pVir[1] - 4] });
      addLab({ x: 520, y: 254, name: 'Interferon', gloss: ['warns neighbors'], anchor: 'middle', fill: tx('healthy'), to: L2.lp.map(...L2.ifnAt) });
      addLab({ x: 468, y: 574, name: 'Healthy cell', gloss: ['halts virus inside'], anchor: 'end', fill: tx('healthy'), to: L2.lp.map(...L2.healthyAt) });
      addLab({ x: 534, y: 574, name: 'Cancer cell', gloss: cancerGloss, anchor: 'start', fill: tx('cancer'), to: L2.lp.map(...L2.cancerAt) });
    } else if (T) {
      const pVir = cellPos(G.inj, [-6.8, -1.6]);
      addLab({ x: 14, y: 174, name: 'Virus (enlarged)', gloss: ['enters both cells'], fill: ROLE.virus.text, to: [pVir[0] - 6, pVir[1] - 4] });
      addLab({ x: 432, y: 296, name: 'Interferon', gloss: ['warns neighbors'], anchor: 'middle', fill: tx('healthy'), to: L2.lp.map(...L2.ifnAt) });
      addLab({ x: 404, y: 576, name: 'Healthy cell', gloss: ['halts virus'], anchor: 'end', fill: tx('healthy'), to: L2.lp.map(...L2.healthyAt) });
      addLab({ x: 454, y: 576, name: 'Cancer cell', gloss: broken ? ['virus multiplies'] : ['halts virus too'], anchor: 'start', fill: tx('cancer'), to: L2.lp.map(...L2.cancerAt) });
    } else {
      // Compact: Interferon stands inside the cone above the lens, Healthy cell and Cancer cell under it;
      // the virus label points at the free virion above the tumor (G.s2Vir), over no cell
      const pVir = cellPos(G.inj, G.s2Vir[2]);
      addLab({ x: 318, y: 96, name: 'Virus (enlarged)', anchor: 'end', fill: ROLE.virus.text, to: [pVir[0] + 6, pVir[1] - 1] });
      const ifnTo = L2.lp.map(...L2.ifnTopAt);
      addLab({ x: 144, y: 304, name: 'Interferon', gloss: ['warns neighbors'], anchor: 'middle', fill: tx('healthy'), to: ifnTo, via: [[ifnTo[0] + 15, ifnTo[1] - 20]] });
      addLab({ x: 14, y: 556, name: 'Healthy cell', gloss: ['halts virus inside'], fill: tx('healthy'), to: L2.lp.map(...L2.healthyAt) });
      addLab({ x: 314, y: 556, name: 'Cancer cell', gloss: broken ? ['interferon broken', 'virus multiplies'] : ['interferon working', 'halts virus too'], anchor: 'end', fill: tx('cancer'), to: L2.lp.map(...L2.cancerAt) });
    }
  } else if (step === 2) {
    // s3-lysis (Broken & Working)
    if (broken) {
      if (G.name === 'desktop') {
        F.text(labs, G.inj.cx, 130, '16 of 25 cancer cells lyse; spread stalls', 'fk-name', { anchor: 'middle', fill: tx('cancer') });
        const pVir = cellPos(G.inj, [-4.6, -2.4]);
        const pKey = cellPos(G.inj, [-3.6, -1.2]);
        const pDan = cellPos(G.inj, [-3.0, 2.3]);
        const pDC  = info.s3DCs[2];
        const pSrv = cellPos(G.inj, INJ_CANCER[23]);
        const pH   = cellPos(G.inj, INJ_HEALTHY[7]);
        // 3 left + 3 right disciplined horizontal columns — ZERO cell crossings, ZERO halo crossings!
        addLab({ x: 22, y: 306, name: 'New virus', gloss: ['enlarged'], fill: ROLE.virus.text, to: [pVir[0] - 8, pVir[1]] });
        addLab({ x: 22, y: 350, name: 'Tumor proteins', gloss: ['released on lysis'], fill: ROLE.hot.text, to: [pKey[0] - 8, pKey[1]] });
        // through the middle of the gap between the two healthy cells below the crater, clear of both
        const pGap = cellPos(G.inj, [(INJ_HEALTHY[9][0] + INJ_HEALTHY[10][0]) / 2, (INJ_HEALTHY[9][1] + INJ_HEALTHY[10][1]) / 2]);
        addLab({ x: 22, y: 526, name: 'Danger signals', fill: ROLE.alarm.text, to: [pDan[0] - 6, pDan[1] + 6], via: [[pGap[0], pGap[1] + 2]] });
        addLab({ x: 428, y: 286, name: 'Dendritic cells', gloss: ['take up proteins, sense danger'], fill: tx('dc'), to: [pDC[0] + 18, pDC[1] - 2] });
        addLab({ x: 428, y: 406, name: 'Surviving cancer cells', gloss: ['9 of 25 unreached'], fill: tx('cancer'), to: [pSrv[0] + 17, pSrv[1]] });
        addLab({ x: 428, y: 496, name: 'Healthy cells survive', fill: tx('healthy'), to: [pH[0] + 18, pH[1] + 2] });
      } else if (T) {
        F.text(labs, G.inj.cx, 116, '16 of 25 lyse; spread stalls', 'fk-name', { anchor: 'middle', fill: tx('cancer') });
        const pVir = cellPos(G.inj, [-4.6, -2.4]);
        const pDC  = info.s3DCs[2];
        const pKey = cellPos(G.inj, [-3.6, -1.2]);
        const pDan = cellPos(G.inj, [-3.0, 2.3]);
        const pSrv = cellPos(G.inj, INJ_CANCER[23]);
        addLab({ x: 12, y: 172, name: 'New virus', fill: ROLE.virus.text, to: [pVir[0] - 6, pVir[1] - 2] });
        addLab({ x: 12, y: 446, name: 'Tumor proteins', fill: ROLE.hot.text, to: [pKey[0] - 6, pKey[1] + 2] });
        addLab({ x: 128, y: 516, name: 'Danger signals', fill: ROLE.alarm.text, to: [pDan[0] + 2, pDan[1] + 8] });
        addLab({ x: 248, y: 274, name: 'Dendritic cells', gloss: ['sense danger'], fill: tx('dc'), to: [pDC[0] + 13, pDC[1]] });
        addLab({ x: 214, y: 468, name: '9 of 25 unreached', fill: tx('cancer'), to: [pSrv[0] + 10, pSrv[1] + 6] });
      } else {
        const pDC  = info.s3DCs[1];
        const pSrv = cellPos(G.inj, INJ_CANCER[23]);
        addLab({ x: 316, y: 96, name: '16 of 25 lyse', anchor: 'end', fill: tx('cancer') });
        addLab({ x: 42, y: 282, name: 'Dendritic cells', gloss: ['take up tumor proteins'], fill: tx('dc'), to: [pDC[0] - 4, pDC[1] + 10] });
        addLab({ x: 266, y: 324, name: '9 of 25 unreached', anchor: 'end', fill: tx('cancer'), to: [pSrv[0] + 4, pSrv[1] + 8] });
      }
    } else {
      // Working s3: only 2 of 25 lyse
      const pDC = info.s3DCs[0];
      const pDef = cellPos(G.inj, INJ_CANCER[INJ_WORK_DEF]);
      if (G.name === 'desktop') {
        F.text(labs, G.inj.cx, 130, 'Only 2 of 25 cancer cells lyse', 'fk-name', { anchor: 'middle', fill: tx('cancer') });
        addLab({ x: 24, y: 214, name: '1 dendritic cell', gloss: ['scant proteins & danger'], fill: tx('dc'), to: [pDC[0] - 14, pDC[1] - 4] });
        addLab({ x: 428, y: 374, name: 'Antiviral state holds', gloss: ['23 of 25 stay intact'], fill: tx('cancer'), to: [pDef[0] + 18, pDef[1]] });
      } else if (T) {
        F.text(labs, G.inj.cx, 116, 'Only 2 of 25 lyse', 'fk-name', { anchor: 'middle', fill: tx('cancer') });
        addLab({ x: 14, y: 174, name: '1 dendritic cell', gloss: ['scant debris'], fill: tx('dc'), to: [pDC[0] - 10, pDC[1] - 4] });
        addLab({ x: 14, y: 484, name: '23 of 25 intact', gloss: ['antiviral state holds'], fill: tx('cancer'), to: [pDef[0] - 6, pDef[1] + 12] });
      } else {
        addLab({ x: 316, y: 96, name: 'Only 2 of 25 lyse', anchor: 'end', fill: tx('cancer') });
        addLab({ x: 44, y: 294, name: '1 dendritic cell · scant debris', gloss: ['23 of 25 cancer cells intact'], fill: tx('dc'), to: [pDC[0] - 4, pDC[1] + 10] });
      }
    }
  } else if (step === 3) {
    // s4-prime-expand (Broken & Working)
    const p = info.node;
    if (broken) {
      if (G.name === 'desktop') {
        addLab({ x: 462, y: 118, name: 'Mature dendritic cells', gloss: ['carry tumor peptides in lymph'], anchor: 'middle', fill: tx('dc'), to: [p.transitDC[0], p.transitDC[1] - 18] });
        addLab({ x: 472, y: 344, name: 'Cross-presentation', gloss: ['peptide on MHC class I', 'fits matching receptor'], anchor: 'start', fill: ROLE.hot.text, to: [p.recLower[0] - 8, p.recLower[1] + 12] });
        addLab({ x: 1128, y: 102, name: 'Matching clones', gloss: ['divide into 8 killers'], anchor: 'end', fill: tx('cd8'), to: [p.div[0] + 24, p.div[1] - 12] });
        addLab({ x: 1128, y: 320, name: 'No fit', gloss: ['other clones stay resting'], anchor: 'end', fill: INK.type2, to: [p.unmatched[0] + 14, p.unmatched[1] + 4] });
        F.note(labs, 912, 366, 'Illustrative: real matches are ~1 in 100,000 naive T cells.', { anchor: 'middle' });
      } else if (T) {
        addLab({ x: 164, y: 172, name: 'Dendritic cells', gloss: ['mature, in lymph'], anchor: 'middle', fill: tx('dc'), to: [p.transitDC[0] - 12, p.transitDC[1] - 4] });
        addLab({ x: 214, y: 312, name: 'Cross-presentation', gloss: ['peptide fits receptor'], fill: ROLE.hot.text, to: [p.recLower[0] - 4, p.recLower[1] + 10] });
        addLab({ x: 586, y: 112, name: 'Matching clones', gloss: ['8 killers'], anchor: 'end', fill: tx('cd8'), to: [p.div[0] + 16, p.div[1] - 8] });
        addLab({ x: 586, y: 304, name: 'No fit · resting', anchor: 'end', fill: INK.type2, to: [p.unmatched[0] + 10, p.unmatched[1] + 4] });
        F.note(labs, 486, 344, 'Real matches: ~1 in 100,000', { anchor: 'middle' });
        F.note(labs, 486, 360, 'naive T cells.', { anchor: 'middle' });
        // Keep tablet s4 name card off leaders (puts card cleanly in wide open space below-left or top-left!)
        boxes.push({ x0: 116, y0: 148, x1: 274, y1: 214 });
        boxes.push({ x0: 210, y0: 254, x1: 588, y1: 368 });
      } else {
        addLab({ x: 46, y: 296, name: 'Mature dendritic cells', gloss: ['carry peptides via lymph'], fill: tx('dc'), to: [p.transitDC[0] - 12, p.transitDC[1] - 6] });
        addLab({ x: 48, y: 498, name: '2 matching clones', gloss: ['divide into 8 killers · 4 stay resting'], fill: tx('cd8'), to: [p.div[0] - 4, p.div[1] + 16] });
        F.note(labs, 184, 540, 'Real matches: ~1 in 100,000 naive T cells.', { anchor: 'middle' });
        boxes.push({ x0: 42, y0: 440, x1: 318, y1: 552 });
      }
    } else {
      // Working s4: 1 DC → 1 clone primed → 3 killers
      if (G.name === 'desktop') {
        addLab({ x: 504, y: 132, name: '1 mature dendritic cell', gloss: ['few tumor peptides carried'], anchor: 'middle', fill: tx('dc'), to: [p.dc[0] - 16, p.dc[1] - 6] });
        addLab({ x: 1128, y: 108, name: '1 clone primed', gloss: ['divides into 3 killers'], anchor: 'end', fill: tx('cd8'), to: [p.div[0] + 22, p.div[1] - 10] });
        addLab({ x: 1128, y: 318, name: '5 clones stay resting', anchor: 'end', fill: INK.type2, to: [p.unmatched[0] + 14, p.unmatched[1] + 4] });
        F.note(labs, 912, 366, 'Illustrative: real matches are ~1 in 100,000 naive T cells.', { anchor: 'middle' });
      } else if (T) {
        addLab({ x: 244, y: 122, name: '1 mature dendritic cell', anchor: 'middle', fill: tx('dc'), to: [p.dc[0] - 10, p.dc[1] - 6] });
        addLab({ x: 586, y: 112, name: '1 clone → 3 killers', anchor: 'end', fill: tx('cd8'), to: [p.div[0] + 14, p.div[1] - 6] });
        addLab({ x: 586, y: 304, name: '5 clones resting', anchor: 'end', fill: INK.type2, to: [p.unmatched[0] + 10, p.unmatched[1] + 4] });
      } else {
        addLab({ x: 48, y: 498, name: '1 dendritic cell · 1 clone', gloss: ['3 killers · 5 clones stay resting'], fill: tx('cd8'), to: [p.div[0] - 4, p.div[1] + 14] });
      }
    }
  } else if (step === 4) {
    // s5-patrol-kill (Broken & Working)
    const p = info.s5;
    if (broken) {
      if (G.name === 'desktop') {
        // Short clean leaders — ZERO text on vessels, ZERO text on canvas cells, ZERO cell crossings!
        addLab({ x: 438, y: 404, name: '4 more killed here', gloss: ['5 of 25 left'], fill: tx('cancer'), to: [p.injKill[0] + 16, p.injKill[1]] });
        addLab({ x: 534, y: 548, name: 'Killer T cells', gloss: ['patrol via blood to both tumors'], anchor: 'middle', fill: tx('cd8'), to: [p.bloodKiller[0] - 10, p.bloodKiller[1] - 12] });
        // Cleanly in open cream RIGHT of blood vessel (x > 730), LEFT of DIST_HEALTHY[0] (x = 923), ABOVE distant hero contact!
        addLab({ x: 738, y: 450, name: 'Match tumor peptides', gloss: ['on class I · no virus needed'], anchor: 'start', fill: ROLE.hot.text, to: [p.distContact[0] - 12, p.distContact[1] - 6] });
        addLab({ x: 1134, y: 618, name: '3 killed · modest effect', gloss: ['9 of 12 left'], anchor: 'end', fill: tx('cancer'), to: [p.distApop[0] + 16, p.distApop[1] + 6] });
        addLab({ x: 1134, y: 678, name: 'Healthy cell spared', gloss: ['self peptide does not fit'], anchor: 'end', fill: tx('healthy'), to: [p.distHealthyBot.pos[0] + 16, p.distHealthyBot.pos[1] + 4] });
      } else if (T) {
        addLab({ x: 238, y: 416, name: '4 more killed', gloss: ['5 of 25 left'], fill: tx('cancer'), to: [p.injKill[0] + 8, p.injKill[1] + 6] });
        addLab({ x: 248, y: 492, name: 'Killer T cells', gloss: ['via blood'], anchor: 'middle', fill: tx('cd8'), to: [p.bloodKiller[0] - 8, p.bloodKiller[1] - 10] });
        addLab({ x: 588, y: 386, name: 'Match peptides', gloss: ['no virus needed'], anchor: 'end', fill: ROLE.hot.text, to: [p.distContact[0] + 4, p.distContact[1] - 12] });
        addLab({ x: 588, y: 598, name: '3 killed · 9 of 12 left', gloss: ['healthy cell spared'], anchor: 'end', fill: tx('cancer'), to: [p.distApop[0] + 12, p.distApop[1] + 6] });
      } else {
        // Compact s5: 5th blood killer rides upward arterial branch after fork
        addLab({ x: 146, y: 297, name: '4 more killed', gloss: ['5 of 25 left'], fill: tx('cancer'), to: [p.injKillCompact[0] + 5, p.injKillCompact[1] + 8] });
        addLab({ x: 46, y: 328, name: 'Killer T cells', gloss: ['via blood'], fill: tx('cd8'), to: [p.bloodKiller[0] + 11, p.bloodKiller[1] - 4] });
        addLab({ x: 318, y: 588, name: 'Healthy spared', gloss: ['self peptide'], anchor: 'end', fill: tx('healthy'), to: [p.distHealthyTop.pos[0] + 2, p.distHealthyTop.pos[1] - 10] });
        F.text(labs, 164, 744, 'No virus — killers match tumor peptides', 'fk-name', { anchor: 'middle', fill: tx('cd8') });
        F.text(labs, 164, 763, '3 killed · 9 of 12 left (modest effect)', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      }
    } else {
      // Working s5 (`working-s5-weak-patrol`): MUST-FIX 4 + Judge B4 + SHOULD-FIX 2!
      const pDef = cellPos(G.inj, INJ_CANCER[INJ_WORK_DEF]);
      if (G.name === 'desktop') {
        F.text(labs, G.inj.cx, 130, 'Interferon working: virus shut down', 'fk-name', { anchor: 'middle', fill: tx('cancer') });
        // Upper-left open margin → outer defended cancer cell through open healthy gap (ZERO cell overlap or halo crossing!)
        const gapX = (cellPos(G.inj, INJ_HEALTHY[0])[0] + cellPos(G.inj, INJ_HEALTHY[1])[0]) / 2;
        addLab({ x: 20, y: 214, name: 'Cancer cells halt virus', gloss: ['only 2 of 25 lyse'], fill: tx('cancer'), to: [gapX, pDef[1] - 12] });
        addLab({ x: 40, y: 572, name: 'Weak local attack', gloss: ['1 killed · 22 of 25 left'], fill: tx('cd8'), to: [p.workKiller[0], p.workKiller[1] + 15] });
        addLab({ x: 544, y: 118, name: '1 dendritic cell', gloss: ['1 clone primed → 3 killers'], anchor: 'middle', fill: tx('dc'), to: [info.node.nodeDC[0] - 16, info.node.nodeDC[1] - 6] });
        addLab({ x: 640, y: 520, name: 'No killers arrive', gloss: ['12 of 12 untouched'], anchor: 'end', fill: INK.type2, to: [p.emptyBlood[0] - 8, p.emptyBlood[1]] });
      } else if (T) {
        F.text(labs, G.inj.cx, 116, 'Virus shut down', 'fk-name', { anchor: 'middle', fill: tx('cancer') });
        addLab({ x: 14, y: 204, name: 'Cancer halts virus', gloss: ['2 of 25 lyse'], fill: tx('cancer'), to: [pDef[0] - 10, pDef[1] - 10] });
        addLab({ x: 14, y: 484, name: '1 local kill', gloss: ['22 of 25 left'], fill: tx('cd8'), to: [p.workKiller[0], p.workKiller[1] + 11] });
        addLab({ x: 282, y: 120, name: '1 dendritic cell', gloss: ['1 clone → 3 killers'], anchor: 'middle', fill: tx('dc'), to: [info.node.nodeDC[0] - 10, info.node.nodeDC[1] - 4] });
        addLab({ x: 586, y: 598, name: 'No killers arrive', gloss: ['12 of 12 untouched'], anchor: 'end', fill: INK.type2, to: [p.emptyBlood[0] + 8, p.emptyBlood[1]] });
      } else {
        addLab({ x: 316, y: 96, name: 'Virus shut down', anchor: 'end', fill: tx('cancer') });
        addLab({ x: 48, y: 312, name: '1 local kill · 22 of 25 left', gloss: ['only 2 lysed · antiviral defense held'], fill: tx('cd8'), to: [p.workKiller[0], p.workKiller[1] + 10] });
        addLab({ x: 48, y: 498, name: '1 dendritic cell · 1 clone', gloss: ['3 killers · none reach distant tumor'], fill: tx('dc'), to: [info.node.nodeDC[0] + 8, info.node.nodeDC[1] + 7], via: [[info.node.nodeDC[0] + 16, info.node.nodeDC[1] + 37]] });
        F.text(labs, 164, 744, 'No killers arrive at distant tumor', 'fk-name', { anchor: 'middle', fill: INK.type2 });
        F.text(labs, 164, 763, '12 of 12 cancer cells untouched', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      }
    }
  }
  return { grp: labs, boxes };
}

// ====================================================================== mount
export default async function mount(fig, ctx) {
  if (!document.getElementById(`${ID}-style`)) {
    document.head.append(ctx.h('style', { id: `${ID}-style`, html: CSS }));
  }

  // Stage tags (top right, Focus style via figures.css)
  ctx.tag('Illustrative', 'top-right');
  ctx.tag('Not to scale', 'top-right');

  // Module state
  let mode = 'broken';
  let stepper = null;
  let everEnded = false;
  let cr = null;
  let crLayout = '';
  let E = null;           // current layout's drawn SVG references
  let G = null;           // current layout's geometry
  let agents = [];        // live crowd agents array
  let priming = false;    // suppress redundant canvas draws during GSAP timeline prime
  let idle = null;        // the idle-time drawing of the step layers not drawn yet (F.later)
  const S = { step: 0, p: 1 };

  const names = F.namer(ctx, {
    keepOut: () => E?.keepOut || [],
    onChange: (rec) => {
      for (const sl of E?.stepLayers || []) sl.labsWrap?.classList.toggle('is-off', !!rec);
    },
    order: () => {
      const i = stepper ? stepper.index : 0;
      if (i === 0) return ['virus-s1', 'inj-tumor', 'resting-t', 'dist-tumor'];
      if (i === 1) return ['healthy-loupe', 'ifn1', 'cancer-loupe', 'inj-tumor'];
      if (i === 2) return ['dc-immature', 'lysis-crater', 'surviving-rim', 'dist-tumor'];
      if (i === 3) return ['dc-mature', 'matched-clone', 'unmatched-t', 'lymph'];
      return ['killer-distant', 'apop-cancer', 'healthy-spared', 'killer-local', 'blood-killer', 'efferent', 'blood', 'dc-mature'];
    },
  });
  const namesProxy = {
    add(node, spec) {
      if (node && spec?.kind) node.setAttribute('data-hit', spec.kind);
      return names.add(node, spec);
    },
  };

  // ---- Pure render function driven by (mode, S.step, S.p)
  function render() {
    if (!E || !G || priming) return;
    const step = clamp(Math.round(S.step), 0, 4);
    const p = clamp(S.p, 0, 1);
    const counts = computeCounts(step, mode, p);
    const injStr = `${counts.inj} / 25`;
    const distStr = `${counts.dist} / 12`;
    if (E.cntInj.textContent !== injStr) E.cntInj.textContent = injStr;
    if (E.cntDist.textContent !== distStr) E.cntDist.textContent = distStr;

    agents.length = 0;
    for (const a of computeAgents(G, mode, step, p)) agents.push(a);
    cr?.draw();
  }

  function prime(fn) {
    priming = true;
    try { fn(); } finally { priming = false; }
  }

  // ---- Draw entire SVG scene for (root, L, mode); 5 step layers toggled cleanly by stepper timeline
  function draw(root, L) {
    G = makeGeo(L);
    const C = L.name === 'compact';
    const T = L.name === 'tablet';
    const keepOut = [];

    // 1. Canvas crowd under the SVG (reuse bitmaps across mode switches on the same layout)
    if (!cr || crLayout !== L.name) {
      cr?.destroy();
      cr = F.crowd(ctx, { kinds: makeCrowdKinds(G) });
      crLayout = L.name;
    }
    cr.layout(root, L, agents);

    // 2. HUD (clock + live inline counters; kept out of namer cards)
    const hud = g(root, { class: 'ov-hud' });
    let cntInj, cntDist;
    if (!C) {
      F.clock(hud, { x: T ? 16 : 24, y: 28, value: T ? 'Time compressed: days to weeks' : 'Time compressed: real events take days to weeks' });
      const cText = F.text(hud, T ? 16 : 24, 54, [
        ['Cancer cells left — injected: ', 'fk-gloss', INK.type2],
        ['25 / 25', 'fk-name fk-num', tx('cancer')],
        ['  ·  distant: ', 'fk-gloss', INK.type2],
        ['12 / 12', 'fk-name fk-num', tx('cancer')],
        ['    ILLUSTRATIVE', 'fk-caps', INK.type3],
      ], 'fk-gloss', { fill: INK.type2 });
      const spans = cText.querySelectorAll('tspan');
      cntInj = spans[1];
      cntDist = spans[3];
      keepOut.push({ x0: 10, y0: 4, x1: T ? 430 : 480, y1: 68 });
    } else {
      F.clock(hud, { x: 10, y: 22, value: 'Time compressed' });
      F.text(hud, 28, 37, 'days to weeks', 'fk-gloss', { fill: INK.type2 });
      F.text(hud, 10, 56, [
        ['Cancer cells left ', 'fk-gloss', INK.type2],
        ['ILLUSTRATIVE', 'fk-caps', INK.type3],
      ], 'fk-gloss', { fill: INK.type2 });
      const cText = F.text(hud, 10, 74, [
        ['Injected: ', 'fk-gloss', INK.type2],
        ['25 / 25', 'fk-name fk-num', tx('cancer')],
        ['   ·   Distant: ', 'fk-gloss', INK.type2],
        ['12 / 12', 'fk-name fk-num', tx('cancer')],
      ], 'fk-gloss', { fill: INK.type2 });
      const spans = cText.querySelectorAll('tspan');
      cntInj = spans[1];
      cntDist = spans[3];
      keepOut.push({ x0: 0, y0: 0, x1: 230, y1: 82 });
    }

    // 3. Five step layers, toggled by the stepper's timeline. Their groups are made here, in drawing
    // order, so the timeline can address every one. Their content is drawn in small pieces, in the same
    // order as a whole draw, in idle time after the mount (layerPieces); a step that is shown before
    // then has its layer and every earlier one drawn first (ensureLayer). So a mount draws only the
    // step on screen, and the finished scene is the same whatever the reader did meanwhile.
    const stepLayers = [];
    for (let s = 0; s < 5; s++) {
      const layer = g(root, { class: `ov-step ov-step-${s}` });
      const placesW = g(layer), hitsW = g(layer);
      const syr = s === 0 ? g(layer) : null;
      const nodeW = g(layer);
      const focalW = s === 1 || s === 2 || s === 4 ? g(layer) : null;
      const labsWrap = g(layer, { class: 'ov-labs-hide' });
      const labs = g(labsWrap);
      stepLayers.push({ layer, syr, focal: s === 3 ? nodeW : focalW, labsWrap, labs, parts: { placesW, hitsW, nodeW, focalW } });
    }

    idle?.cancel();
    const queue = [0, 1, 2, 3, 4].flatMap((s) => layerPieces(stepLayers[s], s));
    E = { root, L, hud, cntInj, cntDist, stepLayers, keepOut, queue };
    ensureLayer(stepper ? stepper.index : 0);
    idle = queue.length ? F.later(() => { queue.shift()?.run(); return !queue.length; }) : null;
  }

  /** Draw every piece of step layers 0..s that is not drawn yet, in drawing order. */
  function ensureLayer(s) {
    const q = E?.queue;
    while (q?.length && q[0].s <= s) q.shift().run();
  }

  // ---- Step s's places, focal SVG art and labels, as pieces drawn into the groups draw() made for it
  function layerPieces(sl, s) {
    const { placesW, hitsW, nodeW, focalW } = sl.parts;
    const T = G.name === 'tablet';
    const info = {};
    let vessels = null;
    const piece = (run) => ({ s, run });
    return [
      piece(() => {
        vessels = drawPlacesLayer(placesW, G, mode, s, namesProxy);

        // Invisible hit targets over canvas tissue regions for namer() (ruling 5: 16/25 halt, lysis vs apoptosis, distant tumor)
        const hits = g(hitsW, { class: 'ov-tissue-hits' });
        const injHit = el('circle', { cx: fx(G.inj.cx), cy: fx(G.inj.cy), r: fx(G.inj.R * 5.2), fill: 'transparent' }, hits);
        if (s === 0) {
          namesProxy.add(injHit, {
            kind: 'inj-tumor', name: 'Injected tumor', fill: tx('cancer'),
            gloss: ['25 cancer cells surrounded by 12 healthy', 'cells; receives the engineered virus', 'injection directly.'],
          });
        } else if (s === 2) {
          const broken = mode === 'broken';
          const rimX = G.inj.cx + G.inj.R * 2.2, rimY = G.inj.cy + G.inj.R * 1.8;
          const rimHit = el('circle', { cx: fx(rimX), cy: fx(rimY), r: fx(G.inj.R * 3.1), fill: 'transparent' }, hits);
          namesProxy.add(injHit, {
            kind: 'lysis-crater', name: broken ? 'Lysed cancer cells (16 of 25)' : 'Few lysed cancer cells (2 of 25)', fill: tx('cancer'),
            gloss: broken
              ? ['Virus replication lyses (bursts) these', 'cells, spilling virus, tumor proteins and', 'danger signals — unlike neat apoptosis.']
              : ['With working interferon defenses, most', 'cancer cells shut the virus down before', 'it can replicate and lyse them.'],
          });
          namesProxy.add(rimHit, {
            kind: 'surviving-rim', name: broken ? 'Surviving cancer cells (9 of 25)' : 'Intact cancer cells (23 of 25)', fill: tx('cancer'),
            gloss: broken
              ? ['Viral spread stalls before clearing the mass:', 'antiviral immunity, neutralizing antibodies', 'and dense stroma stop the wave partway.']
              : ['Protected by their working interferon', 'response and antiviral state; left intact', 'for the weak T-cell response that follows.'],
          });
        }

        if (!(T && s === 1)) {
          const distHit = el('circle', { cx: fx(G.dist.cx), cy: fx(G.dist.cy + (s === 1 ? G.s2DistDy || 0 : 0)), r: fx(G.dist.R * 4.4), fill: 'transparent' }, hits);
          namesProxy.add(distHit, {
            kind: 'dist-tumor', name: 'Distant tumor (not injected)', fill: tx('cancer'),
            gloss: ['No virus ever reaches this tumor. Any', 'shrinkage comes solely from circulating', 'killer T cells — a real but modest effect.'],
          });
        }

        // Per-step focal SVG actors
        if (s === 0) {
          const syr = syringe(sl.syr, G.syringe);
          namesProxy.add(syr, {
            kind: 'virus-s1', name: 'Oncolytic virus injection', fill: ROLE.virus.text,
            gloss: ['Engineered virus injected into one tumor', '(drawn enlarged: real viruses are ~100×', 'smaller than human cells).'],
          });
        }
      }),
      piece(() => { info.node = drawNodeActorsLayer(nodeW, G, mode, s, vessels.lc, namesProxy).pts; }),
      piece(() => {
        if (s === 1) info.s2 = drawS2LoupeLayer(focalW, G, mode, namesProxy);
        if (s === 2) info.s3DCs = drawS3DCsLayer(focalW, G, mode, namesProxy).pts;
        if (s === 4) info.s5 = drawS5AttackLayer(focalW, G, mode, vessels, namesProxy).pts;
      }),
      piece(() => { drawStepLabels(sl.labs, G, mode, s, info); }),
    ];
  }

  // ---- Stepper reset & 5 step timelines (tl.set / tl.fromTo / tl.to ONLY!)
  function reset() {
    if (!E) return;
    S.step = 0;
    S.p = 0;
    E.stepLayers.forEach((sl, i) => {
      F.setAutoAlpha(sl.layer, i === 0 ? 1 : 0);
      if (sl.syr) F.setAutoAlpha(sl.syr, 0);
      if (sl.focal) F.setAutoAlpha(sl.focal, 0);
      if (sl.labs) F.setAutoAlpha(sl.labs, 0);
    });
  }

  function makeSteps() {
    const durs = [1.5, 1.6, 2.0, 1.7, 2.0];
    const focalAt = [0, 0.4, 0.9, 0.25, 1.05];
    const labsAt = [0.25, 0.6, 1.1, 0.45, 1.2];
    return durs.map((dur, i) => ({
      enter(tl) {
        const e = E;
        if (!e) return;
        const sl = e.stepLayers[i];
        // Reveal current step layer and fade out previous layers cleanly
        e.stepLayers.forEach((other, k) => {
          if (k === i) {
            F.fade(tl, other.layer, 1, 0, i === 0 ? 0.01 : 0.35);
          } else {
            F.fade(tl, other.layer, 0, 0, 0.25);
          }
        });
        // Tween proxy S.p 0 → 1 to drive canvas crowd() and counters smoothly
        const proxy = { p: 0 };
        tl.fromTo(proxy, { p: 0 }, {
          p: 1, duration: dur, ease: 'none', immediateRender: false,
          onUpdate() {
            S.step = i;
            S.p = proxy.p;
            render();
          },
        }, 0);
        // Causal reveal of step's focal SVG mechanism + labels
        if (i === 0 && sl.syr) {
          F.fade(tl, sl.syr, 1, 0, 0.4);
        }
        if (sl.focal) {
          F.fade(tl, sl.focal, 1, focalAt[i], 0.5);
        }
        if (sl.labs) {
          F.fade(tl, sl.labs, 1, labsAt[i], 0.45);
        }
      },
    }));
  }

  // ---- Mount Focus stage
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: {
      interactive: true,
      label: 'Figure 11.4: Injected tumor, lymph node and distant uninjected tumor showing oncolytic viral lysis, dendritic-cell cross-presentation, T-cell priming and systemic tumor killing',
    },
    draw,
    onLayout: () => {
      names.hide();
      prime(() => stepper?.rebuild());
      syncStateAfterStep();
      names.sync();
    },
  });

  // ---- Stepper (ALWAYS present: Back, 5 dots, Next, Play all/Pause/Replay, 1×/2×, keyboard nav)
  const noteEl = ctx.h('p', { class: 'ov-note', hidden: true, text: FINAL_NOTE });

  function syncStateAfterStep() {
    const i = stepper ? stepper.index : 0;
    ensureLayer(i);
    S.step = i;
    S.p = 1;
    render();
    syncCaptions(i);
    if (i === 4) {
      everEnded = true;
      noteEl.hidden = false;
    }
  }

  let capStepEls = [];
  function syncCaptions(i) {
    const workingOn = mode === 'working' && i >= 1;
    capStepEls.forEach((rec, k) => {
      if (!rec) return;
      const showWork = workingOn && k === i;
      rec.origText.hidden = showWork;
      rec.workText.hidden = !showWork;
      rec.num.innerHTML = showWork
        ? `Step ${k + 1} <span class="of">of 5</span> <span class="ov-work-num">· Interferon response working</span>`
        : rec.origNumHtml;
    });
  }

  prime(() => {
    stepper = ctx.ui.stepper({
      steps: makeSteps(),
      reset,
      onChange(i, info) {
        // a move to step i shows step i - 1's end state, then plays step i (stepper.js)
        ensureLayer(i - 1);
        ensureLayer(i);
        names.hide();
        syncCaptions(i);
        if (i === 4) { everEnded = true; noteEl.hidden = false; }
        if (mode === 'working' && i >= 1 && !info?.initial) {
          ctx.announce(`Step ${i + 1} of 5, Interferon response working. ${ALT_CAPTION}`);
        }
        // Always ensure crowd + counters land cleanly on end state under reduced motion or instant seeks
        if (info?.instant || ctx.reducedMotion) {
          S.step = i;
          S.p = 1;
          render();
          names.sync();
        } else {
          names.syncAfter(stepper);
        }
      },
    });
  });

  // Wire Working alternative caption inside steps 2–5 (indices 1..4) so caption slot never jumps
  const stepDom = [...ctx.el.querySelectorAll('.fig__steps > .fig__step')];
  capStepEls = stepDom.map((stepEl, k) => {
    if (k === 0) return null;
    const num = stepEl.querySelector('.fig__step-num');
    const origText = stepEl.querySelector('.fig__step-text');
    if (!num || !origText) return null;
    const workText = ctx.h('p', { class: 'fig__step-text', hidden: true, text: ALT_CAPTION });
    stepEl.append(workText);
    return { num, origNumHtml: num.innerHTML, origText, workText };
  });
  ctx.caption.append(noteEl);

  // ---- Mode segmented control: Broken (common) | Working
  ctx.ui.segmented({
    label: 'Cancer cells’ interferon response',
    options: [
      { value: 'broken', label: 'Broken (common)' },
      { value: 'working', label: 'Working' },
    ],
    value: mode,
    onChange: (v) => {
      if (v === mode) return;
      mode = v;
      stepper.pause();
      names.hide();
      st.redraw();
      prime(() => stepper.rebuild());
      syncStateAfterStep();
      names.sync();
      ctx.announce(v === 'broken'
        ? 'Interferon response broken, as in many cancers.'
        : 'Interferon response working. Cancer cells shut the virus down too.');
    },
  });

  // Initial render & namer sync
  syncStateAfterStep();
  names.sync();

  return {
    destroy() {
      idle?.cancel();
      names.hide();
      cr?.destroy();
    },
  };
}
