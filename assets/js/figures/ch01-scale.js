// ch01-scale · Figure 1.1 "Seven powers of ten", on the Focus kit (assets/js/focus/).
//
// A continuous zoom from a hand to the amino acids where an antibody's arm tip meets a virus spike,
// in eight stops a factor of ten apart (width of view 10 cm × 10^−z, z from 0 to 7). Every stop is a
// drawing to scale standing on one ruler of ten divisions. Its dashed frame, the next view in the
// plate's proportions, stands on exactly one division, bold and named under the ruler ("Next view:
// 1 µm"), so the next picture is one division of this one, and what the frame holds is drawn by both
// stops in one place and is the same thing in both: one fingerprint, one mosaic of skin cells, a
// capillary loop's tip, a T cell, a virus particle, a spike's crown. Readout top left, ruler at the
// foot, one subject deep among paler things.
//
// Camera: each stop's scene is drawn once per layout, when it is first needed or in an idle moment
// before that, in its own units (the view's px at that stop).
// Zooming from stop k to k+1 scales scene k by m = 10^t about the point that carries its frame onto
// the whole view, and scene k+1 by m/10 inside that frame; the next scene fades in over the last
// third of the approach as the old one pales (from the fingertip's surface to the cut through it the
// dissolve comes earlier: a change of viewpoint, not a zoom into matching detail). Ruler and readout
// run continuously: the old divisions spread apart while tenths appear between them and grow into
// the new ones. Labels belong to their stop and show only near it.
//
// Controls (as on main): Play all / Pause (a tour to the last stop), zoom out / in one step, a
// slider that moves continuously and settles on the nearest stop on release, a button for each stop
// under it, a horizontal drag on the stage, the slider's arrow keys and Home / End. Reduced motion:
// stops only, with a short crossfade, and no tour. The caption is the nearest stop's step; "What if a
// T cell were your height?" opens the scaled-up comparison. Hover, tap or keyboard names the parts.
// QA hook: fig._s1.jump(z) shows any zoom value at once (tools/states/ch01-scale.json).
import * as F from '../focus/index.js';

const ID = 'ch01-scale';
const { INK, PAPER, PEN, ROLE, MOL, CELL, COLLAGEN, BLOOD, I, el, g, fx, mix, tone, polar, polyD, circleD } = F;
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
// the view (to scale) over a 38 px ruler rail; desktop 1152 × 684, tablet 4:3, phone 4:5
const LAYOUTS = { desktop: { w: 1152, h: 722 }, tablet: { w: 600, h: 488 }, compact: { w: 328, h: 448 } };
const RAIL = 38;
const LAST = 7;
const AB_K = 0.85;   // the IgG's domain scale at stop 7 (and, shrunk, at stop 6): see scene7

// ------------------------------------------------------------------ reader-facing text
const STOPS = [
  { w: '10 cm', spoken: '10 centimeters', plain: 'a hundred millimeters' },
  { w: '1 cm', spoken: '1 centimeter', plain: 'ten millimeters' },
  { w: '1 mm', spoken: '1 millimeter', plain: 'one millimeter' },
  { w: '100 µm', spoken: '100 micrometers', plain: 'a tenth of a millimeter' },
  { w: '10 µm', spoken: '10 micrometers', plain: 'a hundredth of a millimeter' },
  { w: '1 µm', spoken: '1 micrometer', plain: 'a thousandth of a millimeter' },
  { w: '100 nm', spoken: '100 nanometers', plain: 'a ten-thousandth of a millimeter' },
  { w: '10 nm', spoken: '10 nanometers', plain: 'a hundred-thousandth of a millimeter' },
];
// the bold division's name under the ruler at each stop (the next view's width; at the last, one division)
const NEXT = ['1 cm', '1 mm', '100 µm', '10 µm', '1 µm', '100 nm', '10 nm', '1 nm'];
// "What if a T cell were your height?" (the draft's data; scale factor 1.7 m / 7 µm ≈ 240,000)
const SPACE = 'You would stand about 400 km tall, roughly the altitude at which the International Space Station orbits.';
const TALL = [
  SPACE, SPACE, SPACE,
  'A red blood cell would be about as wide as you are tall; a macrophage would be as tall as a giraffe (4–5 m).',
  'The bacterium would be the size of a house cat (~0.5 m).',
  'Each virus particle would be the size of a grape (~2.5 cm).',
  'Each antibody would be the size of a sesame seed (~3 mm).',
  'Each amino acid would be about the size of the finest grains of sand (~0.15 mm).',
];
const SOURCE = 'Sizes: Milo and Phillips, Cell Biology by the Numbers (2015); Reth 2013 (lymphocyte); Klein 2020 (virus particle and spikes); Tan 2008 (antibody). A composite scene: each stop is drawn to scale.';

/** a length in metres → "320 µm" (two significant figures, a sensible unit) */
function fmtLen(m) {
  const units = [['cm', 1e-2], ['mm', 1e-3], ['µm', 1e-6], ['nm', 1e-9]];
  let i = m >= 0.995e-2 ? 0 : m >= 0.995e-3 ? 1 : m >= 0.995e-6 ? 2 : 3;
  let v = Number((m / units[i][1]).toPrecision(2));
  if (v >= 1000 && i > 0) { i -= 1; v = Number((m / units[i][1]).toPrecision(2)); }
  return `${v} ${units[i][0]}`;
}

// ------------------------------------------------------------------ name cards (hover, tap, keyboard)
const NAMES = {
  finger: ['Fingertip', 'Its pad carries the ridges of a fingerprint. The dashed frame on it is the next view.'],
  hand: ['Hand', 'About 19 cm from wrist to fingertip; this view is 10 cm wide.'],
  ridges: ['Fingerprint ridges', 'Raised lines of skin about 0.5 mm apart that help the finger grip.'],
  pores: ['Sweat pores', 'The openings of sweat glands, in a row along each ridge.'],
  duct: ['Sweat duct', 'Carries sweat up from a gland in the dermis and opens at a pore on the ridge.'],
  corneum: ['Dead outer layer', 'Flattened dead skin cells packed with keratin, shed and renewed from below.'],
  living: ['Living layers', 'Skin cells about 15 µm across. They divide at the bottom and move up as they mature.'],
  loop: ['Capillary loop', 'The smallest kind of blood vessel. One loop rises into each fold of the dermis.'],
  dermis: ['Dermis', 'The connective tissue under the skin’s cells, with its blood vessels and nerves.'],
  cap: ['Capillary', 'A blood vessel so narrow that red blood cells pass through it one at a time.'],
  rbc: ['Red blood cell', 'A disc 7–8 µm wide with no nucleus. It carries oxygen.'],
  tcell: ['T cell', 'A memory T cell living in the skin: about 7 µm across, most of it nucleus.'],
  mac: ['Macrophage', 'A resident macrophage, about 18 µm across. It eats debris and microbes.'],
  skin: ['Skin cell', 'One of the cells of the epidermis, 10–20 µm across.'],
  bm: ['Basement membrane', 'A thin sheet of protein under the skin’s cells, between them and the dermis.'],
  nucleus: ['Nucleus', 'Holds the cell’s DNA. In a resting T cell it fills most of the cell.'],
  villi: ['Microvilli', 'Short finger-like projections of the T cell’s membrane, about 0.1 µm thick.'],
  bact: ['Bacterium', 'A complete living cell about 2 µm long. Its DNA lies in the cell’s interior, not in a nucleus.'],
  specks: ['Virus particles', 'About 0.1 µm each: at this size, specks.'],
  virion: ['Virus particle', 'About 90–100 nm across: RNA packed with protein, in a membrane envelope studded with spikes.'],
  env: ['Envelope', 'The virus’s membrane, a double layer of fat taken from the cell it last left.'],
  ab: ['Antibody', 'A Y-shaped protein about 15 nm across. Each of its two arm tips is a binding site.'],
  coat: ['Surface proteins', 'Receptors and other proteins that stand out from the T cell’s membrane, each a few nanometers wide.'],
  edge: ['T cell', 'Its edge at this zoom: the whole cell is about 7 µm across, some 70 particles wide.'],
  spike: ['Spike', 'A protein about 25 nm tall: a head 16 nm long on a stalk that crosses the envelope.'],
  hinge: ['Hinge', 'Where the antibody’s two arms and its stem meet. It lets the arms swing.'],
  inside: ['RNA and protein', 'The virus’s genes (RNA), packed with protein inside the envelope.'],
  aa: ['Amino acid', 'One building block of a protein, about 0.6 nm across.'],
  armtip: ['Antibody arm tip', 'Two folded domains, one from each of the antibody’s chains (heavy and light).'],
  head: ['Spike head', 'The top of one spike. Its shape is what this antibody recognizes.'],
};

// ================================================================== geometry per layout
// Every scene is designed in units of one ruler division, u = W / 10, so every stop is to scale at
// every width. The chain is solved here: what a frame holds is the next scene shrunk ten times.
function geom(name, W, Hv) {
  const C = name === 'compact', T = name === 'tablet';
  const u = W / 10, fh = Hv / 10;
  const pk = (d, t, c) => (C ? c : T ? t : d);
  const U = (p) => [p[0] * u, p[1] * u];
  const G = { name, C, T, u, W, Hv, fh, pk };
  // the readout; mu: how far its last line steps down under a value with a µ, whose tail hangs below the line
  G.read = pk({ m: 24, cy: 34, vy: 72, py: 92, mu: 7 }, { m: 18, cy: 30, vy: 68, py: 88, mu: 7 }, { m: 14, cy: 26, vy: 62, py: 81, mu: 4 });

  // ---- stop 1: the hand (HAND), placed so that its index fingertip lies under the frame
  const H1 = pk({ hand: 'wide', dy: -0.5, frame: [8, 1.95] }, { hand: 'wide', dy: 0.3, frame: [8, 2.7] }, { hand: 'tall', dy: 0, frame: [4, 2.75] });
  G.s1 = handGeom(H1, u);
  G.f = [];
  G.f[0] = U(H1.frame);
  // ---- stop 2: the same pad ten times larger; the fingertip's edge crosses the view
  G.f[1] = U(pk([5, 3.75], [5, 4.6], [4, 6.2]));
  // ---- stop 3: the skin cut across. Junction: papillae every 2.5u (two per ridge), tops at xp;
  // the frame stands on the papilla whose top is stop 4's basement-membrane apex
  const s3 = pk({ s0: 0.95, j0: 3.5, plex: 5.0 }, { s0: 1.85, j0: 4.5, plex: 6.4 }, { s0: 3.4, j0: 6.3, plex: 8.7 });
  s3.xp = 6.52; s3.sa = 0.45; s3.corn = 1.35; s3.ja = 0.4;
  s3.yS = (x) => (s3.s0 + s3.sa * (1 - Math.cos((TAU * (x / u - s3.xp + 1.25)) / 5)) / 2) * u;
  s3.yC = (x) => s3.yS(x) + s3.corn * u;
  s3.yJ = (x) => (s3.j0 - s3.ja * Math.cos((TAU * (x / u - s3.xp)) / 2.5)) * u;
  G.s3 = s3;
  const apex4 = pk(0.868, 1.1, 2.9);   // stop 4's basement membrane at its apex (u)
  G.f[2] = [6 * u, s3.yJ(s3.xp * u) - (apex4 * u) / 10];
  // ---- stop 4: the papilla's top. The basement membrane is stop 3's junction ten times larger.
  const f2 = G.f[2];
  G.s4 = {
    bm: (x) => (s3.yJ(f2[0] + x / 10) - f2[1]) * 10,
    loopX: [4.4 * u, 6.0 * u], loopTop: apex4 * u + 0.95 * u, tube: 0.9 * u,
    mac: U(pk([1.5, 4.9], [1.5, 5.6], [2.0, 9.9])),
  };
  G.f[3] = U(pk([7, 2.6], [7, 3.0], [7, 5.0]));
  // ---- stop 5: the T cell (7 divisions), the bacterium (2), virus specks in the frame
  G.s5 = pk(
    { cell: [6.5, 5.2], frame: [6, 1.207], dimY: 0.85, bact: [1.45, 3.9, -58], tails: [[-0.62, -0.5, 1.5, 1.7], [-0.05, 0.12, 1.25, 1.4], [0.5, 0.5, 1.35, 1.6]] },
    { cell: [6.5, 5.45], frame: [6, 1.327], dimY: 1.0, bact: [1.5, 4.6, -58], tails: [[-0.62, -0.5, 1.5, 1.7], [-0.05, 0.12, 1.25, 1.4], [0.5, 0.5, 1.35, 1.6]] },
    { cell: [3.5, 7.4], frame: [3, 2.86], dimY: 11.25, bact: [8.6, 4.65, -62], tails: [[0.1, 0.5, 0.8, 1.1], [0.62, 0.7, 0.7, 1.1]] });
  G.f[4] = U(G.s5.frame);
  G.s4.tcell = [G.f[3][0] + G.s5.cell[0] * u / 10, G.f[3][1] + G.s5.cell[1] * u / 10];
  G.s4.bact = [G.f[3][0] + G.s5.bact[0] * u / 10, G.f[3][1] + G.s5.bact[1] * u / 10, G.s5.bact[2]];
  // ---- stop 7 first (stop 6's frame is fixed by it): the top of one particle and its spikes.
  // A spike's rotation is its angle round the particle + 90 + dt.
  const D7 = U(pk([5.36, 9.375], [5.36, 10.75], [5.36, 15.0]));
  G.s7 = {
    c: D7, R: 4.51 * u,
    spikes: C ? [{ a: -90, dt: 3, emph: 'subject', ab: 'subject' }, { a: -121, dt: 12, emph: 'context', ab: null }]
      : [{ a: -90, dt: 3, emph: 'subject', ab: 'subject' }, { a: -60, dt: -16, emph: 'context', ab: 'context' }, { a: -120, dt: 10, emph: 'context', ab: null }],
  };
  // the bound arm leans 11° on desktop; on narrower plates 40°, so at stop 8 it comes in from the
  // upper right and leaves the readout's corner clear
  G.abTilt = pk(8, 37, 37);
  const sp0 = spikeGeom(D7[0], D7[1], G.s7.R, -90, 3, u / 10);
  G.s7.seat = sp0.seat;
  // ---- stop 6: four particles above the T cell's edge; the deep one is stop 7's particle
  const V6 = pk([[5.536, 2.6, 'subject'], [2.34, 3.65, 'context'], [8.4, 1.37, 'context'], [9.05, 3.9, 'context']],
    [[5.536, 3.3, 'subject'], [2.3, 4.6, 'context'], [8.4, 1.8, 'context'], [8.9, 5.0, 'context']],
    [[5.536, 6.0, 'subject'], [2.0, 8.3, 'context'], [8.3, 3.7, 'context'], [8.6, 8.6, 'context']]);
  const fixed = G.s7.spikes.map((q) => ({ a: q.a, dt: q.dt }));
  G.s6 = { virions: V6.map(([x, y, e], i) => ({ x: x * u, y: y * u, emph: e, turn: [0, 74, 201, 143][i], spikes: i ? spikeSet(11 + i * 7, [], 9 + i) : spikeSet(5, fixed) })), r: 0.451 * u };
  G.f[5] = [V6[0][0] * u - D7[0] / 10, V6[0][1] * u - D7[1] / 10];
  const f4 = G.f[4];
  G.s6.cell = [(G.s5.cell[0] * u - f4[0]) * 10, (G.s5.cell[1] * u - f4[1]) * 10];
  G.s6.cellR = 35 * u;
  // ---- stop 8: the contact, centred where stop 7's frame put it
  const my = pk(3.54, 5.4, 9.0) * u;
  G.f[6] = [5 * u, G.s7.seat[1] - my / 10];
  G.s8 = { mx: (G.s7.seat[0] - 5 * u) * 10, my, tilt: 3 + G.abTilt };
  // the bold division at each stop: its frame's column; at the last stop, one division
  G.bar = G.f.map((f) => [f[0], f[0] + u]);
  G.bar[7] = [5 * u, 6 * u];
  return G;
}

// ================================================================== what the figure draws for itself, in the kit's hand
// Skin: the kit has no whole body part, so its tone is made from the kit's warm washes. A body cell keeps its sand,
// turned a little toward rose, as skin is.
const SKIN = F.rich(CELL.nk.cyt, { c: 1.02, dL: -0.05, hue: -5 }), ROSE = -14;
const SAND = { cyt: F.turned(CELL.healthy.cyt, ROSE), nuc: F.turned(CELL.healthy.nuc, ROSE) };
const SKIN_TEXT = F.textOn(mix(SKIN.core, PEN, 0.2), INK.plate, 5.8), CELL_TEXT = F.textOn(SAND.nuc.core, INK.plate, 5.8);
/** the dermis, the ground of stops 3 and 4 */
const DERMIS = mix(COLLAGEN.paper, BLOOD.paper, 0.26);
const curve = (pts, closed = false, t = 0.5) => I.toD(I.spline(pts, closed, t), 1);
/** the same through the middles of the points, in half the path data: for lines drawn by the hundred */
const smoothD = (L) => { const f = I.fx, n = L.length; let d = `M${f(L[0][0])} ${f(L[0][1])}`; for (let i = 1; i < n - 1; i++) d += `Q${f(L[i][0])} ${f(L[i][1])} ${f((L[i][0] + L[i + 1][0]) / 2)} ${f((L[i][1] + L[i + 1][1]) / 2)}`; return `${d}L${f(L[n - 1][0])} ${f(L[n - 1][1])}`; };
/** an ellipse turned by deg, as two arcs */
const ovalD = (x, y, rx, ry, deg) => { const f = I.fx, c = Math.cos(deg * D2R) * rx, s = Math.sin(deg * D2R) * rx, e = `a${f(rx)} ${f(ry)} ${Math.round(deg)} 1 0 `; return `M${f(x - c)} ${f(y - s)}${e}${f(2 * c)} ${f(2 * s)}${e}${f(-2 * c)} ${f(-2 * s)}`; };
/** one path drawn several times, each in its own stroke or fill (attrs): the data once, then references to it */
function layers(p, d, list, attrs = {}) {
  const id = F.uid(p, 'ly'), defs = el('defs', {}, p);
  el('path', { id, d, ...attrs }, defs);
  return list.map((a) => el('use', { href: `#${id}`, ...a }, p));
}
const away = (d) => `translate(${fx(-I.LIGHT[0] * d)},${fx(-I.LIGHT[1] * d)})`;

// ------------------------------------------------------------------ the hand
// The hand at stop 1: a left hand held out palm up, at life size. It was modeled in the round (an adult's bones and
// flesh, 19 cm from wrist to fingertip, the index 1.7 cm wide at its pad), lit from the upper left, and its lines and
// tones traced: once as it lies on wide plates, once as it stands on the phone's. Path data in thousandths of a centimeter
// (out: its outline; over: where one part passes in front of another; nail, free: the thumb's nail and its free end)
// and in hundredths (s1, s2: its two shades; lit: where the light falls full; pads: where a print shows; lines, fine,
// hair: its creases, as points). map: from a place on a pad (cm across it, cm down from the tip) to the page, a quadratic.
const HAND = {
  wide: {
    out: 'M7284 8650c-1911 0-3821 0-5732 0-470 0-941 0-1411 0-76 0-435 18-472-28-33-39-19-163-19-213 0-196 0-393 0-589 0-750 0-1500 0-2250 0-578 0-1155 0-1732 0-106-20-575 26-636 34-46 279-149 343-174 182-72 372-118 559-174 149-44 296-94 442-146 216-78 421-190 610-319 238-161 472-349 744-453 188-71 388-114 590-124 99-5 199 3 299-5 160-13 321-28 479-56 99-18 196-44 296-61 401-71 969-135 1318 120 90 65 159 150 188 259 15 59 17 119 17 179 0 246-103 450-258 635-311 371-643 514-1103 629-145 37-291 72-438 98-119 21-238 38-358 53-91 12-184 19-271 50-192 70-366 243-530 363-62 46-130 85-196 125-140 85-283 159-430 232-157 78-310 132-434 262-43 46-185 212-163 277 18 53 362-41 417-59 164-51 326-114 488-173 269-98 539-195 805-302 110-44 220-87 327-137 221-102 430-221 658-306 294-110 601-179 896-283 277-97 551-205 820-323 111-48 220-103 332-150 290-120 590-209 877-337 112-50 218-108 333-149 140-50 285-80 432-104 282-47 609-76 839 127 298 263 442 722 226 1081-104 172-281 301-446 411-163 109-332 201-516 269-110 41-223 73-331 116-215 84-421 189-633 277-192 81-392 141-584 220-329 135-650 283-968 443-238 122-469 254-719 353-198 78-402 140-599 222-149 62-293 137-441 202-75 32-315 135-303 234 12 99 229 53 291 40 191-41 378-97 566-149 113-31 227-57 339-89 193-55 385-109 575-176 237-83 469-178 710-254 267-84 543-135 807-228 174-61 348-125 517-198 67-29 134-77 204-95 33-9 67 4 98-6 44-14 149-128 201-163 211-142 463-205 705-102 512 217 677 1011 431 1469-60 112-149 214-259 278-38 22-79 37-116 62-35 24-63 56-98 81-80 60-178 105-272 138-84 30-170 55-253 86-145 54-285 119-427 181-39 17-236 97-252 125-8 14 7 21 17 28 29 18 65 28 96 43 69 34 137 75 194 127 168 154 293 372 330 599 7 44 35 196 3 228-35 36-348 21-413 21z',
    over: 'M7355 5534c-10 10-26 13-36 23-38 39-65 105-88 156-108 232-122 433-72 678',
    s1: 'M1034 62c0-15 1-32 0-47 0-1 0-5-2-5-1 0-11 15-13 17-12 19-24 38-37 56-27 41-54 81-80 121-14 21-29 40-41 61-12 20-3 45-19 63-28 31-83 56-121 73-14 6-28 15-44 16-22 2-39-19-59-14-10 3-20 10-29 15-30 18-68 46-103 51-27 4-49-21-76-14-14 4-27 16-39 24-26 15-52 27-79 39-11 5-22 11-34 14-8 2-17 2-26 1-23-5-40-22-50-43-2-4-6-11-3-15 5-6 61-28 73-33 26-13 51-31 79-42 44-17 92-25 136-40 101-34 178-121 215-218 18-44 35-87 50-132 2-6 15-40 11-43-5-3-51-1-59-1-11 0-47-3-55 2-7 4-29 54-34 65-21 40-41 81-61 121-7 13-11 29-19 41-6 9-14 16-23 23-22 17-46 20-72 26-31 8-64 15-95 27-21 9-41 20-62 30-16 7-32 12-47 19-14 6-28 14-41 20-15 7-31 9-45 15-9 4-27 16-35 22-17 13-38 51-47 71-5 10-8 20-13 29-8 14-19 28-28 41-8 12-16 25-25 36-5 5-13 10-15 17-3 11-1 25-1 36 0 30 0 59 0 89 0 41 0 81 0 122 0 8-3 38 2 43 4 6 35 3 43 3 41 0 83 0 125 0 58 0 117 0 176 0 26 0 56 3 81 0 30-5 73-19 103-28 25-7 49-18 75-27 6-2 13-2 19-5 6-3 9-10 13-15 12-14 29-27 48-31 5-1 15-3 18 2 7 7 8 64 6 75-1 7-8 24 0 28 7 4 64 1 77 1 65 0 131 0 196 0 12 0 77 3 83-1 5-4 3-41 3-49 0-49 0-98 0-146 0-202 0-404 0-606zM890 497c-8 8-34 30-37 40-2 6-1 14-1 20 1 24 0 50-23 64-35 22-95 4-107 11-15 8-3 40-27 50-27 12-58 13-87 22-12 4-19 16-32 20-10 3-21-1-32 2-16 3-31 14-47 20-17 6-34 8-50 14-9 4-17 9-26 12-21 7-37 11-57 21-14 7-34 24-49 25-6 1-12-1-18-4-11-6-68-51-71-61-8-23 33-65 54-72 15-6 32-3 47-9 6-3 8-8 14-12 7-6 17-8 25-11 39-14 80-25 119-40 31-12 61-28 92-40 49-18 98-33 146-54 9-5 17-10 26-15 31-15 65-23 99-24 17 0 37-2 54 1 2 0 4 0 4 2 1 2-13 15-16 18z',
    s2: 'M986 254c-24 12-48 24-72 36-10 5-22 9-30 16-9 7-10 20-15 30-5 8-11 16-18 23-34 32-77 50-118 70-11 5-21 12-33 17-17 7-34 5-52 6-10 1-19 4-29 7-23 7-45 13-67 22-20 9-39 23-61 27-18 4-34-9-52-7-18 1-37 17-53 25-29 14-57 30-86 44-9 5-18 11-28 13-19 5-38-4-57 1-20 5-39 50-61 19-5-6-8-14-12-22-12-26-15-44-3-72 2-5 4-12 8-17 17-18 57-29 80-39 17-8 35-16 51-25 19-11 38-23 58-30 81-28 158-36 228-92 42-35 77-78 101-127 7-14 17-30 20-45 0-1 0-2 0-2-2-2-47 22-54 25-22 11-64 28-83 42-25 20-46 48-77 60-12 5-25 7-37 11-21 7-41 14-62 21-17 5-34 9-50 15-22 9-41 22-61 33-18 9-37 17-55 26-12 6-24 12-36 16-10 4-20 6-29 11-9 6-17 15-25 23-16 16-25 41-35 61-19 36-36 71-59 104-14 20-26 44-44 61-4 3-9 6-11 11-4 11-1 110-1 130 0 12-2 72 1 78 4 7 44 4 52 4 55 0 109 0 163 0 7 0 57 1 59-2 1-1-12-12-14-13-15-14-32-31-53-35-13-2-59 10-64 0-6-10 29-33 36-40 13-12 21-28 33-40 14-15 32-24 48-36 14-10 28-22 44-30 18-9 38-1 58-6 22-6 44-16 66-24 29-10 58-18 87-28 31-12 61-28 93-40 37-14 76-26 114-41 37-16 72-39 112-47 51-10 105-8 157-3 11 1 65 7 72 3 7-5 4-72 4-84 0-42 0-83 0-125 0-6 1-37-3-39-4-2-40 17-45 20zM807 864c56 0 112 0 168 0 9 0 52 3 57-2 5-5 2-59 2-69 0-69 0-138 0-207 0-11 1-77-3-79-3-1-19 6-23 8-22 9-44 18-66 26-14 6-58 21-66 32-11 16-4 42-27 62-18 16-56 24-79 27-9 1-20-1-29 4-14 7-5 29-22 37-19 10-54 15-76 23-9 3-18 6-26 12-7 6-13 14-23 18-13 4-28 1-42 4-16 4-31 11-46 17-18 6-36 10-54 17-19 8-82 21-83 47 0 8 6 20 14 22 12 3 48-9 61-13 42-11 83-25 124-40 7-3 16-3 22-7 6-3 9-9 13-14 13-16 32-30 53-32 7-1 15-1 23 1 6 1 12 4 18 5 4 0 9-1 14 1 0 0 0 0 1 0 0 1 0 2-1 3-4 7-11 8-13 17-2 8-6 75-4 77 5 6 22 3 29 3 28 0 56 0 84 0z',
    lit: 'M684 188c-2-5-4-18-9-21-1 0-2 1-3 2-4 5-14 25-14 32 1 6 5 13 7 18 7 18 25 53 26 71 0 2 0 5-1 8-6 13-24 24-15 42 2 5 7 6 12 6 7 0 13-4 20-6 16-6 58-21 50-46-6-16-29-5-37-17-5-6-7-16-9-23-9-22-18-44-27-66z',
    nail: 'M4521 1853c-115-62-238-105-364-141-35-10-100-8-123-17-1-1-3-2-3-3-1-2 2-4 4-5 28-19 76-21 109-27 127-24 259-43 389-49 78-4 156-7 235-5 49 2 98 9 148 8 60-1 118-20 178-24 154-12 294 75 402 176 35 33 182 156 175 203-9 66-261 45-308 42-82-5-163-2-244 3-73 5-146 15-218 3-137-21-260-99-380-164z',
    free: 'M5528 1796c42 39 122 103 141 156 19 53-87 62-118 45-43-23-87-91-122-128-64-66-132-126-210-174-24-16-170-75-174-83-1-1-1-3-1-4 9-26 117-17 138-14 140 25 245 108 346 202z',
    lines: '412 407 440 439 458 474 470 503 481 540 482 580|624 329 644 360 660 392 671 419 681 453 688 487|260 473 298 500 321 533 333 561 339 600 333 643|561 609 552 657 557 696 570 734 602 776|726 551 706 594 706 631 714 659 736 691 777 717|369 668 388 700 402 735 412 765 420 804 425 847|99 430 127 499 123 539|342 317 335 358 317 369',
    fine: '414 421 438 450 455 482 465 508 473 542 473 579|262 487 290 514 309 544 319 570 325 605 323 642|555 623 560 664 572 704 584 739 605 779|360 683 375 713 387 745 395 772 403 808 409 846|95 443 122 487 128 509 125 532|330 335 323 363 308 372',
    hair: '452 448 460 464 468 481 473 495 479 512 485 530|433 461 442 478 450 496 456 511 460 529 463 549|659 367 666 382 673 398 678 410 684 426 689 442|623 386 631 402 638 419 643 432 649 449 653 466|317 506 327 522 335 538 340 552 345 570 348 588|279 527 289 544 297 562 302 576 306 595 309 614|549 663 547 683 550 701 555 716 563 733 577 749|563 663 570 681 575 700 580 715 585 735 590 755|706 605 706 623 709 640 714 653 721 669 733 683|697 613 699 632 704 649 709 663 717 679 728 696|404 707 410 724 416 741 421 756 426 774 430 792|359 726 365 744 371 762 376 777 381 796 386 816|128 516 125 531 122 541|111 481 119 494 123 505 125 514 126 524 125 533|336 363 330 366 324 368|310 369 306 373 301 377',
    pads: { index: 'M677 406c-6-14-38-83-33-94 4-8 47-21 57-26 63-29 152-55 188 26 36 81-58 131-121 152-11 3-46 22-55 19-10-3-31-64-36-77z', middle: 'M827 706c-40 24-89-9-108-46-17-32-18-76 6-105 5-6 13-11 19-16 11-11 25-23 41-26 30-7 46 25 55 48 14 36 35 99 6 132-5 6-12 10-19 13z' },
    map: { index: [[8.8936, 0.3748, -0.9269, -0.0002, 0.0, -0.0001], [3.1372, 0.9264, 0.4043, -0.0251, 0.0, -0.0104]], middle: [[8.1064, 0.2946, -0.9471, 0.5979, 0.0, 0.2407], [5.9453, 0.9522, 0.3567, -0.17, -0.0, -0.0684]] },
  },
  tall: {
    out: 'M10016 12846c-1756 0-3512 0-5268 0-488 0-976 0-1464 0-104 0-523 18-591-16-67-34-167-273-207-347-154-288-223-626-244-951-11-159-11-318-24-477-26-317-79-622-184-923-111-313-265-609-305-944-55-457 131-896 135-1351 5-473 42-1278 481-1572 112-75 242-90 373-67 346 61 571 329 740 617 201 344 228 741 228 1130 0 106 4 213-3 319-5 88-12 177-20 265-11 113-36 228-28 342 11 176 108 342 178 500 48 109 94 219 132 333 54 160 96 324 135 489 39 165 56 331 149 476 27 43 198 266 256 223 38-28 24-367 21-428-10-187-42-374-66-560-31-253-61-506-98-759-21-141-45-283-77-423-51-231-116-459-144-695-34-287-37-576-65-863-27-268-63-535-112-799-33-180-75-358-104-539-47-297-68-595-128-890-30-153-64-303-76-459-10-120 0-238 11-357 27-301 78-614 352-791 92-59 196-102 303-125 83-18 166-19 250-18 500 7 677 381 833 792 107 283 120 575 165 871 35 237 93 470 132 707 34 208 52 420 84 630 53 338 127 672 211 1003 69 271 147 538 184 816 24 180 40 360 67 540 26 170 64 338 102 505 20 88 49 299 136 343 144 73 130-314 130-377 0-114-13-226-17-340-4-106 3-213-1-320-2-61-13-120-16-180-8-170-11-337-30-506-29-260-77-520-94-781-4-58-1-116-5-175-4-60-13-120-15-180-2-107 5-213-2-320-15-218-42-437-79-653-18-107-54-216-64-324-4-40 12-80 2-119-14-57-56-112-80-165-76-166-110-366-64-545 118-459 684-590 1092-536 248 32 554 182 685 404 49 83 66 171 97 260 22 64 62 119 84 184 54 158 58 329 78 493 23 184 57 366 96 547 9 37 26 160 56 181 28 20 68-51 81-68 78-98 171-175 282-236 255-141 583-160 856-62 243 87 439 268 518 517 37 116 56 233 99 347 48 124 156 243 183 370 23 105 8 225 8 332 0 245-2 491-5 736-2 100 5 200 5 300 0 369 0 738 0 1107 0 899 0 1798 0 2696 0 209 0 417 0 625 0 48 14 189-19 223-37 36-253 18-311 18z',
    over: 'M7266 5570c-189 0-378 2-553-79-97-45-185-109-268-175-21-16-46-46-69-58-18-9-38-3-56-10',
    s1: 'M1017 454c-12 24-25 49-37 73-7 14-15 28-20 43-10 29-4 64-29 87-25 23-57 32-90 25-6-1-14-1-18-6-8-10-7-31-4-43 2-10 10-19 13-29 5-15 5-32 10-47 15-39 41-71 65-105 14-18 26-37 41-55 13-17 80-95 84-106 5-14 2-72 2-89 0-60 0-119 0-179 0-9 3-53-5-56-9-4-88-1-104-1-8 0-28-2-34 2-6 5-33 91-37 104-32 95-63 191-95 286-3 10-8 20-10 31-2 10-3 20-7 30-12 31-43 53-76 55-16 0-29-5-44-8-10-1-27 8-35 4-10-6-3-66-1-78 5-34 16-67 26-100 13-44 26-89 39-133 7-23 13-46 20-69 3-10 7-20 9-30 0 0 1-5 0-4-4 0-25 35-28 40-26 39-52 78-79 118-20 30-40 60-60 90-6 9-16 19-19 30-7 19 2 58 2 80-1 37-25 72-12 110 8 23 37 27 44 52 3 12 3 24 4 36 1 17 2 34 2 51 0 19-1 38 2 57 5 23 25 36 33 58 6 15 5 32 6 47 2 31 4 60 16 89 3 8 6 18 14 25 10 9 37 11 43-5 3-8 0-20-1-28-6-52-8-105-18-156-1-8-10-40-5-45 4-5 13-4 19-4 19 0 39 10 58 15 20 4 40 6 60 11 13 3 22 10 25 23 8 28 3 59 3 87 0 12 2 24 3 36 0 10-1 19-2 29 0 17 3 46 25 49 10 2 20-3 29-8 6-4 14-8 19-15 14-20 6-73 5-98 0-14-9-53 16-47 15 3 49 17 59 28 16 17 24 85 25 109 0 16-7 41-1 56 6 16 54 16 63 10 6-4 4-31 4-38 0-17 3-58-1-72-1-6-6-7-10-11-4-6-5-17-6-24-2-34 16-39 17-63 1-28 0-56 0-84 0-55 0-111 0-167 0-26 0-52 0-77 0-3 0-24-1-25-1-1-3 2-3 3-5 8-9 17-13 26zM316 612c-4 7-12 15-14 23-3 13 8 36 10 50 2 12 3 24 3 36 1 20 2 39 1 58-1 27-5 56-1 83 4 26 17 49 26 73 8 19 13 40 19 61 4 12 6 24 10 36 10 27 30 49 57 60 5 2 14 7 21 5 1-1 2-2 2-4-1-5-13-33-16-43-7-31-10-63-18-94-2-6-15-52-14-55 5-10 31 1 30-22 0-7-19-97-20-99-5-7-17-1-22-9-2-4-1-10-1-14-1-23-5-46-11-68-8-26-18-51-31-75-2-4-10-21-15-21-5 0-13 15-16 19zM520 1170c23 25 46 50 68 77 4 5 23 33 24 34 5 4 15 3 22 3 7 0 46 1 48-3 4-5-24-36-29-43-23-36-52-69-90-89-9-5-66-24-70-14-3 5 22 30 27 35zM162 1259c-16 5-32 10-47 16-6 1-11 3-16 5-1 0-8 3-8 3 1 1 33 1 37 1 38 0 75 0 113 0 6 0 38 1 40-4 3-6-12-22-16-26-6-7-12-17-20-19-11-4-69 19-83 24z',
    s2: 'M1014 562c-8 8-19 17-26 27-6 10-8 21-13 32-6 13-14 26-23 37-22 30-50 46-87 49-7 1-16 3-22 0-20-8-28-51-26-69 2-13 11-22 14-34 5-15 5-32 11-47 14-39 41-71 65-105 15-21 29-42 46-63 13-16 78-90 80-104 3-18 1-37 1-55 0-38 0-76 0-114 0-16 2-33-1-49 0-1 0-3-1-4-2 0-17 21-19 24-19 25-38 50-57 76-37 49-74 98-111 147-24 33-48 66-73 97-6 6-9 15-13 23-8 18-20 35-37 47-16 11-33 17-52 21-9 2-19 4-29 7-12 3-29 17-42 13-9-2-14-32-15-41-5-34-2-71 5-105 1-5 10-39 9-41-2-2-15 5-17 6-14 7-43 19-53 27-9 8-5 26-4 36 2 30-5 60 0 91 5 27 20 46 27 71 4 15 4 31 6 46 2 28 4 57 10 85 6 31 24 59 29 88 6 36-2 109 23 136 5 5 10 8 17 7 3-1 8-2 10-6 4-8-4-48-5-59-3-26-4-53-8-80-3-29-11-58-15-87-3-21-4-42-7-63-2-16-12-67-9-79 0-3 1-4 3-5 8-4 22-4 30-1 13 5 48 40 55 52 8 12 13 28 13 42 1 17-20 35-9 52 25 38 101 5 114 52 11 39 9 80 13 120 1 14 0 39 12 49 14 12 27-9 28-22 0-34-3-68-6-102-1-8-3-30 11-30 9 1 26 16 36 20 20 9 40 11 61 14 9 2 19 4 23 13 6 17 4 48 6 67 2 18 6 36 10 54 3 14 8 37 26 37 9-1 6-27 6-34 0-13 2-28-1-41-1-6-5-10-8-15-7-14-10-31-8-47 2-18 14-27 16-42 3-17 1-36 1-53 0-38 0-76 0-114 0-8 1-68-2-70-1-2-15 13-18 16zM381 973c6 20 8 51 20 67 6 8 24 12 29 2 4-8-12-74-15-87-6-22-15-43-19-65-2-13-2-27-3-40-2-31-4-62-5-93 0-11-10-85-20-86-3 0-7 3-10 4-4 2-10 5-12 9-6 11-4 52-4 66 0 15 0 31-2 46-2 22-7 45-2 67 4 22 19 39 28 59 7 17 10 34 15 51z',
    lit: 'M112 -34c-35 0-70 0-105 0-8 0-33-2-38 2-6 4-3 19-3 25 0 17-3 64 1 79 2 10 59 44 71 52 68 45 137 91 205 137 29 19 58 38 87 58 14 9 30 18 43 28 12 10 21 67 45 50 15-10 27-40 19-57-4-9-15-12-19-21-10-19-19-54-26-75-19-56-37-113-56-170-5-14-32-101-38-105-7-6-39-3-50-3-45 0-90 0-136 0zM611 388c8 8 30 35 39 38 12 4 36-3 36-19 0-10-12-16-16-25-10-25-18-52-26-78-5-17-8-35-15-51 0-1-1-3-2-4-1 0-2 2-2 2-6 11-8 25-11 37-4 15-25 68-21 80 2 7 12 14 18 20zM307 1192c12 10 22 20 32 32 6 8 40 55 44 58 8 4 30 2 40 2 7 0 43 2 46-4 6-16-40-82-52-94-11-11-22-22-32-35-11-12-20-26-32-37-8-8-33-21-37-28-4-6 2-24-2-37-6-16-10-33-17-49-7-15-17-28-22-45-5-19-11-39-13-59-3-34 3-66 5-99 2-30 0-60-2-90 0-15-3-76-27-74-12 1-12 22-13 31-2 34 0 68-6 102-6 34-24 70-16 105 7 33 40 65 44 97 1 12-1 24 0 36 2 28 6 56 9 85 2 9 1 19 2 28 5 31 25 56 49 75zM481 886c9 23-2 25-1 46 0 8 2 17 3 25 1 31 1 64 8 94 5 20 10 52 38 45 11-2 15-15 20-25 3-7 9-15 11-23 8-30-21-57-31-84-4-12 0-26-5-38-4-10-22-13-23-25-1-7 5-16 7-23 5-17 11-60 3-76-8-17-44-27-49-3-4 21 12 66 19 87zM950 1284c10 0 78 1 82-2 4-4 2-29 2-36 0-33 0-66 0-100 0-6 2-35-2-39-6-4-18 17-19 21-5 21 8 73-27 72-14-1-34-30-38-43-2-9 1-18-1-27-1-7-6-11-10-16-15-18-30-23-53-15-4 2-7 4-9 7-4 10-6 53-2 63 4 8 15 11 15 22-1 15-24 27-29 44-5 15-1 23 6 36 2 4 3 9 8 11 10 5 63 2 77 2z',
    nail: 'M1995 7336c-32 51-70 103-92 158-6 15-25 96-30 96-3 1-5-4-5-6-12-34-6-79-5-114 5-132 18-263 42-393 14-80 29-159 49-237 12-49 29-98 40-147 12-58 9-117 18-175 23-151 133-264 254-348 40-28 200-144 243-128 30 11 24 67 24 92-3 92-40 174-63 262-36 137-35 306-95 432-68 142-190 248-288 369-35 43-63 92-92 139z',
    free: 'M2454 6197c-112 62-227 132-314 226-30 32-58 65-81 102-5 8-33 67-43 57-28-28 20-158 36-188 71-134 206-226 333-301 31-19 65-42 101-51 61-14 49 82 27 112-14 20-38 32-59 43z',
    lines: '421 802 458 782 497 773 527 768 566 765 605 773|392 579 427 566 462 557 491 553 526 550 561 552|451 965 486 934 523 919 554 914 592 917 633 933|651 703 696 722 735 726 775 722 823 700|632 529 669 558 705 567 734 564 770 551 805 517|666 903 700 892 738 886 769 883 810 884 853 889|854 750 890 782 927 795 957 793 995 777 1033 741|867 930 907 929 943 927 980 925 1028 923|373 1112 446 1101 480 1111|317 851 352 863 363 882|1250 1145 1137 1069 1006 1107 892 1103 766 1054 694 992|453 1100 550 1151 676 1201 827 1227 1014 1270 1150 1323|453 1100 549 1154 650 1240 719 1310 767 1416 751 1531',
    fine: '435 803 469 787 503 778 531 774 566 774 602 782|465 966 498 945 532 934 559 930 594 932 630 942|663 712 704 716 746 713 783 710 827 698|678 915 711 908 745 903 773 901 810 901 848 904|866 762 898 775 931 777 958 775 992 765 1029 748|879 947 916 946 955 944 990 942 1033 939|385 1119 433 1103 461 1103 482 1112|333 866 354 876 364 892',
    hair: '470 773 488 768 506 765 521 762 539 761 557 759|478 795 497 789 516 785 532 783 551 783 570 784|437 553 454 549 471 546 484 544 501 542 517 540|448 592 466 588 483 585 497 583 515 581 532 580|496 918 514 911 532 907 546 905 564 904 583 905|508 959 527 953 546 949 561 948 580 948 600 949|701 727 720 733 739 734 754 733 772 729 791 719|705 713 724 711 743 709 759 708 779 707 800 707|680 560 697 564 715 565 728 564 746 560 762 552|686 571 704 573 722 573 737 571 755 567 773 560|711 878 729 875 748 874 762 873 781 872 801 871|719 926 738 924 758 922 773 921 793 920 814 920|903 798 921 811 938 814 953 813 970 807 988 790|904 770 921 771 940 771 955 769 975 767 995 763|910 917 927 916 945 915 959 915 977 914 995 912|918 965 936 964 954 963 969 962 988 961 1007 960|463 1104 477 1110 488 1116|425 1113 440 1108 452 1106 460 1106 470 1107 479 1111',
    pads: { index: 'M458 548c-14 2-67 15-77 7-7-5-11-52-14-63-13-65-16-170 74-177 84-6 108 84 115 151 1 11 12 52 7 60-5 10-90 20-105 22z', middle: 'M716 417c28 0 58 2 78 23 7 7 9 16 12 24 17 56-49 103-99 100-20-1-40-7-56-19-24-18-57-76-36-104 19-23 74-24 101-24z' },
    map: { index: [[4.3735, 0.987, 0.1855, -0.0245, 0.0, -0.0102], [3.1633, -0.1568, 0.9941, -0.0055, 0.0, -0.0023]], middle: [[6.9326, 0.9941, 0.1345, -0.0311, 0.0, -0.0125], [4.562, -0.0729, 1.0031, -0.6209, -0.0, -0.2499]] },
  },
};
// A fingerprint: the furrows between its ridges, one every half millimeter, as lines of points on the pad. Grown from an
// orientation field with one core and one delta, a loop, the commonest pattern: its ridges arch over the tip, and fork
// and end as real ones do. Each point is two base-36 pairs in steps of 0.02 mm: across (from −10 mm), then down from the
// tip (from −1 mm). Stop 1 draws it on the pads that face us; stop 2 is the index's, ten times larger.
const PRINT = '01me09m715lo2ykc3bjz47ix 9frc8yqk8lpo8fox8gon8iok rol8rjlar9l9q8l2owkmnok4njk4ngk1 rrb3rjato28hmj7mld74j26lh96dg56af66adx6dcy6ic76nav70957n7r8d609h56a34aav2wc91cdx05f101f9 roa4rg9wok7ymt6zm26hln6a 59lu4umo4ani3po72yoy2epd1spq10q107q804qd 47tf44th42th36ta18t406t5 igjziqk8l0lvm2mimtmwngn4q3nvrbo4rjo4roo2 06vu15vu2evx4cw763wm7jx588xb 06uj22uj36um4hus60v46cv56fv3 95018s028d057e0i5o19422122370v44074k014r roorrjotrbotpyojnvnvnqnq 01x830x933xa38xb 3ds645s84zsi5ysy7qu283u4 hmfyhufyj7gll3hqmmiinvjbofjmp9jzq8kar4kirmkj ro2rrg2mqk2cng13m90jlp0bl005jm01 ro3irl3grg3fqn34o525nd1xmr1si312fv0tem0wco14b81f9u1u862k5v3g4w3x424d31531i6c077a027g017j 015l095e2o3n422t59287o169m0gao05bp01 rolzrgm1q5lrp1lfmrkmm7khm0kglxkj 01gz05gu0cgr0tgd1ufg4wc55yb86zaf7t9w8q9da18rbs86co7ydg7tfj7mgz7pix80kq8hm492ni9trlcjrrcr rorhr9rgqfr6ndprl3oijcnci3mbh1l8g6k4fjj0eshwehhie7he 04o00enw0vno1kn829mn2xlx4bjr4uis5fhw7uek7xef7ye881e5 gxxbgix7fywyctv6bzumattm8sre8gqx83q87xpo7tp17roc7rmy7wmc83m2 mr6anx6uow7drl95rn97ro9c 01i102hy07ht1dgv2cfy4ndd5gcj6dbq77b48va2a69hbs8wdd8jf48bga8bhc8fid8mke95lx9rmyabo0ayqdclr9d5rmdb ro6srj6nre6mqs6cqd6aqa6d rog3rjg5reg4q1frptfqpqfo chxbc4x7bpwz9uvp rmj0r7izqnivo5i2nthznghy 2wky2sl31kma0ymq06n6 gpbphebqi3buiqc0jcc8kqcxludnmje0n6eao5elouexpdf9pkfgpofl 016i076b0c69105s2y4a3v3q4u36682j9a1bao0vbu0kcj0fe20aew04gf04hj0bj70ila0wm915mb17me15 k9xbjfx3i1wfg5vdeuuhe2tvcpslbxrobaqsappqa5of9tnb9nm49nlf9pkta2ivaehyb2gnbeg5bxfgchezd8eje5e6f9dvg8dqh7dti3e0j2eaocg3qugqrjgurogs rohhrjhjqxhgougxkefhiqewhoemgnegg0effcekf6er p4uymetuk4stjcseibrsh4qzg5q7fepgeooke0niddm9cyl5cskectjmcrivcri8cwhh ro7orn7jrl7hql6uqb6lqa6f nqdxnndxnidsl3cdjabhj2b8 01g505fy0vfc1feu3gco4rbd5oal6n9v8i8q9u83bk7id675ep6zgu70j07aky7rlz86ns95rlbprrbx q501qi02qu05rg0cro0g 01ju07jm0yj41pij2thj3ggu5te26nd97ocf8sbo9ub4bsaddb9zef9sfe9pgd9qht9xkgaol8azmebknncdpvdyqpefrlerroeu 01970c8y0y8h1z7v3176406p5j5v6a5i7w50b346ch3wdi3qeh3ngi3ois3wk443ld4fo75fp65tq86d rmq5qnq1qbq0q8q3 rot0rlsxrbsxqusspyshmyr4kbprjap3igohhonugnmtfrlufal8erkee9jce3iqe5ije7ig 01a905a11c8w1m8o1p8n 01cc05c41iao3g8s4w7r6373746k796f ro18rl15rg15qs0wp407ok02o701 rmv5qsv3ptusopu5k4s1iir4hcqagnppfyp1fgoheynseln6dulndak9d6k1 01ba05b21k9m2c8q2r8d3x7j5v6g6u61at4xce4kdx4dgn4chr4fjc4nkl4xmc5lnq60op6fpg6vrl8brn8dro8i 72016p02630a510r1d2p0136 06ro10ri1ura2hr22yqs3sq24ipb4row4zo7 ropgrjpirgpgq5papbp2ocopnnocmtnslfmzkgmdivl5iekohhjmg3igelgnekgi 010y070t1d0a1w022401 rotmrgtoqitfpvt7m9rkkoqrjkq4igpdhjongsnxf4m7eslseakydmjkdjj7dgiidgh7djgudpggdxg4e2g0 ro59rj54op3ymc36kl2th92dft29ep29dq2cc42l9m3790388x36 01li09lb0el913kt27jz47i74kht6veu7le67te37ye2 01ea05e21dcw2mbk3xa94p9m5y8q7y7h8s719m6pb368cc5ydd5reh5ogz5ois5vky6clh6dlk6a gajciblkj7mck6n2lpo0ngozorpmpxq2q5q3 rofgrgfgquf9q5exomdznld5mrcll8bpkgbdjub5j8b1j2b5 roe5q3d9nqblmoaylfabk99vi199ga90f490d899bn9o9wac8vau7jbo6kcg5mdb30ga27h418hz07iq01ix 3n013f022y091a140e1j071l011s rmwtrbwtplwfngvqjhtziithhcssfqrmezqyeiqidhp6czoccbn4c2mubzmt 06qz09qx0lqw1iqn2hq72ypv3ipf4mo74wo5 ros6rjs8rgs6qxs2qarvmtq9kop4j2o2htn0gxm4gdlifnkjekioecig 60pe5yph5zq066qs6er96srv6xs06zs1 b5xbasx79fwf6iv3 l0dqjud6ivcsgzcag5byfobveubvdic4cocdbucsb3daa4e39deu8sfj83gf6yi65yjp51la3umy35ns2hoe1pox13p80cpi06pj 366i396h3g6b5j53684s7c4f8v40c739dd32ep2yg82yh731ju3dl03lm73xou4urg5wro60 06or10og1no32cnk32mt3lm44eky68hy8eew92e5aictasckavce ro4fre48or35nx2umy2lkq25hr1qgd1lek1ld61qbz1xao299r2k962u8x36 3iqz3tqw4bqh4oq14ppt 01ko07kh0ckf0vk31sje3khs46h462er6se08lcm9mbza9bpchawdgaoemahfvagh9ahhtaliaarikayilb0 fexbezx7emx1cww1bsvbayuo9utm8ks881rj7mqs7cq074oz72oa73my78m97xjf8cik8iie8nid rmvzqkvuoavamturk4tjigsoh2rrflqmeppodqoccqmjcalac3k4c2ixc8hrcgh7dhfmdlfb nxxbn6x5mhwvjrvni1usgsu2fqtdeusodxrvd9r4ckq8c4pjbporbannaskwaoko 06v515v636vb4fvi5jvq6xw49cx79uxb 06tu1ztu4ru35bu95vui6cut6fv0 01db02d82tab4c8z568e6x7c836k8l6b9f61av5mcr57dv52fo4zhh52jh5ckb5jky5rlc5ylk65lk68 06sd0lsd10sa38rm3nrk4hrl5irz5vs1 06wj2own5bx66axb 018g028d0786246t3d5n4k4v5b4g65437c3n8x36 ezmrf5n1fxo0gzp3i8q3jfqvl0rqpvtzqxubrmue roqsrjqurgqsr7qqqpqlqgqhq9qbq8q5 rondrjnfr9nfptn4nsmhmmlzluljjmk1hrixgni1g9hmg6hhg5hc rmjrr7jqqnjmp4j5ntiinhiandi1 590151024c0c1k1s072e012j roi8rgiaq0hyn3h4l3gekogd m2xblax4k4wmi1vlguuxftuaewtmdqsmd4s1cbr2bpq5b6p6atoaahn3aalnackyajko romorjmqrbmqq5mio5lvmhl5lykrlxkl iixbi1x7hhwyftw0dyuudtutdquq qxxbp9x4n3wdj0uihmtrgft0fbs6ehrgdzqxdbq3cnp4c4o2btn9bsmzbumw 1ssn22sl2wsl3isq45sw5yts74ui8xvh9evo9pvp dxxbdix7cywxbnw3aqvfa4uv8xtp7osb7ert70r26mpy6eow6dn66an3 mh01mr02n807qa1hrg1wrl1xro1z 60s17ht582tr83ty86u1 gfcyhhd4i8dbkee2liedopfjp6fnplfo ilb3ifb7gzb3ezb6e0bad6bgchbobbc5aycc kjgdibfggff3fheyfcewf6er dnuqdaupctufccu2bitcalsba0rh8uop8loh f6erewesefexdvf4dnf9 8qig8pix8dke86lz gdcyg7d3f4d8e7decyducee5bxeiaofo bihrbihjbsgxcbg3cofod3fddafadif9 86m28am78cmc8iof 81e292d59ucmaicbasc9avcc bfhtb8hvb4hzauilapjaalkl nbhyn5hyl8h2kpgpkmglklgf nbk1myk1mhjwlfjhh2gwgdgjflg9f9g8f6ga bxmrbwmjbklabdk6bdjabihw 9rvn9pvk9nvc9cv186u4 6an36klu73k474jm 6an365n75zne5tns5epe5cpt5cqa5fqs5yry 74jh7bj07pib8ngu9afy9pfhajepbndsc9ddctd4dicue7cof1ckfockg7cpgdcw e2g0eaftehfpf1flftfngpfxkvidmtjen7jnncjtndjz e2g0e8gae5hc 4zo25kmm5yla67ko6ojs6wjl72jk f6gdf9gkg3h9 g8h9gdhagnhekljulrkilukj dquodmudc0svbas1aureaeqn9upg9doa96ni90mh8xlp91kt98jm9gil9mi1akg6alfwaoft 8qib8qi591hj9qgfa9fvagfralfq'
  .split(' ').map((l) => l.match(/..../g).map((q) => [parseInt(q.slice(0, 2), 36) * 0.02 - 10, parseInt(q.slice(2), 36) * 0.02 - 1]));
/**
 * The hand on the page. H: which drawing, and how far its page is moved down (cm); u: px per cm.
 * → d(name): one of its paths as chains, in px; lines(name): its creases as lists of points; on(k)(a, s): a place on a pad;
 *   print(k): the print's furrows on a pad, as lines of points
 */
function handGeom({ hand, dy }, u) {
  const D = HAND[hand], to = (k) => ([x, y]) => [(x / k) * u, (y / k + dy) * u], K = { s1: 100, s2: 100, lit: 100 };
  const chains = (d, k) => I.parse(d).map((c) => I.mapChain(c, to(k)));
  const on = (k) => { const [X, Y] = D.map[k]; return (a, s) => { const q = [1, a, s, a * a, a * s, s * s], f = (c) => c.reduce((m, v, i) => m + v * q[i], 0); return [f(X) * u, (f(Y) + dy) * u]; }; };
  return {
    d: (name) => chains(D[name], K[name] || 1000), pad: (k) => chains(D.pads[k], 100), on,
    lines: (name) => D[name].split('|').map((l) => l.split(' ').map(Number).reduce((o, v, i, l) => (i % 2 ? [...o, to(100)([l[i - 1], v])] : o), [])),
    print: (k) => { const at = on(k), out = []; for (const L of PRINT) { let run = []; for (const [a, s] of [...L, [99, 0]]) { if (s < 20.6 && Math.abs(a) < 9.7) run.push(at(a / 10, s / 10)); else { if (run.length > 1) out.push(run); run = []; } } } return out; },
  };
}
const chainsD = (chs, p = 1) => chs.map((c) => I.toD(c, p)).join('');

// ------------------------------------------------------------------ the skin's cells
/**
 * Stop 3's living layers, cell by cell: a row of tall cells standing on the junction, then rounder ones, then flat ones
 * under the dead layer, packed edge to edge: each the Voronoi cell of its point, a basal one cut off along the junction.
 * Stop 4 shows the same cells ten times larger.
 * → [{ poly, c, row: 0 (basal) | 1 | 2 (flat), up: the way a basal cell stands (deg) }]
 */
function skinCells(G) {
  if (G.cells) return G.cells;
  const S = G.s3, u = G.u, q = F.rng(5), pts = [], x0 = -0.4 * u, x1 = G.W + 0.4 * u;
  const slope = (x) => (S.yJ(x + 1) - S.yJ(x - 1)) / 2;
  // the basal row: 10 µm apart along the junction, their middles 7 µm above it
  for (let x = x0; x < x1;) { const m = slope(x), l = Math.hypot(1, m), h = (0.072 + (q() - 0.5) * 0.012) * u; pts.push({ x: x + (m / l) * h, y: S.yJ(x) - h / l, row: 0, n: [m / l, -1 / l], h }); x += ((0.098 + (q() - 0.5) * 0.026) * u) / l; }
  // the flat cells under the dead layer, two rows
  for (const [k, w] of [[0.045, 0.27], [0.125, 0.22]]) for (let x = x0 + q() * w * u; x < x1; x += w * u * (0.85 + q() * 0.3)) if (S.yJ(x) - S.yC(x) > (k + 0.24) * u) pts.push({ x, y: S.yC(x) + (k + (q() - 0.5) * 0.02) * u, row: 2 });
  // the rest between them, about 15 µm across
  const cw = 0.152 * u, rh = 0.132 * u;
  for (let j = 0, y = S.s0 * u + S.corn * u; y < (S.j0 + S.ja) * u; y += rh, j++) for (let x = x0 + (j % 2 ? cw / 2 : 0); x < x1; x += cw) {
    const px = x + (q() - 0.5) * cw * 0.5, py = y + (q() - 0.5) * rh * 0.5, l = Math.hypot(1, slope(px));
    if ((S.yJ(px) - py) / l > 0.185 * u && py - S.yC(px) > 0.2 * u) pts.push({ x: px, y: py, row: 1 });
  }
  // each cell: a box round its point cut by the perpendicular bisector with every point near it
  const B = 0.4 * u, key = (i, j) => i * 4096 + j, bin = (v) => Math.floor((v + u) / B);
  const cut = (poly, mx, my, nx, ny) => {
    const side = (A) => (A[0] - mx) * nx + (A[1] - my) * ny, out = [];
    for (let k = 0; k < poly.length; k++) {
      const A = poly[k], C = poly[(k + 1) % poly.length], sa = side(A), sb = side(C);
      if (sa <= 0) out.push(A);
      if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) { const t = sa / (sa - sb); out.push([A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t]); }
    }
    return out;
  };
  const cells = () => {
    const grid = new Map();
    for (const p of pts) { const k = key(bin(p.x), bin(p.y)); if (grid.has(k)) grid.get(k).push(p); else grid.set(k, [p]); }
    return pts.map((p) => {
      const w = (p.row === 2 ? 0.2 : 0.19) * u, h = (p.row === 2 ? 0.08 : 0.19) * u, gi = bin(p.x), gj = bin(p.y);
      let poly = [[p.x - w, p.y - h], [p.x + w, p.y - h], [p.x + w, p.y + h], [p.x - w, p.y + h]];
      // a basal cell's foot lies along the junction
      if (p.n) poly = cut(poly, p.x - p.n[0] * p.h, p.y - p.n[1] * p.h, -p.n[0], -p.n[1]);
      for (let i = gi - 1; i <= gi + 1; i++) for (let j = gj - 1; j <= gj + 1; j++) for (const o of grid.get(key(i, j)) || []) if (o !== p) poly = cut(poly, (p.x + o.x) / 2, (p.y + o.y) / 2, o.x - p.x, o.y - p.y);
      return poly;
    });
  };
  // the round cells settle toward the middle of the room each has, as cells pressed together do
  cells().forEach((poly, i) => { const p = pts[i]; if (p.row !== 1 || poly.length < 3) return; const n = poly.length; let cx = 0, cy = 0; for (const [x, y] of poly) { cx += x / n; cy += y / n; } p.x = lerp(p.x, cx, 0.7); p.y = lerp(p.y, cy, 0.7); });
  return (G.cells = cells().map((poly, i) => ({ poly, c: [pts[i].x, pts[i].y], row: pts[i].row, up: pts[i].n ? Math.atan2(pts[i].n[1], pts[i].n[0]) / D2R : null })).filter((c) => c.poly.length > 2));
}
/** a polygon drawn in by d px and rounded, as a cell's membrane is: its outline as points about its middle, and that middle */
function rounded(poly, d) {
  const n = poly.length; let cx = 0, cy = 0;
  for (const [x, y] of poly) { cx += x / n; cy += y / n; }
  const P = poly.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1, k = Math.max(0.3, 1 - d / l); return [cx + (x - cx) * k, cy + (y - cy) * k]; });
  const f = (v) => Math.round(v * 10), t = (v) => `${v / 10}`, mid = (a, b) => [f((a[0] + b[0]) / 2), f((a[1] + b[1]) / 2)];
  let [x, y] = mid(P[0], P[1 % n]), out = `M${t(x)} ${t(y)}`;
  for (let i = 0; i < n; i++) { const b = P[(i + 1) % n], m = mid(b, P[(i + 2) % n]); out += `q${t(f(b[0]) - x)} ${t(f(b[1]) - y)} ${t(m[0] - x)} ${t(m[1] - y)}`; [x, y] = m; }
  return { d: `${out}Z`, c: [cx, cy], P };
}
/**
 * A polygon of the same sheet close up (stop 4): its walls bowed a little, the two cells that share a wall bending it
 * alike, drawn in by d px for the seam between them, its corners rounded by rad. → path data about its middle, and that middle
 */
function packed(poly, d, rad, u) {
  let P = poly.filter((a, i) => { const b = poly[(i + 1) % poly.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > rad * 0.45; });
  if (P.length < 3) P = poly;
  const n = P.length; let cx = 0, cy = 0;
  for (const [x, y] of P) { cx += x / n; cy += y / n; }
  const wall = P.map((a, i) => {
    const b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, sg = dx > 0 || (dx === 0 && dy > 0) ? 1 : -1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const bow = sg * l * 0.13 * Math.sin((m[0] / u) * 7.3 + (m[1] / u) * 4.1), nx = -dy / l, ny = dx / l, into = (cx - m[0]) * nx + (cy - m[1]) * ny > 0 ? d : -d;
    const c = [m[0] + nx * (bow + into), m[1] + ny * (bow + into)], A = [a[0] + nx * into, a[1] + ny * into], E = [b[0] + nx * into, b[1] + ny * into];
    const at = (t) => [0, 1].map((k) => (1 - t) * (1 - t) * A[k] + 2 * t * (1 - t) * c[k] + t * t * E[k]), t0 = Math.min(0.42, rad / l), s = at(t0), e = at(1 - t0), h = at(0.5);
    return { s, e, c: [2 * h[0] - (s[0] + e[0]) / 2, 2 * h[1] - (s[1] + e[1]) / 2] };
  });
  const f = ([x, y]) => `${fx(x - cx)} ${fx(y - cy)}`, corner = ([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x + ((cx - x) / l) * d * 1.3, y + ((cy - y) / l) * d * 1.3]; };
  return { d: `M${f(wall[0].s)}${wall.map((w, i) => `Q${f(w.c)} ${f(w.e)}Q${f(corner(P[(i + 1) % n]))} ${f(wall[(i + 1) % n].s)}`).join('')}Z`, c: [cx, cy], P };
}

// ------------------------------------------------------------------ blood vessels
/** a narrow vessel full of blood (stop 3): a cased tube along path data, its shade down the side away from the light */
function bloodTube(p, d, w, { deep = false } = {}) {
  const c = deep ? { base: mix(BLOOD.base, BLOOD.deep, 0.62), deep: mix(BLOOD.deep, BLOOD.core, 0.4), paper: BLOOD.base } : BLOOD, k = Math.min(1, w / 9);
  const line = (stroke, sw, at = 0) => el('path', { d, fill: 'none', stroke, 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', class: 'sc-scale', transform: at ? away(at) : null }, p);
  line(PEN, w + 2.2 * k, 0.5 * k);
  line(c.deep, w);
  line(c.base, w * 0.74, -w * 0.11);
  if (w >= 5) line(mix(c.base, c.paper, 0.55), w * 0.16, -w * 0.24);
}
/**
 * The capillary of stop 4: one flat cell thick, its cells lapped at oblique seams, each thickened into the lumen
 * where its nucleus lies. c: its course (spline()); w: between the middles of its walls; nuclei: [t, side].
 */
function capillaryTube(p, { c, w, nuclei }) {
  const E = CELL.endothelium, tw = Math.max(3, w * 0.045), n = c.pts.length - 1, grp = g(p);
  const hump = (t, sg) => nuclei.reduce((h, [tn, sn]) => (sn === sg ? h + Math.exp(-Math.pow(((t - tn) * c.len) / (w * 0.27), 2)) : h), 0);
  const side = (sg, off, k = 0) => c.pts.map(([x, y, deg], i) => polar(x, y, sg * (w / 2 + off - (k ? k * hump(i / n, sg) : 0)), deg - 90));
  const out = [side(1, tw / 2), side(-1, tw / 2)], inn = [side(1, -tw / 2, w * 0.125), side(-1, -tw / 2, w * 0.125)];
  const tube = polyD([...out[0], ...out[1].slice().reverse()], true), lumen = polyD([...inn[0], ...inn[1].slice().reverse()], true);
  el('path', { d: tube, fill: PEN, stroke: PEN, 'stroke-width': 2, transform: away(0.9), class: 'fk-pen' }, grp);
  el('path', { d: tube, fill: E.cyt.base }, grp);
  el('path', { d: lumen, fill: mix(F.GROUND.blood, BLOOD.base, 0.1), class: 'fk-ground' }, grp);
  // the round of the tube: the plasma a step deeper along the wall away from the light
  const id = F.uid(p, 'lum');
  el('path', { d: lumen }, el('clipPath', { id }, grp));
  el('path', { d: lumen, fill: 'none', stroke: mix(F.GROUND.blood, BLOOD.base, 0.28), 'stroke-width': w * 0.2, class: 'sc-scale fk-ground', transform: away(-w * 0.035) }, g(grp, { 'clip-path': `url(#${id})` }));
  el('path', { d: inn.map((q) => polyD(q)).join(''), fill: 'none', stroke: E.cyt.core, 'stroke-width': 1, 'stroke-linejoin': 'round' }, grp);
  el('path', { d: out.map((q) => polyD(q)).join(''), fill: 'none', stroke: PEN, 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, grp);
  let seams = '', nd = '', ns = '';
  for (const [t, sg] of nuclei) {
    for (const e of [-1, 1]) { const s = t + (e * w * 0.62) / c.len; if (s > 0.01 && s < 0.99) { const a = c.at(s - (0.035 * w) / c.len), b = c.at(s + (0.035 * w) / c.len); seams += polyD([polar(a[0], a[1], sg * (w / 2 - tw * 0.3), a[2] - 90), polar(b[0], b[1], sg * (w / 2 + tw * 0.3), b[2] - 90)]); } }
    const lens = (k, dy) => Array.from({ length: 14 }, (_, i) => { const th = (i / 14) * TAU, [x, y, deg] = c.at(t + (Math.cos(th) * w * 0.27 * k) / c.len); return polar(x, y, sg * (w / 2 - tw * 0.1 - w * 0.045 - dy + Math.sin(th) * w * 0.05 * k), deg - 90); });
    nd += curve(lens(1, 0), true); ns += curve(lens(0.72, w * 0.006), true);
  }
  el('path', { d: seams, fill: 'none', stroke: PEN, 'stroke-width': 0.9, 'stroke-linecap': 'round' }, grp);
  el('path', { d: nd, fill: E.nuc.deep, stroke: mix(E.nuc.core, PEN, 0.3), 'stroke-width': 0.9 }, grp);
  el('path', { d: ns, fill: E.nuc.base }, grp);
  return grp;
}

// ------------------------------------------------------------------ the T cell
/** a resting T cell's nucleus, 5.5–6 µm of its 7: its radius about its middle, dented toward the clear cytoplasm at the upper left */
const NUC = { r: 0.8, at: [0.055, 0.05], dent: -142 };
const nucleusR = (r) => (t) => { const d = Math.atan2(Math.sin(t - NUC.dent * D2R), Math.cos(t - NUC.dent * D2R)); return r * NUC.r * (1 - 0.13 * Math.exp(-(d * d) / 0.3) + 0.012 * Math.sin(3 * t + 1) + 0.01 * Math.sin(5 * t)); };
/** the T cell as stop 4 shows it, 7 µm across among its neighbours: the kit's cell with the same nucleus */
const smallT = (p, { x, y, r }) => F.shapedCell(p, { x, y, r, entity: 'cd8', level: 'M', seed: 3, shape: (t) => r * (1 + 0.012 * Math.sin(17 * t) + 0.014 * Math.sin(11 * t + 1)), nucleus: { at: NUC.at, r: NUC.r, dent: { ang: NUC.dent, depth: 0.13 }, style: 'lymph', nucleoli: 1 } });
/**
 * One microvillus on a circle: a bent finger of membrane as outline points, from its root on one side round its tip
 * to its root on the other. th: where it stands (rad); L, w: length and width; tilt, bend: how it leans and curves;
 * flare: how far its root spreads, in shares of its width.
 */
function villus(cx, cy, r, { th, L, w, tilt, bend, flare = 1.45 }) {
  const N = 5, step = L / N, cl = [[cx + r * Math.cos(th), cy + r * Math.sin(th)]], l = [], rt = [];
  let a = th + tilt * 0.4;
  for (let i = 0; i < N; i++) { a += (tilt * 0.6 + bend) / N; const p = cl[i]; cl.push([p[0] + Math.cos(a) * step, p[1] + Math.sin(a) * step]); }
  cl.forEach((p, i) => { const j = Math.min(i, N - 1), dx = cl[j + 1][0] - cl[j][0], dy = cl[j + 1][1] - cl[j][1], m = Math.hypot(dx, dy) || 1, h = (w / 2) * (i === 0 ? flare : 1 - (0.12 * i) / N); l.push([p[0] + (dy / m) * h, p[1] - (dx / m) * h]); rt.push([p[0] - (dy / m) * h, p[1] + (dx / m) * h]); });
  const T = cl[N], cap = [-0.62, 0, 0.62].map((q) => [T[0] + Math.cos(a + q) * w * 0.5, T[1] + Math.sin(a + q) * w * 0.5]);
  return [...l, ...cap, ...rt.reverse()];
}
/** the resting T cell of stop 5, r px in radius: its membrane with its microvilli, organelles in the thin rim, the great nucleus */
function largeT(p, { x, y, r, villi, seen }) {
  const { cyt, nuc } = CELL.killer, grp = g(p, { class: 'sc-tcell' }), q = F.rng(23), z = Math.max(0.36, r / 403), lw = Math.max(0.55, z);   // z, lw: its details at this size
  // one outline: along the circle, out round each finger and back
  const pts = [], arc = (a, b) => { const n = Math.max(1, Math.round((b - a) / 0.05)); for (let i = 1; i < n; i++) { const t = a + ((b - a) * i) / n; pts.push([x + r * Math.cos(t), y + r * Math.sin(t)]); } };
  villi.forEach((v, i) => { const nx = villi[(i + 1) % villi.length], root = (q) => (q.w * 0.5 * (q.flare || 1.45) + 1) / r; pts.push(...villus(x, y, r, v)); arc(v.th + root(v), nx.th + (i === villi.length - 1 ? TAU : 0) - root(nx)); });
  let d = '';
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; d += `${i ? 'Q' : 'M'}${i ? `${fx(a[0])} ${fx(a[1])} ` : ''}${fx((a[0] + b[0]) / 2)} ${fx((a[1] + b[1]) / 2)}`; });
  d += 'Z';
  el('path', { d, fill: PEN, stroke: PEN, 'stroke-width': 1.6 * lw, 'stroke-linejoin': 'round', transform: away(1.4 * lw), class: 'fk-pen' }, grp);
  el('path', { d, fill: F.washOf(cyt, grp) }, grp);
  const body = I.polar(x, y, () => r, 24);
  el('path', { d: I.halfTone([body], I.LIGHT, r * 0.13), fill: cyt.deep, 'fill-rule': 'evenodd', opacity: 0.6 }, grp);
  el('path', { d: curve(Array.from({ length: 15 }, (_, i) => polar(x, y, r * 0.978, -168 + i * 5)).concat(Array.from({ length: 15 }, (_, i) => polar(x, y, r * (0.978 - 0.03 * Math.sin((i / 14) * Math.PI)), -98 - i * 5))), true), fill: mix(cyt.base, cyt.paper, 0.34) }, grp);
  // the rim of cytoplasm: ribosomes, strands of ER, mitochondria, the Golgi stack and the centrosome in the nucleus's dent
  const nc = [x + r * NUC.at[0], y + r * NUC.at[1]], nr = nucleusR(r), npt = (deg, k = 1, add = 0) => { const t = deg * D2R, R = nr(t) * k + add; return [nc[0] + Math.cos(t) * R, nc[1] + Math.sin(t) * R]; };
  const inkC = mix(cyt.core, PEN, 0.35), rim = (deg, f) => { const a = npt(deg), b = polar(x, y, r, Math.atan2(a[1] - y, a[0] - x) / D2R); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; };
  const cap = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const og = g(grp, { class: 'sc-mol' }); let ribo = '', er = '', erDots = '';
  for (let i = 0; i < 620 * Math.min(1, z * 1.2); i++) { const [px, py] = rim(q() * 360, 0.12 + 0.76 * q()); if (seen(px, py)) ribo += `M${I.fx(px)} ${I.fx(py)}h0`; }
  el('path', { ...cap, d: ribo, stroke: mix(cyt.core, cyt.deep, 0.35), 'stroke-width': Math.max(1.1, 2.3 * z), opacity: 0.6 }, og);
  for (const [a, b, f, k] of [[-120, -82, 0.24, 0], [-114, -88, 0.46, 1], [-60, -32, 0.24, 2], [-54, -39, 0.46, 3], [-10, 24, 0.27, 4], [40, 74, 0.3, 5], [96, 128, 0.3, 6], [158, 184, 0.26, 7]]) {
    const st = Array.from({ length: 9 }, (_, i) => rim(lerp(a, b, i / 8), f + 0.03 * Math.sin(i * 1.4 + k)));
    if (!st.some(([px, py]) => seen(px, py))) continue;
    er += curve(st);
    for (let i = 0; i < 8; i++) for (const h of [0.25, 0.75]) { const px = lerp(st[i][0], st[i + 1][0], h), py = lerp(st[i][1], st[i + 1][1], h), l = Math.hypot(px - nc[0], py - nc[1]); for (const e of [-6.3, 6.3]) erDots += circleD(px + ((px - nc[0]) / l) * e * z, py + ((py - nc[1]) / l) * e * z, 1.8 * z); }
  }
  el('path', { ...cap, d: er, stroke: inkC, 'stroke-width': 8.6 * z }, og);
  el('path', { ...cap, d: er, stroke: mix(cyt.base, cyt.paper, 0.35), 'stroke-width': 8.6 * z - 2.2 * lw }, og);
  el('path', { d: erDots, fill: inkC }, og);
  for (const [deg, f, len, w, turn] of [[-166, 0.5, 0.2, 0.036, 4], [-70, 0.64, 0.17, 0.033, -5], [-22, 0.6, 0.2, 0.034, 6], [30, 0.56, 0.18, 0.031, 0], [84, 0.56, 0.2, 0.033, 5], [142, 0.55, 0.17, 0.03, -4]]) {
    const [mx, my] = rim(deg, f);
    if (seen(mx, my, 60)) mitochondrion(og, mx, my, r * len, r * w, deg + 90 + turn, cyt, lw);
  }
  const [gx, gy] = rim(NUC.dent, 0.34), ga = NUC.dent * D2R; let gol = '';
  for (let i = 0; i < 4; i++) { const R = r * (0.05 + i * 0.023), o = Array.from({ length: 7 }, (_, k) => { const t = ga + Math.PI + (k / 6 - 0.5) * (2.3 - i * 0.2) + 0.05 * i; return [gx + Math.cos(ga) * r * 0.05 + Math.cos(t) * R, gy + Math.sin(ga) * r * 0.05 + Math.sin(t) * R]; }); gol += curve(o); }
  el('path', { ...cap, d: gol, stroke: inkC, 'stroke-width': 6.4 * z }, og);
  el('path', { ...cap, d: gol, stroke: mix(cyt.base, cyt.paper, 0.55), 'stroke-width': 6.4 * z - 2 * lw }, og);
  // the centrosome: two short barrels at right angles, microtubules fanning out from them
  const [zx, zy] = rim(NUC.dent + 9, 0.72), hub = [zx + r * 0.018, zy + r * 0.01];
  el('path', { ...cap, d: Array.from({ length: 11 }, (_, i) => { const a = i * 32.7 + 11, k = r * (0.085 + 0.045 * ((i * 7) % 5) / 4), m = polar(hub[0], hub[1], k * 0.55, a + 5), e = polar(hub[0], hub[1], k, a - 3), b = polar(hub[0], hub[1], r * 0.036, a); return `M${fx(b[0])} ${fx(b[1])}Q${fx(m[0])} ${fx(m[1])} ${fx(e[0])} ${fx(e[1])}`; }).join(''), stroke: mix(cyt.deep, cyt.core, 0.4), 'stroke-width': Math.max(0.6, 1.4 * z) }, og);
  for (const [dx, dy, a] of [[0, 0, 22], [r * 0.034, r * 0.016, 108]]) { const v = polar(0, 0, r * 0.017, a), b = `M${fx(zx + dx - v[0])} ${fx(zy + dy - v[1])}L${fx(zx + dx + v[0])} ${fx(zy + dy + v[1])}`; el('path', { ...cap, d: b, stroke: mix(cyt.core, PEN, 0.6), 'stroke-width': 9.6 * z }, og); el('path', { ...cap, d: b, stroke: mix(cyt.deep, cyt.core, 0.45), 'stroke-width': 9.6 * z - 2 * lw }, og); }
  el('path', { d, fill: 'none', stroke: PEN, 'stroke-width': 1.5 * lw, 'stroke-linejoin': 'round' }, grp);
  // the nucleus: its envelope a double line broken at the pores, dense chromatin against it and in clumps, a nucleolus
  const nG = g(grp, { class: 'sc-nucleus' }), R0 = r * NUC.r, NL = [-0.3, -0.38, 0.115];
  const at0 = (d0) => el('path', { d: d0, transform: `translate(${fx(nc[0])},${fx(nc[1])})` }, nG), ring = I.polar(0, 0, nr, 30), nd = I.toD(ring, 1);
  const set = (n, o) => { for (const k in o) n.setAttribute(k, o[k]); return n; };
  set(at0(I.toD(I.polar(0, 0, (t) => nr(t) + 6 * lw, 30), 1)), { fill: mix(cyt.base, cyt.paper, 0.6), stroke: mix(nuc.deep, PEN, 0.45), 'stroke-width': 1.4 * lw, 'stroke-dasharray': `${fx(46 * z)} ${fx(7 * lw)}` });
  set(at0(nd), { fill: F.washOf(nuc, grp) });
  set(at0(I.halfTone([ring], I.LIGHT, R0 * 0.2)), { fill: nuc.deep, 'fill-rule': 'evenodd', opacity: 0.6 });
  // open chromatin as a grain, then the dense patches: low cushions against the envelope, and clumps of unlike size
  const out = I.flat(ring, 3);
  set(at0(I.stipple(I.polyBox(out), 12.5 * Math.max(0.5, z), (px, py, k) => (!seen(nc[0] + px, nc[1] + py, 4) || k > 0.72 || I.edgeDist(out, px, py) < 5 ? 0 : 1), { seed: 9 })), { fill: 'none', stroke: mix(nuc.deep, nuc.core, 0.3), 'stroke-width': Math.max(1.1, 2.6 * z), 'stroke-linecap': 'round', opacity: 0.55 });
  // the dense chromatin of a resting cell: lumps run together along the envelope, in islands farther in and round the
  // nucleolus, with clear gaps between them; each layer one path of round dots
  const lump = (u, v) => { const l = Math.hypot(u, v), e = (l * R0) / nr(Math.atan2(v, u)), h = Math.hypot(u - NL[0], v - NL[1]); return e > 0.95 ? -9 : 0.4 * (Math.sin(7.4 * u + 1.3) + Math.sin(6.2 * v + 2.4) + Math.sin(5.5 * u + 7.3 * v + 0.6) + Math.sin(9.2 * u - 6 * v + 3.1)) + 0.17 * Math.sin(17 * u + 12 * v) + 1.02 * sstep(0.72, 0.94, e) + 0.75 * Math.exp(-Math.pow((h - 0.16) / 0.05, 2)); };
  const dots = ['', '', ''];
  for (let j = -29; j <= 29; j++) for (let i = -33; i <= 33; i++) {
    const u = (i + (j % 2 ? 0.5 : 0) + (q() - 0.5) * 0.7) * 0.031, v = (j + (q() - 0.5) * 0.7) * 0.033, k = lump(u, v), x1 = u * R0, y1 = v * R0;
    if (k < 0.62 || !seen(nc[0] + x1, nc[1] + y1, 20)) continue;
    const at = `M${fx(x1)} ${fx(y1)}h0`; dots[0] += at; if (k > 0.98) dots[1] += at; if (k > 1.5) dots[2] += at;
  }
  const dab = { fill: 'none', 'stroke-linecap': 'round' };
  dots.forEach((d0, i) => d0 && set(at0(d0), { ...dab, stroke: mix(nuc.deep, nuc.core, [0.14, 0.34, 0.52][i]), 'stroke-width': [0.062, 0.052, 0.042][i] * R0 }));
  const [ux, uy, uk] = NL, blob = (k, ph) => I.toD(I.polar(ux * R0, uy * R0, (t) => R0 * uk * k * (1 + 0.1 * Math.sin(2 * t + ph) + 0.08 * Math.sin(3 * t)), 12), 1);
  set(at0(blob(1, 1)), { fill: mix(nuc.core, PEN, 0.35) });
  set(at0(I.ring([ring], 2.2 * lw, I.LIGHT, 1, 0.6, 1.5)), { fill: mix(nuc.core, PEN, 0.6), 'fill-rule': 'evenodd' });
  return { grp, nuc: nG };
}
/** a mitochondrion close up: two membranes, the inner folded into cristae */
function mitochondrion(p, x, y, len, w, ang, c, lw = 1) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang)})` }), h = len / 2, ink = mix(c.core, PEN, 0.55);
  const pod = (k) => curve([[-h + k, 0], [-h * 0.8 + k * 0.6, -w + k], [0, -w * 1.08 + k], [h * 0.78 - k * 0.6, -w * 0.94 + k], [h - k, 0], [h * 0.78 - k * 0.6, w * 0.96 - k], [0, w * 1.05 - k], [-h * 0.8 + k * 0.6, w - k]], true);
  el('path', { d: pod(0), fill: mix(c.base, c.paper, 0.35), stroke: ink, 'stroke-width': 1.4 * lw }, grp);
  let cr = ''; const n = Math.max(3, Math.round(len / (15 * lw)));
  for (let i = 1; i < n; i++) { const u = -h + (len * i) / n, s = i % 2 ? 1 : -1, y0 = s * w * 0.8 * Math.sqrt(Math.max(0, 1 - Math.pow(u / h, 6))); cr += `M${fx(u)} ${fx(y0)}Q${fx(u + 3)} ${fx(0)} ${fx(u + 1)} ${fx(-s * w * 0.34)}`; }
  el('path', { d: pod(3.4 * lw), fill: mix(c.deep, c.core, 0.12), stroke: ink, 'stroke-width': 0.8 * lw }, grp);
  el('path', { d: cr, fill: 'none', stroke: ink, 'stroke-width': 4 * lw, 'stroke-linecap': 'round' }, grp);
  el('path', { d: cr, fill: 'none', stroke: mix(c.base, c.paper, 0.5), 'stroke-width': 2.2 * lw, 'stroke-linecap': 'round' }, grp);
}

// ------------------------------------------------------------------ the bacterium
/** the bacterium at stop 5, 2 µm by 1 µm: the kit's rod with what this scale adds, ribosomes and, at its upper pole, its flagella */
function largeRod(p, { x, y, len, w, ang, tails }) {
  const c = CELL.bacteria, grp = g(p, { class: 'sc-rod' }), ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R), L = len / 2, W = w / 2, q = F.rng(8);
  const P2 = (a, b) => [x + a * ca - b * sa, y + a * sa + b * ca];
  let fl = '';
  for (const [b0, turn, reach, waves] of tails) {
    const o = [];
    for (let i = 0; i <= 26; i++) { const f = i / 26, s = f * reach * w, k = Math.min(1, f * 5); o.push(P2(L - W + Math.sqrt(1 - b0 * b0) * W + s * Math.cos(turn * f), b0 * W + s * Math.sin(turn * f) + Math.sin(f * waves * TAU) * w * 0.1 * k)); }
    fl += I.stroke(I.spline(o, false), Math.max(1, w * 0.026), Math.max(0.5, w * 0.01));
  }
  el('path', { d: fl, fill: mix(CELL.bacteria.cyt.core, PEN, 0.12) }, grp);
  const rod = F.bacterium(grp, { x, y, len, w, ang, flagella: 0, seed: 4 });
  if (w >= 30) {
    // ribosomes through the cytoplasm, thin where the DNA lies
    let d = '';
    for (let i = 0; i < (w > 60 ? 260 : 70); i++) { const a = (q() * 2 - 1) * (L - w * 0.12), b = (q() * 2 - 1) * (W - w * 0.12), e = Math.max(0, Math.abs(a) - (L - W)); if (Math.hypot(e, b) > W - w * 0.1 || Math.hypot(a / (L * 0.62), b / (W * 0.5)) < 1) continue; const o = P2(a, b); d += `M${fx(o[0])} ${fx(o[1])}h0`; }
    el('path', { d, fill: 'none', stroke: mix(c.cyt.core, c.cyt.deep, 0.3), 'stroke-width': Math.max(1.3, w * 0.021), 'stroke-linecap': 'round' }, rod.grp);
    // the one circular chromosome, a long thread wound in loops all along its own ring, over the kit's own turn of it
    const o = [], m = w > 60 ? 21 : 9, n = m * 11, a = (L - W * 0.62) * 0.62, b = W * 0.24;
    for (let i = 0; i < n; i++) { const s = (i / n) * TAU, k = W * (0.23 + 0.07 * Math.sin(3 * s + 1) + 0.05 * Math.sin(5 * s)), t = m * s + 0.7 * Math.sin(4 * s); o.push(P2(a * Math.sin(s) + W * 0.1 * Math.sin(3 * s) + k * Math.cos(t), b * Math.cos(s) + W * 0.08 * Math.sin(2 * s) + k * Math.sin(t))); }
    el('path', { d: curve(o, true), fill: 'none', stroke: c.nuc.deep, 'stroke-width': Math.max(0.9, w * 0.013), 'stroke-linejoin': 'round' }, rod.grp);
  }
  return { grp, ends: [P2(L, 0), P2(-L, 0)] };
}

// ------------------------------------------------------------------ the virus
/** a spike in its own frame (nm): its base on the envelope's outer face, up is away from the particle */
function spikeGeom(cx, cy, R, a, dt, s) {
  const [bx, by] = polar(cx, cy, R + 2.26 * s, a);
  const rot = a + 90 + dt, c = Math.cos(rot * D2R), sn = Math.sin(rot * D2R);
  const W = (x, y) => [bx + (x * c - y * sn) * s, by + (x * sn + y * c) * s];
  return { base: [bx, by], rot, W, seat: W(0, -24.5), top: W(0, -25.2) };
}
// The spike close up (stop 7), a trimer: three copies of one protein round an axis, 25 nm tall. Each copy folds into a
// stem half (s: a third of the tapering core) and a crown half (n: its outer domain; r: the domain on top, which the
// antibody holds). In ångströms, up is −y; back to front, by copy: 1 in front, 2 left, 3 right.
const fold = (x, y, w, h, turn, v) => { const c = Math.cos(turn * D2R), s = Math.sin(turn * D2R); return I.mapChain(I.parse(F.igFoldD(0, 0, w, h, v))[0], ([a, b]) => [x + a * c - b * s, y + a * s + b * c]); };
const SPIKE = [
  ['r1', fold(3, -221, 52, 50, 84, 1)],
  ['s2', F.PAINT.lump([[-8, -84], [-19, -96], [-24, -112], [-33, -128], [-35, -150], [-28, -170], [-14, -178], [0, -166], [4, -140], [0, -112], [1, -94]])],
  ['s3', F.PAINT.lump([[7, -85], [15, -99], [27, -112], [30, -132], [37, -150], [31, -170], [16, -180], [2, -168], [-2, -140], [3, -112], [0, -96]])],
  ['n2', fold(-46, -192, 44, 62, -12, 0)], ['n3', fold(47, -190, 46, 60, 16, 2)],
  ['r2', fold(-25, -220, 46, 50, 24, 3)], ['r3', fold(29, -219, 46, 50, -28, 1)],
  ['s1', F.PAINT.lump([[-10, -90], [-16, -108], [-13, -126], [-19, -146], [-9, -160], [8, -161], [18, -148], [13, -128], [17, -110], [10, -90], [0, -83]])],
  ['n1', fold(1, -181, 54, 52, 8, 2)],
].map(([id, ch]) => F.PAINT.hand(`spk-${id}`, 'sub', ch, { at: [0, -160], depth: 9, glint: id[0] !== 's' }));
// one hue, the copies a step apart in lightness, and the core deeper than the crown
const SUB = MOL.sub, SPIKE_TONE = { 1: SUB, 2: F.turned(SUB, 1, 0.045), 3: F.turned(SUB, -3, -0.04) };
const CORE_TONE = Object.fromEntries(Object.entries(SPIKE_TONE).map(([k, t]) => [k, F.T(mix(t.base, t.deep, 0.6), mix(t.deep, t.core, 0.45), t.core, t.paper)]));
const spikeTone = (pt) => { const [, kind, copy] = /spk-(.)(\d)/.exec(pt.id); return (kind === 's' ? CORE_TONE : SPIKE_TONE)[copy]; };
/** a spike at molecular scale (stop 7): its stalk, three helices wound together, which part as they enter the envelope and end side by side at its inner face */
function spike(p, G, sp, s) {
  const grp = g(p, { class: 'sc-spike sc-mol' }), k = s / 10, o = { k, rot: G.rot, id: 'spk', emph: sp.emph, node: p, level: 'M', paint: k >= 0.62 ? 'M' : 'S', tones: spikeTone };
  const turn = (i, y) => Math.sin(((58 - y) / 62) * TAU + (i * TAU) / 3), order = [0, 1, 2].sort((a, b) => turn(a, 4) - turn(b, 4));
  const rope = (i) => { const pts = [], end = 43 - 2.5 * (i % 2), foot = (order.indexOf(i) - 1) * 8.4; for (let j = 0; j <= 16; j++) { const y = lerp(end, -96, j / 16); pts.push([lerp(turn(i, y) * 7.5, foot, sstep(-8, 14, y)), y]); } return { d: I.toD(I.spline(pts, false), 1), set: CORE_TONE[i + 1], w: 8.2 }; };
  F.put(grp, [0, 1, 2].map((i) => F.PAINT.ropes([rope(i)], o)).join('') + F.PAINT.paintParts(SPIKE, o), { transform: `translate(${fx(G.base[0])} ${fx(G.base[1])}) rotate(${fx(G.rot)}) scale(${fx(k)})` });
  return grp;
}
/** the crown's upper surface as stop 8 meets it: how far it lies below the seat (nm) x nm to one side of it */
const crown = (x) => 0.2 * Math.exp(-Math.pow(x / 1.5, 2)) - 0.2 + 0.052 * x * x + 0.052 * x;
/** stop 7's spike ten times smaller, for the particles of stop 6: its parts flat, drawn once in p's defs (its id is returned) and set by spikeUse() */
function spikeSign(p, emph, s) {
  const id = F.uid(p, 'spk'), G = el('g', { id }, el('defs', {}, p)), ink = F.inkAt(emph), lw = Math.max(0.5, Math.min(0.9, 0.8 * s)), all = SPIKE.map((q) => q.M.outline), stalk = 'M-11 40V-92H11V40Z';
  el('path', { d: stalk + all.join(''), fill: ink, stroke: ink, 'stroke-width': 2 * lw, 'stroke-linejoin': 'round' }, G);
  el('path', { d: stalk, fill: F.quiet(CORE_TONE[1], emph).base }, G);
  SPIKE.forEach((q, i) => el('path', { d: all[i], fill: F.quiet(spikeTone(q), emph).base }, G));
  return id;
}
const spikeUse = (p, id, G, s) => el('use', { href: `#${id}`, transform: `translate(${fx(G.base[0])} ${fx(G.base[1])}) rotate(${fx(G.rot)}) scale(${I.fx(s / 10, 4)})` }, p);
/** stop 7's antibody ten times smaller (at: its ends and hinge; s px per nm): its three limbs, each a rounded pair of domains */
function smallAntibody(p, at, s) {
  const grp = g(p, { class: 'sc-yarm' }), R = MOL.heavy, limb = (q, w, k0 = 0.16) => { const dx = q[0] - at.hinge[0], dy = q[1] - at.hinge[1], l = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / D2R; return I.toD(I.ellipse(at.hinge[0] + dx * (0.5 + k0 / 2), at.hinge[1] + dy * (0.5 + k0 / 2), l * (0.5 - k0 / 2), w * s, a), 2); };
  const d = limb(at.tip1, 1.75) + limb(at.tip2, 1.75) + limb(at.fcEnd, 2), arms = [at.tip1, at.tip2, at.fcEnd].map((q) => polyD([at.hinge, [lerp(at.hinge[0], q[0], 0.5), lerp(at.hinge[1], q[1], 0.5)]])).join(''), lw = Math.max(0.7, 0.9 * s);
  el('path', { d: arms, fill: 'none', stroke: PEN, 'stroke-width': 1.6 * s + 2 * lw, 'stroke-linecap': 'round' }, grp);
  el('path', { d, fill: PEN, stroke: PEN, 'stroke-width': 2 * lw, 'stroke-linejoin': 'round' }, grp);
  el('path', { d: arms, fill: 'none', stroke: R.deep, 'stroke-width': 1.6 * s, 'stroke-linecap': 'round' }, grp);
  el('path', { d, fill: R.base }, grp);
  el('path', { d: limb(at.tip1, 0.7, 0.5) + limb(at.tip2, 0.7, 0.5), fill: mix(MOL.light.base, R.base, 0.2) }, grp);
  return at;
}
/** irregular spike angles round a particle (about 11, tilted), keeping any fixed ones */
function spikeSet(seed, fixed = [], n = 11) {
  const q = F.rng(seed), out = [...fixed];
  for (let i = 0; i < n; i++) {
    const a = -180 + (i + 0.25 + q() * 0.5) * (360 / n);
    if (out.some((s) => Math.abs(((a - s.a + 540) % 360) - 180) < 24)) continue;
    out.push({ a, dt: (q() - 0.5) * 30 });
  }
  return out;
}

// ------------------------------------------------------------------ the contact, amino acid by amino acid
/**
 * Stop 8: the arm tip on the spike's crown, a bead for every amino acid. In each protein the beads run in strands that
 * lie side by side and turn back at their ends: one chain, folded. The arm tip is stop 7's two V domains, packed face
 * to face, 3.8 nm long, then a neck before the next pair; heavy: the side of the heavy chain (1 right, −1 left), as
 * stop 7 shows it. The strands of both domains come down until they rest on the crown, and the beads are pushed apart
 * until none overlap, those at the seam held to the bead they rest on: the two surfaces fit. The six of the arm that
 * touch the spike, and the six of the spike under them, are the contact, drawn deep.
 */
function beadField(p, { W, Hv, nm, mx, my, tilt, heavy }) {
  const q = F.rng(7), r0 = 0.285 * nm, tl = tilt * D2R, ct = Math.cos(tl), st = Math.sin(tl), J = 0.05, beads = [], bonds = [];
  const surf = (x) => my + crown((x - mx) / nm) * nm;
  const add = (x, y, kind, prev) => { const b = { x, y, x0: x, y0: y, r: r0 * (0.98 + q() * 0.25), z: q(), kind }; beads.push(b); if (prev) bonds.push([prev, b]); return b; };
  // the arm: (a, v) nm across it and up from its tip
  const arm = (a, v) => { const X = a * ct + v * st, Y = a * st - v * ct; return [mx + X * nm, my + 0.02 * nm + Y * nm]; };
  // a domain: four strands up and down it, bent together; the arm tip's (seat) come down onto the crown, the outermost
  // turning back above it. feet: the beads at their ends, which rest on the spike
  const feet = [], domain = (kind, sg, v0, v1, tips, tail = null, seat = null) => {
    let prev = tail; const ph = sg * 1.3 + v0;
    for (let i = 0; i < 4; i++) {
      const at = (v) => sg * (0.33 + 0.61 * i) + 0.13 * Math.sin(v * 1.5 + ph) + 0.05 * Math.sin(v * 3.1 + i * 2);
      let lo = v0 + tips[i];
      if (seat) { let v = lo - seat[i]; while (v < v0 + 2.4 && (() => { const [x, y] = arm(at(v), v); return y > surf(x) - 0.27 * nm; })()) v += 0.03; lo = Math.max(v, i === 3 ? lo : v); }
      const up = i % 2 === 0, hi = v1 - (i === 3 ? 0.45 : i === 0 ? 0.1 : 0), n = Math.max(1, Math.round((hi - lo) / 0.62));
      for (let j = 0; j <= n; j++) { const v = up ? lerp(lo, hi, j / n) : lerp(hi, lo, j / n); prev = add(...arm(at(v) + (q() - 0.5) * J, v + (q() - 0.5) * J), kind, prev); if (seat && (up ? j === 0 : j === n)) { prev.i = i; feet.push(prev); } }
    }
    return prev;
  };
  for (const [kind, sg] of [[1, heavy], [2, -heavy]]) {
    domain(kind, sg, 0.3, 3.7, sg < 0 ? [0.02, 0, 0.12, 0.5] : [0, 0.03, 0.16, 0.6], null, sg * tl < 0 ? [1.1, 1.5, 1.1, 0.3] : [1.1, 1.1, 1.1, 0.3]);
    // the chain runs on through the neck into the next domain
    const n1 = add(...arm(sg * 1.05, 4.18), kind, null); domain(kind, sg, 4.62, 9.8, [0.1, 0, 0.1, 0.45], n1);
  }
  // the crown: strands that follow its surface, each block of them turning back at its own ends
  const rows = Math.ceil((Hv - my) / (0.6 * nm)) + 2, xa = (0 - mx) / nm - 0.6, xb = (W - mx) / nm + 0.6;
  const cuts = [xa, -3.05, 0.55, 3.45, xb].filter((c, i, l) => i === 0 || i === l.length - 1 || (c > xa + 1.2 && c < xb - 1.2));
  for (let c = 0; c + 1 < cuts.length; c++) {
    let prev = null;
    for (let j = 0; j < rows; j++) {
      const wob = (k) => (k === 0 || k === cuts.length - 1 ? 0 : 0.34 * Math.sin(j * 1.9 + k * 2.3)), a = cuts[c] + wob(c) + 0.3, b = cuts[c + 1] + wob(c + 1) - 0.3, n = Math.max(1, Math.round((b - a) / 0.625)), back = (j + c) % 2;
      for (let i = 0; i <= n; i++) { const f = back ? 1 - i / n : i / n, x = mx + (a + (b - a) * f + (q() - 0.5) * J) * nm; prev = add(x, surf(x) + (0.31 + 0.6 * j + 0.13 * Math.sin((x / nm) * 1.5 + j * 0.8 + c * 2) * (j ? 1 : 0.4)) * nm + (q() - 0.5) * J * nm, 3, prev); }
    }
  }
  // settle: push overlapping beads apart, hold each chain together, keep the folds where they were laid
  const gap = 0.6 * nm, cell = gap * 1.05, grid = new Map(), crownRow = beads.filter((b) => b.kind === 3 && b.y < surf(b.x) + 0.6 * nm).sort((a, b) => a.x - b.x), patch = feet.filter((f) => f.i < 3).sort((a, b) => a.x - b.x);
  for (let it = 0; it < 22; it++) {
    grid.clear();
    for (const b of beads) { b.k = Math.floor(b.x / cell) * 8192 + Math.floor(b.y / cell); const l = grid.get(b.k); if (l) l.push(b); else grid.set(b.k, [b]); }
    for (const b of beads) for (const dk of [0, 1, 8191, 8192, 8193]) for (const o of grid.get(b.k + dk) || []) {
      if (o === b || (dk === 0 && beads.length && o.x < b.x)) continue;
      const dx = o.x - b.x, dy = o.y - b.y, l = Math.hypot(dx, dy) || 0.01;
      if (l < gap) { const m = ((gap - l) / l) * 0.42; b.x -= dx * m; b.y -= dy * m; o.x += dx * m; o.y += dy * m; }
    }
    for (const [a, b] of bonds) { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 0.01, L = 0.64 * nm; if (l > L) { const m = ((l - L) / l) * 0.3; a.x += dx * m; a.y += dy * m; b.x -= dx * m; b.y -= dy * m; } }
    // a foot within reach of the crown is drawn onto the bead nearest it
    for (const f of feet) { let m = null, d = 0.95 * nm; for (const o of crownRow) { const l = Math.hypot(o.x - f.x, o.y - f.y); if (l < d) { d = l; m = o; } } if (m && d > gap) { const k = ((d - gap) / d) * 0.6; f.x += (m.x - f.x) * k; f.y += (m.y - f.y) * k; f.x0 = f.x; f.y0 = f.y; } }
    // and the feet, one domain's beside the other's, are drawn together into one patch
    if (it < 16) for (let i = 1; i < patch.length; i++) { const a = patch[i - 1], b = patch[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 0.01, L = 0.66 * nm; if (l > L) { const m = ((l - L) / l) * 0.3; a.x += dx * m; a.y += dy * m; b.x -= dx * m; b.y -= dy * m; } }
    if (it < 18) for (const b of beads) { b.x += (b.x0 - b.x) * 0.04; b.y += (b.y0 - b.y) * 0.04; }
  }
  const near = (b) => b.x > -nm && b.x < W + nm && b.y > -nm && b.y < Hv + nm, all = beads.filter(near);
  for (const b of all) { b.to = Infinity; for (const o of all) if ((o.kind === 3) !== (b.kind === 3)) b.to = Math.min(b.to, Math.hypot(o.x - b.x, o.y - b.y)); }
  // the arm's six that touch, nearest the middle first; the spike's six that carry them
  const touch = all.filter((b) => b.kind !== 3 && b.to < 0.68 * nm).sort((a, b) => Math.abs(a.x - mx) - Math.abs(b.x - mx)), ours = (touch.length >= 6 ? touch : all.filter((b) => b.kind !== 3).sort((a, b) => a.to - b.to)).slice(0, 6);
  const load = crownRow.map((b) => Math.min(...ours.map((o) => Math.hypot(o.x - b.x, o.y - b.y)))), sum = (i) => load.slice(i, i + 6).reduce((a, b) => a + b, 0), from = crownRow.slice(0, -5).reduce((m, _, i) => (sum(i) < sum(m) ? i : m), 0), under = crownRow.slice(from, from + 6);
  const deep = new Set([...ours, ...under]);
  // two tones of the antibody, its heavy chain's amber and its light chain's cream; the spike a pale vermilion
  const step = (t, k) => F.T(mix(t.base, t.deep, k), mix(t.deep, t.core, k), mix(t.core, PEN, 0.15), t.base);
  const SP = F.T(mix(SUB.base, PAPER, 0.5), mix(SUB.deep, PAPER, 0.42), mix(SUB.core, PAPER, 0.24)), AB = { 1: MOL.heavy, 2: MOL.light, 3: SP }, HIT = { 1: step(MOL.heavy, 0.95), 2: step(MOL.light, 1.25), 3: SUB };
  HIT[2] = F.T(mix(MOL.heavy.base, MOL.heavy.deep, 0.55), mix(MOL.heavy.deep, MOL.heavy.core, 0.6), MOL.heavy.core, MOL.heavy.base);
  const grp = g(p, { class: 'sc-beads' }), k = Math.min(1, nm / 90);
  const discs = (l, r, dx = 0) => l.map((b) => circleD(b.x - I.LIGHT[0] * dx, b.y - I.LIGHT[1] * dx, typeof r === 'function' ? r(b) : r)).join('');
  // the body of each protein behind its beads: solid matter, its outline the union of all of them
  const lo = all.filter((b) => b.kind === 2), he = all.filter((b) => b.kind === 1), hd = all.filter((b) => b.kind === 3);
  const fills = (sg, v0, v1) => { const l = []; for (let v = v0; v <= v1; v += 0.3) l.push(arm(sg * 0.2, v)); for (let v = v1; v >= v0; v -= 0.3) l.push(arm(sg * 1.9, v)); return polyD(l, true); };
  const xs = Array.from({ length: 24 }, (_, i) => -20 + (i / 23) * (W + 40)), floor = polyD([...xs.map((x) => [x, surf(x) + 0.4 * nm]), [W + 20, Hv + 40], [-20, Hv + 40]], true);
  const HULL = 0.42 * nm, mids = (l) => { const mid = []; l.forEach((a, i) => { for (let j = i + 1; j < l.length; j++) { const b = l[j]; if (Math.abs(a.x - b.x) < 1.05 * nm && Math.hypot(a.x - b.x, a.y - b.y) < 1.05 * nm) mid.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); } }); return mid; };
  const [mh, ml, ms] = [he, lo, hd].map(mids);
  patch.forEach((b, i) => { const a = patch[i - 1]; if (a && a.kind !== b.kind) mh.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); });   // no paper between the two domains' feet
  const rim = 1.6 * k, hull = (l, m, c, more) => { el('path', { d: discs(l, HULL) + discs(m, HULL * 0.8), fill: c }, grp); el('path', { d: more, fill: c }, grp); };
  el('path', { d: discs(hd, HULL + rim, 0.9 * k) + discs(ms, HULL * 0.8 + rim, 0.9 * k), fill: PEN }, grp);
  hull(hd, ms, mix(SP.deep, SP.core, 0.35), floor);
  el('path', { d: discs([...lo, ...he], HULL + rim, 0.9 * k) + discs([...ml, ...mh], HULL * 0.8 + rim, 0.9 * k), fill: PEN }, grp);
  hull(lo, ml, mix(MOL.light.deep, MOL.light.core, 0.3), fills(-heavy, 1.6, 3.4) + fills(-heavy, 4.9, 9));
  hull(he, mh, mix(MOL.heavy.deep, MOL.heavy.core, 0.35), fills(heavy, 1.6, 3.4) + fills(heavy, 4.9, 9));
  const seenB = new Set(all);
  const thread = bonds.filter(([a, b]) => seenB.has(a) && seenB.has(b) && Math.hypot(a.x - b.x, a.y - b.y) < 0.95 * nm);
  for (const [kinds, c] of [[[3], SP], [[2], MOL.light], [[1], MOL.heavy]]) el('path', { d: thread.filter(([a]) => kinds.includes(a.kind)).map(([a, b]) => polyD([[a.x, a.y], [b.x, b.y]])).join(''), fill: 'none', stroke: mix(c.core, PEN, 0.45), 'stroke-width': Math.max(1.6, 0.06 * nm), class: 'sc-scale' }, grp);
  // Each amino acid a ball, no two of a size, its neighbors overlapping it: drawn once in each tone, and set at every
  // place. Behind them, in the gaps, the next layer down, deeper in tone
  const ball = (c, near = 1) => {
    const id = F.uid(p, 'aa'), G2 = el('g', { id }, el('defs', {}, grp)), ln = 0.9 / (r0 * 1.1);
    el('circle', { cx: -I.LIGHT[0] * ln * 0.55, cy: -I.LIGHT[1] * ln * 0.55, r: 1 + ln * 0.75, fill: near ? PEN : mix(c.core, PEN, 0.5) }, G2);
    el('circle', { r: 1, fill: near ? c.deep : mix(c.deep, c.core, 0.75) }, G2);
    el('path', { d: 'M-.67 -.742A1 1 0 0 0 -.6 .8C-.2 .78 .1 .72 .36 .52C.66 .28 .82 -.1 .84 -.54A1 1 0 0 0 -.67 -.742Z', fill: near ? c.base : mix(c.deep, c.core, 0.42) }, G2);
    if (near) el('path', { d: 'M-.74 -.1C-.74 -.46 -.46 -.74 -.1 -.76C-.2 -.6 -.56 -.36 -.6 -.02C-.62 .06 -.73 .04 -.74 -.1Z', fill: mix(c.base, c.paper || PAPER, 0.4) }, G2);
    return id;
  };
  const set = (G2, id, l) => l.forEach((b) => el('use', { href: `#${id}`, transform: `translate(${fx(b.x)} ${fx(b.y)}) scale(${I.fx(b.r, 2)})` }, G2));
  const behind = (l, m) => { const out = [], far = 0.56 * nm; for (const b of m) if (out.every((o) => Math.hypot(o.x - b.x, o.y - b.y) > far) && l.every((o) => Math.hypot(o.x - b.x, o.y - b.y) > 0.27 * nm)) out.push({ ...b, r: r0 * 0.96 }); return out; };
  const draw = (cls, l, c, back = null) => {
    const G2 = g(grp, { class: `${cls} sc-mol` }); if (!l.length) return G2;
    if (back) set(G2, ball(c, 0), back);
    set(G2, ball(c), l.slice().sort((a, b) => a.z - b.z));
    return G2;
  };
  const rest = (kind) => all.filter((b) => b.kind === kind && !deep.has(b));
  const groups = { 3: draw('sc-head', rest(3), SP, behind(hd, ms)), 2: draw('sc-light', rest(2), AB[2], behind(lo, ml)), 1: draw('sc-heavy', rest(1), AB[1], behind(he, mh)) };
  const deepG = g(grp, { class: 'sc-contact' });
  for (const kind of [3, 2, 1]) deepG.append(draw('sc-hit', [...deep].filter((b) => b.kind === kind), HIT[kind]));
  return { groups, deepG, arm: all.filter((b) => b.kind !== 3), head: all.filter((b) => b.kind === 3), all: [...deep], surf };
}

/**
 * a label whose lines are longer than its name: its leader leaves the end of the last line, where the kit would start it at the
 * name's height, out in the bare plate. o: label()'s own options
 */
const labelFromFoot = (labs, o) => { const b = F.measureLabel(labs, o); return F.label(labs, { ...o, from: [o.anchor === 'end' ? b.x0 - 6 : b.x1 + 6, b.y1 - 8] }); };
/** a dimension line with end ticks */
function dim(p, a, b, { tick = 6, color = INK.type } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * tick, ny = (dx / L) * tick;
  const d = `M${fx(a[0])},${fx(a[1])}L${fx(b[0])},${fx(b[1])}M${fx(a[0] - nx)},${fx(a[1] - ny)}L${fx(a[0] + nx)},${fx(a[1] + ny)}M${fx(b[0] - nx)},${fx(b[1] - ny)}L${fx(b[0] + nx)},${fx(b[1] + ny)}`;
  return el('path', { d, stroke: color, 'stroke-width': 1.1, fill: 'none', class: 'sc-dim' }, p);
}
/** a dotted hairline drop (the frame's drops to its division; a cell's extent to the ruler) */
const drop = (p, x, y0, y1) => el('line', { x1: x, y1: y0, x2: x, y2: y1, stroke: INK.lead, 'stroke-width': 0.9, 'stroke-dasharray': '1.5 5', 'stroke-linecap': 'round', class: 'sc-drop' }, p);

/** the next view: a dashed frame in the plate's proportions, one division wide, with its drops (broken
 *  where a label's box [x0, y0, x1, y1] lies across one) */
function nextBox(p, x, y, w, h, Hv, skip = []) {
  const b = g(p, { class: 'sc-next' });
  el('rect', { x, y, width: w, height: h, fill: 'none', stroke: INK.plate, 'stroke-width': 3.2 }, b);
  el('rect', { x, y, width: w, height: h, fill: 'none', stroke: INK.type, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, b);
  for (const xx of [x, x + w]) {
    let y0 = y + h + 3;
    for (const [a0, b0, a1, b1] of skip.filter((q) => q[0] - 4 < xx && q[2] + 4 > xx).sort((m, n) => m[1] - n[1])) { if (b0 - 6 > y0) drop(b, xx, y0, b0 - 6); y0 = Math.max(y0, b1 + 6); }
    drop(b, xx, y0, Hv + 40);
  }
  return b;
}

// ================================================================== the scenes
// Each draws its stop into V.art (its own units) and its words into V.labs, and names its parts.

function scene1(V, G) {
  const { art, labs, names } = V, { u } = G, S = G.s1, k = Math.min(1, u / 60 + 0.05);
  const handG = g(art, { class: 'sc-hand' }), ink = (n) => mix(SKIN.core, PEN, n), out = S.d('out'), outD = chainsD(out);
  layers(handG, outD, [{ fill: PEN, stroke: PEN, 'stroke-width': 1.6 * k, transform: away(1.5 * k) }, { fill: SKIN.base }], { 'stroke-linejoin': 'round' });
  const cid = F.uid(art, 'hand');
  el('path', { d: outD }, el('clipPath', { id: cid }, handG));
  const inner = g(handG, { 'clip-path': `url(#${cid})` });
  // its tones: the skin, two shades down the sides away from the light, and where the light falls full
  el('path', { d: chainsD(S.d('s1')), fill: mix(SKIN.base, SKIN.deep, 0.62), 'fill-rule': 'evenodd' }, inner);
  el('path', { d: chainsD(S.d('s2')), fill: mix(SKIN.deep, SKIN.core, 0.24), 'fill-rule': 'evenodd' }, inner);
  el('path', { d: chainsD(S.d('lit')), fill: mix(SKIN.base, SKIN.paper, 0.42), 'fill-rule': 'evenodd' }, inner);
  // the blood under the skin shows in the pads
  for (const key of ['middle', 'index']) {
    const at = S.on(key), id = F.uid(art, 'pad'), rosy = (r) => curve(Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * TAU; return at(Math.cos(t) * 0.62 * r, 0.98 - Math.sin(t) * 0.72 * r); }), true);
    el('path', { d: chainsD(S.pad(key)) }, el('clipPath', { id }, handG));
    const pad = g(inner, { 'clip-path': `url(#${id})` });
    el('path', { d: rosy(1) + rosy(0.62), fill: BLOOD.base, opacity: key === 'index' ? 0.17 : 0.12 }, pad);
    // its print: the index's, the subject, cut deep; the middle finger's faint, and on a phone too fine to draw
    if (key === 'middle' && G.C) continue;
    el('path', { d: S.print(key).map(smoothD).join(''), fill: 'none', stroke: key === 'index' ? ink(0.3) : mix(SKIN.deep, SKIN.core, 0.55), 'stroke-width': key === 'middle' ? 0.8 : G.C ? 0.7 : G.T ? 1 : 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: key === 'index' ? 1 : 0.8 }, pad);
  }
  // the creases at the joints and across the palm: each a stroke that lifts off at both ends
  const crease = (list, w) => list.map((l) => { const c = I.spline(l, false), n = c.segs.length, h = Math.ceil(n / 2), a = { p: c.p, segs: c.segs.slice(0, h), closed: false }, b = { p: [c.segs[h - 1][4], c.segs[h - 1][5]], segs: c.segs.slice(h), closed: false }; return I.stroke(a, 0.4, w * k) + (b.segs.length ? I.stroke(b, w * k, 0.4) : ''); }).join('');
  el('path', { d: crease(S.lines('hair'), 1), fill: ink(0.05), opacity: 0.7 }, inner);
  el('path', { d: crease(S.lines('fine'), 1.6), fill: ink(0.15) }, inner);
  el('path', { d: crease(S.lines('lines'), 2.3), fill: ink(0.32) }, inner);
  el('path', { d: S.d('over').map((c) => I.stroke(c, 1.5 * k, 0.5 * k)).join(''), fill: PEN }, inner);
  el('path', { d: outD, fill: 'none', stroke: PEN, 'stroke-width': 1.25 * k, 'stroke-linejoin': 'round' }, handG);
  // the thumb turns its side to us, and its nail with it
  const nail = chainsD(S.d('nail'), 2);
  el('path', { d: nail, fill: PEN, stroke: PEN, 'stroke-width': 1.2 * k, transform: away(0.8 * k), 'stroke-linejoin': 'round' }, handG);
  el('path', { d: nail, fill: mix(SKIN.paper, BLOOD.paper, 0.5) }, handG);
  el('path', { d: chainsD(S.d('free'), 2), fill: PAPER, stroke: ink(0.1), 'stroke-width': 0.7 * k, 'stroke-linejoin': 'round' }, handG);
  el('path', { d: nail, fill: 'none', stroke: PEN, 'stroke-width': 1.1 * k, 'stroke-linejoin': 'round' }, handG);
  names.add(handG, { kind: 'hand', name: NAMES.hand[0], gloss: NAMES.hand[1], fill: SKIN_TEXT });
  // the subject: the index fingertip
  const ixG = g(art, { class: 'sc-index' });
  el('path', { d: chainsD(S.pad('index')), fill: 'transparent' }, ixG);
  names.add(ixG, { kind: 'finger', name: NAMES.finger[0], gloss: NAMES.finger[1], fill: SKIN_TEXT });
  const [bx, by] = G.f[0];
  V.frame = nextBox(art, bx, by, u, G.fh, G.Hv);
  // words: the fingertip and what the frame is
  if (G.C) F.label(labs, { x: 14, y: 3.7 * u, name: 'Fingertip', gloss: ['dashed frame:', 'the next view'], fill: SKIN_TEXT, to: [bx - 3, by + G.fh / 2] });
  else F.label(labs, { x: (G.T ? 5.4 : 6.75) * u, y: G.T ? 0.95 * u : 0.85 * u, name: 'Fingertip', gloss: ['the dashed frame', 'is the next view'], fill: SKIN_TEXT, to: [bx + 0.27 * u, by + 0.36 * u] });
}

function scene2(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s1;
  // the index fingertip of stop 1, ten times larger: its rounded end crosses the view
  const f0 = G.f[0], M = ([x, y]) => [(x - f0[0]) * 10, (y - f0[1]) * 10], near = (name) => S.d(name).map((c) => I.mapChain(c, M)), out = near('out').reduce((a, c) => (c.segs.length > a.segs.length ? c : a)), outD = I.toD(out, 1);
  const seen = (q, m = 0) => q[0] > -m && q[0] < W + m && q[1] > -m && q[1] < Hv + m;
  const grp = g(art, { class: 'sc-print fk-ground' }), id = F.uid(art, 'tip');
  el('path', { d: outD }, el('clipPath', { id }, grp));
  el('path', { d: outD, fill: PEN, stroke: PEN, 'stroke-width': 2, transform: away(1.8), class: 'fk-pen' }, grp);
  const inner = g(grp, { 'clip-path': `url(#${id})` });
  // stop 1's tones: the skin and its shades on the side away from the light
  el('path', { d: outD, fill: SKIN.base }, inner);
  el('path', { d: chainsD(near('lit')), fill: mix(SKIN.base, SKIN.paper, 0.2) }, inner);
  el('path', { d: chainsD(near('s1')), fill: mix(SKIN.base, SKIN.deep, 0.36), 'fill-rule': 'evenodd' }, inner);
  el('path', { d: chainsD(near('s2')), fill: mix(SKIN.base, SKIN.deep, 0.75), 'fill-rule': 'evenodd' }, inner);
  // the furrows between the ridges, their edges uneven as skin's are: relief from one line drawn four times, over the lit
  // edge of the ridge on its far side, a strip that narrows to nothing where the furrow ends
  const q = F.rng(12), furrows = S.print('index').map((L) => L.map(M)), use = furrows.filter((L) => L.some((p) => seen(p, 1.6 * u)));
  const line = use.map((L) => I.flat(I.spline(L, false), 10)), fd = line.map((L) => { const o = []; for (let i = 0; i < L.length; i += G.C ? 5 : 3) o.push(i === 0 || i >= L.length - 5 ? L[i] : [L[i][0] + (q() - 0.5) * 0.075 * u, L[i][1] + (q() - 0.5) * 0.075 * u]); return smoothD(o); }).join('');
  const band = (c, w, at, cap = 'round') => ({ stroke: c, 'stroke-width': w * u, 'stroke-linecap': cap, transform: at ? away(at * u) : null });
  const lit = line.map((L) => { const n = L.length - 1, w = (i) => 0.2 * u * sstep(0, 1, Math.min(i, n - i) / 16), far = L.map(([x, y], i) => [x - I.LIGHT[0] * w(i), y - I.LIGHT[1] * w(i)]), P = []; for (let i = 0; i <= n; i += i < n && i + 4 > n ? n - i : i === n ? 1 : 4) P.push(i); return `${smoothD(P.map((i) => L[i]))}L${smoothD(P.reverse().map((i) => far[i])).slice(1)}Z`; }).join('');
  el('path', { d: lit, fill: mix(SKIN.base, SKIN.paper, 0.4) }, inner);
  const ridges = layers(inner, fd, [
    band(mix(SKIN.base, SKIN.deep, 0.75), 0.27, -0.04), band(mix(SKIN.deep, SKIN.core, 0.4), 0.16, -0.012), band(mix(SKIN.core, PEN, 0.12), 0.065, -0.015),
    band('transparent', 0.5),
  ], { fill: 'none', 'stroke-linejoin': 'round', class: 'sc-scale' }).pop();
  // sweat pores along the crest of each ridge, about 0.45 mm apart: half a pitch off a furrow, and off every other
  const marks = new Map(), cell = 0.25 * u, key = (x, y) => Math.floor(x / cell) * 4096 + Math.floor(y / cell);
  for (const L of line) for (const q of L) { const k = key(q[0], q[1]); if (marks.has(k)) marks.get(k).push(q); else marks.set(k, [q]); }
  const nearest = (x, y, map) => { let m = Infinity; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const q of map.get(key(x + i * cell, y + j * cell)) || []) m = Math.min(m, Math.hypot(q[0] - x, q[1] - y)); return m; };
  const put = new Map(), holes = []; let pd = '', pl = '';
  for (const L of line) { let run = q() * 0.45 * u; for (let i = 1; i < L.length; i++) { const dx = L[i][0] - L[i - 1][0], dy = L[i][1] - L[i - 1][1], l = Math.hypot(dx, dy) || 1; run += l; if (run < 0.45 * u) continue; run = (q() - 0.5) * 0.12 * u; const x = L[i][0] - (dy / l) * 0.25 * u, y = L[i][1] + (dx / l) * 0.25 * u; if (!seen([x, y], 6) || nearest(x, y, marks) < 0.185 * u || nearest(x, y, put) < 0.3 * u) continue; const k = key(x, y); if (put.has(k)) put.get(k).push([x, y]); else put.set(k, [[x, y]]); holes.push([x, y, dx / l, dy / l]); const r = (0.021 + q() * 0.011) * u, e = curve(Array.from({ length: 6 }, (_, k) => polar(x, y, r * (0.8 + q() * 0.45), k * 60)), true); pd += e; pl += circleD(x - I.LIGHT[0] * r * 0.55, y - I.LIGHT[1] * r * 0.55, r * 1.25); } }
  el('path', { d: pl, fill: mix(SKIN.base, SKIN.paper, 0.6) }, inner);
  const pores = el('path', { d: pd, fill: mix(SKIN.core, PEN, 0.1) }, inner);
  el('path', { d: outD, fill: 'none', stroke: PEN, 'stroke-width': 1.7 }, grp);
  names.add(ridges, { kind: 'ridges', name: NAMES.ridges[0], gloss: NAMES.ridges[1], fill: SKIN_TEXT });
  names.add(pores, { kind: 'pores', name: NAMES.pores[0], gloss: NAMES.pores[1], fill: SKIN_TEXT });
  const [bx, by] = G.f[1];
  V.frame = nextBox(art, bx, by, u, G.fh, Hv);
  // words, on the cream beyond the fingertip's edge; the leader ends on a ridge's crest, beside one of its pores
  const poly = I.flat(out, 8), edgeAt = (x) => poly.reduce((m, p, i) => { const b = poly[(i + 1) % poly.length], t = (x - p[0]) / (b[0] - p[0] || 1e-9); return t >= 0 && t < 1 ? Math.min(m, lerp(p[1], b[1], t)) : m; }, Hv);
  const tx = pk3(G, 4.75, 4.75, 5.2) * u, crest = holes.filter(([x, y]) => { if (x > bx - 0.35 * u && y > by - 0.3 * u) return false; const d = y - edgeAt(x); return Math.abs(x - tx) < 0.8 * u && d > 0.4 * u && d < 1.5 * u && nearest(x, y, marks) > 0.21 * u; }).sort((a, b) => Math.abs(a[0] - tx) + (a[1] - edgeAt(a[0])) - Math.abs(b[0] - tx) - (b[1] - edgeAt(b[0])))[0] || [tx, edgeAt(tx) + 0.5 * u, 0, 0];
  const side = crest[3] > 0 ? -1 : 1, tgt = [crest[0] + side * crest[2] * 0.16 * u, crest[1] + side * crest[3] * 0.16 * u];
  if (G.C) labelFromFoot(labs, { x: W - 14, y: 2.0 * u, anchor: 'end', name: 'Ridges', gloss: ['0.5 mm apart,', 'about 20 across,', 'pores along each'], fill: SKIN_TEXT, to: tgt });
  else F.label(labs, { x: G.T ? 5.2 * u : 4.6 * u, y: G.T ? 1.25 * u : 0.75 * u, name: 'Fingerprint ridges', gloss: ['about 20 across the view: 0.5 mm apart,', 'with a row of pores along each'], fill: SKIN_TEXT, to: tgt });
}

/** a capillary loop's course from one foot to the other, its tip at (x, y), in stop 3's px: straight near the tip (what stop 4 shows), a slow wave below */
function loopPts(G, x, y, k) {
  const { u } = G, hw = 0.08 * u, yP = G.s3.plex * u, o = [], n = 14, sway = (yy) => { const d = Math.max(0, (yy - y) / u - (G.C ? 1.2 : 0.55)); return Math.sin(d * 2.6 + k * 1.7) * Math.min(0.055, d * 0.12) * u; };
  const leg = (sg) => { const l = []; for (let i = 0; i <= n; i++) { const yy = lerp(yP, y + hw, i / n), f = 1 - i / n, foot = Math.pow(f, 5) * 0.2 * u; l.push([x + sg * hw * (1 + 0.3 * Math.sin(f * Math.PI)) + sway(yy) + sg * foot, yy]); } return l; };
  o.push(...leg(-1)); for (let i = 1; i < 6; i++) { const t = Math.PI + (i / 6) * Math.PI; o.push([x + hw * Math.cos(t), y + hw + hw * Math.sin(t)]); } o.push(...leg(1).reverse());
  return o;
}

function scene3(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s3, fine = G.C ? 0.6 : G.T ? 0.8 : 1;
  const xs = [];
  for (let x = -8; x <= W + 8; x += Math.max(3, u / 16)) xs.push(x);
  const line = (f) => polyD(xs.map((x) => [x, f(x)])), band = (f0, f1) => polyD([...xs.map((x) => [x, f0(x)]), ...xs.slice().reverse().map((x) => [x, f1(x)])], true);
  const q = F.rng(31);
  // the dermis: a rosy ground with its collagen in slack bundles
  const derm = g(art, { class: 'sc-dermis fk-ground', 'data-fk-ground': '' });
  el('path', { d: band(S.yJ, () => Hv + 60), fill: DERMIS, class: 'fk-ground' }, derm);
  let fib = '', fib2 = '';
  for (let i = 0; i < (G.C ? 46 : 74); i++) {
    const x0 = q() * W * 1.1 - 0.05 * W, y0 = S.yJ(x0) + 0.16 * u + q() * (Hv + 0.3 * u - S.yJ(x0)), len = (0.5 + q() * 0.9) * u, a = (q() - 0.5) * 0.5 + (y0 < S.plex * u ? (q() < 0.5 ? 0.9 : -0.9) : 0), ph = q() * TAU;
    const l = []; for (let s = 0; s <= 6; s++) { const v = Math.sin(s * 1.15 + ph) * 0.028 * u, d = (s / 6 - 0.5) * len; l.push([x0 + Math.cos(a) * d - Math.sin(a) * v, y0 + Math.sin(a) * d + Math.cos(a) * v]); }
    if (l.some(([x, y]) => y < S.yJ(x) + 0.07 * u)) continue;
    if (i % 3) fib += curve(l); else fib2 += curve(l);
  }
  el('path', { d: fib, fill: 'none', stroke: mix(DERMIS, COLLAGEN.base, 0.5), 'stroke-width': 0.032 * u, 'stroke-linecap': 'round', class: 'sc-scale fk-ground' }, derm);
  el('path', { d: fib2, fill: 'none', stroke: mix(DERMIS, COLLAGEN.deep, 0.42), 'stroke-width': 0.022 * u, 'stroke-linecap': 'round', class: 'sc-scale fk-ground' }, derm);
  names.add(derm, { kind: 'dermis', name: NAMES.dermis[0], gloss: NAMES.dermis[1], fill: SKIN_TEXT, ring: line(S.yJ) });
  const skin = g(art, { class: 'sc-skin' });
  // the dead outer layer: flat dead cells in staggered sheets, a few peeling off the surface as thin plates
  const corn = g(skin, { class: 'fk-ground' });
  el('path', { d: band(S.yS, S.yC), fill: mix(SKIN.paper, SKIN.base, 0.4) }, corn);
  el('path', { d: band((x) => lerp(S.yS(x), S.yC(x), 0.66), S.yC), fill: mix(SKIN.paper, SKIN.base, 0.62) }, corn);
  // where the ridge is named: on its shoulder, or on the crest at the right, well away from the duct's mouth at the top of the middle one
  const ridgeX = pk3(G, 4.42, 9.5, 9.35);
  let sheets = '', lift = '';
  const nS = G.C ? 9 : 13;
  for (let k = 1; k < nS; k++) for (let x = -q() * 0.3 * u; x < W; x += (0.3 + q() * 0.16) * u) { const w = (0.24 + q() * 0.12) * u, y = (xx) => lerp(S.yS(xx), S.yC(xx), k / nS) + (q() - 0.5) * 0.012 * u, b = 0.02 * u; sheets += `M${fx(x)} ${fx(y(x) + b)}Q${fx(x + w * 0.5)} ${fx(y(x + w / 2) - b)} ${fx(x + w)} ${fx(y(x + w) + b * 0.6)}`; }
  el('path', { d: sheets, fill: 'none', stroke: mix(SKIN.deep, SKIN.core, 0.35), 'stroke-width': 1.1 * fine, 'stroke-linecap': 'round' }, corn);
  for (let x = 0.62 * u; x < W; x += (0.95 + q() * 0.75) * u) {
    // one plate: held by the surface at x, its free end a little clear of it
    const dir = q() < 0.5 ? 1 : -1, big = G.C ? 1.5 : 1, l = (0.26 + q() * 0.14) * u * big, h = (0.035 + q() * 0.02) * u * big, t = 0.026 * u * big, P = (f, up) => [x + dir * l * f, S.yS(x + dir * l * f) - up];
    if ([S.xp - 1.25, ridgeX].some((m) => Math.abs(x + dir * l / 2 - m * u) < 0.42 * u)) continue;
    lift += curve([P(-0.12, -1), P(0.2, t * 0.7), P(0.55, h * 0.55 + t), P(0.9, h + t * 0.8), P(1, h + t * 0.2), P(0.86, h * 0.8), P(0.5, h * 0.35), P(0.2, -1)], true);
  }
  el('path', { d: lift, fill: mix(SKIN.paper, SKIN.base, 0.55), stroke: mix(SKIN.core, PEN, G.C ? 0 : 0.25), 'stroke-width': 1.1 * fine, 'stroke-linejoin': 'round' }, corn);
  el('path', { d: line(S.yS), fill: 'none', stroke: PEN, 'stroke-width': 1.9 * fine, 'stroke-linejoin': 'round' }, corn);
  // the living layers, cell by cell: flat ones on top, round ones, then the tall basal row, the deepest in tone
  const live = g(skin, { class: 'fk-ground' }), liveD = band(S.yC, S.yJ), id = F.uid(art, 'live');
  el('path', { d: liveD, fill: mix(SAND.cyt.core, SAND.cyt.deep, 0.35) }, live);
  el('path', { d: liveD }, el('clipPath', { id }, live));
  const mg = g(live, { 'clip-path': `url(#${id})` }), body = ['', '', ''], nuc = ['', '', ''], cells = skinCells(G);
  for (const c of cells) {
    const R = rounded(c.poly, G.C ? 0.35 : G.T ? 0.55 : 0.8);
    body[c.row] += R.d;
    if (c.row === 2) continue;
    const a = c.row ? (q() - 0.5) * 60 : c.up, k = G.C ? 1.05 : 1;
    nuc[c.row] += ovalD(R.c[0], R.c[1], (c.row ? 0.034 : 0.036) * u * k, (c.row ? 0.029 : 0.022) * u * k, a);
  }
  const tones = [mix(SAND.cyt.base, SAND.cyt.deep, 0.85), mix(SAND.cyt.base, SAND.cyt.deep, 0.25), mix(SAND.cyt.deep, SKIN.deep, 0.5)];
  body.forEach((d, i) => el('path', { d, fill: tones[i] }, mg));
  el('path', { d: nuc[1], fill: mix(SAND.nuc.base, SAND.nuc.deep, 0.35) }, mg);
  el('path', { d: nuc[0], fill: mix(SAND.nuc.deep, SAND.nuc.core, 0.35) }, mg);
  el('path', { d: line(S.yC), fill: 'none', stroke: mix(SKIN.core, PEN, 0.2), 'stroke-width': 1.1 * fine }, live);
  el('path', { d: line(S.yJ), fill: 'none', stroke: mix(COLLAGEN.core, PEN, 0.45), 'stroke-width': 2.2 * fine }, live);
  names.add(corn, { kind: 'corneum', name: NAMES.corneum[0], gloss: NAMES.corneum[1], fill: SKIN_TEXT, ring: band(S.yS, S.yC) });
  names.add(live, { kind: 'living', name: NAMES.living[0], gloss: NAMES.living[1], fill: CELL_TEXT, ring: liveD });
  // a sweat duct: a corkscrew through the dead layer to its pore on the ridge's crest (stop 2's dots), nearly straight
  // below; in the dermis it leaves the plane of the cut, and fades above the vessels
  const dx0 = (S.xp - 1.25) * u, yJ0 = S.yJ(dx0), yD = lerp(yJ0, S.plex * u, 0.8), duct = [];
  for (let i = 0; i <= 40; i++) { const f = i / 40; duct.push([dx0 + Math.sin(f * TAU * 4.5) * 0.062 * u * Math.min(1, f * 8, (1 - f) * 6), lerp(S.yS(dx0), S.yC(dx0), f)]); }
  for (let y = S.yC(dx0) + 0.12 * u; y < yD; y += 0.12 * u) duct.push([dx0 + Math.sin(y / u * 3.1) * 0.022 * u, y]);
  const dg = g(art, { class: 'sc-duct fk-ground' }), dd = curve(duct), defs = el('defs', {}, dg);
  for (const [c, w] of [[mix(SAND.cyt.core, PEN, 0.55), 0.064], [mix(SAND.cyt.base, SAND.cyt.deep, 0.7), 0.052], [mix(SAND.cyt.paper, PAPER, 0.5), 0.02]]) {
    const id = F.uid(art, 'dct'), gr = el('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: lerp(yJ0, yD, 0.25), y2: yD }, defs);
    el('stop', { offset: 0, 'stop-color': c }, gr); el('stop', { offset: 1, 'stop-color': c, 'stop-opacity': 0 }, gr);
    el('path', { d: dd, fill: 'none', stroke: `url(#${id})`, 'stroke-width': Math.max(w * u, w > 0.06 ? 2.6 : w > 0.05 ? 1.6 : 0.6), 'stroke-linejoin': 'round', class: 'sc-scale' }, dg);
  }
  names.add(dg, { kind: 'duct', name: NAMES.duct[0], gloss: NAMES.duct[1], fill: SKIN_TEXT, pad: 3 });
  // a capillary loop in each papilla, fed by an arteriole and drained by a venule that run under them
  const tw = 0.09 * u, yP = S.plex * u, vess = g(art, { class: 'sc-vessels' }), tips = [], run = (y, a, ph) => curve(Array.from({ length: 16 }, (_, i) => { const x = -0.5 * u + (i / 15) * (W + u); return [x, y + Math.sin(x / u * 1.15 + ph) * a * u]; }));
  const yA = yP + (G.C ? 0.62 : 0.44) * u;
  bloodTube(vess, run(yA, 0.05, 2), 0.13 * u);
  for (let k = -3; k <= 3; k++) {
    const x = (S.xp + 2.5 * k) * u;
    if (x < -0.4 * u || x > W + 0.4 * u) continue;
    const yt = S.yJ(x) + 0.095 * u, L = loopPts(G, x, yt, k);
    tips.push([x, yt]);
    // the limb from the arteriole passes behind the venule
    const foot = L[0];
    bloodTube(vess, curve([[foot[0] - 0.34 * u, yA], [foot[0] - 0.08 * u, yA - 0.1 * u], foot, ...L.slice(1)]), Math.max(tw, 2.7));
  }
  bloodTube(vess, run(yP + 0.05 * u, 0.045, 0.6), 0.21 * u, { deep: true });
  names.add(vess, { kind: 'loop', name: NAMES.loop[0], gloss: NAMES.loop[1], fill: tone('rbc').text, seat: [tips.find((t) => Math.abs(t[0] - S.xp * u) < 1)[0], S.yJ(S.xp * u) - 2], ring: tips.map(([x, y]) => { const y0 = y - 0.13 * u, y1 = yP - 0.3 * u; return F.rrect(x, (y0 + y1) / 2, 0.5 * u, y1 - y0, 0.25 * u); }).join('') });
  const [bx, by] = G.f[2];
  V.frame = nextBox(art, bx, by, u, G.fh, Hv);
  // words
  const rf = tone('rbc').text;
  const ridge = [ridgeX * u, S.yS(ridgeX * u) + 4], mouth = [dx0, S.yS(dx0) + 1.5];
  const tipL = tips.find((t) => Math.abs(t[0] - S.xp * u) < 1) || tips[0], loopTo = [tipL[0] + 0.08 * u + tw / 2 + 1, (tipL[1] + yP) / 2 + 0.12 * u];
  if (G.C) {
    F.label(labs, { x: W - 12, y: 0.98 * u, anchor: 'end', name: 'Fingerprint ridge', gloss: 'cut across', fill: SKIN_TEXT, to: ridge });
    F.label(labs, { x: 6.2 * u, y: 2.55 * u, name: 'Sweat duct', fill: SKIN_TEXT, to: mouth });
    F.label(labs, { x: 14, y: 10.55 * u, name: 'Living cells', gloss: ['70 across the view,', 'under dead layers'], fill: CELL_TEXT, to: [2.6 * u, S.yJ(2.6 * u) - 0.3 * u] });
    F.label(labs, { x: W - 14, y: 11.6 * u, anchor: 'end', name: 'Capillary loop', gloss: 'a fine blood vessel', fill: rf, to: [9.02 * u + 0.1 * u + tw, yP - 0.75 * u] });
  } else {
    F.label(labs, { x: G.T ? W - 14 : 3.0 * u, y: G.T ? 0.55 * u : 0.42 * u, anchor: G.T ? 'end' : 'start', name: 'Fingerprint ridge', gloss: 'cut across', fill: SKIN_TEXT, to: ridge });
    F.label(labs, { x: (G.T ? 5.6 : 6.05) * u, y: (G.T ? 1.0 : 0.42) * u, name: 'Sweat duct', gloss: G.T ? 'opens at a pore' : 'opens at a pore on the ridge', fill: SKIN_TEXT, to: mouth });
    F.label(labs, { x: 1.95 * u, y: (S.j0 + 0.83) * u, name: 'Living cells', gloss: ['70 across the view,', 'under dead layers'], fill: CELL_TEXT, to: [3.2 * u, S.yJ(3.2 * u) - 0.25 * u] });
    F.label(labs, { x: 7.12 * u, y: (S.j0 + 0.83) * u, name: 'Capillary loop', gloss: G.T ? ['a fine', 'blood vessel'] : 'a fine blood vessel', fill: rf, to: loopTo });
  }
}

function scene4(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s4, xs = [];
  for (let x = -12; x <= W + 12; x += 6) xs.push(x);
  // the dermis of stop 3, ten times nearer: its ground and the finer fibers of the papilla
  const derm = g(art, { class: 'sc-dermis fk-ground', 'data-fk-ground': '' }), q = F.rng(6), fib = ['', ''];
  el('rect', { x: -20, y: -20, width: W + 40, height: Hv + 90, fill: DERMIS, class: 'fk-ground' }, derm);
  for (let k = 0; k < (G.C ? 40 : 64); k++) {
    const x0 = q() * W, y0 = q() * (Hv + 0.4 * u), a = (q() < 0.5 ? 1.15 : -1.2) + (q() - 0.5) * 0.9, len = (1.2 + q() * 1.5) * u, ph = q() * TAU, m = 2 + Math.floor(q() * 2);
    for (let j = 0; j < m; j++) { const l = []; for (let e = 0; e <= 7; e++) { const d = (e / 7 - 0.5) * len, v = Math.sin(e * 1.05 + ph) * 0.09 * u + (j - 1) * 0.085 * u * (1 + 0.4 * Math.sin(e * 0.8 + j)); l.push([x0 + Math.cos(a) * d - Math.sin(a) * v, y0 + Math.sin(a) * d + Math.cos(a) * v]); } if (l.every(([x, y]) => y > S.bm(x) + 0.22 * u)) fib[k % 2] += curve(l); }
  }
  fib.forEach((d, k) => el('path', { d, fill: 'none', stroke: mix(DERMIS, k ? COLLAGEN.deep : COLLAGEN.base, k ? 0.2 : 0.34), 'stroke-width': (k ? 0.02 : 0.032) * u, 'stroke-linecap': 'round', class: 'sc-scale fk-ground' }, derm));
  // the epidermis above the basement membrane: stop 3's cells, packed edge to edge, the basal row standing on the
  // membrane, darker than the cells it gives rise to. Pale: the loop is the subject.
  const ep = g(art, { class: 'sc-epi fk-ground' }), epiD = polyD([...xs.map((x) => [x, S.bm(x)]), [W + 12, -12], [-12, -12]], true);
  el('path', { d: epiD, fill: mix(SAND.cyt.deep, SAND.cyt.core, 0.3) }, ep);
  const eid = F.uid(art, 'epi'), f2 = G.f[2], M = (q) => [(q[0] - f2[0]) * 10, (q[1] - f2[1]) * 10];
  el('path', { d: epiD }, el('clipPath', { id: eid }, ep));
  const mg = g(ep, { 'clip-path': `url(#${eid})` });
  let i = 0;
  const wall = mix(SAND.cyt.core, F.inkAt('context'), 0.45);
  for (const cell of skinCells(G)) {
    const P = cell.poly.map(M);
    if (P.every((p) => p[0] < -8) || P.every((p) => p[0] > W + 8) || P.every((p) => p[1] < -8) || P.every((p) => p[1] > Hv + 8)) continue;
    const R = packed(P, G.C ? 0.7 : 1.3, 0.2 * u, u), [cx, cy] = R.c, r = Math.sqrt(Math.abs(I.polyArea(R.P)) / Math.PI), basal = cell.row === 0;
    if (r < 0.1 * u) continue;
    const c = F.shapedCell(mg, { x: cx, y: cy, r, shape: R.d, entity: 'healthy', hue: ROSE, dL: basal ? -0.035 : 0, emph: basal ? 0.72 : 0.5, level: G.C ? 'S' : 'M', seed: 3 + i++,
      nucleus: { rx: (basal ? 0.37 : 0.33) * u, ry: (basal ? 0.23 : 0.28) * u, ang: basal ? cell.up : 20 + (i * 47) % 90, nucleoli: 1 } });
    // a wall in a sheet: an even line, with no edge of its own to lift it off its neighbours
    c.grp.querySelector('.fk-b-under')?.remove();
    const ln = c.grp.querySelector('.fk-b-line'); ln?.setAttribute('stroke', wall); ln?.setAttribute('stroke-width', G.C ? 0.8 : 1.2);
  }
  names.add(ep, { kind: 'skin', name: NAMES.skin[0], gloss: NAMES.skin[1], fill: CELL_TEXT, ring: epiD });
  const bmG = g(art, { class: 'sc-bm' });
  F.basementMembrane(bmG, { pts: xs.map((x) => [x, S.bm(x)]), th: G.C ? 3 : 5.5, emph: 'subject', seed: 2 });
  // a band along it names it (an invisible hit area, as the microvilli's and the hinge's)
  const bmL = xs.map((x) => { const m = (S.bm(x + 2) - S.bm(x - 2)) / 4, l = Math.hypot(1, m), t = (G.C ? 3 : 5.5) / 2; return [x - (m / l) * t, S.bm(x) + t / l, -m / l, 1 / l]; }), bw = G.C ? 8 : 11;
  const bmH = el('path', { d: polyD(bmL.map(([x, y]) => [x, y])), fill: 'none', stroke: 'transparent', 'stroke-width': 2 * bw, 'pointer-events': 'stroke', class: 'sc-scale' }, art), bx1 = pk3(G, 2.05, 5.2, 4.2) * u;   // its card: over the cells beside it, or under its top
  names.add(bmH, { kind: 'bm', name: NAMES.bm[0], gloss: NAMES.bm[1], fill: SKIN_TEXT, seat: [bx1, S.bm(bx1)], keepOut: G.C || G.T ? null : [[bx1 - 2, 0, W, Hv], [0, S.bm(bx1) - 2, W, Hv]], ring: polyD([...bmL.map(([x, y, a, b]) => [x + a * bw, y + b * bw]), ...bmL.slice().reverse().map(([x, y, a, b]) => [x - a * bw, y - b * bw])], true) });
  // the capillary loop, one red cell wide (stop 3's loop tip, ten times larger): two straight legs and a half circle,
  // its control points spaced evenly enough that the spline cannot overshoot the bend
  const [xl, xr] = S.loopX, top = S.loopTop, ar = (xr - xl) / 2, xc = (xl + xr) / 2, yc = top + ar, stepL = ar * 0.3, leg = [];
  for (let y = yc + stepL; y < Hv + u + stepL; y += stepL) leg.push(y);
  const arc = Array.from({ length: 13 }, (_, k) => { const th = Math.PI - (k / 12) * Math.PI; return [xc + ar * Math.cos(th), yc - ar * Math.sin(th)]; });
  const c = F.spline([...leg.slice().reverse().map((y) => [xl, y]), ...arc, ...leg.map((y) => [xr, y])], 200);
  const capG = g(art, { class: 'sc-cap' }), at = (y, sg) => (sg < 0 ? (leg[leg.length - 1] - y) / c.len : 1 - (leg[leg.length - 1] - y) / c.len);
  capillaryTube(capG, { c, w: S.tube, nuclei: G.C ? [[at(8.6 * u, -1), 1], [0.5, 1], [at(6.4 * u, 1), 1], [at(10.4 * u, 1), -1], [at(5.6 * u, -1), -1]] : [[at((G.T ? 5.4 : 4.5) * u, -1), -1], [0.36, 1], [0.62, 1], [at((G.T ? 5.0 : 4.0) * u, 1), -1]] });
  names.add(capG, { kind: 'cap', name: NAMES.cap[0], gloss: NAMES.cap[1], fill: tone('endothelium').text });
  // its red cells in single file, most of them squeezed by the tube they push through
  const rbcG = g(art, { class: 'sc-rbcs' }), pitch = 1.02 * u, n = Math.floor(c.len / pitch);
  const reds = [];
  // discs seen flat and at a slant stand among those the tube has squeezed; no two neighbors alike
  const kinds = ['tilt', 'chute', 'slipper', 'face', 'chute', 'tilt', 'chute', 'slipper', 'face', 'chute', 'tilt'];
  for (let k = 0; k < n; k++) {
    const [x, y, deg] = c.at((k + 0.45 + [0, 0.1, -0.05, 0.08, -0.08][k % 5]) * pitch / c.len), kind = kinds[k % kinds.length], r = (0.365 + [0, 0.008, -0.01, 0.004][k % 4]) * u;
    if (y > Hv + 0.5 * u) continue;
    reds.push([x, y, kind === 'tilt' || kind === 'face']);
    if (kind === 'tilt' || kind === 'face') F.redBloodCell(rbcG, { x, y, r, view: kind, ang: deg + [64, 112, 80][k % 3] });
    else F.redBloodCell(rbcG, { x, y, r: r * 1.04, view: kind, ang: deg + [6, -5, 4, -8][k % 4], skew: kind === 'slipper' ? (k % 2 ? 0.62 : -0.62) : 0.1 * (k % 3 - 1) });
  }
  /** the disc in one leg (sg −1: the left) nearest a height */
  const mid = (y, sg) => reds.filter((p) => p[2] && (p[0] - xc) * sg > 0).reduce((a, b) => (Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a));
  names.add(rbcG, { kind: 'rbc', name: NAMES.rbc[0], gloss: NAMES.rbc[1], fill: tone('rbc').text });
  // the macrophage, resident, a step under the T cell in tone; the T cell and a bacterium in the frame
  const mac = F.macrophage(art, { x: S.mac[0], y: S.mac[1], r: 0.9 * u, emph: 0.7, level: 'M' });
  names.add(mac.grp, { kind: 'mac', name: NAMES.mac[0], gloss: NAMES.mac[1], fill: tone('macrophage').text });
  const tc = smallT(art, { x: S.tcell[0], y: S.tcell[1], r: 0.35 * u });
  names.add(tc.grp, { kind: 'tcell', name: NAMES.tcell[0], gloss: NAMES.tcell[1], fill: tone('cd8').text });
  const [bx0, by0, ba] = S.bact, bac4 = largeRod(art, { x: bx0, y: by0, len: 0.2 * u, w: 0.1 * u, ang: ba, tails: G.s5.tails });
  names.add(bac4.grp, { kind: 'bact', name: NAMES.bact[0], gloss: NAMES.bact[1], fill: tone('bacteria').text, pad: 6 });
  const [bx, by] = G.f[3], skip = [], capAt = c.at(0.86), hf = CELL_TEXT;
  // words
  if (G.C) {
    const rl = mid(8.2 * u, -1);
    F.label(labs, { x: 12, y: 6.75 * u, name: 'Red blood cells', gloss: ['in single file', 'through a capillary'], fill: tone('rbc').text, to: [rl[0] - 0.25 * u, rl[1]] });
    const tl = F.label(labs, { x: W - 12, y: 6.95 * u, anchor: 'end', name: 'T cell', gloss: ['7 µm; beside it,', 'a bacterium,', '2 µm'], fill: tone('cd8').text });
    skip.push([tl.box.x0, tl.box.y0, tl.box.x1, tl.box.y1]);
    F.label(labs, { x: 12, y: 11.55 * u, name: 'Macrophage', gloss: 'about 18 µm', fill: tone('macrophage').text });
  } else if (G.T) {
    // tablet: the left column between the macrophage and the loop, the right column past the frame
    const rbcL = mid(4.3 * u, -1);
    F.label(labs, { x: 1.9 * u, y: 3.5 * u, name: 'Red blood cells', gloss: ['7–8 µm,', 'in single file'], fill: tone('rbc').text, to: [rbcL[0] - 0.2 * u, rbcL[1]] });
    F.label(labs, { x: 0.3 * u, y: 6.95 * u, name: 'Macrophage', gloss: 'about 18 µm', fill: tone('macrophage').text });
    F.label(labs, { x: 8.15 * u, y: S.tcell[1] - 0.05 * u, name: 'T cell', gloss: '7 µm', fill: tone('cd8').text });
    F.label(labs, { x: 8.15 * u, y: S.tcell[1] + 1.05 * u, name: 'Bacterium', gloss: '2 µm', fill: tone('bacteria').text, to: [bx0 - 0.02 * u, by0 + 0.08 * u], via: [[bx0 + 0.05 * u, by + G.fh + 0.3 * u]] });
    F.label(labs, { x: W - 10, y: 5.45 * u, anchor: 'end', name: 'Body cells', gloss: '10–20 µm each', fill: hf, to: [9.6 * u, S.bm(9.6 * u) - 0.55 * u] });
    F.label(labs, { x: W - 10, y: 6.45 * u, anchor: 'end', name: 'Capillary', gloss: 'one red cell wide', fill: tone('endothelium').text, to: [capAt[0] + S.tube / 2 + 1, capAt[1]] });
  } else {
    // the capillary named beside its left leg, clear of the frame's drops
    const yl = 4.62 * u, rl = mid(3.3 * u, -1);
    F.label(labs, { x: xl - S.tube / 2 - 0.22 * u, y: 5.36 * u, anchor: 'end', name: 'Capillary', gloss: 'one red cell wide', fill: tone('endothelium').text, to: [xl - S.tube / 2 - 1, 5.28 * u] });
    F.label(labs, { x: bx + 0.1 * u, y: by + G.fh + 0.46 * u, name: 'Bacterium', gloss: '2 µm', fill: tone('bacteria').text, to: [bx0, by0 + 0.05 * u] });
    F.label(labs, { x: 2.62 * u, y: 3.25 * u, name: 'Red blood cells', gloss: '7–8 µm, in single file', fill: tone('rbc').text, to: [rl[0] - 0.26 * u, rl[1]] });
    F.label(labs, { x: 8.2 * u, y: S.tcell[1] - 0.05 * u, name: 'T cell', gloss: '7 µm', fill: tone('cd8').text });
    F.label(labs, { x: S.mac[0] + 1.15 * u, y: S.mac[1] - 0.15 * u, name: 'Macrophage', gloss: 'about 18 µm', fill: tone('macrophage').text });
    F.label(labs, { x: 8.15 * u, y: yl, name: 'Body cells', gloss: '10–20 µm each', fill: hf, to: [9.35 * u, S.bm(9.35 * u) - 0.55 * u] });
  }
  V.frame = nextBox(art, bx, by, u, G.fh, Hv, skip);
}

function scene5(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s5;
  const [cx, cy] = [S.cell[0] * u, S.cell[1] * u], r = 3.5 * u;
  const [fx0, fy0] = G.f[4], seen = (x, y, m = 14) => x > -m && x < W + m && y > -m && y < Hv + m;
  // microvilli 0.1 µm thick and up to half a micrometer long, unevenly spaced, leaning and bent, all round except over
  // the frame, where stop 6 shows the bare membrane; none where the view does not reach
  const q = F.rng(41), villi = [];
  const skip = Math.atan2(fy0 + G.fh * 0.8 - cy, fx0 + u / 2 - cx);
  for (let th = -Math.PI + q() * 0.1; th < Math.PI - 0.04; th += ((0.17 + 0.34 * Math.pow(q(), 2.2)) * u) / r) {
    if (Math.abs(Math.atan2(Math.sin(th - skip), Math.cos(th - skip))) < (0.95 * u) / r || !seen(cx + r * Math.cos(th), cy + r * Math.sin(th), 0.5 * u)) continue;
    villi.push({ th, L: (0.13 + 0.34 * Math.pow(q(), 1.2)) * u, w: (0.095 + 0.03 * q()) * u, tilt: (q() - 0.5) * 0.44, bend: (q() - 0.5) * 0.9 });
  }
  // a root spreads where its neighbors leave it room
  villi.forEach((v, i) => { const gap = Math.min(...[-1, 1].map((d) => { const o = villi[i + d]; return o ? Math.abs(o.th - v.th) * r : Infinity; })); v.flare = clamp((0.86 * gap) / v.w, 1, 1.9); });
  const tc = largeT(art, { x: cx, y: cy, r, villi, seen });
  names.add(tc.grp, { kind: 'tcell', name: NAMES.tcell[0], gloss: NAMES.tcell[1], fill: tone('cd8').text, ring: circleD(cx, cy, r + 0.58 * u) });
  // the nucleus's card stands over it; on a phone under it, off the readout and off what it names
  const nk = nucleusR(r), nc = [cx + r * NUC.at[0], cy + r * NUC.at[1]], nOut = (t, k = 0) => [nc[0] + Math.cos(t) * (nk(t) + k), nc[1] + Math.sin(t) * (nk(t) + k)], ng = G.C ? 7 : 13;
  names.add(tc.nuc, { kind: 'nucleus', name: NAMES.nucleus[0], gloss: G.C ? ['Holds the cell’s DNA. In a resting', 'T cell it fills most of the cell.'] : NAMES.nucleus[1], fill: tone('cd8').text,
    ring: curve(Array.from({ length: 40 }, (_, i) => nOut((i / 40) * TAU, ng)), true), seat: nOut(Math.PI * (G.C ? 0.5 : -0.5), G.C ? -30 : ng - 8), keepOut: G.C ? [[nc[0] - r * 0.6, nc[1] - r * 0.6, r * 1.2, r * 1.1]] : null });
  // the microvilli: a band along the fringe names them, from one side of the frame round to the other (an invisible hit
  // area, as the hinge's); the card stands off it, on a phone over the cell's middle
  const vs = villi.map((v) => { let t = v.th; while (t < skip) t += TAU; return t; }).sort((a, b) => a - b), v0 = vs[0] - 0.05, v1 = vs[vs.length - 1] + 0.05, arcAt = (R, a, b) => Array.from({ length: 73 }, (_, i) => { const t = lerp(a, b, i / 72); return [cx + Math.cos(t) * R, cy + Math.sin(t) * R]; });
  const vh = el('path', { d: polyD(arcAt(r + 0.2 * u, v0, v1)), fill: 'none', stroke: 'transparent', 'stroke-width': 0.42 * u, 'pointer-events': 'stroke', class: 'sc-scale' }, art);
  const vAt = vs.reduce((a, b) => { const w = G.C ? 0 : TAU - 122 * D2R; return Math.abs(b - w) < Math.abs(a - w) ? b : a; });
  names.add(vh, { kind: 'villi', name: NAMES.villi[0], gloss: NAMES.villi[1], fill: tone('cd8').text, ring: polyD([...arcAt(r + 0.55 * u, v0, v1), ...arcAt(r - 0.06 * u, v1, v0)], true), seat: polar(cx, cy, r + 0.55 * u - 8, vAt / D2R) });
  // the bacterium, 2 µm by 1 µm
  const [bx, by, ba] = S.bact, bac = largeRod(art, { x: bx * u, y: by * u, len: 2 * u, w: u, ang: ba, tails: S.tails });
  names.add(bac.grp, { kind: 'bact', name: NAMES.bact[0], gloss: NAMES.bact[1], fill: tone('bacteria').text });
  // virus specks: stop 6's particles shrunk ten times, plus a few beside the frame; each speck's spikes stand where its
  // particle's do at stop 6, so the zoom carries one into the other
  const sp = g(art, { class: 'sc-specks' }), vr = G.s6.r / 10;
  G.s6.virions.forEach((v, i) => F.envelopedVirus(sp, { x: fx0 + v.x / 10, y: fy0 + v.y / 10, r: vr, spikes: v.spikes }));
  const extra = G.C ? [[-0.55, 0.3], [1.36, 0.64]] : [[1.5, 0.1], [2.3, 0.2], [-1.4, 0.3]];
  extra.forEach(([dx, dy], i) => F.envelopedVirus(sp, { x: fx0 + dx * u, y: fy0 + dy * u, r: vr, spikes: spikeSet(70 + i) }));
  names.add(sp, { kind: 'specks', name: NAMES.specks[0], gloss: NAMES.specks[1], fill: tone('virus').text, pad: 6 });
  V.frame = nextBox(art, fx0, fy0, u, G.fh, Hv);
  const v2 = G.s6.virions[2];
  // while the camera moves in, the specks keep their name (a fixed place on cream; the leader follows)
  V.travel = [{ name: 'Virus particles', gloss: '0.1 µm each', at: [fx0 + v2.x / 10 + vr, fy0 + v2.y / 10], fill: tone('virus').text, pos: pk3(G, [7.95, 0.95, 'start'], [7.9, 1.25, 'start'], [9.63, 4.15, 'end']) },
    { caps: 'T cell', fill: tone('cd8').text, pos: pk3(G, [8.75, 4.05, 'start'], [8.5, 4.3, 'start'], [6.1, 6.45, 'start']) }];
  // the cell's width: a dimension line outside it, its ends dropped to the ruler (ticks 3 and 10,
  // or 0 and 7 on a phone, where the line runs under the whole cell)
  const hf = tone('cd8').text;
  const x0 = cx - r, x1 = cx + r;
  if (G.C) {
    const y = S.dimY * u;
    dim(labs, [x0 + 1, y], [x1, y]);
    drop(labs, x1, cy, Hv);
    F.label(labs, { x: x1 + 8, y: y - 3, name: 'T cell', gloss: '7 µm across', fill: hf });
  } else {
    const y = S.dimY * u;
    dim(labs, [x0, y], [Math.min(x1, W - 1), y]);
    drop(labs, x0, y + 8, Hv);
    F.label(labs, { x: cx, y: y - 24, anchor: 'middle', name: 'T cell', gloss: '7 µm across', fill: hf });
  }
  // the bacterium's length, beside it
  const a = ba * D2R, off = G.C ? -0.72 * u : 0.75 * u, o = [-Math.sin(a) * off, Math.cos(a) * off];
  dim(labs, [bac.ends[1][0] + o[0], bac.ends[1][1] + o[1]], [bac.ends[0][0] + o[0], bac.ends[0][1] + o[1]]);
  const bf = tone('bacteria').text;
  if (G.C) F.label(labs, { x: W - 12, y: 6.35 * u, anchor: 'end', name: 'Bacterium', gloss: '2 µm long', fill: bf });
  else F.label(labs, { x: (G.T ? 0.45 : 0.62) * u, y: (by + (G.T ? 1.62 : 1.3)) * u, name: 'Bacterium', gloss: '2 µm long', fill: bf });
  // the specks
  const vf = tone('virus').text, sx = fx0 + G.s6.virions[2].x / 10, sy = fy0 + G.s6.virions[2].y / 10;
  if (G.C) F.label(labs, { x: 5.3 * u, y: fy0 + 0.12 * u, name: 'Virus particles', gloss: '0.1 µm: specks', fill: vf, to: [sx + vr * 2, sy] });
  else if (G.T) F.label(labs, { x: 3.25 * u, y: 0.55 * u, name: 'Virus particles', gloss: '0.1 µm: specks here', fill: vf, to: [fx0 + G.s6.virions[1].x / 10 - vr * 0.8, fy0 + G.s6.virions[1].y / 10 - vr * 0.3] });
  else F.label(labs, { x: fx0 - 0.25 * u, y: fy0 - 0.08 * u, anchor: 'end', name: 'Virus particles', gloss: '0.1 µm each: specks here', fill: vf, to: [fx0 + G.s6.virions[1].x / 10 - vr * 0.8, fy0 + G.s6.virions[1].y / 10 - vr * 0.3] });
}

function scene6(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s6, s = u / 100;   // s: px per nm
  // the T cell's edge: a low horizon, pale (ground for its words). Its membrane is 5 nm thick here, with the short coat
  // of proteins that stands on it; under it the mesh of actin that holds it
  const [tx, ty] = S.cell, R = S.cellR, edgeG = g(art, { class: 'sc-edge fk-ground' }), t = tone('cd8', 'context'), c = F.quiet(CELL.killer.cyt, 'context');
  const xs = [], q = F.rng(19), hz = (x) => ty - Math.sqrt(R * R - (x - tx) * (x - tx)), at = (x, d) => { const l = Math.hypot(x - tx, hz(x) - ty); return [x + ((tx - x) / l) * d * s, hz(x) + ((ty - hz(x)) / l) * d * s]; };
  for (let x = -10; x <= W + 10; x += 8) xs.push(x);
  const fill = mix(c.base, PAPER, 0.12);
  // its proteins: stubs, pairs side by side, chains of domains, bent heads on tall stalks; pale, a coat and not a row of signs
  const coatG = g(edgeG, { class: 'sc-coat' }); let coat = '', heads = '';
  for (let x = 4, k = 0; x < W; x += (8 + q() * 17) * s, k++) {
    const [bx, by] = at(x, 0), o = [(bx - tx) / R, (by - ty) / R], lean = (q() - 0.5) * 0.5, ax = [o[0] * Math.cos(lean) - o[1] * Math.sin(lean), o[1] * Math.cos(lean) + o[0] * Math.sin(lean)], h = 0.8 + q() * 0.5, ang = Math.atan2(ax[1], ax[0]) / D2R;
    const P = (a, b) => [bx + (ax[0] * b * h - ax[1] * a) * s, by + (ax[1] * b * h + ax[0] * a) * s], lobe = (a, b, l, w, turn = 0) => { heads += I.toD(I.ellipse(...P(a, b), l * s, w * s, ang + turn, 6), 1); }, stalk = (a, b0, b1) => { coat += polyD([P(a, b0), P(a, b1)]); };
    const kind = [0, 1, 2, 1, 0, 3, 1, 0, 2, 0][(k * 7 + Math.floor(q() * 3)) % 10];
    if (kind === 0) lobe(0, 3.4, 3.2, 2.5);
    else if (kind === 1) { stalk(-1.8, 0, 5); stalk(1.8, 0, 5); lobe(-2.1, 7, 3.4, 2.1, 7); lobe(2.1, 6.6, 3.2, 2.1, -7); }
    else if (kind === 2) { stalk(0, 0, 3); lobe(0, 4.4, 2.5, 1.9); lobe(0.7, 8.6, 2.5, 1.9, 10); lobe(0, 12.6, 2.6, 2.1, -12); }
    else { stalk(-1.4, 0, 9); stalk(1.4, 0, 9); lobe(1.6, 11.6, 3.6, 2.6, 38); lobe(-1.6, 10.4, 2.7, 2, -20); }
  }
  el('path', { d: coat, fill: 'none', stroke: mix(c.deep, c.core, 0.2), 'stroke-width': Math.max(0.8, 1.5 * s), 'stroke-linecap': 'round' }, coatG);
  el('path', { d: heads, fill: mix(c.base, c.deep, 0.5), stroke: mix(c.deep, c.core, 0.45), 'stroke-width': Math.max(0.45, 0.6 * s) }, coatG);
  names.add(coatG, { kind: 'coat', name: NAMES.coat[0], gloss: NAMES.coat[1], fill: tone('cd8').text, ring: polyD([...xs.map((x) => at(x, -19)), ...xs.slice().reverse().map((x) => at(x, 7))], true), seat: (() => { const x = pk3(G, 7.7, 7.7, 6.4) * u; return at(x, -19 + 8 / s); })() });
  el('path', { d: polyD([...xs.map((x) => [x, hz(x)]), [W + 10, Hv + 20], [-10, Hv + 20]], true), fill }, edgeG);
  let act = '';
  for (let i = 0; i < 120; i++) { const x = ((i + q()) / 120) * W, d = 9 + 30 * q(), a = (q() < 0.5 ? 0.42 : -0.42) + (q() - 0.5) * 0.3, L = (22 + q() * 30) * s, p0 = at(x, d); act += polyD([[p0[0] - Math.cos(a) * L / 2, Math.max(at(p0[0] - Math.cos(a) * L / 2, 9)[1], p0[1] - Math.sin(a) * L / 2)], [p0[0] + Math.cos(a) * L / 2, Math.max(at(p0[0] + Math.cos(a) * L / 2, 9)[1], p0[1] + Math.sin(a) * L / 2)]]); }
  el('path', { d: act, fill: 'none', stroke: mix(fill, c.deep, 0.5), 'stroke-width': Math.max(1, 3 * s), 'stroke-linecap': 'round' }, edgeG);
  F.membranePath(edgeG, xs.map((x) => at(x, 2.5)), Math.max(2.4, 5 * s), F.membraneTone('cd8', 'subject'), { level: 'line' });
  names.add(edgeG, { kind: 'edge', name: NAMES.edge[0], gloss: NAMES.edge[1], fill: tone('cd8').text, ring: polyD(xs.map((x) => [x, hz(x)])) });
  // the particles: the deep one is stop 7's; antibodies hold two of its spikes by one arm tip
  let sub = null; const sign = { subject: spikeSign(art, 'subject', s), context: spikeSign(art, 'context', s) };
  S.virions.forEach((v, i) => {
    const vg = F.envelopedVirus(art, { x: v.x, y: v.y, r: S.r, s, spikes: [], emph: v.emph, seed: i + 1 });
    for (const q of v.spikes) spikeUse(vg.spikes, sign[v.emph], spikeGeom(v.x, v.y, S.r, q.a, q.dt, s), s);
    // no two particles hold their RNA alike: each its own thread, turned and pressed its own way
    if (vg.inner) vg.inner.setAttribute('transform', `translate(${fx(v.x)},${fx(v.y)}) rotate(${v.turn}) scale(${[1, 1.08, 0.92, 1.04][i]},${[1, 0.82, 1.06, 0.9][i]}) translate(${fx(-v.x)},${fx(-v.y)})`);
    if (i === 0) sub = vg;
    names.add(vg.grp, { kind: i === 0 ? 'virion' : 'virion-ctx', name: NAMES.virion[0], gloss: NAMES.virion[1], fill: tone('virus').text });
  });
  names.add(sub.env, { kind: 'env', name: NAMES.env[0], gloss: NAMES.env[1], fill: tone('virus').text });
  const f5 = G.f[5], abG = g(art, { class: 'sc-abs' });
  V.ab6 = [];
  for (const ab of V.s7abs) V.ab6.push(smallAntibody(abG, Object.fromEntries(['hinge', 'tip1', 'tip2', 'fcEnd'].map((n) => [n, [f5[0] + ab[n][0] / 10, f5[1] + ab[n][1] / 10]])), s));
  names.add(abG, { kind: 'ab', name: NAMES.ab[0], gloss: NAMES.ab[1], fill: ROLE.ab.text, pad: 8 });
  V.frame = nextBox(art, f5[0], f5[1], u, G.fh, Hv);
  // words
  const v0 = S.virions[0], vf = tone('virus').text, cf = tone('cd8').text;
  const dy = v0.y + S.r + 0.34 * u;
  dim(labs, [v0.x - S.r, dy], [v0.x + S.r, dy]);
  const A = V.ab6[0], B = V.ab6[1] || V.ab6[0];
  const clear = (a) => Math.min(...v0.spikes.map((q) => Math.abs(((a - q.a + 540) % 360) - 180))), envA = Array.from({ length: 40 }, (_, i) => 150 + i * 1.5).reduce((a, b) => (clear(b) > clear(a) + 0.5 ? b : a)), env = polar(v0.x, v0.y, S.r, envA), spk = spikeGeom(v0.x, v0.y, S.r, -120, 10, s).W(-3, -20.6);
  const y0 = hz(G.C ? 1 * u : 0.4 * u);
  if (G.C) {
    F.label(labs, { x: v0.x + S.r + 8, y: dy + 4, name: 'Virus particle', gloss: '100 nm', fill: vf });
    labelFromFoot(labs, { x: 14, y: v0.y - 2.2 * u, name: 'Antibody', gloss: 'bound by one arm tip', fill: ROLE.ab.text, to: (() => { const d = [B.fcEnd[0] - B.hinge[0], B.fcEnd[1] - B.hinge[1]], l = Math.hypot(d[0], d[1]) || 1; return [B.fcEnd[0] + (d[0] / l) * 2.2, B.fcEnd[1] + (d[1] / l) * 2.2]; })() });
    F.caps(labs, 14, y0 + 0.95 * u, 'T cell', { fill: cf });
    F.text(labs, 14, y0 + 1.45 * u, '7 µm: 70 particles wide', 'fk-gloss', { fill: INK.type2 });
  } else {
    F.label(labs, { x: v0.x + S.r + 12, y: dy + 2, name: 'Virus particle', gloss: 'about 100 nm across', fill: vf });
    F.label(labs, { x: v0.x - 1.55 * u, y: v0.y - 1.05 * u, anchor: 'end', name: 'Antibodies', gloss: 'each bound by one arm tip', fill: ROLE.ab.text, to: [A.fcEnd[0] - 2, A.fcEnd[1]] });
    F.label(labs, { x: v0.x - S.r - 0.55 * u, y: v0.y + 0.36 * u, anchor: 'end', name: 'Envelope', fill: vf, to: env });
    F.label(labs, { x: v0.x - S.r - 0.55 * u, y: v0.y - 0.26 * u, anchor: 'end', name: 'Spike', fill: vf, to: spk });
    const ty0 = y0 + (G.T ? 0.72 : 0.6) * u;
    const cap = F.caps(labs, 0.35 * u, ty0, 'Edge of a T cell', { fill: cf });
    let cw = 130;
    try { cw = cap.getComputedTextLength(); } catch { /* not laid out */ }
    F.text(labs, 0.35 * u + cw + 12, ty0, G.T ? '7 µm across: 70 particles wide' : 'the whole cell is 7 µm across: 70 particles wide', 'fk-gloss', { fill: INK.type2 });
  }
}

function scene7(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s7, s = u / 10;   // px per nm
  const [cx, cy] = S.c, R = S.R, q = F.rng(3);
  // the inside of the particle: RNA wound with protein, a beaded thread as at stop 6
  const inside = g(art, { class: 'sc-inside fk-ground' }), VC = CELL.virus.cyt, dim0 = mix(VC.paper, PAPER, 0.35);
  el('path', { d: circleD(cx, cy, R), fill: dim0 }, inside);
  // it runs along under the envelope, whole and in sight, clear of the stalks' feet. Each point: degrees off the top of the particle, nm under the middle of the envelope
  const run = (a0, a1, d, amp) => { const n = Math.round(Math.abs(a1 - a0) / 7.6); return Array.from({ length: n + 1 }, (_, i) => [lerp(a0, a1, i / n), d + amp * Math.sin(i * 2.1 + d)]); };
  const th = run(G.C ? -64 : -49, G.C ? 64 : 49, G.C ? 6 : 5.35, G.C ? 1.1 : 0.6).map(([a, d]) => polar(cx, cy, R - d * s, a - 90));
  el('path', { d: curve(th), fill: 'none', stroke: mix(dim0, VC.core, 0.62), 'stroke-width': 1.1 * s, 'stroke-linecap': 'round', class: 'sc-scale' }, inside);
  for (const [x, y] of th) if (y < Hv + 2.4 * s) F.solid(inside, curve(Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, r = s * (1.62 + 0.36 * q()); return [x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r]; }), true), { lit: mix(dim0, VC.deep, 0.62), sh: mix(dim0, VC.deep, 1), line: mix(dim0, VC.core, 0.85) }, { size: 3.6 * s, line: mix(dim0, VC.core, 0.85), lw: G.C ? 0.6 : 0.9 });
  names.add(inside, { kind: 'inside', name: NAMES.inside[0], gloss: NAMES.inside[1], fill: tone('virus').text, ring: circleD(cx, cy, R - 2.6 * s) });
  const memG = g(art, { class: 'sc-env' });
  // the envelope, as far as the view reaches: here lipids are the subject, so every one shows, a round head and two tails (one on
  // a phone), in two layers tail to tail
  const mt = F.membraneTone('virus', 'context'), mth = 4.6 * s, reach = Math.min(88, Math.acos(clamp((cy - Hv - 12) / (R + mth), 0, 1)) / D2R), M7 = F.arcMembrane(memG, cx, cy, R, -90 - reach, -90 + reach, mth, { ...mt, core: mix(mt.core, mt.leaf, 0.62), head: mix(mt.head, mt.line, 0.16), tail: mix(mt.leaf, mt.line, 0.3) }, { lipids: true });
  {
    const r = mth * 0.0925; let d = '';
    for (const [sg, rr] of [[-1, R - mth / 2 + r], [1, R + mth / 2 - r]]) {
      const n = Math.max(1, Math.round((2 * reach * D2R * rr) / (2 * r)));
      for (let i = 0; i < n; i++) { const a = -90 - reach + (2 * reach * (i + 0.5)) / n, w = (r * 0.42) / rr / D2R, k = (e, f) => polar(cx, cy, rr - sg * f * mth, a + e * w); for (const e of G.C ? [0] : [-1, 1]) d += polyD([k(e, 0.06), k(e * (1 + 0.5 * Math.sin(i * 2.1 + e)), 0.22), k(e, 0.37)]); }
    }
    M7.insertBefore(el('path', { d, fill: 'none', stroke: mix(mt.leaf, mt.line, G.C ? 0.24 : 0.34), 'stroke-width': Math.max(G.C ? 0.7 : 0.9, r * 0.24), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), M7.children[1]);
  }
  names.add(memG, { kind: 'env', name: NAMES.env[0], gloss: NAMES.env[1], fill: tone('virus').text, ring: circleD(cx, cy, R + mth / 2 + 5) + circleD(cx, cy, R - mth / 2 - 5) });
  // the spikes (their stalks cross both leaflets) and the antibodies, each on one arm tip
  V.s7abs = [];
  const mols = g(art, { class: 'sc-mol' });
  let A = null, bare = null, sub = null;
  for (const sp of S.spikes) {
    const geo = spikeGeom(cx, cy, R, sp.a, sp.dt, s), grp = spike(mols, geo, sp, s);
    names.add(grp, { kind: 'spike', name: NAMES.spike[0], gloss: NAMES.spike[1], fill: tone('virus').text });
    if (sp.ab) {
      const r = geo.rot, tl = sp.ab === 'subject' ? G.abTilt : 8;
      // k 0.85: each branch 8.3 nm from the hinge, arm tips 14 nm apart (an IgG is ~14.5 nm across)
      const ab = F.igg(mols, { tip: geo.seat, s, k: AB_K, fab1: 180 + tl + r, fab2: 64 + tl + r, fc: 302 + tl + r, variant: 'antibody', labels: false, emph: sp.ab });
      V.s7abs.push(ab.at);
      if (sp.ab === 'subject') { const { VH, VL } = ab.at.dom.fab1, t = G.s8.tilt * D2R; V.heavy = (VH[0] - VL[0]) * Math.cos(t) + (VH[1] - VL[1]) * Math.sin(t) > 0 ? 1 : -1; }
      names.add(ab.grp, { kind: sp.ab === 'subject' ? 'ab' : 'ab-ctx', name: NAMES.ab[0], gloss: NAMES.ab[1], fill: ROLE.ab.text });
      if (sp.ab === 'subject') {
        A = ab.at; sub = geo;
        const hg = el('circle', { cx: A.hinge[0], cy: A.hinge[1], r: Math.max(6, 1.4 * s), fill: 'transparent' }, art);
        names.add(hg, { kind: 'hinge', name: NAMES.hinge[0], gloss: NAMES.hinge[1], fill: ROLE.ab.text, pad: 4 });
      }
    } else bare = geo;
  }
  const [bx, by] = G.f[6];
  V.frame = nextBox(art, bx, by, u, G.fh, Hv);
  // words
  const af = ROLE.ab.text, vf = tone('virus').text;
  const base = sub.base, seat = sub.seat;
  const dx = G.C ? 1.45 * u : -1.0 * u;
  dim(labs, [base[0] + dx, base[1] - 4], [seat[0] + dx - (G.C ? 0 : 0.12 * u), seat[1] + 2]);
  const midY = (base[1] + seat[1]) / 2;
  // leaders end on the arm tips: the free one, and the one seated on the spike's head
  const t2 = [lerp(A.tip2[0], A.hinge[0], 0.12), lerp(A.tip2[1], A.hinge[1], 0.12)];
  const t1 = [lerp(A.tip1[0], A.hinge[0], 0.14), lerp(A.tip1[1], A.hinge[1], 0.14)];
  // the seated tip's leader comes in from outside the antibody: past the free arm's tip, under that
  // arm, to the seated tip's outer edge (on the side toward the free arm)
  const d1 = [A.tip1[0] - A.hinge[0], A.tip1[1] - A.hinge[1]], l1 = Math.hypot(d1[0], d1[1]);
  const sg = (-d1[1] * (A.tip2[0] - A.tip1[0]) + d1[0] * (A.tip2[1] - A.tip1[1])) > 0 ? 1 : -1;
  const n1 = [(-d1[1] / l1) * sg, (d1[0] / l1) * sg], P1 = [t1[0] + n1[0] * 2.5 * s, t1[1] + n1[1] * 2.5 * s];
  const via1 = G.T ? [A.tip2[0] + 2.6 * s, A.tip2[1] + 2.4 * s] : [Math.max(A.tip2[0], P1[0]) + 2.6 * s, P1[1] - 1.2 * s];
  // the free tip's leader ends on its loops
  const d2 = [A.tip2[0] - A.hinge[0], A.tip2[1] - A.hinge[1]], l2 = Math.hypot(d2[0], d2[1]);
  const T2 = [A.tip2[0] - (d2[0] / l2) * 0.5 * s, A.tip2[1] - (d2[1] / l2) * 0.5 * s];
  // phone: the label stands right of the antibody; the seated tip's leader passes left of it all
  const P1c = [t1[0] - n1[0] * 2.5 * s, t1[1] - n1[1] * 2.5 * s];
  const viaC = [Math.min(A.fcEnd[0], A.hinge[0], A.tip1[0]) - 3.2 * s, Math.min(A.hinge[1], P1c[1] - 3 * s)];
  if (G.C) {
    F.label(labs, { x: seat[0] + dx + 8, y: midY + 0.2 * u, name: 'Spike', gloss: '25 nm', fill: vf });
    const ab = F.label(labs, { x: W - 12, y: 3.4 * u, anchor: 'end', name: 'Antibody', gloss: ['about 15 nm; one of', 'its two arm tips binds'], fill: af, to: t2 });
    // the line that says one tip binds has its own leader, from its own end
    F.leader(ab.grp, [[ab.box.x0 - 6, ab.box.y1 - 8], viaC, P1c], { owner: ab.id });
    F.label(labs, { x: W - 12, y: 10.45 * u, anchor: 'end', name: 'Envelope', fill: vf, to: polar(cx, cy, R + mth / 2 - 1.4, -48) });
    F.caps(labs, cx, Hv - 0.27 * u, 'Inside the virus', { fill: vf, anchor: 'middle' });
    F.label(labs, { x: 14, y: bare.top[1] - 1.45 * u, name: 'Bare spike', gloss: 'nothing bound', fill: INK.type, to: bare.W(-1.6, -24.6) });
  } else {
    F.label(labs, { x: seat[0] + dx - 0.3 * u, y: midY + 0.05 * u, anchor: 'end', name: 'Spike', gloss: '25 nm tall', fill: vf });
    F.label(labs, { x: A.fcEnd[0] - 0.45 * u, y: A.fcEnd[1] - 0.1 * u, anchor: 'end', name: 'Antibody', gloss: ['about 15 nm across;', 'its stem points away'], fill: af, to: [lerp(A.fcEnd[0], A.hinge[0], 0.1), lerp(A.fcEnd[1], A.hinge[1], 0.1)] });
    F.label(labs, { x: G.T ? 6.95 * u : A.tip2[0] + 0.45 * u, y: G.T ? 0.62 * u : A.tip2[1] - 0.45 * u, name: 'Binding sites', gloss: ['one at each arm tip;', 'here one of the two binds'], fill: af, to: [T2, P1], via: [[T2], [via1]] });
    F.label(labs, { x: 0.85 * u, y: bare.top[1] - 0.85 * u, name: 'Bare spike', gloss: 'nothing bound', fill: INK.type, to: bare.W(-3.4, -23.4) });
    F.caps(labs, cx, Hv - (G.T ? 0.24 : 0.1) * u, 'Inside the virus', { fill: vf, anchor: 'middle' });
    labelFromFoot(labs, { x: 0.35 * u, y: (G.T ? 6.35 : 5.0) * u, name: 'Envelope', gloss: G.T ? ['a double layer', 'of lipids'] : 'a double layer of lipids', fill: vf, to: polar(cx, cy, R + mth / 2 - 2, G.T ? -131 : -129) });
  }
}

function scene8(V, G) {
  const { art, labs, names } = V, { u, W, Hv } = G, S = G.s8, nm = u;
  const B = beadField(art, { W, Hv, nm, mx: S.mx, my: S.my, tilt: S.tilt, heavy: V.heavy });
  names.add(B.groups[1], { kind: 'armtip', name: NAMES.armtip[0], gloss: NAMES.armtip[1], fill: ROLE.ab.text });
  names.add(B.groups[2], { kind: 'armtip2', name: NAMES.armtip[0], gloss: NAMES.armtip[1], fill: ROLE.ab.text });
  names.add(B.groups[3], { kind: 'head', name: NAMES.head[0], gloss: NAMES.head[1], fill: tone('virus').text });
  // the ring follows the twelve beads of the contact
  names.add(B.deepG, { kind: 'aa', name: NAMES.aa[0], gloss: NAMES.aa[1], fill: INK.type, beads: B.all.map((b) => [b.x, b.y, b.r]) });
  // words: one bead measured; the patch, counted and sized against the T cell
  const vf = tone('virus').text, af = ROLE.ab.text, wide = !G.C && !G.T;
  const free = B.arm.filter((s) => !B.all.includes(s));
  // the measured bead: on the arm's right edge (desktop) or its left edge, beside the words
  const oy = pk3(G, 1.55, 2.3, 3.9) * u;
  const one = free.filter((s) => Math.abs(s.y - oy) < 0.35 * u).sort((a, b) => (wide ? b.x - a.x : a.x - b.x))[0];
  dim(labs, [one.x - one.r, one.y], [one.x + one.r, one.y], { tick: 5 });
  const oneTo = wide ? [one.x + one.r, one.y] : [one.x - one.r, one.y];
  const rd = B.all.slice().sort((a, b) => (wide ? b.x - a.x : a.x - b.x))[0];
  const rdTo = wide ? [rd.x + rd.r * 0.72, rd.y - rd.r * 0.72] : [rd.x - rd.r * 0.72, rd.y - rd.r * 0.72];
  const ay = pk3(G, 1.9, 3.15, 2.6) * u;
  const armL = free.filter((s) => Math.abs(s.y - ay) < 0.4 * u).sort((a, b) => a.x - b.x)[0];
  const headL = B.head.filter((s) => s.x > 0.7 * u && s.x < 1.4 * u).sort((a, b) => a.y - b.y)[0];
  if (G.C) {
    F.label(labs, { x: 14, y: 3.3 * u, name: 'One amino acid', gloss: 'each bead, 0.6 nm', fill: INK.type, to: oneTo });
    F.label(labs, { x: 14, y: 4.7 * u, name: 'Contact patch', gloss: ['3 nm: a 2,000th of a', 'T cell; 6 + 6 of the', '15–20 per side'], fill: INK.type, to: rdTo, via: [[rdTo[0] - 1.0 * u, rdTo[1] - 1.1 * u]] });
  } else if (G.T) {
    F.label(labs, { x: 0.3 * u, y: 2.05 * u, name: 'One amino acid', gloss: 'each bead, about 0.6 nm', fill: INK.type, to: oneTo });
    F.label(labs, { x: 0.3 * u, y: 3.7 * u, name: 'Contact patch', gloss: ['about 3 nm across:', 'a 2,000th of a T cell;', 'this slice shows 6 + 6', 'of the 15–20 per side'], fill: INK.type, to: rdTo });
    F.label(labs, { x: 0.3 * u, y: 2.95 * u, name: 'Antibody arm tip', fill: af, to: [armL.x - armL.r - 2, armL.y] });
    F.label(labs, { x: 0.3 * u, y: 5.35 * u, name: 'Spike head', fill: vf, to: [headL.x + headL.r * 0.5, headL.y - headL.r - 2] });
  } else {
    const xr = Math.max(...B.arm.filter((s) => s.y < B.surf(s.x) - 0.2 * u).map((s) => s.x + s.r)) + 0.22 * u;
    F.label(labs, { x: xr, y: 1.3 * u, name: 'One amino acid', gloss: ['each bead,', 'about 0.6 nm'], fill: INK.type, to: oneTo });
    F.label(labs, { x: xr, y: 2.42 * u, name: 'Contact patch', gloss: ['about 3 nm across:', 'a 2,000th of a T cell;', 'this slice shows 6 + 6', 'of the 15–20 per side'], fill: INK.type, to: rdTo });
    F.label(labs, { x: 0.35 * u, y: 1.65 * u, name: 'Antibody arm tip', gloss: ['two folded domains,', 'one from each chain'], fill: af, to: [armL.x - armL.r - 2, armL.y] });
    F.label(labs, { x: 0.35 * u, y: 3.0 * u, name: 'Spike head', fill: vf, to: [headL.x, headL.y - headL.r - 2] });
  }
}
const pk3 = (G, d, t, c) => (G.C ? c : G.T ? t : d);

const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];

// ================================================================== camera helpers
// crossfade windows for step k → k+1: [in from, in to] for scene k+1, [out from, out to] for scene k
const XF = (k) => (k === 1 ? [0.5, 0.82, 0.35, 0.7] : [0.64, 0.92, 0.74, 0.985]);
function opacityOf(j, z) {
  let o = 1;
  if (j > 0) { const w = XF(j - 1); o *= sstep(j - 1 + w[0], j - 1 + w[1], z); }
  if (j < LAST) { const w = XF(j); o *= 1 - sstep(j + w[2], j + w[3], z); }
  return o;
}
const ID_XF = [1, 0, 0];
const setOp = (s, key, node, v) => { if (!node) return; const o = v > 0.997 ? '1' : v < 0.003 ? '0' : v.toFixed(3); if (s[key] !== o) { node.setAttribute('opacity', o); node.style.visibility = o === '0' ? 'hidden' : ''; s[key] = o; } };
// a stop's frame shows near the stop and while it grows into the next view
const frameOp = (k, z) => sstep(k - 0.3, k - 0.04, z) * (1 - sstep(k + 0.55, k + 0.85, z));
const labelOp = (k, z) => 1 - sstep(0.04, 0.16, Math.abs(z - k));

// ================================================================== CSS (controls and caption)
const CSS = `
[data-figure="${ID}"] .fig__stage { touch-action: pan-y; user-select: none; -webkit-user-select: none; }
[data-figure="${ID}"] .fig__stage.is-dragging { cursor: grabbing; }
[data-figure="${ID}"] .sc-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .sc-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .sc-labels { transition: none; } }
[data-figure="${ID}"] .sc-art :is(path, line, rect, circle, ellipse, polyline, polygon):not(.sc-scale) { vector-effect: non-scaling-stroke; }
[data-figure="${ID}"] .sc-art .sc-mol :is(path, line, rect, circle, ellipse, polyline, polygon) { vector-effect: none; }
[data-figure="${ID}"] .s1-ctl { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--s-3) var(--s-4); width: 100%; }
[data-figure="${ID}"] .s1-ctl > .btn--play { margin-top: 0.1rem; }
[data-figure="${ID}"] .s1-zoom { flex: 1 1 26rem; min-width: 0; display: flex; align-items: flex-start; gap: var(--s-2); }
[data-figure="${ID}"] .s1-zoom > .btn { flex: none; margin-top: 0.1rem; }
[data-figure="${ID}"] .s1-track {
  --fill: 0%; --track: var(--rule-strong); --fill-color: var(--accent);
  position: relative; flex: 1 1 auto; min-width: 0; padding-top: calc((var(--btn-h, 2.5rem) - 1.75rem) / 2 + 0.1rem);
}
[data-figure="${ID}"] .s1-track .slider__input { display: block; }
[data-figure="${ID}"] .s1-ticks { position: relative; height: 1.7rem; margin-top: -0.15rem; }
[data-figure="${ID}"] .s1-tick {
  position: absolute; top: 0; transform: translateX(-50%);
  display: flex; flex-direction: column; align-items: center; gap: 0.12rem;
  min-width: 2.2rem; padding: 0.15rem 0.2rem 0.25rem; margin: 0;
  border: 0; background: none; border-radius: var(--r-xs); cursor: pointer;
  font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 560; line-height: 1;
  color: var(--ink-3); white-space: nowrap; font-variant-numeric: tabular-nums;
  -webkit-tap-highlight-color: transparent;
}
[data-figure="${ID}"] .s1-tick::before { content: ""; width: 1px; height: 0.3rem; background: var(--rule-strong); }
[data-figure="${ID}"] .s1-tick:hover { color: var(--ink); }
[data-figure="${ID}"] .s1-tick.is-current { color: var(--accent); }
[data-figure="${ID}"] .s1-tick.is-current::before { background: var(--accent); }
[data-figure="${ID}"] .s1-tick:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
[data-figure="${ID}"] .s1-tick[data-minor] { pointer-events: none; }
[data-figure="${ID}"] .s1-tick[data-minor] .s1-tick__t { visibility: hidden; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .s1-zoom { order: -1; flex-basis: 100%; }
  [data-figure="${ID}"] .s1-tick { min-width: 2.75rem; padding-bottom: 0.7rem; }
  [data-figure="${ID}"] .s1-ticks { height: 2.2rem; }
}
[data-figure="${ID}"] .s1-source { margin: var(--s-3) 0 0; max-width: 78ch; font: 400 12px/1.5 var(--font-ui); color: var(--fg-3); text-wrap: pretty; }
[data-figure="${ID}"] .s1-steps .fig__step-num .t { font-variant-numeric: tabular-nums; }
[data-figure="${ID}"] .s1-tall { margin-top: var(--s-3); font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-2); }
[data-figure="${ID}"] .s1-tall > summary {
  display: inline-flex; align-items: center; gap: 0.45rem; min-height: 2.2rem; cursor: pointer;
  list-style: none; font-weight: 560; color: var(--accent);
}
[data-figure="${ID}"] .s1-tall > summary::-webkit-details-marker { display: none; }
[data-figure="${ID}"] .s1-tall > summary::before {
  content: ""; width: 0.42rem; height: 0.42rem; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor;
  transform: rotate(-45deg); transition: transform var(--dur-2) var(--ease-out); margin-right: 0.1rem;
}
[data-figure="${ID}"] .s1-tall[open] > summary::before { transform: rotate(45deg); }
[data-figure="${ID}"] .s1-tall__line { margin: 0.15rem 0 0; font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.5; color: var(--ink); }
[data-figure="${ID}"] .s1-tall__note { margin: 0.3rem 0 0; color: var(--ink-3); font-size: var(--text-2xs); }
@media (pointer: coarse) { [data-figure="${ID}"] .s1-track { --btn-h: 2.75rem; } }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// ================================================================== mount
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;
  const state = { z: 0 };
  let blend = null;        // reduced motion: { a, b, p }, a crossfade from stop a to stop b
  let V = null;            // what draw() made for the current layout
  let waiting = null;      // the stops still to be drawn, in the browser's idle moments
  let anim = null, animTarget = null, touring = false, settleTimer = 0;
  const rm = () => ctx.reducedMotion;
  const steps = ctx.steps.length ? ctx.steps : STOPS.map((s) => ({ html: s.w, text: s.w }));

  let ctlReady = false;     // the controls exist (the stage draws first)
  // while a name card is open, the stop's own words step back (their leaders would cross the card); the card keeps
  // off the readout and the ruler
  const names = F.namer(ctx, {
    onChange: (rec) => { V?.labsAll?.classList.toggle('is-off', !!rec); if (rec) ringOn(rec); },
    keepOut: () => { if (!V?.hud) return []; const p = V.hud.plate, n = (k) => parseFloat(p.getAttribute(k)) || 0; return [[n('x'), n('y'), n('width'), n('height')], [0, V.Hv, V.W, RAIL]]; },
  });
  /**
   * The ring round a named part. The kit's is a circle or a box about the part's extent; a part that runs across the view
   * (a layer, a membrane, a fringe) gives its own outline instead, `ring` (path data) or `beads` ([x, y, r]: the outline
   * of them all), in its stop's units. Either way it stops at the edge of the view, above the ruler.
   */
  function ringOn(rec) {
    const own = V?.root.querySelector('.fk-card')?.firstElementChild, clip = `url(#${V?.cid})`;
    if (!own || own.classList.contains('fk-card-plate')) return;
    if (!rec.ring && !rec.beads) { own.setAttribute('clip-path', clip); return; }
    const grp = g(null, { class: 'sc-ring', 'clip-path': clip }), m = V.root.getScreenCTM().inverse().multiply(rec.art.getScreenCTM()), tf = `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map((v) => I.fx(v, 4)).join(' ')})`;
    if (rec.ring) for (const [c, w] of [[INK.plate, 4.6], [INK.type, 1.7]]) el('path', { d: rec.ring, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke', transform: tf }, grp);
    else {
      const id = F.uid(V.root, 'rm'), mask = el('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: V.W, height: V.Hv }, el('defs', {}, grp)), discs = (k) => rec.beads.map(([x, y, r]) => circleD(x, y, r + k)).join('');
      el('rect', { x: 0, y: 0, width: V.W, height: V.Hv, fill: 'white' }, mask);
      el('path', { d: discs(2.4), fill: 'black', transform: tf }, mask);
      const over = g(grp, { mask: `url(#${id})` });
      for (const [c, k] of [[INK.plate, 6], [INK.type, 4.4]]) el('path', { d: discs(k), fill: c, transform: tf }, over);
    }
    own.replaceWith(grp);
  }
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 1.1: a zoom in eight views, each a tenth as wide as the one before, from a hand to the amino acids where an antibody meets a virus' },
    draw(root, L) { draw(root, L); },
    onLayout() { render(); names.sync(); },
  });

  // ---------------------------------------------------------------- draw (once per layout)
  function draw(root, L) {
    const W = L.w, Hv = L.h - RAIL;
    const G = geom(L.name, W, Hv);
    const cid = F.uid(root, 'view');
    el('rect', { x: 0, y: 0, width: W, height: Hv }, el('clipPath', { id: cid }, root));
    const world = g(root, { 'clip-path': `url(#${cid})`, class: 'sc-world' });
    const labsAll = g(root, { class: 'sc-labels', style: 'pointer-events:none' });
    waiting?.cancel();
    // a stop is drawn when it is first shown, or before that in idle moments, so the page waits for the first alone.
    // Stop 7 comes before its neighbours: stop 6 uses its antibodies, stop 8 the side its heavy chain lies on
    const sc = [], shared = {};
    // each named part also carries its kind (data-sc), for keyboard and QA selectors
    // and may give the outline its ring follows (ring, beads) and the point its card stands at (seat), in its stop's units
    const tagged = (art) => ({ add: (node, { seat, ...spec }) => {
      node?.setAttribute?.('data-sc', spec.kind);
      const at = seat && (() => { const m = root.getScreenCTM().inverse().multiply(art.getScreenCTM()); return [m.a * seat[0] + m.e, m.d * seat[1] + m.f, 3]; });
      return names.add(node, { ...spec, art, ...(at ? { at } : null) });
    } });
    for (let k = 0; k <= LAST; k++) {
      const sg = g(world, { class: 'sc-scene', 'data-stop': k + 1 });
      sc.push({ g: sg, art: g(sg, { class: 'sc-art' }), labs: g(labsAll, { class: 'sc-labs' }), frame: null, trav: [], made: false, shown: true, tr: null, op: null, lop: null, fop: null });
    }
    // names that travel with what a frame holds while the camera moves in on it (both sides drawn;
    // the side with room shows)
    const tg = g(root, { class: 'sc-travel', style: 'pointer-events:none' });
    const make = (k) => {
      const s = sc[k];
      if (s.made) return;
      if (k === 5 || k === 7) make(6);
      s.made = true;
      const VV = { art: s.art, labs: s.labs, names: tagged(s.art), ...shared };
      SCENES[k](VV, G);
      if (k === 6) Object.assign(shared, { s7abs: VV.s7abs, heavy: VV.heavy });
      s.frame = VV.frame || null;
      s.trav = (VV.travel || []).map((tr) => {
        const wrap = g(tg, { opacity: 0 });
        if (tr.caps) { F.caps(wrap, tr.pos[0] * G.u, tr.pos[1] * G.u, tr.caps, { fill: tr.fill }); return { ...tr, wrap, lb: null }; }
        const lb = F.label(wrap, { x: tr.pos[0] * G.u, y: tr.pos[1] * G.u, anchor: tr.pos[2], name: tr.name, gloss: tr.gloss, fill: tr.fill, to: tr.at });
        return { ...tr, wrap, lb };
      });
    };
    V = { L, G, W, Hv, root, cid, scenes: sc, labsAll, make };
    V.hud = hud(root, G);
    render();
    waiting = F.later(() => { const k = sc.findIndex((s) => !s.made); if (k >= 0) make(k); return k < 0; });
  }

  // the readout (top left) and the ruler (the view's foot): built once per layout, set every frame
  function hud(root, G) {
    const { W, Hv, read: R } = G;
    const h = g(root, { class: 'sc-hud', style: 'pointer-events:none' });
    // a plate behind the readout: invisible on the cream at a stop, it keeps the words clear while
    // art passes under them in a zoom
    const plate = el('rect', { x: R.m - 9, y: R.cy - 18, rx: 3, fill: INK.plate, class: 'fk-ground' }, h);
    const capT = F.caps(h, R.m, R.cy, 'Width of view', { fill: INK.type2 });
    const val = F.text(h, R.m - 1, R.vy, '', 'fk-read fk-num', { fill: INK.type });
    const plain = F.text(h, R.m, R.py, '', 'fk-gloss', { fill: INK.type2 });
    // on its plate the readout stays legible over any art a zoom carries under it (audit: exempt)
    for (const t of [capT, val, plain]) t.setAttribute('data-fk-ok', '');
    el('line', { x1: 0, y1: Hv, x2: W, y2: Hv, stroke: INK.type, 'stroke-width': 1.2 }, h);
    const maj = el('path', { stroke: INK.type, 'stroke-width': 1.2, fill: 'none' }, h);
    const min = el('path', { stroke: INK.type, 'stroke-width': 1, fill: 'none' }, h);
    const bars = [0, 1].map(() => {
      const rect = el('rect', { y: Hv, height: 5, fill: INK.type }, h);
      const t = el('text', { y: Hv + 26, class: 'fk-gloss', 'text-anchor': 'middle' }, h);
      const a = el('tspan', { class: 'fk-gloss', style: { fill: INK.type2 } }, t), b = el('tspan', { class: 'fk-name fk-num', style: { fill: INK.type } }, t);
      return { rect, t, a, b, key: '' };
    });
    return { val, plain, plate, capT, maj, min, bars, last: {}, R };
  }

  // ---------------------------------------------------------------- camera
  function transformsAt(z) {
    const k0 = Math.min(LAST - 1, Math.floor(z + 1e-9)), t = z - k0, m = Math.pow(10, t);
    const B = V.G.f[k0], P = [(B[0] * 10) / 9, (B[1] * 10) / 9];
    const tx = P[0] * (1 - m), ty = P[1] * (1 - m);
    const xf = {};
    xf[k0] = [m, tx, ty];
    xf[k0 + 1] = [m / 10, tx + m * B[0], ty + m * B[1]];
    return { k0, t, xf };
  }
  function setScene(j, xf, op) {
    const s = V.scenes[j];
    if (!xf || op < 0.003) { if (s.shown) { s.g.setAttribute('display', 'none'); s.shown = false; } return; }
    V.make(j);
    if (!s.shown) { s.g.removeAttribute('display'); s.shown = true; }
    const tr = `matrix(${xf[0].toPrecision(7)} 0 0 ${xf[0].toPrecision(7)} ${xf[1].toFixed(2)} ${xf[2].toFixed(2)})`;
    if (s.tr !== tr) { s.g.setAttribute('transform', tr); s.tr = tr; }
    const o = op > 0.997 ? '1' : op.toFixed(3);
    if (s.op !== o) { s.g.setAttribute('opacity', o); s.op = o; }
  }

  function render(fromInput = false) {
    if (!V) return;
    if (blend) { renderBlend(); return; }
    const z = state.z;
    const { k0, t, xf } = transformsAt(z);
    V.scenes.forEach((s, j) => {
      setScene(j, xf[j], xf[j] ? opacityOf(j, z) : 0);
      setOp(s, 'fop', s.frame, frameOp(j, z));
      setOp(s, 'lop', s.labs, labelOp(j, z));
    });
    placeTravel(z, xf, k0);
    drawHud(z, xf, k0, t);
    if (ctlReady) syncControls(z, fromInput);
  }
  function placeTravel(z, xf, k0) {
    V.scenes.forEach((s, k) => {
      const o = k === k0 && xf ? sstep(k + 0.16, k + 0.28, z) * (1 - sstep(k + 0.66, k + 0.76, z)) : 0;
      for (const tr of s.trav) {
        setOp(tr, 'op', tr.wrap, o);
        if (o < 0.003) continue;
        const X = xf[k];
        if (tr.lb) tr.lb.retarget([X[0] * tr.at[0] + X[1], X[0] * tr.at[1] + X[2]]);
      }
    });
  }
  function renderBlend() {
    const { a, b, p } = blend;
    V.scenes.forEach((s, j) => {
      setScene(j, j === a || j === b ? ID_XF : null, j === b ? p : j === a ? 1 - p : 0);
      setOp(s, 'fop', s.frame, j === b ? sstep(0.4, 1, p) : 0);
      setOp(s, 'lop', s.labs, j === b ? sstep(0.4, 1, p) : 0);
    });
    // scene b on top
    if (b < a) V.scenes[b].g.parentNode.append(V.scenes[b].g);
    drawHud(b, { [b]: ID_XF, [b + 1]: null }, b, 0, true);
    V.scenes.forEach((s) => s.trav.forEach((tr) => setOp(tr, 'op', tr.wrap, 0)));
    if (ctlReady) syncControls(b, false);
  }
  const restoreOrder = () => { if (!V) return; const w = V.scenes[0].g.parentNode; for (const s of V.scenes) w.append(s.g); };

  function drawHud(z, xf, k0, t, still = false) {
    const H = V.hud, { G } = V, { W, Hv, u } = G;
    const wt = fmtLen(0.1 * Math.pow(10, -z));
    if (H.last.w !== wt) { H.val.textContent = wt; H.last.w = wt; H.py = H.R.py + (wt.includes('µ') ? H.R.mu : 0); H.plain.setAttribute('y', H.py); }
    const nearest = clamp(Math.round(z), 0, LAST);
    if (H.last.p !== nearest) { H.plain.textContent = STOPS[nearest].plain; H.last.p = nearest; }
    const po = (1 - sstep(0.03, 0.12, Math.abs(z - nearest))).toFixed(2);
    if (H.last.po !== po) { H.plain.setAttribute('opacity', po); H.last.po = po; }
    const pk = `${wt}|${nearest}|${po > 0.5}`;
    if (H.last.pk !== pk) {
      H.last.pk = pk;
      let w = 0;
      try { w = Math.max(H.capT.getComputedTextLength(), H.val.getComputedTextLength() + 2, po > 0.5 ? H.plain.getComputedTextLength() : 0); } catch { w = 180; }
      H.plate.setAttribute('width', fx(w + 18));
      // between stops the plate still reaches the plain line's place, so a frame growing up the
      // view passes behind it rather than under the value's descenders
      H.plate.setAttribute('height', fx(H.py + 6 - (H.R.cy - 18)));
    }
    // majors: this stop's divisions, spreading apart as the camera moves in
    const X0 = xf[k0];
    let dM = '';
    for (let i = 0; i <= 10; i++) { const x = X0[0] * i * u + X0[1]; if (x >= -1 && x <= W + 1) dM += `M${fx(clamp(x, 0.6, W - 0.6))},${Hv}v8`; }
    // minors: the next stop's divisions, appearing as tenths and growing into the new majors
    let dm = '';
    const X1 = xf[k0 + 1];
    const mo = still || !X1 ? 0 : sstep(0.02, 0.45, t);
    if (mo > 0.003) {
      const sp = X1[0] * u, j0 = Math.ceil(-X1[1] / sp), j1 = Math.floor((W - X1[1]) / sp), hh = 3 + 5 * t * t;
      for (let j = j0; j <= j1; j++) { const x = X1[0] * j * u + X1[1]; if (j % 10 !== 0) dm += `M${fx(clamp(x, 0.6, W - 0.6))},${Hv}v${fx(hh)}`; }
    }
    if (H.last.dM !== dM) { H.maj.setAttribute('d', dM); H.last.dM = dM; }
    if (H.last.dm !== dm) { H.min.setAttribute('d', dm); H.last.dm = dm; }
    H.min.setAttribute('opacity', mo.toFixed(3));
    // the bold division (this stop's frame column, carried by the camera) and the next stop's
    const setBar = (bar, k, X, o) => {
      if (!X || o < 0.01 || k > LAST) { if (bar.vis !== false) { bar.rect.setAttribute('opacity', 0); bar.t.setAttribute('opacity', 0); bar.vis = false; } return; }
      bar.vis = true;
      const [c0, c1] = G.bar[k], x0 = X[0] * c0 + X[1], x1 = X[0] * c1 + X[1];
      const a = clamp(x0, 0, W), b = clamp(x1, 0, W);
      bar.rect.setAttribute('x', fx(a)); bar.rect.setAttribute('width', fx(Math.max(0, b - a)));
      const key = `${k}`;
      if (bar.key !== key) { bar.a.textContent = k < LAST ? 'Next view: ' : ''; bar.b.textContent = NEXT[k]; bar.key = key; bar.w = null; }
      if (bar.w == null) { try { bar.w = bar.t.getComputedTextLength(); } catch { bar.w = 90; } }
      const half = bar.w / 2 + 4, cx = clamp((a + b) / 2, half + 6, W - half - 6);
      bar.t.setAttribute('x', fx(cx));
      bar.rect.setAttribute('opacity', o.toFixed(3)); bar.t.setAttribute('opacity', o.toFixed(3));
    };
    const oA = still ? 1 : 1 - sstep(0.45, 0.8, t), oB = still ? 0 : sstep(0.8, 0.98, t);
    setBar(H.bars[0], k0, X0, oA);
    setBar(H.bars[1], k0 + 1, X1, oB);
  }

  // ---------------------------------------------------------------- controls
  const ctl = ctx.h('div', { class: 's1-ctl' });
  ctx.controls.append(ctl);
  const tourBtn = ctx.ui.playPause({ labels: { play: 'Play all', pause: 'Pause' }, parent: ctl, onChange: (on) => (on ? startTour() : stopTour(true)) });
  const zoomRow = ctx.h('div', { class: 's1-zoom' });
  ctl.append(zoomRow);
  const minus = ctx.ui.button({ label: 'Zoom out one step', icon: 'minus', iconOnly: true, parent: zoomRow, onClick: () => { userInput(); step(-1); } });
  const track = ctx.h('div', { class: 's1-track' });
  zoomRow.append(track);
  const plus = ctx.ui.button({ label: 'Zoom in one step', icon: 'plus', iconOnly: true, parent: zoomRow, onClick: () => { userInput(); step(1); } });
  const input = ctx.h('input', { class: 'slider__input s1-range', type: 'range', min: 0, max: LAST, step: 'any', value: 0, 'aria-label': 'Width of view (zoom)' });
  track.append(input);
  const ticksEl = ctx.h('div', { class: 's1-ticks' });
  track.append(ticksEl);
  const ticks = STOPS.map((s, i) => {
    const b = ctx.h('button', { type: 'button', class: 's1-tick', tabindex: '-1', 'aria-label': `Zoom to ${s.spoken} across`, style: { left: `calc(0.625rem + (100% - 1.25rem) * ${i / LAST})` } }, ctx.h('span', { class: 's1-tick__t' }, s.w));
    b.addEventListener('click', () => { userInput(); goTo(i); }, { signal: ctx.signal });
    ticksEl.append(b);
    return b;
  });
  const syncTicks = () => ticks.forEach((b, i) => { if (ctx.compact && i % 2) b.dataset.minor = ''; else delete b.dataset.minor; });

  // caption: the nearest stop's step (verbatim) and "What if a T cell were your height?"
  const capWrap = ctx.h('div', { class: 'fig__steps s1-steps' });
  const capEls = steps.map((s, i) => {
    const e = ctx.h('div', { class: 'fig__step', 'aria-hidden': 'true' },
      ctx.h('span', { class: 'fig__step-num', html: `Stop ${i + 1} <span class="of">of ${steps.length}</span> <span class="t">· ${STOPS[i]?.w ?? ''} across</span>` }),
      ctx.h('p', { class: 'fig__step-text', html: s.html }));
    capWrap.append(e);
    return e;
  });
  const tallLine = ctx.h('p', { class: 's1-tall__line' }, TALL[0]);
  const tall = ctx.h('details', { class: 's1-tall' },
    ctx.h('summary', null, 'What if a T cell were your height?'),
    tallLine,
    ctx.h('p', { class: 's1-tall__note' }, 'Everything scaled up about 240,000 times (1.7 m ÷ 7 µm).'));
  ctx.caption.append(capWrap, tall, ctx.h('p', { class: 's1-source' }, SOURCE));

  let lastCap = -1;
  function syncControls(z, fromInput) {
    if (!fromInput) input.value = String(z);
    track.style.setProperty('--fill', `${(z / LAST) * 100}%`);
    const nearest = clamp(Math.round(z), 0, LAST);
    input.setAttribute('aria-valuetext', `Width of view ${fmtLen(0.1 * Math.pow(10, -z))}${Math.abs(z - nearest) < 0.02 ? `, ${STOPS[nearest].plain}` : ''}`);
    if (nearest !== lastCap) {
      capEls.forEach((e, i) => { e.classList.toggle('is-active', i === nearest); e.setAttribute('aria-hidden', String(i !== nearest)); });
      ticks.forEach((b, i) => b.classList.toggle('is-current', i === nearest));
      tallLine.textContent = TALL[nearest];
      lastCap = nearest;
    }
    minus.disabled = z <= 0.001 && !anim;
    plus.disabled = z >= LAST - 0.001 && !anim;
  }

  // ---------------------------------------------------------------- moves
  function kill() { if (anim) { anim.kill(); anim = null; } animTarget = null; }
  // one handle for the figure's lifetime: it pauses, resumes and stops whichever move is current
  ctx.track({ pause() { anim?.pause(); }, resume() { anim?.resume(); }, stop() { kill(); } });
  function stopTour(user = false) {
    if (!touring) return;
    touring = false;
    kill();
    tourBtn.set(false);
    if (user) settleTo(Math.round(state.z));
  }
  function userInput() { if (touring) stopTour(false); names.hide(); }
  // at rest on a stop: name cards follow, and the stop is announced
  function landed() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      const i = clamp(Math.round(state.z), 0, LAST);
      if (Math.abs(state.z - i) < 0.02 && !anim) { names.sync(); ctx.announce(`Width of view ${STOPS[i].spoken}. ${steps[i].text || ''}`); }
    }, 450);
  }
  const instant = () => !ctx.visible || document.hidden;
  function jumpTo(target) { kill(); blend = null; state.z = target; restoreOrder(); render(); names.sync(); landed(); }
  function goTo(target, { duration } = {}) {
    target = clamp(target, 0, LAST);
    names.hide();
    if (rm()) { rmJump(Math.round(target)); return; }
    if (instant()) { jumpTo(target); return; }
    kill();
    const dz = Math.abs(target - state.z);
    if (dz < 1e-4) { state.z = target; render(); landed(); return; }
    animTarget = target;
    anim = gsap.to(state, { z: target, duration: duration ?? Math.min(2.6, 0.7 + 0.55 * dz), ease: 'so.inOut', onUpdate: () => render(), onComplete: () => { anim = null; animTarget = null; render(); landed(); } });
  }
  function settleTo(target) {
    target = clamp(target, 0, LAST);
    if (rm()) { rmJump(target); return; }
    if (instant()) { jumpTo(target); return; }
    kill();
    if (Math.abs(target - state.z) < 1e-4) { state.z = target; render(); landed(); return; }
    animTarget = target;
    anim = gsap.to(state, { z: target, duration: 0.35 + 0.5 * Math.abs(target - state.z), ease: 'so.out', onUpdate: () => render(), onComplete: () => { anim = null; animTarget = null; render(); landed(); } });
  }
  function step(dir) {
    const base = animTarget ?? (blend ? blend.b : state.z);
    goTo(clamp(dir > 0 ? Math.floor(base + 1e-6) + 1 : Math.ceil(base - 1e-6) - 1, 0, LAST));
  }
  function rmJump(target) {
    kill();
    names.hide();
    const from = clamp(Math.round(blend ? blend.b : state.z), 0, LAST);
    target = clamp(Math.round(target), 0, LAST);
    blend = null;
    state.z = target;
    if (from === target || instant()) { restoreOrder(); render(); names.sync(); landed(); return; }
    blend = { a: from, b: target, p: 0 };
    anim = gsap.to(blend, { p: 1, duration: 0.32, ease: 'none', onUpdate: () => render(), onComplete: () => { anim = null; blend = null; restoreOrder(); render(); landed(); } });
  }
  function startTour() {
    if (rm()) { tourBtn.set(false); return; }
    kill();
    names.hide();
    touring = true;
    tourBtn.set(true);
    const tl = gsap.timeline({ onUpdate: () => render(), onComplete: () => { anim = null; touring = false; tourBtn.set(false); render(); landed(); } });
    let from = state.z;
    if (from > LAST - 0.02) { tl.to(state, { z: 0, duration: 2.2, ease: 'so.inOut' }).to({}, { duration: 1.0 }); from = 0; }
    let first = true;
    for (let k = Math.floor(from + 0.02) + 1; k <= LAST; k++) {
      if (!first) tl.to({}, { duration: 1.2 });
      tl.to(state, { z: k, duration: 1.4 * (first ? Math.max(0.4, k - from) : 1), ease: 'so.inOut' });
      first = false;
    }
    anim = tl;
    if (instant()) tl.progress(1);
  }

  // slider
  let dragging = false;
  ctx.on(input, 'pointerdown', () => { userInput(); kill(); dragging = true; });
  ctx.on(input, 'input', () => {
    userInput();
    const v = Number(input.value);
    if (rm()) { const t = Math.round(v); if (t !== Math.round(blend ? blend.b : state.z)) rmJump(t); input.value = String(t); return; }
    kill();
    state.z = v;
    render(true);
  });
  const release = () => { if (!dragging) return; dragging = false; if (!rm()) settleTo(Math.round(state.z)); };
  ctx.on(input, 'change', release);
  ctx.on(input, 'pointerup', release);
  ctx.on(input, 'pointercancel', release);
  ctx.on(input, 'keydown', (e) => {
    const k = e.key;
    let t = null;
    const cur = animTarget ?? (blend ? blend.b : state.z);
    if (k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp') t = Math.floor(cur + 1e-6) + 1;
    else if (k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown') t = Math.ceil(cur - 1e-6) - 1;
    else if (k === 'Home') t = 0;
    else if (k === 'End') t = LAST;
    if (t == null) return;
    e.preventDefault();
    userInput();
    goTo(clamp(t, 0, LAST));
  });

  // a horizontal drag on the stage zooms (vertical swipes still scroll the page); a drag is not a tap
  let drag = null, dragged = 0;
  ctx.on(ctx.stage, 'pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, z0: state.z, on: false };
  });
  ctx.on(ctx.stage, 'pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) { if (Math.abs(dy) > 12) drag = null; return; }
      drag.on = true;
      userInput(); kill();
      drag.z0 = blend ? blend.b : state.z;
      drag.x = e.clientX;
      ctx.stage.classList.add('is-dragging');
      try { ctx.stage.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      return;
    }
    const w = ctx.stage.clientWidth || 1;
    const z = clamp(drag.z0 + ((e.clientX - drag.x) / w) * 2.4, 0, LAST);
    if (rm()) { const t = Math.round(z); if (t !== Math.round(blend ? blend.b : state.z)) rmJump(t); return; }
    state.z = z;
    render();
  });
  const endDrag = (e) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const was = drag.on;
    drag = null;
    ctx.stage.classList.remove('is-dragging');
    if (was) { dragged = performance.now(); if (!rm()) settleTo(Math.round(state.z)); }
  };
  ctx.on(ctx.stage, 'pointerup', endDrag);
  ctx.on(ctx.stage, 'pointercancel', endDrag);
  ctx.on(ctx.stage, 'lostpointercapture', endDrag);
  ctx.stage.addEventListener('click', (e) => { if (performance.now() - dragged < 350) { e.stopPropagation(); e.preventDefault(); } }, { capture: true, signal: ctx.signal });

  // reduced motion switched while the page is open: stop the tour and land on a stop
  const syncRM = () => {
    tourBtn.el.hidden = rm();
    input.step = rm() ? '1' : 'any';
    if (rm()) { if (touring) stopTour(false); kill(); blend = null; state.z = Math.round(state.z); restoreOrder(); render(); names.sync(); }
  };
  const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  mq?.addEventListener?.('change', () => requestAnimationFrame(syncRM), { signal: ctx.signal });
  ctx.onResize(() => { syncTicks(); });

  ctlReady = true;
  syncTicks();
  syncRM();
  render();
  names.sync();

  // QA hook (tools/shot.mjs --eval): fig._s1.jump(3.5) shows any zoom value at once
  fig._s1 = { jump: (z) => jumpTo(clamp(z, 0, LAST)), goTo, get z() { return state.z; } };

  return {
    destroy() { waiting?.cancel(); kill(); clearTimeout(settleTimer); names.hide(); delete fig._s1; },
  };
}
