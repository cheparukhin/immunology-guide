// ch10-journey · Figure 10.2 "Vein to vein", on the Focus kit (assets/js/focus/).
//
// ONE idea: autologous CAR-T is a manufacturing process wrapped around one person (as little as
// three weeks from blood draw to infusion, typically four to seven), and the living drug's real
// expansion happens inside the patient, not in the factory.
//
// Persistent top rail (HOME / HOSPITAL / FACILITY, shared linear days −21..28, plus // years in step 9)
// and monotonic in-stage F.clock frame one open Focus scene directly on the cream plate:
//   1  Day −21       Hospital · leukapheresis (loupe on mixed white cells: CD8/CD4 + CD19+ B, NK, monocyte)
//   2  Day −20       Facility · separation & bead activation (resting resist uptake; activated take it in)
//   3  Day −18       Facility · gene transfer (disabled viral vector inserts CAR gene into DNA; partial uptake)
//   4  Days −17..−6  Facility · expansion, freeze first, sample-tested before release (6/12 CAR+; toggle: 1/12 & shortfall)
//   5  Days −6..−3   Hospital · frozen bag confirmed stored first, only then Flu/Cy lymphodepletion (toggle: risk band)
//   6  Days −2..−1   Hospital · washout pause (same cold store & vessel held; the chemo bags empty, the last of it clears)
//   7  Day 0         Hospital · thaw at 37 °C & brief infusion (one small bag, 10–100 mL, 10⁷–10⁸ cells)
//   8  Days 1..14    Hospital · in the bone marrow (kill, CAR inheritance on division, + activating signal; log chart ×100+)
//   9  Day 14+       Home, but for the check on Day 28; years later (scarce waning CAR-T, returning CD19+ B cells in the
//                    same marrow; compressed chart, solid B-cell line)
//
// Captions live in content/drafts/10-cell-therapy.md (ctx.steps). Hover, tap or keyboard names
// key entities via F.namer(). Nothing moves on its own (no ctx.ambient); reduced motion lands on
// end states.
//
// The same bag of cells runs through the whole story and is drawn by one function: mixed white cells when it is
// collected and shipped, CAR T cells when it is frozen, thawed and infused. The cells are the kit's; the things of the
// clinic (the patient, the cell separator, the bags, box, cold store and bath) are drawn here, in the kit's hand.
import * as F from '../focus/index.js';
import { lateSteps } from './shared/late.js';
import {
  C, MARK, scale, chartRoot, axis, pathD, marker, band, threshold, axisBreak,
} from './shared/chart.js';

const { el, g, fx, polar, circleD, rrect, polyD, INK, PEN, PALETTE, ROLE, MOL, I, tone, ramp, mix, textOn } = F;

const ID = 'ch10-journey';
const NOTE = 'This example is a fast one. Measured medians run from about a month to seven weeks, depending on the product.';
const MINUS = '−';
const YEARS3 = 1095;

// ------------------------------------------------------------------ layouts (1 unit = 1 CSS px; literal for build)
const LAYOUTS = {
  desktop: { w: 1152, h: 660 },
  tablet: { w: 600, h: 738 },
  compact: { w: 328, h: 776 },
};

// ------------------------------------------------------------------ palette inks (zero hex literals)
const CD8_TX = tone('cd8').text;
const CD8_LN = tone('cd8').line;
const CAN_TX = tone('cancer').text;
const CAN_LN = tone('cancer').line;
const BC_LN = tone('bCell').text; // darkened ochre >= 4.6:1 on plate
const GO_ON_FIELD = textOn(ROLE.go.line, F.GROUND.marrow, 4.6);
const WARN_AMBER = { lit: mix(PALETTE.danger, INK.paper, 0.56), bar: ROLE.gold.line, ink: ROLE.gold.text };
const WARN_BG = mix(PALETTE.danger, INK.paper, 0.58);
// the washes of the clinic's things, each { lit, sh } from a tone of the kit: a set's wash and its shade, let down with paper
const pale = (set, a, b) => ({ lit: mix(set.base, INK.paper, a), sh: mix(set.deep, INK.paper, b) });
const LYMPH_R = ramp('lymph');
// metal, enamel, clear film, foam in section, upholstery
const STEEL = pale(MOL.linker, 0.66, 0.34), STEEL_D = pale(MOL.linker, 0.12, 0), CASE = pale(MOL.b2m, 0.6, 0.3), FOAM = pale(MOL.section, 0.35, 0.1), PAD = pale(F.COLLAGEN, 0.1, 0.2);
const FILM = { lit: mix(INK.white, INK.paper, 0.35), sh: mix(MOL.b2m.base, INK.paper, 0.35) };
const SCREEN = { lit: mix(MOL.linker.paper, INK.paper, 0.1), sh: MOL.linker.paper }, TRACE = MOL.linker.deep;
// the patient
const SKIN = pale(F.MUSCLE, 0.46, 0.3), HAIR = { lit: mix(F.MUSCLE.core, F.MUSCLE.deep, 0.25), sh: mix(F.MUSCLE.core, PEN, 0.3) };
const SHIRT = pale(MOL.linker, 0.8, 0.5), TROUSER = pale(MOL.linker, 0.4, 0.22), TROUSER_D = pale(MOL.linker, 0.24, 0.1), SHOE = { lit: mix(PEN, INK.paper, 0.42), sh: mix(PEN, INK.paper, 0.22) };
// cold: ice, the space it chills, water
const ICE = { lit: mix(LYMPH_R.body, LYMPH_R.mid, 0.35), sh: mix(LYMPH_R.body, LYMPH_R.mid, 0.75) }, COLD = { lit: mix(LYMPH_R.wash, INK.white, 0.35), sh: LYMPH_R.wash }, WATER = { lit: mix(LYMPH_R.wash, LYMPH_R.body, 0.45), sh: LYMPH_R.mid };
// what runs in the lines and fills the bags: blood on its way out, the red cells and plasma that go back (a step darker), white cells in plasma, CAR T cells, culture medium, chemotherapy
const RBC = ramp('rbc'), BLOOD_OUT = { lit: RBC.mid, sh: RBC.rim }, BLOOD_BACK = { lit: mix(RBC.mid, RBC.rim, 0.62), sh: mix(RBC.rim, PEN, 0.35) };
const PLASMA = { lit: mix(PALETTE.danger, INK.paper, 0.5), sh: mix(F.BLOOD.base, PALETTE.danger, 0.45) };
const WHITE_FLUID = { lit: mix(mix(PLASMA.lit, F.BLOOD.paper, 0.55), INK.paper, 0.3), sh: mix(mix(PLASMA.sh, F.BLOOD.base, 0.4), INK.paper, 0.35) };
const CART = { lit: tone('cd8').lit, sh: tone('cd8').sh }, MEDIUM = { lit: mix(F.BLOOD.paper, INK.paper, 0.62), sh: mix(F.BLOOD.base, INK.paper, 0.72) };
const CHEMO = { lit: mix(ROLE.drug.lit, INK.paper, 0.22), sh: ROLE.drug.sh };
// the cells in a bag, as grains
const LEUKO = ['cd8', 'cd4', 'nk', 'cd8', 'bCell', 'macrophage'].map((k) => tone(k).nuc), CART_C = [tone('cd8').nuc];
// the bead, and the vector: slate, not the vermilion of a live virus
const BEAD = { lit: mix(MOL.self.base, INK.paper, 0.18), sh: MOL.self.deep }, CAPSID = pale(MOL.linker, 0.5, 0.25);
const VECTOR = { ...tone('platelet'), lit: mix(MOL.linker.base, INK.paper, 0.55), sh: mix(MOL.linker.base, INK.paper, 0.25), line: MOL.linker.core, nuc: mix(MOL.linker.base, INK.paper, 0.12), nucSh: MOL.linker.deep, ink: PEN };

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

// ------------------------------------------------------------------ scoped CSS (zero hex literals)
const CSS = `
[data-figure="${ID}"] .jr-note { margin: -0.15rem 0 0.7rem; font: 450 14px/1.5 var(--font-ui); color: var(--ink-2); max-width: 64ch; text-wrap: pretty; }
[data-figure="${ID}"] .jr-note small { display: block; margin-top: 2px; font-size: 12px; color: var(--ink-3); }
[data-figure="${ID}"] .jr-note a { color: inherit; text-decoration: underline; text-decoration-color: var(--rule-strong, var(--rule)); text-underline-offset: 2px; }
[data-figure="${ID}"] .fk-svg { touch-action: pan-y; }
[data-figure="${ID}"] .jr-it { font-style: italic; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ================================================================== THINGS OF THE CLINIC
// Drawn as the kit draws a cell: a wash, one shade on the side away from the light, and the pen's swelling contour. Each
// takes its place and size in stage units and draws at them, so that the line keeps its weight at every width.

const at = (x, y, s) => (pts) => pts.map(([u, v]) => [x + u * s, y + v * s]);
/** a closed outline through points (a point given twice is a corner) */
const through = (pts, t = 0.5) => I.toD(I.spline(pts, true, t), 2);
/** a straight-sided outline with soft corners */
const cut = (pts, r) => F.roundedD(pts, r);
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** a drawn thing: the contour is an ink copy under the wash, moved a little away from the light, as solid() draws it */
function thing(p, d, t, { lw = 1.3, depth = 4, ink = PEN } = {}) {
  const grp = g(p), off = fx(lw * 0.36);
  if (lw) el('path', { d, fill: ink, stroke: ink, 'stroke-width': lw * 1.15, 'stroke-linejoin': 'round', transform: `translate(${off},${off})`, class: 'fk-pen' }, grp);
  el('path', { d, fill: t.lit }, grp);
  if (depth > 1.2) el('path', { d: I.halfTone(I.parse(d), I.LIGHT, depth), fill: t.sh, 'fill-rule': 'evenodd' }, grp);
  return grp;
}
/** a line of the pen that lifts off at its end */
const penLine = (p, pts, w = 1, color = PEN, w1 = w * 0.45) => el('path', { d: I.stroke(I.spline(pts, false), w, w1), fill: color }, p);
/** a straight tube through points */
const rod = (p, pts, t, w) => tube(p, polyD(pts), t, w);
const D3 = (pts, X, Y) => through(pts.map(([u, v]) => [X(u), Y(v)]));
/** the ground under a thing that stands: one stroke */
const standLine = (p, x0, x1, y) => penLine(p, [[x0, y], [(x0 + x1) / 2, y + 0.4], [x1, y]], 1.5, INK.lead, 0.8);
/** a tube along a path: cased in the pen's ink, what runs in it, and its light */
function tube(p, d, fluid, w = 3) {
  const a = { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp = g(p);
  el('path', { ...a, stroke: mix(fluid.sh, PEN, 0.62), 'stroke-width': w + 1.7 }, grp);
  el('path', { ...a, stroke: fluid.lit, 'stroke-width': w }, grp);
  return grp;
}

/** a person in a treatment chair, seen from the side: (x, y) is the hip, s the scale (the floor is 100 s below it) */
function patient(p, { x, y, s = 1 } = {}) {
  const grp = g(p, { class: 'jr-patient' }), P = at(x, y, s), lw = Math.max(1, 1.35 * Math.sqrt(s)), dp = 6.6 * s;
  const D = (pts, t) => through(P(pts), t), L = (pts, w = 0.9) => penLine(grp, P(pts), Math.max(0.7, w * Math.sqrt(s)), mix(PEN, SKIN.sh, 0.2));
  const bar = (pts, w) => tube(grp, I.toD(I.spline(P(pts), false), 2), STEEL, w * s);
  // the chair: its frame, back and seat
  bar([[-34, 40], [-38, 70], [-46, 94]], 4.2); bar([[82, 40], [84, 70], [90, 94]], 4.2); bar([[-40, 74], [24, 77], [85, 74]], 3);
  for (const cx of [-47, 91]) thing(grp, circleD(...P([[cx, 95]])[0], 5 * s), STEEL_D, { lw: lw * 0.8, depth: 2.4 * s });
  thing(grp, D([[-58, -188], [-46, -182], [-45, -152], [-53, -98], [-45, -58], [-31, -12], [-29, 28], [-40, 36], [-58, 32], [-70, -8], [-82, -62], [-87, -116], [-84, -164], [-74, -186]]), PAD, { lw, depth: dp });
  L([[-83, -146], [-66, -141], [-50, -143]]); L([[-85, -92], [-70, -86], [-54, -88]]); L([[-73, -34], [-58, -29], [-40, -32]]);
  // the far leg, a step ahead; the seat; the near leg, its shoe on the floor
  thing(grp, D([[20, -20], [70, -28], [108, -28], [126, -17], [131, 2], [138, 42], [145, 84], [127, 85], [114, 44], [100, 16], [60, 14], [22, 14]]), TROUSER_D, { lw: lw * 0.9, depth: dp * 0.6 });
  thing(grp, D([[128, 79], [136, 76.5], [144, 76.5], [151, 83], [164, 88.5], [170, 94.5], [166, 99.4], [148, 100], [130, 99.6], [126.5, 90]]), SHOE, { lw: lw * 0.9, depth: dp * 0.4 });
  thing(grp, D([[-30, 14], [-29, 38], [-20, 43], [84, 43], [94, 38], [96, 24], [88, 15], [30, 13]], 0.42), PAD, { lw, depth: dp * 0.8 });
  thing(grp, D([[-22, -14], [6, -23], [52, -26], [90, -26], [106, -18], [111, -2], [111, 30], [112, 84], [95, 86], [88, 44], [80, 20], [50, 17], [6, 18], [-20, 14]]), TROUSER, { lw, depth: dp });
  L([[80, 18], [90, 8], [95, -6]]); L([[30, 16], [44, 6], [52, -8]], 0.7);
  thing(grp, D([[95, 79], [104, 76.5], [112, 76.5], [119, 83], [132, 88.5], [139, 94.5], [135, 100], [116, 100.6], [97, 100.2], [93.5, 90]]), SHOE, { lw, depth: dp * 0.5 });
  // neck, shirt, head
  thing(grp, D([[-41, -132], [-20, -131], [-15, -122], [-12, -104], [-30, -100], [-44, -110]]), SKIN, { lw: lw * 0.9, depth: dp * 0.9 });
  thing(grp, D([[-42, -120], [-52, -108], [-53, -90], [-45, -60], [-35, -28], [-29, 0], [-16, 9], [8, 6], [20, -6], [17, -28], [12, -50], [6, -70], [0, -90], [-8, -106], [-15, -114], [-28, -107]]), SHIRT, { lw, depth: dp });
  thing(grp, D([[-37, -126], [-44, -138], [-47, -150], [-44, -164], [-32, -173], [-18, -172], [-9.5, -163], [-8, -155.5], [-7, -151.5], [-2.2, -145.6], [-4.8, -142.6], [-4.4, -138.8], [-6, -135.8], [-5.4, -131], [-9, -125.6], [-20, -124], [-28, -120]], 0.46), SKIN, { lw, depth: dp * 0.7 });
  thing(grp, D([[-12, -167], [-17, -175], [-31, -178.5], [-45, -171], [-51.5, -155], [-47.5, -138], [-41, -128], [-36.4, -129], [-35, -138], [-33, -146.5], [-27, -152], [-22, -161]], 0.48), HAIR, { lw: lw * 0.8, depth: dp * 0.9 });
  thing(grp, D([[-32, -149.5], [-27, -150.5], [-25, -145.5], [-27.6, -139.6], [-31.4, -140.4]]), SKIN, { lw: lw * 0.6, depth: 0 });
  L([[-16.5, -152.4], [-13.4, -150.6], [-10.6, -151.4]]);          // the lid, closed
  // the near armrest, and the arm lying on it
  bar([[70, -26], [68, -4], [62, 26]], 4.2);
  thing(grp, D([[-14, -39], [-20, -33], [-14, -26], [40, -25], [88, -25], [95, -32], [88, -39], [40, -39]], 0.42), PAD, { lw, depth: dp * 0.5 });
  thing(grp, D([[-10, -66], [4, -61], [18, -59], [38, -60], [56, -58], [66, -60], [78, -58], [90, -52], [92, -47], [84, -44.5], [70, -46], [58, -45], [38, -41], [14, -38.5], [-4, -38], [-18, -44], [-24, -56], [-20, -64]]), SKIN, { lw, depth: dp * 0.7 });
  L([[91, -50], [82, -51.5], [73, -51]], 0.8); L([[4, -61], [1, -56], [3, -51]], 0.7);
  thing(grp, D([[-38, -114], [-26, -111], [-15, -95], [-3, -69], [-2, -64], [-8, -58], [-20, -53], [-26, -55], [-36, -76], [-47, -98], [-46, -109]]), SHIRT, { lw, depth: dp * 0.9 });
  L([[-6, -66], [-15, -60], [-25, -58]], 0.7); L([[-40, -40], [-24, -36], [-10, -24]], 0.7);
  // the dressing over the line's entry
  const [ax, ay] = P([[44, -59]])[0];
  thing(grp, cut(at(ax, ay, s)([[-10, -5], [10, -4], [9.4, 5.6], [-10.4, 5]]), 2.4 * s), { lit: INK.white, sh: INK.paper }, { lw: lw * 0.75, depth: 0 });
  return { grp, arm: [ax, ay], floor: y + 100 * s };
}

/**
 * A blood cell separator: a cabinet on castors, a screen on its deck, three roller pumps, and behind a round window its
 * centrifuge bowl, where the spinning blood lies in rings: red cells outermost, a thin ring of white cells, plasma inside.
 * (x, y) is the middle of its foot, on the floor.
 */
function separator(p, { x, y, s = 1, hook = 0 } = {}) {
  const grp = g(p, { class: 'jr-separator' }), P = at(x, y, s), lw = Math.max(1, 1.35 * Math.sqrt(s)), dp = 7 * s, c = (u, v) => P([[u, v]])[0], blood = RBC;
  let hung = null;
  if (hook) {   // the pole at its side, and the hook a bag hangs from
    tube(grp, `M${fx(c(52, -30)[0])},${fx(c(52, -30)[1])}L${c(52, -252).map(fx)}Q${c(52, -260).map(fx)} ${c(60, -260).map(fx)}L${c(52 + hook, -260).map(fx)}L${c(52 + hook, -250).map(fx)}`, STEEL, 3.6 * s);
    hung = c(52 + hook, -248);
  }
  for (const u of [-46, 46]) thing(grp, circleD(...c(u, -6), 6 * s), STEEL_D, { lw: lw * 0.8, depth: 2.4 * s });
  // the screen on its neck
  thing(grp, cut(P([[-9, -182], [9, -182], [11, -164], [-11, -164]]), 2 * s), STEEL, { lw: lw * 0.9, depth: dp * 0.4 });
  thing(grp, cut(P([[-47, -236], [45, -236], [49, -180], [-51, -180]]), 7 * s), CASE, { lw, depth: dp * 0.7 });
  thing(grp, cut(P([[-40, -229], [38, -229], [41, -188], [-43, -188]]), 3.5 * s), SCREEN, { lw: lw * 0.7, depth: 0 });
  for (const [v, a] of [[-218, 3], [-208, -2], [-198, 2]]) penLine(grp, P([[-36, v], [-24, v - a], [-10, v + a], [6, v - a * 0.6]]), Math.max(0.8, 1.2 * s), TRACE, Math.max(0.8, 1.2 * s));
  for (const [i, k] of [[0, 0.9], [1, 0.55], [2, 0.75]]) { const [bx, by] = c(18 + i * 7, -194); el('rect', { x: bx, y: by - 26 * s * k, width: 4 * s, height: 26 * s * k, fill: TRACE }, grp); }
  // the cabinet, its deck forward of the panel
  thing(grp, cut(P([[-60, -170], [60, -170], [64, -12], [-64, -12]]), 11 * s), CASE, { lw, depth: dp });
  penLine(grp, P([[-61, -108], [0, -107], [61, -108]]), Math.max(0.7, 0.9 * s), mix(PEN, CASE.sh, 0.35), Math.max(0.6, 0.7 * s));
  // three roller pumps, the line looped round each
  for (const [i, u] of [[0, -36], [1, 0], [2, 36]]) {
    const [cx, cy] = c(u, -138);
    el('path', { d: `M${c(u - 13, -110).map(fx)}V${fx(cy)}A${fx(13 * s)},${fx(13 * s)} 0 0 1 ${fx(cx + 13 * s)},${fx(cy)}V${fx(c(0, -110)[1])}`, fill: 'none', stroke: mix([blood.mid, PALETTE.danger, blood.mid][i], PEN, 0.28), 'stroke-width': Math.max(1.6, 3 * s) }, grp);
    thing(grp, circleD(cx, cy, 10.5 * s), STEEL, { lw: lw * 0.8, depth: dp * 0.45 });
    for (let k = 0; k < 3; k++) { const [rx, ry] = polar(cx, cy, 6 * s, k * 120 + i * 40 - 90); el('circle', { cx: rx, cy: ry, r: 2.6 * s, fill: STEEL_D.sh }, grp); }
  }
  // the bowl behind its window
  const [bx, by] = c(0, -60), R = 41 * s, ring = (r, fill) => el('path', { d: I.toD(I.polar(bx, by, (a) => r * (1 + 0.012 * Math.sin(3 * a + r)), 20), 2), fill }, grp);
  thing(grp, circleD(bx, by, R + 5.5 * s), STEEL, { lw, depth: dp * 0.6 });
  ring(R, mix(blood.mid, PEN, 0.12));
  ring(R * 0.9, mix(blood.mid, blood.body, 0.25));
  ring(R * 0.69, INK.paper);
  ring(R * 0.53, PLASMA.lit);
  const N = s > 0.75 ? 22 : 14;
  for (let k = 0; k < N; k++) { const [wx, wy] = polar(bx, by, R * (0.61 + 0.018 * Math.sin(k * 2.3)), (k * 360) / N); el('circle', { cx: wx, cy: wy, r: Math.max(1.05, R * 0.052), fill: [tone('cd8').nuc, tone('cd4').nuc, tone('cd8').nuc, tone('nk').nuc, tone('cd4').nuc, tone('bCell').nuc][k % 6] }, grp); }
  // which way it turns: three strokes in the outer ring, each gathering weight as it goes
  for (const a0 of [205, 325, 85]) penLine(grp, Array.from({ length: 6 }, (_, k) => polar(bx, by, R * 0.8, a0 + 11 * k)), Math.max(0.5, 0.6 * s), mix(blood.body, INK.paper, 0.3), Math.max(1.5, 2.6 * s));
  thing(grp, circleD(bx, by, R * 0.2), STEEL, { lw: lw * 0.8, depth: dp * 0.4 });
  el('path', { d: I.ring(I.parse(circleD(bx, by, R)), lw, I.LIGHT, 2), fill: PEN, 'fill-rule': 'evenodd' }, grp);
  return { grp, out: c(-61, -138), back: c(-62, -92), collect: c(62, -92), bowl: [bx, by, R], hung, foot: [x, y], half: 64 * s };
}

/** the half-width of a filled bag at height v (from -h/2 to h/2): full below, drawn in a little toward its hanger, soft at the corners */
const bagHalf = (w, h, inset = 0) => (v) => {
  const H = h / 2 - inset, r = Math.min(w, h) * 0.2, e = Math.abs(v) - (H - r), u = v / h + 0.5;
  const full = w / 2 - inset - w * 0.045 * Math.pow(1 - u, 1.6);
  return e > 0 ? full - r + Math.sqrt(Math.max(0, r * r - e * e)) : full;
};
const bagD = (x, y, w, h, inset, v0 = -h / 2 + inset) => {
  const X = bagHalf(w, h, inset), v1 = h / 2 - inset, r = Math.min(w, h) * 0.2, vs = [];
  for (let k = 0; k <= 5; k++) vs.push(v1 - r * (1 - Math.cos((k / 5) * Math.PI / 2)));
  const top = v0 < -h / 2 + inset + r ? 6 : 0;
  for (let k = 1; k <= 4; k++) vs.push(v1 - r + ((v0 + (top ? r : 0)) - (v1 - r)) * (k / 4));
  for (let k = 1; k < top; k++) vs.push(-h / 2 + inset + r * (1 - Math.sin((k / 5) * Math.PI / 2)));
  const right = vs.map((v) => [x + X(v), y + v]), left = vs.map((v) => [x - X(v), y + v]).reverse();
  return `M${[...right, ...left].map((q) => `${fx(q[0])},${fx(q[1])}`).join('L')}Z`;
};
/**
 * A bag of clear film, its two sheets welded round the edge, with a slotted tab to hang by and two ports.
 *   fluid   { lit, sh, line }; level: how full (0 to 1); cells: tones of the cells that float in it, as grains
 *   frozen  a solid block, its surface feathered with frost; tag: the label that names whose it is
 *   up      the ports at the top (a bag lying in a box or a bath, or filling through its line)
 */
function filmBag(p, { x, y, w = 56, h = 86, fluid = null, level = 0.74, cells = null, frozen = false, tag = false, up = false, seed = 1, ink = PEN } = {}) {
  const grp = g(p, { class: 'jr-bag' }), lw = Math.max(1, Math.min(1.5, w / 36)), q = F.rng(seed * 31 + 7), sg = up ? -1 : 1, seam = Math.max(2, w * 0.055), y0 = y - h / 2, y1 = y + h / 2;
  const py = (up ? y0 : y1), ports = [-0.13, 0.13].map((k) => [x + w * k, py + sg * w * 0.16]), pw = Math.max(3, w * 0.1);
  for (const [px] of ports) thing(grp, cut(box(px - pw / 2, Math.min(py - sg * 2, py + sg * w * 0.16), pw, w * 0.16 + 2), pw * 0.28), FILM, { lw: lw * 0.8, depth: pw * 0.3, ink });
  const ty = up ? y1 : y0;
  thing(grp, cut([[x - w * 0.24, ty + sg * 3], [x - w * 0.2, ty - sg * w * 0.13], [x + w * 0.2, ty - sg * w * 0.13], [x + w * 0.24, ty + sg * 3]], w * 0.05), FILM, { lw: lw * 0.8, depth: 1, ink });
  penLine(grp, [[x - w * 0.08, ty - sg * w * 0.065], [x + w * 0.08, ty - sg * w * 0.065]], Math.max(1.2, w * 0.045), mix(PEN, FILM.sh, 0.3), Math.max(1.2, w * 0.045));
  thing(grp, bagD(x, y, w, h, 0), FILM, { lw, depth: w * 0.07, ink });
  const clear = [];
  if (fluid && level > 0) {
    const v0 = frozen ? -h / 2 + seam : h / 2 - seam - (h - 2 * seam) * clamp01(level), d = bagD(x, y, w, h, seam, v0), X = bagHalf(w, h, seam);
    el('path', { d, fill: fluid.lit }, grp);
    el('path', { d: I.halfTone(I.parse(d), I.LIGHT, w * 0.13), fill: fluid.sh, 'fill-rule': 'evenodd' }, grp);
    if (!frozen) {   // its surface, seen a little from above
      const hw = X(v0), yy = y + v0;
      el('path', { d: `M${fx(x - hw)},${fx(yy)}Q${fx(x)},${fx(yy - w * 0.09)} ${fx(x + hw)},${fx(yy)}Q${fx(x)},${fx(yy + w * 0.09)} ${fx(x - hw)},${fx(yy)}Z`, fill: mix(fluid.lit, INK.white, 0.45), stroke: mix(fluid.sh, PEN, 0.45), 'stroke-width': 0.8 }, grp);
    }
    if (cells) {
      const n = Math.round((w * h * level) / 95), r = Math.max(1.05, w * 0.031), by = cells.map(() => '');
      for (let i = 0; i < n; i++) {
        const v = v0 + w * 0.12 + ((i + q()) / n) * (h / 2 - seam - r * 2 - v0 - w * 0.12), u = (((i * 0.618 + q() * 0.22) % 1) * 2 - 1) * (X(v) - r * 2);
        by[i % cells.length] += circleD(x + u, y + v, r * (0.85 + q() * 0.3));
      }
      by.forEach((dd, i) => dd && el('path', { d: dd, fill: cells[i] }, grp));
    }
    if (frozen) {
      let d1 = '';
      for (let i = 0; i < 9; i++) { const v = -h / 2 + seam * 1.6 + ((i + 0.5) / 9) * (h - seam * 3.2), s0 = i % 2 ? 1 : -1, len = w * (0.1 + q() * 0.13), ex = X(v) - 1; d1 += I.stroke(I.spline([[x + s0 * ex, y + v], [x + s0 * (ex - len * 0.6), y + v - 2 + q() * 3], [x + s0 * (ex - len), y + v + (q() - 0.5) * 7]], false), Math.max(1.4, w * 0.035), 0.3); }
      el('path', { d: d1, fill: mix(INK.white, fluid.lit, 0.25) }, grp);
      snowflake(grp, { x, y: tag ? y + h * 0.17 : y, r: w * 0.2, color: INK.white, w: Math.max(1.3, w * 0.028) });
    }
  }
  // the weld, and the light down its lit side
  el('path', { d: bagD(x, y, w, h, seam), fill: 'none', stroke: mix(ink, fluid ? fluid.sh : FILM.sh, 0.45), 'stroke-width': Math.max(0.6, lw * 0.55) }, grp);
  penLine(grp, [[x - w * 0.36, y - h * 0.2], [x - w * 0.375, y + h * 0.05], [x - w * 0.37, y + h * 0.26]], Math.max(1.3, w * 0.045), INK.white, 0.6);
  if (tag) {
    const tw = w * 0.56, th = h * 0.24, tx = x - tw / 2, tY = y - h * 0.31;
    thing(grp, cut(box(tx, tY, tw, th), w * 0.03), { lit: INK.white, sh: INK.paper }, { lw: lw * 0.6, depth: 0, ink });
    for (const [k, f] of [[0.32, 0.78], [0.66, 0.5]]) penLine(grp, [[tx + tw * 0.12, tY + th * k], [tx + tw * (0.12 + f * 0.9), tY + th * k]], Math.max(0.8, th * 0.1), INK.type3, Math.max(0.8, th * 0.1));
  }
  return { grp, x, y, w, h, top: [x, up ? y0 - w * 0.16 : y0 - w * 0.13], hang: [x, y0 - w * 0.07], bottom: [x, up ? y1 : y1 + w * 0.16], port: ports[0], ports, left: [x - w / 2, y], right: [x + w / 2, y] };
}

/** a box of thick foam, cut open: the bag of cells lies between cold packs under its lid. (x, y) is its middle */
function coldBox(p, { x, y, w = 150, h = 118 } = {}) {
  const grp = g(p, { class: 'jr-cold-box' }), lw = Math.max(1.1, w / 105), wall = w * 0.095, x0 = x - w / 2, y0 = y - h / 2, lid = h * 0.2, dp = w * 0.035;
  // the shell, its foam in section, and the cold space inside
  thing(grp, cut([[x0 + w * 0.03, y0 + lid * 0.7], [x0 + w * 0.97, y0 + lid * 0.7], [x0 + w * 0.955, y0 + h], [x0 + w * 0.045, y0 + h]], w * 0.05), FOAM, { lw, depth: 0 });
  const id = F.uid(p, 'foam'), foam = cut([[x0 + w * 0.03, y0 + lid * 0.7], [x0 + w * 0.97, y0 + lid * 0.7], [x0 + w * 0.955, y0 + h], [x0 + w * 0.045, y0 + h]], w * 0.05);
  el('path', { d: foam }, el('clipPath', { id }, grp));
  el('path', { d: I.hatch([box(x0, y0, w, h)], { ang: -45, gap: Math.max(4.2, w * 0.036), w: 0.8, even: true }), fill: mix(FOAM.sh, PEN, 0.22), 'clip-path': `url(#${id})` }, grp);
  const ix0 = x0 + wall + w * 0.03, iw = w - 2 * wall - w * 0.06, iy0 = y0 + lid, ih = h - lid - wall;
  thing(grp, cut(box(ix0, iy0, iw, ih), w * 0.03), COLD, { lw: lw * 0.8, depth: 0 });
  // two cold packs, and between them the bag
  const pw = iw * 0.2, ph = ih * 0.84, py = iy0 + ih - ph - ih * 0.05;
  for (const [i, px] of [[0, ix0 + iw * 0.045], [1, ix0 + iw * 0.955 - pw]]) {
    thing(grp, cut(box(px, py, pw, ph), pw * 0.26), ICE, { lw: lw * 0.8, depth: pw * 0.2 });
    snowflake(grp, { x: px + pw / 2, y: py + ph * 0.5, r: pw * 0.3, color: INK.white, w: Math.max(1.1, pw * 0.055) });
  }
  const bh = ih * 0.76, bag = filmBag(grp, { x, y: iy0 + ih - bh / 2 - ih * 0.05, w: Math.min(iw * 0.44, bh * 0.72), h: bh, fluid: WHITE_FLUID, level: 0.72, cells: LEUKO, up: true, seed: 3 });
  // the lid, its rim over the shell, and its handle
  tube(grp, `M${fx(x - w * 0.15)},${fx(y0 + 2)}C${fx(x - w * 0.14)},${fx(y0 - h * 0.15)} ${fx(x + w * 0.14)},${fx(y0 - h * 0.15)} ${fx(x + w * 0.15)},${fx(y0 + 2)}`, STEEL_D, w * 0.03);
  thing(grp, cut([[x0, y0], [x0 + w, y0], [x0 + w * 0.985, y0 + lid], [x0 + w * 0.015, y0 + lid]], w * 0.04), CASE, { lw, depth: dp });
  return { grp, bag, right: [x + w / 2, y], left: [x - w / 2, y], bottom: [x, y0 + h] };
}

/** a hospital's cold store: a steel vessel with a double wall, cut open: the bag stands in the cold vapour over liquid nitrogen. (x, y) is its middle */
function cryoFreezer(p, { x, y, w = 140, h = 196 } = {}) {
  const grp = g(p, { class: 'jr-freezer' }), lw = Math.max(1.1, w / 92), x0 = x - w / 2, y0 = y - h / 2, X = (u) => x0 + w * u, Y = (v) => y0 + h * v, dp = w * 0.06;
  for (const u of [0.2, 0.8]) thing(grp, circleD(X(u), Y(0.975), w * 0.042), STEEL_D, { lw: lw * 0.8, depth: 1.6 });
  // the shell: shoulders drawn in to the neck
  thing(grp, D3([[0.29, 0.13], [0.71, 0.13], [0.74, 0.17], [0.9, 0.225], [0.985, 0.32], [1, 0.46], [1, 0.8], [0.975, 0.9], [0.9, 0.95], [0.5, 0.955], [0.1, 0.95], [0.025, 0.9], [0, 0.8], [0, 0.46], [0.015, 0.32], [0.1, 0.225], [0.26, 0.17]], X, Y), STEEL, { lw, depth: dp });
  // the cut: outer wall, the empty space between the walls, inner wall
  const win = (i) => cut([[X(0.1 + i), Y(0.31 + i * 0.7)], [X(0.9 - i), Y(0.31 + i * 0.7)], [X(0.9 - i), Y(0.9 - i * 0.7)], [X(0.1 + i), Y(0.9 - i * 0.7)]], w * (0.13 - i * 0.5));
  const rim = win(0), inner = win(0.075), id = F.uid(p, 'dw');
  thing(grp, rim, FOAM, { lw: lw * 0.85, depth: 0 });
  el('path', { d: rim }, el('clipPath', { id }, grp));
  el('path', { d: I.hatch([box(X(0.05), Y(0.28), w * 0.9, h * 0.66)], { ang: -45, gap: Math.max(4, w * 0.036), w: 0.8, even: true }), fill: mix(FOAM.sh, PEN, 0.22), 'clip-path': `url(#${id})` }, grp);
  thing(grp, inner, COLD, { lw: lw * 0.85, depth: 0 });
  // liquid nitrogen in the bottom, its vapour curling above it
  const id2 = F.uid(p, 'dw'); el('path', { d: inner }, el('clipPath', { id: id2 }, grp));
  const cg = g(grp, { 'clip-path': `url(#${id2})` });
  el('path', { d: `M${fx(X(0.1))},${fx(Y(0.785))}Q${fx(X(0.3))},${fx(Y(0.772))} ${fx(X(0.5))},${fx(Y(0.785))}T${fx(X(0.9))},${fx(Y(0.785))}V${fx(Y(0.95))}H${fx(X(0.1))}Z`, fill: ICE.lit, stroke: mix(ICE.sh, PEN, 0.35), 'stroke-width': 0.9 }, cg);
  for (const [u, v, k] of [[0.235, 0.74, 1], [0.76, 0.72, -1], [0.245, 0.55, -1], [0.765, 0.51, 1]]) penLine(cg, [[X(u - 0.03 * k), Y(v)], [X(u + 0.02 * k), Y(v - 0.03)], [X(u - 0.02 * k), Y(v - 0.065)], [X(u + 0.03 * k), Y(v - 0.1)]], Math.max(1.4, w * 0.02), INK.white, 0.5);
  const bag = filmBag(grp, { x, y: Y(0.575), w: w * 0.4, h: h * 0.36, fluid: CART, level: 1, cells: CART_C, frozen: true, tag: true, seed: 2 });
  // the rack the bag hangs in
  tube(grp, `M${fx(X(0.24))},${fx(Y(0.365))}H${fx(X(0.76))}`, STEEL_D, Math.max(1.8, w * 0.022));
  // neck and lid
  thing(grp, cut(box(X(0.31), Y(0.095), w * 0.38, h * 0.05), w * 0.02), STEEL_D, { lw: lw * 0.85, depth: dp * 0.4 });
  thing(grp, D3([[0.24, 0.1], [0.23, 0.065], [0.3, 0.035], [0.42, 0.022], [0.58, 0.022], [0.7, 0.035], [0.77, 0.065], [0.76, 0.1], [0.5, 0.104]], X, Y), CASE, { lw, depth: dp * 0.6 });
  tube(grp, `M${fx(X(0.42))},${fx(Y(0.024))}C${fx(X(0.43))},${fx(Y(-0.02))} ${fx(X(0.57))},${fx(Y(-0.02))} ${fx(X(0.58))},${fx(Y(0.024))}`, STEEL_D, Math.max(1.8, w * 0.024));
  // the sign of cold on its shoulder, and the check: the batch has arrived
  snowflake(grp, { x: X(0.2), y: Y(0.255), r: Math.max(6, w * 0.062), color: mix(LYMPH_R.rim, PEN, 0.2), w: 1.4 });
  F.verdictDisc(grp, { x: X(0.86), y: Y(0.2), r: Math.max(8.5, w * 0.092), kind: 'yes' });
  return { grp, bag, right: [x + w / 2, y], left: [x - w / 2, y], bottom: [x, y + h / 2] };
}

/** the thawing bath on its trolley: the frozen bag half under warm water, a thermometer in it. (x, y) is the middle of the tank; floor: where the trolley stands (null: no trolley) */
function waterBath(p, { x, y, w = 188, h = 104, floor = null } = {}) {
  const grp = g(p, { class: 'jr-bath' }), lw = Math.max(1.1, w / 130), x0 = x - w / 2, x1 = x + w / 2, y0 = y - h / 2, y1 = y + h / 2, wy = y0 + h * 0.24, dp = w * 0.03;
  if (floor != null) {
    for (const u of [0.02, 0.98]) { rod(grp, [[x0 + w * u, y1 + 8], [x0 + w * u, floor - 9]], STEEL, 4.4); thing(grp, circleD(x0 + w * u, floor - 5.5, 5.5), STEEL_D, { lw: 1, depth: 2 }); }
    rod(grp, [[x0 + w * 0.02, floor - 22], [x0 + w * 0.98, floor - 22]], STEEL, 3.4);
    thing(grp, cut(box(x0 - w * 0.05, y1, w * 1.1, 9), 3), STEEL, { lw, depth: 3 });
  }
  thing(grp, cut(box(x0, y0, w, h), w * 0.05), FILM, { lw, depth: 0 });
  thing(grp, cut(box(x0 - 5, y0 - 4, w + 10, 9), 4), STEEL, { lw: lw * 0.9, depth: 2.6 });
  const inn = 3.2, d = `M${fx(x0 + inn)},${fx(wy)}Q${fx(x0 + w * 0.25)},${fx(wy - 5)} ${fx(x)},${fx(wy)}T${fx(x1 - inn)},${fx(wy)}V${fx(y1 - w * 0.05)}Q${fx(x1 - inn)},${fx(y1 - inn)} ${fx(x1 - w * 0.05)},${fx(y1 - inn)}H${fx(x0 + w * 0.05)}Q${fx(x0 + inn)},${fx(y1 - inn)} ${fx(x0 + inn)},${fx(y1 - w * 0.05)}Z`;
  el('path', { d, fill: WATER.lit }, grp);
  // the bag stands in the water: what is under it is seen through it
  const bag = filmBag(grp, { x: x - w * 0.08, y: wy + h * 0.25, w: h * 0.54, h: h * 0.76, fluid: CART, level: 0.86, cells: CART_C, up: true, tag: true, seed: 5 });
  el('path', { d, fill: WATER.lit, opacity: 0.17 }, grp);
  penLine(grp, [[x0 + inn, wy], [x0 + w * 0.25, wy - 2.6], [x, wy], [x0 + w * 0.75, wy + 2.6], [x1 - inn, wy]], 1.4, mix(WATER.sh, PEN, 0.4), 1.1);
  for (const [u, v, l] of [[0.2, 0.4, 0.12], [0.68, 0.72, 0.13], [0.16, 0.74, 0.09], [0.62, 0.42, 0.08]]) penLine(grp, [[x0 + w * u, y0 + h * v], [x0 + w * (u + l / 2), y0 + h * v - 1.8], [x0 + w * (u + l), y0 + h * v]], 1.5, INK.white, 0.7);
  const th = thermometer(grp, { x: x0 + w * 0.84, y: y0 + h * 0.76, h: h * 0.98 });
  return { grp, bag, th, top: [x, y0], right: [x1, y], bottom: [x, y1] };
}

/** a glass thermometer, its bulb at (x, y), h tall */
function thermometer(p, { x, y, h = 40, level = 0.62 } = {}) {
  const grp = g(p, { class: 'jr-thermometer' }), r = Math.max(3, h * 0.085), w = r * 0.62, lw = Math.max(0.9, Math.min(1.3, h / 60));
  const glass = `M${fx(x - w)},${fx(y - h + w)}A${fx(w)},${fx(w)} 0 0 1 ${fx(x + w)},${fx(y - h + w)}V${fx(y - r * 0.78)}A${fx(r)},${fx(r)} 0 1 1 ${fx(x - w)},${fx(y - r * 0.78)}Z`;
  thing(grp, glass, FILM, { lw, depth: w * 0.5 });
  el('circle', { cx: x, cy: y, r: r * 0.62, fill: ROLE.hot.lit }, grp);
  el('line', { x1: x, y1: y, x2: x, y2: y - h * level, stroke: ROLE.hot.lit, 'stroke-width': Math.max(1.5, w * 0.72), 'stroke-linecap': 'round' }, grp);
  if (h > 34) for (let k = 0; k < 5; k++) el('line', { x1: x + w * 0.25, x2: x + w, y1: y - h * (0.36 + k * 0.12), y2: y - h * (0.36 + k * 0.12), stroke: PEN, 'stroke-width': 0.7 }, grp);
  return { grp, top: [x, y - h] };
}

/** a culture bag on its rocking tray: (x, y) is the middle of the bag */
function cultureBag(p, { x, y, w = 412, h = 236 } = {}) {
  const grp = g(p, { class: 'jr-culture-bag' }), lw = Math.max(1.2, w / 260), x0 = x - w / 2, y0 = y - h / 2, r = Math.min(24, h * 0.13), foot = y + h / 2;
  // the tray, on a pivot in its housing
  const hw = Math.min(46, w * 0.13);
  thing(grp, cut([[x - hw, foot + 30], [x - hw * 0.72, foot + 16], [x + hw * 0.72, foot + 16], [x + hw, foot + 30]], 3), CASE, { lw: lw * 0.85, depth: 3 });
  thing(grp, circleD(x, foot + 14, 6), STEEL, { lw: lw * 0.8, depth: 2 });
  thing(grp, cut([[x0, foot - 3], [x0 + w * 0.008, foot + 3], [x0 + w * 0.992, foot + 3], [x0 + w, foot - 3], [x0 + w * 0.992, foot + 11], [x0 + w * 0.008, foot + 11]], 2.5), STEEL, { lw: lw * 0.85, depth: 2.4 });
  // which way it rocks
  for (const sg of [-1, 1]) {
    const cxp = x + sg * w * 0.36, a = [[cxp, foot + 17], [cxp + sg * 3, foot + 22], [cxp + sg * 1, foot + 29]];
    penLine(grp, a, 1.5, INK.lead, 1.5);
    chevron(grp, cxp, foot + 16, -90 - sg * 14, INK.lead, 4.2, 1.5); chevron(grp, cxp + sg * 1, foot + 30, 90 + sg * 14, INK.lead, 4.2, 1.5);
  }
  // two filling ports, one clamped line
  for (const u of [0.16, 0.24]) thing(grp, cut(box(x0 + w * u, y0 - 12, 9, 15), 2), FILM, { lw: lw * 0.8, depth: 2 });
  const bow = (q) => q * Math.min(3, h * 0.016), outline = cut([[x0, y0], [x0 + w * 0.25, y0 + bow(0.7)], [x, y0 + bow(1)], [x0 + w * 0.75, y0 + bow(0.7)], [x0 + w, y0], [x0 + w - bow(1), y], [x0 + w, y0 + h], [x, y0 + h - bow(0.6)], [x0, y0 + h], [x0 + bow(1), y]], r);
  thing(grp, outline, FILM, { lw, depth: 5 });
  const m = Math.max(5, w * 0.017), fill = cut(box(x0 + m, y0 + m, w - 2 * m, h - 2 * m), r * 0.9);
  el('path', { d: fill, fill: MEDIUM.lit }, grp);
  el('path', { d: I.halfTone(I.parse(fill), I.LIGHT, 7), fill: MEDIUM.sh, 'fill-rule': 'evenodd' }, grp);
  el('path', { d: fill, fill: 'none', stroke: mix(MEDIUM.sh, PEN, 0.35), 'stroke-width': 0.9 }, grp);
  penLine(grp, [[x0 + m * 1.9, y0 + h * 0.2], [x0 + m * 1.75, y0 + h * 0.42], [x0 + m * 1.9, y0 + h * 0.66]], Math.max(1.8, w * 0.006), INK.white, 0.7);
  return { grp, inner: g(grp), x, y, bottom: [x, foot + 30] };
}

/**
 * An activating bead: a grain of plastic larger than half a T cell's radius, coated with antibodies that stand on it by
 * their stems. Where it touches a cell their arms close on that cell's receptors: contact is [cell, deg, n], n pairs about
 * the place at deg on the cell's outline. → { grp, x, y, r }
 */
function activatingBead(p, { r = 13, contact, n = 2, seed = 1 } = {}) {
  const grp = g(p, { class: 'jr-bead' }), [cell, deg] = contact, ys = Math.max(6.4, r * 0.47), cup = ys * 0.38, len = ys * 0.3;
  // an antibody's two arms end on the two lobes of the receptor they hold
  const reach = F.REACH.tcr({ len, cup }).tip + F.REACH.bcr({ size: ys }).tip - cup * 0.5, [ex, ey, nd] = cell.edge(deg), [x, y] = polar(ex, ey, reach + r, nd), pins = g(grp);
  const step = r * 0.82, R = Math.hypot(ex - cell.x, ey - cell.y);
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * step, [cx, cy] = cell.edge(deg + (o / R) / F.D2R, -0.2), [bx, by] = polar(x, y, r - 0.6, nd + 180 - Math.asin(o / r) / F.D2R);
    const ang = Math.atan2(by - cy, bx - cx) / F.D2R, room = Math.hypot(bx - cx, by - cy);
    F.tcrPin(pins, { x: cx, y: cy, ang, len: Math.max(1.6, len + room - reach), cup });
    F.bcrPin(pins, { x: bx, y: by, ang: ang + 180, size: ys });
  }
  const free = 6, open = 78;
  for (let i = 0; i < free; i++) { const a = nd + 180 + open + ((360 - 2 * open) * i) / (free - 1), [bx, by] = polar(x, y, r - 0.6, a); F.bcrPin(pins, { x: bx, y: by, ang: a, size: ys }); }
  thing(grp, I.toD(I.polar(x, y, (a) => r * (1 + 0.012 * Math.sin(3 * a + seed)), 14), 2), BEAD, { lw: Math.max(1, r / 12), depth: r * 0.3 });
  return { grp, x, y, r };
}

/** the capsid a viral vector carries, a cone, and in it the strand that holds the CAR gene, in the gene's gold. s: its length; ang: the way its narrow end points */
function geneCapsid(p, { x, y, s = 30, ang = 40 } = {}) {
  const grp = g(p, { class: 'jr-capsid' }), a = ang * F.D2R, c = Math.cos(a), n = Math.sin(a), Q = (pts) => pts.map(([u, v]) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s]);
  thing(grp, through(Q([[-0.5, 0], [-0.44, -0.2], [-0.27, -0.31], [-0.05, -0.27], [0.24, -0.17], [0.42, -0.12], [0.5, 0], [0.42, 0.12], [0.24, 0.17], [-0.05, 0.27], [-0.27, 0.31], [-0.44, 0.2]])), CAPSID, { lw: Math.max(1, s / 30), depth: s * 0.09 });
  const strand = I.spline(Q([[-0.36, 0.08], [-0.3, -0.16], [-0.2, 0.17], [-0.09, -0.16], [0.02, 0.14], [0.12, -0.1], [0.22, 0.08], [0.32, -0.04], [0.39, 0.02]]), false);
  el('path', { d: I.toD(strand, 2), fill: 'none', stroke: mix(ROLE.gold.sh, PEN, 0.45), 'stroke-width': Math.max(2.6, s * 0.11), 'stroke-linecap': 'round' }, grp);
  el('path', { d: I.toD(strand, 2), fill: 'none', stroke: ROLE.gold.lit, 'stroke-width': Math.max(1.5, s * 0.066), 'stroke-linecap': 'round' }, grp);
  return grp;
}
/** a viral vector: an enveloped virus emptied of its own genes, in slate and not in a live virus's vermilion, with the CAR gene in its capsid */
function viralVector(p, { x, y, r = 24, ang = 38, spikes = 11 } = {}) {
  const v = F.envelopedVirus(p, { x, y, r, spikes, ang: 12, tone: VECTOR, seed: 4 });
  v.inner.replaceChildren();
  geneCapsid(v.inner, { x, y, s: r * 1.42, ang });
  return v;
}

/**
 * The histones the inserted gene is wound on: the beads of the thread beside it, with the gene's gold thread round them.
 * w: the gene's length on the thread; th: the thread's breadth. → the place on a bead's lower rim where a leader may end
 */
function geneBeads(p, { x, y, w, th }) {
  const r = th * 1.15, n = w > 40 ? 2 : 1, set = F.cellSet('cd8').nuc, ink = F.innerInk(set), at = Array.from({ length: n }, (_, i) => [x + (i - (n - 1) / 2) * r * 2.7, y + (i % 2 ? -1 : 1) * th * 0.28]);
  for (const [u, v] of at) {
    el('path', { d: circleD(u, v, r), fill: ink, stroke: ink, 'stroke-width': 1.3, transform: 'translate(0.35,0.4)' }, p);
    el('path', { d: circleD(u, v, r), fill: mix(ROLE.gold.lit, INK.paper, 0.62) }, p);
    const coils = [-0.4, 0.4].map((o) => I.toD(I.spline([[u + (o - 0.32) * r, v - r * 0.98], [u + (o + 0.12) * r, v], [u + (o + 0.24) * r, v + r * 0.98]], false, 0.5), 1)).join('');
    for (const [col, k] of [[ink, th * 0.56 + 1.3], [ROLE.gold.lit, th * 0.56]]) el('path', { d: coils, fill: 'none', stroke: col, 'stroke-width': k }, p);
  }
  return [at[0][0], at[0][1] + r];
}

/** a snow crystal, the sign of cold */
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

/** Minimal flat airplane silhouette facing compass angle deg (0 = right) */
function planeIcon(p, { x, y, s = 1, deg = 0, fill = INK.type2 } = {}) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(deg)}) scale(${fx(s)})` });
  el('path', {
    d: 'M10,0 L3,-1.6 L-2.5,-8.5 L-4.8,-8.5 L-1.6,-1.6 L-6.8,-1.4 L-9.2,-4.4 L-10.6,-4.4 L-9.2,0 L-10.6,4.4 L-9.2,4.4 L-6.8,1.4 L-1.6,1.6 L-4.8,8.5 L-2.5,8.5 L3,1.6 Z',
    fill,
  }, grp);
  return grp;
}

// ================================================================== CELLS OF THIS STORY

/** a dividing CAR T cell: both daughters carry the receptor. r: the round cell it was */
function dividingCarT(p, { x, y, r = 30, ang = -18 } = {}) {
  const cell = F.dividingCell(p, { x, y, r, entity: 'cd8', progress: 0.76, ang, granules: false, seed: 2, pins: { pin: 'car', n: r > 20 ? 4 : 3, size: Math.max(6, r * 0.42) } });
  return { grp: cell.grp, cell };
}

/** a normal B cell with its receptors, and CD19 between them */
function bCellCd19(p, { x, y, r = 26, seed = 1, emph = 'subject', bcrCount = 4, cd19Count = 4 } = {}) {
  const grp = g(p, { class: 'jr-bcell-cd19' }), pins = g(grp), cell = F.bCell(grp, { x, y, r, seed, bcr: 0, emph }), cd19Tips = [], q = F.rng(seed * 17 + 5), turn = seed % 2 ? 22 : 66, near = () => (q() - 0.5) * 18;
  for (let i = 0; i < bcrCount; i++) { const [px, py, nd] = cell.edge((i * 360) / bcrCount + turn + near(), -0.3); F.bcrPin(pins, { x: px, y: py, ang: nd, size: Math.max(5, r * 0.32), emph }); }
  for (let i = 0; i < cd19Count; i++) { const [px, py, nd] = cell.edge(((i + 0.5) * 360) / cd19Count + turn + near(), -0.3); cd19Tips.push({ at: F.antigenPin(pins, { x: px, y: py, ang: nd, len: Math.max(3.4, r * 0.17), r: Math.max(2.3, r * 0.112), emph }).head, r: Math.max(2.3, r * 0.112) }); }
  return { grp, cell, pins, cd19Tips };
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

// The rail follows the cells from vein to vein: out of the hospital, into the factory and back, and from Day 14 home, in
// the patient's blood. row: O home, H hospital, F facility. cd0/cd1: compact days. The playhead stands on the true day at
// every width. A compact pill ends 0.7 unit short of its last day, so that its tip lies under the playhead on that day;
// the washout dot (days −2 to −1) ends there the same way; some starts are inset to keep neighbours apart.
const STATIONS = [
  { d0: -21, row: 'H', cd0: -21 },
  { d0: -20, row: 'F', cd0: -20 },
  { d0: -18, row: 'F', cd0: -18 },
  { d0: -17, d1: -6, row: 'F', cd0: -16.1, cd1: -6.16 },
  { d0: -5.5, d1: -3, row: 'H', cd0: -5.5, cd1: -3.16 },
  { d0: -2, d1: -1, row: 'H', cd0: -1.85 },
  { d0: 0, row: 'H', big: true, cd0: 0 },
  { d0: 1, d1: 14, row: 'H', cd0: 1.7, cd1: 13.84 },
  { d0: 14.8, d1: 27.2, row: 'O', cd0: 15, cd1: 27 },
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
  const activeTrack = tCd8.nuc;   // a step paler than the chart's line of the same cells: the rail says where we are and stands behind the scene
  const pastFill = mix(tCd8.lit, INK.paper, 0.45);

  // three lanes, the hospital between the other two, so that no way from one place to the next crosses a third.
  // x0 to x1: days −21 to 28; bx: the // break after the Day-28 check; sx0 to sx1: the years. On desktop the whole rail
  // ends short of the stamps, on narrower stages it runs under them.
  const R = by(L,
    { lblX: 28, x0: 152, x1: 838, bx: 861, sx0: 876, sx1: 964, yO: 58, yH: 78, yF: 98, tickY: 120, divY: 132, padX: 28, clockY: 32, stampY: 30, ph: 7, dot: 3.8, big: 4.6, w: 2.4 },
    { lblX: 20, x0: 106, x1: 502, bx: 520, sx0: 530, sx1: 576, yO: 62, yH: 80, yF: 98, tickY: 118, divY: 129, padX: 20, clockY: 28, stampY: 24, ph: 6.4, dot: 3.3, big: 4, w: 2.2 },
    { lblX: 10, x0: 66, x1: 274, bx: 289, sx0: 297, sx1: 316, yO: 61, yH: 78, yF: 95, tickY: 114, divY: 125, padX: 12, clockY: 24, stampY: 18, ph: 5, dot: 2.2, big: 2.2, w: 2 });
  const Y = { O: R.yO, H: R.yH, F: R.yF };

  const dayX = (d) => (d <= 28
    ? R.x0 + ((d + 21) / 49) * (R.x1 - R.x0)
    : R.sx0 + (R.sx1 - R.sx0) * clamp01(Math.log(d / 28) / Math.log(YEARS3 / 28)));

  const clk = F.clock(grp, { x: R.padX, y: R.clockY, value: 'Day −21' });
  F.caps(grp, L.w - R.padX, R.stampY, 'Illustrative', { anchor: 'end', fill: INK.type2 });
  const tagComp = F.caps(grp, L.w - R.padX, R.stampY + 16, 'Time compressed', { anchor: 'end', fill: INK.type2 });

  // tracked capitals, or on compact, where the column is 56 px, sentence case
  const lbl = { O: 'Home', H: 'Hospital', F: 'Facility' };
  for (const k of ['O', 'H', 'F']) {
    lbl[k] = isC ? F.text(grp, R.lblX, Y[k] + 4, lbl[k], 'fk-gloss', { fill: INK.type2 }) : F.caps(grp, R.lblX, Y[k] + 4, lbl[k], { fill: INK.type2 });
    el('line', { x1: R.x0, x2: R.x1, y1: Y[k], y2: Y[k], stroke: INK.frame, 'stroke-width': 1 }, grp);
  }
  F.caps(grp, R.lblX, R.tickY, 'Day', { fill: INK.type2 });

  const tickDays = isC ? [-21, -7, 0, 14, 28] : [-21, -14, -7, 0, 7, 14, 21, 28];
  for (const d of tickDays) {
    const x = dayX(d);
    el('line', { x1: x, x2: x, y1: R.yF + 6, y2: R.yF + (d === 0 ? 11 : 9), stroke: d === 0 ? INK.type2 : INK.lead, 'stroke-width': d === 0 ? 1.5 : 1 }, grp);
    F.text(grp, x, R.tickY, fmtDay(d), 'fk-gloss fk-num', { anchor: 'middle', fill: d === 0 ? INK.type : INK.type2 });
  }

  // The route. Compact goes straight up and down on the days it changes lanes, so on those days the playhead covers the
  // step instead of lying across a slant.
  const routePts = (isC
    ? [[-21, 'H'], [-20, 'H'], [-20, 'F'], [-6, 'F'], [-6, 'H'], [14, 'H'], [14, 'O'], [28, 'O'], [28, 'H']]
    : [[-21, 'H'], [-20, 'F'], [-6, 'F'], [-5.5, 'H'], [14, 'H'], [14.7, 'O'], [27.3, 'O'], [28, 'H']]).map(([d, k]) => [dayX(d), Y[k]]);
  const line = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, routeD = polyD(routePts);
  el('path', { ...line, d: routeD, stroke: INK.lead, 'stroke-width': 1.3, 'stroke-dasharray': '3 4', 'stroke-linecap': 'butt', opacity: 0.78 }, grp);

  // The travelled route. Compact reveals it along its length (a dash), so a rise or a dive is
  // never cut part-way across into a sliver; desktop and tablet clip it at the playhead.
  let clipRect = null;
  const active = el('path', { ...line, d: routeD, stroke: activeTrack, 'stroke-width': R.w }, grp);
  if (!isC) {
    const clipId = F.uid(p, 'rail');
    const cp = el('clipPath', { id: clipId }, grp);
    clipRect = el('rect', { x: R.x0 - 8, y: R.yO - 16, width: 0, height: R.yF - R.yO + 32 }, cp);
    active.setAttribute('clip-path', `url(#${clipId})`);
  }
  const segLen = routePts.slice(1).map(([x, y], j) => Math.hypot(x - routePts[j][0], y - routePts[j][1]));
  const routeLen = segLen.reduce((a, b) => a + b, 0);
  const lenAtX = (x) => { // the route runs left to right, so each x has one point on it; its end is the check on Day 28
    if (x >= R.x1 - 0.01) return routeLen;
    let s = 0;
    for (let j = 1; j < routePts.length; j++) {
      const [xa] = routePts[j - 1], [xb] = routePts[j];
      if (x <= xb) return s + segLen[j - 1] * clamp01(xb > xa ? (x - xa) / (xb - xa) : 1);
      s += segLen[j - 1];
    }
    return s;
  };

  // Two flight plane icons, clear of the playhead's stops on compact
  const pScale = by(L, 0.62, 0.54, 0.54), yFly = (R.yH + R.yF) / 2;
  const planes = [planeIcon(grp, { x: isC ? 90 : dayX(-20.5) + (isT ? 13 : 16), y: yFly, s: pScale, deg: 14, fill: INK.type3 }), planeIcon(grp, { x: isC ? 118 : dayX(-5.75) + (isT ? 12 : 15), y: yFly, s: pScale, deg: -14, fill: INK.type3 })];

  // Station pills & dots (trimmed inset on compact so markers between −7 and 0 stay distinct)
  const pill = (x0, x1, y, h) => ({ x: fx(x0), y: fx(y - h / 2), width: fx(Math.max(h, x1 - x0)), height: fx(h), rx: fx(h / 2) });
  const stNodes = STATIONS.map((s) => {
    const y = Y[s.row];
    if (isC ? s.cd1 != null : s.d1 != null) {
      const pad = isC ? 0 : isT ? 1.5 : 3;
      return { x0: dayX(isC ? s.cd0 : s.d0) - pad, x1: dayX(isC ? s.cd1 : s.d1) + pad, y, mark: el('rect', {}, grp) };
    }
    return { y, r: s.big ? R.big : R.dot, mark: el('circle', { cx: fx(dayX(isC ? s.cd0 : s.d0)), cy: fx(y) }, grp) };
  });
  // the check of the response: one visit to the hospital, on Day 28
  const check = el('circle', { cx: fx(R.x1), cy: fx(R.yH), r: R.dot }, grp);
  F.text(grp, R.x1 + (isC ? 4 : 7), R.yH + 15, isC || isT ? 'check' : 'Response check', 'fk-gloss', { fill: INK.type2 });

  // Step 9: home again after the check, the // break, and the years
  const stub = g(grp), out = isC ? [[R.x1, R.yH], [R.x1, R.yO], [R.bx - 5, R.yO]] : [[R.x1, R.yH], [R.x1 + (dayX(28) - dayX(27.3)), R.yO], [R.bx - 7, R.yO]];
  el('line', { x1: R.sx0, x2: R.sx1, y1: R.yO, y2: R.yO, stroke: INK.frame, 'stroke-width': 1 }, stub);
  el('path', { ...line, d: polyD(out), stroke: activeTrack, 'stroke-width': R.w }, stub);
  el('path', { d: `M${fx(R.bx - 1.5)},${fx(R.yO - 6)}l-3.8,12 M${fx(R.bx + 3.8)},${fx(R.yO - 6)}l-3.8,12`, stroke: INK.type2, 'stroke-width': 1.3 }, stub);
  const years = el('rect', { fill: activeTrack, stroke: activeTrack, 'stroke-width': 1.5 }, stub);
  F.text(stub, R.sx1, R.tickY, isC ? 'yrs' : 'years', 'fk-gloss', { anchor: 'end', fill: INK.type });
  grp.append(check);

  // Current playhead marker. On compact at day −21 its foot stops at the first station, clear of the
  // step down and of the facility row's first station just beside it.
  const head = g(grp);
  const needle = el('line', { x1: 0, x2: 0, y1: R.yO - 11, y2: R.yF + 6, stroke: INK.type, 'stroke-width': 1.5 }, head);
  el('path', { d: `M-4,${fx(R.yO - 16)} H4 L0,${fx(R.yO - 10)} Z`, fill: INK.type }, head);

  el('line', { x1: R.padX, x2: L.w - R.padX, y1: R.divY, y2: R.divY, stroke: INK.frame, 'stroke-width': 1 }, grp);

  let lastKey = '';
  function render(stepIdx, day, k) {
    const i = Math.max(0, stepIdx), away = day > 28;
    clk.set(clockText(day));
    F.setAutoAlpha(tagComp, k > 0.02 || day > 28.05 ? 1 : 0);
    const here = i >= 1 && i <= 3 ? 'F' : i === 8 ? 'O' : 'H';
    for (const q of ['O', 'H', 'F']) lbl[q].style.fill = q === here ? INK.type : INK.type2;

    const curX = dayX(Math.min(day, 28));
    if (isC) needle.setAttribute('y2', fx(day < -20.9 ? R.yH : R.yF + 6));
    if (clipRect) clipRect.setAttribute('width', fx(Math.max(0, curX - (R.x0 - 8) + (day >= 28 ? R.w : 0))));
    else {
      const len = lenAtX(curX);
      active.setAttribute('stroke-dasharray', `${fx(len)} ${fx(routeLen + 10)}`);
      active.setAttribute('visibility', len > 0.5 ? 'visible' : 'hidden');
    }
    planes.forEach((q, j) => q.querySelector('path').setAttribute('fill', i >= [1, 4][j] ? activeTrack : INK.type3));

    const seen = day >= 27.99, stateKey = `${i}:${seen}`;
    if (stateKey !== lastKey) {
      lastKey = stateKey;
      const paint = (n, now, past, w = 1.5) => { n.setAttribute('fill', now ? activeTrack : past ? pastFill : INK.paper); n.setAttribute('stroke', now || past ? activeTrack : INK.lead); n.setAttribute('stroke-width', now ? w : 1.15); };
      stNodes.forEach((n, j) => {
        const now = j === i;
        paint(n.mark, now, j < i);
        if (n.r) n.mark.setAttribute('r', fx(n.r + (now ? (isC ? 0.9 : 1.3) : 0)));
        else for (const [q, v] of Object.entries(pill(n.x0, n.x1, n.y, R.ph + (now ? 1.6 : 0)))) n.mark.setAttribute(q, v);
      });
      paint(check, false, seen);
    }

    F.setAutoAlpha(stub, k > 0.01 ? clamp01(k) : 0);
    years.setAttribute('visibility', away ? 'visible' : 'hidden');
    for (const [q, v] of Object.entries(pill(R.sx0, dayX(Math.max(day, 28.01)), R.yO, R.ph + 1.6))) years.setAttribute(q, v);
    head.setAttribute('transform', `translate(${fx(away ? dayX(day) : curX)},0)`);
  }

  return { grp, bottom: R.divY, render };
}

// ================================================================== SHARED LIVE CHART (STEPS 8 & 9)

function* buildChart(root, L) {
  const isC = L.name === 'compact';
  const isT = L.name === 'tablet';
  const wrap = hidden(g(root, { class: 'jr-chart-wrap' }));
  const ck = chartRoot(wrap, { plate: true });

  const P = isC
    ? { x0: 62, x1: 314, y0: 418, y1: 676 }
    : isT
      ? { x0: 68, x1: 576, y0: 418, y1: 648 }
      : { x0: 564, x1: 1114, y0: 204, y1: 526 };

  const titleX = isC ? 12 : isT ? 20 : P.x0 - 54;
  const titleY = isC ? 379 : isT ? 384 : 154;
  F.caps(ck, titleX, titleY, 'Relative level (log scale)', { fill: INK.type2 });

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

  yield;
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

  const nameParts = (names) => names.add(m8Peak, {
    kind: 'chart-peak', name: 'In-body peak', fill: CD8_TX, pad: 10,
    gloss: 'CAR-T cells multiply a hundredfold or more, usually peaking around days 7–14. Illustrative curve.',
  });

  yield;
  // Step 8 labels (inside open grid bands)
  const lab8 = g(ck);
  const fzCx = (xs(1, 0) + xs(7, 0)) / 2;
  if (!isC) {
    thermometer(lab8, { x: fzCx, y: ys(isT ? 0.13 : 0.088), h: isT ? 20 : 25 });
    F.lines(lab8, fzCx, ys(isT ? 0.052 : 0.044), ['Fever,', 'days 1–7'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 15 });
  } else {
    thermometer(lab8, { x: fzCx, y: ys(0.115), h: 20 });
    F.lines(lab8, fzCx, ys(0.052), ['Fever', 'd 1–7'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 14 });
  }
  F.text(lab8, P.x1, ys(1) - 8, 'Baseline (×1)', 'fk-gloss', { anchor: 'end', fill: INK.type2 });

  // a series is named beside its curve, its line and mark with the words, so that a card laid over them takes them whole
  const car = { color: CD8_LN, shape: 'circle', width: isC || isT ? 3.2 : 3.4 }, can = { color: CAN_LN, shape: 'square', width: 2.3 }, bc = { color: BC_LN, shape: 'triangle', width: 2.3 };
  const series = (p, x, y, name, gloss, look, o = {}) => seriesSwatch(label(p, { x, y, name, gloss, fill: look === car ? CD8_TX : INK.type, ...o }).grp, { x: x - 28, y: y - 5, ...look });
  if (isC) {
    series(lab8, 184, ys(500), 'CAR-T cells', ['×100+ · peak d 7–14'], car);
    series(lab8, 198, ys(0.072), 'Cancer (CD19)', ['shrinks'], can);
    notes13(lab8, P.x1, P.y1 + 48, ['×1: Day-0 blood level or burden.', 'Illustrative, not patient data.'], { anchor: 'end', lh: 16 });
  } else {
    const lx = xs(isT ? 14.8 : 15.2, 0) + 28;
    series(lab8, lx, ys(isT ? 420 : 440), 'CAR-T in blood', ['×100+ · peak days 7–14'], car);
    series(lab8, lx, ys(0.052), 'CD19-positive cancer', ['shrinks'], can);
    notes13(lab8, P.x1, P.y1 + (isT ? 46 : 52), ['×1: Day-0 CAR-T level or cancer burden.', 'Illustrative, not patient data.'], { anchor: 'end', lh: isT ? 16 : 17 });
  }

  yield;
  // Step 9 labels (direct, 1 leader max, solid B-cell swatch, trace CAR-T tail, below-detection floor)
  const lab9 = g(ck);
  if (isC) {
    series(lab9, 195, ys(440), 'CAR-T', ['dashed > d 28'], car);
    series(lab9, 195, ys(44), 'Normal B cells', [], bc);
    F.text(lab9, P.x1, ys(1) - 10, 'Baseline', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    notes13(lab9, P.x1, ys(0.062), ['Fades', 'to trace'], { anchor: 'end', lh: 15 });
    // A key like the other two, with no leader: one would have to cross the Day-28 rule
    series(lab9, 185, ys(0.048), 'Cancer', [], can);
    notes13(lab9, P.x1, P.y1 + 48, [
      '×1: Day-0 CAR-T/cancer, pre-chemotherapy B;',
      '≤÷100 undetected. Remission (minority);',
      'illustrative, not patient data.',
    ], { anchor: 'end', lh: 16 });
  } else if (isT) {
    series(lab9, 324, ys(430), 'CAR-T cells', ['dashed after Day 28'], car);
    series(lab9, 450, ys(4.2), 'Normal B cells', [], bc);
    F.text(lab9, P.x1, ys(1) - 8, 'Baseline (×1)', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    series(lab9, 318, ys(0.056), 'Cancer', ['CD19-positive'], can, { from: [285, ys(0.056) - 5], to: [xs(16, 1), ys(0.016)] });
    F.lines(lab9, P.x1, ys(0.062), ['Trace as B cells', 'recover'], 'fk-gloss', { anchor: 'end', fill: INK.type2, lh: 15 });
    notes13(lab9, P.x1, P.y1 + 46, [
      '×1: Day-0 CAR-T/cancer, pre-chemotherapy B cells; ≤÷100 below detection.',
      'Illustrative lasting remission (achieved by a minority); not patient data.',
    ], { anchor: 'end', lh: 16 });
  } else {
    series(lab9, 844, ys(420), 'CAR-T cells', ['dashed after Day 28'], car);
    series(lab9, 988, ys(4.4), 'Normal B cells', [], bc);
    F.text(lab9, P.x1, ys(1) - 10, 'Baseline (×1)', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    // Beside its own curve, left of the Day-28 line, so it needs no leader across that line
    series(lab9, 674, ys(0.33), 'Cancer', ['CD19-positive'], can);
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

  return { wrap, nameParts, xAxis8, xAxis9, m8, m9, lab8, lab9, brkG, render };
}

// ================================================================== VIGNETTES

/** a place on the rim of a pin's round head, where a leader ends */
const headRim = ({ at: [x, y], r }, deg) => polar(x, y, r * 0.8, deg);
/** the value for this layout */
const by = (L, desktop, tablet, compact) => (L.name === 'compact' ? compact : L.name === 'tablet' ? tablet : desktop);
/** the figure's labels: written as a step is drawn, all measured in one pass when it is whole (scene(), in mount) */
let batch = null;
const label = (p, o) => batch.add(p, o);
/** one step's layers, under its place and title. (The draw functions of the steps are generators: at a yield the page has a turn) */
function vignette(root, L, n, title, y = by(L, 154, 151, 143)) {
  const grp = hidden(g(root, { class: `jr-v jr-v${n}` })), back = g(grp), mid = g(grp), labs = g(grp);
  F.caps(grp, by(L, 28, 20, 12), y, title, { fill: INK.type2 });
  return { grp, back, mid, labs };
}
/** a place that is hidden until its step shows it, from before anything is drawn in it */
function hidden(grp) { F.setAutoAlpha(grp, 0); return grp; }
const curveD = ([a, b, c, d]) => `M${a.map(fx)}C${b.map(fx)} ${c.map(fx)} ${d.map(fx)}`;
/** a line that carries something along a curve, with the mark of its direction beside its middle; → that point */
function flow(p, c, fluid, w, t = 0.5, size = 6.5) {
  tube(p, curveD(c), fluid, w);
  const m = cubicAt(...c, t);
  chevron(p, m.x, m.y, m.deg, mix(fluid.sh, PEN, 0.62), size, 1.9);
  return m;
}
/** an arrow from one part of a step to the next */
function goes(p, x0, y0, x1, y1, { color = INK.type2, w = 1.8, dash = null, size = 6 } = {}) {
  el('line', { x1: x0, y1: y0, x2: x1, y2: y1, stroke: color, 'stroke-width': w, 'stroke-dasharray': dash, 'stroke-linecap': dash ? 'butt' : 'round' }, p);
  chevron(p, x1 + (x1 > x0 ? 1.5 : 0), y1 + (y1 > y0 ? 1.5 : 0), (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, color, size);
}

/** the same arrow, going out level and turning down at x1 */
function turns(p, x0, y0, x1, y1, r) {
  el('path', { d: `M${x0},${y0}H${x1 - r}Q${x1},${y0} ${x1},${y0 + r}V${y1}`, fill: 'none', stroke: INK.type2, 'stroke-width': 1.8, 'stroke-linecap': 'round' }, p);
  chevron(p, x1, y1 + 1.5, 90, INK.type2, 6);
}

function* drawS1(root, L, names) {
  const { grp, back, mid, labs } = vignette(root, L, 1, 'Hospital · Leukapheresis');
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const S = by(L,
    { floor: 572, pat: [128, 1.12], sep: [452, 1.2, 63], bag: [59, 91], tw: 4.4, lens: [890, 396, 156, 20], sc: 1 },
    { floor: 350, pat: [78, 0.63], sep: [312, 0.78, 0], bag: [48, 74], at: [484, 364], tw: 3.4, lens: [304, 568, 120, 17], sc: 0.77 },
    { floor: 311, pat: [54, 0.515], sep: [246, 0.6, 0], bag: [43, 62], at: [164, 364], tw: 2.8, lens: [164, 586, 108, 14], sc: 0.692 });
  const pat = patient(back, { x: S.pat[0], y: S.floor - 100 * S.pat[1], s: S.pat[1] });
  const sep = separator(mid, { x: S.sep[0], y: S.floor, s: S.sep[1], hook: S.sep[2] });
  standLine(back, S.pat[0] - 60 * S.pat[1], S.pat[0] + 176 * S.pat[1], S.floor + 1);
  standLine(back, sep.foot[0] - sep.half - 6, sep.foot[0] + sep.half + 6, S.floor + 1);
  const [ax, ay] = pat.arm, k = S.pat[1], o = [ax + 2 * k, ay - 3 * k], b = [ax + 8 * k, ay + 2 * k], wide = sep.out[0] - ax;
  const om = flow(mid, [o, [ax + wide * 0.2, ay - 52 * k], [sep.out[0] - wide * 0.3, sep.out[1] - 42 * k], sep.out], BLOOD_OUT, S.tw, 0.5, 5 + S.tw * 0.5);
  flow(mid, [sep.back, [sep.back[0] - wide * 0.24, sep.back[1] + 4], [ax + wide * 0.52, ay + 12 * k], b], BLOOD_BACK, S.tw, 0.4, 5 + S.tw * 0.5);

  yield;
  const [bw, bh] = S.bag, hung = !!sep.hung, bagAt = hung ? [sep.hung[0], sep.hung[1] + bw * 0.07 + bh / 2] : S.at;
  const bag = filmBag(mid, { x: bagAt[0], y: bagAt[1], w: bw, h: bh, fluid: WHITE_FLUID, level: 0.76, cells: LEUKO, up: !hung, seed: 3 });
  const [px, py] = bag.port, [cx, cy] = isC ? [sep.foot[0] - 22, S.floor - 9] : sep.collect;
  const wm = flow(back, hung ? [[cx, cy], [cx + 34, cy + 6], [px, py + 74], [px, py + 1]] : isT ? [[cx, cy], [cx + 50, cy - 26], [px, py - 60], [px, py]] : [[cx, cy], [cx - 1, cy + 22], [px, py - 28], [px, py]], WHITE_FLUID, S.tw * 0.86, hung ? 0.36 : 0.5, 5 + S.tw * 0.4);

  const [lx, ly, lr, from] = S.lens, lp = F.loupe(mid, { cx: lx, cy: ly, r: lr, from: { x: bagAt[0], y: bagAt[1] + bh * 0.13, r: from }, k: 1 }), sc = S.sc;
  if (isC) {
    F.text(labs, om.x, om.y - 11, 'Blood out', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.lines(labs, 168, 279, ['Red cells &', 'plasma back'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 15 });
    label(labs, { x: sep.foot[0], y: 332, anchor: 'middle', name: 'Apheresis', gloss: ['3–4 h'], fill: INK.type });
    label(labs, { x: 198, y: 374, name: 'White cells', gloss: ['mixed starting bag'], fill: INK.type });
  } else if (isT) {
    F.text(labs, om.x, om.y - 13, 'Blood out', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.lines(labs, 222, 308, ['Red cells &', 'plasma back'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 15 });
    label(labs, { x: sep.foot[0], y: 372, anchor: 'middle', name: 'Apheresis machine', gloss: ['spins layers (3–4 h)'], fill: INK.type });
    label(labs, { x: 498, y: 276, name: 'White cells', gloss: ['starting bag'], fill: INK.type });
    F.caps(labs, 142, 470, 'Mixed white cells', { anchor: 'middle', fill: INK.type2 });
  } else {
    F.text(labs, om.x, om.y - 16, 'Whole blood out', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.lines(labs, 331, 494, ['Red cells', '& plasma', 'returned'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 16 });
    label(labs, { x: sep.foot[0], y: 598, anchor: 'middle', name: 'Apheresis machine', gloss: ['spins layers (3–4 h)'], fill: INK.type });
    label(labs, { x: bagAt[0] + 14, y: 500, anchor: 'middle', name: 'White cells', gloss: ['starting bag'], fill: INK.type });
    F.caps(labs, lx, ly - lr - 16, 'Mixed white cells', { anchor: 'middle', fill: INK.type2 });
  }

  yield;
  // in the lens: four T cells, two killers and two helpers, deep; a B cell, a monocyte and an NK cell, pale
  const P = (x, y, r, seed, emph = 'subject') => ({ x: x * sc, y: y * sc, r: r * sc, seed, emph });
  const cCd8a = F.killerT(lp.inner, P(-66, -60, 34, 1));
  const cCd4a = F.helperT(lp.inner, P(16, -93, 31, 2));
  const cCd8b = F.killerT(lp.inner, P(-6, 8, 35, 4));
  yield;
  F.helperT(lp.inner, P(82, 42, 32, 6));
  const cB = bCellCd19(lp.inner, P(-90, 36, 28, 3, 'context'));
  const cMo = F.monocyte(lp.inner, P(88, -46, 32, 5, 'context'));
  const cNk = F.nkCell(lp.inner, P(14, 97, 31, 5, 'context'));

  yield;
  const tRim = cCd8b.edge(128, -0.5), oRim = cNk.edge(52, -0.5);
  label(labs, { x: by(L, 790, 158, 134), y: by(L, 596, 694, 742), anchor: 'end', name: 'T cells', gloss: [isC ? 'CD8 & CD4' : 'CD8 killer & CD4 helper'], fill: CD8_TX, to: lp.map(tRim[0], tRim[1]) });
  label(labs, { x: by(L, 950, 444, 190), y: by(L, 596, 694, 742), anchor: 'start', name: 'Other white cells', gloss: [isC || isT ? 'B, NK, monocyte' : 'B cell, NK cell, monocyte'], fill: INK.type, to: lp.map(oRim[0], oRim[1]) });

  cCd8a.grp.setAttribute('data-jr', 's1-cd8');
  names.add(cCd8a.grp, { kind: 's1-cd8', name: 'Killer T cell (CD8)', fill: CD8_TX, gloss: 'Collected for engineering. Approved CAR-T products mix CD8 and CD4 T cells.' });
  names.add(cCd4a.grp, { kind: 's1-cd4', name: 'Helper T cell (CD4)', fill: tone('cd4').text, gloss: 'Supports expansion and killing. Also engineered into the final CAR-T batch.' });
  names.add(cB.grp, { kind: 's1-b', name: 'Normal B cell', fill: INK.type, gloss: 'Already carries CD19 (lavender knobs) alongside its B-cell receptors. Separated out before gene transfer.' });
  names.add(cMo.grp, { kind: 's1-mo', name: 'Monocyte', fill: INK.type, gloss: 'An innate white cell in the starting white-cell mixture; separated out before gene transfer.' });
  names.add(cNk.grp, { kind: 's1-nk', name: 'NK cell', fill: INK.type, gloss: 'Natural killer cell in the starting white-cell mixture; separated out before gene transfer.' });
  names.add(sep.grp, { kind: 's1-mach', name: 'Apheresis machine', fill: INK.type, gloss: 'Spins whole blood into layers for 3–4 hours, keeping white cells and returning red cells and plasma.' });

  return { grp, anim: { lp, wm } };
}

function* drawS2(root, L, names) {
  const { grp, mid, labs } = vignette(root, L, 2, 'Facility · Separation & activation');
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const removedG = g(mid), actG = g(mid);
  const S = by(L,
    { box: [138, 346, 168, 132], b: [322, 424, 25], mo: [475, 424, 27], nk: [399, 434, 26], bead: 23, cells: [[710, 298, 55, -28, -47], [956, 300, 51, 148, 160], [726, 484, 55, 14, 5], [984, 486, 58]] },
    { box: [126, 258, 128, 102], b: [336, 238, 21], mo: [410, 222, 23], nk: [464, 280, 22], bead: 17, cells: [[142, 520, 41, -28, -42], [336, 500, 38, 148, 158], [238, 624, 41, 14, 4], [462, 578, 45]] },
    { box: [78, 243, 108, 88], b: [206, 217, 18], mo: [268, 217, 20], nk: [240, 267, 19], bead: 15, cells: [[90, 496, 37, -28, -44], [250, 488, 34, 148, 158], [92, 632, 37, 14, 2], [250, 634, 40]] });
  // the way of the T cells runs from the box to the beads; the cells taken out leave it by a side branch, pale
  const box = coldBox(mid, { x: S.box[0], y: S.box[1], w: S.box[2], h: S.box[3] });
  bCellCd19(removedG, { x: S.b[0], y: S.b[1], r: S.b[2], seed: 3, emph: 'faint', bcrCount: isC ? 3 : 4, cd19Count: isC ? 3 : 4 });
  F.monocyte(removedG, { x: S.mo[0], y: S.mo[1], r: S.mo[2], seed: 5, emph: 'faint' });
  F.nkCell(removedG, { x: S.nk[0], y: S.nk[1], r: S.nk[2], seed: 5, emph: 'faint' });

  yield;
  // three activated T cells, each held by a bead, and one already dividing
  const [A, B, C2, D] = S.cells, cell = ([x, y, r, polarity], kind, seed) => F.tCell(actG, { x, y, r, kind, seed, state: 'activated', polarity, granules: kind === 'cd8' });
  const t1 = cell(A, 'cd8', 2), t2 = cell(B, 'cd4', 3), t3 = cell(C2, 'cd8', 5);
  const tDiv = F.dividingCell(actG, { x: D[0], y: D[1], r: D[2] * 0.86, entity: 'cd8', progress: 0.74, ang: -22, seed: 2 });
  yield;
  const topBead = activatingBead(actG, { r: S.bead, contact: [t1, A[4]], seed: 1 });
  activatingBead(actG, { r: S.bead, contact: [t2, B[4]], seed: 2 });
  activatingBead(actG, { r: S.bead, contact: [t3, C2[4]], seed: 3 });
  yield;
  const beadRim = (deg) => polar(topBead.x, topBead.y, topBead.r - 0.6, deg);

  if (isC) {
    goes(mid, 144, 243, 171, 243, { color: INK.lead, w: 1.4, size: 4.5 });
    F.text(labs, 78, 307, 'Cold box', 'fk-name', { anchor: 'middle', fill: INK.type });
    F.text(labs, 240, 311, 'Other cells removed', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    turns(mid, 142, 243, 154, 378, 9);
    F.text(labs, 166, 354, 'T cells kept', 'fk-gloss', { fill: CD8_TX });
    label(labs, { x: 200, y: 408, name: 'Activating beads', fill: INK.type, to: beadRim(-30) });
    label(labs, { x: 164, y: 724, anchor: 'middle', name: 'T cells activated', gloss: ['enlarge & divide; ready for gene uptake'], fill: CD8_TX });
  } else if (isT) {
    goes(mid, 243, 258, 290, 258, { color: INK.lead, w: 1.4, size: 5 });
    label(labs, { x: 126, y: 338, anchor: 'middle', name: 'Cold shipping box', gloss: ['arrives from hospital'], fill: INK.type });
    label(labs, { x: 408, y: 338, anchor: 'middle', name: 'Other cells removed', gloss: ['B, NK, monocyte'], fill: INK.type2 });
    turns(mid, 204, 258, 256, 410, 12);
    F.text(labs, 268, 397, 'T cells kept', 'fk-gloss', { fill: CD8_TX });
    label(labs, { x: 48, y: 416, name: 'Activating beads', gloss: ['artificial stimulation'], fill: INK.type, to: beadRim(-100) });
    label(labs, { x: 300, y: 700, anchor: 'middle', name: 'T cells activated (CD8 & CD4)', gloss: ['enlarge, divide; ready for gene uptake'], fill: CD8_TX });
  } else {
    goes(mid, 238, 346, 616, 346, { w: 2 });
    goes(mid, 399, 347, 399, 390, { color: INK.lead, w: 1.4, size: 5 });
    F.text(labs, 507, 330, 'T cells kept', 'fk-gloss', { anchor: 'middle', fill: CD8_TX });
    label(labs, { x: 138, y: 446, anchor: 'middle', name: 'Cold shipping box', gloss: ['arrives from hospital'], fill: INK.type });
    label(labs, { x: 399, y: 502, anchor: 'middle', name: 'Other cells removed', gloss: ['B cell, NK cell, monocyte'], fill: INK.type2 });
    label(labs, { x: 850, y: 186, name: 'Activating beads', gloss: ['artificial stimulation'], fill: INK.type, to: beadRim(-42) });
    label(labs, { x: 850, y: 592, anchor: 'middle', name: 'T cells activated (CD8 & CD4)', gloss: ['enlarge and divide; ready for gene uptake'], fill: CD8_TX });
  }
  t1.grp.setAttribute('data-jr', 's2-t');
  names.add(t1.grp, { kind: 's2-cd8', name: 'Activated killer T cell', fill: CD8_TX, gloss: 'Resting T cells resist gene uptake; activated ones exit rest and take the new gene in.' });
  if (!isC && !isT) {
    names.add(t2.grp, { kind: 's2-cd4', name: 'Activated helper T cell', fill: tone('cd4').text, gloss: 'Stimulated alongside CD8 T cells so both lineages can be engineered.' });
    names.add(tDiv.grp, { kind: 's2-div', name: 'Dividing T cell', fill: CD8_TX, gloss: 'Activation causes T cells to exit rest, swell, and begin dividing; the vector is added once they are activated (1–2 days later).' });
  }
  names.add(box.grp, { kind: 's2-box', name: 'Cold shipping box', fill: INK.type, gloss: 'Keeps the starting white-cell bag cold in transit to the manufacturing facility.' });
  names.add(topBead.grp, { kind: 's2-bead', name: 'Activating bead', fill: INK.type, gloss: 'Coated with antibodies that deliver signals 1 and 2, mimicking an antigen-presenting cell.' });

  return { grp, anim: { removedG, actG } };
}

function* drawS3(root, L, names) {
  const { grp, back, mid, labs } = vignette(root, L, 3, 'Facility · Gene transfer');
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const { cx, cy, R, win, pin, vec: vr, vecAng } = by(L,
    { cx: 470, cy: 402, R: 134, win: [172, 116], pin: 30, vec: 33, vecAng: -141 },
    { cx: 316, cy: 358, R: 101, win: [126, 85], pin: 24, vec: 26, vecAng: -141 },
    { cx: 184, cy: 374, R: 83, win: [112, 76], pin: 20, vec: 21, vecAng: -140 });

  // the T cell, its nucleus cut open: the chromosome in it, with the CAR gene where it went in
  const pinsG = g(mid);
  const cell = F.tCell(mid, { x: cx, y: cy, r: R, kind: 'cd8', state: 'activated', polarity: 14, granules: true, nucleus: { at: [0.1, 0.02], k: 0.4, nucleolus: false } });
  // the kit's centrosome stands beside the Golgi, which the open nucleus covers: alone it would read as a slip of the pen
  cell.grp.querySelectorAll('.fk-b-tex[fill="none"]:not([stroke-linecap])').forEach((q) => q.remove());
  const [nx, ny] = cell.at.nucleus, geneW = win[0] * (isC ? 0.37 : 0.28);
  const nw = F.nucleusWindow(mid, { x: nx - win[0] / 2, y: ny - win[1] / 2, w: win[0], h: win[1], shape: 'ellipse', entity: 'cd8', gene: { w: geneW, h: Math.max(3.6, Math.min(6.5, win[1] * 0.1)), r: 0 }, seed: 5 });
  const [gx, gy] = nw.at.gene, geneG = nw.gene, th = Math.max(3.6, Math.min(6.5, win[1] * 0.1));
  geneG.setAttribute('data-jr', 's3-gene');
  const onGene = geneBeads(geneG, { x: gx, y: gy, w: geneW, th });
  for (const sg of [-1, 1]) F.dnaSeam(geneG, { x: gx + sg * (geneW / 2 + 2), y: gy, th, h: win[1] * 0.13 });

  yield;
  // the receptors built from it
  let topPin = null, lowPin = null;
  [-104, -64, -24, 14, 52, 92, 132].forEach((a, i) => {
    const [px, py, nd] = cell.edge(a, -0.5), cp = F.carPin(pinsG, { x: px, y: py, ang: nd, size: pin });
    if (i === 1) topPin = cp; if (i === 4) lowPin = cp;
  });

  // the vector on the membrane; its capsid, let go inside, on its way to the nucleus
  const vecWrap = g(mid, { 'data-jr': 's3-vector' }), [ex, ey, en] = cell.edge(vecAng), [vx, vy] = polar(ex, ey, vr * 1.47, en);
  viralVector(vecWrap, { x: vx, y: vy, r: vr, ang: 40 });
  const [tx, ty] = [gx - geneW * 0.32, gy - win[1] * 0.13], route = [[ex, ey], [tx, ty]], q = (t) => [lerp(ex, tx, t), lerp(ey, ty, t)], deg = (Math.atan2(ty - ey, tx - ex) * 180) / Math.PI;
  const dash = (a, b) => el('line', { x1: q(a)[0], y1: q(a)[1], x2: q(b)[0], y2: q(b)[1], stroke: mix(ROLE.gold.line, PEN, 0.3), 'stroke-width': isC ? 1.6 : 2, 'stroke-dasharray': isC ? '4 3' : '5 4' }, mid);
  const run = Math.hypot(route[1][0] - ex, route[1][1] - ey), cs = vr * 1.05, half = (cs * 0.62) / run, mt = isC ? 0.34 : 0.32;
  dash(0.03, mt - half); dash(mt + half, 1);
  geneCapsid(mid, { x: q(mt)[0], y: q(mt)[1], s: cs, ang: deg });
  chevron(mid, tx, ty, deg, mix(ROLE.gold.line, PEN, 0.3), isC ? 5 : 6.5, isC ? 1.7 : 2.1);

  yield;
  // two neighbours: one took the gene in, one did not
  const N = by(L, { car: [944, 304, 34], bare: [944, 452, 34] }, { car: [184, 614, 31], bare: [416, 614, 31] }, { car: [96, 684, 27], bare: [232, 684, 27] });
  const nbCar = F.tCell(mid, { x: N.car[0], y: N.car[1], r: N.car[2], kind: 'cd4', seed: 3, car: [-70, -24, 22, 66, 112, 156, 200, 246], granules: false });
  const nbBare = F.tCell(mid, { x: N.bare[0], y: N.bare[1], r: N.bare[2], kind: 'cd8', seed: 6, emph: 'context', granules: false });
  yield;
  const under = N.car[2] + by(L, 32, 34, 30);
  F.text(labs, N.car[0], N.car[1] + under, 'Carries CAR', 'fk-gloss', { anchor: 'middle', fill: CD8_TX });
  F.text(labs, N.bare[0], N.bare[1] + under - by(L, 8, 6, 4), 'No CAR', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
  const toVec = polar(vx, vy, vr - 0.6, by(L, 190, -140, -75)), toGene = onGene;
  if (isC) {
    el('line', { x1: 20, x2: 308, y1: 596, y2: 596, stroke: INK.frame, 'stroke-width': 1 }, back);
    F.caps(labs, 164, 624, 'Not every cell takes it in', { anchor: 'middle', fill: INK.type2 });
    label(labs, { x: 128, y: 189, name: 'Viral vector', gloss: ['disabled virus; cannot', 'copy itself'], fill: INK.type, to: toVec });
    label(labs, { x: 16, y: 534, name: 'CAR gene', gloss: ['inserted into DNA;', 'daughters inherit it'], fill: ROLE.gold.text, to: toGene });
    label(labs, { x: 312, y: 534, anchor: 'end', name: 'CAR on surface', gloss: ['built from gene'], fill: CD8_TX, to: lowPin.tip });
  } else if (isT) {
    el('line', { x1: 28, x2: 572, y1: 522, y2: 522, stroke: INK.frame, 'stroke-width': 1 }, back);
    F.caps(labs, 300, 550, 'Not every cell takes it in', { anchor: 'middle', fill: INK.type2 });
    label(labs, { x: 24, y: 185, name: 'Viral vector', gloss: ['disabled virus;', 'carries CAR gene,', 'cannot copy itself'], fill: INK.type, to: toVec });
    label(labs, { x: 576, y: 197, anchor: 'end', name: 'CAR on surface', gloss: ['built from inserted gene'], fill: CD8_TX, to: topPin.tip });
    label(labs, { x: 24, y: 470, name: 'CAR gene', gloss: ['inserted into DNA;', 'daughters inherit it'], fill: ROLE.gold.text, to: toGene });
  } else {
    el('line', { x1: 774, x2: 774, y1: 214, y2: 580, stroke: INK.frame, 'stroke-width': 1 }, back);
    F.caps(labs, 944, 222, 'Neighboring T cells', { anchor: 'middle', fill: INK.type2 });
    note13(labs, 944, 562, 'Not every cell takes the gene in.', { anchor: 'middle' });
    label(labs, { x: 40, y: 226, name: 'Viral vector', gloss: ['disabled virus; carries the CAR gene,', 'cannot copy itself'], fill: INK.type, to: toVec });
    label(labs, { x: 610, y: 206, name: 'CAR on surface', gloss: ['built from the inserted gene'], fill: CD8_TX, to: topPin.tip });
    label(labs, { x: 40, y: 556, name: 'CAR gene integrated', gloss: ['inserted into the cell’s DNA;', 'every daughter inherits it'], fill: ROLE.gold.text, to: toGene });
  }

  names.add(vecWrap, { kind: 's3-vector', name: 'Viral vector', fill: INK.type, gloss: 'A disabled virus stripped of its ability to copy itself. It delivers the CAR gene into activated T cells.' });
  names.add(geneG, { kind: 's3-gene', name: 'Inserted CAR gene', fill: ROLE.gold.text, pad: 8, gloss: 'Integrated permanently into the T cell’s chromosome (stitches mark the join), so every daughter keeps it.' });
  names.add(nbBare.grp, { kind: 's3-bare', name: 'T cell without CAR', fill: INK.type, gloss: 'Gene transfer is partial; typical commercial batches have about 20–60% of T cells carrying the CAR.' });

  return { grp, anim: { geneG, pinsG, nbCarPins: nbCar.pins } };
}

function* drawS4(root, L, warn, names) {
  const { grp, mid, labs } = vignette(root, L, 4, 'Facility · Growth, freeze & release');
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const checks = [
    { txt: 'Sterile', kind: 'yes' },
    { txt: 'This patient’s cells', kind: 'yes' },
    { txt: isC ? 'Enough carry CAR' : 'Enough carry the CAR', kind: warn ? 'partial' : 'yes', sub: warn ? 'too few' : null },
    { txt: 'Kills its target', kind: 'yes' },
  ];

  // The culture bag, its cells to be counted: 6 of 12 carry the CAR, or 1 of 12 when manufacture falls short; on a phone
  // 5 of 10, or 1 of 10. One of the carriers is dividing.
  const bag = cultureBag(mid, by(L, { x: 244, y: 350, w: 412, h: 284 }, { x: 196, y: 290, w: 348, h: 212 }, { x: 164, y: 254, w: 300, h: 168 }));
  const [sx, sy, sr] = by(L, [1, 1.2, 1.2], [0.84, 0.91, 0.92], [1, 1.1, 1.1]), [ox, oy] = [bag.x, bag.y];
  const bare = isC
    ? [[-117, 34, 'cd4', 15], [-44, -46, 'cd8', 15.5], [20, -44, 'cd4', 15], [20, 45, 'cd8', 15.5], [122, -8, 'cd8', 15.5]]
    : [[-150, 44, 'cd8', 21], [-58, -76, 'cd4', 20], [-108, -4, 'cd4', 20], [14, 74, 'cd8', 21], [76, -6, 'cd8', 21], [164, 12, 'cd4', 20]];
  const carriers = isC
    ? [[-108, -34, 'cd8', 16.5], [78, -38, 'cd4', 16], [-52, 40, 'cd8', 16.5], [86, 34, 'cd4', 16]]
    : [[-146, -56, 'cd8', 23], [104, 62, 'cd4', 22], [-74, 64, 'cd8', 23], [124, -60, 'cd4', 22], [42, -72, 'cd4', 22]];
  const put = (list, more) => list.forEach(([x, y, kind, r], i) => F.tCell(bag.inner, { x: ox + x * sx, y: oy + y * sy, r: r * sr, kind, seed: i * 2 + 1, granules: false, ...more }));
  put(bare, { emph: 'context' });
  yield;
  const [mx, my] = isC ? [-13, -2] : [-15, -6];
  if (warn) {
    put(carriers, { emph: 'context' });
    F.carT(bag.inner, { x: ox + mx * sx, y: oy + my * sy, r: (isC ? 19 : 26) * sr, seed: 3 });
  } else {
    put(carriers, { car: true });
    dividingCarT(bag.inner, { x: ox + mx * sx, y: oy + my * sy, r: (isC ? 17.5 : 24.5) * sr, ang: -16 });
  }
  const share = [warn ? `1 of ${isC ? 10 : 12} carries CAR` : isC ? '5 of 10 carry CAR' : '6 of 12 carry CAR', 'fk-gloss', warn ? ROLE.gold.text : CD8_TX];
  if (isC) F.text(labs, 164, 388, [['Culture bag', 'fk-name', INK.type], [` · ${share[0]}`, ...share.slice(1)]], 'fk-name', { anchor: 'middle' });
  else label(labs, { x: ox, y: by(L, 548, 446), anchor: 'middle', name: 'Culture bag', gloss: [[share, [warn ? ' · 11 without' : ' · 6 without', 'fk-gloss', INK.type2]]], fill: INK.type });

  yield;
  // the count, on a log scale; 0.28 lies visibly below tens of millions (0.50)
  const gauge = logGauge(mid, { ...by(L, { x: 494, y: 208, len: 284 }, { x: 420, y: 192, len: 204, compactTicks: true }, { x: 14, y: 428, len: 300, orient: 'h' }), level: warn ? 0.28 : 0.94, target: 0.94, short: warn, title: 'Total T cells (log)' });

  yield;
  // the frozen bag stands on the culture bag's middle line, and so do the four tests a sample of it goes to
  const Z = by(L, { x: 722, y: 350, w: 102, h: 154, to: 842 }, { x: 100, y: 556, w: 62, h: 92, to: 226 }, { x: 40, y: 552, w: 54, h: 82, to: 114 });
  const frozenG = g(mid), fb = filmBag(frozenG, { x: Z.x, y: Z.y, w: Z.w, h: Z.h, fluid: CART, level: 1, cells: CART_C, frozen: true, tag: true, seed: 2 });
  goes(frozenG, fb.right[0] + 6, Z.y, Z.to, Z.y, { color: INK.lead, w: 1.5, dash: '3 3', size: 5.5 });
  note13(labs, (fb.right[0] + 6 + Z.to) / 2, Z.y - 10, 'Sample', { anchor: 'middle' });
  if (isC) F.lines(labs, Z.x, 621, [[['Frozen', 'fk-name', CD8_TX]], 'first'], 'fk-gloss', { anchor: 'middle', lh: 15, fill: INK.type2 });
  else if (isT) label(labs, { x: Z.x, y: 629, anchor: 'middle', name: 'Frozen first', gloss: ['samples tested before release'], fill: CD8_TX });
  else {
    goes(mid, 634, Z.y, 660, Z.y, { color: INK.lead, w: 1.6, size: 5.5 });
    label(labs, { x: Z.x, y: 466, anchor: 'middle', name: 'Frozen first', gloss: ['samples tested', 'before release'], fill: CD8_TX });
  }

  // the release tests: x, width, the head's baseline and the first row's top, a row's height, that of a row with a second
  // line, the disc's radius. When something goes wrong the rows of the narrower stages close up, to make room for the notes
  const R = by(L,
    { x: 866, w: 258, cap: 192, y: 222, h: 64, h2: 64, box: 52, r: 11, tx: 34, lh: 18 },
    { x: 246, w: 334, cap: 494, y: 506, h: warn ? 33 : 46, h2: 46, box: 42, r: 9, tx: 28, lh: 16 },
    { x: 132, w: 184, cap: 491, y: 501, h: warn ? 29 : 56, h2: 46, box: 42, r: 8.5, tx: 25, lh: 16 });
  F.caps(labs, R.x, R.cap, 'Release tests', { fill: INK.type2 });
  let ry = R.y;
  const checkRows = checks.map((ch) => {
    const rg = g(mid), h = ch.sub ? R.h2 : R.h, part = ch.kind === 'partial', c = ry + h / 2, base = ch.sub ? c + 4.5 - R.lh / 2 : c + 4.5;
    if (part) {
      el('rect', { x: R.x - 6, y: c - R.box / 2, width: R.w + 6, height: R.box, fill: WARN_BG, class: 'fk-ground' }, rg);
      el('rect', { x: R.x - 6, y: c - R.box / 2, width: 3.5, height: R.box, fill: ROLE.gold.line }, rg);
    }
    F.verdictDisc(rg, { x: R.x + R.r + 2, y: c, r: R.r, kind: ch.kind, fill: part ? ROLE.gold.line : null });
    F.text(rg, R.x + R.tx, base, ch.txt, part ? 'fk-name' : 'fk-gloss', { fill: part ? ROLE.gold.text : INK.type });
    if (ch.sub) F.text(rg, R.x + R.tx, base + R.lh, ch.sub, 'fk-gloss', { fill: INK.type2 });
    ry += h;
    return rg;
  });
  el('line', { x1: R.x - 9, x2: R.x - 9, y1: R.y + 8, y2: ry - 8, stroke: INK.lead, 'stroke-width': 1 }, frozenG);

  if (warn) {
    const fail = ['Manufacturing can fail, or fall short of the intended dose.'], wait = ['Patients can deteriorate while they wait, so bridging treatment is often given.'];
    if (isC) {
      const r1 = riskCallout(grp, { x: 12, y: 646, w: 304, lh: 16, lines: ['Manufacturing can fail, or fall', 'short of the intended dose.'] });
      riskCallout(grp, { x: 12, y: r1.bottom + 7, w: 304, lh: 16, lines: ['Patients can deteriorate while they', 'wait, so bridging treatment is often', 'given.'] });
    } else if (isT) {
      const r1 = riskCallout(grp, { x: 20, y: 658, w: 560, lh: 16, lines: fail });
      riskCallout(grp, { x: 20, y: r1.bottom + 8, w: 560, lh: 16, lines: wait });
    } else {
      riskCallout(grp, { x: 28, y: 594, w: 526, lh: 18, lines: fail });
      riskCallout(grp, { x: 578, y: 594, w: 546, lh: 18, lines: wait });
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

/** The hospital's cold store and the patient's blood, which stand through steps 5 (lymphodepletion) and 6 (washout) */
function* drawPrepShared(root, L, names) {
  const grp = hidden(g(root, { class: 'jr-prep-shared' })), back = g(grp), mid = g(grp);
  const fz = cryoFreezer(mid, by(L, { x: 122, y: 346, w: 168, h: 232 }, { x: 108, y: 262, w: 112, h: 152 }, { x: 68, y: 258, w: 96, h: 132 }));
  fz.grp.setAttribute('data-jr', 's5-freezer');
  names.add(fz.grp, {
    kind: 'prep-freezer', name: 'Hospital cryogenic freezer', fill: CD8_TX,
    gloss: 'Centers confirm the frozen CAR-T batch has arrived on site before giving lymphodepleting chemotherapy.',
  });

  yield;
  // the vessel, cut along its length: blood, red cells in it, and the white cells that are left
  const V = by(L,
    { x0: 548, x1: 1122, top: 224, bot: 500, th: 17, cell: 104 },
    { x0: 20, x1: 580, top: 414, bot: 604, th: 14, cell: 100 },
    { x0: 12, x1: 316, top: 424, bot: 628, th: 13, cell: 80 });
  el('rect', { x: V.x0, y: V.top, width: V.x1 - V.x0, height: V.bot - V.top, fill: F.GROUND.blood, class: 'fk-ground' }, back);
  // red cells, nearly as broad as a resting lymphocyte, faint behind the white ones; the cut ends of the vessel crop a few
  const lumen = F.uid(root, 'lumen'), reds = g(back, { 'clip-path': `url(#${lumen})` });
  el('rect', { x: V.x0, y: V.top, width: V.x1 - V.x0, height: V.bot - V.top }, el('clipPath', { id: lumen }, back));
  for (const [x, y, view, ang] of by(L,
    [[546, 322, 'face', 0], [650, 338, 'tilt', 24], [852, 304, 'tilt', -18], [984, 316, 'face', 40], [1121, 312, 'side', 70], [652, 403, 'face', 80], [786, 466, 'side', 12], [938, 420, 'face', 10], [1114, 466, 'face', 60]],
    [[20, 505, 'face', 0], [111, 501, 'tilt', 24], [200, 462, 'face', 40], [300, 459, 'tilt', -18], [478, 500, 'tilt', 70], [581, 503, 'face', 10], [266, 575, 'tilt', 8], [374, 575, 'face', 60]],
    [[86, 494, 'tilt', 24], [189, 489, 'face', 0], [315, 503, 'face', 40], [13, 524, 'tilt', 70], [88, 558, 'face', 10], [166, 610, 'tilt', -14]])) F.redBloodCell(reds, { x, y, r: by(L, 21, 15.5, 15), view, ang, emph: 'faint' });
  yield;
  F.vesselWall(mid, { x0: V.x0, x1: V.x1, y: V.top, th: V.th, side: 1, cell: V.cell, seed: 2 });
  F.vesselWall(mid, { x0: V.x0, x1: V.x1, y: V.bot, th: V.th, side: -1, cell: V.cell, seed: 5 });

  const [T, B, N] = by(L,
    [[612, 274, 25], [1036, 280, 25], [1046, 440, 26]],
    [[64, 447, 18], [526, 451, 18], [528, 552, 19]],
    [[48, 462, 18], [270, 463, 17], [268, 585, 19]]);
  yield;
  F.killerT(mid, { x: T[0], y: T[1], r: T[2], seed: 2 });
  const sB = bCellCd19(mid, { x: B[0], y: B[1], r: B[2], seed: 3 });
  const sNk = F.nkCell(mid, { x: N[0], y: N[1], r: N[2], seed: 5 });
  names.add(sB.grp, { kind: 'prep-b', name: 'Surviving B cell', fill: INK.type, gloss: 'Chemotherapy reduces B cells sharply before Day 0; the few left still carry CD19.' });

  return { grp, fz, V, survNk: sNk.edge(88, -0.5).slice(0, 2) };
}

/** drops of the chemotherapy in the blood, in the colour of what the bags hold */
function drops(p, list, r, k = 0) {
  const c = { lit: mix(CHEMO.lit, F.GROUND.blood, k), ink: mix(mix(CHEMO.sh, PEN, 0.6), F.GROUND.blood, k) };
  for (const [x, y, s = 1] of list) el('circle', { cx: x, cy: y, r: r * s, fill: c.lit, stroke: c.ink, 'stroke-width': 1.1 }, p);
}

/** where the two bags of chemotherapy hang, and where their lines join and run to the vessel: the same in steps 5 and 6 */
const CHEMO_AT = (L) => by(L, { w: 66, h: 100, y: 326, a: 334, b: 458, join: 452 }, { w: 50, h: 74, y: 268, a: 336, b: 470, join: 346, x: 403 }, { w: 40, h: 60, y: 272, a: 194, b: 274, join: 350, x: 220 });

/** the two bags on their lines, which join in one: full and running into the vessel, or run out, the line taken off it */
function chemoLines(back, mid, L, V, fluid, running) {
  const Q = CHEMO_AT(L), tw = by(L, 3.6, 3.2, 3), r = by(L, 14, 11, 10), P = [Q.a, Q.b].map((x, i) => filmBag(mid, { x, y: Q.y, w: Q.w, h: Q.h, fluid: CHEMO, level: running ? 0.74 : 0.04, seed: i + 1 }).port), wall = V.top - V.th / 2;
  const down = ([x, y], to) => `M${fx(x)},${fx(y)}V${Q.join - r}Q${fx(x)},${Q.join} ${fx(x + Math.sign(to - x) * r)},${Q.join}`, mark = mix(CHEMO.sh, PEN, 0.62);
  if (Q.x) {
    const end = running ? V.top + V.th / 2 + 9 : Q.join + r + 14;
    tube(back, `${down(P[1], Q.x)}H${Q.x}`, fluid, tw);
    tube(back, `${down(P[0], Q.x)}H${Q.x - r}Q${Q.x},${Q.join} ${Q.x},${Q.join + r}V${fx(end)}`, fluid, tw);
    if (running) chevron(mid, Q.x, (Q.join + wall) / 2 + 6, 90, mark, 6, 1.9); else endCap(mid, Q.x, end, tw, 90);
  } else {
    const end = running ? V.x0 + 12 : V.x0 - 36;
    tube(back, down(P[1], V.x0), fluid, tw);
    tube(back, `${down(P[0], V.x0)}H${end}`, fluid, tw);
    if (running) chevron(mid, V.x0 - 26, Q.join, 0, mark, 7, 1.9); else endCap(mid, end, Q.join, tw, 0);
  }
  return Q;
}
/** the cap on a line that has been taken off */
const endCap = (p, x, y, w, deg) => thing(p, cut(at(x, y, w)(deg ? [[-0.95, -0.4], [0.95, -0.4], [0.8, 2.4], [-0.8, 2.4]] : [[-0.4, -0.95], [2.4, -0.8], [2.4, 0.8], [-0.4, 0.95]]), w * 0.3), STEEL_D, { lw: 0.9, depth: 1 });

function* drawS5(root, L, warn, prep) {
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const { grp, back, mid, labs } = vignette(root, L, 5, isC ? 'Hospital · Stored, then chemotherapy' : 'Hospital · Stored, then lymphodepletion');
  const { fz, V } = prep, dyingG = g(mid), capsG = g(mid);

  const Q = chemoLines(back, mid, L, V, CHEMO, true);

  yield;
  // the dying: the paler ones, their nuclei in pieces
  const dying = by(L,
    [[602, 374, 'cd8', 27], [694, 292, 'bCell', 26], [786, 274, 'cd4', 25], [922, 276, 'cd8', 27], [708, 440, 'nk', 28], [872, 452, 'bCell', 26], [1062, 358, 'cd4', 25]],
    [[78, 552, 'cd8', 19], [146, 449, 'bCell', 19], [252, 445, 'cd4', 18], [350, 455, 'cd8', 19], [186, 550, 'nk', 20], [446, 552, 'bCell', 19]],
    [[52, 592, 'cd8', 18.5], [124, 460, 'bCell', 18.5], [200, 505, 'cd4', 0], [124, 581, 'nk', 19.5], [206, 580, 'cd8', 18.5]]).filter((q) => q[3]);
  const cells = dying.map(([x, y, entity, r0], i) => F.dyingCell(dyingG, { x, y, r: r0, entity, seed: i + 2, emph: 'context' }));
  yield;
  drops(capsG, by(L,
    [[574, 446, 1.1], [588, 428], [592, 462, 0.9], [612, 446, 1.1], [634, 464], [642, 430, 0.9], [668, 466], [646, 378, 0.9], [748, 396, 0.8], [776, 434], [822, 456, 0.8], [650, 262, 0.8], [738, 258, 0.9], [856, 266, 0.8], [944, 464, 0.8], [986, 280, 0.7]],
    [[402, 433, 1.1], [390, 451], [416, 449, 0.9], [404, 468], [430, 437, 0.9], [374, 435], [308, 433, 0.8], [470, 462, 0.9], [484, 532, 0.8], [312, 561, 0.8], [126, 528, 0.7]],
    [[220, 453, 1.1], [209, 464], [229, 469, 0.9], [216, 480], [198, 450, 0.8], [172, 454, 0.9], [86, 445, 0.8], [166, 587, 0.8], [88, 585, 0.7], [236, 551, 0.7]]), by(L, 3.6, 3.2, 3.1));

  F.caps(labs, by(L, V.x0, 20, 12), by(L, 196, V.top - 15, V.top - 18), 'Patient’s bloodstream', { fill: INK.type2 });
  const rim = cells[isC || isT ? (isC ? 2 : 4) : 4].edge(96, -0.5);
  if (isC) {
    F.caps(labs, 68, 175, '1 · Stored', { anchor: 'middle', fill: ROLE.go.text });
    F.lines(labs, 68, 345, [[['On site first', 'fk-name', CD8_TX]], 'confirmed'], 'fk-gloss', { anchor: 'middle', lh: 15, fill: INK.type2 });
    goes(mid, fz.right[0] + 8, 266, 158, 266, { w: 1.7, size: 5 });
    F.text(labs, 143, 254, 'Then', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.caps(labs, 238, 175, '2 · Chemotherapy', { anchor: 'middle', fill: INK.type2 });
    F.text(labs, 188, 220, 'Fludarabine', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.text(labs, 316, 202, 'Cyclophosphamide', 'fk-gloss', { anchor: 'end', fill: INK.type });
    label(labs, { x: 164, y: 523, anchor: 'middle', name: 'White cells thinned', gloss: ['makes room & frees signals'], fill: INK.type });
    label(labs, { x: 104, y: 662, anchor: 'end', name: 'Dying cells', fill: INK.type2, to: rim.slice(0, 2) });
    label(labs, { x: 218, y: 662, name: 'Few survivors', fill: INK.type2, to: prep.survNk });
    if (warn) riskCallout(grp, { x: 12, y: 678, w: 304, lh: 16, lines: ['This chemotherapy itself causes low', 'blood counts and infection risk.'] });
    notes13(labs, 164, warn ? 747 : 706, ['Next (Days −2 to −1): a short pause', 'lets chemotherapy clear before Day 0.'], { anchor: 'middle', lh: 16 });
  } else if (isT) {
    F.caps(labs, 108, 175, '1 · Stored first', { anchor: 'middle', fill: ROLE.go.text });
    label(labs, { x: 108, y: 357, anchor: 'middle', name: 'CAR-T on site', gloss: ['confirmed first'], fill: CD8_TX });
    goes(mid, fz.right[0] + 14, 266, 262, 266);
    F.text(labs, 221, 252, 'Only then', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.caps(labs, 403, 175, '2 · Chemotherapy', { anchor: 'middle', fill: INK.type2 });
    F.text(labs, Q.a, 214, 'Fludarabine', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.text(labs, Q.b, 214, 'Cyclophosphamide', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    label(labs, { x: 300, y: 503, anchor: 'middle', name: 'Existing white cells thinned', gloss: ['makes room & frees survival signals'], fill: INK.type });
    label(labs, { x: 168, y: 638, anchor: 'end', name: 'Dying white cells', fill: INK.type2, to: rim.slice(0, 2) });
    label(labs, { x: 446, y: 638, name: 'Few survivors', fill: INK.type2, to: prep.survNk });
    if (warn) riskCallout(grp, { x: 20, y: 658, w: 560, lh: 16, lines: ['This chemotherapy itself causes low blood counts and infection risk.'] });
    note13(labs, 580, warn ? 716 : 682, 'Next (Days −2 to −1): a short pause lets chemotherapy clear before Day 0.', { anchor: 'end' });
  } else {
    F.caps(labs, 122, 196, '1 · Stored first', { anchor: 'middle', fill: ROLE.go.text });
    label(labs, { x: 122, y: 492, anchor: 'middle', name: 'Frozen CAR-T on site', gloss: ['confirmed before chemotherapy'], fill: CD8_TX });
    goes(mid, fz.right[0] + 14, 346, 284, 346, { w: 2, size: 6.5 });
    F.text(labs, 253, 331, 'Only then', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.caps(labs, 396, 196, '2 · Chemotherapy', { anchor: 'middle', fill: INK.type2 });
    F.text(labs, Q.a, 250, 'Fludarabine', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    F.text(labs, Q.b, 250, 'Cyclophosphamide', 'fk-gloss', { anchor: 'middle', fill: INK.type });
    label(labs, { x: 836, y: 360, anchor: 'middle', name: 'Existing white cells thinned', gloss: ['makes room & frees survival signals'], fill: INK.type });
    label(labs, { x: 684, y: 548, anchor: 'end', name: 'Dying white cells', fill: INK.type2, to: rim.slice(0, 2) });
    label(labs, { x: 970, y: 548, name: 'Few survivors', fill: INK.type2, to: prep.survNk });
    if (warn) riskCallout(grp, { x: 28, y: 580, w: 540, lh: 18, lines: ['This chemotherapy itself causes low blood counts and infection risk.'] });
    note13(labs, 1122, 602, 'Next (Days −2 to −1): a short pause lets chemotherapy clear before Day 0.', { anchor: 'end' });
  }
  return { grp, anim: { dyingG, capsG } };
}

function* drawS6(root, L, prep) {
  const { grp, back, mid, labs } = vignette(root, L, 6, 'Hospital · A short pause');
  const isC = L.name === 'compact', isT = L.name === 'tablet', { V } = prep;
  // the same store, bags and vessel: the bags have run out and their line is off, nothing is given for two days, and the
  // last drops go
  const Q = chemoLines(back, mid, L, V, FILM, false), mx = (Q.a + Q.b) / 2;
  drops(mid, by(L, [[676, 306], [752, 452, 0.8], [902, 440, 0.9], [946, 296, 0.8]], [[246, 466], [420, 550, 0.9], [342, 445, 0.7]], [[150, 462], [118, 580, 0.8], [214, 592, 0.9]]), by(L, 3.6, 3.2, 3.1), 0.6);
  F.caps(labs, by(L, V.x0, 20, 12), by(L, 196, V.top - 15, V.top - 18), 'Patient’s bloodstream', { fill: INK.type2 });
  if (isC) {
    F.caps(labs, 70, 175, 'Waiting safely', { anchor: 'middle', fill: ROLE.go.text });
    F.lines(labs, 68, 345, [[['Still frozen', 'fk-name', CD8_TX]], 'ready for Day 0'], 'fk-gloss', { anchor: 'middle', lh: 15, fill: INK.type2 });
    F.caps(labs, mx, 220, 'Chemo over', { anchor: 'middle', fill: INK.type2 });
    label(labs, { x: 316, y: 368, anchor: 'end', name: '2-day pause', gloss: ['Days −2 to −1'], fill: INK.type });
    label(labs, { x: 164, y: 523, anchor: 'middle', name: 'Chemotherapy clears', gloss: ['so it will not harm the new cells'], fill: INK.type });
    notes13(labs, 164, 700, ['Space and survival signals', 'remain available for Day 0.'], { anchor: 'middle', lh: 16 });
  } else if (isT) {
    F.caps(labs, 108, 175, 'Waiting safely', { anchor: 'middle', fill: ROLE.go.text });
    label(labs, { x: 108, y: 357, anchor: 'middle', name: 'Still frozen', gloss: ['ready for Day 0'], fill: CD8_TX });
    F.caps(labs, mx, 175, 'Chemotherapy over', { anchor: 'middle', fill: INK.type2 });
    label(labs, { x: Q.x + 18, y: 364, name: '2-day pause', gloss: ['Days −2 to −1', 'before infusion'], fill: INK.type });
    label(labs, { x: 300, y: 503, anchor: 'middle', name: 'Chemotherapy clears', gloss: ['so it will not harm the cells about to be infused'], fill: INK.type });
    note13(labs, 580, 681, 'Space and survival signals remain available for Day 0.', { anchor: 'end' });
  } else {
    F.caps(labs, 122, 196, 'Waiting safely', { anchor: 'middle', fill: ROLE.go.text });
    label(labs, { x: 122, y: 492, anchor: 'middle', name: 'Still frozen on site', gloss: ['ready for Day 0'], fill: CD8_TX });
    F.caps(labs, mx, 196, 'Chemotherapy over', { anchor: 'middle', fill: INK.type2 });
    label(labs, { x: mx, y: 492, anchor: 'middle', name: '2-day pause', gloss: ['Days −2 to −1'], fill: INK.type });
    label(labs, { x: 836, y: 360, anchor: 'middle', name: 'Chemotherapy clears', gloss: ['so it will not harm the cells about to be infused'], fill: INK.type });
    note13(labs, 1122, 548, 'Space and survival signals remain available for Day 0.', { anchor: 'end' });
  }
  return { grp };
}

function* drawS7(root, L, names) {
  const { grp, back, mid, labs } = vignette(root, L, 7, 'Hospital · Thaw & infuse');
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const S = by(L,
    { bath: { x: 196, y: 398, w: 196, h: 112, floor: 590 }, floor: 590, pat: [522, 1.12], pole: 826, bag: [776, 62, 92], top: 226, tw: 3.8 },
    { bath: { x: 176, y: 252, w: 168, h: 96 }, floor: 679, pat: [152, 0.97], pole: 416, bag: [372, 56, 83], top: 372, tw: 3.4 },
    { bath: { x: 98, y: 244, w: 136, h: 78 }, floor: 640, pat: [92, 0.82], pole: 288, bag: [250, 47, 70], top: 364, tw: 3.1 });
  const bath = waterBath(back, S.bath), [, tTop] = bath.th.top;

  // the stand, the bag on its hook, and the line down into the arm
  const [bx, bw, bh] = S.bag, by0 = S.top + 14, k = S.pat[1];
  tube(back, `M${S.pole},${S.floor - 14}V${S.top + 8}Q${S.pole},${S.top} ${S.pole - 8},${S.top}H${bx + 6}Q${bx},${S.top} ${bx},${S.top + 6}V${by0 + 1}`, STEEL, by(L, 4, 3.6, 3.2));
  for (const q of [-1, -0.36, 0.36, 1]) { const u = q * by(L, 26, 25, 22);  rod(back, [[S.pole, S.floor - 16], [S.pole + u, S.floor - 6]], STEEL, by(L, 3.4, 3, 2.8)); thing(back, circleD(S.pole + u, S.floor - 3.4, 3.4), STEEL_D, { lw: 0.9, depth: 1.2 }); }
  const pat = patient(back, { x: S.pat[0], y: S.floor - 100 * k, s: k });
  standLine(back, S.pat[0] - 60 * k, S.pat[0] + 176 * k, S.floor + 1);
  standLine(back, S.pole - by(L, 34, 33, 29), S.pole + by(L, 34, 33, 29), S.floor + 1);
  if (S.bath.floor) standLine(back, S.bath.x - S.bath.w * 0.5, S.bath.x + S.bath.w * 0.5, S.floor + 1);
  yield;
  const bag = filmBag(mid, { x: bx, y: by0 + bw * 0.07 + bh / 2, w: bw, h: bh, fluid: CART, level: 0.42, cells: CART_C, tag: true, seed: 4 });
  const [px, py] = bag.port, [ax, ay] = pat.arm, dc = by(L, 24, 21, 19);
  const line = [[px, py + dc + 8], [px + 2, ay + 60 * k], [lerp(px, ax, 0.5), ay + 6 * k], [ax + 8 * k, ay + 1 * k]];
  flow(mid, line, CART, S.tw, 0.5, 5.5 + S.tw * 0.4);
  // the drip chamber
  rod(mid, [[px, py], [px, py + 5]], CART, S.tw);
  thing(mid, cut(box(px - dc * 0.24, py + 4, dc * 0.48, dc), dc * 0.18), FILM, { lw: 1, depth: 1.6 });
  el('path', { d: rrect(px, py + 4 + dc * 0.72, dc * 0.34, dc * 0.4, dc * 0.1), fill: CART.lit }, mid);
  el('circle', { cx: px, cy: py + 4 + dc * 0.3, r: dc * 0.085, fill: CART.sh }, mid);

  if (isC) {
    F.text(labs, bath.th.top[0] + 12, tTop + 8, '37 °C', 'fk-gloss', { fill: INK.type });
    label(labs, { x: 188, y: 242, name: 'Thawed at', gloss: ['the bedside'], fill: INK.type });
    goes(mid, 98, 298, 98, 328, { color: INK.lead, w: 1.6, size: 5.5 });
    label(labs, { x: 164, y: 684, anchor: 'middle', name: 'One small bag · 10–100 mL', fill: CD8_TX });
    F.lines(labs, 164, 704, ['Tens to a few hundred', 'million CAR-T cells'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 16 });
    miniClock(labs, { x: 84, y: 745, r: 6.5 });
    F.text(labs, 98, 750, 'Infused in a few minutes', 'fk-gloss', { fill: INK.type });
  } else if (isT) {
    F.text(labs, bath.th.top[0] + 13, tTop + 8, '37 °C', 'fk-gloss', { fill: INK.type });
    label(labs, { x: 288, y: 248, name: 'Thawed at the bedside', gloss: ['warm water bath'], fill: INK.type });
    goes(mid, 176, 316, 176, 348, { color: INK.lead, w: 1.6, size: 5.5 });
    label(labs, { x: 438, y: 429, name: 'One small bag', gloss: ['10–100 mL'], fill: CD8_TX });
    F.lines(labs, 438, 465, ['Tens to a few hundred', 'million CAR-T cells'], 'fk-gloss', { fill: INK.type2, lh: 16 });
    miniClock(labs, { x: 445, y: 523, r: 7 });
    F.text(labs, 460, 528, 'A few minutes', 'fk-name', { fill: INK.type });
    F.text(labs, 460, 545, 'brief, undramatic', 'fk-gloss', { fill: INK.type2 });
  } else {
    F.text(labs, bath.th.top[0] + 14, tTop + 9, '37 °C', 'fk-gloss', { fill: INK.type });
    label(labs, { x: S.bath.x, y: S.floor + 27, anchor: 'middle', name: 'Thawed at the bedside', gloss: ['warm water bath'], fill: INK.type });
    goes(mid, 322, 398, 402, 398, { color: INK.lead, w: 1.6, dash: '4 4', size: 5.5 });
    label(labs, { x: 872, y: 274, name: 'One small bag', gloss: ['10–100 mL'], fill: CD8_TX });
    F.text(labs, 872, 310, 'Tens to a few hundred million CAR-T cells', 'fk-gloss', { fill: INK.type2 });
    miniClock(labs, { x: 879, y: 392, r: 7.5 });
    F.text(labs, 895, 397, 'A few minutes', 'fk-name', { fill: INK.type });
    F.text(labs, 895, 415, 'brief, undramatic infusion', 'fk-gloss', { fill: INK.type2 });
    notes13(labs, 872, 488, ['The starting dose is small;', 'real growth comes next.']);
  }

  bag.grp.setAttribute('data-jr', 's7-bag');
  names.add(bag.grp, { kind: 's7-bag', name: 'Thawed CAR-T bag', fill: CD8_TX, gloss: 'Usually just 10–100 mL containing tens to a few hundred million CAR-carrying T cells.' });
  names.add(bath.grp, { kind: 's7-bath', name: 'Warm water bath', fill: INK.type, gloss: 'Thaws the frozen batch at 37 °C right at the bedside so it can be infused immediately.' });

  return { grp };
}

/** the ground of steps 8 and 9: bone marrow, where a cancer of B cells lives; it stands through both */
function drawBody(grp, L) {
  // a few fat cells, by seeds that keep them clear of the names
  F.boneMarrow(grp, { trabeculae: 0, sinusoid: false, ...by(L,
    { x: 28, y: 172, w: 456, h: 446, rim: 17, rx: 30, fat: 3, seed: 51 },
    { x: 20, y: 162, w: 560, h: 200, rim: 13, rx: 24, fat: 2, seed: 48 },
    { x: 12, y: 153, w: 304, h: 206, rim: 10, rx: 18, fat: 2, seed: 54 }) });
}

function* drawS8Field(root, L, names) {
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const { grp, mid, labs } = vignette(root, L, 8, 'Inside the body · Bone marrow');
  const S = by(L,
    { can: [346, 364, 64], kill: 50, help: [122, 300, 25], div: [130, 500, 34], dead: [376, 508, 42], ring: 13.5, chip: 12 },
    { can: [366, 266, 42], kill: 34, help: [80, 254, 22], div: [164, 294, 21], dead: [506, 252, 31], ring: 9.5, chip: 8.5 },
    { can: [216, 262, 35], kill: 28, help: [46, 236, 18], div: [70, 304, 17], dead: [276, 304, 23], ring: 8.5, chip: 7.5 });

  // the CAR T cell pressed on the cancer cell, its CARs closed on CD19; no MHC is needed, and the MHC pins stand by
  const [x, y, r] = S.can, ang = 172;
  const mhc = [102, 180, 258].map((a) => ({ deg: ang + a, pin: 'mhc', emph: 'context' })), cd19 = [68, 141, 219, 292].map((a) => ({ deg: ang + a, pin: 'antigen' }));
  const D = F.dock(mid, {
    ang, press: 0.13, pairs: [-1, 1].map((sg) => ({ a: 'car', b: 'antigen', off: sg * by(L, 13, 9, 7) })),
    a: { draw: F.carT, r: S.kill, granules: true, seed: 4, car: isC ? [76, 128, 180, 232, 278] : [64, 104, 144, 186, 228, 270] },
    b: { draw: F.cancerCell, x, y, r, seed: 14, pins: [...cd19, ...mhc] },
  });
  const killer = D.a, can = D.b, upper = D.pairs.map((q) => q.at).reduce((a, b) => (a[1] < b[1] ? a : b)), contact = D.contact;
  const rec = F.recognition(mid, { x: upper[0], y: upper[1], r: S.ring, line: 'cd8', chip: false });
  const face = contact.face.reduce((a, b) => (a[1] < b[1] ? a : b)), chipAt = [face[0] - by(L, 2, 1, 0), face[1] - S.chip - by(L, 16, 10, 9)];
  F.chip(rec.grp, { x: chipAt[0], y: chipAt[1], r: S.chip, sign: 1, state: 'on' });

  yield;
  const tHelp = F.tCell(mid, { x: S.help[0], y: S.help[1], r: S.help[2], kind: 'cd4', car: true, seed: 3, granules: false });
  const tDiv = dividingCarT(mid, { x: S.div[0], y: S.div[1], r: S.div[2], ang: -18 });
  const canDead = F.dyingCell(mid, { x: S.dead[0], y: S.dead[1], r: S.dead[2], entity: 'cancer', seed: 6, emph: 'context' });

  if (isC) {
    F.text(labs, 60, 183, 'CAR-T', 'fk-name', { fill: CD8_TX });
    F.text(labs, 160, 196, '+ activates', 'fk-gloss', { anchor: 'middle', fill: GO_ON_FIELD });
    F.text(labs, 304, 183, 'Cancer (CD19)', 'fk-name', { anchor: 'end', fill: CAN_TX });
    F.text(labs, 24, 345, 'Divides: keeps CAR', 'fk-gloss', { fill: CD8_TX });
    F.text(labs, 304, 345, 'Killed target', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
  } else if (isT) {
    F.text(labs, 100, 194, 'CAR-T (CD8 & CD4)', 'fk-name', { fill: CD8_TX });
    F.text(labs, chipAt[0] - 14, 194, 'Match (+ activates)', 'fk-gloss', { anchor: 'middle', fill: GO_ON_FIELD });
    F.text(labs, 502, 194, 'Cancer (CD19)', 'fk-name', { anchor: 'end', fill: CAN_TX });
    F.text(labs, 40, 344, 'Dividing CAR-T · daughters keep CAR', 'fk-gloss', { fill: CD8_TX });
    label(labs, { x: 564, y: 326, anchor: 'end', name: 'Killed target', gloss: ['programmed cell death'], fill: INK.type2 });
  } else {
    F.text(labs, chipAt[0] - 35, chipAt[1] - 22, 'Match (+ activates)', 'fk-gloss', { anchor: 'middle', fill: GO_ON_FIELD });
    const hRim = tHelp.edge(-96, -0.5), up = can.pinList.filter((q) => q.pin === 'antigen').sort((a, b) => a.head[1] - b.head[1] || b.head[0] - a.head[0]).find((q) => q.head[0] > x) || can.pinList[0];
    label(labs, { x: 108, y: 212, name: 'CAR-T cells', gloss: ['CD8 & CD4'], fill: CD8_TX, to: [hRim[0], hRim[1]] });
    label(labs, { x: 466, y: 212, anchor: 'end', name: 'CD19-positive cancer cell', gloss: ['CAR binds CD19'], fill: CAN_TX, to: headRim({ at: up.head, r: Math.hypot(up.tip[0] - up.head[0], up.tip[1] - up.head[1]) }, -90) });
    const dRim = tDiv.cell.edge(131, -0.5), deadRim = canDead.edge(92, -0.5);
    label(labs, { x: 50, y: 570, name: 'Dividing CAR-T', gloss: ['CAR gene in DNA: daughters keep it'], fill: CD8_TX, to: [dRim[0], dRim[1]] });
    label(labs, { x: 466, y: 570, anchor: 'end', name: 'Killed target', gloss: ['programmed cell death'], fill: INK.type2, to: [deadRim[0], deadRim[1]] });
  }

  killer.grp.setAttribute('data-jr', 's8-cart');
  names.add(killer.grp, { kind: 's8-cart', name: 'Activated CAR-T cell', fill: CD8_TX, gloss: 'Binds CD19 directly without MHC class I, releases cytotoxic granules, and multiplies.' });
  names.add(can.grp, { kind: 's8-cancer', name: 'CD19-positive cancer cell', fill: CAN_TX, gloss: 'Displays CD19 (lavender knobs) on its outer surface, the CAR’s target. The tan pins are MHC class I.' });
  names.add(rec.grp, { kind: 's8-rec', name: 'CAR–CD19 recognition', fill: GO_ON_FIELD, pad: 8, gloss: 'The + mark is the activating signal. Second-generation CARs deliver signals 1 and 2 together.' });
  names.add(tDiv.grp, { kind: 's8-div', name: 'Dividing CAR-T cell', fill: CD8_TX, gloss: 'Because the CAR gene is integrated into DNA, both daughter cells inherit the receptor.' });
  names.add(canDead.grp, { kind: 's8-dead', name: 'Killed target (apoptosis)', fill: INK.type, gloss: 'Apoptosis (programmed cell death): the cell shrinks, blebs, and breaks into membrane-wrapped fragments.' });

  return { grp };
}

function* drawS9Field(root, L, names) {
  const isC = L.name === 'compact', isT = L.name === 'tablet';
  const { grp, mid, labs } = vignette(root, L, 9, 'Months to years later');

  // the few CAR T cells left, the same cell as before, paler and smaller; the B cells that have come back, in full colour
  const few = by(L, [[118, 306, 26, 'cd8'], [184, 364, 20, 'cd4']], [[96, 268, 21, 'cd8'], [152, 304, 16.5, 'cd4']], [[60, 258, 18.5, 'cd8'], [102, 300, 15, 'cd4']]);
  const scarce = few.map(([x, y, r, kind], i) => F.tCell(mid, { x, y, r, kind, seed: i + 3, car: true, emph: i ? 'faint' : 'context', granules: false }));
  yield;
  const come = by(L, [[346, 296, 40, 3], [402, 398, 37, 5], [288, 444, 38, 8], [152, 494, 41, 2]], [[322, 226, 28, 3], [416, 268, 28, 5], [508, 222, 29, 8]], [[224, 214, 22, 3], [280, 256, 22, 5], [186, 276, 22, 8]]);
  const bs = come.map(([x, y, r, seed]) => bCellCd19(mid, { x, y, r, seed })), bRef = bs[by(L, 2, 1, 1)];

  if (isC) {
    label(labs, { x: 60, y: 183, name: 'Waning CAR-T', gloss: ['if active, B cells absent'], fill: INK.type2 });
    label(labs, { x: 304, y: 328, anchor: 'end', name: 'B cells return', gloss: ['CD19-positive · CAR-T faded'], fill: INK.type });
  } else if (isT) {
    label(labs, { x: 100, y: 194, name: 'Scarce, waning CAR-T', gloss: ['if active, B cells stay absent'], fill: INK.type2 });
    label(labs, { x: 564, y: 327, anchor: 'end', name: 'Normal B cells return', gloss: ['as active CAR-T fades · carry CD19'], fill: INK.type });
  } else {
    const mRim = scarce[0].edge(-92, -0.5);
    label(labs, { x: 108, y: 212, name: 'Scarce, waning CAR-T', gloss: ['if active, B cells stay absent'], fill: INK.type2, to: [mRim[0], mRim[1]] });
    label(labs, { x: 466, y: 570, anchor: 'end', name: 'Normal B cells return', gloss: ['as CAR-T fades · carry CD19'], fill: INK.type, to: headRim(bRef.cd19Tips.reduce((a, b) => (b.at[1] > a.at[1] ? b : a)), 80) });
  }

  scarce[0].grp.setAttribute('data-jr', 's9-cart');
  bRef.grp.setAttribute('data-jr', 's9-bcell');
  names.add(scarce[0].grp, { kind: 's9-cart', name: 'Trace memory CAR-T cell', fill: CD8_TX, gloss: 'A few linger as memory cells, drawn paler and smaller here as they wane. Where active CAR-T cells persist, normal B cells stay absent.' });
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

  const names = F.namer(ctx, { minHit: 40, keepOut: () => (E ? E.keepOut : []) });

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
    if (i >= 7) E.marrow?.flush();
    E.rail.render(i, day, k);
    E.chart?.render(i, day, k);
  }

  // The figure mounts with step 1. The scenes of the other steps follow while the page is at rest, a piece at a time, or
  // at once when one is asked for (late.at); all of them lie in groups that are hidden till their step
  function* draw(root, L) {
    late.begin(root);
    E?.marrow?.cancel();
    const rail = buildRail(root, L), main = g(root);
    const e = E = { L, rail, main, prep: null, body: null, marrow: null, chart: null, V: [], keepOut: [[0, 0, L.w, rail.bottom + 6]] };
    yield;
    batch = F.labelBatch();
    e.V[0] = yield* drawS1(main, L, names);
    batch.end();

    const scene = (i, make) => {   // (one to a step)
      let it = null;
      const next = () => { if (!it) { batch = F.labelBatch(); it = make(); } if (it.next().done) batch.end(); else late.at(i, next); };
      late.at(i, next);
    };
    scene(1, function* () { e.V[1] = yield* drawS2(main, L, names); });
    scene(2, function* () { e.V[2] = yield* drawS3(main, L, names); });
    scene(3, function* () { e.V[3] = yield* drawS4(main, L, warn, names); });
    scene(4, function* () {
      e.prep = yield* drawPrepShared(main, L, names);
      main.insertBefore(e.prep.grp, main.firstChild);
      yield;
      e.V[4] = yield* drawS5(main, L, warn, e.prep);
    });
    scene(5, function* () { e.V[5] = yield* drawS6(main, L, e.prep); });
    scene(6, function* () { e.V[6] = yield* drawS7(main, L, names); });
    scene(7, function* () {
      e.body = hidden(g(main, { class: 'jr-body' }));
      // the marrow is the costliest drawing: when the scene is drawn again at one go, it is left for idle time, or till step 8 opens
      if (late.ready < 7) drawBody(e.body, L); else e.marrow = F.later(() => { drawBody(e.body, L); return true; });
      yield;
      e.V[7] = yield* drawS8Field(main, L, names);
      yield;
      e.chart = yield* buildChart(main, L);
      e.chart.nameParts(names);
    });
    scene(8, function* () { e.V[8] = yield* drawS9Field(main, L, names); main.insertBefore(e.V[8].grp, e.chart.wrap); });
    // Ensure initial non-overlapping state before stepper attaches
    late.reset();
  }

  /** the state before step 1, of what each step brings */
  const RESET = [
    () => { for (let i = 0; i < 9; i++) prog[`p${i}`] = 0; hidden(E.V[0].grp); renderTime(); },
    () => {
      const { removedG, actG } = E.V[1].anim;
      hidden(E.V[1].grp);
      F.setAutoAlpha(removedG, 1);
      gsap.set(removedG, { y: 0 });
      gsap.set(actG, { opacity: 0.7 });
    },
    () => { const { geneG, pinsG, nbCarPins } = E.V[2].anim; for (const n of [E.V[2].grp, geneG, pinsG, nbCarPins]) if (n) hidden(n); },
    () => {   // the gauge and the release checks
      const { gauge: g4, frozenG, checkRows } = E.V[3].anim;
      gsap.set(g4.fillEl, { attr: g4.zeroAttrs });
      for (const n of [E.V[3].grp, g4.gapG, frozenG, ...checkRows]) if (n) hidden(n);
    },
    () => { for (const n of [E.prep.grp, E.V[4].grp, E.V[4].anim.capsG, E.V[4].anim.dyingG]) hidden(n); },
    () => hidden(E.V[5].grp),
    () => hidden(E.V[6].grp),
    () => { const c = E.chart; for (const n of [E.V[7].grp, E.body, c.wrap, c.xAxis8, c.xAxis9, c.m8, c.m9, c.lab8, c.lab9, c.brkG]) hidden(n); renderTime(); },
    () => hidden(E.V[8].grp),
  ];

  function enterStep(tl, i) {
    if (!E) return;
    if (i > 0) F.fade(tl, E.V[i - 1].grp, 0, 0, 0.35);
    F.fade(tl, E.V[i].grp, 1, i === 0 ? 0.05 : 0.2, 0.45);

    // Continuity: prepShared holds across steps 5 & 6 (indices 4 & 5)
    if (i === 4) F.fade(tl, E.prep.grp, 1, 0.2, 0.45);
    if (i === 6) F.fade(tl, E.prep.grp, 0, 0, 0.35);

    // Continuity: the tissue and the chart hold across steps 8 & 9 (indices 7 & 8)
    if (i === 7) {
      F.fade(tl, E.body, 1, 0.2, 0.45);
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
      F.fade(tl, E.V[1].anim.removedG, 0.82, 0.3, 0.55);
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

  const late = lateSteps(ctx, { steps: Array.from({ length: 9 }, (_, i) => (tl) => enterStep(tl, i)), reset: RESET, done: () => names.sync() });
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

  await F.breathe();
  stepper = ctx.ui.stepper({
    steps: late.steps,
    phases: [
      { label: 'Collect', steps: [0] },
      { label: 'Manufacture', steps: [1, 2, 3] },
      { label: 'Prepare', steps: [4, 5] },
      { label: 'Infuse', steps: [6] },
      { label: 'Inside the body', short: 'In the body', steps: [7, 8] },
    ],
    reset: late.reset,
    onChange() {
      names.hide();
      renderTime();
      names.syncAfter(stepper);
    },
  });

  late.start(stepper);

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
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) late.need(stepper.index + 1); (dx < 0 ? stepper.next : stepper.prev)(); }
  });
  ctx.on(st.root, 'pointercancel', () => { sx = null; });

  return {
    destroy() { E?.marrow?.cancel(); names.hide(); },
  };
}
