// ch10-crs · Figure 10.3 "Blocking the fever, not the therapy" (Chapter 10, Cell Therapies).
//
// ONE idea: CRS fever is driven largely by the patient's own macrophages responding to CAR-T
// activity (mouse data; human data consistent), so blocking the IL-6 receptor (tocilizumab)
// breaks the fever without stopping CAR-T expansion or killing.
//
// Staging:
//   • One signal handed on from cell to cell, read left to right and then down, in three rooms of one panel:
//     bone marrow (a CAR T cell on a cancer cell, its IFN-γ and TNF, the patient's macrophage); blood, past a wall of
//     flat cells whose junctions stand open (IL-6 pours through them); a row of body cells, one IL-6 receptor on each,
//     its signal chip inside. The same arrangement at every width.
//   • Beside it (below it on tablet and phone) three aligned 0–14 d plots (shared/chart.js, plate: true):
//     CAR-T in blood (log fold), free IL-6 (relative, unitless, C¹-smooth peak), temperature (°C).
//   • The marrow, the blood and the body cells are the crowd's painted ground; the background cells, IFN-γ/TNF and IL-6
//     are its sprites; the subjects, receptors and antibodies are SVG over it.
//   • The marrow's cells stand in the same places whatever the treatment, so killing is seen to go on unchanged.
import * as F from '../focus/index.js';
import { rng, fixedStep } from './shared/agents.js';
import { C, MARK, scale, chartRoot, axis, line, pathD, band, threshold, marker } from './shared/chart.js';

const ID = 'ch10-crs';
const DAY_S = 2.6;
const T_END = 14;
const STILL_DAY = 9;
const TAU = Math.PI * 2;
const D2R = Math.PI / 180;
const N_REC = 5, MID = 2;

const {
  INK, ROLE, el, g, fx, polyD, tone, mix,
  clamp, setAutoAlpha,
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
[data-figure="${ID}"] .crs-under { opacity: 0 !important; }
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

// ====================================================================== parts of this figure, in the kit's hand
const IL6R = F.turned(F.receptorSet('healthy'), -16, -0.085), MACR = F.receptorSet('macrophage');
const TONES = Object.freeze({
  // IL-6 in its maker's coral, a step deeper than the macrophage itself: the one hue that crosses all three rooms
  il6: F.T(mix(F.ramp('m1').mid, tone('macrophage').line, 0.06), mix(F.ramp('m1').mid, tone('macrophage').line, 0.32), tone('macrophage').line),
  // the receptors a clear step deeper than the pale cells they stand on: they are what the drug is about. Their two chains
  // are told apart by tone as by height: IL-6R, which the drug holds, the darker; gp130, which it leaves alone, a cool stone
  il6r: IL6R,
  gp130: F.T(mix(IL6R.base, F.MOL.gc.base, 0.54), mix(IL6R.deep, F.MOL.gc.deep, 0.54), mix(IL6R.core, F.MOL.gc.core, 0.5), F.MOL.gc.paper),
  // the macrophage's own receptors in umber, so that they are not taken for the IL-6 it sends out
  mac: F.T(mix(MACR.base, IL6R.base, 0.62), mix(MACR.deep, IL6R.deep, 0.62), mix(MACR.core, IL6R.core, 0.5), MACR.paper),
});
const BLOOD_FILL = mix(tone('rbc', 'faint').wash, INK.paper, 0.28);
const RIM = mix(INK.frame, tone('ecm', 'context').line, 0.42);

/** IL-6, free or on its seat: the same traced four-helix bundle at the same size */
const il6 = (p, { x = 0, y = 0, s, rot = 0, emph = 'subject' }) => F.traced(p, 'cytokine', { x, y, s, rot, tones: () => TONES.il6, emph });

// The IL-6 receptor's two chains: IL-6R on the left, the shorter, and gp130 on the right, the taller. q: its side; f: its
// size against the kit's; `apart`: how far its foot stands from the middle (nm), empty and closed on IL-6
const CHAINS = [{ q: -1, f: 0.92, tone: 'il6r' }, { q: 1, f: 1.15, tone: 'gp130' }];
const apart = (bound) => (bound ? 3 : 3.7);
const IL6_SEAT = [-0.3, 6.3], FAB_SEAT = [-2.5, 6.2];   // where IL-6 sits, and the drug's arm on IL-6R's head: nm from the middle, nm up
/** a point of receptor i given in its own frame (nm from its middle, nm up), on the page */
const inFrame = (S, i, [u, v]) => { const f = S.feet[i], a = f.lean * D2R, x = u * S.s, y = -v * S.s; return [f.x + x * Math.cos(a) - y * Math.sin(a), f.y + x * Math.sin(a) + y * Math.cos(a)]; };

/** one clip for each side of a receptor's middle → [left, right] ids: a chain is the kit's receptor with the other half cut away */
const halfClips = (p) => CHAINS.map(({ q }) => { const id = F.uid(p, 'crs-half'); el('rect', { x: q < 0 ? -200 : 0, y: -200, width: 200, height: 400 }, el('clipPath', { id }, p)); return id; });

/** The IL-6 receptor of body cell i, its helices rooted in it. */
function il6Receptor(p, S, i, { bound = false, emph = 'subject' } = {}) {
  const f = S.feet[i], grp = g(p, { class: 'crs-il6r', transform: `translate(${fx(f.x)} ${fx(f.y)}) rotate(${fx(f.lean)})` });
  CHAINS.forEach(({ q, f: size, tone: t }, k) => {
    const half = g(grp, { transform: `translate(${fx(q * apart(bound) * S.s * (1 - size))} 0)`, 'clip-path': `url(#${S.halves[k]})` });
    F.cytokineReceptor(half, { x: 0, y: 0, s: S.s * size, dir: -1, th: S.rootNm / size, state: bound ? 'bound' : 'empty', jak: false, role: TONES[t], emph }).parts.cytokine?.remove();
  });
  if (bound) il6(grp, { x: IL6_SEAT[0] * S.s, y: -IL6_SEAT[1] * S.s, s: S.il6S, rot: 12 + f.lean * 2 });
  return grp;
}

/** An interferon-gamma receptor on the macrophage's rim. While the CAR T cells send its cytokine it holds one, and its own
 *  signal (radius chipR) stands under its tails, as under the receptors of the body cells. */
function macSensor(p, cell, deg, s, bound, emph, chipR) {
  const [x, y, na] = cell.edge(deg), root = 1.6;
  const grp = g(p, { class: 'crs-sensor', transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(na + 90)})` });
  F.cytokineReceptor(grp, { x: 0, y: 0, s, dir: -1, th: root, state: bound ? 'bound' : 'empty', jak: false, role: TONES.mac, cytokine: F.MOL.tcra, emph });
  if (!bound) return;
  const [cx, cy] = F.polar(x, y, root * s + chipR + 0.9, na + 180);
  F.chip(p, { x: cx, y: cy, r: chipR, sign: 1, state: 'on' });
}

/** The smallest circle round pts: [x, y, r]. */
function leastCircle(pts) {
  let x = 0, y = 0, far = null;
  const reach = () => { far = pts.reduce((m, q) => { const d = Math.hypot(q[0] - x, q[1] - y); return d > m[2] ? [q[0], q[1], d] : m; }, [x, y, -1]); return far[2]; };
  [x, y] = pts[0];
  for (let i = 1; i < 160; i++) { reach(); x += (far[0] - x) / (i + 1); y += (far[1] - y) / (i + 1); }
  return [x, y, reach()];
}
/** … round the macrophage and the receptors on its rim */
function roundMac(cell, degs, s) {
  const pts = [];
  for (let a = 0; a < 360; a += 10) pts.push(cell.edge(a));
  for (const deg of degs) { const [x, y, na] = cell.edge(deg); for (const w of [-16, 0, 16]) pts.push(F.polar(x, y, s * 7.6, na + w)); }
  return leastCircle(pts);
}
/** … round an antibody, from its hinge and the ends of its three parts; w: half a part's width */
function roundIgg(at, w) {
  const [hx, hy] = at.hinge;
  return leastCircle(['tip1', 'tip2', 'fcEnd'].flatMap((k) => {
    const dx = at[k][0] - hx, dy = at[k][1] - hy, l = Math.hypot(dx, dy) || 1;
    return [[0.75, 1], [0.75, -1], [1, 0.45], [1, -0.45]].map(([u, q]) => [hx + dx * u - (dy / l) * w * q, hy + dy * u + (dx / l) * w * q]);
  }));
}

/** the points along a curved arrow, and the arrow */
const along = (pts) => F.I.flat(F.I.spline(pts, false, 0.5), 5);
const flow = (p, pts, color, w, head) => F.arrow(p, along(pts), { color, w, head });

/** IL-6 turned away: it comes down to the seat of the middle receptor, finds the drug's arm over it, and leaves again. */
function turnedAway(p, S) {
  const B = S.bounce, pts = B.pts.map((q) => inFrame(S, MID, q)), at = inFrame(S, MID, B.il6);
  const grp = g(p, { class: 'crs-bounce', 'pointer-events': 'none' });
  const arrow = flow(grp, pts, tone('macrophage').line, B.w, B.head);
  il6(grp, { x: at[0], y: at[1], s: S.il6S, rot: 24 });
  return { grp, arrow, pts, il6: at };
}

/** the panel's outline: one frame round the three rooms */
const panelD = ({ x, y, w, h, rx }) => F.rrect(x + w / 2, y + h / 2, w, h, rx);

/** Marrow, blood and body cells: the painted ground under the crowd. */
function ground(p, S) {
  const { P } = S, id = F.uid(p, 'crs-panel');
  el('path', { d: panelD(P) }, el('clipPath', { id }, p));
  const grp = g(p, { 'clip-path': `url(#${id})` });
  // the piece of bone runs out past the frame, so that only its struts and some fat cells look in. It is laid out small and
  // scaled up by z: under the veil its finest lines would not be seen, and its struts are traced in a fifth of the time
  const { z, ...M } = S.bone;
  F.boneMarrow(g(grp, { transform: `scale(${z})` }), { x: M.x / z, y: M.y / z, w: M.w / z, h: M.h / z, rim: M.rim / z, fat: M.fat, trabeculae: M.spurs, sinusoid: false, emph: 'faint', seed: M.seed });
  F.tissueGround(g(grp, { opacity: 0.4 }), { kind: 'marrow', x: P.x - 4, y: P.y - 4, w: P.w + 8, h: S.wall.y - P.y + 8, fill: F.groundAt(F.GROUND.marrow, 'faint') });
  F.tissueGround(grp, { kind: 'blood', x: P.x - 4, y: S.wall.y, w: P.w + 8, h: P.y + P.h + 4 - S.wall.y, rx: 0, fill: BLOOD_FILL });
  // red cells, faint, as large beside the marrow's cells as they are in life, one of them half out of the frame
  S.rbcs.forEach(([x, y, r, ang, lie]) => F.redBloodCell(grp, { x, y, r, ...(lie ? { view: 'tilt', ang, lie } : {}), emph: 'context', opacity: 0.72 }));
  // body cells side by side, one under each receptor, the outermost running out of the frame
  const c = S.cells;
  const xs = [...c.left, ...S.recX.slice(1).map((x, i) => (x + S.recX[i]) / 2 + c.lean[i]), c.right];
  for (let i = 0; i + 1 < xs.length; i++) {
    const own = i - (c.left.length - 1);
    F.liningCell(grp, {
      x0: xs[i] + 0.8, x1: xs[i + 1] - 0.8, top: (S.feet[own]?.y ?? S.faceY) + c.dome, bot: P.y + P.h + 26, dome: c.dome,
      nucleus: own < 0 ? false : { at: [(S.recX[own] - xs[i]) / (xs[i + 1] - xs[i]) + c.nu[own], c.nv], rx: c.nrx, ry: c.nry },
      entity: 'healthy', emph: 'context', seed: 5 + i * 3,
    });
  }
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
const clear = (x, y, r, K) => clearBoxes(x, y, r, K.boxes) && clearCircles(x, y, r, K.circles) && clearSegs(x, y, r, K.segs);

const CAR_AT = [4, 68, 147, -139, -78];
function makeCrowdKinds(S) {
  return {
    il6: { draw: (p, o) => il6(p, { s: o.s, rot: o.seed * 83, emph: o.emph === 'subject' ? 0.76 : 0.4 }), opts: { s: S.il6S, r: S.il6R }, variants: 5, emph: ['subject', 'context', 'faint'] },
    tnf: { draw: (p, o) => F.cytokine(p, { x: 0, y: 0, r: o.r, from: 'cd8', emph: o.emph }), opts: { r: S.sigR }, emph: ['subject', 'context'] },
    ifng: { draw: (p, o) => F.ifng(p, { x: 0, y: 0, r: o.r, emph: o.emph }), opts: { r: S.sigR }, emph: ['subject', 'context'] },
    carT: {
      draw: (p, o) => F.carT(p, { x: 0, y: 0, r: o.r, state: 'activated', polarity: o.polarity, car: CAR_AT.map((a) => a + (o.seed - 1) * 25), seed: o.seed, granules: false, emph: o.emph }),
      opts: { r: S.ctR }, variants: 3, dirs: 8, dirKey: 'polarity', emph: ['context'],
    },
    carTRest: { draw: (p, o) => F.carT(p, { x: 0, y: 0, r: o.r, seed: o.seed, state: 'resting', car: CAR_AT, granules: false, emph: o.emph }), opts: { r: S.ctR }, variants: 3, emph: ['context'] },
    cancer: { draw: (p, o) => F.cancerCell(p, { x: 0, y: 0, r: o.r, seed: o.seed, antigen: 3, emph: o.emph }), opts: { r: S.caR, seed: 4 }, variants: 5, emph: ['context'] },
    apop: { draw: (p, o) => F.cancerCell(p, { x: 0, y: 0, r: o.r, seed: o.seed, state: 'apoptotic', emph: o.emph }), opts: { r: S.apR, seed: 2 }, variants: 2, emph: ['context', 'faint'] },
  };
}

// ====================================================================== the three layouts
// Context cells stand at fixed places: `cancers` leave from the end of their list as the killing goes on, `carTs` ([x, y,
// the way it crawls, how its CARs are turned]) join from its start as the CAR T cells multiply. The hero's receptors stand at
// bearings between its vacuoles, so that each has clear cytoplasm for its signal; `last`: the one that fills only when IL-6 is high.
const SPEC = {
  desktop: {
    P: { x: 28, y: 124, w: 670, h: 480, rx: 16 },
    bone: { x: 2, y: 110, w: 724, h: 236, rim: 10, fat: 4, spurs: 1, seed: 9, z: 1.9 },
    wall: { y: 331, th: 13, cell: 78, gaps: [[384, 36], [492, 22], [650, 22]], aside: -9 },
    faceY: 512, s: 6.2, rootNm: 2.1, recX: [194, 304, 412, 530, 637],
    cells: { left: [14, 138], right: 716, lean: [3, -4, 4, -2], dome: 4, nu: [0.05, -0.06, 0.08, -0.04, 0.02], nv: 0.565, nrx: 14.5, nry: 12 },
    il6S: 4.1, il6R: 7, sigR: 4.4, chip: { r: 9.2, dy: 26.5 },
    igg: [[188, 68, 332], [184, 300, 44], [148, 14, 270], [172, 296, 40], [182, 56, 316]],
    bounce: { il6: [2.7, 10.3], pts: [[3.4, 18.7], [2.9, 14.8], [2.9, 11.1], [5.2, 11.6], [7.4, 16.7]], w: 1.8, head: 6.2 },
    heroCa: { x: 84, y: 252, r: 36 }, heroCt: { r: 27 }, ringR: 13, ringChip: 7.4, ringAng: -90,
    macs: [
      { x: 384, y: 252, r: { quiet: 35, mid: 44, big: 57 }, seed: 4, hero: true },
      { x: 492, y: 294, r: { quiet: 17, mid: 19, big: 22 }, seed: 9 },
      { x: 650, y: 292, r: { quiet: 17, mid: 19, big: 22 }, seed: 15 },
    ],
    sensors: { degs: [131, 175, 222], s: 1.9, last: 1, chip: { mid: 4.9, big: 6.1 } }, macTop: -98,
    sec: { ca: [587, 257, 16.5], ct: 13, ang: 180 }, divCt: { x: 625, y: 202, r: 15, ang: -22 },
    d0Cts: [{ x: 196, y: 256, r: 22 }, { x: 556, y: 252, r: 14 }, { x: 584, y: 206, r: 14 }],
    restCts: [{ x: 112, y: 246, r: 19 }, { x: 236, y: 292, r: 15 }],
    caR: 15, ctR: 12.4, apR: 11.5,
    cancers: [[528, 198], [482, 164], [613, 159], [669, 195], [651, 159], [520, 161], [479, 233], [634, 246], [674, 238], [606, 297]],
    carTs: [[514, 230, 20], [672, 236, 200], [606, 297, -70], [562, 189, 90], [476, 198, 170]],
    apops: [[541, 296], [586, 212]],
    rests: [[548, 196], [472, 182], [636, 220]], apopD14: [[596, 262], [72, 296]],
    sig: { box: [212, 210, 304, 280], n: { high: 13, low: 6 }, anchor: [254, 214] },
    flowSig: [[208, 286], [252, 299], [298, 290]], flowIl6: [[394, 316], [393, 338], [394, 364]],
    capBlood: { x: 42, y: 360 }, il6At: [181, 371], il6Pool: 96, il6D14: 6, spread: [34, 250],
    rbcs: [[258, 369, 15, 20, 0.6], [505, 371, 15.5], [693, 394, 15, -62, 0.72]], partner: [453, 492],
    ctLevels: [[2.65, 7], [2.35, 6], [1.98, 5], [1.50, 4]],
    caTotal: { high: 11, low: 4 }, caD9: { high: 8, low: 1 }, apop: { high: 2, low: 1 },
    charts: { x0: 774, x1: 1118, p1: [162, 246], p2: [316, 396], p3: [460, 568], drugY: 114, lagY: 270, tLabels: [0, 2, 4, 6, 8, 10, 12, 14], headClear: true, headX: 721, headDy: 17 },
  },
  tablet: {
    P: { x: 20, y: 110, w: 560, h: 362, rx: 14 },
    bone: { x: 0, y: 98, w: 602, h: 188, rim: 8.5, fat: 2, spurs: 1, seed: 6, z: 1.6 },
    wall: { y: 272, th: 11, cell: 66, gaps: [[308, 30], [404, 19], [530, 19]], aside: -7 },
    faceY: 410, s: 4.9, rootNm: 2.2, recX: [171, 258, 341, 444, 527],
    cells: { left: [8, 123], right: 596, lean: [2, -3, 3, -2], dome: 3, nu: [0.05, -0.06, 0.08, -0.04, 0.02], nv: 0.555, nrx: 11, nry: 9 },
    il6S: 3.5, il6R: 6, sigR: 3.9, chip: { r: 8, dy: 21.5 },
    igg: [[192, 74, 344], [184, 300, 44], [148, 14, 270], [172, 296, 40], [182, 56, 316]],
    bounce: { il6: [2.9, 10.4], pts: [[3.6, 18.7], [3.1, 15], [3.1, 11.2], [5.4, 11.7], [7.6, 16.9]], w: 1.6, head: 5.4 },
    heroCa: { x: 62, y: 212, r: 28 }, heroCt: { r: 21 }, ringR: 11, ringChip: 6.4, ringAng: -90,
    macs: [
      { x: 308, y: 212, r: { quiet: 28, mid: 35, big: 44 }, seed: 4, hero: true },
      { x: 404, y: 244, r: { quiet: 14, mid: 16, big: 18 }, seed: 9 },
      { x: 530, y: 242, r: { quiet: 14, mid: 16, big: 18 }, seed: 15 },
    ],
    sensors: { degs: [132, 175, 222], s: 1.6, last: 1, chip: { mid: 4.2, big: 5 } }, macTop: -98,
    sec: { ca: [470, 214, 14.5], ct: 11.5, ang: 180 }, divCt: { x: 500, y: 168, r: 13, ang: -22 },
    d0Cts: [{ x: 152, y: 218, r: 18 }, { x: 478, y: 198, r: 12 }],
    restCts: [{ x: 84, y: 210, r: 15.5 }, { x: 176, y: 244, r: 12.5 }],
    caR: 13, ctR: 10.8, apR: 10,
    cancers: [[443, 163], [547, 209], [414, 150], [476, 135], [545, 143], [384, 198]],
    carTs: [[421, 181, 20, 1], [553, 171, 200], [496, 236, -70], [416, 213, 90]],
    apops: [[374, 170], [510, 210]],
    rests: [[456, 150], [540, 186]], apopD14: [[486, 226], [52, 254]],
    sig: { box: [162, 176, 240, 236], n: { high: 10, low: 5 }, anchor: [226, 181] },
    flowSig: [[158, 240], [196, 251], [236, 243]], flowIl6: [[315, 260], [314, 277], [315, 300]],
    capBlood: { x: 570, y: 295, anchor: 'end' }, il6At: [158, 297], il6Pool: 68, il6D14: 5, spread: [28, 210],
    rbcs: [[216, 301, 12, 20, 0.6], [474, 302, 12.5], [577, 345, 12, -62, 0.72]], partner: [372, 395],
    ctLevels: [[2.65, 6], [2.35, 5], [1.98, 4], [1.50, 3]],
    caTotal: { high: 7, low: 3 }, caD9: { high: 6, low: 1 }, apop: { high: 2, low: 1 },
    charts: { x0: 76, x1: 572, p1: [534, 604], p2: [670, 738], p3: [792, 872], drugY: 492, lagY: 626, tLabels: [0, 2, 4, 6, 8, 10, 12, 14] },
  },
  compact: {
    P: { x: 14, y: 112, w: 300, h: 368, rx: 14 },
    bone: { x: -6, y: 100, w: 340, h: 212, rim: 7.5, fat: 0, spurs: 0, seed: 9, z: 1.4 },
    wall: { y: 301, th: 9, cell: 52, gaps: [[164, 26], [50, 17], [276, 17]], aside: -6 },
    faceY: 431, s: 3.9, rootNm: 2.3, recX: [51, 108, 169, 230, 285],
    cells: { left: [4], right: 324, lean: [1, -2, 2, -1], dome: 2, nu: [0.04, -0.05, 0.06, -0.04, 0.02], nv: 0.51, nrx: 8, nry: 6.8 },
    il6S: 3.1, il6R: 5.3, sigR: 3.4, chip: { r: 7.1, dy: 18 },
    igg: [[180, 48, 320], [180, 322, 40], [148, 22, 274], [184, 320, 40], [182, 46, 316]],
    bounce: { il6: [3.2, 10.6], pts: [[4, 19.2], [3.4, 15], [3.4, 11.4], [5.4, 11.9], [6.9, 16.9]], w: 1.5, head: 4.8 },
    heroCa: { x: 126, y: 152, r: 24 }, heroCt: { r: 18.5 }, ringR: 9.4, ringChip: 5.8, ringAng: -90,
    macs: [
      { x: 162, y: 252, r: { quiet: 25, mid: 28, big: 32 }, seed: 4, hero: true },
      { x: 50, y: 272, r: { quiet: 14, mid: 15, big: 18 }, seed: 9 },
      { x: 276, y: 270, r: { quiet: 14, mid: 15, big: 18 }, seed: 15 },
    ],
    sensors: { degs: [-91.5, -27, 37], s: 1.28, last: 2, chip: { mid: 4.1, big: 4.7 } }, macTop: -158,
    sec: null, divCt: { x: 257, y: 195, r: 11, ang: -62 },
    d0Cts: [{ x: 196, y: 156, r: 15 }, { x: 224, y: 198, r: 11.5 }],
    restCts: [{ x: 126, y: 150, r: 13.5 }, { x: 211, y: 142, r: 11.5 }],
    caR: 12, ctR: 9.6, apR: 9,
    cancers: [[38, 159], [294, 217], [72, 157], [265, 172], [234, 238]],
    carTs: [[227, 167, 20], [294, 174, 200], [219, 208, -70]],
    apops: [[93, 258]],
    rests: [[56, 172], [284, 236]], apopD14: [[93, 258]],
    sig: { box: [134, 184, 200, 207], n: { high: 8, low: 4 }, anchor: [142, 189] },
    flowSig: [[176, 180], [177, 190], [174, 203]], flowIl6: [[170, 290], [169.4, 304], [170, 321]],
    capBlood: { x: 22, y: 326 }, il6At: [234, 284], il6Pool: 46, il6D14: 4, spread: [22, 130],
    rbcs: [[110, 329, 10, 20, 0.6], [201, 331, 10.4]],
    ctLevels: [[2.65, 5], [2.35, 4], [1.50, 3]],
    caTotal: { high: 6, low: 3 }, caD9: { high: 4, low: 1 }, apop: { high: 1, low: 1 },
    charts: { x0: 60, x1: 312, p1: [570, 634], p2: [693, 753], p3: [795, 863], drugY: 532, lagY: 654, tLabels: [0, 4, 8, 12, 14], foot: 61, headX: 18, headDy: 15 },
  },
};
const LIFT = [0, -0.5, 0.35, -0.3, 0.45], LEAN = [-2, 3, 0, 4, -3];   // each receptor's cell a little higher or lower (nm), and its own tilt (degrees)
const getSpec = (name) => { const S = SPEC[name]; return { name, ...S, feet: S.recX.map((x, i) => ({ x, y: S.faceY + LIFT[i] * S.s, lean: LEAN[i] })) }; };

/** what no drifting molecule may touch in a state: in the marrow the cells and names there, in the blood the names, red
 *  cells, receptors and drugs → (y) => the keep-out of the room that height is in */
function keepOff(S, V, { blocked, quiet }) {
  const cue = S.flowIl6 ? [[...S.flowIl6[0], ...S.flowIl6[2], 3]] : [];
  const marrow = {
    boxes: V.boxes, segs: [...V.leadSegs, ...cue, [...S.flowSig[1], ...S.flowSig[2], 8]],
    // (a macrophage's ruffles stand out past its radius, and the hero's receptors past them)
    circles: [...S.macs.map((m) => [m.x, m.y, m.r[quiet ? 'quiet' : 'big'] * (m.hero ? 1.2 : 1.1) + 3]), ...S.sensors.degs.map((a) => [...F.polar(S.macs[0].x, S.macs[0].y, S.macs[0].r.big + S.sensors.s * 4, a), S.sensors.s * 7]), ...V.cellCircles],
  };
  const blood = {
    boxes: [...V.boxes, ...V.column, ...(blocked ? V.tociBox : [])], segs: [...V.leadSegs, ...cue, ...(blocked ? [...V.drugSegs, ...V.tociSegs] : [])],
    // (a receptor's whole reach: a molecule beside its mouth would look bound; round an antibody half a molecule of clear air)
    circles: [...S.rbcs.map(([x, y, r]) => [x, y, r + 2]), ...S.feet.map((f) => [f.x + S.s * 0.4, f.y - S.s * 4, S.s * 6]), ...(blocked ? V.drugCircles : [])],
    rings: blocked ? V.drugRings : [],
  };
  return (y) => (y < S.wall.y ? marrow : blood);
}

/**
 * The IL-6 dots of a state, laid as they are asked for and shown from the first on, as many as there is free IL-6. Three
 * are on their way through the wall's open junctions (S.cross) and a few more in the marrow beside a macrophage, clear of
 * the wall's cells; the rest are in the blood, thickest under the junctions and thinning as they spread; with the receptors
 * capped they stay above the antibodies, and outside the ring that names one, until there is no more room there. When the
 * cancer is gone (quiet) what is left is all in the blood. Each is the better of two draws (the one farther from those
 * already laid), so that they scatter and none overlap.
 * → (n) => the first n
 */
function il6Pool(S, count, keep, { blocked, quiet }) {
  const rs = rng(1337), out = [], placed = [S.il6At], r = S.il6R, top = S.wall.y + S.wall.th * 0.5 + Math.min(6.5, S.wall.th * 0.62) + r + 5, deep = S.faceY - r - 6;
  const under = S.wall.y - S.wall.th * 0.5 - r * 2.3, lo = S.P.x + r + 6, hi = S.P.x + S.P.w - r - 6;
  let laid = 0;
  const lay = (n) => {
    if (!quiet && n % 5 === 1 && n / 5 < S.cross.length) {
      const [x, y] = S.cross[(n - 1) / 5];
      placed.push([x, y]);
      out.push({ x, y, v: n % 5, phase: rs() * TAU, through: true });
      return;
    }
    const floor = blocked && n < count * 0.6 && (S.name === 'compact' || n % 7) ? S.faceY - S.s * 13 : deep;
    let best = null, found = 0;
    for (let k = 0; k < 320 && found < 2; k++) {
      const pick = rs(), m = S.macs[pick < 0.6 ? 0 : pick < 0.8 ? 1 : 2];
      let x, y;
      if (!quiet && n % 6 === 4 && k < 120) {   // in the marrow
        const a = (8 + rs() * 132) * D2R, d = m.r.big * (m.hero ? 1.2 : 1.1) + r + 5 + rs() * (m.hero ? 26 : 16);
        x = m.x + Math.cos(a) * d; y = Math.min(m.y + Math.sin(a) * d, under);
      } else if (k > 90) { x = rs.range(lo, hi); y = rs.range(top, floor); } else {
        const u = Math.pow(rs(), 1.35);
        x = m.x + (rs() + rs() - 1) * (S.spread[0] + u * S.spread[1]) * (m.hero ? 1.25 : 0.7); y = top + u * (floor - top);
      }
      if (x < lo || x > hi || y > floor || (y > under && y < top)) continue;
      const wide = 2 * r + (k < 200 && n < count * 0.6 ? 5 : 2.4);
      let d = 1e6;
      for (const q of placed) d = Math.min(d, (x - q[0]) ** 2 + (y - q[1]) ** 2);
      if (Math.hypot(x - S.il6At[0], y - S.il6At[1]) < r * 3.4) continue;   // (the one with the name stands by itself)
      const K = keep(y);
      if (d < wide * wide || !clear(x, y, r + 1.5, K) || (n < count * 0.6 && K.rings && !clearCircles(x, y, r + 1.5, K.rings))) continue;
      found++;
      if (!best || d > best[2]) best = [x, y, d];
    }
    if (!best) return;
    placed.push(best);
    out.push({ x: best[0], y: best[1], v: n % 5, phase: rs() * TAU });
  };
  return (n) => { while (out.length < n && laid < count * 2) lay(laid++); return out.slice(0, n); };
}

/** IFN-γ and TNF between the CAR T cell and the macrophage, thinning on the way. */
function seedSignals(S, count, keep) {
  const rs = rng(709), out = [], placed = [S.sig.anchor], [x0, y0, x1, y1] = S.sig.box, down = S.name === 'compact', r = S.sigR * 1.8;
  for (let n = 0; n < count; n++) {
    for (let k = 0; k < 160; k++) {
      const u = Math.pow(rs(), 1.2), v = 0.5 + (rs() - 0.5) * (0.55 + 0.45 * u);
      const x = down ? x0 + (x1 - x0) * rs() : x0 + (x1 - x0) * u, y = down ? y0 + (y1 - y0) * u : y0 + (y1 - y0) * v;
      if (!clear(x, y, r, keep) || placed.some((q) => Math.hypot(x - q[0], y - q[1]) < 2 * r * (k > 100 ? 0.86 : 1))) continue;
      placed.push([x, y]);
      out.push({ kind: n % 2 ? 'tnf' : 'ifng', x, y, phase: rs() * TAU });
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
    // (one significant figure: the curve is illustrative, on an axis of tens)
    const cNum = t < 2.05 ? '1×' : `~${+(10 ** M.logC).toPrecision(1)}×`;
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
    return compact ? ['Macrophages drive fever;', 'receptors holding IL-6 stay on'] : ['Macrophages drive fever; receptors holding IL-6 stay on'];
  }
  // Post-peak untreated active
  if (isFever) {
    if (burden === 'low') return compact ? ['Fewer cancer cells, less IL-6,', 'and mild fever'] : ['Fewer cancer cells, less IL-6, mild fever'];
    if (t > 9.6) return compact ? ['IL-6 is falling;', 'fever is subsiding'] : ['Macrophage IL-6 falls; fewer receptors stay on'];
    return compact ? ['Macrophages drive fever;', 'receptors holding IL-6 stay on'] : ['Macrophages drive fever; receptors holding IL-6 stay on'];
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
  let cachedIl6 = () => [];
  let il6Keep = null;
  let drewPart = false;   // a part was drawn since the last names.sync()
  let drawing = false;    // inside draw(), after which the stage syncs the names itself
  let prevDay = -1;

  // One tracked handle for the figure's lifetime (FIGURES.md §8)
  ctx.track({
    pause() { activeDockTw?.pause(); activeChipTws.forEach((tw) => tw.pause()); },
    resume() { if (!ctx.reducedMotion) { activeDockTw?.resume(); activeChipTws.forEach((tw) => tw.resume()); } },
    stop() { activeDockTw?.kill(); activeDockTw = null; activeChipTws.forEach((tw) => tw.kill()); activeChipTws = []; },
  });

  function killTweens() {
    if (activeDockTw) { activeDockTw.kill(); activeDockTw = null; V?.drugIggs.forEach((n) => { n.removeAttribute('transform'); n.style.opacity = ''; }); }
    activeChipTws.forEach((tw) => tw.kill()); activeChipTws = [];
  }

  // Naming (rule 22)
  let V = null;
  const names = F.namer(ctx, {
    chars: 28, minHit: 40,
    order: ['macrophage', 'tocilizumab', 'il6r', 'signalChip', 'carT', 'cancer', 'signals', 'il6', 'carTDiv', 'rbc'],
    // (phone: the macrophage's card has no place but the blood, over the names there)
    keepOut: (rec) => (!V ? [] : V.S.name === 'compact' && rec.kind === 'macrophage' ? V.keepOut.filter((n) => !V.bloodNames.some((b) => b.contains(n))) : V.keepOut),
    onChange(rec) {
      // the receptor's card names gp130 itself, and the ring round the next receptor would cross its label
      if (V && V.S.name !== 'compact') setAutoAlpha(V.Lref.partner.grp, rec?.kind === 'il6r' ? 0 : 1);
      if (V) { showSigName(prevHasSig); clearCut(); }
    },
  });
  let plate = null;   // the open card's box
  const under = ([x, y]) => !!plate && x > plate[0] - 2 && x < plate[2] + 2 && y > plate[1] - 2 && y < plate[3] + 2;
  /** What the open card would leave a stump of goes whole, as the text under it does: an arrow it lies on, a label whose
   *  leader would end under it, a molecule with its middle under it. */
  function clearCut() {
    const card = names.current && V.root.querySelector('.fk-card-plate');
    const [x, y, w, h] = card ? ['x', 'y', 'width', 'height'].map((k) => Number(card.getAttribute(k))) : [];
    plate = card ? [x, y, x + w, y + h] : null;
    for (const [node, pts] of V.cues) node.classList.toggle('crs-under', pts.some(under));
    for (const dot of V.root.querySelectorAll('.fk-label .fk-lead-dot')) dot.closest('.fk-label').classList.toggle('crs-under', under([Number(dot.getAttribute('cx')), Number(dot.getAttribute('cy'))]));
    drawCrowd();
  }
  const SMALL = new Set(['il6', 'ifng', 'tnf']);
  function drawCrowd() {
    V.cr.agents = plate ? V.agents.filter((a) => !(SMALL.has(a.kind) && under([a.x, a.y]))) : V.agents;
    V.cr.draw();
  }
  /** the cytokines' name, while there are any; on the phone the ring round the cancer cell would cross it */
  function showSigName(on) { setAutoAlpha(V.Lref.sig.grp, on && !(V.S.name === 'compact' && names.current?.kind === 'cancer') ? 1 : 0); }

  // One crowd instance per layout tier (sprites match layout scale cleanly)
  const crowds = new Map();
  function getCrowd(S) {
    let cr = crowds.get(S.name);
    if (!cr) crowds.set(S.name, cr = F.crowd(ctx, { kinds: makeCrowdKinds(S), ground: (gp) => ground(gp, S) }));
    return cr;
  }

  function regName(node, kind, spec) {
    if (!node) return;
    node.setAttribute('data-crs-name', kind);
    names.add(node, { kind, ...spec });
  }

  /** A part of the scene drawn when a state first shows it, in the group that holds its place in the drawing order.
   *  build(group) may return more nodes (its label) to show and hide with it. */
  function part(group, build) {
    let more = null;
    return (on) => {
      if (on && !more) { more = build(group) || []; drewPart = true; }
      setAutoAlpha(group, on ? 1 : 0);
      if (more) more.forEach((n) => setAutoAlpha(n, on ? 1 : 0));
    };
  }

  // -------------------------------------------------------------------- draw(root, L)
  function draw(root, L) {
    killTweens();
    const S = getSpec(L.name), { P } = S;
    const compact = S.name === 'compact', tablet = S.name === 'tablet';

    // Hide other cached crowd canvases so only the active layout tier is visible
    for (const [k, cr] of crowds) {
      if (cr.canvas) cr.canvas.style.display = k === S.name ? '' : 'none';
    }
    const cr = getCrowd(S);
    cr.layout(root, L, []);
    if (cr.canvas) cr.canvas.style.display = '';

    // where the labels stand: the marrow's in one row, the blood's and the cells' in a column beside the first receptor
    const topY = P.y + 24;
    const X = tablet ? { ca: 30, ct: 106, sig: 205, mac: 336, rest: 34, none: [190, 186], col: 30, rows: [303, 343, 382, 435] } : { ca: 42, ct: 134, sig: 240, mac: 384, rest: 46, none: [222, 224], col: 42, rows: [386, 429, 472, 541] };
    const boxOf = (b, m = 3) => [b.x0 - m, b.y0 - m, b.x1 + m, b.y1 + m];
    const leadOf = (lab, to, pad) => { const a = F.leaderFrom(lab.box, to); return [a[0], a[1], to[0], to[1], pad]; };
    const keepOut = [];

    // Header: clock, the stamps (§4 rule 17), headline
    const headX = P.x, rxEdge = L.w - P.x;
    const clk = F.clock(root, { x: headX, y: compact ? 26 : 32, value: `Day ${Math.floor(t)}` });
    const [ty, tStep] = compact ? [14, 13] : tablet ? [20, 14] : [24, 16];
    const stamps = ['Illustrative', 'Not to scale', 'Time compressed'].map((s, i) => F.caps(root, rxEdge, ty + i * tStep, s, { anchor: 'end', fill: INK.type2 }));
    const headEl = F.lines(root, headX, compact ? 61 : 70, compact ? ['', ''] : [''], 'fk-head', { fill: INK.type, lh: 20 });

    // the wall between marrow and blood, its junctions open where the macrophages stand over them
    const wall = F.vesselWall(g(root, { class: 'fk-ground', 'data-fk-ground': '' }), {
      x0: P.x + 0.5, x1: P.x + P.w - 0.5, y: S.wall.y, th: S.wall.th, side: 1, cell: S.wall.cell, j0: S.wall.gaps[0][0],
      gaps: S.wall.gaps.map(([at, w]) => ({ at, w })), emph: 'context', seed: 3,
    });
    // where IL-6 passes: in the middle of each open junction, and beside the arrow in the one under the hero
    S.cross = S.wall.gaps.map(([at], i) => [wall.js[wall.junction(at)] + (i ? 0 : S.wall.aside), S.wall.y - 1]);
    el('path', { d: panelD(P), fill: 'none', stroke: RIM, 'stroke-width': 1, class: 'fk-ground', 'data-fk-ground': '' }, root);

    S.halves = halfClips(root);
    const art = g(root);

    // the red cells are painted in the crowd's ground; the first answers with its name through a bare circle over it
    const [rx, ry, rr] = S.rbcs[0], rbcG = g(art);
    el('circle', { cx: rx, cy: ry, r: rr, fill: 'none' }, rbcG);
    regName(rbcG, 'rbc', {
      name: 'Red blood cell',
      gloss: ['Bloodstream context (~7–8 µm).', 'Molecules are enlarged for visibility.'],
      fill: tone('rbc').text,
    });

    // The rooms' names: the marrow's over the panel, the blood's in its room, the body cells' in theirs or under the panel
    const capMarrow = F.caps(root, P.x + (compact ? 4 : 6), P.y - (compact ? 9 : 12), 'Bone marrow', { fill: INK.type2 });
    const cb = S.capBlood, capBlood = F.caps(root, cb.x, cb.y, 'Blood', { anchor: cb.anchor || 'start', fill: INK.type2 });
    const capBody = S.name === 'desktop' ? F.caps(root, P.x + 14, P.y + P.h - 11, 'Body cells', { fill: INK.type2 }) : F.caps(root, P.x + (compact ? 4 : 6), P.y + P.h + 15, 'Body cells', { fill: INK.type2 });
    const capNodes = [capMarrow, capBlood, capBody];

    // Flow cues & explicit anchor molecules (leaders always land on real molecules)
    const activeArtG = g(art);
    const sigCueG = flow(activeArtG, S.flowSig, tone('cd8').line, compact ? 1.4 : 1.7, compact ? 4.8 : 6);
    const il6CueG = S.flowIl6 ? flow(activeArtG, S.flowIl6, tone('macrophage').line, 1.7, 6) : null;

    const sigAnchorG = g(activeArtG);
    F.ifng(sigAnchorG, { x: S.sig.anchor[0], y: S.sig.anchor[1], r: S.sigR });
    regName(sigAnchorG, 'signals', {
      name: 'IFN-γ and TNF',
      gloss: ['Cytokines secreted by active CAR-T cells.', 'Help activate macrophages alongside CD40L', '(a surface protein) and dying-cell DAMPs.'],
      fill: tone('cd8').text, pad: 10,
    });
    const il6AnchorG = g(activeArtG);
    il6(il6AnchorG, { x: S.il6At[0], y: S.il6At[1], s: S.il6S, rot: 20 });
    regName(il6AnchorG, 'il6', {
      name: 'IL-6',
      gloss: ['Mostly from host macrophages and', 'monocytes. Surges orders of magnitude', 'and rises transiently after blockade.'],
      fill: tone('macrophage').text, pad: 10,
    });

    // The subject pair: a CAR T cell pressed on a cancer cell, two CARs closed on their targets
    const cancerCard = {
      name: 'Cancer cell',
      gloss: ['Carries a surface target (such as CD19)', 'recognized by the CAR. Dying cells', 'release danger signals (DAMPs).'],
      fill: tone('cancer').text,
    };
    const hc = S.heroCa, off = S.heroCt.r * 0.42, lv = compact ? { level: 'M' } : {};
    const pins = [70, 125, 180, 235, 290].map((deg) => ({ deg, pin: 'antigen' }));
    const pairG = g(art);
    const pair = F.dock(pairG, {
      a: { draw: F.carT, r: S.heroCt.r, state: 'activated', car: [-118, -62, -8, 52, 108], seed: 2, ...lv },
      b: { draw: F.cancerCell, x: hc.x, y: hc.y, r: hc.r, seed: 3, pins, ...lv },
      ang: 0, pairs: [{ a: 'car', b: 'antigen', off: -off }, { a: 'car', b: 'antigen', off }],
    });
    regName(pair.b.grp, 'cancer', cancerCard);
    regName(pair.lifted, 'carT', {
      name: 'CAR-T cell',
      gloss: ['Engineered killer T cell. Kills cancer on', 'contact and divides; triggers CRS, but is', 'not the main source of IL-6.'],
      fill: tone('cd8').text,
    });
    const recRingG = g(art);
    F.recognition(recRingG, { x: pair.pairs[0].at[0], y: pair.pairs[0].at[1], r: S.ringR * 0.72, line: 'cd8', chip: true, chipR: S.ringChip, ang: S.ringAng, gap: 2.5 });
    // before they have met: the cancer cell alone
    const loneCa = part(g(art), (p) => {
      F.cancerCell(p, { x: hc.x, y: hc.y, r: hc.r, seed: 3, pins: [...pins, { deg: 8, pin: 'antigen' }], ...lv });
      regName(p, 'cancer', cancerCard);
    });

    // Secondary context kill pair (high-active desktop/tablet)
    const secPairG = g(art);
    if (S.sec) {
      const [x, y, r] = S.sec.ca;
      F.dock(secPairG, {
        a: { draw: F.carT, r: S.sec.ct, state: 'activated', car: [100, 180, 260], granules: false, emph: 'context', seed: 6 },
        b: { draw: F.cancerCell, x, y, r, seed: 11, emph: 'context', pins: [-68, 4, 118].map((deg) => ({ deg, pin: 'antigen' })) },
        ang: S.sec.ang, pairs: [{ a: 'car', b: 'antigen' }],
      });
    }

    // Dividing CAR-T with CAR pins on BOTH daughters (SF2)
    const divCtG = g(art);
    F.dividingCell(divCtG, { x: S.divCt.x, y: S.divCt.y, r: S.divCt.r, ang: S.divCt.ang, entity: 'cd8', progress: 0.82, granules: false, pins: { pin: 'car', n: 3 }, emph: 'context' });
    regName(divCtG, 'carTDiv', {
      name: 'Dividing CAR-T cell',
      gloss: ['The CAR gene is integrated into DNA,', 'so both daughter cells inherit it.'],
      fill: tone('cd8').text,
    });

    // Early (d0) & cleared (d14) resting CAR-T cells, the first of them the subject, with its label
    const RING_CAR = [0, 60, 120, 180, -120, -60];
    const resting = (list, name, gloss, spot, deg, word) => part(g(art), (p) => {
      const tops = list.map((c, idx) => {
        const cg = g(p), first = idx === 0;
        if (word === 'resting') restCtNodes.push(cg);
        const cell = F.carT(cg, { x: c.x, y: c.y, r: c.r, state: 'resting', car: RING_CAR.map((a) => a + idx * 23), granules: first, seed: 3 + idx * 4, emph: first ? 'subject' : 'context', ...(first ? lv : {}) });
        if (first) regName(cg, 'carT', { name, gloss, fill: tone('cd8').text });
        return cell.edge(deg).slice(0, 2);
      });
      const lab = F.label(markLabs, { ...spot, name: S.name === 'desktop' ? 'CAR-T cell' : 'CAR-T', gloss: [word], fill: tone('cd8').text, to: tops[0] });
      keepOut.push(lab.grp);
      return [lab.grp];
    });
    const restCtNodes = [];
    const early = resting(S.d0Cts, 'CAR-T cell', ['Infused engineered T cell patrolling', 'the bone marrow for target cancer cells.'],
      compact ? { x: 306, y: 131, anchor: 'end' } : { x: X.ct, y: topY }, compact ? -40 : -100, 'patrolling');
    const cleared = resting(S.restCts, 'Resting CAR-T cell', ['After target cells are cleared, the', 'CAR-T population contracts; some persist.'],
      compact ? { x: 22, y: 131 } : { x: X.rest, y: topY }, compact ? 212 : -110, 'resting');

    // 3 host macrophages, drawn quiet / mid / big so that the pen keeps its width at each size
    const macTops = {};
    const macTier = (tier) => part(g(art), (p) => {
      const on = tier !== 'quiet';
      for (const m of S.macs) {
        const r = m.r[tier], emph = m.hero && on ? 'subject' : 'context', mg = g(p);
        const mc = F.macrophage(mg, { x: m.x, y: m.y, r, kind: 'm1', seed: m.seed, emph, ...(m.hero ? lv : {}) });
        if (!m.hero) continue;
        S.sensors.degs.forEach((a, i) => macSensor(mg, mc, a, S.sensors.s, tier === 'big' || (on && i !== S.sensors.last), on ? emph : 0.7, S.sensors.chip[tier]));
        mg.setAttribute('data-crs-tier', tier);
        // tablet and phone: a ring close round the cell and its receptors, clear of the name over it and the wall under it,
        // where one fitted to the box is not; phone: the card leaves the marrow and the row of receptors in sight
        const [ox, oy, or] = S.name === 'desktop' ? [] : roundMac(mc, S.sensors.degs, S.sensors.s);
        regName(mg, 'macrophage', {
          ...(or ? { at: () => [ox, oy + (tablet ? 0.4 : 0), or - 3.2] } : {}),
          ...(compact ? { keepOut: [[P.x, P.y, P.w, oy + or - 0.5 - P.y], [P.x, S.faceY - S.s * 9, P.w, S.s * 9]] } : {}),
          name: 'Macrophage (patient’s own)',
          gloss: ['In mice, host macrophages and monocytes', 'supply most IL-6 (plus IL-1 and nitric', 'oxide); human data are consistent.'],
          fill: tone('macrophage').text,
        });
        macTops[tier] = mc.edge(S.macTop).slice(0, 2);
      }
    });
    const macTiers = { quiet: macTier('quiet'), mid: macTier('mid'), big: macTier('big') };
    macTiers.big(true);

    // 5 IL-6 receptors: empty (subject, or quieter when nothing is happening to them) or holding IL-6
    const rcCard = {
      name: 'IL-6 receptor',
      gloss: ['Drawn membrane-bound; most body cells lack', 'this form and use soluble IL-6R with gp130.', 'Tocilizumab blocks IL-6R, not gp130 (gray).'],
      fill: INK.type, pad: 4,
    };
    const rcQuiet = part(g(art), (p) => { S.recX.forEach((x, i) => il6Receptor(p, S, i, { emph: 'context' })); });
    const rcOf = (bound) => S.recX.map((x, i) => part(g(art), (p) => { il6Receptor(p, S, i, { bound }); regName(p, 'il6r', rcCard); }));
    const rcFree = rcOf(false), rcBound = rcOf(true);
    const rcFlank = inFrame(S, 0, [-4.7, 2.1]);

    // Tocilizumab, one arm on the head of each IL-6R and clear of gp130, each as it happened to land; and at the middle
    // receptor, where the antibody leans clear of the way in, the IL-6 it turns away
    const drugIggs = [], drugRings = [], drugCircles = [], bounceNodes = [], drugSegs = [], tociSegs = [], tociBox = [];
    const cues = [[sigCueG, along(S.flowSig)], ...(il6CueG ? [[il6CueG, along(S.flowIl6)]] : [])];   // the arrows
    const drug = part(g(art), (p) => {
      const at = S.recX.map((x, i) => {
        const inner = g(p), [fab1, fab2, fc] = S.igg[i];
        const ab = F.igg(inner, { tip: inFrame(S, i, FAB_SEAT), s: S.s, k: 0.6, fab1, fab2, fc, variant: 'drug', labels: false });
        inner.setAttribute('data-crs-toci', i === MID ? 'mid' : String(i));
        // a ring close round the three parts, which leaves the IL-6 turned away beside it and the next receptors in sight
        const [ox, oy, r0] = roundIgg(ab.at, S.s * 2.05), or = r0 + 1.4;
        drugRings.push([ox, oy, or]);
        regName(inner, 'tocilizumab', {
          name: 'Tocilizumab',
          gloss: ['Humanized antibody (dark hinge = drug).', 'Blocks membrane and soluble IL-6R', '(not gp130 or IL-6 itself).'],
          fill: ROLE.drug.text, pad: 6, at: () => [ox, oy, or - 5],
          // (its card leaves the row of receptors in sight)
          keepOut: [[P.x, S.faceY - S.s * 18, P.w, S.s * 18 + S.chip.dy + S.chip.r]],
        });
        drugIggs.push(inner);
        for (const k of ['tip1', 'tip2', 'fcEnd']) drugSegs.push([...ab.at.hinge, ...ab.at[k], S.s * 2.35 + S.il6R * 0.6]);
        return ab.at;
      });
      const b = turnedAway(p, S);
      bounceNodes.push(b.grp);
      cues.push([b.arrow, along(b.pts)]);
      for (let j = 0; j + 1 < b.pts.length; j++) drugSegs.push([...b.pts[j], ...b.pts[j + 1], S.il6R * 1.5]);
      drugCircles.push([b.il6[0], b.il6[1], S.il6R * 2.4]);
      const to = compact ? at[N_REC - 1].fcEnd : [at[0].fc[0] - S.s * 2.35, at[0].fc[1] + S.s * 0.4];
      const lab = F.label(tociG, compact ? { x: 306, y: 326, anchor: 'end', name: 'Tocilizumab', fill: ROLE.drug.text, to } : { x: X.col, y: X.rows[1], name: 'Tocilizumab', gloss: ['caps receptor'], fill: ROLE.drug.text, to });
      keepOut.push(lab.grp);
      tociSegs.push(leadOf(lab, to, 3));
      tociBox.push(boxOf(lab.box));
      return [lab.grp];
    });

    // one signal chip inside each cell
    const chipsOn = [], chipsOff = [];
    S.recX.forEach((x, i) => {
      const cOn = g(art), cOff = g(art), cy = S.feet[i].y + S.chip.dy;
      F.chip(cOn, { x, y: cy, r: S.chip.r, sign: 1, state: 'on' });
      F.chip(cOff, { x, y: cy, r: S.chip.r, sign: 1, state: 'off' });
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

    // ---- Direct stage labels: the marrow's in one row over their subjects; the blood's and the body cells' in a column
    // beside the first receptor, in the order of what stands there (non-interactive, so that the hit pads below answer)
    const labs = g(root, { 'pointer-events': 'none' });
    const Lref = {}, tags = F.labelBatch();
    const topLabsG = compact ? g(labs) : null, tociG = g(labs), markLabs = topLabsG || labs;
    const ctTop = pair.a.edge(compact ? -40 : -84).slice(0, 2), caTop = pair.b.edge(compact ? 212 : -96).slice(0, 2);
    const cd8Text = tone('cd8').text, macText = tone('macrophage').text;
    if (!compact) {
      Lref.cancer = tags.add(labs, { x: X.ca, y: topY, name: tablet ? 'Cancer' : 'Cancer cell', fill: tone('cancer').text, to: caTop });
      Lref.carActive = tags.add(labs, { x: X.ct, y: topY, name: tablet ? 'CAR-T' : 'CAR-T cell', gloss: ['kills & divides'], fill: cd8Text, to: ctTop });
      Lref.noCancer = F.text(labs, X.none[0], X.none[1], 'No live cancer left', 'fk-name', { anchor: 'middle', fill: INK.type2 });
      Lref.sig = tags.add(labs, { x: X.sig, y: topY, name: 'IFN-γ, TNF', gloss: ['from CAR-T'], fill: cd8Text, to: [S.sig.anchor[0], S.sig.anchor[1] - S.sigR] });
      Lref.mac = tags.add(labs, { x: X.mac, y: topY, anchor: 'middle', name: 'Macrophage', gloss: ['patient’s own'], fill: macText, to: macTops.big });
      const [y1, , y3, y4] = X.rows;
      Lref.il6 = tags.add(labs, { x: X.col, y: y1, name: 'IL-6', gloss: ['from macrophages'], fill: macText, from: [X.col + 32, y1 - 5], to: [S.il6At[0] - S.il6R, S.il6At[1]] });
      Lref.rc = tags.add(labs, { x: X.col, y: y3, name: 'IL-6 receptors', gloss: ['4/5 bound'], fill: INK.type, to: rcFlank });
      const [gx, gy] = S.partner;
      Lref.partner = tags.add(labs, { x: gx, y: gy, gloss: ['gp130'], ...(tablet ? {} : { from: [gx - 3, gy - 4.5], to: inFrame(S, MID, [4.6, 4]) }) });
      Lref.sigLab = tags.add(labs, { x: X.col, y: y4, name: 'Cell signal', gloss: ['4/5 on'], fill: INK.type, to: [S.recX[0] - S.chip.r, S.feet[0].y + S.chip.dy] });
    } else {
      Lref.cancer = tags.add(topLabsG, { x: 22, y: 131, name: 'Cancer', fill: tone('cancer').text, to: caTop });
      Lref.carActive = tags.add(topLabsG, { x: 306, y: 131, anchor: 'end', name: 'CAR-T', gloss: ['kills'], fill: cd8Text, to: ctTop });
      Lref.noCancer = F.text(labs, 236, 195, 'No live cancer left', 'fk-name', { anchor: 'middle', fill: INK.type2 });
      Lref.sig = tags.add(topLabsG, { x: 122, y: 195, anchor: 'end', name: 'IFN-γ, TNF', fill: cd8Text, to: [S.sig.anchor[0] - S.sigR * 1.6, S.sig.anchor[1]] });
      Lref.mac = tags.add(labs, { x: 22, y: 218, name: 'Macrophage', gloss: ['patient’s own'], fill: macText, to: macTops.big });
      Lref.il6 = tags.add(labs, { x: 234, y: 241, anchor: 'middle', name: 'IL-6', fill: macText, to: [S.il6At[0], S.il6At[1] - S.il6R] });
      Lref.il6Trace = tags.add(labs, { x: 237, y: 229, anchor: 'middle', name: 'IL-6', gloss: ['only a trace'], fill: macText, to: [S.il6At[0], S.il6At[1] - S.il6R] });
      Lref.rc = null;
      Lref.partner = F.text(labs, 310, P.y + P.h + 15, 'gray chain: gp130', 'fk-ctx', { anchor: 'end', fill: INK.type2 });
      Lref.status = F.text(labs, 164, 512, '4/5 IL-6 receptors bound · signal 4/5 on', 'fk-ctx fk-num', { anchor: 'middle', fill: INK.type2 });
    }

    tags.end();
    const charts = buildCharts(root, S);
    // what the drifting molecules keep off
    const boxes = [Lref.il6, Lref.mac, Lref.rc, compact ? null : Lref.partner].filter(Boolean).map((l) => boxOf(l.box));
    boxes.push(cb.anchor ? [cb.x - 54, cb.y - 14, cb.x + 4, cb.y + 5] : [cb.x - 4, cb.y - 14, cb.x + 56, cb.y + 5]);
    // beside the first receptor stand the names of the blood's things, and nothing else
    const column = compact ? [] : [[P.x, S.il6At[1] + S.il6R * 2, S.recX[0] - S.s * 6.6, S.faceY]];
    const leadSegs = [leadOf(Lref.il6, S.il6At, 3), ...(Lref.rc ? [leadOf(Lref.rc, rcFlank, 3)] : [])];
    const cellCircles = [
      [hc.x, hc.y, hc.r + 9], [pair.a.x, pair.a.y, S.heroCt.r + 9], [S.divCt.x, S.divCt.y, S.divCt.r * 1.5],
      ...(S.sec ? [[S.sec.ca[0], S.sec.ca[1], S.sec.ca[2] + 6]] : []),
      ...S.cancers.map(([x, y]) => [x, y, S.caR + 6]), ...S.carTs.map(([x, y]) => [x, y, S.ctR + 6]), ...S.apops.map(([x, y]) => [x, y, S.apR + 3]),
      ...S.restCts.map((c) => [c.x, c.y, c.r + 6]),
    ];
    // Keep-out uses individual visible label elements (not the full `labs` wrapper!) so naming cards stay local
    const labelNodes = Object.values(Lref).map((v) => v?.grp || v).filter(Boolean);
    keepOut.push(clk.grp, ...stamps, headEl, ...capNodes, ...labelNodes, ...charts.textEls);

    V = {
      S, root, cues, cr, agents: [], clk, headEl,
      sigCueG, il6CueG, sigAnchorG, il6AnchorG, pairG, loneCa, recRingG, secPairG, divCtG, early, cleared, restCtNodes,
      macTiers, macTops, rcFree, rcBound, rcQuiet, drug, drugIggs, bounceNodes, chipsOn, chipsOff, Lref, charts, keepOut,
      bloodNames: [capBlood, tociG], boxes, column, leadSegs, cellCircles, drugRings, drugCircles, drugSegs, tociBox, tociSegs,
    };
    prevRegime = '';
    prevBlocked = false;
    prevHasSig = false;
    prevHasIl6 = false;
    prevBound = -1;
    prevMacTier = 'big';
    lastSigKey = '';
    lastIl6Key = '';
    prevDay = -1;
    drawing = true;
    render(true);
    drawing = false;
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
    const { S, Lref } = V;
    const compact = S.name === 'compact';
    const M = model(t, burden, tb);
    const blocked = tb != null && t >= tb;
    const isHigh = burden === 'high';
    const clearDay = isHigh ? 11.8 : 10.6;
    const regime = t < 0.8 ? 'early' : (t >= clearDay ? 'cleared' : 'active');
    const isEarly = regime === 'early';
    const isActive = regime === 'active';
    const isCleared = regime === 'cleared';
    const hasSig = isActive && t >= 1.1;
    const hasIl6 = isActive && M.L >= IL6_ON;
    const traceIl6 = !hasIl6 && (isCleared || (t > PEAK_DAY(burden) && M.L < IL6_ON));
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
    for (const k of ['quiet', 'mid', 'big']) V.macTiers[k](macTier === k);
    if (macTier !== prevMacTier) {
      prevMacTier = macTier;
      Lref.mac.retarget(V.macTops[macTier], { via: compact && macTier === 'quiet' ? [[137, 213]] : [] });
      drewPart = true;
    }

    // Total live cancer & CAR-T targets (counting SVG hero/sec/div against totals so counts never jump)
    const targetCt = isEarly ? S.d0Cts.length : carTCountFor(S, M.logC);
    let targetCa = 0;
    if (!isCleared) {
      const maxCa = Math.min(S.caTotal[burden], 1 + S.cancers.length);
      const d9Ca = Math.min(S.caD9[burden], maxCa);
      if (t <= STILL_DAY) {
        const frac = sm((t - 1.4) / (STILL_DAY - 1.4));
        targetCa = Math.round(maxCa + (d9Ca - maxCa) * frac);
      } else {
        const frac = sm((t - STILL_DAY) / (clearDay - STILL_DAY));
        targetCa = Math.max(1, Math.round(d9Ca * (1 - frac)));
      }
    }
    const showSec = isActive && isHigh && !!S.sec && t <= 10.6 && targetCa >= 2 && targetCt >= 2;
    const svgBaseCt = isActive ? (1 + (showSec ? 1 : 0)) : 0;
    const showDiv = isActive && isHigh && t >= 2.8 && t <= 10.2 && targetCt >= svgBaseCt + 1 && targetCt > S.d0Cts.length;

    // Foreground cell groups
    setAutoAlpha(V.pairG, isActive ? 1 : 0);
    V.loneCa(isEarly);
    setAutoAlpha(V.recRingG, isActive && t >= 1.0 ? 1 : 0);
    setAutoAlpha(V.secPairG, showSec ? 1 : 0);
    setAutoAlpha(V.divCtG, showDiv ? 1 : 0);
    V.early(isEarly);
    V.cleared(isCleared);
    if (isCleared) V.restCtNodes.forEach((n, idx) => setAutoAlpha(n, idx < targetCt ? 1 : 0));

    // Flow cues & molecule anchors (keep sigAnchorG tappable on compact)
    setAutoAlpha(V.sigCueG, hasSig ? 1 : 0);
    setAutoAlpha(V.sigAnchorG, hasSig ? 1 : 0);
    if (V.il6CueG) setAutoAlpha(V.il6CueG, hasIl6 ? 1 : 0);
    setAutoAlpha(V.il6AnchorG, hasIl6 ? 1 : traceIl6 ? 0.6 : 0);

    // Receptors: quieter while nothing reaches them, else empty or holding IL-6; the cells' signal chips
    const quietRow = isEarly || (isCleared && !blocked);
    V.rcQuiet(quietRow);
    const boundSet = new Set(BOUND_ORDER.slice(0, nBound));
    for (let i = 0; i < N_REC; i++) {
      const on = boundSet.has(i);
      V.rcFree[i](!quietRow && !on);
      V.rcBound[i](!quietRow && on);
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

    // Tocilizumab antibodies (come down onto their seats when given mid-run; snap under reduced motion)
    const newlyBlocked = blocked && !prevBlocked;
    V.drug(blocked);
    if (newlyBlocked && !snap && !ctx.reducedMotion && ctx.visible) {
      activeDockTw?.kill();
      activeDockTw = gsap.fromTo(V.drugIggs,
        { attr: { transform: `translate(0,${fx(-S.s * 6)})` }, opacity: 0.2 },
        { attr: { transform: 'translate(0,0)' }, opacity: 1, duration: 0.52, stagger: 0.04, ease: F.EASE.move },
      );
    }

    // IL-6 turned away (shown when blocked and active IL-6 present)
    V.bounceNodes.forEach((node) => setAutoAlpha(node, blocked && hasIl6 ? 1 : 0));

    // Labels visibility & dynamic glosses
    setAutoAlpha(Lref.cancer.grp, isCleared ? 0 : 1);
    setAutoAlpha(Lref.carActive.grp, isActive ? 1 : 0);
    setAutoAlpha(Lref.noCancer, isCleared ? 1 : 0);
    showSigName(hasSig);
    setGloss(Lref.carActive, blocked ? 'still killing' : (compact ? 'kills' : 'kills & divides'));
    setGloss(Lref.mac, macTier === 'quiet' ? 'patient’s own; quiet' : 'patient’s own');

    setAutoAlpha(Lref.il6.grp, hasIl6 || (traceIl6 && !compact) ? 1 : 0);
    if (compact) setAutoAlpha(Lref.il6Trace.grp, traceIl6 ? 1 : 0);
    if (!compact) setGloss(Lref.il6, traceIl6 ? 'only a trace' : blocked
      ? (M.Lfree >= 0.30 ? 'unbound; higher' : 'from macrophages')
      : (M.L < 0.30 ? 'small amount' : 'from macrophages'));

    const sigWord = nBound > 0 ? `${nBound}/${N_REC} on` : 'all off';
    if (!compact) {
      setGloss(Lref.rc, blocked ? `${N_REC}/${N_REC} blocked` : `${nBound}/${N_REC} bound`);
      setGloss(Lref.sigLab, sigWord);
      Lref.sigLab.grp.querySelector('.fk-gloss').style.fill = nBound > 0 ? ROLE.go.text : INK.type2;
    } else {
      Lref.status.textContent = blocked
        ? `${N_REC}/${N_REC} IL-6 receptors blocked · signal all off`
        : `${nBound}/${N_REC} IL-6 receptors bound · signal ${sigWord}`;
      Lref.status.style.fill = blocked ? ROLE.drug.text : (nBound > 0 ? ROLE.go.text : INK.type2);
    }

    // ---- Canvas crowd (background cells + cytokines)
    const agents = [], put = (kind, [x, y, dir], e, v = 0) => agents.push({ kind, x, y, e, v, dir });
    if (isCleared) {
      S.apopD14.slice(0, S.apop[burden]).forEach((a, i) => put('apop', a, 0.4, i % 2));
      S.rests.slice(0, Math.max(0, targetCt - V.restCtNodes.length)).forEach((c, i) => put('carTRest', c, 1, i % 3));
    } else {
      S.cancers.slice(0, Math.max(0, targetCa - 1 - (showSec ? 1 : 0))).forEach((c, i) => put('cancer', c, 1, i % 5));
      if (t >= 2.0) S.apops.slice(0, S.apop[burden]).forEach((a, i) => put('apop', a, 0.6, i % 2));
      if (isActive) S.carTs.slice(0, Math.max(0, targetCt - svgBaseCt - (showDiv ? 1 : 0))).forEach((c, i) => put(t < 2.2 ? 'carTRest' : 'carT', c, 1, c[3] ?? i % 3));
    }

    // Molecules: laid once for a state (IL-6 is one burden-independent pool, shown in proportion to M.Lfree)
    const sigKey = `${S.name}|${isActive ? 'active' : 'off'}|${burden}`;
    if (sigKey !== lastSigKey) {
      lastSigKey = sigKey;
      cachedSig = isActive ? seedSignals(S, S.sig.n[burden], { boxes: [], segs: [], circles: [] }) : [];
    }
    const il6Key = `${S.name}|${isCleared ? 'cleared' : 'active'}|${blocked ? 1 : 0}`;
    if (il6Key !== lastIl6Key) {
      lastIl6Key = il6Key;
      il6Keep = keepOff(S, V, { blocked, quiet: isCleared });
      cachedIl6 = il6Pool(S, isCleared ? S.il6D14 : S.il6Pool, il6Keep, { blocked, quiet: isCleared });
    }

    const drift = loop.playing && !ctx.reducedMotion;
    if (hasSig) {
      const sigFrac = t < 2.4 ? sm((t - 1.0) / 1.4) : (t > clearDay - 1.2 ? 1 - sm((t - (clearDay - 1.2)) / 1.2) : 1);
      cachedSig.slice(0, Math.round(cachedSig.length * sigFrac)).forEach((p) => {
        const jx = drift ? Math.cos(livePhase * 2.1 + p.phase) * 2 : 0;
        const jy = drift ? Math.sin(livePhase * 1.9 + p.phase) * 1.6 : 0;
        agents.push({ kind: p.kind, x: p.x + jx, y: p.y + jy, e: 2 });
      });
    }
    if (hasIl6 || traceIl6) {
      for (const p of cachedIl6(hasIl6 ? Math.round(S.il6Pool * clamp(M.Lfree / IL6_PEAK_FREE, 0, 1)) : S.il6D14)) {
        let { x, y } = p;
        if (drift && p.through) y += Math.sin(livePhase * 2.4 + p.phase) * 2.6;
        else if (drift) {
          const px = x + Math.cos(livePhase * 1.7 + p.phase * 1.3) * 2, py = y + Math.sin(livePhase * 2.4 + p.phase) * 2.6;
          if (clear(px, py, S.il6R + 0.5, il6Keep(y))) { x = px; y = py; }
        }
        agents.push({ kind: 'il6', x, y, v: p.v, e: hasIl6 ? 2 : 0.5 });
      }
    }

    V.agents = agents;
    drawCrowd();

    // Update stacked charts
    V.charts.update(t, burden, tb, M);

    // Sync namer keyboard stops & hitpads whenever visibility regime, block, or cytokine anchors change
    if (regime !== prevRegime || blocked !== prevBlocked || hasSig !== prevHasSig || hasIl6 !== prevHasIl6 || nBound !== prevBound || drewPart) {
      prevRegime = regime;
      prevBlocked = blocked;
      prevHasSig = hasSig;
      prevHasIl6 = hasIl6;
      drewPart = false;
      if (!drawing) names.sync();
    }
    prevBound = nBound;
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
