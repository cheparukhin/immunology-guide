// ch05-kill · Figure 5.2 "How a killer T cell kills", on the Focus kit (assets/js/focus/).
//
// The guide's kill grammar (FIGURE-AUDIT §2 E, §4 rule 6): one contact at two scales. The cell-scale
// scene is one group under a camera: cell steps (1, 3, 6, 7, 8) draw it large, with a column that
// names each part where it acts and counts the outcome; loupe steps (2, 4, 5) shrink the killer and
// its target to a small, pale view beside one large loupe on the contact, the only place molecules,
// perforin and granzymes appear. The killer docks on top of its target, so the cell-scale contact and
// the loupe (T cell above the cleft, target below) face the same way.
//   1 patrol       the killer touches two body cells (self peptides only) and reaches its target
//   2 match        loupe: the TCR head to head on the foreign peptide in MHC I, CD8 on α3; ~3 of
//                  many thousands of MHC I are enough (an illustrative tally)
//   3 seal, aim    the killer spreads flat against the target over the three foreign peptides (now in
//                  the cleft, between the ring's bridges); its centrosome swings to the contact and the
//                  granules follow; the contact face-on (a ring need not be complete to kill)
//   4 fire         loupe: a granule fuses beside the receptors, inside the ring (the membrane bends up
//                  into its wall, open to the cleft); perforin binds, gathers into a ring and inserts as
//                  a pore; the clock starts at 0 s
//   5 enter        loupe: the ring inserts as a second pore; granzymes pass through; the first pore
//                  reseals (≤ 80 s) while the later one is still open, a granzyme in it
//   6 apoptosis    the target rounds up and breaks into fragments; a macrophage engulfs them; the
//                  killer, intact, touches the target until it breaks up, then lets go
//   7 move on      the killer crawls to its next target and docks on it (real rates, sourced)
//   8 ripples      during that contact it secretes IFN-γ, densest at its edge; hours later
//                  neighbours show more MHC I and PD-L1
// Phones: the loupe replaces the cells; "Show the cells" peeks back at the two, with a key of their own.
// Captions are the draft's steps (content/drafts/05-t-cells.md), through the site stepper. Hover, tap
// or keyboard names any part (F.namer). Nothing moves on its own; reduced motion lands on end states.
//
// Parts the kit lacks are drawn below in its hand, as separate functions: adhesionSign (LFA-1 on ICAM-1 at
// cell scale), centrosome and microtubules, prepore (perforin gathering into a ring), faceOn (the synapse seen
// face-on), hud (the clock with its title and notes).
import * as F from '../focus/index.js';
import { lateSteps } from './shared/late.js';

const ID = 'ch05-kill';
const { INK, ROLE, SYN } = F;
const D2R = Math.PI / 180;
const fx = F.fx;

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 660 }, tablet: { w: 600, h: 820 }, compact: { w: 328, h: 800 } };

// the scene, in scene units (drawn at the close-up's scale): T1 the first target, T2 the next one,
// B body cells, M the macrophage. Desktop and tablet share one arrangement; phones are portrait.
const R1 = 140, R2 = 124, RK = 74;
// the docked killer: its cleft (scene units), which is what a receptor closed on its peptide spans, and its
// centre's distance from the contact (× RK)
const HOT = { len: 3.6, r: 6 }, CUP = 6.4, GAP = 19.6, DOCK = 0.98;
const PIN = { len: 0.112, r: 0.053 };   // MHC class I pins on a cell (× its radius)
const LET_GO = 30;   // how far off the dying target the killer stands once it has let go (scene units)
const DIP = 2.6;   // nm the killer's membrane comes down at a match
const SCENE = {
  wide: {
    T1: [0, 0, R1], T2: [500, -330, R2], dock2: 200,
    B: [[-596, 146, 114, 6, 4], [-516, -380, 106, 6, 5], [446, 306, 104, 7, 9], [-96, -668, 118, 7, 12], [96, 486, 104, 6, 16]],
    M: [-240, 250, 165], Mfrom: [-560, 640], K0: [-930, -120], probes: [[0, -78], [1, 82]],
  },
  tall: {
    T1: [0, 0, R1], T2: [236, -486, R2], dock2: 150,
    B: [[-300, -390, 100, 6, 5], [290, 310, 100, 7, 9]],
    M: [-250, 250, 140], Mfrom: [-480, 560], K0: [-590, -40], probes: [[0, 86]],
  },
};
// per layout: the arrangement, cameras ([tx, ty, s]: stage = t + s × scene), the loupe, text places
function geom(name) {
  if (name === 'compact') {
    return {
      name, A: SCENE.tall, phone: true, replace: true,
      cam: { wide: [160, 300, 0.34], close: [164, 318, 0.74], mid: [226, 262, 0.44], small: [164, 300, 0.4], meet: [163, 440, 0.89], peek: [163, 398, 0.89] },
      lp: { cx: 164, cy: 292, r: 148 }, s2: 6.2, dy2: -0.4, xs2: [10.6, -3.9, -15.6], s4: 4.4, dy4: 3.6, gran: 0.84, xs4: [2, 3.4, 17.2], pore4: 8,
      hud: [10, 38], key: { x: 16, y: 470, chars: 40 }, below: 462,
      peek: [268, 46],
    };
  }
  if (name === 'tablet') {
    return {
      name, A: { ...SCENE.wide, B: SCENE.wide.B.slice(0, 4) }, phone: true, replace: false,
      cam: { wide: [334, 336, 0.39], close: [300, 348, 1.02], mid: [400, 262, 0.5], small: [98, 340, 0.3] },
      lp: { cx: 386, cy: 316, r: 196 }, s2: 7.9, dy2: -0.6, xs2: [11, -4, -16], s4: 5.4, dy4: 4.4, gran: 0.92, xs4: [0.6, 3.2, 18.6], pore4: 8.4,
      hud: [16, 22], key: { x: 24, y: 560, chars: 40, cols: 2, colW: 280 }, below: 550,
    };
  }
  return {
    name, A: SCENE.wide, phone: false, replace: false,
    cam: { wide: [460, 395, 0.55], close: [474, 398, 1.2], mid: [505, 292, 0.75], small: [150, 386, 0.42] },
    lp: { cx: 592, cy: 352, r: 282 }, s2: 11.2, dy2: -0.9, xs2: [11.2, -4.1, -16.6], s4: 7.3, dy4: 5.4, gran: 1, xs4: [0, 3.2, 19.8], pore4: 8.6,
    hud: [24, 22], col: 900,
  };
}
const CAM = ['wide', 'small', 'close', 'small', 'small', 'mid', 'wide', 'wide'];   // per step
// on phones the loupe replaces the cells, and the peek shows the two of them: as large as the stage's width allows, close
// below what stands at the top (from step 4 the clock), with a key under them
const peekCam = (i) => (i === 1 ? 'meet' : 'peek');
const camStr = ([tx, ty, s]) => `translate(${fx(tx)} ${fx(ty)}) scale(${fx(s)})`;
const toStage = ([tx, ty, s], [x, y]) => [tx + s * x, ty + s * y];

// reader-facing words that change with the target (captions live in the draft)
const TXT = {
  virus: {
    target: 'Infected cell', pep: 'Viral peptide on MHC I', pepGloss: 'a piece of a viral protein', hotPin: 'MHC I + viral peptide',
    hotGloss: 'only on infected cells', next: 'another infected cell', frag: ['contents, virions too,', 'stay inside'],
    targetCard: 'A body cell making virus. A few of its MHC I show viral peptides, among many thousands of its own.',
  },
  cancer: {
    target: 'Cancer cell', pep: 'Mutant peptide on MHC I', pepGloss: 'from a mutated protein', hotPin: 'MHC I + mutant peptide',
    hotGloss: 'only on the cancer cell', next: 'another cancer cell', frag: ['contents stay inside'],
    targetCard: 'A few of its MHC I show mutant peptides (neoantigens), among many thousands of its own.',
  },
};
const CLOCK = ['0 s', '≤ 80 s: pores reseal', '≤ 2 min: target rounds up', 'Later'];

const CSS = `
[data-figure="${ID}"] .kl-scene-outer, [data-figure="${ID}"] .kl-lp-outer { transition: opacity 0.45s ease, visibility 0.45s; }
[data-figure="${ID}"] .kl-closeup .kl-scene-outer { opacity: 0; visibility: hidden; }
[data-figure="${ID}"] .kl-closeup.kl-peek .kl-scene-outer { opacity: 1; visibility: visible; }
[data-figure="${ID}"] .kl-peek .kl-lp-outer { opacity: 0; visibility: hidden; }
[data-figure="${ID}"] .kl-peeklabs { display: none; }
[data-figure="${ID}"] .kl-closeup.kl-peek .kl-peeklabs.is-now { display: inline; }
[data-figure="${ID}"] .kl-under { visibility: hidden !important; }
[data-figure="${ID}"].is-compact .fig__hud-top-right { flex-direction: row-reverse; max-width: none; }
[data-figure="${ID}"].is-compact .fig-tag-caps:last-child::after { content: " ·"; }
[data-figure="${ID}"] .kl-peekbtn { cursor: pointer; }
[data-figure="${ID}"] .kl-peekbtn:focus { outline: none; }
[data-figure="${ID}"] .kl-peekbtn:focus-visible .kl-peek-frame { stroke: var(--fk-type, #1d1c1a); stroke-width: 2; }
[data-figure="${ID}"] .kl-peek-t2, [data-figure="${ID}"] .kl-peek .kl-peek-t1 { display: none; }
[data-figure="${ID}"] .kl-peek .kl-peek-t2 { display: inline; }
@media (prefers-reduced-motion: reduce) {
  [data-figure="${ID}"] .kl-scene-outer, [data-figure="${ID}"] .kl-lp-outer { transition: none; }
}
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// ================================================================== parts the kit lacks
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const ease01 = (t) => { const u = F.clamp(t, 0, 1); return u * u * (3 - 2 * u); };
/** LFA-1 gripping ICAM-1 at cell scale, one of the adhesion ring's pairs in section: from the target's surface at
 *  (x, y) along ang, a rod of domains; from the T cell's, gap px away, an upright head whose jaws close on its end */
function adhesionSign(p, { x, y, ang, gap: q }) {
  const grp = F.g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang + 90)})` }), L = F.MOL.lfa1a, B = F.MOL.icam1;
  const shape = (d, fill) => F.el('path', { d, fill, stroke: INK.pen, 'stroke-width': 0.95, 'stroke-linejoin': 'round' }, grp);
  const at = (pts) => pts.map(([u, v]) => [u * q, v * q]);
  for (const [u, v] of [[0.03, 0.06], [-0.03, 0.22], [0.02, 0.38]]) shape(F.ellipseD(u * q, -v * q, 0.12 * q, 0.105 * q), B.base);
  shape(F.I.toD(F.I.spline(at([[-0.13, -1.02], [-0.14, -0.86], [-0.23, -0.74], [-0.27, -0.57], [-0.19, -0.42], [-0.09, -0.45], [0.01, -0.54], [0.11, -0.45], [0.2, -0.43], [0.26, -0.58], [0.21, -0.75], [0.13, -0.86], [0.12, -1.02]]), true, 0.5), 2), L.base);
  F.el('path', { d: F.I.toD(F.I.spline(at([[0.02, -0.98], [0.03, -0.84], [0.11, -0.72], [0.15, -0.56], [0.2, -0.5], [0.23, -0.6], [0.18, -0.75], [0.1, -0.87]]), true, 0.5), 2), fill: L.deep }, grp);
  return grp;
}

/** the centrosome: two short barrels at a right angle in a small cloud, and the first stretch of its microtubules */
const TUBULE = () => F.mix(F.tone('cd8').line, F.tone('cd8').lit, 0.12);
function centrosome(p, { r = 16 }) {
  const grp = F.g(p, { class: 'fk-centrosome' });
  let d = '';
  for (let i = 0; i < 9; i++) {
    const a = i * 40 + (i % 2) * 11 + 8, L = r * [0.84, 0.62, 0.74][i % 3], b = a + (i % 2 ? 16 : -14);
    d += F.I.stroke(F.I.spline([F.polar(0, 0, r * 0.16, a), F.polar(0, 0, L * 0.6, a), F.polar(0, 0, L, b)], false, 0.5), 1.7, 0.8, null, 2);
  }
  F.el('path', { d, fill: TUBULE() }, grp);
  F.el('circle', { cx: 0, cy: 0, r: r * 0.38, fill: F.tone('cd8').wash }, grp);
  for (const [x, y, rot] of [[-r * 0.1, -r * 0.1, -24], [r * 0.16, r * 0.14, 66]]) {
    const w = r * 0.42, h = r * 0.22, b = F.g(grp, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${rot})` });
    F.el('path', { d: F.rrect(0, 0, w, h, h * 0.3), fill: F.MOL.tcra.base, stroke: INK.pen, 'stroke-width': 1 }, b);
    F.el('path', { d: `M${fx(-w * 0.18)},${fx(-h / 2)}V${fx(h / 2)}M${fx(w * 0.14)},${fx(-h / 2)}V${fx(h / 2)}`, stroke: F.MOL.tcra.core, 'stroke-width': 0.8, fill: 'none' }, b);
  }
  return grp;
}
/** a killer's microtubules: from its centrosome (`from`) they sweep round both sides of the nucleus. pol: the pole of
 *  the cell where the centrosome lies (deg): its contact when docked; few: fewer of them, for a cell on the move */
function microtubules(p, cell, { from, pol, few = false }) {
  const grp = F.g(p, { class: 'fk-microtubules' });
  const at = (deg, k) => { const [ex, ey] = cell.edge(pol + deg); return [cell.x + (ex - cell.x) * k, cell.y + (ey - cell.y) * k]; };
  let d = '';
  for (const sg of [-1, 1]) for (const [t, m, e] of few ? [[78, 0.76, 0.86], [116, 0.8, 0.88]] : [[62, 0.84, 0.9], [88, 0.8, 0.9], [114, 0.78, 0.9], [142, 0.8, 0.9]]) {
    const u = t + (sg > 0 ? 6 : 0);
    d += F.I.stroke(F.I.spline([from, at(sg * u * 0.6, m), at(sg * u, e)], false, 0.5), 1.8, 0.8, null, 2);
  }
  F.el('path', { d, fill: TUBULE(), opacity: 0.7 }, grp);
  return grp;
}

/** perforin gathering on the target's membrane: molecules standing in an unfinished ring, seen a little from above,
 *  and one more about to close it. (x, y): the ring's middle on the membrane's face; rx: its half-width */
function prepore(p, { x, y, rx, sp }) {
  const ry = rx * 0.32, rod = 11 * sp, n = 12;
  // from the back of the ring to its front, two places at the front still open
  const list = Array.from({ length: n }, (_, i) => (i + 0.5) * (360 / n)).filter((a) => a !== 45 && a !== 75).map((a) => [Math.cos(a * D2R), Math.sin(a * D2R)]).sort((a, b) => a[1] - b[1]);
  for (const [u, v] of list) F.perforin(p, { x: x + u * rx, y: y - rod / 2 + (v - 1) * ry, ang: u * 4, s: sp, emph: v < 0 ? 'context' : 'subject' });
  F.perforin(p, { x: x + rx * 0.62, y: y - rod * 0.66, ang: -24, s: sp });
}

/** the immunological synapse seen face-on, on the T cell's own surface, in three zones: the receptors in the centre,
 *  each a pair of chains on its peptide; a clear band round them, with the release site in it (a granule's open mouth);
 *  and near the rim the adhesion ring, one row of LFA-1 heads on ICAM-1 with a gap (a full ring needs ~10 matches, ~3
 *  can kill). open: the ring's gap, from and to (deg); mirror: -1 puts the release site on the other side */
function faceOn(p, { x, y, R, open = [56, 126], mirror = 1 }) {
  const grp = F.g(p, { class: 'fk-synapse-face' }), lw = F.clamp(R / 100, 0.62, 0.95);
  F.shapedCell(grp, { x, y, r: R, shape: (t) => R * (1 + 0.018 * Math.sin(3 * t + 1) + 0.014 * Math.sin(5 * t + 2) + 0.012 * Math.sin(2 * t)), entity: 'cd8', nucleus: false, emph: 'context', level: 'M', seed: 5 });
  const ring = F.g(grp), core = F.g(grp), q = F.rng(17), M = F.MOL;
  const blob = (host, cx, cy, rx, ry, rot, set, k = 0.12) => F.solid(host, F.blobD(cx, cy, (a) => { const t = a - rot * D2R; return 1 / Math.hypot(Math.cos(t) / rx, Math.sin(t) / ry) * (1 + k * Math.sin(2 * t + 1)); }, { n: 20 }), { lit: set.base, sh: set.deep, line: INK.pen }, { size: 2 * rx, line: true, lw });
  const items = [], n = 20, u = R * 0.062, span = 360 - (open[1] - open[0]);
  for (let i = 0; i < n; i++) {
    const a = open[1] + ((i + 0.5) * span) / n + (q() - 0.5) * 4, [px, py] = F.polar(x, y, R * (0.845 + (q() - 0.5) * 0.016), a);
    blob(ring, px, py, u, u * 0.72, a + 90 + (q() - 0.5) * 34, i % 3 ? M.lfa1a : M.lfa1b);
    // ICAM-1 on the head's inner edge, a little off its middle: two bodies that touch
    const [ix, iy] = F.polar(px, py, u * 0.95, a + 180 + (i % 2 ? 26 : -22));
    blob(ring, ix, iy, u * 0.52, u * 0.46, a, M.icam1, 0.06);
    items.push([px, py]);
  }
  // the pair of the ring nearest a point, for a leader
  const ringAt = (px, py) => items.slice().sort((a, b) => Math.hypot(a[0] - px, a[1] - py) - Math.hypot(b[0] - px, b[1] - py))[0];
  const cx = x + R * 0.12 * mirror, cy = y - R * 0.09, k = R * 0.098;
  const spots = [[0, 0, 1, 20], [-0.21, -0.12, 0, -35], [0.14, -0.22, 1, 60], [0.24, 0.05, 0, -10], [0.03, 0.23, 1, -50], [-0.2, 0.11, 0, 75]];
  for (const [su, sv, hot, rot] of spots) {
    const ox = cx + su * R * mirror, oy = cy + sv * R, c = Math.cos(rot * D2R), sn = Math.sin(rot * D2R);
    blob(core, ox - c * k * 0.5, oy - sn * k * 0.5, k * 0.72, k * 0.6, rot + 50, M.tcra);
    blob(core, ox + c * k * 0.5, oy + sn * k * 0.5, k * 0.72, k * 0.6, rot + 50, M.tcrb);
    F.el('path', { d: F.ellipseD(ox, oy, k * 0.36, k * 0.36), fill: hot ? M.pep.base : M.self.base, stroke: INK.pen, 'stroke-width': fx(lw * 0.85) }, core);
  }
  // the release site, in the band: the granule's mouth, the T cell's membrane round it, its contents within
  const site = [x - R * 0.41 * mirror, y + R * 0.33], rs = R * 0.135, mt = F.membraneTone('cd8', 'subject');
  F.solid(core, F.blobD(...site, (a) => rs * (1 + 0.04 * Math.sin(3 * a)), { n: 24 }), { lit: F.GRANULE.paper, sh: F.GRANULE.base, line: INK.pen }, { size: 2 * rs, lw });
  F.el('path', { d: F.circleD(...site, rs * 1.12), fill: 'none', stroke: mt.head || F.tone('cd8').lit, 'stroke-width': fx(rs * 0.26) }, core);
  F.el('path', { d: F.circleD(...site, rs * 1.26) + F.circleD(...site, rs * 0.98), fill: 'none', stroke: INK.pen, 'stroke-width': fx(lw) }, core);
  const ps = rs / 9;
  F.perforin(core, { x: site[0] - rs * 0.32, y: site[1] - rs * 0.1, ang: 28, s: ps }); F.granzyme(core, { x: site[0] + rs * 0.38, y: site[1] + rs * 0.28, s: ps });
  return { grp, ring, core: [cx, cy], spots: spots.map(([su, sv]) => [cx + su * R * mirror, cy + sv * R]), site, rs, ringAt, R };
}

/** the clock: the kit's sign, the title in caps, one value line per phase, notes (all pre-drawn, faded) */
function hud(p, { x, y, title, values, notes }) {
  const grp = F.g(p, { class: 'fk-hud' });
  F.clock(grp, { x: x + 9, y: y + 32 });
  F.caps(grp, x + 32, y + 9, title, { fill: INK.type2 });
  const vals = values.map((v) => F.text(grp, x + 32, y + 32, v, 'fk-head', { fill: INK.type }));
  const nts = notes.map((ls) => F.lines(grp, x + 32, y + 51, ls, 'fk-note', { fill: INK.type3 }));
  return { grp, vals, notes: nts };
}

// a curved route from a (stage px) that stops `stop` short of b; bend: the arc's rise
function routeArc(a, b, stop, bend = 0.2, n = 36) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(dx, dy) || 1;
  const c = [(a[0] + b[0]) / 2 + (dy / L) * L * bend, (a[1] + b[1]) / 2 - (dx / L) * L * bend];
  const pt = (t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  const out = [];
  for (let i = 0; i <= n; i++) { const q = pt(i / n); if (Math.hypot(q[0] - b[0], q[1] - b[1]) < stop) break; out.push(q); }
  return out.length >= 2 ? out : [a, pt(0.5)];
}

// a group for pins at the back of `p`: a stalk leaves the membrane from behind its line
const pinGroup = (p) => { const grp = F.g(null, { class: 'fk-pins' }); p.insertBefore(grp, p.firstChild); return grp; };
/** an MHC class I pin at cell scale, holding a self peptide ('pep'), a viral one ('hot') or a mutant one ('mut': grey, its
 *  changed residue red); grey is a full grey, so that a pin reads on a pale cell */
function mhcAt(p, { role = 'pep', emph = 'subject', ...o }) {
  const pin = role === 'mut' ? F.mutPin(p, { emph, ...o }) : F.mhcPin(p, { role, emph, ...o }), grey = role === 'mut' ? pin.lid : role === 'pep' && pin.bead;
  if (grey) { const c = F.quiet(F.MOL.self, emph); grey.setAttribute('fill', F.mix(c.base, c.paper, 0.12)); }
  return pin;
}
// MHC class I pins round a cell: n pins from angle a0, none within `skip` of the contact, or at the angles `degs`;
// `hot` ones carry the target's own peptide, `as` its kind ('hot' | 'mut'). Smaller than the kit's default pins, which grow with the cell.
function pinsOn(p, cell, { n, a0 = -80, degs = null, hot = [], as = 'hot', skip = null, k = 1, emph = 'subject' }) {
  const grp = pinGroup(p), list = [];
  const len = cell.r * PIN.len * k, pr = cell.r * PIN.r * k;
  (degs || Array.from({ length: n }, (_, i) => a0 + (i * 360) / n + (skip || n > 10 ? 5 * Math.sin(i * 2.4) : 0))).forEach((deg, i) => {
    if (skip && Math.abs(angDiff(deg * D2R, skip[0] * D2R)) < skip[1] * D2R) return;
    const [px, py, a] = cell.edge(deg, -0.4);
    const pin = mhcAt(grp, { x: px, y: py, ang: a, len, r: pr, role: hot.includes(i) ? as : 'pep', emph });
    list.push({ ...pin, deg, hot: hot.includes(i), base: [px, py] });
  });
  return { grp, list };
}
/** the places midway between neighbouring pins of the given lists on a cell, in turn round it from `from`: { deg, room:
 *  how far apart the two pins' heads are }. Midway for the heads, not the feet: where the outline turns the two differ.
 *  A wider stretch than `most` deg between two pins (a contact) holds none */
function between(cell, lists, { from = 0, most = 75 } = {}) {
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const at = lists.flatMap((l) => l.list.map((q) => ({ d: (((q.deg - from) % 360) + 360) % 360, head: q.head, out: dist(q.head, q.base) }))).sort((u, v) => u.d - v.d);
  return at.map((u, i) => [u, at[i + 1] || { ...at[0], d: at[0].d + 360 }]).filter(([u, v]) => v.d - u.d <= most).map(([u, v]) => {
    let lo = u.d, hi = v.d;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, p = cell.edge(from + m, u.out); if (dist(p, u.head) < dist(p, v.head)) lo = m; else hi = m; }
    return { deg: from + (lo + hi) / 2, room: dist(u.head, v.head) };
  });
}
/** for each angle of `want`, the place among `mids` near it with the most room (a cell's corner, where its pins fan
 *  out), each used once */
function roomiest(mids, want) {
  const left = mids.slice(), most = Math.max(...mids.map((m) => m.room));
  return want.map((w) => {
    const cost = (m) => Math.abs(angDiff(m.deg * D2R, w * D2R)) / D2R / 45 + 3.4 * (1 - m.room / most);
    left.sort((a, b) => cost(a) - cost(b));
    return left.shift().deg;
  });
}
function pdl1On(p, cell, { degs, k = 1 }) {
  const grp = F.g(p, { class: 'fk-pdl1' }), list = [];
  for (const deg of degs) { const [px, py, a] = cell.edge(deg, 0.4); list.push(F.pdl1Pin(grp, { x: px, y: py, ang: a, len: cell.r * 0.13 * k, r: cell.r * 0.058 * k })); }
  return { grp, list };
}
// the killer's own receptors round its outline, none within `bare` deg of the way it faces → where their heads are
function receptorsOn(p, cell, { face, bare = 60, n = 6, k = 1 }) {
  const grp = pinGroup(p), heads = [];
  for (let i = 0; i < n; i++) {
    const [px, py, a] = cell.edge(face + bare + ((360 - 2 * bare) * i) / (n - 1) + 5 * Math.sin(i * 2.1 + 1), 0.3);
    const o = { len: RK * 0.1 * k, cup: RK * 0.092 * k };
    F.tcrPin(grp, { x: px, y: py, ang: a, ...o });
    heads.push(F.polar(px, py, F.REACH.tcr(o).head, a));
  }
  return heads;
}

// ================================================================== the figure
export default async function mount(fig, ctx) {
  injectCSS();
  const gsap = ctx.gsap;
  let mode = 'virus';
  let E = null;          // what draw() made, for reset() and the steps
  let stepper = null;
  let st = null;

  // a card keeps off the step's words and numbered discs, and off the neighbours of what it names
  const nextTo = (i) => (i === 1 ? E.c2.selfs.map((q) => q.g) : i === 5 ? [E.kWrap, E.hud.grp, ...E.frags.map((q) => { const [x, y] = toStage(E.G.cam.mid, [q.x, q.y]), r = q.r * E.G.cam.mid[2]; return [x - r, y - r, 2 * r, 2 * r]; })] : []);
  const chars = { valueOf: () => (!E?.G.replace ? 38 : stepNow() === 5 ? 25 : 30) };   // the cards' line length, read as each opens: narrow beside the dying cell
  const names = F.namer(ctx, { chars, keepOut: (rec) => (E ? [...labsNow().querySelectorAll('text:not(.fk-caps), .fk-badge'), ...(peeking ? [] : nextTo(stepNow())).filter((n) => !n.contains?.(rec.node)), ...(E.peek ? [E.peek] : [])] : []), onChange: (rec) => standBack(rec) });
  // the stage's tags at the top right, stacked, on a phone in one line: "Time compressed" joins from step 4
  ctx.tag('Not to scale');
  const timeTag = ctx.tag('Time compressed').el;
  const set = (el, vars) => { if (el && (!Array.isArray(el) || el.length)) gsap.set(el, vars); };
  const show = (els, v) => { if (els && (!Array.isArray(els) || els.length)) F.setAutoAlpha(els, v); };   // gsap.set's write, without its read

  // ---------------------------------------------------------------- drawing
  // The figure mounts with what step 1 shows; what a later step brings is drawn after that (late.at, steps from 0), in
  // the places made for it here. A yield is a turn for the page while it mounts.
  function* draw(root, L) {
    const G = geom(L.name), T = TXT[mode], A = G.A, cancer = mode === 'cancer';
    const tgtEnt = cancer ? 'cancer' : 'healthy';
    const as = cancer ? 'mut' : 'hot', reachOf = cancer ? F.REACH.mut : (o) => F.REACH.mhc({ ...o, role: 'hot' });   // the peptide the killer reads, and how far its pin reaches
    late.begin(root);
    E = { G, L, T, root, labs: [] };
    root.classList.toggle('kl-closeup', false);

    // --- the scene under its camera
    const sceneOuter = F.g(root, { class: 'kl-scene-outer' });
    const cam = F.g(sceneOuter, { transform: camStr(G.cam.wide) });
    E.cam = cam;
    const back = F.g(cam), mid = F.g(cam), front = F.g(cam);
    E.periph = [];

    // body cells (context; subject versions for step 8, when they respond), each with its own pins
    E.B = [];
    for (const [x, y, r, sides, seed] of A.B) {
      const wrap = F.g(back);
      const ctxG = F.g(wrap), subG = late.veil(7, F.g(wrap));
      const ctxV = F.healthyCell(F.g(ctxG), { x, y, r, sides, seed, emph: 'context' });
      // its pins keep their full weight on the pale cell: they are what the killer checks. More MHC I comes between
      // them in step 8, and PD-L1 midway between two of those
      const pinsA = pinsOn(wrap, ctxV, { n: 6, a0: -75 });
      const pdG = late.veil(7, F.g(wrap)), b = { wrap, ctx: ctxG, sub: subG, cell: ctxV, pinsA, x, y, r };
      late.at(7, () => {
        F.healthyCell(F.g(subG), { x, y, r, sides, seed, emph: 'subject' });
        const pinsB = pinsOn(wrap, ctxV, { degs: between(ctxV, [pinsA]).map((m) => m.deg) });
        b.pinsB = late.veil(7, pinsB.grp);
        b.pd = pdl1On(pdG, ctxV, { degs: roomiest(between(ctxV, [pinsA, pinsB]), [-128, -22, 58, 152].map((d) => d + seed * 7)) }).grp;
      });
      names.add(wrap, { kind: 'body', name: 'Body cell', fill: F.tone('healthy').text, gloss: () => (stepNow() === 7 ? 'Interferon-gamma has reached it: over hours, it comes to show more MHC I and PD-L1.' : 'It shows only self peptides on its MHC I, so the killer passes it by.') });
      E.periph.push(wrap);
      E.B.push(b);
      yield;
    }

    // the next target (context until step 7)
    const [t2x, t2y, t2r] = A.T2;
    // each target lies with a broad flat side toward the place where the killer docks (deg)
    const mkTarget = (pp, x, y, r, emph, seed, deg) => { const o = { x, y, r, seed, emph, mhc: 0, flat: { ang: deg, d: r * 0.84 } }; return cancer ? F.cancerCell(pp, o) : F.healthyCell(pp, { ...o, sides: 7, state: 'infected' }); };
    const t2wrap = F.g(back);
    const t2cG = F.g(t2wrap), t2sG = late.veil(6, F.g(t2wrap)), t2dockDeg = A.dock2, t2hot = { n: 12, a0: -70, hot: [2, 7, 10], as, skip: [t2dockDeg, 38] };
    const t2c = mkTarget(F.g(t2cG), t2x, t2y, t2r, 'faint', cancer ? 5 : 7, t2dockDeg);
    pinsOn(t2cG, t2c, { ...t2hot, emph: 'faint' });
    const t2pdG = late.veil(7, F.g(t2wrap));
    let t2s = null;
    late.at(6, () => {
      t2s = mkTarget(F.g(t2sG), t2x, t2y, t2r, 'subject', cancer ? 5 : 7, t2dockDeg);
      Object.assign(E, { t2cell: t2s, t2pins: pinsOn(t2sG, t2s, t2hot) });
    });
    late.at(7, () => {
      const t2mids = between(t2s, [E.t2pins], { from: t2dockDeg, most: 45 }).map((m) => m.deg);
      E.t2pinsB = late.veil(7, pinsOn(t2wrap, t2s, { degs: t2mids.filter((_, i) => i % 2 === 0) }).grp);
      E.t2pd = pdl1On(t2pdG, t2s, { degs: t2mids.filter((_, i) => i % 2) }).grp;
    });
    names.add(t2wrap, { kind: 'next', name: () => (stepNow() >= 6 ? 'Next target' : T.target), fill: F.tone(tgtEnt).text, gloss: T.targetCard });
    E.periph.push(t2wrap);
    Object.assign(E, { t2wrap, t2c: t2cG, t2s: t2sG });
    yield;

    // the first target: alive, rounding up (the kit's apoptotic cell), then fragments
    const [t1x, t1y, t1r] = A.T1;
    const t1wrap = F.g(mid);
    const t1 = mkTarget(F.g(t1wrap), t1x, t1y, t1r, 'subject', cancer ? 3 : 78, 270);
    const dockDeg = 270;   // the middle of that side
    // self pins all round; the three foreign ones at the contact, where the killer docks on them
    const t1pins = pinsOn(t1wrap, t1, { n: 14, a0: dockDeg + 180, skip: [dockDeg, 50] });
    const t1hot = F.g(t1wrap, { class: 'fk-pins' });
    for (const da of [-33, 0, 33]) { const [px, py, a] = t1.edge(dockDeg + da, 0.4); mhcAt(t1hot, { x: px, y: py, ang: a, len: t1.r * PIN.len, r: t1.r * PIN.r, role: as }); }
    const t1alive = F.g(t1wrap);
    t1alive.append(t1pins.grp, t1hot, t1.grp.parentNode);
    names.add(t1alive, { kind: 'target', name: T.target, fill: F.tone(tgtEnt).text, gloss: T.targetCard });
    const t1dead = late.veil(5, F.g(t1wrap));
    E.t1 = t1; E.t1pins = t1pins; E.t1alive = t1alive; E.t1dead = t1dead; E.t1hot = t1hot;
    let deadTop = null;
    late.at(5, () => {
      const dead = cancer ? F.cancerCell(t1dead, { x: t1x, y: t1y, r: t1r, seed: 3, state: 'apoptotic', emph: 'subject' })
        : F.healthyCell(t1dead, { x: t1x, y: t1y, r: t1r, sides: 7, seed: 78, state: 'apoptotic', emph: 'subject' });
      names.add(t1dead, { kind: 'dying', name: 'Dying target', gloss: 'Its own apoptosis program is running: it rounds up, its surface blebs and its nucleus breaks up.' });
      deadTop = dead.edge(dockDeg);
    });
    yield;

    // the macrophage (step 6 on): subject while it clears up, context after
    const [mx, my, mr] = A.M;
    const macWrap = late.veil(5, F.g(mid, { 'data-kl': 'mac' }));
    // what it has engulfed lies on the side that faces the target; two arms of its edge close on the next fragment.
    // The subject look's engulfed piece is lifted above both looks, so that it fades in on its own
    const toT1 = Math.atan2(t1y - my, t1x - mx) / D2R, heldR = 23;
    const mac = (emph) => F.macrophage(F.g(macWrap), { x: mx, y: my, r: mr, emph, seed: 2, engulfed: { deg: toT1 + 22, size: 0.14, entity: tgtEnt, seed: 9 }, cup: { deg: toT1 - 2, prey: { r: heldR }, close: 0.66, gap: 1.4 } });
    let macS = null;
    late.at(5, () => { macS = mac('subject'); });
    late.at(5, () => {
      const macC = mac('context'), eng = macS.engulfed;
      F.g(macWrap).append(eng);
      names.add(macWrap, { kind: 'mac', name: 'Macrophage', fill: F.tone('macrophage').text, gloss: 'It engulfs the fragments. Eating apoptotic cells causes no inflammation.' });
      Object.assign(E, { macWrap, macS: macS.grp.parentNode, macC: macC.grp.parentNode, eng, mac: macS });
      late.read([macWrap]);
    });

    // the fragments, where the target died; one is held at the macrophage's edge
    // the top one sits where the rounded-up cell met the killer
    const rTop = 27;
    let fr = null;
    late.at(5, () => { const nT = deadTop[2] * D2R; fr = [[14, 0, 60], [98, -54, 30, 1, 1, true], [-80, -46, 32, 3, 1, false], [92, 42, 22, 4, 1, false], [-60, 58, 25, 5, 0, false], [20, 96, 20, 6, 1, false], [-22, 118, 11, 11, 0, false], [70, 96, 13, 12, 1, false],
      [deadTop[0] - Math.cos(nT) * (rTop + 1) - t1x, deadTop[1] - Math.sin(nT) * (rTop + 1) - t1y, rTop, 7, 1, false]]; });
    const [fragG, fragC, goerG] = [0, 1, 2].map(() => late.veil(5, F.g(mid)));
    const bodies = (host, emph) => {
      // the largest piece still blebs, its nucleus in pieces
      const list = fr.map(([dx, dy, r, sd, ch, v], k) => (!k ? F.dyingCell(host, { x: t1x + dx, y: t1y + dy, r, shrink: 0.94, entity: tgtEnt, emph, seed: 3, blebs: [[-40, 0.16], [22, 0.12], [75, 0.17], [140, 0.13], [196, 0.18], [262, 0.1]], fragments: 3, bodies: 0, virions: cancer ? 0 : 1, level: 'L' }) : F.apoptoticBody(host, { x: t1x + dx, y: t1y + dy, r, seed: sd, chromatin: ch, virion: v && !cancer, entity: tgtEnt, emph })));
      const [hx, hy] = macS.cup.at.prey;
      F.apoptoticBody(host, { x: hx, y: hy, r: heldR, seed: 8, entity: tgtEnt, emph });
      return list;
    };
    late.at(5, () => { E.frags = bodies(fragG, 'subject'); });
    late.at(5, () => { bodies(fragC, 'context'); });
    // one more, already inside: it starts here and moves in during step 6
    late.at(5, () => {
      const [ex, ey] = macS.at.engulfed, goer = F.apoptoticBody(goerG, { x: t1x - 116, y: t1y + 26, r: mr * 0.14, seed: 9, entity: tgtEnt });
      for (const q of [fragG, fragC]) names.add(q, { kind: 'frag', name: 'Apoptotic fragments', gloss: cancer ? 'Membrane-wrapped pieces of the dead cell. Nothing spills out.' : 'Membrane-wrapped pieces of the dead cell; finished virions stay inside. Nothing spills out.' });
      late.read([goer.grp]);
      Object.assign(E, { fragG, fragC, goer, goerTo: [ex - (t1x - 116), ey - (t1y + 26)] });
    });

    // --- the killer: one wrapper moved along its route; bodies cross-faded at each pose
    const n1 = t1.edge(dockDeg);
    const nrm = n1[2] * D2R;
    const contact = [n1[0], n1[1]];
    const at = (d) => [contact[0] + Math.cos(nrm) * d, contact[1] + Math.sin(nrm) * d];
    const polT1 = (n1[2] + 180) % 360;
    // the crawling cell's front, from its centre; in touch, one receptor of its front stands on a peptide pin
    // its nucleus a little forward of the kit's place, which leaves the centrosome room behind it
    const crawl = (p, polarity, o = {}) => F.tCell(p, { x: 0, y: 0, r: RK, kind: 'cd8', state: 'activated', polarity, seed: 3, nucleus: { k: 0.94, at: [0.13 * Math.cos(polarity * D2R), 0.13 * Math.sin(polarity * D2R)] }, ...o });
    const reach = (cell, deg) => { const [ex, ey] = cell.edge(deg); return Math.hypot(ex, ey); };
    const front1 = reach(crawl(F.g(null), polT1, { granules: false }), polT1), feel = { len: RK * 0.1, cup: RK * 0.095 };
    const touch = front1 + F.REACH.tcr(feel).dock + reachOf({ len: t1.r * PIN.len, r: t1.r * PIN.r }).dock;
    const touchT1 = at(touch), dockT1 = at(RK * DOCK);
    // step 6: in touch with the rounded-up (shrunken) cell, no longer pressed flat; and a little off it, once it has let go
    late.at(5, () => { [E.kD, E.kOff] = [1, 1 + LET_GO].map((d) => [deadTop[0] + Math.cos(deadTop[2] * D2R) * (front1 + d), deadTop[1] + Math.sin(deadTop[2] * D2R) * (front1 + d)]); });
    // step 7: the next target, and which way the killer turns to it
    let dockT2 = null, polT2 = 0, toT2 = 0;
    late.at(6, () => {
      const c2 = t2s.edge(t2dockDeg), n2 = c2[2] * D2R, touchT2 = [c2[0] + Math.cos(n2) * RK * 1.5, c2[1] + Math.sin(n2) * RK * 1.5];
      polT2 = (c2[2] + 180) % 360;
      dockT2 = [c2[0] + Math.cos(n2) * RK * DOCK, c2[1] + Math.sin(n2) * RK * DOCK];
      toT2 = Math.atan2(touchT2[1] - touchT1[1], touchT2[0] - touchT1[0]) / D2R;
      Object.assign(E, { touchT2, dockT2 });
    });
    const probes = A.probes.map(([bi, deg]) => { const B = E.B[bi].cell; const [px, py, a] = B.edge(deg); return [px + Math.cos(a * D2R) * RK * 1.42, py + Math.sin(a * D2R) * RK * 1.42]; });
    const route = [A.K0, ...probes, touchT1];
    const kWrap = F.g(front, { class: 'kl-killer' });
    const since = [0, 0, 2, 6, 6], kBodies = since.map((i) => late.veil(i, F.g(kWrap))), [bPatrol, bTouch, bDock, bLeave, bDock2] = kBodies;
    const crawler = (q, deg, o) => { const c = crawl(q, deg, o); receptorsOn(q, c, { face: deg, bare: 66 }); return c; };
    // docked: pressed flat along the target's surface, spread wide on it, its nucleus behind
    const docked = (q, on, x, y, pol) => { const g2 = F.g(q, { transform: `translate(${fx(-x)},${fx(-y)})` }), c = F.tCell(g2, { x, y, r: RK, kind: 'cd8', on, gap: 0, flat: { ang: pol, d: RK * DOCK - GAP }, granules: false, seed: 3, nucleus: { k: 0.9, at: [-0.1 * Math.cos(pol * D2R), -0.1 * Math.sin(pol * D2R)] } }); return [c, receptorsOn(g2, c, { face: pol, bare: 98, n: 5 })]; };
    crawler(bPatrol, -8);
    const touchBody = crawler(bTouch, polT1, { granules: false });
    late.at(2, () => { [E.dk1] = docked(bDock, t1, ...dockT1, polT1); });
    late.at(6, () => { crawler(bLeave, toT2, { granules: false }); });
    late.at(6, () => { [E.dk2, E.heads2] = docked(bDock2, t2s, ...dockT2, polT2); });
    // the microtubules' places, under what is inside: docked on each target, and on the move
    const [mt1, mt2, mt0] = [2, 6, 0].map((i) => late.veil(i, F.g(kWrap)));
    yield;
    // inside: the centrosome and eight granules, in poses relative to the killer's centre
    const inner = F.g(kWrap);
    const cs = F.g(inner);
    centrosome(cs, { r: RK * 0.33 });
    const grs = [0.122, 0.112, 0.132, 0.11, 0.12, 0.11, 0.128, 0.114].map((k, i) => { const gg = F.g(inner); F.granule(gg, { x: 0, y: 0, r: RK * k, seed: i * 3 + 2 }); return gg; });
    const along = (dir, u, v) => { const a = dir * D2R; return [Math.cos(a) * u - Math.sin(a) * v, Math.sin(a) * u + Math.cos(a) * v]; };
    const scat = [[0.84, 0.36], [0.58, 0.68], [1, -0.08], [0.52, 0.18], [0.7, -0.36], [0.06, -0.94], [0.34, -0.74], [-0.14, 0.94]];
    // the cluster at the synapse, as [depth behind the flattened face, sideways] (× RK): the first two dock on it
    const clus = [[0.31, 0.46], [0.17, -0.33], [0.4, -0.2], [0.52, 0.24], [0.32, 0.76], [0.22, -0.64], [0.48, -0.52], [0.3, -0.95]];
    // step 6: the centrosome on the side of the contact, the six granules left spread out behind it
    const held = [[0.84, 0.36], [0.58, 0.68], [0.98, 0.42], [0.5, 0.34], [0.74, -0.44], [0.06, -0.94], [0.36, -0.76], [-0.14, 0.94]];
    const pose = (dir, kind, face = 0) => ({
      cs: kind === 'scat' ? along(dir, -0.98 * RK, 0) : along(dir, face - (kind === 'held' ? 0.4 : 0.2) * RK, 0),
      gr: kind === 'clus' ? clus.map(([u, v]) => along(dir, face - u * RK, v * RK)) : (kind === 'scat' ? scat : held).map(([u, v]) => along(dir, u * RK, v * RK)),
    });
    // the dock poses sit in each docked killer's frame: its centre is the dock point, the wrapper's is too
    const P = { scat: pose(polT1, 'scat'), stay: pose(polT1, 'held', front1) };
    // docked: the microtubules it has turned to the contact
    const turned = (m, c, d, q, pol) => { m.setAttribute('transform', `translate(${fx(-d[0])},${fx(-d[1])})`); microtubules(m, c, { from: [d[0] + q.cs[0], d[1] + q.cs[1]], pol }); };
    late.at(2, () => { P.dock = pose(polT1, 'clus', E.dk1.faceDist - 2); turned(mt1, E.dk1, dockT1, P.dock, polT1); });
    late.at(6, () => { P.leave = pose(toT2, 'scat'); P.dock2 = pose(polT2, 'clus', E.dk2.faceDist - 2); turned(mt2, E.dk2, dockT2, P.dock2, polT2); });
    // on the move they run forward from behind the nucleus (steps 1 and 2)
    microtubules(mt0, touchBody, { from: P.scat.cs, pol: polT1 + 180, few: true });
    // before it docks: the receptor of its front, on the peptide it reads
    const feeler = F.g(kWrap);
    { const [px, py, a] = touchBody.edge(polT1, 0.3); F.tcrPin(feeler, { x: px, y: py, ang: a, ...feel }); }
    names.add(inner, { kind: 'granules', name: 'Centrosome and granules', fill: F.tone('cd8').text, gloss: 'The centrosome is the hub of the microtubules; the granules, sacs of perforin and granzymes, travel along them.' });
    kBodies.forEach((b, k) => late.at(since[k], () => names.add(b, { kind: 'killer', name: 'Killer T cell', fill: F.tone('cd8').text, gloss: () => (stepNow() >= 5 ? 'Unharmed: perforin spares the killer, and it moves on to its next target.' : 'An activated CD8 T cell. It kills cells that show its peptide on MHC class I.') })));
    // the two granules that fuse with the membrane in step 4, as domes on the flattened face, beside
    // the matches
    const domes = [0.46, -0.34].map((v) => { const gg = late.veil(3, F.g(kWrap)); late.at(3, () => { const [dx, dy] = along(polT1, E.dk1.faceDist - 1.2, -v * RK); F.granule(gg, { x: dx, y: dy, r: RK * 0.13, docked: true, dir: 1 }); }); return gg; });
    // the contact in section: the three matches under the face, each held by a receptor, and the adhesion ring's
    // pairs across the cleft at both ends of the face
    const grip = cancer ? { ...HOT, len: 1.2 } : HOT;   // (a mutant peptide's changed residue stands higher: its stalk is the shorter)
    const inContact = (cell, killer, deg0, held, ring) => {
      const [mx0, my0] = cell.edge(deg0), d0 = Math.hypot(mx0 - cell.x, my0 - cell.y), out = [];
      const place = (off) => cell.edge(deg0 + Math.atan2(off, d0) / D2R, 0.2);   // off px along the flat side from its middle
      const t = (deg0 + 90) * D2R, half = Math.min(...killer.face.map(([ax, ay]) => Math.abs((ax - cell.x) * Math.cos(t) + (ay - cell.y) * Math.sin(t))));
      for (const off of [-18, 0, 18]) {
        const [px, py, a] = place(off), n = a * D2R;
        mhcAt(held, { x: px, y: py, ang: a, ...grip, role: as });
        F.tcrPin(held, { x: px + Math.cos(n) * GAP, y: py + Math.sin(n) * GAP, ang: a + 180, len: GAP - reachOf(grip).dock + 0.08 * CUP, cup: CUP });
      }
      for (const sg of [-1, 1]) for (let off = half - 5; off > 30; off -= 11.5) {
        const [px, py, a] = place(sg * off), n = a * D2R;
        adhesionSign(ring, { x: px, y: py, ang: a, gap: GAP });
        out.push([px + Math.cos(n) * GAP * 0.6, py + Math.sin(n) * GAP * 0.6]);
      }
      return out;
    };
    const [bridges, cleftG, cleft2] = [2, 2, 6].map((i) => late.veil(i, F.g(front)));
    late.at(6, () => { inContact(t2s, E.dk2, t2dockDeg, cleft2, cleft2); });
    late.at(2, () => {
      E.bridgePts = inContact(t1, E.dk1, dockDeg, cleftG, bridges);
      names.add(bridges, { kind: 'ring', name: 'Adhesion ring', gloss: 'LFA-1 on the T cell gripping ICAM-1 on the target, all around the contact: it seals the cleft.', pad: 10 });
      names.add(cleftG, { kind: 'cleftHot', name: T.hotPin, fill: ROLE.hot.text, gloss: 'Under the contact, bound by the killer’s receptors.', pad: 8 });
    });
    Object.assign(E, { kWrap, kBodies, bPatrol, bTouch, bDock, bLeave, bDock2, touchBody, inner, cs, grs, domes, bridges, cleftG, cleft2, mt0, mt1, mt2, feeler, P, route, touchT1, dockT1, contact, dockDeg });

    // IFN-gamma dimers (step 8), spreading from the killer on its second target. Each dimer is named on
    // its own: one named group would lay a hit pad over the whole tissue. They leave from under the killer
    const ifnG = E.ifnG = late.veil(7, F.g(cam));
    cam.insertBefore(ifnG, front);
    E.ifn = [];
    late.at(7, () => { drawIfn(ifnG); late.read(E.ifn.map((q) => q.g)); });

    // --- the loupe (loupe steps); its labels go with it, so the phone peek hides both
    const lpOuter = F.g(root, { class: 'kl-lp-outer' });
    const lpFade = E.lpFade = late.veil(1, F.g(lpOuter));
    late.at(1, () => {
      const sc = toStage(G.cam.small, contact);
      const lp = F.loupe(lpFade, { cx: G.lp.cx, cy: G.lp.cy, r: G.lp.r, from: G.replace ? null : { x: sc[0], y: sc[1], r: 12 }, k: 1, layout: L.name });
      E.lp = Object.assign(lp, { cx: G.lp.cx, cy: G.lp.cy });
      E.c2 = match(lp, G, T, cancer);
      late.read(E.c2.fit.map((q) => q.g));
    });
    late.at(3, () => { const c4 = E.c4 = synapse(E.lp, G, cancer); late.read([c4.sphere, ...[...c4.gzs, ...c4.pfs].map((q) => q.g)]); });

    // --- labels, per step
    const labRoot = F.g(root), lpLabRoot = F.g(lpOuter);
    if (G.replace) late.at(1, () => peekNames(sceneOuter, G, T, tgtEnt));
    for (let i = 0; i < 8; i++) E.labs.push(F.g(CAM[i] === 'small' ? lpLabRoot : labRoot));
    yield;
    drawLabels(E, G, T, cancer, tgtEnt);

    // --- the HUD
    const hudG = late.veil(3, F.g(root)), peekG = G.replace ? late.veil(1, F.g(root)) : null;
    late.at(3, () => { E.hud = hud(hudG, { x: G.hud[0], y: G.hud[1], title: G.phone && L.name === 'compact' ? 'Since pores opened' : 'Time since pores opened', values: CLOCK, notes: [['Pores open as soon as ~30 s', 'after the T cell’s calcium signal'], ['Repair begins within ~20 s']] }); });

    // --- the phone's peek button (loupe steps): a thumbnail of the two cells
    E.peek = null;
    if (G.replace) late.at(1, () => { E.peek = peekButton(peekG, G.peek); syncPeek(); });
    syncPeek();
  }

  /** the interferon-gamma of step 8 */
  function drawIfn(ifnG) {
    // dense just beyond the killer's receptors, thinning with distance, each keeping its own clear space, which grows
    // as they spread. None comes within its own length of the killer's outline or of one of its receptors, which do
    // not bind it. ring: how far out, for the order in which they arrive
    const { G, L } = E, A = G.A, [t1x, t1y, t1r] = A.T1, [t2x, t2y, t2r] = A.T2, [mx, my, mr] = A.M;
    const src = E.dockT2, dk = E.dk2, q = F.rng(23), placed = [], rI = 9.4, long = 3.6 * rI, rim = dk.poly();
    const blockers = [...A.B.map(([x, y, r]) => [x, y, r * 1.34 + 10]), [t2x, t2y, t2r * 1.34 + 10], [t1x, t1y, t1r * 1.02 + 0.8 * long], [mx, my, mr * 1.26 + 0.3 * long], ...E.heads2.map(([hx2, hy2]) => [hx2, hy2, 1.5 * long + RK * 0.12])];
    const sides = rim.map(([ax, ay], i) => { const [bx, by] = rim[(i + 1) % rim.length]; return [ax, ay, bx - ax, by - ay, (bx - ax) ** 2 + (by - ay) ** 2 || 1]; });
    const fromRim = (x, y) => { let d2 = Infinity; for (const [ax, ay, ux, uy, l2] of sides) { const t = F.clamp(((x - ax) * ux + (y - ay) * uy) / l2, 0, 1), dx = x - ax - t * ux, dy = y - ay - t * uy; d2 = Math.min(d2, dx * dx + dy * dy); } return Math.sqrt(d2); };
    const keep = ifnKeep(L.name);
    const ifnName = { kind: 'ifn', name: 'Interferon-gamma', fill: F.tone('cd8').text, gloss: 'A cytokine the killer secretes while it is in contact. It spreads widely through the tissue.' };
    let chip = null;   // the phone's badge above the named dimer (stage px)
    const put = (a, d, turn) => {
      const [ex, ey] = dk.edge(a), L0 = Math.hypot(ex - src[0], ey - src[1]) || 1;
      const x = ex + ((ex - src[0]) / L0) * d, y = ey + ((ey - src[1]) / L0) * d;
      const [sx, sy] = toStage(G.cam.wide, [x, y]);
      if (sx < 18 || sx > (G.col ? G.col - 126 : L.w - 18) || sy < 56 || sy > (G.below ? G.below - 20 : L.h - 18)) return null;
      if (keep.some(([x0, y0, x1, y1]) => sx > x0 && sx < x1 && sy > y0 && sy < y1)) return null;
      if (chip && Math.hypot(sx - chip[0], sy - chip[1]) < 12 + 0.5 * long * G.cam.wide[2]) return null;
      if (blockers.some(([bx, by, br]) => Math.hypot(x - bx, y - by) < br)) return null;
      const off = fromRim(x, y), own = 36 + (off - 1.5 * long) * 0.17;
      if (off < 1.5 * long || placed.some(([px, py]) => Math.hypot(x - px, y - py) < own)) return null;
      placed.push([x, y]);
      const dg = F.g(ifnG);
      F.ifng(F.g(dg, { transform: `rotate(${fx(turn)} ${fx(x)} ${fx(y)})` }), { x, y, r: rI });
      names.add(dg, ifnName);
      const it = { g: dg, d: [src[0] - x, src[1] - y], ring: Math.min(7, Math.floor(d / 90)), at: [sx, sy] };
      E.ifn.push(it);
      return it;
    };
    // the one the label or the badge names comes first, at the band's edge, up and left of the killer
    for (let d = 40; d < 160 && !E.ifnNamed; d += 4) E.ifnNamed = put(G.phone ? 218 : 192, d, G.phone ? -14 : 16);
    if (G.phone && E.ifnNamed) chip = [E.ifnNamed.at[0], E.ifnNamed.at[1] - 18];
    for (let i = 0; i < 700 && placed.length < 26; i++) put(q() * 360, 40 + 105 * q(), (q() - 0.5) * 80);
    for (let i = 0; i < 2000 && placed.length < 66; i++) put(q() * 360, 120 + 800 * q() ** 1.8, (q() - 0.5) * 80);
  }

  // ---------------------------------------------------------------- the loupe's two views
  // the two cells' ground in the lens: cytoplasm and membranes, their edges gently uneven, level at `still`
  function ground(grp, { R, s, dy, cancer, still }) {
    const e = cancer ? 'cancer' : 'healthy', t = F.tone(e);
    return F.contactGround(grp, { box: [-R, -R, R, R], round: R, s, top: 'cd8', bottom: { entity: e, wash: cancer ? null : F.mix(t.wash, t.lit, 0.55) }, y: dy * s, wave: { amp: SYN.th * s * 0.15, length: 1.9 * R, phase: 2.2, still }, level: 'bands' });
  }

  // step 2: the match. TCR head to head on the foreign peptide; CD8 on α3; self MHCs beside it.
  function match(lp, G, T, cancer) {
    const R = lp.R, s = G.s2, [x0, ...past] = G.xs2.map((nm) => nm * s);
    const grp = F.g(lp.inner);
    const cg = ground(grp, { R, s, dy: G.dy2, cancer, still: [x0] });
    // where the receptor finds its match the killer's membrane comes down to it, so that its stalks stay as long as its
    // neighbours': DIP nm deep, flat over the receptor and CD8's foot, level again within the lens
    const dip = (x) => DIP * s * (1 - ease01((Math.abs(x - x0 + 0.5 * s) - 3.4 * s) / (7.2 * s)));
    const lowered = Object.assign((x) => cg.wave(x) + dip(x), { slope: (x) => Math.atan2(lowered(x + 1) - lowered(x - 1), 2) / D2R });
    const dipped = F.cellBand(grp, { entity: 'cd8', y: cg.yTf, dir: 1, s, x0: -R, x1: R, far: -R, round: R, level: 'bands', wave: lowered }).grp;
    const selfs = [];
    for (const x of past) {
      const sg = F.g(grp);
      F.tcr(sg, { ...cg.foot('top', x), s, labels: false, emph: 'context', lift: DIP });
      selfs.push({ g: sg, m: F.mhc1(sg, { ...cg.foot('bottom', x), s, peptide: 'self', labels: false, emph: 'context' }) });
    }
    const mg = F.g(grp), tg = F.g(grp, { 'data-kl': 'tcr' }), behind = F.g(grp, { 'pointer-events': 'none' }), c8g = F.g(grp);
    const m = F.mhc1(mg, { ...cg.foot('bottom', x0), s, peptide: cancer ? 'neo' : 'foreign', labels: false });
    const yLevel = cg.at(x0).yTf, x8 = m.at.a3Side[0] - 2.7 * s, y8 = cg.yTf + lowered(x8);
    const tc = F.tcr(tg, { x: x0, y: yLevel + DIP * s, dir: 1, s, labels: false, lift: DIP });
    const c8 = F.cd8(c8g, { beside: m, y: y8, gap: SYN.gap - (y8 - yLevel) / s, s, dir: 1, labels: false });
    // the fit: receptor and CD8 come down with the membrane, from level (y) to seated (0)
    const fit = [{ g: tg, y: -DIP * s }, { g: c8g, y: -dip(x8) }];
    const pk = m.at.peptide[Math.floor(m.at.peptide.length / 2)] || m.at.groove;
    const rr = Math.max(18, 4.9 * s);
    const rec = F.recognition(grp, { x: pk[0], y: pk[1] - 4, r: rr, line: 'cd8', ang: G.phone ? 50 : 12, chipR: Math.max(8, 1.2 * s) });
    names.add(tg, { kind: 'tcr', name: 'T-cell receptor', fill: ROLE.ink.text, gloss: 'Chains α and β; six loops at its tip read the peptide together with its MHC.', pad: 6 });
    names.add(mg, { kind: 'mhcHot', name: T.pep, fill: ROLE.hot.text, gloss: 'The match: the receptor fits this peptide in this MHC.', pad: 6 });
    names.add(c8g, { kind: 'cd8', name: 'CD8', fill: ROLE.ink.text, gloss: 'The co-receptor. It grips the side (α3) of the same MHC I and steadies the contact.', pad: 6 });
    for (const q of selfs) names.add(q.g, { kind: 'mhcSelf', name: 'Self peptide on MHC I', gloss: 'From the cell’s own proteins: the receptor does not fit, so it reads nothing.', pad: 6 });
    return { grp, tc, m, c8, behind, pk, rec, rr, selfs, s, fit, dipped, below: cg.yB + cg.th / 2 };
  }

  // steps 4–5: the synapse at work. Places along the contact are in nm from the loupe's middle; s px per nm.
  function synapse(lp, G, cancer) {
    const R = lp.R, s = G.s4, th = SYN.th * s, sp = s * 0.42, X = (nm) => nm * s;
    const [xG, xB, xP] = G.xs4.map(X), wP = G.pore4 * s, kG = G.gran * s;
    const grp = late.veil(3, F.g(lp.inner));   // (the lens is open in step 2)
    const cg = ground(grp, { R, s, dy: G.dy4, cancer, still: [xG, xB, xP] });
    const mtC = F.membraneTone(cancer ? 'cancer' : 'healthy', 'subject');
    const yT = (x) => cg.at(x).yT, yTf = cg.at(xG).yTf, yC = (x) => cg.at(x).yB, yCf = (x) => cg.at(x).yBf;
    // granules still inside, unlike in size
    const back = F.g(grp);
    F.granule(back, { x: xG + (G.phone ? 17.4 : 19.6) * s, y: yT(0) - (G.phone ? 11.6 : 10.4) * s, r: (G.phone ? 4.1 : 4.7) * s, seed: 2, emph: 'context' });
    F.granule(back, { x: xG + (G.phone ? 23 : 27) * s, y: yT(0) - (G.phone ? 6.4 : 15.6) * s, r: (G.phone ? 2.4 : 3) * s, seed: 9, emph: 'context' });
    // the granule that fuses: whole, close behind the membrane; then its wall and the membrane are one, open to
    // the cleft
    const sac = { band: cg.top, x: xG, rx: 8.4 * kG, ry: 6.7 * kG, open: 5.8 * kG, held: G.phone ? 9 : 13, s: sp };
    const whole = F.fusedGranule(grp, { ...sac, closed: true }), opened = F.fusedGranule(grp, { ...sac, keep: true }), sphere = whole.grp, fused = opened.grp;
    // the target's membrane: whole, then opened by pore A, by A and B (step 5), then by B alone (A resealed: a patch of
    // fresh membrane, puckered inward, where it was)
    const line = (x0, x1, dy = () => 0) => { const pts = []; for (let x = x0; x < x1; x += 5) pts.push([x, yC(x) + dy(x)]); pts.push([x1, yC(x1) + dy(x1)]); return pts; };
    const cutAt = (xs, dy) => {
      const g0 = F.g(grp), half = wP * 0.53;
      let a = -R - 4;
      for (const x of [...xs].sort((u, v) => u - v)) { F.membranePath(g0, line(a, x - half, dy), th, mtC, { level: 'bands' }); a = x + half; }
      F.membranePath(g0, line(a, R + 4, dy), th, mtC, { level: 'bands' });
      return g0;
    };
    const memC1 = cutAt([xP]), memC2 = cutAt([xP, xB]), pucker = (x) => 1.25 * s * Math.exp(-(((x - xP) / (2.5 * s)) ** 2)), memC3 = cutAt([xB], pucker);
    F.membranePath(memC3, line(xP - wP * 0.5, xP + wP * 0.5, pucker), th, { ...mtC, leaf: F.mix(mtC.leaf, mtC.line, 0.42), core: F.mix(mtC.core, mtC.line, 0.2) }, { level: 'bands' });
    // the adhesion ring, cut in section at both edges
    const adG = F.g(grp), rim = (yy) => Math.sqrt(R * R - yy * yy), xA = Math.min(rim(yCf(0)), rim(yTf)) - 3 * s;
    const ad = [-xA, xA].map((x) => F.adhesionPair(adG, { x, yA: cg.at(x).yTf, yB: yCf(x), s }));
    // the receptor cluster (context here)
    const rcG = F.g(grp), xR = -xA + 11.2 * s;
    F.tcr(rcG, { ...cg.foot('top', xR), s, labels: false, emph: 'context' });
    const rm = F.mhc1(rcG, { ...cg.foot('bottom', xR), s, peptide: cancer ? 'neo' : 'foreign', labels: false, emph: 'context' });
    F.cd8(rcG, { beside: rm, y: cg.at(xR).yTf, s, dir: 1, labels: false, emph: 'context' });
    // the pores, under what passes through them
    const poreG = F.g(grp), poreGB = F.g(grp);
    // step 5: the path granzymes take through the pore still open (B); drawn under them
    const path = F.g(grp), yB0 = yC(xB);
    F.arrow(path, [[xB - 1.2 * s, yB0 + th / 2 + 1.2 * s], [xB - 1.7 * s, yB0 + th / 2 + 2.6 * s], [xB - 2.8 * s, yB0 + th / 2 + 4.4 * s]], { color: INK.type2, w: 1.3, head: 7 });
    // released into the cleft, thinning away from the mouth: perforin and granzymes, each in its own group
    const mouth = [xG, yTf + 2];
    const free = { a: [-1.8, 4.6, 'gz'], b: [3.2, 7.4, 'gz'], c: [11.8, 6, 'gz'], d: [-6, 4, 'pf', 40], e: [6.8, 3.2, 'pf', -50], f: [-5.2, 9, 'gz'], h: [17, 9.4, 'pf', 64], i: [-9.8, 8, 'pf', 14] };
    const cargo = {}, gzs = [], pfs = [];
    for (const [key, [nx, ny, k, a]] of Object.entries(free)) {
      const at = [xG + nx * s, yTf + ny * s], q = { g: F.g(grp), at };
      if (k === 'gz') { F.granzyme(q.g, { x: at[0], y: at[1], s: sp * 0.85 }); gzs.push(q); } else { F.perforin(q.g, { x: at[0], y: at[1], ang: a, s: sp }); pfs.push(q); }
      cargo[key] = q;
    }
    // perforin on the target: 1 single molecules bind, 2 they gather into a ring (B), 3 a ring inserts (A)
    const rodH = 11 * sp;
    const b1 = F.g(grp), b1x = [xB - 12.8 * s, xB - 9.4 * s];
    F.perforin(b1, { x: b1x[0], y: yCf(b1x[0]) - rodH / 2, ang: -9, s: sp });
    F.perforin(b1, { x: b1x[1], y: yCf(b1x[1]) - rodH / 2 - 0.2 * s, ang: 15, s: sp });
    const b2 = F.g(grp);
    prepore(b2, { x: xB, y: yCf(xB), rx: wP * 0.62, sp });
    F.perforinPore(poreG, { x: xP, y: yC(xP), th, w: wP, h: 4.5 * s });
    F.perforinPore(poreGB, { x: xB, y: yB0, th, w: wP, h: 4.5 * s });
    // step 5: where three granzymes go: through A before it reseals, through B, and into B
    const inside = [[xP - 5.6 * s, yC(xP) + 7.8 * s], [xB - 4.6 * s, yB0 + (G.replace ? 7.6 : 8.4) * s]], inB = [xB, yB0 - 0.4 * s];
    const below = yB0 + th / 2 + 16;
    names.add(adG, { kind: 'lfa', name: 'LFA-1 and ICAM-1', gloss: 'The adhesion ring, in section: LFA-1 on the T cell grips ICAM-1 on the target. In life it spans a wider gap than the receptor.', pad: 6 });
    names.add(rcG, { kind: 'rc', name: 'Receptor cluster', fill: ROLE.ink.text, gloss: 'T-cell receptors bound to peptide on MHC I, with CD8, in the middle of the contact.', pad: 6 });
    for (const q of [opened.inside]) names.add(q, { kind: 'gran', name: 'Granule', fill: ROLE.pay.text, gloss: 'Fused with the T cell’s membrane beside the receptors, inside the ring: it opens into the cleft and its contents leave.', pad: 6 });
    names.add(sphere, { kind: 'gran', name: 'Granule', fill: ROLE.pay.text, gloss: 'A sac of perforin and granzymes, about to fuse with the membrane.', pad: 6 });
    for (const q of [b1, b2]) names.add(q, { kind: 'pf', name: 'Perforin', fill: ROLE.pay.text, gloss: 'Binds the target’s membrane as single molecules, gathers into a ring of about 20–24 and inserts as a pore.', pad: 8 });
    for (const q of [poreG, poreGB]) names.add(q, { kind: 'pore', name: 'Perforin pore', fill: ROLE.pay.text, gloss: 'An opening through the target’s membrane, lined by perforin.', pad: 8 });
    for (const q of gzs) names.add(q.g, { kind: 'gz', name: 'Granzymes', fill: ROLE.pay.text, gloss: 'Proteases: enzymes that cut other proteins. Inside the target they switch on its apoptosis program.', pad: 8 });
    return {
      grp, memT0: cg.top.membrane, fused, memC0: cg.bottom.membrane, memC1, memC2, memC3, adG, ad, rcG, back, sphere, gzs, pfs, cargo, mouth, b1, b2, poreG, poreGB, inside, inB, path,
      granule: opened.lead, shoulder: opened.near(opened.box[2], opened.box[1]), b1at: [(b1x[0] + b1x[1]) / 2, below], b2at: [xB, below], poreAt: [xP, below],
      shut: [xP, yC(xP) + pucker(xP)], xP, xB, wP, yC: yB0, yCf: yCf(xB), yTf, th, s, sp,
    };
  }

  /**
   * While a name card is open (rec), its ring is the one mark round what it names: a numbered disc on the drawing that the
   * ring or the card would cut steps back, with its leader, and so do the label of the same name and the halo of the match
   * when the ring meets it. The receptor's ring passes behind CD8, which stands before it. rec: null when the card closes
   */
  function standBack(rec) {
    const root = st?.root || E?.root, card = rec && root?.querySelector('.fk-card'), ring = card?.firstElementChild;
    for (const n of root?.querySelectorAll('.kl-under') || []) n.classList.remove('kl-under');
    E?.c2?.behind.replaceChildren();
    if (!ring || !E) return;
    const box = (n) => { const q = n.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom, (q.left + q.right) / 2, (q.top + q.bottom) / 2, q.width / 2]; };
    const R = box(ring), plate = box(card.querySelector('.fk-card-plate')), round = ring.tagName === 'circle';
    const meets = (p, q, d) => p[0] < q[2] + d && p[2] > q[0] - d && p[1] < q[3] + d && p[3] > q[1] - d;
    const cut = (q, d) => (round ? Math.abs(Math.hypot(q[4] - R[4], q[5] - R[5]) - R[6]) < q[6] + d : meets(q, R, d) && !(q[0] > R[0] + d && q[2] < R[2] - d && q[1] > R[1] + d && q[3] < R[3] - d));
    for (const n of labsNow().querySelectorAll('.kl-pin')) { const q = box(n.querySelector('.fk-badge')); if (cut(q, 3) || meets(q, plate, 2)) n.classList.add('kl-under'); }
    const name = card.querySelector('.fk-name')?.textContent;
    for (const n of labsNow().querySelectorAll('.fk-label')) if (n.querySelector('.fk-name')?.textContent === name) n.classList.add('kl-under');
    if (peeking) for (const n of labsNow().querySelectorAll('.fk-caps')) if (n.textContent === name) n.classList.add('kl-under');
    if (stepNow() !== 1 || peeking) return;
    if (meets(box(E.c2.rec.ring), R, 0)) E.c2.rec.grp.classList.add('kl-under');
    if (rec.kind === 'tcr') { ring.setAttribute('transform', `translate(${fx(-E.lp.cx)} ${fx(-E.lp.cy)})`); E.c2.behind.append(ring); }
  }

  // ---------------------------------------------------------------- the phone's peek button
  function peekButton(root, [x, y]) {
    const btn = F.g(root, { class: 'kl-peekbtn', role: 'button', tabindex: '0', 'aria-label': 'Show the cells', 'aria-pressed': 'false' });
    const size = 48;
    F.el('rect', { x: x - 2, y: y - 2, width: size + 4, height: size + 4, fill: 'transparent' }, btn);
    F.el('rect', { x, y, width: size, height: size, rx: 8, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1.2, class: 'kl-peek-frame' }, btn);
    const thumb = F.g(btn);
    const cx = x + size / 2, cy = y + size / 2;
    const target = mode === 'cancer' ? { draw: F.cancerCell, seed: 3 } : { draw: F.healthyCell, sides: 7, seed: 6, state: 'infected' };
    F.dock(thumb, { a: { draw: F.killerT, r: 9.5, granules: true }, b: { ...target, x: cx + 1, y: cy + 8.5, r: 13.5 }, ang: -96, pairs: [], gap: 1.6 });
    const t1 = F.caps(btn, x + size, y + size + 16, 'Cells', { anchor: 'end', fill: INK.type2 });
    t1.classList.add('kl-peek-t1');
    const t2 = F.caps(btn, x + size, y + size + 16, 'Close-up', { anchor: 'end', fill: INK.type2 });
    t2.classList.add('kl-peek-t2');
    ctx.on(btn, 'click', (e) => { e.stopPropagation(); togglePeek(); });
    ctx.on(btn, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePeek(); } });
    return btn;
  }
  /** the phone's view of the cells: the names of the two (drawLabels puts what else it names below them) */
  function peekNames(host, G, T, tgtEnt) {
    const foot = E.t1.edge(90, E.t1.r * (PIN.len + 2 * PIN.r));
    E.peekLabs = CAM.map((k, i) => {
      if (k !== 'small') return null;
      const S = (pt) => toStage(G.cam[peekCam(i)], pt), p = F.g(host, { class: 'kl-peeklabs' }), [kx, ky] = i === 1 ? E.touchT1 : E.dockT1;
      const top = S([kx, ky - RK * (i === 1 ? 1.5 : 1.3)]), bot = S([E.t1.x, foot[1]]);
      F.caps(p, top[0], top[1] - 6, 'Killer T cell', { anchor: 'middle', fill: F.tone('cd8').text });
      F.caps(p, bot[0], bot[1] + 22, T.target, { anchor: 'middle', fill: F.tone(tgtEnt).text });
      return p;
    });
  }
  let peeking = false;
  // the words on stage: the step's own, or those of the phone's view of the cells
  const labsNow = () => (peeking && E.peekLabs?.[stepNow()]) || E.labs[stepNow()];
  function syncPeek() {
    const root = st?.root || E?.root;
    root?.classList.toggle('kl-peek', peeking);
    if (E?.peek) {
      E.peek.setAttribute('aria-pressed', String(peeking));
      E.peek.setAttribute('aria-label', peeking ? 'Back to the close-up' : 'Show the cells');
    }
  }
  function togglePeek(on = !peeking) {
    peeking = on;
    names.hide();
    syncPeek();
    if (ctx.reducedMotion) names.sync(); // no transition runs, so no transitionend will sync
    ctx.announce(on ? 'Showing the cells' : 'Showing the close-up');
  }

  // ---------------------------------------------------------------- labels (drawn hidden; steps fade them)
  function drawLabels(E, G, T, cancer, tgtEnt) {
    const { labs, L } = E;
    const cam = (i) => G.cam[CAM[i]];
    const S = (i, pt) => toStage(cam(i), pt);
    const KT = F.tone('cd8').text, pay = ROLE.pay.text, tgtText = F.tone(tgtEnt).text;
    const B = E.B, A = G.A;
    const keyRows = (p, x, y, items, o = {}) => {
      if (!G.key.cols) return F.key(p, x, y, items, { chars: G.key.chars, gap: 6, ...o });
      const half = Math.ceil(items.length / 2);
      const y1 = F.key(p, x, y, items.slice(0, half), { chars: G.key.chars, gap: 6 });
      const y2 = F.key(p, x + G.key.colW, y, items.slice(half).map((it, k) => ({ ...it, n: it.n ?? half + k + 1 })), { chars: G.key.chars, gap: 6 });
      return Math.max(y1, y2);
    };
    // a numbered disc on the drawing, in a group of its own (.kl-pin), with a leader to `to` where it stands apart from its part;
    // a tap on it reaches the part beneath
    const badge = (p, pt, n, fill, off = [0, 0], to = null) => {
      const w = F.g(p, { class: 'kl-pin', 'pointer-events': 'none' }), [x, y] = [pt[0] + off[0], pt[1] + off[1]];
      if (to) F.leader(w, [to[0] === x ? [x, y + Math.sign(to[1] - y) * 9] : [x + Math.sign(to[0] - x) * 9, y], to]);
      return F.badge(w, x, y, n, { fill });
    };
    const lensBadge = (at, n, { off = [0, 0], fill, parent }) => badge(parent, E.lp.map(...at), n, fill, off);
    // the parts of the killer and the targets on stage, per camera
    const t1Edge = (i, deg, out = 0) => S(i, E.t1.edge(deg, out));
    // a place on a cell's edge between two of its pins, the nearest to `deg`, `out` px off it: for a badge or a leader
    const clear = (i, cell, pins, deg, out) => {
      const far = (m) => Math.abs(angDiff(m.deg * D2R, deg * D2R)), m = between(cell, [pins]).reduce((a, b) => (far(b) < far(a) ? b : a));
      return S(i, cell.edge(m.deg, out / cam(i)[2]));
    };
    const kAt = (i, pos, off = [0, 0]) => S(i, [pos[0] + off[0], pos[1] + off[1]]);

    // a route already travelled: a fine broken line that ends short of the killer, with a head
    const touchR = (i) => RK * 1.5 * cam(i)[2];
    function trail(p, pts, stop) {
      const end = pts[pts.length - 1], run = pts.filter((q) => Math.hypot(q[0] - end[0], q[1] - end[1]) > stop);
      const a = F.arrow(p, run, { color: INK.lead, w: 1.3, head: 7 });
      a.shaft.setAttribute('stroke-dasharray', '1 5');
    }

    // ---- step 1: patrol
    {
      const p = labs[0], i = 0;
      const b0 = B[0], b1 = B[1];
      // the way it came: past the body cells, to the target
      trail(p, F.spline(E.route.map((q) => S(i, q)), 90).pts, touchR(i));
      const bEdge = (b, deg) => S(i, b.cell.edge(deg, 2));
      if (!G.phone) {
        F.label(p, { x: 262, y: 152, name: 'Body cells', gloss: ['self peptides only:', 'it checks, then moves on'], fill: INK.type, to: bEdge(b1, 8) });
        F.label(p, { x: 556, y: 452, name: T.target, gloss: [cancer ? 'a few mutant peptides' : 'a few viral peptides'], fill: tgtText, to: t1Edge(i, 25, 3) });
        F.label(p, { x: 520, y: 104, name: 'Killer T cell', gloss: ['checks each cell’s MHC I'], fill: KT, to: kAt(i, E.touchT1, E.touchBody.edge(-44, -4)) });
        legend(p, G.col - 40, 196);
      } else {
        const items = [
          { name: 'Killer T cell', gloss: 'checks each cell’s MHC I', fill: ROLE.ink.lit },
          { name: 'Body cells', gloss: 'self peptides only: it moves on', fill: INK.type2 },
          { name: T.target, gloss: cancer ? 'a few mutant peptides' : 'a few viral peptides', fill: tgtText },
        ];
        badge(p, kAt(i, E.touchT1, [-RK * 1.3, -RK * 0.6]), 1, ROLE.ink.lit);
        badge(p, G.name === 'compact' ? clear(i, b0.cell, b0.pinsA, -45, 12) : clear(i, b1.cell, b1.pinsA, 15, 12), 2, INK.type2);
        if (G.name !== 'compact') badge(p, clear(i, b0.cell, b0.pinsA, -45, 12), 2, INK.type2);
        badge(p, clear(i, E.t1, E.t1pins, 20, 18), 3, tgtText);
        const y = keyRows(p, G.key.x, G.key.y, items);
        legend(p, G.key.x, y + 10, true);
      }
    }
    // the pin legend: what the killer reads
    function legend(p, x, y, narrow = false) {
      F.caps(p, x, y, 'What the killer reads', { fill: INK.type2 });
      const rows = [['pep', 'MHC I + self peptide', 'on every cell'], [mode === 'cancer' ? 'mut' : 'hot', T.hotPin, T.hotGloss]];
      rows.forEach(([role, name, gl], k) => {
        const yy = y + 34 + k * (narrow ? 46 : 52);
        mhcAt(p, { x: x + 9, y: yy + 10, ang: -90, len: 12, r: 7, role });
        F.el('line', { x1: x + 1, y1: yy + 10, x2: x + 17, y2: yy + 10, stroke: INK.lead, 'stroke-width': 1.4 }, p);
        F.label(p, { x: x + 26, y: yy - 2, name, gloss: [gl], fill: role === 'pep' ? INK.type : ROLE.hot.text });
      });
      F.note(p, x, y + 34 + 2 * (narrow ? 46 : 52) - 6, 'A real cell shows many thousands');
    }

    // ---- step 2: the match (loupe)
    late.at(1, () => {
      const p = labs[1];
      const { c2, lp } = E;
      const sm = (pt) => toStage(G.cam.small, pt);
      if (!G.replace) {
        const top = sm([E.touchT1[0], E.touchT1[1] - RK * 1.55]), bot = sm([E.t1.x, E.t1.y + E.t1.r]);
        F.caps(p, top[0], top[1] - 6, 'Killer T cell', { anchor: 'middle', fill: KT });
        F.caps(p, bot[0], bot[1] + 26, T.target, { anchor: 'middle', fill: tgtText });
      }
      const R = lp.R;
      F.caps(p, G.lp.cx, G.lp.cy - G.lp.r + (G.phone ? 30 : 44), 'Killer T cell', { anchor: 'middle', fill: KT });
      F.caps(p, G.lp.cx, G.lp.cy + G.lp.r - (G.phone ? 18 : 30), T.target, { anchor: 'middle', fill: tgtText });
      const tcAt = [c2.tc.at.beta[0] + (G.phone ? 3.6 : 0.8) * c2.s, c2.tc.at.beta[1] - 0.4 * c2.s];
      const selfAt = [c2.selfs[1].m.at.groove[0] + 0.4 * c2.s, c2.selfs[1].m.at.groove[1] + 3.6 * c2.s];
      // CD8's head (its two domains) sits between α3 and the cleft's left: name it from below, where
      // nothing else stands, so the leader cannot read as pointing at α3
      const c8h = c2.c8.at.head, c8a = [c8h[0] - 1.35 * c2.s, c8h[1] + 1.2 * c2.s];
      if (!G.phone) {
        const x = G.col;
        F.label(p, { x, y: 150, name: 'T-cell receptor', gloss: ['fits the peptide'], fill: ROLE.ink.text, to: lp.map(...tcAt) });
        F.label(p, { x, y: 236, name: T.pep, gloss: [T.pepGloss], fill: ROLE.hot.text, to: lp.map(...c2.m.at.pepEnd) });
        F.label(p, { x: G.lp.cx + 0.12 * R, y: G.lp.cy + c2.below + 34, name: 'CD8', gloss: ['grips the side of', 'the same MHC I'], fill: ROLE.ink.text, to: lp.map(...c8a) });
        // the self peptide from the open side of its MHC, by a plumb line beside it
        const sp = c2.selfs[1].m.at.pepEnd, [sx, sy] = lp.map(sp[0] + 2.7 * c2.s, sp[1] - 0.8 * c2.s), ly = G.lp.cy + c2.below + 34;
        F.label(p, { x: sx - 14, y: ly, name: 'Self peptides', gloss: ['no fit: passed over'], fill: INK.type, to: lp.map(...sp), via: [[sx, sy]], from: [sx, ly - 17] });
        readout(p, x, 360, 30, 6);
      } else {
        badge(p, lp.map(...tcAt), 1, ROLE.ink.lit, [16, -10]);
        // the peptide is small and in the thick of it: its badge stands beside the ring, on a leader to it
        const pp = lp.map(...c2.m.at.pepEnd), pb = [lp.map(c2.pk[0], 0)[0] + c2.rr + 13, pp[1]];
        badge(p, pb, 2, ROLE.hot.lit, [0, 0], pp);
        badge(p, lp.map(c8h[0] - 2.6 * c2.s, c8h[1]), 3, ROLE.ink.lit, [-11, 0]);
        badge(p, lp.map(...selfAt), 4, INK.type2, [0, 16]);
        const items = [
          { name: 'T-cell receptor', gloss: 'fits the peptide', fill: ROLE.ink.lit },
          { name: T.pep, gloss: T.pepGloss, fill: ROLE.hot.lit },
          { name: 'CD8', gloss: 'grips the side of the same MHC I', fill: ROLE.ink.lit },
          { name: 'Self peptides', gloss: 'no fit: passed over', fill: INK.type2 },
        ];
        const ky = G.key.y + (G.replace ? 0 : 0);
        const y = keyRows(p, G.key.x, ky, items);
        readout(p, G.key.x, y + 14, 30, G.name === 'compact' ? 6 : 7);
      }
    });
    function readout(p, x, y, cols, cell) {
      F.caps(p, x, y, 'Enough to kill', { fill: INK.type2 });
      F.text(p, x, y + 46, '~3', 'fk-read', { fill: ROLE.hot.text });
      F.lines(p, x + 66, y + 22, ['matches, among many', 'thousands of MHC I'], 'fk-gloss', { fill: INK.type2 });
      const total = cols * 6;
      F.tally(p, { x, y: y + 66, groups: [{ n: 3, role: 'hot' }, { n: total - 3, role: 'pep' }], cols, cell, gap: 1.6, shape: 'dot' });
      F.note(p, x, y + 66 + 6 * (cell + 1.6) + 16, `Illustrative: 3 in ${total} drawn`);
    }

    // the docked killer's parts, numbered on the drawing under the camera `c`, their key from y → where the key ends. The
    // badges sit on their parts: the ring's left bridge, the centrosome's core, the granules' edge; that of the receptors has
    // room only below them, in the target, and a leader up between two of the MHC I to the heads that hold them
    function contactKey(p, c, y, receptors = false) {
      const at = (q) => toStage(c, q), { cs, gr } = E.P.dock, [dx, dy] = E.dockT1;
      badge(p, at(E.bridgePts[0]), 1, INK.type2, [-13, 3]);
      badge(p, at([dx + cs[0], dy + cs[1]]), 2, ROLE.ink.lit, [-17, receptors ? -2.5 : 0]);
      badge(p, at([dx + gr[5][0], dy + gr[5][1]]), 3, ROLE.pay.lit, [0.12 * RK * c[2] + 10, 0]);
      if (receptors) {
        const side = E.dockDeg + Math.atan2(HOT.r * 1.5, E.t1.y - E.t1.edge(E.dockDeg)[1]) / D2R, head = at(E.t1.edge(side, GAP - CUP * 0.8));
        badge(p, [head[0], at(E.t1.edge(side))[1]], 4, ROLE.ink.lit, [0, 22], head);
      }
      return keyRows(p, G.key.x, y, [
        { name: 'Adhesion ring', gloss: 'seals a narrow cleft: the synapse', fill: INK.type2 },
        { name: 'Centrosome', gloss: 'turns to the contact', fill: ROLE.ink.lit },
        { name: 'Granules', gloss: 'follow it there', fill: ROLE.pay.lit },
        ...(receptors ? [{ name: 'T-cell receptors', gloss: 'in the center', fill: ROLE.ink.lit }] : []),
      ]);
    }
    // the phone's view of the cells, under the two: before they dock what the killer reads, then the contact's parts
    if (G.replace) {
      late.at(1, () => legend(E.peekLabs[1], G.key.x, 645, true));
      for (const i of [3, 4]) late.at(i, () => contactKey(E.peekLabs[i], G.cam.peek, 608, true));
    }

    // ---- step 3: seal and aim (close-up)
    late.at(2, () => {
      const p = labs[2], i = 2;
      const kk = cam(i)[2];
      const ringAt = S(i, E.bridgePts[0]);
      const csAt = S(i, [E.dockT1[0] + E.P.dock.cs[0], E.dockT1[1] + E.P.dock.cs[1]]);
      const grL = S(i, [E.dockT1[0] + E.P.dock.gr[4][0], E.dockT1[1] + E.P.dock.gr[4][1]]);
      const fo = G.phone ? null : faceOn(p, { x: 948, y: 304, R: 94 });
      if (!G.phone) {
        F.label(p, { x: 40, y: 160, name: 'Granules', gloss: ['follow it there'], fill: pay, to: [grL[0] - RK * 0.09 * kk, grL[1] - 2] });
        F.label(p, { x: 40, y: 262, name: 'Centrosome', gloss: ['turns to the contact'], fill: KT, to: [csAt[0] - 6, csAt[1] + 3] });
        F.label(p, { x: 40, y: 338, name: 'Adhesion ring', gloss: ['seals a narrow cleft:', 'the synapse'], fill: INK.type, to: [ringAt[0] - 2, ringAt[1] + 2] });
        F.caps(p, 850, 176, 'The contact, face-on', { fill: INK.type2 });
        F.label(p, { x: 1054, y: 236, name: 'Ring', gloss: ['LFA-1 gripping', 'ICAM-1'], fill: INK.type, to: fo.ringAt(1040, 262) });
        F.label(p, { x: 850, y: 450, name: 'Release site', gloss: ['beside them'], fill: pay, to: [fo.site[0] - 2, fo.site[1] + fo.rs * 0.7] });
        F.label(p, { x: 990, y: 450, name: 'Receptors', gloss: ['in the center'], fill: ROLE.ink.text, to: [fo.spots[4][0] + 6, fo.spots[4][1] + 5] });
        F.lines(p, 850, 514, ['~3 matches can kill;', 'a full ring takes ~10'], 'fk-note', { fill: INK.type3, lh: 17 });
        names.add(fo.grp, { kind: 'face', name: 'The synapse, face-on', gloss: 'Receptors bound to peptide–MHC in the center, granules released beside them, the adhesion ring around both.' });
      } else {
        const y = contactKey(p, G.cam.close, G.key.y);
        const tab = G.name === 'tablet', R = tab ? 58 : 54, fx0 = G.key.x + R + 2, fy = y + (tab ? 26 : 34) + R;
        const f2 = faceOn(p, { x: fx0, y: fy, R, open: [-50, 22], mirror: -1 });
        F.caps(p, G.key.x, y + (tab ? 6 : 8), 'The contact, face-on', { fill: INK.type2 });
        const lx = fx0 + R + 22;
        F.label(p, { x: lx, y: fy - 50, name: 'Receptors', gloss: ['in the center'], fill: ROLE.ink.text, to: [f2.spots[1][0] + 4, f2.spots[1][1] - 2] });
        F.label(p, { x: lx, y: fy - 2, name: 'Release site', gloss: ['beside them'], fill: pay, to: [f2.site[0] + f2.rs * 0.7, f2.site[1]] });
        F.label(p, { x: lx, y: fy + 46, name: 'Ring', gloss: ['LFA-1 gripping ICAM-1'], fill: INK.type, to: f2.ringAt(fx0 + R * 0.8, fy + R * 0.6) });
        F.lines(p, tab ? G.key.x + G.key.colW + 26 : G.key.x, tab ? fy - 2 : fy + R + 24, ['~3 matches can kill;', 'a full ring takes ~10'], 'fk-note', { fill: INK.type3, lh: 17 });
        names.add(f2.grp, { kind: 'face', name: 'The synapse, face-on', gloss: 'Receptors in the center, granules released beside them, the adhesion ring of LFA-1 and ICAM-1 around both.' });
      }
    });

    // the two cells' names in the lens at work: on a phone the killer's stands left of the granule, in two lines
    function lensNames(p) {
      if (G.replace) ['Killer', 'T cell'].forEach((w, k) => F.caps(p, G.lp.cx - 78, G.lp.cy - 92 + k * 16, w, { anchor: 'middle', fill: KT }));
      else F.caps(p, G.lp.cx, G.lp.cy - G.lp.r + (G.phone ? 26 : 44), 'Killer T cell', { anchor: 'middle', fill: KT });
      F.caps(p, G.lp.cx, G.lp.cy + G.lp.r - (G.phone ? 14 : 30), T.target, { anchor: 'middle', fill: tgtText });
    }

    // ---- step 4: fire (loupe)
    late.at(3, () => {
      const p = labs[3];
      const { c4, lp } = E;
      if (!G.replace) {
        const top = toStage(G.cam.small, [E.dockT1[0], E.dockT1[1] - RK * 1.3]), bot = toStage(G.cam.small, [E.t1.x, E.t1.y + E.t1.r]);
        F.caps(p, top[0], top[1] - 8, 'Killer T cell', { anchor: 'middle', fill: KT });
        F.caps(p, bot[0], bot[1] + 26, T.target, { anchor: 'middle', fill: tgtText });
      }
      lensNames(p);
      const beats = [[c4.b1at, 'Perforin binds', 'single molecules'], [c4.b2at, 'Gathers into a ring', 'on the target’s membrane'], [c4.poreAt, 'Inserts: a pore', 'through the membrane']];
      if (!G.phone) {
        const x = G.col;
        F.label(p, { x, y: 120, name: 'Granule fuses', gloss: ['beside the receptors,', 'inside the ring'], fill: pay, to: lp.map(...c4.granule) });
        F.label(p, { x, y: 222, name: 'Granzymes', gloss: ['released into the cleft'], fill: pay, to: lp.map(c4.cargo.c.at[0] + 7, c4.cargo.c.at[1] - 3) });
        beats.forEach(([pt], k) => lensBadge(pt, k + 1, { off: [0, 0], fill: ROLE.pay.lit, parent: p }));
        F.key(p, x, 318, beats.map(([, name, gl]) => ({ name, gloss: gl, fill: ROLE.pay.lit })), { chars: 26 });
        F.label(p, { x, y: 470, name: 'Adhesion ring', gloss: ['seals the cleft'], fill: INK.type, to: lp.map(c4.ad[1].head[0] + 5, c4.ad[1].head[1]) });
        const ix = 944, iy = 580;
        const pr = F.pore(p, { x: ix, y: iy, r: 44, n: 22 });
        names.add(pr, { kind: 'poreTop', name: 'A pore from above', fill: ROLE.pay.text, gloss: 'A ring of about 20–24 perforin molecules around an open channel.' });
        F.label(p, { x: ix + 58, y: iy - 4, name: 'From above', gloss: ['~20–24 perforins'], fill: INK.type });
      } else {
        const items = [
          { name: 'Granule fuses', gloss: 'beside the receptors, inside the ring', fill: ROLE.pay.lit },
          ...beats.map(([, name, gl]) => ({ name, gloss: gl, fill: ROLE.pay.lit })),
          { name: 'Adhesion ring', gloss: 'seals the cleft', fill: INK.type2 },
        ];
        lensBadge(c4.shoulder, 1, { off: [4, -4], fill: ROLE.pay.lit, parent: p });
        beats.forEach(([pt], k) => lensBadge(pt, k + 2, { off: [0, 0], fill: ROLE.pay.lit, parent: p }));
        lensBadge([c4.ad[0].head[0], c4.yTf - c4.th], 5, { off: [6, -12], fill: INK.type2, parent: p });
        const y = keyRows(p, G.key.x, G.key.y, items);
        const pr = F.pore(p, { x: G.key.x + 36, y: y + 30, r: 26, n: 22 });
        names.add(pr, { kind: 'poreTop', name: 'A pore from above', fill: ROLE.pay.text, gloss: 'A ring of about 20–24 perforin molecules around an open channel.' });
        F.label(p, { x: G.key.x + 74, y: y + 26, name: 'A pore from above', gloss: ['~20–24 perforins'], fill: INK.type });
      }
    });

    // ---- step 5: enter (loupe)
    late.at(4, () => {
      const p = labs[4];
      const { c4, lp } = E;
      if (!G.replace) {
        const top = toStage(G.cam.small, [E.dockT1[0], E.dockT1[1] - RK * 1.3]), bot = toStage(G.cam.small, [E.t1.x, E.t1.y + E.t1.r]);
        F.caps(p, top[0], top[1] - 8, 'Killer T cell', { anchor: 'middle', fill: KT });
        F.caps(p, bot[0], bot[1] + 26, T.target, { anchor: 'middle', fill: tgtText });
      }
      lensNames(p);
      // pore B still open with a granzyme in it; pore A (step 4's) resealed; granzymes inside
      const gzA = 5 * c4.sp * 0.85;
      const openAt = [c4.xB + c4.wP * 0.3, c4.yC + c4.th / 2 - 1], shutAt = [c4.shut[0], c4.shut[1] + c4.th * 0.3], inAt = [c4.inside[1][0] + gzA * 0.7, c4.inside[1][1] + gzA * 0.3];
      if (!G.phone) {
        const x = G.col;
        F.label(p, { x, y: 554, name: 'Pore still open', gloss: ['granzymes pass through'], fill: pay, to: lp.map(...openAt) });
        F.label(p, { x, y: 504, name: 'Pore repaired', gloss: ['the membrane reseals'], fill: INK.type, to: lp.map(...shutAt) });
        F.label(p, { x, y: 604, name: 'Granzymes inside', gloss: ['entered before repair;', 'they cut the target’s proteins'], fill: pay, to: lp.map(...inAt) });
      } else {
        lensBadge([c4.xB - c4.wP * 0.72, c4.yCf - 2.4 * c4.s], 1, { off: [-12, 0], fill: ROLE.pay.lit, parent: p });
        lensBadge(c4.shut, 2, { off: [0, c4.th / 2 + 7], fill: INK.type2, parent: p });
        lensBadge(inAt, 3, { off: [14, 4], fill: ROLE.pay.lit, parent: p });
        const y = keyRows(p, G.key.x, G.key.y, [
          { name: 'Pore still open', gloss: 'granzymes pass through', fill: ROLE.pay.lit },
          { name: 'Pore repaired', gloss: 'the membrane reseals', fill: INK.type2 },
          { name: 'Granzymes inside', gloss: 'entered before repair; they cut the target’s proteins', fill: ROLE.pay.lit },
        ]);
        const px = G.key.x + 50, py = y + 68, pr = F.g(p);
        F.pore(pr, { x: px, y: py, r: 45, n: 22 });
        F.granzyme(pr, { x: px + 3, y: py - 2, s: 2 });
        names.add(pr, { kind: 'poreTop', name: 'The open pore from above', fill: ROLE.pay.text, gloss: 'A ring of about 20–24 perforin molecules around an open channel, wide enough for a granzyme.' });
        F.label(p, { x: px + 60, y: py - 4, name: 'The open pore from above', gloss: ['a granzyme on its way through'], fill: INK.type });
      }
    });

    // ---- step 6: apoptosis, cleared (mid)
    late.at(5, () => {
      const p = labs[5], i = 5;
      const fr = E.frags[1], frAt = S(i, [fr.x + fr.r * 0.7, fr.y - fr.r * 0.7]);
      const mAt = S(i, E.mac.edge(200, 2));
      const ke = E.touchBody.edge(1), kAt6 = S(i, [E.kOff[0] + ke[0], E.kOff[1] + ke[1]]);
      if (!G.phone) {
        F.label(p, { x: 640, y: 200, name: 'Membrane-wrapped fragments', gloss: T.frag, fill: INK.type, to: S(i, [E.frags[1].x + 20, E.frags[1].y - 22]) });
        F.label(p, { x: 40, y: 410, name: 'Macrophage', gloss: ['engulfs them:', 'no inflammation'], fill: F.tone('macrophage').text, to: mAt });
        F.label(p, { x: 640, y: 110, name: 'Killer T cell', gloss: ['unharmed, letting go'], fill: KT, to: kAt6 });
        strip(p, 878, 336, 108, 33);
      } else {
        badge(p, frAt, 1, INK.type2, [12, -8]);
        badge(p, mAt, 2, F.tone('macrophage').text, [-14, 0]);
        badge(p, kAt6, 3, ROLE.ink.lit, [10, -6]);
        const y = keyRows(p, G.key.x, G.key.y, [
          { name: 'Membrane-wrapped fragments', gloss: T.frag.join(' '), fill: INK.type2 },
          { name: 'Macrophage', gloss: 'engulfs them: no inflammation', fill: F.tone('macrophage').text },
          { name: 'Killer T cell', gloss: 'unharmed, letting go', fill: ROLE.ink.lit },
        ], G.replace ? { gap: 12 } : {});
        strip(p, G.key.x + 34, y + (G.replace ? 76 : 58), G.name === 'compact' ? 102 : 150, 24);
      }
    });
    function strip(p, x0, y, dx, r) {
      const xs = [x0, x0 + dx, x0 + 2 * dx];
      F.caps(p, x0 - r - 4, y - r - 22, 'The target’s own program', { fill: INK.type2 });
      const a = cancer ? F.cancerCell(p, { x: xs[0], y, r, seed: 3, emph: 'context' }) : F.healthyCell(p, { x: xs[0], y, r, sides: 7, seed: 78, state: 'infected', emph: 'context' });
      const b = cancer ? F.cancerCell(p, { x: xs[1], y, r, seed: 3, state: 'apoptotic', emph: 'subject' }) : F.healthyCell(p, { x: xs[1], y, r, sides: 7, seed: 78, state: 'apoptotic', emph: 'subject' });
      for (const [u, v, rr, sd] of [[-0.36, -0.3, 0.42, 2], [0.46, -0.3, 0.27, 5], [0.3, 0.36, 0.34, 3], [-0.4, 0.5, 0.2, 7]]) F.apoptoticBody(p, { x: xs[2] + u * r * 1.2, y: y + v * r * 1.2, r: rr * r, chromatin: rr > 0.25 ? 1 : 0, seed: sd, entity: tgtEnt });
      for (let k = 0; k < 2; k++) F.arrow(p, [[xs[k] + r + 8, y], [xs[k + 1] - r - 8, y]], { color: INK.lead, w: 1, head: 5 });
      ['Program on', 'Rounds up', 'Fragments'].forEach((s, k) => F.text(p, xs[k], y + r + 24, s, 'fk-gloss', { anchor: 'middle', fill: INK.type2 }));
      void a; void b;
    }

    // ---- step 7: release, the next target (wide)
    late.at(6, () => {
      const p = labs[6], i = 6;
      const kEnd = S(i, [E.dockT2[0], E.dockT2[1] - RK * 1.1]);
      const t2At = clear(i, E.t2cell, E.t2pins, 64, G.phone ? 18 : 1);
      const rt = F.g(p);
      // the route starts where the killer let go. On phones the way is short and comes from below, at the docked killer's
      // narrow end: it starts nearer the dead target, where the killer's edge was, and stops clear of the receptors
      const back = G.replace ? (RK * 0.85) / LET_GO : 0, from = E.kOff.map((v, k) => v + (E.kD[k] - v) * back);
      F.arrow(rt, routeArc(S(i, from), S(i, E.dockT2), RK * (G.replace ? 1.95 : 1.45) * cam(i)[2], 0.22), { color: INK.lead, w: 1.2, head: 7 });
      if (!G.phone) {
        F.label(p, { x: 384, y: 150, name: 'Killer T cell', gloss: ['unharmed, on to its', 'next target'], fill: KT, to: [kEnd[0] - 28, kEnd[1] + 6] });
        F.label(p, { x: 690, y: 330, name: 'Next target', gloss: [T.next], fill: tgtText, to: t2At });
        realRates(p, G.col - 40, 200, 26);
      } else {
        badge(p, kEnd, 1, ROLE.ink.lit, [-26, -10]);
        badge(p, t2At, 2, tgtText);
        const y = keyRows(p, G.key.x, G.key.y, [
          { name: 'Killer T cell', gloss: 'unharmed, on to its next target', fill: ROLE.ink.lit },
          { name: 'Next target', gloss: T.next, fill: tgtText },
        ], G.replace ? { gap: 14 } : {});
        realRates(p, G.key.x, y + (G.replace ? 40 : 16), G.name === 'compact' ? 38 : 60);
      }
    });
    function realRates(p, x, y, chars) {
      F.caps(p, x, y, 'In living mice, roughly', { fill: INK.type2 });
      F.text(p, x, y + 46, '2–16', 'fk-read', { fill: ROLE.ink.text });
      F.lines(p, x + 112, y + 22, ['kills per T cell', 'per day'], 'fk-gloss', { fill: INK.type2 });
      const ls = F.wrap('often in brief, moving contacts; tough targets often need several T cells', chars);
      F.lines(p, x, y + 76, ls, 'fk-gloss', { fill: INK.type2 });
      F.note(p, x, y + 76 + ls.length * 16 + 10, 'Source: Halle et al. 2016');
    }

    // ---- step 8: ripples (wide)
    late.at(7, () => {
      const p = labs[7], i = 7;
      const ifnAt = (E.ifnNamed || E.ifn[0])?.at || [0, 0];
      if (!G.phone) {
        const lab = ifnLabel(L.name);
        F.label(p, { x: lab[0], y: lab[1], name: 'Interferon-gamma', gloss: ['secreted during contact,', 'spreads widely'], fill: KT, to: [ifnAt[0] - 4, ifnAt[1]] });
        neighbour(p, 884, 300, 50, 172);
      } else {
        badge(p, ifnAt, 1, ROLE.ink.lit, [0, -18]);
        const y = keyRows(p, G.key.x, G.key.y, [{ name: 'Interferon-gamma', gloss: 'secreted during contact, spreads widely', fill: ROLE.ink.lit }]);
        neighbour(p, G.key.x + 48, y + 94, 41, G.name === 'compact' ? 150 : 160, G.name === 'compact' ? 'below' : 'side');
      }
      void i;
    });
    function neighbour(p, bx, y0, r, gap, how = 'col') {
      const narrow = how !== 'col', k = 1.2;   // pins a little larger than in the scene, with ground between them
      const ax = bx + gap;
      F.caps(p, bx - r, y0 - r - (narrow ? 52 : 140), 'One neighbor', { fill: INK.type2 });
      const before = F.healthyCell(p, { x: bx, y: y0, r, sides: 6, seed: 2, emph: 'context' });
      pinsOn(p, before, { n: 6, a0: -75, k });
      const after = F.healthyCell(p, { x: ax, y: y0, r, sides: 6, seed: 2, emph: 'subject' });
      const pa = pinsOn(p, after, { n: 6, a0: -75, k });
      const pb = pinsOn(p, after, { degs: between(after, [pa]).map((m) => m.deg), k });
      const pd = pdl1On(p, after, { degs: roomiest(between(after, [pa, pb]), [-128, -22, 58, 152]), k });
      F.arrow(p, [[bx + r + 14, y0], [ax - r - 14, y0]], { color: INK.lead, w: 1.3, head: 7 });
      const ty = narrow ? y0 - r - 20 : y0 + r + 30;
      F.text(p, bx, ty, 'Before', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      F.text(p, ax, ty, 'Hours later', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      if (!narrow) {
        F.label(p, { x: bx - r, y: y0 - r - 96, name: 'More MHC I', gloss: ['more on display'], fill: INK.type, to: pb.list[3].tip });
        F.label(p, { x: bx - r, y: y0 + r + 76, name: 'PD-L1', gloss: ['the ligand of', 'a T-cell brake'], fill: ROLE.pdl1.text, to: pd.list[3].tip });
        // the count, each row under its own pin
        const px = bx - r + 8, rows = [y0 + r + 164, y0 + r + 196];
        mhcAt(p, { x: px, y: rows[0] + 6, ang: -90, len: 11, r: 5.5 });
        F.pdl1Pin(p, { x: px, y: rows[1] + 6, ang: -90, len: 9, r: 4.4 });
        [['MHC I', '6 → 12', INK.type], ['PD-L1', '0 → 4', ROLE.pdl1.text]].forEach(([what, n, fill], k) => {
          F.text(p, px + 20, rows[k], what, 'fk-gloss', { fill: INK.type2 });
          F.text(p, px + 92, rows[k], n, 'fk-name', { fill });
        });
        F.note(p, bx - r, y0 + r + 226, 'Illustrative counts');
      } else if (how === 'side') {
        const lx = ax + r + 40;
        F.label(p, { x: lx, y: y0 - 34, name: 'More MHC I', gloss: ['6 → 12: more on display'], fill: INK.type, to: pb.list[4].tip });
        F.label(p, { x: lx, y: y0 + 24, name: 'PD-L1', gloss: ['0 → 4: the ligand of a T-cell brake'], fill: ROLE.pdl1.text, to: pd.list[2].tip });
        F.note(p, lx, y0 + 76, 'Illustrative counts');
      } else {
        const ly = y0 + r + 44;
        F.label(p, { x: bx - r, y: ly, name: 'More MHC I', gloss: ['6 → 12'], fill: INK.type, to: pb.list[1].tip });
        F.label(p, { x: ax - 4, y: ly, name: 'PD-L1', gloss: ['0 → 4: the ligand', 'of a T-cell brake'], fill: ROLE.pdl1.text, to: pd.list[2].tip });
        F.note(p, bx - r, ly + 52, 'Illustrative counts');
      }
      names.add(after.grp, { kind: 'after', name: 'A neighbor, hours later', gloss: 'After IFN-γ reaches it, it shows more MHC I, and PD-L1, which can hold back T cells through their PD-1 brake.' });
    }
  }
  // where IFN-gamma keeps clear (stage boxes for the label and its leader), and where that label stands
  function ifnKeep(name) {
    if (name === 'desktop') return [[348, 124, 540, 204], [540, 130, 556, 174]];
    return [];
  }
  function ifnLabel(name) { return name === 'desktop' ? [372, 150] : [0, 0]; }

  // ---------------------------------------------------------------- state before step 1
  // Of what step 1 draws, then of what each later step brings. The moved parts' transforms are read first, from one layout
  // (F.readTransforms; a later step's part by part, late.read); show() writes as gsap.set does, without its read
  const resets = [
    () => {
      const { G } = E;
      F.readTransforms(gsap, [E.kWrap, E.cs, ...E.grs]);
      set(E.cam, { attr: { transform: camStr(G.cam.wide) } });
      show(E.periph, 1);
      show([E.B.map((b) => b.ctx), E.t2c].flat(), 1);
      show([E.t1alive, E.t1hot], 1);
      // killer
      set(E.kWrap, { x: E.route[0][0], y: E.route[0][1] });
      show([E.bTouch, E.inner, E.mt0, E.feeler], 0);
      show(E.bPatrol, 1);
      set(E.cs, { x: E.P.scat.cs[0], y: E.P.scat.cs[1] });
      E.grs.forEach((g, k) => { set(g, { x: E.P.scat.gr[k][0], y: E.P.scat.gr[k][1] }); show(g, 1); });
      // labels, tags
      show(E.labs, 0);
      show(timeTag, 0);
    },
    () => { // the loupe and the match
      const { G, c2 } = E;
      F.readTransforms(gsap, [E.lpFade, ...c2.fit.map((q) => q.g)]);
      show(E.lpFade, 0);
      set(E.lpFade, { scale: 0.94, svgOrigin: `${G.lp.cx} ${G.lp.cy}` });
      show(c2.grp, 0);
      for (const q of c2.fit) set(q.g, { y: q.y });
      show([c2.dipped, c2.rec.grp], 0);
      if (E.peek) show(E.peek, 0);
    },
    () => show([E.bDock, E.mt1, E.bridges, E.cleftG], 0),
    () => { // the synapse at work, the clock
      const { c4 } = E;
      F.readTransforms(gsap, [c4.sphere, ...[...c4.gzs, ...c4.pfs].map((q) => q.g)]);
      show([...E.domes, c4.grp], 0);
      show([c4.fused, c4.memC1, c4.memC2, c4.memC3, c4.b1, c4.b2, c4.poreG, c4.poreGB, c4.path], 0);
      show([c4.memT0, c4.memC0, c4.sphere, c4.adG, c4.rcG, c4.back], 1);
      set(c4.sphere, { y: -c4.th * 1.2 });
      for (const q of [...c4.gzs, ...c4.pfs]) { set(q.g, { x: c4.mouth[0] - q.at[0], y: c4.mouth[1] - q.at[1] }); show(q.g, 0); }
      show([E.hud.grp, ...E.hud.vals, ...E.hud.notes], 0);
    },
    null,
    () => { // the dying target, the macrophage
      F.readTransforms(gsap, [E.goer.grp, E.macWrap]);
      show([E.t1dead, E.fragG, E.fragC, E.goer.grp, E.macWrap, E.macC], 0);
      show(E.macS, 1);
      show(E.eng, 0);
      set(E.goer.grp, { x: 0, y: 0 });
      set(E.macWrap, { x: E.G.A.Mfrom[0] - E.G.A.M[0], y: E.G.A.Mfrom[1] - E.G.A.M[1] });
    },
    () => show([E.t2s, E.bLeave, E.bDock2, E.mt2, E.cleft2], 0),
    () => { // the neighbours' answer
      F.readTransforms(gsap, E.ifn.map((q) => q.g));
      show([E.B.map((b) => b.sub), E.B.map((b) => b.pinsB), E.B.map((b) => b.pd), E.t2pinsB, E.t2pd].flat(), 0);
      // IFN-gamma: the group too, so its hit pad (it spans the tissue) answers nothing before step 8
      show(E.ifnG, 0);
      E.ifn.forEach((q) => { set(q.g, { x: q.d[0], y: q.d[1] }); show(q.g, 0); });
    },
  ];

  // ---------------------------------------------------------------- the steps
  const MV = F.EASE.move;
  const camOf = (i) => (CAM[i] === 'small' && E.G.replace ? peekCam(i) : CAM[i]);
  const camTo = (tl, k, at, dur = 1.1) => {
    tl.to(E.cam, { attr: { transform: camStr(E.G.cam[k]) }, duration: dur, ease: MV }, at);
    const all = k === 'wide';
    F.fade(tl, E.periph, all ? 1 : 0, all ? at + dur * 0.4 : at - 0.1, 0.5);
  };
  const kTo = (tl, pt, at, dur = 1.1) => tl.to(E.kWrap, { x: pt[0], y: pt[1], duration: dur, ease: MV }, at);
  const poseTo = (tl, P, at, dur = 0.9, stagger = 0) => {
    tl.to(E.cs, { x: P.cs[0], y: P.cs[1], duration: dur, ease: MV }, at);
    E.grs.forEach((g, k) => tl.to(g, { x: P.gr[k][0], y: P.gr[k][1], duration: dur, ease: MV }, at + stagger * k));
  };
  const xfade = (tl, from, to, at, dur = 0.4) => { F.fade(tl, to, 1, at, dur); F.fade(tl, from, 0, at + dur * 0.6, dur); };
  const clockTo = (tl, k, at) => { E.hud.vals.forEach((v, j) => F.fade(tl, v, j === k ? 1 : 0, at, 0.3)); };

  function enterStep(tl, i) {
    const { G, c2, c4, labs } = E;
    const loupeIn = (at) => {
      F.fade(tl, E.lpFade, 1, at, 0.5);
      tl.to(E.lpFade, { scale: 1, svgOrigin: `${G.lp.cx} ${G.lp.cy}`, duration: 0.8, ease: MV }, at);
    };
    const loupeOut = (at) => {
      F.fade(tl, E.lpFade, 0, at, 0.4);
      tl.to(E.lpFade, { scale: 0.94, svgOrigin: `${G.lp.cx} ${G.lp.cy}`, duration: 0.5, ease: MV }, at);
    };
    switch (i) {
      case 0: { // patrol: touch two body cells, move on, reach the target
        const [k0, ...rest] = E.route;
        void k0;
        let t = 0.2;
        rest.forEach((pt, k) => { kTo(tl, pt, t, k === rest.length - 1 ? 1.4 : 1.1); t += k === rest.length - 1 ? 1.4 : 1.5; });
        xfade(tl, E.bPatrol, E.bTouch, t - 0.4, 0.45);
        F.fade(tl, [E.inner, E.mt0, E.feeler], 1, t - 0.3, 0.45);
        F.fade(tl, labs[0], 1, t, 0.5);
        break;
      }
      case 1: { // the match, in the loupe
        F.fade(tl, labs[0], 0, 0, 0.35);
        camTo(tl, camOf(1), 0.2);
        F.fade(tl, c2.grp, 1, 0.6, 0.01);
        loupeIn(0.8);
        F.fade(tl, c2.dipped, 1, 1.6, 0.6);
        for (const q of c2.fit) tl.to(q.g, { y: 0, duration: 1.0, ease: MV }, 1.5);
        F.fade(tl, c2.rec.grp, 1, 2.4, 0.4);
        F.fade(tl, labs[1], 1, 2.5, 0.5);
        if (E.peek) F.fade(tl, E.peek, 1, 1.2, 0.4);
        break;
      }
      case 2: { // seal and aim
        F.fade(tl, labs[1], 0, 0, 0.35);
        if (E.peek) F.fade(tl, E.peek, 0, 0, 0.3);
        loupeOut(0.05);
        F.fade(tl, c2.grp, 0, 0.5, 0.01);
        camTo(tl, 'close', 0.3, 1.2);
        kTo(tl, E.dockT1, 1.4, 0.8);
        F.fade(tl, [E.feeler, E.mt0], 0, 1.45, 0.3);
        xfade(tl, E.bTouch, E.bDock, 1.45, 0.45);
        // spread flat over the matches: they are now under the contact, between the ring's bridges
        F.fade(tl, E.t1hot, 0, 1.6, 0.4);
        F.fade(tl, [E.bridges, E.cleftG], 1, 2.0, 0.4);
        tl.to(E.cs, { keyframes: [
          { x: E.P.scat.cs[0] - RK * 0.78, y: (E.P.scat.cs[1] + E.P.dock.cs[1]) / 2, duration: 0.6, ease: 'sine.inOut' },
          { x: E.P.dock.cs[0], y: E.P.dock.cs[1], duration: 0.7, ease: MV },
        ] }, 2.2);
        E.grs.forEach((g, k) => tl.to(g, { x: E.P.dock.gr[k][0], y: E.P.dock.gr[k][1], duration: 1.0, ease: MV }, 2.9 + k * 0.06));
        F.fade(tl, E.mt1, 1, 3.2, 0.5);
        F.fade(tl, labs[2], 1, 2.5, 0.5);
        break;
      }
      case 3: { // fire
        F.fade(tl, labs[2], 0, 0, 0.35);
        camTo(tl, camOf(3), 0.15);
        F.fade(tl, c4.grp, 1, 0.5, 0.01);
        loupeIn(0.7);
        if (E.peek) F.fade(tl, E.peek, 1, 1.0, 0.4);
        F.fade(tl, timeTag, 1, 0.2, 0.35);
        // at cell scale, two granules dock at the face
        xfade(tl, [E.grs[0], E.grs[1]], E.domes, 1.2, 0.3);
        // in the loupe: the granule fuses, its contents enter the cleft, perforin builds a pore
        tl.to(c4.sphere, { y: 0, duration: 0.6, ease: MV }, 1.3);
        xfade(tl, c4.sphere, c4.fused, 1.85, 0.3);
        F.fade(tl, c4.memT0, 0, 1.85 + 0.3 * 0.6, 0.3);
        [...c4.gzs, ...c4.pfs].forEach((q, k) => {
          F.fade(tl, q.g, 1, 2.15 + k * 0.05, 0.2);
          tl.to(q.g, { x: 0, y: 0, duration: 0.8, ease: MV }, 2.15 + k * 0.05);
        });
        F.fade(tl, c4.b1, 1, 2.9, 0.35);
        F.fade(tl, c4.b2, 1, 3.2, 0.35);
        xfade(tl, c4.memC0, c4.memC1, 3.5, 0.3);
        F.fade(tl, c4.poreG, 1, 3.5, 0.35);
        F.fade(tl, E.hud.grp, 1, 3.6, 0.4);
        clockTo(tl, 0, 3.6);
        F.fade(tl, E.hud.notes[0], 1, 3.6, 0.4);
        F.fade(tl, labs[3], 1, 3.3, 0.5);
        break;
      }
      case 4: { // granzymes enter through the pores; the first pore reseals, a later one is still open
        F.fade(tl, labs[3], 0, 0, 0.35);
        F.fade(tl, c4.b1, 0, 0.1, 0.4);
        // the gathering ring (B) inserts as a second pore
        xfade(tl, c4.b2, c4.poreGB, 0.3, 0.35);
        xfade(tl, c4.memC1, c4.memC2, 0.3, 0.3);
        const [g0, g1, g2] = [c4.cargo.c, c4.cargo.a, c4.cargo.b];
        const through = (q, x, to, at) => tl.to(q.g, { keyframes: [
          { x: x - q.at[0], y: c4.yCf - 6.4 * c4.s - q.at[1], duration: 0.7, ease: 'sine.inOut' },
          { x: x - q.at[0], y: c4.yC + c4.th - q.at[1], duration: 0.45, ease: 'none' },
          { x: to[0] - q.at[0], y: to[1] - q.at[1], duration: 0.6, ease: MV },
        ] }, at);
        through(g0, c4.xP, c4.inside[0], 0.5);
        through(g1, c4.xB, c4.inside[1], 0.9);
        tl.to(g2.g, { keyframes: [
          { x: c4.xB - g2.at[0], y: c4.yCf - 6.4 * c4.s - g2.at[1], duration: 0.7, ease: 'sine.inOut' },
          { x: c4.inB[0] - g2.at[0], y: c4.inB[1] - g2.at[1], duration: 0.5, ease: MV },
        ] }, 1.3);
        F.fade(tl, c4.path, 1, 1.8, 0.4);
        // pore A, open since 0 s, reseals
        xfade(tl, c4.memC2, c4.memC3, 2.4, 0.35);
        F.fade(tl, c4.poreG, 0, 2.4, 0.4);
        clockTo(tl, 1, 2.5);
        F.fade(tl, E.hud.notes[0], 0, 2.4, 0.3);
        F.fade(tl, E.hud.notes[1], 1, 2.6, 0.3);
        F.fade(tl, labs[4], 1, 2.6, 0.5);
        break;
      }
      case 5: { // apoptosis; the killer lets go as the target breaks up; a macrophage clears up
        F.fade(tl, labs[4], 0, 0, 0.35);
        if (E.peek) F.fade(tl, E.peek, 0, 0, 0.3);
        F.fade(tl, E.hud.notes[1], 0, 0, 0.3);
        loupeOut(0.05);
        F.fade(tl, c4.grp, 0, 0.5, 0.01);
        camTo(tl, 'mid', 0.3, 1.2);
        // the two fused granules are spent; the other six disperse. As the target rounds up, the killer is no longer
        // pressed flat, but it still touches it, and its centrosome stays at the contact
        F.fade(tl, E.domes, 0, 0.6, 0.3);
        kTo(tl, E.kD, 1.6, 0.6);
        F.fade(tl, [E.mt1, E.bridges, E.cleftG], 0, 1.4, 0.4);
        xfade(tl, E.bDock, E.bTouch, 1.6, 0.6);
        poseTo(tl, E.P.stay, 2.0, 0.9, 0.04);
        // the target's own program: it rounds up, then breaks into fragments
        clockTo(tl, 2, 1.5);
        xfade(tl, E.t1alive, E.t1dead, 1.6, 0.6);
        clockTo(tl, 3, 3.1);
        xfade(tl, E.t1dead, [E.fragG, E.goer.grp], 3.0, 0.6);
        // and the killer lets go
        kTo(tl, E.kOff, 3.1, 0.8);
        // the macrophage comes and engulfs one; the next is at its edge
        F.fade(tl, E.macWrap, 1, 2.4, 0.5);
        tl.to(E.macWrap, { x: 0, y: 0, duration: 1.4, ease: MV }, 2.4);
        tl.to(E.goer.grp, { x: E.goerTo[0], y: E.goerTo[1], duration: 0.9, ease: MV }, 3.9);
        xfade(tl, E.goer.grp, E.eng, 4.6, 0.3);
        F.fade(tl, labs[5], 1, 4.3, 0.5);
        break;
      }
      case 6: { // the killer, intact, moves on to its next target
        F.fade(tl, labs[5], 0, 0, 0.35);
        F.fade(tl, E.hud.grp, 0, 0, 0.35);
        camTo(tl, 'wide', 0.2, 1.1);
        xfade(tl, E.macS, E.macC, 0.6, 0.45);
        xfade(tl, [E.fragG, E.eng], E.fragC, 0.6, 0.45);
        xfade(tl, E.bTouch, E.bLeave, 0.9, 0.4);
        poseTo(tl, E.P.leave, 0.9, 0.7);
        const via = [(E.kOff[0] + E.touchT2[0]) / 2, Math.min(E.kOff[1], E.touchT2[1]) - RK * 0.6];
        tl.to(E.kWrap, { keyframes: [
          { x: via[0], y: via[1], duration: 0.9, ease: 'sine.inOut' },
          { x: E.touchT2[0], y: E.touchT2[1], duration: 0.9, ease: MV },
        ] }, 1.2);
        xfade(tl, E.t2c, E.t2s, 2.0, 0.4);
        kTo(tl, E.dockT2, 3.0, 0.6);
        xfade(tl, E.bLeave, E.bDock2, 3.0, 0.4);
        poseTo(tl, E.P.dock2, 3.0, 0.7, 0.04);
        F.fade(tl, [E.mt2, E.cleft2], 1, 3.4, 0.4);
        F.fade(tl, labs[6], 1, 3.2, 0.5);
        break;
      }
      case 7: { // IFN-gamma during the contact; neighbours respond
        F.fade(tl, labs[6], 0, 0, 0.35);
        F.fade(tl, E.ifnG, 1, 0.25, 0.01);
        E.ifn.forEach((q, k) => {
          const t0 = 0.3 + q.ring * 0.08 + (k % 3) * 0.04;
          F.fade(tl, q.g, 1, t0, 0.3);
          tl.to(q.g, { x: 0, y: 0, duration: 0.7 + q.ring * 0.16, ease: 'power2.out' }, t0);
        });
        const src = E.dockT2;
        const order = [...E.B.map((b) => ({ b, d: Math.hypot(b.x - src[0], b.y - src[1]) })), { b: null, d: 0 }].sort((u, v) => u.d - v.d);
        const far = Math.max(...order.map((o) => o.d)) || 1;
        order.forEach(({ b, d }) => {
          const t = 1.2 + (d / far) * 1.0;
          if (b) { xfade(tl, b.ctx, b.sub, t, 0.4); F.fade(tl, b.pinsB, 1, t + 0.1, 0.5); F.fade(tl, b.pd, 1, t + 1.1, 0.5); }
          else { F.fade(tl, E.t2pinsB, 1, t + 0.1, 0.5); F.fade(tl, E.t2pd, 1, t + 1.1, 0.5); }
        });
        F.fade(tl, labs[7], 1, 2.4, 0.5);
        break;
      }
      default: break;
    }
  }

  // ---------------------------------------------------------------- stage, stepper, controls
  const stepNow = () => (stepper ? stepper.index : 0);
  const late = lateSteps(ctx, { steps: Array.from({ length: 8 }, (_, i) => (tl) => enterStep(tl, i)), reset: resets, defaults: { duration: 0.9, ease: MV }, names });
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'How a killer T cell kills' },
    draw: (root, L) => draw(root, L),
    onLayout: () => { names.hide(); peeking = false; syncPeek(); stepper?.rebuild(); applyIndex(stepper?.index ?? 0); names.sync(); },
  });

  function applyIndex(i) {
    const loupe = CAM[i] === 'small';
    st.root.classList.toggle('kl-closeup', !!E?.G.replace && loupe);
    E?.peekLabs?.forEach((p, k) => p?.classList.toggle('is-now', k === i));
  }
  // on phones the cells fade out behind the close-up by a CSS transition: once it ends, the keyboard
  // stops follow what is shown
  ctx.on(st.root, 'transitionend', (e) => { if (e.target.classList?.contains('kl-scene-outer') || e.target.classList?.contains('kl-lp-outer')) names.sync(); });

  await F.breathe();
  stepper = ctx.ui.stepper({
    steps: late.steps,
    reset: late.reset,
    defaults: { duration: 0.9, ease: MV },
    onChange(i) {
      names.hide();
      peeking = false;
      syncPeek();
      applyIndex(i);
      names.syncAfter(stepper);
    },
  });

  late.start(stepper);

  ctx.ui.button({
    label: 'Replay', icon: 'replay', variant: 'ghost', small: true,
    onClick: () => {
      const i = stepper.index;
      if (i > 0) { stepper.go(i - 1, { instant: true }); stepper.next(); return; }
      const tl = stepper.timeline;
      const t0 = tl.labels['s0:start'] ?? 0, t1 = tl.labels.s0;
      tl.seek(t0, true);
      if (ctx.reducedMotion) tl.seek(t1, true);
      else gsap.to(tl, { time: t1, duration: t1 - t0, ease: 'none', overwrite: true });
    },
  });
  ctx.ui.segmented({
    label: 'Target',
    options: [
      { value: 'virus', label: 'Virus-infected cell', color: ctx.colors.healthy },
      { value: 'cancer', label: 'Cancer cell', color: ctx.colors.cancer },
    ],
    value: mode,
    onChange: (v) => {
      mode = v;
      names.hide();
      peeking = false;
      st.redraw();
      syncPeek();
      stepper.rebuild();
      applyIndex(stepper.index);
      names.syncAfter(stepper);
      ctx.announce(v === 'virus' ? 'Target: a virus-infected cell' : 'Target: a cancer cell');
    },
  });

  return {
    destroy() { names.hide(); },
  };
}
