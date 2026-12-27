// ch02-pattern-recognition · Figure 2.1 "Innate sensors and the cytokines they trigger", on the Focus
// kit (assets/js/focus/). FIGURE-AUDIT §5 (tap and keyboard only; sensor names as numbered badges on
// every screen, the names in a key), §4 A–F, rules 1, 10, 11 (DAMPs keep their own tokens), 12 (one
// type I interferon sign), 17 (Not to scale, Illustrative), 22.
//
// A small macrophage (context) and, magnified from its edge in a rectangular window, the same cutaway
// in every state: outside, the plasma membrane, one endosome, the cytoplasm, the ER and the edge of
// the nucleus. The eight sensors stand in their places with numbered badges (S for STING), each with
// a recess cut to the shape of the one token it fits. A suspect puts its molecules on the stage:
// tokens seat in the recesses they fit, ATP opens the channel (3), a crystal tears the endosome, and
// the damage sensor (8) assembles round nothing. A sensor that fires turns deep and carries a "+"
// chip with its output (a cytokine dot in the macrophage's tone, or the interferon sign); beside the
// window, "Sensors firing n of 8", a key of the firing sensors by badge, and what was released.
//   bacterium  LPS shed from the wall in 1's slots, flagellin in 2's cup; a swallowed bacterium breaks
//              open in the endosome and its DNA lies in 5's trough. Mainly cytokines; 1's chip shows
//              cytokines only (its interferons come after it is taken into an endosome; its card says so).
//   virus      nothing on it fits 1 or 2; its single strand lies in 4's dimples (endosome), a double
//              strand's triphosphate end sits in 6's pocket (cytoplasm). 6 sends interferons, 4 cytokines.
//   crushed    ATP opens 3, potassium leaks out; a swallowed crystal tears the endosome; 8 assembles;
//              DNA through the tear lies in 7, whose cGAMP reaches STING: a trace of interferon.
//   healthy    touches, drifts back; every recess stays empty; its own DNA stays in the nucleus.
//   cancer     the same; "What if it dies messily?" bursts it: ATP opens 3, 8 assembles, swallowed DNA
//              escapes a leaky endosome to 7, cGAMP to STING: about as little interferon as the crushed
//              cell (the same route), so tumor DNA reads as no special alarm.
// Readouts are the draft's steps (content/drafts/02-innate.md), one per suspect plus the rupture,
// rendered in the info card under the stage. Hover, tap or keyboard names every sensor, token,
// compartment and output (F.namer). Each state is drawn at its end; a script records what to set
// before it plays and the tweens that bring it back, so reduced motion and re-layouts land on the end.
//
// The sensors are the kit's (tlr, rigI, cgas, sting, nlr). Drawn here in the same hand: channel (P2X7, two subunits
// round a pore, a mouth for one ATP on each), SEAT (the recesses of sensors 1, 2, 4 and 5), the tokens that fit them (LPS, flagellin, a DNA duplex,
// a single RNA strand, a double one with its 5'-triphosphate, ATP, urate needles), duplex (a double strand along a
// curve), cgamp, brokenCell (a cell crushed or dying messily), vesicle (an endosome at molecular scale, whole and open), cisterna (a sac of the ER), nucleusEdge,
// sugarCoat (the LPS in a bacterium's wall) and openedVirus. The plasma, endosome
// and ER membranes are drawn at one thickness and level.
import * as F from '../focus/index.js';

const ID = 'ch02-pattern-recognition';
const { INK, ROLE, el, g, mix, fx, polyD, tone } = F;
const D2R = Math.PI / 180;
const MOVE = F.EASE.move;

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 720 }, tablet: { w: 600, h: 810 }, compact: { w: 328, h: 924 } };

// ------------------------------------------------------------------ text (readouts are the draft's steps)
const SUSPECTS = [
  { value: 'bacterium', label: 'Swimming bacterium', alarm: true, step: 0, tokens: ['lps', 'flagellin', 'bdna'] },
  { value: 'virus', label: 'Virus', alarm: true, step: 1, tokens: ['ssrna', 'dsrna'] },
  { value: 'crushed', label: 'Crushed body cell', alarm: true, step: 2, tokens: ['atp', 'crystal', 'sdna'] },
  { value: 'healthy', label: 'Healthy body cell', alarm: false, step: 3, tokens: [] },
  { value: 'cancer', label: 'Cancer cell', alarm: false, step: 4, tokens: [] },
];
const RUPTURE = { step: 5, tokens: ['atp', 'sdna'] };
const EMPTY = 'Offer the macrophage something from the tray to see which of its sensors fire.';
const NOTE = 'In human macrophages, TLR8 does most of the RNA sensing inside endosomes, and TLR9 works mainly in other immune cells (plasmacytoid dendritic cells and B cells). This sentinel is drawn with the full set for simplicity.';
const KEY_C = 'Inflammatory cytokines: recruit immune cells';
const KEY_I = 'Interferons (antiviral cytokines): protect neighboring cells';

const SENSORS = {
  1: { place: 'surface', name: 'Bacterial-wall sensor', mol: 'TLR4 with MD-2', gloss: ['On the surface. Its three slots', 'fit the fatty tails of LPS (lipid A).'] },
  2: { place: 'surface', name: 'Flagellum sensor', mol: 'TLR5', gloss: ['On the surface. Its cup fits flagellin,', 'the protein of a bacterium’s tail.'] },
  3: { place: 'surface', name: 'ATP-gated channel', mol: 'P2X7', gloss: ['Spans the membrane. ATP outside', 'opens it, and potassium leaks out.'] },
  4: { place: 'endosome', name: 'Viral-RNA sensor', mol: 'TLR8 (and TLR7)', gloss: ['In the endosome’s membrane: fits a', 'single strand, any viral RNA that gets there.'] },
  5: { place: 'endosome', name: 'Microbial-DNA sensor', mol: 'TLR9', gloss: ['In the endosome’s membrane: fits the', 'DNA of microbes (untagged CpG motifs).'] },
  6: { place: 'cytoplasm', name: 'Interior RNA sensor', mol: 'RIG-I (and MDA5)', gloss: ['In the cytoplasm: grips a double strand', 'by its odd, triphosphate end.'] },
  7: { place: 'cytoplasm', name: 'Misplaced-DNA sensor', mol: 'cGAS', gloss: ['In the cytoplasm: any DNA', 'loose there. It makes', 'cGAMP, for STING.'] },
  8: { place: 'cytoplasm', name: 'Damage sensor', mol: 'NLRP3 inflammasome', gloss: ['Binds nothing: assembles', 'when potassium leaks out', 'or an endosome tears.'] },
  S: { place: 'cytoplasm', name: 'STING', mol: null, gloss: ['Sensor 7’s partner, on the', 'ER membrane: cGAMP sets it', 'off; it triggers interferons.'] },
};
const PLACES = [
  { id: 'surface', label: 'On the surface', ns: [1, 2, 3] },
  { id: 'endosome', label: 'In the endosome’s membrane', ns: [4, 5] },
  { id: 'cytoplasm', label: 'In the cytoplasm', ns: [6, 7, 8, 'S'] },
];
const TOKEN_NAMES = {
  lps: ['LPS', 'Lipopolysaccharide, shed from the outer wall of many bacteria: lipid A’s tails under a sugar chain.'],
  flagellin: ['Flagellin', 'The protein a bacterium’s tail is built from.'],
  bdna: ['Bacterial DNA', 'Rich in untagged CpG motifs: its double strand fits sensor 5’s trough.'],
  ssrna: ['Viral RNA, single strand', 'Our own RNA rarely reaches an endosome; this fits sensor 4’s dimples.'],
  dsrna: ['Viral RNA, double strand', 'Made when a virus that has entered the cytoplasm copies itself; its triphosphate end fits sensor 6.'],
  atp: ['ATP', 'The cell’s energy molecule, spilled outside; it opens channel 3.'],
  crystal: ['Uric-acid crystal', 'Uric acid is dissolved inside cells and forms needles once spilled.'],
  sdna: ['Spilled DNA', 'The dead cell’s own DNA; out of place in the cytoplasm, it fits sensor 7.'],
  cgamp: ['cGAMP', ['The messenger sensor 7', 'makes once it holds DNA;', 'it sets off STING.']],
  own: ['The macrophage’s own DNA', ['Kept in the nucleus,', 'out of sensor 7’s reach.']],
  potassium: ['Potassium leaking out', 'Through the open channel; the damage sensor reacts to the loss.'],
};
// what each firing sensor did, for the in-stage key
const DID = {
  bacterium: { 1: 'grips LPS', 2: 'grips flagellin', 5: 'grips bacterial DNA' },
  virus: { 4: 'grips the single strand', 6: 'grips the strand’s odd end' },
  crushed: { 3: 'opens: potassium leaks out', 8: 'assembles round nothing', 7: 'grips the escaped DNA', S: 'relays to interferons' },
  rupture: { 3: 'opens: potassium leaks out', 8: 'assembles round nothing', 7: 'grips the escaped DNA', S: 'relays to interferons' },
};
// which sensors fire, and what was released (the counts are illustrative)
// the interferon sign (the kit's ifn1, a leaning bundle of rods) at about twice the cytokine dot (r 4.4), so
// its rods read at every width; IFN_HALF: its half-width, tilted about 20°
const IFN_R = 8.5, IFN_HALF = 7;
const FIRE = {
  idle: { lit: [], nc: 0, ni: 0 },
  bacterium: { lit: [1, 2, 5], nc: 14, ni: 2 },
  virus: { lit: [4, 6], nc: 4, ni: 12 },
  crushed: { lit: [3, 8, 7, 'S'], nc: 12, ni: 2 },
  healthy: { lit: [], nc: 0, ni: 0 },
  cancer: { lit: [], nc: 0, ni: 0 },
  rupture: { lit: [3, 8, 7, 'S'], nc: 4, ni: 3 },
};
// a firing sensor's card when its outputs alone don't say it: TLR4's interferons come only after it is
// taken into an endosome; NLRP3 switches on no genes, it activates IL-1β made earlier
const FIRE_GLOSS = {
  1: ['From the surface: inflammatory cytokines.', 'Taken into an endosome: interferons too.'],
  8: ['It activates IL-1β,', 'an inflammatory cytokine,', 'which the cell then releases.'],
};
// the words of narrower cards, where only a narrow one finds a place beside its sensor: 1's clear of sensor 5, 5's clear of
// the swallowed bacterium and its DNA
const FIRES_1 = ['At the surface,', 'cytokines. Also', 'interferons in', 'an endosome.'];
const SLIM_5 = ['In the endosome’s', 'membrane: fits the', 'DNA of microbes', '(untagged CpG motifs).'];
const SLIM = {
  1: { desktop: ['On the surface. Its three', 'slots fit the fatty tails of', 'LPS (lipid A).'], tablet: ['On the surface. Its', 'three slots fit the', 'fatty tails of LPS', '(lipid A).'] },
  5: { desktop: SLIM_5, tablet: SLIM_5, compact: ['In the endosome’s', 'membrane: fits', 'the DNA of', 'microbes (untagged', 'CpG motifs).'] },
  '1 fires': { desktop: ['From the surface:', 'inflammatory cytokines.', 'Taken into an endosome:', 'interferons too.'], tablet: FIRES_1, compact: FIRES_1 },
  '8 fires': { desktop: ['It activates IL-1β,', 'an inflammatory', 'cytokine, which the', 'cell then releases.'] },
  name: { 1: { tablet: ['Bacterial-wall', 'sensor'] }, 5: { compact: ['Microbial-DNA', 'sensor'] }, '1 fires': { tablet: ['Sensor 1', 'fires'], compact: ['Sensor 1', 'fires'] } },
};
// Tab order by kind: each firing sensor is its own stop (the subject); idle ones share one
const ORDER = (scene) => ['suspect', 'token', ...FIRE[scene].lit.map((n) => `sensor-${n}`), 'swallowed', 'sensor', 'output', 'released-c', 'released-i', 'own', 'place', 'cell'];

// ------------------------------------------------------------------ inks
// A sensor has two looks: at rest in the kit's slate, stepped back, and firing in a deep ink of the same
// hue, which its badge and its line in the key share.
const PT = F.PAINT;
const pale = (t, f) => F.T(mix(t.base, t.paper, f), mix(t.deep, t.paper, f * 0.8), t.core, t.paper);
const REST = 0.62;
const DEEP = F.roleSet('ink');
const FIRING = F.T(mix(F.MOL.sensor.base, DEEP.base, 0.74), mix(F.MOL.sensor.deep, DEEP.deep, 0.62), mix(F.MOL.sensor.core, DEEP.core, 0.75), mix(F.MOL.sensor.paper, DEEP.base, 0.28));
const SENSOR = { lit: FIRING.base, sh: FIRING.deep, line: FIRING.core, text: ROLE.ink.text };
const MAC = tone('macrophage', 'subject');
const MICROBE = tone('bacteria', 'subject');
// the tokens' tone sets, by where they come from
const FROM = {
  bact: F.T(mix(F.CELL.bacteria.cyt.base, F.CELL.bacteria.cyt.deep, 0.35), F.CELL.bacteria.nuc.base, F.CELL.bacteria.nuc.core, F.CELL.bacteria.cyt.paper),
  bdna: F.T(mix(F.CELL.bacteria.nuc.base, F.CELL.bacteria.cyt.base, 0.5), F.CELL.bacteria.nuc.base, F.CELL.bacteria.nuc.core), virus: F.roleSet('virus'), alarm: F.MOL.alarm, own: F.cellSet('macrophage').nuc,
};
const T = {
  sensor: SENSOR.text, bact: MICROBE.text, virus: ROLE.virus.text, alarm: F.textOn(ROLE.alarm.line, INK.plate),
  healthy: tone('healthy', 'subject').text, cancer: tone('cancer', 'subject').text, mac: MAC.text,
};
const PALE_BADGE = mix(INK.type3, INK.plate, 0.25);

// ================================================================== local parts (in the kit's hand)
let K = 1;   // sensor scale for the current layout
/** a point of a frame placed at (x, y), turned by ang and scaled by K, from its local (u, v) */
function at(x, y, ang, u, v, k = K) {
  const a = ang * D2R, c = Math.cos(a), s = Math.sin(a);
  return [x + (u * c - v * s) * k, y + (u * s + v * c) * k];
}
const ptsD = (pts, closed = true, t = 0.5) => F.I.toD(F.I.spline(pts, closed, t), 2);
/** the painter's settings for parts drawn at k px per unit in a frame turned by rot; tones maps a part's chain to a tone set */
const bench = (id, k, tones, { rot = 0, emph = 'subject', lines = false } = {}) => ({ k, level: PT.levelFor(k), paint: PT.paintFor(k), emph, id, rot, lines, tones: (p) => tones[p.chain] || tones.a });
/** a part from an outline (points of a lump, or path data), lit on its shoulder; lines: fine inner lines */
function part(id, chain, outline, { depth = null, t = 0.5, lines = null, tag = '' } = {}) {
  const p = PT.hand(id, chain, Array.isArray(outline) ? PT.lump(outline, t) : outline, { depth, glint: true, tag });
  if (lines) { p.M = { ...p.M, lines }; p.S = p.M; }
  return p;
}
const ringPts = (n, r, cx, cy, a0 = 0) => Array.from({ length: n }, (_, i) => F.polar(cx, cy, r, a0 + (i * 360) / n));
const sugarD = (cx, cy, r, a0 = 30) => F.roundedD(ringPts(6, r, cx, cy, a0), r * 0.3);

const GROOVE2 = 0.74 * Math.PI;   // how far the second strand lags the first (the minor groove is the narrower)
/**
 * A double strand along a curve: two strands wound about each other (a major and a minor groove), the pairs as rungs.
 * pts: control points; amp: the helix's radius; set: its tones; k: the frame's scale, for the pen's weight.
 */
function duplex(p, pts, { amp = 4.6, period = amp * 3.5, set, k = 1, w = amp * 0.6, ph = 0.4 }) {
  const c = F.spline(pts, 60), n = Math.max(12, Math.round(c.len / Math.max(0.9, period / 24))), pen = 0.72 / k;
  const S = Array.from({ length: n + 1 }, (_, i) => { const [x, y, deg] = c.at(i / n), a = deg * D2R; return { x, y, nx: -Math.sin(a), ny: Math.cos(a), q: ((i / n) * c.len / period) * Math.PI * 2 + ph }; });
  const off = (s, o) => { const d = amp * Math.sin(s.q + o); return [s.x + s.nx * d, s.y + s.ny * d]; };
  const runs = [[], []];
  for (const o of [0, GROOVE2]) {
    let cur = null, side = null;
    for (const s of S) { const z = Math.cos(s.q + o) >= 0 ? 1 : 0, pt = off(s, o); if (z !== side) { cur?.push(pt); cur = [pt]; runs[z].push(cur); side = z; } else cur.push(pt); }
  }
  const band = (P, ww) => {
    if (P.length < 2) return '';
    const up = [], dn = [];
    P.forEach((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (-(b[1] - a[1]) / l) * ww / 2, v = ((b[0] - a[0]) / l) * ww / 2; up.push([q[0] + u, q[1] + v]); dn.unshift([q[0] - u, q[1] - v]); });
    return polyD([...up, ...dn], true);
  };
  const grp = g(p, { class: 'pr-duplex' });
  const strand = (P, ww, fill) => el('path', { d: P.map((q) => band(q, ww)).join(''), fill, stroke: INK.pen, 'stroke-width': fx(pen), 'stroke-linejoin': 'round' }, grp);
  strand(runs[0], w * 0.86, mix(set.deep, set.core, 0.25));
  let rungs = '';
  const step = Math.max(period / 5.2, 3.2 / k);
  for (let d = step * 0.5; d < c.len; d += step) { const s = S[Math.round((d / c.len) * n)], a = off(s, 0), b = off(s, GROOVE2); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > w * 1.5) rungs += `M${fx(a[0])},${fx(a[1])}L${fx(b[0])},${fx(b[1])}`; }
  el('path', { d: rungs, fill: 'none', stroke: set.core, 'stroke-width': fx(1.2 / k) }, grp);
  strand(runs[1], w, set.base);
  return grp;
}

/**
 * A token in the sensors' units: the plug below y = 0 (into a recess, whose cast it is), the body above. LPS: lipid A,
 * two sugars on their fatty tails, under a chain of sugars. Flagellin: the tail's protein, its ridged rod down, its
 * outer lobes bent over. ssRNA: a strand with its bases down. dsRNA: a short duplex, three phosphates on its end. ATP:
 * the two-ringed base down, a sugar and three phosphates. crystal: a sheaf of needles about the origin.
 */
function tokenLocal(p, kind, from, { k = 1, rot = 0 } = {}) {
  const f = g(p), set = FROM[from], light = pale(set, kind === 'atp' ? 0.7 : 0.4), o = bench(`pr/${kind}`, k, { a: set, b: light }, { rot, lines: true });
  // (the drawing of a token is kept: by its scale, and by the light it stands in, in steps of 5 degrees)
  const paint = (make) => F.put(f, F.I.memo(`pr/tok/${kind}/${from}/${fx(k)}/${Math.round(rot / 5)}`, () => { const [parts, under = ''] = make(); return under + PT.paintParts(parts, o); }));
  if (kind === 'lps') {
    const tail = (x, d) => ({ d: `M${x},-3q${d},2.2 0,4.4t0,4.4t0,4.6`, set: light, w: 3.3 });
    paint(() => [[
      ...[[4.6, -36.4, 3.5], [-1.4, -31, 3.8], [4.8, -25, 4], [-0.6, -18.6, 4.3]].map(([x, y, r], i) => part(`s${i}`, i % 2 ? 'a' : 'b', sugarD(x, y, r, 8 + i * 17), { depth: 1.2 })),
      part('la', 'a', sugarD(-7.2, -7.2, 7.2, 22), { depth: 2.2 }), part('lb', 'a', sugarD(7, -7.8, 7.4, 35), { depth: 2.2 }),
      part('pa', 'b', F.circleD(-16, -6, 2.6), { depth: 0.9 }), part('pb', 'b', F.circleD(16, -7, 2.6), { depth: 0.9 }),
    ], PT.ropes([tail(-12, 1.6), tail(0, -1.6), tail(12, 1.6)], o)]);
  } else if (kind === 'flagellin') {
    paint(() => [[
      part('d2', 'b', [[-3, -17], [-4.6, -24], [-2, -31.6], [4.4, -36.6], [12, -36], [16, -31], [14.4, -25.4], [8.6, -21], [7.6, -15.6], [2, -14]], { depth: 2.6 }),
      part('d1', 'a', [[-9, 1], [-8.4, -8], [-8.8, -15], [-5, -19.6], [2, -20], [7.6, -17.4], [8.8, -9], [9.2, 0.4], [7, 6], [0.4, 9.2], [-6.4, 6.6]], { depth: 2.8, lines: ['M-4.4,-16.6C-5.6,-8 -4,-1 -4.6,4.8', 'M0.8,-17.6C-0.4,-9 1.4,-2 0.4,6.8', 'M5.2,-15.4C4.4,-8 5.8,-2 4.8,5'] }),
    ]]);
  } else if (kind === 'dna') {
    duplex(f, [[-17.5, 5], [17.5, 5]], { set, k, amp: 5, period: 18.5, ph: 0.9 });
  } else if (kind === 'ssrna') {
    const base = (x, y, a, i, w = 4.4, h = 6.6) => part(`b${i}`, 'b', F.roundedD([[-w / 2, -0.6], [w / 2, -0.6], [w / 2 - 0.4, h], [-w / 2 + 0.4, h]].map(([u, v]) => at(x, y, a, u, v, 1)), 1.5), { depth: 1 });
    paint(() => [[
      ...[-15, -5, 5, 15].map((x, i) => base(x, -1.4, [4, -3, 3, -4][i], i)), base(22.4, -11, -40, 4, 4, 6), base(29, -18.6, -78, 5, 4, 6), base(26.4, -28, -140, 6, 4, 6),
    ]]);
    F.put(f, PT.ropes([{ d: 'M-21,-5C-17,-1.4 -13,-0.8 -10,-2.2S-3,-3 0,-2S7,-0.6 10,-2S17,-4.6 20,-9S28.4,-13 29,-20S24,-29 18,-31', set, w: 3 }], o));
  } else if (kind === 'dsrna') {
    duplex(f, [[-9.4, 4.4], [16.6, 4.4]], { set, k, amp: 4.6, period: 15.5, ph: 1.2, w: 3 });
    phosphates(f, o, set, [[-10.6, 1.4], [-13.6, 5.4], [-14, 10.6]]);
  } else if (kind === 'atp') {
    paint(() => [[
      ...[[15.6, -26.4], [12, -21.8], [8.4, -17.2]].map(([x, y], i) => part(`p${i}`, 'b', F.circleD(x, y, 2.7), { depth: 0.9 })),
      part('ri', 'a', F.roundedD(ringPts(5, 4.6, 3.2, -11.8, -70), 1.3), { depth: 1.4 }),
      part('a5', 'a', F.roundedD(ringPts(5, 5.2, 0.6, -4, 90), 1.3), { depth: 1.5 }), part('a6', 'a', F.roundedD(ringPts(6, 5.8, -0.2, 2.8, 0), 1.4), { depth: 1.9 }),
    ]]);
  } else if (kind === 'crystal') {
    for (const [a, l, w, dx, dy] of [[-17, 19, 3.2, -3, 2.4], [13, 23, 3.4, 2, 1.6], [0, 31, 4.2, 0, -0.6]]) {
      const n = g(f, { transform: `translate(${dx} ${dy}) rotate(${a})` }), e = 0.24 * l, tip = [[-l, 0.2], [-l + e, -w], [l - e * 0.8, -w], [l, -0.2]], foot = [[l - e, w], [-l + e * 0.7, w]];
      el('path', { d: polyD([...tip, ...foot], true), fill: INK.pen, stroke: INK.pen, 'stroke-width': fx(1.9 / k), 'stroke-linejoin': 'round' }, n);
      el('path', { d: polyD([...tip, ...foot], true), fill: set.deep }, n);
      el('path', { d: polyD([[-l, 0.2], [-l + e, -w], [l - e * 0.8, -w], [l, -0.2], [l - e, w * 0.12], [-l + e * 0.8, w * 0.12]], true), fill: set.base }, n);
      el('path', { d: `M${fx(-l + e * 1.1)},${fx(-w * 0.55)}H${fx(l * 0.35)}`, fill: 'none', stroke: set.paper, 'stroke-width': fx(1.2 / k), 'stroke-linecap': 'round' }, n);
    }
  }
  return f;
}
/** the three phosphates on a viral strand's end: small, paler than the strand */
function phosphates(p, o, set, pts) {
  F.put(p, PT.ropes([{ d: `M${pts.map((q) => q.join(',')).join('L')}`, set, w: 1.6 }], o) + PT.paintParts(pts.map(([x, y], i) => part(`ph${fx(x)}/${fx(y)}/${i}`, 'c', F.circleD(x, y, 2.7), { depth: 0.9 })), { ...o, tones: () => pale(set, 0.62) }));
}
/** a free token at (x, y), turned by ang */
function token(p, { x, y, kind, from = 'bact', ang = 0, k = K }) {
  const f = g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)}) scale(${fx(k)})` });
  tokenLocal(f, kind, from, { k, rot: ang });
  return f;
}
/** a length of loose DNA (len px) on a gentle bend about (x, y) */
function strand(p, { x, y, len = 60, ang = 0, bend = 10, from = 'bact', k = K }) {
  const f = g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)})` });
  duplex(f, [[-len / 2, bend * 0.6], [-len / 6, -bend * 0.4], [len / 6, -bend * 0.4], [len / 2, bend * 0.6]], { set: FROM[from], amp: 5 * k, period: 18.5 * k });
  return f;
}
/** a piece of double-stranded RNA free in the cytoplasm, three phosphates on one end */
function dsPiece(p, { x, y, ang = 0, k = K }) {
  const f = g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)}) scale(${fx(k)})` });
  duplex(f, [[-15, 1.6], [-5, -0.8], [6, -0.8], [17, 1.6]], { set: FROM.virus, k, amp: 4.6, period: 15.5, ph: 1.2, w: 3 });
  phosphates(f, bench('pr/ds', k, { a: FROM.virus }, { rot: ang }), FROM.virus, [[-16.4, -1], [-19.6, 3], [-20.2, 8.2]]);
  return f;
}

// the recesses of the Toll-like receptors, as [x, depth] across the mouth: three slots with a ridge between each two,
// for the tails of lipid A; one round cup; four dimples, a base in each; a flat trough
const cup = (c, w, d, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * w, Math.sin(a) * d]; });
const slot = (c) => [[-4.4, 1.6], [-3.9, 8], [-2.8, 12.4], [0, 13.8], [2.8, 12.4], [3.9, 8], [4.4, 1.6]].map(([u, d]) => [c + u, d]);
const SEAT = {
  lps: [[-18.4, 0], ...slot(-12), [-6, 0.4], ...slot(0), [6, 0.4], ...slot(12), [18.4, 0]],
  flagellin: cup(0, 10.4, 11.6),
  ssrna: [-15, -5, 5, 15].flatMap((c, i) => cup(c, 5, 7.6, 10).slice(i ? 1 : 0)),
  dna: [[-18.4, 0], [-17.6, 6], [-16.4, 10.4], [-14, 12], [14, 12], [16.4, 10.4], [17.6, 6], [18.4, 0]],
};
/** a Toll-like receptor with its SEAT, the seat's edge drawn firm, so that the shape each one is cut to reads while it is empty */
function receptor(p, { x, y, ang, prof, th, emph, ...o }) {
  const s = F.tlr(p, { x, y, ang, k: K, prof: SEAT[prof], th, emph, ...o }), f = g(s.grp, { transform: `translate(${fx(s.recess[0])} ${fx(s.recess[1])}) rotate(${fx(ang)}) scale(${fx(K)})` });
  el('path', { d: polyD(SEAT[prof]), fill: 'none', stroke: emph === REST ? mix(INK.pen, F.MOL.sensor.core, 0.45) : INK.pen, 'stroke-width': fx((emph === REST ? 1.9 : 1.5) / K), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, f);
  return s;
}

// the channel's near subunit, right half: the domains outside (the mouth that holds ATP between them) and the part inside
const P2X = {
  body: [[5.8, 1.4], [5, -11], [6.4, -21.6], [12, -26], [18.4, -27.2], [23.6, -24], [30.4, -29], [34.8, -24.4], [33.4, -15], [26, -7], [17, -2.2], [12, 1.8]],
  head: [[6.2, -20.6], [7.6, -33], [12.6, -41.6], [20, -43], [24.8, -38.4], [19.8, -32.8], [18.4, -27.6], [13, -22.6]],
  foot: [[6.6, 2.4], [11, 0.4], [18.6, 1], [23.2, 5.6], [21.6, 12.6], [14.6, 15.4], [8, 12]],
};
const P2X_SEAT = [27.4, -33.4, 52];   // the ATP's seat on the right half: x, y, turn
/**
 * The ATP-gated channel (P2X7), cut to show its pore: two subunits standing through the membrane, each with a mouth on
 * its shoulder for one ATP, and the third behind them, the pore's far wall. Drawn open; `shut` (units) is how far each
 * half moves in to close it. (x, y): the pore on the membrane's outer face. → { grp, halves: [{ g, sg }], shut }
 */
function channel(p, { x, y, th, set, emph }) {
  const t = th / K, grp = g(p), f = g(grp, { transform: `translate(${fx(x)} ${fx(y)}) scale(${fx(K)})` });
  const tones = { a: set, b: pale(set, 0.24), c: pale(set, 0.6) }, o = bench(`pr/p2x/${fx(t)}`, K, tones, { emph });
  const flip = (P, q) => P.map(([u, v]) => [q * u, v]), low = (P) => P.map(([u, v]) => [u, v + t]);
  F.put(f, PT.paintParts([part('back', 'c', [[-10, t + 9], [-12, t], [-11, -8], [-13, -22], [-9, -34], [0, -38.6], [9, -34], [13, -22], [11, -8], [12, t], [10, t + 9], [0, t + 11]], { depth: 2, lines: [`M-3.6,-30C-2,-16 -4,-4 -3,${fx(t + 6)}`, `M3.4,-31C4.4,-16 2.4,-4 3.4,${fx(t + 6)}`] })], { ...o, lines: true }));
  const halves = [-1, 1].map((q) => {
    const hg = g(f), a = q > 0 ? 'a' : 'b';
    F.put(hg, PT.rods([[q * 8.4, q * 0.8], [q * 14.6, -q * 0.6]], -2, t + 4, 5, tones[a], o) + PT.paintParts([part(`foot${q}`, a, low(flip(P2X.foot, q)), { depth: 2.2 }), part(`body${q}`, a, flip(P2X.body, q), { depth: 3.4 }), part(`head${q}`, a, flip(P2X.head, q), { depth: 2.8 })], o));
    return { g: hg, sg: q };
  });
  return { grp, halves };
}
const P2X_SHUT = 5.4;

/** cGAMP: two nucleotides closed into a ring, hollow, so it never reads as a cytokine dot */
function cgamp(p, { x, y, r = 5 }) {
  const f = g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(-14)` });
  for (const q of [-1, 1]) el('path', { d: F.roundedD(ringPts(6, r * 0.66, q * r * 1.5, -q * r * 0.42, 12), r * 0.2), fill: F.MOL.sensor.base, stroke: INK.pen, 'stroke-width': 1 }, f);
  el('path', { d: F.ellipseD(0, 0, r, r * 0.8), fill: INK.paper, stroke: INK.pen, 'stroke-width': 3.4 }, f);
  el('path', { d: F.ellipseD(0, 0, r, r * 0.8), fill: 'none', stroke: F.MOL.sensor.deep, 'stroke-width': 1.7 }, f);
  for (const q of [-1, 1]) el('circle', { cx: fx(q * r * 0.2), cy: fx(q * r * 0.8), r: fx(r * 0.32), fill: SENSOR.lit, stroke: INK.pen, 'stroke-width': 0.7 }, f);
  return f;
}

// a broken cell's outline and nucleus, about its centre in shares of its radius (clockwise on the page from the left);
// breaks: [middle, width] in degrees; folds: creases run in from the dents; scraps: [u, v, size]
const BROKEN = {
  // trodden flat: a crumpled bag, stove in at the top and creased
  crushed: {
    rim: [[-1.22, 0.12], [-1.16, -0.32], [-0.88, -0.62], [-0.62, -0.62], [-0.5, -0.36], [-0.24, -0.27], [0.06, -0.47], [0.34, -0.5], [0.52, -0.33], [0.78, -0.54], [1.1, -0.46], [1.26, -0.04], [1.12, 0.36], [0.82, 0.42], [0.62, 0.64], [0.18, 0.62], [-0.04, 0.47], [-0.32, 0.6], [-0.74, 0.76], [-1.06, 0.52]],
    breaks: [[-2, 30], [-154, 26], [56, 27]],
    nuclei: [[[-0.62, 0.22], [-0.54, 0.02], [-0.3, -0.06], [0.0, -0.08], [0.26, -0.2], [0.5, -0.12], [0.56, 0.08], [0.36, 0.22], [0.1, 0.24], [-0.16, 0.36], [-0.46, 0.4]]],
    folds: [[-0.54, -0.36, -0.58, -0.12, -0.8, -0.02], [0.54, -0.26, 0.62, -0.06, 0.84, -0.02], [0.8, 0.4, 0.72, 0.26, 0.8, 0.14]],
    scraps: [[1.62, -0.16, 0.1], [1.74, 0.12, 0.06], [-1.16, -0.74, 0.085], [0.56, 0.98, 0.075]],
  },
  // swollen, gone slack and come apart, its nucleus in pieces
  dying: {
    rim: [[-1.1, 0.16], [-0.96, -0.18], [-1.02, -0.5], [-0.68, -0.86], [-0.2, -0.95], [0.2, -0.84], [0.42, -0.6], [0.7, -0.64], [1.0, -0.34], [0.9, 0.04], [1.08, 0.42], [0.84, 0.82], [0.36, 0.84], [-0.04, 1.0], [-0.5, 0.84], [-0.92, 0.6]],
    breaks: [[-8, 32], [98, 26], [-142, 25]],
    nuclei: [[[-0.56, 0.02], [-0.5, -0.3], [-0.2, -0.48], [0.12, -0.42], [0.06, -0.2], [0.16, 0.02], [0.0, 0.16], [0.02, 0.36], [-0.28, 0.4], [-0.5, 0.26]], [[0.28, -0.32], [0.5, -0.2], [0.54, 0.1], [0.36, 0.26], [0.32, 0.04], [0.2, -0.14]], [[0.16, 0.36], [0.36, 0.42], [0.4, 0.58], [0.18, 0.62], [0.08, 0.5]]],
    folds: [[0.4, -0.58, 0.36, -0.46, 0.24, -0.4], [0.86, 0.04, 0.74, 0.12, 0.7, 0.26], [-0.92, -0.18, -0.8, -0.1, -0.74, 0.02]],
    scraps: [[1.5, -0.32, 0.11], [1.7, -0.02, 0.07], [-0.1, 1.42, 0.08], [-1.2, -0.92, 0.09]],
  },
};
/**
 * A cell that has broken open: its membrane parted in several places, the ends sprung outward, the cytoplasm oozing out
 * through each break with a frayed edge, its nucleus spread or in pieces (BROKEN). → { grp, mouths: the middle of each break }
 */
function brokenCell(p, { x, y, r, entity, form, seed = 1 }) {
  const { I } = F, B = BROKEN[form], S = F.cellSet(entity), cy = S.cyt, cn = S.nuc, q = I.rng(seed), up = (P) => P.map(([u, v]) => [u * r, v * r]), grp = g(p), f = g(grp, { transform: `translate(${fx(x)} ${fx(y)})` });
  const rim = I.flat(I.spline(up(B.rim), true, 0.5), 10), n = rim.length, deg = ([u, v]) => Math.atan2(v, u) / D2R, far = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  const brk = rim.map((c) => B.breaks.findIndex(([a, w]) => far(deg(c), a) < w / 2)), i0 = brk.findIndex((b, i) => b < 0 && brk[(i + n - 1) % n] >= 0), runs = [];
  for (let i = 0; i < n; i++) { const j = (i0 + i) % n; if (!i || brk[j] !== runs[runs.length - 1].b) runs.push({ b: brk[j], pts: [] }); runs[runs.length - 1].pts.push(rim[j]); }
  // through each break the cytoplasm stands out in short uneven swells
  const mouths = [], ooze = runs.map((R, i) => {
    if (R.b < 0) return null;
    const A = runs[(i + runs.length - 1) % runs.length].pts.slice(-1)[0], C = runs[(i + 1) % runs.length].pts[0], l = Math.hypot(C[0] - A[0], C[1] - A[1]), nx = (C[1] - A[1]) / l, ny = -(C[0] - A[0]) / l, side = Math.sign(nx * A[0] + ny * A[1]) || 1;
    mouths[R.b] = [x + (A[0] + C[0]) / 2, y + (A[1] + C[1]) / 2];
    return I.flat(I.spline([A, ...[[0.07, 0.12], [0.17, 0.23], [0.28, 0.17], [0.38, 0.32], [0.5, 0.36], [0.6, 0.26], [0.7, 0.33], [0.83, 0.24], [0.94, 0.08]].map(([t, h]) => { const o = side * h * (0.88 + q() * 0.24) * Math.min(l, r * 0.62); return [A[0] + (C[0] - A[0]) * t + nx * o, A[1] + (C[1] - A[1]) * t + ny * o]; }), C], false, 0.5), 4);
  });
  const wash = runs.flatMap((R, i) => ooze[i] || R.pts), L = I.LIGHT, pen = F.cellPen(r).w;
  el('path', { d: polyD(wash, true), fill: mix(cy.base, cy.paper, 0.38) }, f);
  // its shade, on the side away from the light, dying out toward each break
  for (const R of runs) if (R.b < 0) {
    const m = R.pts.length, inner = R.pts.map((c, i) => { const a = R.pts[Math.max(0, i - 1)], b = R.pts[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[1] - a[1]) / l, v = -(b[0] - a[0]) / l, s = Math.max(0, -(u * L[0] + v * L[1])), e = Math.min(1, i / (m * 0.3), (m - 1 - i) / (m * 0.3)), d = r * 0.17 * s * s * Math.sin((e * Math.PI) / 2); return [c[0] - u * d, c[1] - v * d]; });
    el('path', { d: polyD([...R.pts, ...inner.reverse()], true), fill: cy.deep, opacity: 0.42 }, f);
  }
  const nuclei = B.nuclei.map((P) => I.spline(up(P), true, 0.42)), nPts = nuclei.map((c) => I.flat(c, 5));
  if (r > 30) el('path', { d: I.stipple(I.polyBox(rim), 5.6, (u, v, draw) => (draw < 0.5 && I.edgeDist(rim, u, v) > 3 && nPts.every((N) => I.edgeDist(N, u, v) < -3) ? 0.5 : 0), { seed }), fill: 'none', stroke: mix(cy.core, cy.deep, 0.45), 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: 0.6 }, f);
  const inner = mix(cy.core, INK.pen, 0.4);
  el('path', { d: B.folds.map((c) => { const [a, b, c1, d, e, h] = c.map((v) => fx(v * r)); return `M${a},${b}Q${c1},${d} ${e},${h}`; }).join(''), fill: 'none', stroke: inner, 'stroke-width': fx(pen * 0.5), 'stroke-linecap': 'round' }, f);
  el('path', { d: ooze.filter(Boolean).map((P) => polyD(P)).join(''), fill: 'none', stroke: inner, 'stroke-width': fx(pen * 0.48), 'stroke-linejoin': 'round' }, f);
  // the nucleus: paler than a living one's, its chromatin in unlike clumps against an envelope that is broken too
  const lost = (hex, k) => mix(hex, cy.base, k);
  nuclei.forEach((c, i) => {
    const N = nPts[i], [bx0, by0, bx1, by1] = I.polyBox(N), size = Math.min(bx1 - bx0, by1 - by0), d = I.toD(c, 1), id = F.uid(p, 'bn');
    el('path', { d, fill: lost(cn.base, 0.26) }, f);
    el('path', { d: I.halfTone([c], L, size * 0.24), 'fill-rule': 'evenodd', fill: lost(cn.deep, 0.2), opacity: 0.6 }, f);
    let clump = '';
    for (let j = 0; j < N.length; j += Math.round(N.length / (i ? 3 : 7) * (0.7 + q() * 0.6))) { const [u, v] = N[j], mx = (bx0 + bx1) / 2, my = (by0 + by1) / 2, w = size * (0.13 + q() * 0.13), t = 0.2 + q() * 0.16; clump += ptsD(ringPts(6, w, u + (mx - u) * t, v + (my - v) * t, q() * 60).map(([a, b]) => [a + (q() - 0.5) * w * 0.7, b + (q() - 0.5) * w * 0.7])); }
    el('path', { d }, el('clipPath', { id }, f));
    el('path', { d: clump, fill: lost(cn.core, 0.1), opacity: 0.4, 'clip-path': `url(#${id})` }, f);
    el('path', { d, fill: 'none', stroke: mix(cn.core, INK.pen, 0.3), 'stroke-width': r > 48 ? 1.2 : 1, 'stroke-linecap': 'round', 'stroke-dasharray': `${fx(r * 0.46)} ${fx(r * 0.09)} ${fx(r * 0.2)} ${fx(r * 0.07)} ${fx(r * 0.33)} ${fx(r * 0.12)}` }, f);
  });
  // the membrane, its cut ends sprung a little outward
  for (const R of runs) if (R.b < 0) {
    const P = R.pts.filter((_, i, a) => i % 4 === 0 || i === a.length - 1), out = (e, b, l, s) => { const d = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1, u = (e[0] - b[0]) / d, v = (e[1] - b[1]) / d, m = Math.hypot(...e); return [1, 2].map((j) => [e[0] + l * j * (u * (1 - s * j) + (e[0] / m) * s * j), e[1] + l * j * (v * (1 - s * j) + (e[1] / m) * s * j)]); };
    const a = out(P[0], P[1], r * (0.05 + q() * 0.04), 0.2), z = out(P[P.length - 1], P[P.length - 2], r * (0.05 + q() * 0.04), 0.2);
    el('path', { d: I.stroke(I.spline([...a.reverse(), ...P, ...z], false, 0.5), pen, pen, L, 1), fill: INK.pen, class: 'fk-pen' }, f);
  }
  B.scraps.forEach(([u, v, s], i) => F.cellDebris(grp, { x: x + u * r, y: y + v * r, r: Math.max(2, s * r), entity, seed: seed + i * 3 }));
  let grains = '';
  for (const [a, w] of B.breaks) for (let i = 0; i < 5; i++) { const t = (a + (q() - 0.5) * w * 1.3) * D2R, c = rim.reduce((m, e) => (far(deg(e), t / D2R) < far(deg(m), t / D2R) ? e : m)), l = Math.hypot(...c) + r * (0.3 + q() * 0.4); grains += F.circleD(Math.cos(t) * l, Math.sin(t) * l, r * (0.016 + q() * 0.018)); }
  el('path', { d: grains, fill: mix(cy.deep, cy.core, 0.4) }, f);
  return { grp, mouths };
}

/**
 * The endosome at the plasma membrane's own scale: its lumen, and its membrane whole and (with `open`) broken. Its
 * outline is a little uneven. open 'torn': a wide breach, tw degrees about `tear`, its lips turned out; 'leaky': a gap
 * not much wider than the strand of DNA that slips through it. rim(deg): the outline's radius there.
 */
function vesicle(p, { cx, cy, r, th, tear, open }) {
  const t = F.membraneTone('macrophage', 'subject'), rim = (deg) => { const a = deg * D2R; return r * (1 + 0.018 * Math.sin(2 * a + 0.9) + 0.012 * Math.sin(3 * a + 2.1)); };
  const grp = g(p), line = (a0, a1, rf) => { const n = Math.round(Math.abs(a1 - a0) / 4); return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return F.polar(cx, cy, rf(a), a); }); };
  const all = line(0, 356, rim);
  const lumen = el('path', { d: ptsD(all), fill: mix(MAC.wash, INK.paper, 0.62), class: 'fk-ground' }, grp);
  const whole = g(grp), torn = open ? g(grp) : null;
  F.membranePath(whole, all, th, t, { level: 'bands', closed: true });
  const out = { grp, lumen, whole, torn, cx, cy, r, rim, gap: F.polar(cx, cy, rim(tear), tear) };
  if (!open) return out;
  // broken: the outline from lip to lip, each lip turned out (a leak's hardly) and its cut end rounded off
  const wide = open === 'torn', tw = wide ? 38 : (th + 17 * K + 4) / r / D2R, turn = wide ? 0.42 : 0.14, by = wide ? 6 : 2;
  const a0 = tear + tw / 2, a1 = tear + 360 - tw / 2, lift = (a) => { const d = Math.min(a - a0, a1 - a); return rim(a) + th * turn * Math.exp(-((d / (wide ? 9 : 5)) ** 2)); };
  el('path', { d: `${polyD(line(tear - tw / 2 - by, tear + tw / 2 + by, (a) => rim(a) + th * (turn - 0.02)))}Z`, fill: mix(MAC.wash, INK.paper, 0.62), class: 'fk-ground' }, torn);
  const m = F.membranePath(torn, line(a0, a1, lift), th, t, { level: 'bands' }), [L, R] = m.faces;
  for (const [u, v] of [[L[0], R[0]], [R[R.length - 1], L[L.length - 1]]]) el('path', { d: `M${fx(u[0])},${fx(u[1])}A${fx(th / 2)},${fx(th / 2)} 0 0 0 ${fx(v[0])},${fx(v[1])}`, fill: t.leaf, stroke: t.line, 'stroke-width': 0.9 }, torn);
  return { ...out, lip: F.polar(cx, cy, lift(a0), a0) };
}

/** a flattened sac of the ER at the plasma membrane's own scale, ribosomes on it, bare round x = `bare`. y: its upper face. */
function cisterna(p, { x0, x1, y, th, lumen, bare = null, seed = 1 }) {
  const t = F.membraneTone('macrophage', 'context'), h = (lumen + th) / 2, yc = y + th / 2 + h, grp = g(p), q = F.rng(seed * 13 + 5);
  const wave = (x) => (bare == null ? 1 : Math.min(1, Math.abs(x - bare) / 60)) * 3 * Math.sin((x - x0) / 34 + seed), run = [];
  for (let x = x0 + h; x <= x1 - h; x += 8) run.push(x);
  const arc = (cx, dy, a0) => Array.from({ length: 7 }, (_, i) => F.polar(cx, yc + dy, h, a0 + ((i + 1) * 180) / 8));
  const pts = [...run.map((x) => [x, yc - h + wave(x)]), ...arc(run[run.length - 1], wave(run[run.length - 1]), -90), ...run.slice().reverse().map((x) => [x, yc + h + wave(x)]), ...arc(run[0], wave(run[0]), 90)];
  el('path', { d: polyD(pts, true), fill: mix(MAC.wash, INK.paper, 0.5), class: 'fk-ground' }, grp);
  F.membranePath(grp, pts, th, t, { level: 'bands', closed: true });
  let big = '', small = '';
  for (let x = x0 + h; x < x1 - h * 0.6; x += 14 + q() * 6) for (const s of [-1, 1]) {
    if (s < 0 && bare != null && Math.abs(x - bare) < 48 * K) continue;
    const ry = yc + s * (h + th / 2) + wave(x);
    big += F.circleD(x, ry + s * 2.6, 3.1); small += F.circleD(x + 1, ry + s * 6.4, 2.2);
  }
  const R = { fill: mix(MAC.nuc, INK.plate, 0.42), stroke: mix(MAC.line, INK.plate, 0.35), 'stroke-width': 0.7 };
  el('path', { d: small, ...R }, grp); el('path', { d: big, ...R }, grp);
  return { grp };
}

/** the nucleus's edge in the window's corner: its envelope and pores, chromatin along it, and the cell's own DNA wound on its spools */
function nucleusEdge(p, dna, { x, y, r, own, win }) {
  const a1 = 270 - Math.max(0, Math.asin(Math.min(1, Math.max(0, (x - win.w) / r))) / D2R) + 4, a0 = 180 + Math.max(0, Math.asin(Math.min(1, Math.max(0, (y - win.h) / r))) / D2R) - 4;
  el('circle', { cx: x, cy: y, r, fill: mix(MAC.nuc, INK.plate, 0.66), class: 'fk-ground' }, p);
  const q = F.rng(11), dark = mix(MAC.nuc, INK.plate, 0.5);
  for (let a = a0; a < a1; a += 17 + q() * 6) { const [u, v] = F.polar(x, y, r - 12 - q() * 5, a), s = 9 + q() * 8; el('path', { d: ptsD(ringPts(7, s, u, v, q() * 90).map(([b, c]) => [b + (q() - 0.5) * 6, c + (q() - 0.5) * 6])), fill: dark, class: 'fk-ground' }, p); }
  F.nuclearEnvelope(p, { cx: x, cy: y, r, a0, a1, th: 15 * Math.max(0.9, K), side: 1, pores: [a0 + (a1 - a0) * 0.3, a0 + (a1 - a0) * 0.74], entity: 'macrophage', emph: 'context', ribosomes: false });
  // the cell's own DNA: a strand that winds on and off its spools
  const k = Math.max(0.86, K * 0.9), depth = 44 * k, P = (f, d) => F.polar(x, y, r - depth - d, own[0] + (own[1] - own[0]) * f);
  // (no further than the window shows, so that its name's ring stays round what is seen)
  const seen = Array.from({ length: 33 }, (_, i) => -0.3 + i * 0.05).filter((f) => { const [u, v] = P(f, 0); return u < win.w + 2 && v < win.h + 2; });
  duplex(dna, seen.filter((_, i) => i % 4 === 0 || i === seen.length - 1).map((f) => P(f, 6 * Math.sin(f * 11 + 1.8))), { set: FROM.own, amp: 3.6 * k, period: 13.5 * k });
  for (const [f, d, a] of [[0.14, 4, -30], [0.52, 1, 12], [0.88, 3, 40]]) {
    const [u, v] = P(f, d), s = 9.4 * k;
    if (u + s * 0.4 > win.w || v + s * 0.4 > win.h) continue;
    const f2 = g(dna, { transform: `translate(${fx(u)} ${fx(v)}) rotate(${a})` });
    F.solid(f2, F.ellipseD(0, 0, s, s * 0.86), { lit: pale(FROM.own, 0.62).base, sh: pale(FROM.own, 0.5).deep, line: FROM.own.core, ink: INK.pen }, { size: 2 * s, line: true, lw: 1, rot: a });
    for (const o of [-0.36, 0.3]) for (const [c, w] of [[INK.pen, 5.4 * k], [FROM.own.base, 3.6 * k]]) el('path', { d: `M${fx(-s * 0.98)},${fx(s * (o + 0.16))}Q0,${fx(s * (o - 0.34))} ${fx(s * 0.98)},${fx(s * (o + 0.06))}`, fill: 'none', stroke: c, 'stroke-width': fx(w), 'stroke-linecap': 'butt' }, f2);
  }
  // the ring that names the DNA, kept inside the window (the kit adds 5 px to its radius)
  const rr = 24 * k, [mx, my] = P(0.5, 0);
  return { mid: P(0.5, 0), ring: [Math.min(mx, win.w - rr - 9), Math.min(my, win.h - rr - 9), rr] };
}

/** the sugar chains of the LPS in a rod-shaped bacterium's outer wall, standing off it all round (drawn under it) */
function sugarCoat(p, { x, y, len, w, ang, k }) {
  const L = len / 2, W = w / 2, S = L - W, per = 4 * S + 2 * Math.PI * W, step = 6.2 * k, n = Math.round(per / step), h = 7.5 * k, c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), q = F.rng(5);
  let d = '', beads = '';
  for (let i = 0; i < n; i++) {
    let u = (i / n) * per, px, py, nx, ny;
    if (u < 2 * S) { px = -S + u; py = -W; nx = 0; ny = -1; } else if ((u -= 2 * S) < Math.PI * W) { const a = -Math.PI / 2 + u / W; nx = Math.cos(a); ny = Math.sin(a); px = S + nx * W; py = ny * W; } else if ((u -= Math.PI * W) < 2 * S) { px = S - u; py = W; nx = 0; ny = 1; } else { const a = Math.PI / 2 + (u - 2 * S) / W; nx = Math.cos(a); ny = Math.sin(a); px = -S + nx * W; py = ny * W; }
    if (px < -L + W * 0.16) continue;   // (the tail's root)
    const l = h * (0.75 + q() * 0.4), lean = (q() - 0.5) * 3 * k, A = [px, py], B = [px + nx * l * 0.55 - ny * lean, py + ny * l * 0.55 + nx * lean], C = [px + nx * l + ny * lean * 0.4, py + ny * l - nx * lean * 0.4], m = ([a, b]) => [x + a * c - b * s, y + a * s + b * c];
    d += polyD([A, B, C].map(m)); const e = m(C); beads += F.circleD(e[0], e[1], 1.5 * k);
  }
  el('path', { d, fill: 'none', stroke: FROM.bact.deep, 'stroke-width': fx(1.2 * k), 'stroke-linejoin': 'round' }, p);
  el('path', { d: beads, fill: FROM.bact.deep }, p);
}

/** a virus opened in the endosome: its envelope and its shell parted on the side of ang, the strand it held running out */
function openedVirus(p, { x, y, r, ang }) {
  const t = tone('virus', 'context'), f = g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)})` }), arc = (rr, a0, a1) => { const n = 24; return polyD(Array.from({ length: n + 1 }, (_, i) => F.polar(0, 0, rr, a0 + ((a1 - a0) * i) / n))); };
  for (let i = 0; i < 9; i++) { const a = 52 + i * 32, [u, v] = F.polar(0, 0, r, a), [b, c] = F.polar(0, 0, r * 1.3, a); el('path', { d: `M${fx(u)},${fx(v)}L${fx(b)},${fx(c)}`, stroke: t.line, 'stroke-width': fx(r * 0.07) }, f); el('circle', { cx: fx(b), cy: fx(c), r: fx(r * 0.1), fill: t.nuc, stroke: t.line, 'stroke-width': 0.8 }, f); }
  el('path', { d: `${arc(r, 40, 320)}Z`, fill: mix(t.wash, INK.paper, 0.3) }, f);
  for (const [c, w] of [[t.ink, r * 0.17 + 1.8], [t.lit, r * 0.17]]) el('path', { d: arc(r, 40, 320), fill: 'none', stroke: c, 'stroke-width': fx(w), 'stroke-linecap': 'round' }, f);
  // the shell: two halves swung apart about their far edge
  const hex = ringPts(6, r * 0.66, 0, 0, 0), zig = [[r * 0.62, 0], [r * 0.3, r * 0.1], [r * 0.02, -r * 0.08], [-r * 0.3, r * 0.07], [-r * 0.66, 0]];
  for (const q of [-1, 1]) {
    const h = g(f, { transform: `rotate(${q * 17} ${fx(-r * 0.6)} 0)` }), side = q > 0 ? [hex[1], hex[2]] : [hex[5], hex[4]], P = [zig[0], ...side, ...zig.slice().reverse().slice(0, 4)];
    F.solid(h, polyD(P, true), { lit: t.nuc, sh: t.nucSh, line: t.line, ink: t.ink }, { size: r * 0.7, line: true, lw: 1.1, rot: ang + q * 17 });
    el('path', { d: polyD([side[0], zig[1], side[1], zig[3]]), fill: 'none', stroke: t.line, 'stroke-width': 0.7, opacity: 0.8 }, h);
  }
  return f;
}

// ================================================================== geometry per layout
// window-local positions (P), the context macrophage, the readout block and the suspects' places
// (sus: bact [x, y, len, w], virus [x, y, r], cell [x, y, r] where body cells touch and drift back,
// crushed [x, y, r]; bits: the molecules the bacterium sheds, [x, y, turn]); surface badges sit beside
// the heads, or under the membrane on phones (below)
function geom(name) {
  if (name === 'desktop') {
    return {
      name, compact: false, below: false,
      win: { x: 272, y: 70, w: 864, h: 634 },
      mac: { x: 128, y: 126, r: 66, ring: 0, rr: 13, lab: { x: 22, y: 240 }, gloss: 'its edge, magnified' },
      read: { mode: 'column', x: 22, y: 300, gloss: true, end: 222 },
      sus: { bact: [222, 60, 226, 60], virus: [234, 92, 52], cell: [234, 88, 58], crushed: [86, 94, 58] },
      bits: { lps: [[34, 100, 58], [32, 156, 196]], fla: [[404, 100, 60], [452, 98, 104]] },
      P: { MY: 246, TH: 22, K: 1.32, s1: 100, s2: 350, s3: 604, endo: [200, 478, 140], e4: 206, e5: 298, tear: -8, cry: [310, 456, -13, 1.25], out: [386, 484, 14], s8: [534, 360], s7: [706, 464], s6: [794, 394], er: [548, 780, 570], st: 616, nuc: [916, 736, 222], own: [216, 246],
        cytoCaps: [404, 288], outCaps: [848, 28, 'end'] },
    };
  }
  if (name === 'tablet') {
    return {
      name, compact: false, below: false,
      win: { x: 8, y: 118, w: 584, h: 520 },
      mac: { x: 56, y: 52, r: 36, ring: 90, rr: 11, lab: { x: 104, y: 46 }, gloss: 'its edge, magnified below' },
      read: { mode: 'split', x: 20, y: 668, gloss: false, x2: 246, x3: 436, list: [20, 212, 404], end: 592 },
      sus: { bact: [166, 42, 172, 46], virus: [156, 68, 38], cell: [156, 66, 42], crushed: [60, 70, 42] },
      bits: { lps: [[34, 84, 58]], fla: [[316, 84, 76]] },
      P: { MY: 190, TH: 18, K: 1.02, s1: 88, s2: 230, s3: 384, endo: [148, 384, 104], e4: 208, e5: 307, tear: -10, cry: [232, 366, -14, 1.1], out: [298, 380, 12], s8: [345, 288], s7: [512, 412], s6: [528, 302], er: [392, 560, 458], st: 452, nuc: [670, 604, 200], own: [214, 238],
        cytoCaps: [262, 224], outCaps: [570, 26, 'end'] },
    };
  }
  return {
    name, compact: true, below: true,
    win: { x: 6, y: 104, w: 316, h: 600 },
    mac: { x: 40, y: 50, r: 30, ring: 90, rr: 10, lab: { x: 80, y: 44 }, gloss: 'its edge, magnified' },
    read: { mode: 'stack', x: 12, y: 726, gloss: false, x2: 212, list: [12, 178], end: 318 },
    sus: { bact: [124, 60, 146, 40], virus: [118, 68, 34], cell: [106, 70, 38], crushed: [54, 67, 38] },
    bits: { lps: [], fla: [[234, 84, 58]] },
    P: { MY: 194, TH: 16, K: 0.9, s1: 40, s2: 146, s3: 256, endo: [118, 372, 90], e4: 208, e5: 300, tear: -12, cry: [195, 362, -12, 0.95], out: [255, 352, -8], s8: [264, 288], s7: [228, 512], s6: [270, 418], er: [18, 236, 556], st: 142, nuc: [370, 664, 145], own: [214, 244],
      cytoCaps: [12, 252], outCaps: [306, 22, 'end'] },
  };
}

// label spots per scene and layout, window-local: [x, y, anchor, gloss] (gloss: null keeps the
// label's own, an array replaces it), then its name, its leader's bends and its leader's start; a missing key leaves the label out on that layout
const SPOT = {
  desktop: {
    bacterium: { sus: [492, 76], lps: [160, 132], fla: [420, 158], swal: [372, 566], dna: [388, 500] },
    virus: { sus: [338, 60], ss: [384, 484], opened: [372, 566], ds: [652, 284] },
    crushed: { sus: [160, 30], atp: [742, 72], cry: [742, 134], k: [644, 306], tear: [372, 566], dna: [440, 502] },
    healthy: { sus: [338, 48], empty: [424, 150], own: [752, 482, null, null, null, null, [762, 508]] },
    cancer: { sus: [338, 48], empty: [424, 150], own: [752, 482, null, null, null, null, [762, 508]] },
    rupture: { sus: [338, 38], atp: [742, 72], k: [644, 306], leak: [372, 566], dna: [440, 502] },
  },
  tablet: {
    bacterium: { sus: [372, 66], lps: [122, 98], fla: [266, 116], swal: [274, 424, null, ['broken open in', 'an endosome']], dna: [274, 372] },
    virus: { sus: [234, 50], ss: [274, 372], opened: [274, 428], ds: [428, 213] },
    crushed: { sus: [112, 24], atp: [478, 66], cry: [466, 112], k: [412, 244], tear: [274, 432, null, ['by a swallowed', 'crystal']], dna: [332, 368] },
    healthy: { sus: [234, 44], empty: [290, 108], own: [574, 346, 'end'] },
    cancer: { sus: [234, 44], empty: [290, 108], own: [574, 346, 'end'] },
    rupture: { sus: [234, 40], atp: [478, 66], k: [412, 244], leak: [274, 432], dna: [320, 394] },
  },
  compact: {
    bacterium: { lps: [66, 120, null, []], fla: [182, 122, null, []], swal: [10, 494, null, ['broken open'], null, null, [48, 480]], dna: [215, 347, null, []] },
    virus: { sus: [190, 34], ss: [10, 494, null, ['single strand'], null, null, [50, 480]], ds: [224, 354, null, ['double strand']] },
    crushed: { atp: [10, 123, null, []], cry: [96, 22, null, []], k: [146, 246], tear: [10, 494], dna: [212, 460, null, []] },
    healthy: { sus: [184, 46, null, ['touches, then', 'drifts back']], empty: [176, 108, null, ['nothing here fits one'], 'Recesses empty'] },
    cancer: { sus: [184, 46, null, ['touches, then', 'drifts back']], empty: [176, 108, null, ['nothing here fits one'], 'Recesses empty'] },
    rupture: { sus: [176, 46, null, ['spills ATP', 'and DNA']], atp: [10, 123, null, []], k: [146, 246], leak: [10, 494], dna: [212, 460, null, []] },
  },
};

// ================================================================== CSS (scoped)
const CSS = `
[data-figure="${ID}"] .pr-tray { margin: 0 0 var(--s-4); }
[data-figure="${ID}"] .pr-tray .chip { font-size: var(--text-xs); }
[data-figure="${ID}"] .pr-rows { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 0.45rem 1rem; margin: 0; }
[data-figure="${ID}"] .pr-rows dt { padding-top: 0.2rem; font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 650; letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--ink-3); }
[data-figure="${ID}"] .pr-rows dd { margin: 0; color: var(--ink); }
[data-figure="${ID}"] .pr-tokens { display: flex; flex-wrap: wrap; gap: 0.3rem 0.9rem; margin: 0.4rem 0 0; padding: 0; list-style: none; font-family: var(--font-ui); font-size: var(--text-2xs); color: var(--ink-2); }
[data-figure="${ID}"] .pr-tokens li { display: inline-flex; align-items: center; gap: 0.4rem; }
[data-figure="${ID}"] .pr-tokens svg { width: 2.1rem; height: 1.5rem; border-radius: 4px; background: var(--fk-plate); box-shadow: inset 0 0 0 1px var(--rule); flex-shrink: 0; }
[data-figure="${ID}"] .pr-more { margin-top: 0.9em; }
[data-figure="${ID}"] .pr-legend { flex: 1 1 100%; display: grid; gap: 0.75rem; font-family: var(--font-ui); }
[data-figure="${ID}"] .pr-legend__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 1rem; }
[data-figure="${ID}"] .pr-h { margin: 0; font-size: var(--text-2xs); font-weight: 650; letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--ink-3); }
[data-figure="${ID}"] .pr-groups { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.6rem 1.4rem; }
[data-figure="${ID}"] .pr-group ol { list-style: none; margin: 0.35rem 0 0; padding: 0; display: grid; gap: 0.3rem; }
[data-figure="${ID}"] .pr-group li { display: flex; align-items: baseline; gap: 0.5rem; font-size: var(--text-xs); line-height: 1.35; color: var(--ink-2); }
[data-figure="${ID}"] .pr-num { flex-shrink: 0; display: inline-grid; place-items: center; width: 1.35rem; height: 1.35rem; border-radius: 50%;
  border: 1.5px solid var(--rule-strong); font-size: 0.75rem; font-weight: 700; color: var(--ink-2); font-variant-numeric: tabular-nums;
  transform: translateY(0.12rem); transition: background-color .3s, border-color .3s, color .3s; }
[data-figure="${ID}"] .pr-group li.is-lit { color: var(--ink); font-weight: 600; }
[data-figure="${ID}"] .pr-group li.is-lit .pr-num { background: var(--pr-ink); border-color: var(--pr-ink); color: var(--pr-on); }
[data-figure="${ID}"] .pr-mol { display: none; font-weight: 450; color: var(--ink-3); }
[data-figure="${ID}"] .pr-legend.show-mol .pr-mol { display: inline; }
[data-figure="${ID}"] .pr-note { display: none; margin: 0; max-width: 62ch; font-size: var(--text-2xs); line-height: 1.5; color: var(--ink-3); }
[data-figure="${ID}"] .pr-legend.show-mol .pr-note { display: block; }
[data-figure="${ID}"] .pr-key { display: flex; flex-wrap: wrap; gap: 0.35rem 1.4rem; margin: 0.35rem 0 0; padding: 0; list-style: none; font-size: var(--text-xs); color: var(--ink-2); }
[data-figure="${ID}"] .pr-key li { display: inline-flex; align-items: center; gap: 0.45rem; }
[data-figure="${ID}"] .pr-key svg { width: 1.1rem; height: 1.1rem; flex-shrink: 0; }
@container fig (max-width: 759.98px) { [data-figure="${ID}"] .pr-groups { grid-template-columns: minmax(0, 1fr); } }
[data-figure="${ID}"] .fk-svg .pr-labs { transition: opacity 0.2s; }
[data-figure="${ID}"] .fk-svg .pr-labs.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] :is(.pr-num, .fk-svg .pr-labs) { transition: none; } }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ================================================================== the figure
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap, h } = ctx;
  ctx.tag('Not to scale');
  ctx.tag('Illustrative');

  const S = { scene: 'idle', current: null, ruptured: false, mol: false };
  let st = null, E = null, tl = null, leaving = null;
  // one tracker for the figure's lifetime: the runtime pauses and resumes whichever scene is current
  ctx.track({ pause() { tl?.pause(); }, resume() { tl?.resume(); }, stop() { tl?.kill(); tl = null; } });

  // ---------------------------------------------------------------- names
  const names = F.namer(ctx, { order: () => ORDER(S.scene), onChange: (rec) => E?.lbl?.classList.toggle('is-off', !!rec),
    // a card lies on no firing sensor or its badge, on nothing such a sensor holds or sends, and not on the readout
    // (a sensor's own output may be covered, and its ring takes that in)
    keepOut: (rec) => [...(E?.keep || []), ...(rec.clear?.() || [])].filter((n) => !(n instanceof Element) || (n !== E.chips[rec.kind] && !n.contains(rec.node) && !rec.node.contains(n))) });
  const nm = (node, kind, name, gloss, fill = INK.type, o = {}) => (node ? names.add(node, { kind, name, gloss, fill, label: typeof name === 'string' ? name : o.label, ...o }) : null);
  // its molecular name, when shown, takes the card's first line of small type; a name too long for the place beside its
  // sensor (SLIM.name) is broken over two lines, which only the gloss can hold
  const nmSensor = (node, n, firing, layout, o = {}) => {
    const cut = SLIM.name[n]?.[layout], own = SLIM[n]?.[layout] || SENSORS[n].gloss;
    return nm(node, firing ? `sensor-${n}` : 'sensor', cut ? () => '' : SENSORS[n].name, () => [...(cut || []).map((q) => [[q, 'fk-name', T.sensor]]), ...(S.mol && SENSORS[n].mol ? [`${SENSORS[n].mol}.`] : []), ...own], T.sensor,
      { label: n === 'S' ? 'STING' : `Sensor ${n}: ${SENSORS[n].name}`, pad: 6, clear: () => E?.clear?.[`sensor-${n}`] || [], ...o });
  };
  const nmToken = (node, kind, fill) => nm(node, 'token', TOKEN_NAMES[kind][0], TOKEN_NAMES[kind][1], fill, { pad: 6 });

  // ---------------------------------------------------------------- a scene's script
  // Every scene is drawn at its end; a script records what to set before it plays (pre) and the
  // tweens that bring it back to the end (run), so a timeline at progress 1 is the drawn state.
  function script() {
    const steps = [];
    const api = {
      appear(els, at0, dur = 0.45, to = 1) {
        for (const e of [].concat(els || [])) if (e) steps.push({ pre: () => F.setAlpha(e, 0), run: (t) => F.fade(t, e, to, at0, dur) });
        return api;
      },
      vanish(els, at0, dur = 0.45) {
        for (const e of [].concat(els || [])) if (e) steps.push({ pre: () => F.setAlpha(e, 1), run: (t) => F.fade(t, e, 0, at0, dur) });
        return api;
      },
      /** hidden before, shown from t0 to t1 only (a count that ticks on) */
      span(e, t0, t1, dur = 0.05) {
        if (e) steps.push({ pre: () => F.setAlpha(e, 0), run: (t) => { F.fade(t, e, 1, t0, dur); F.fade(t, e, 0, t1, dur); } });
        return api;
      },
      /** moves through offsets to where it is drawn: legs [[dx, dy, at, dur], ...] end at [0, 0] */
      path(e, start, legs) {
        if (!e) return api;
        steps.push({
          pre: () => gsap.set(e, { x: start[0], y: start[1] }),
          run: (t) => { for (const [dx, dy, a, d] of legs) t.to(e, { x: dx, y: dy, duration: d, ease: MOVE }, a); },
        });
        return api;
      },
      from(e, off, at0, dur = 0.9) { return api.path(e, off, [[0, 0, at0, dur]]); },
      /** from a set of transform values (x, y, rotation about svgOrigin) to none */
      settle(e, vars, at0, dur = 0.8) {
        if (!e) return api;
        steps.push({ pre: () => gsap.set(e, vars), run: (t) => t.to(e, { x: 0, y: 0, rotation: 0, duration: dur, ease: MOVE }, at0) });
        return api;
      },
      pre() { for (const s of steps) s.pre(); },
      run(t) { for (const s of steps) s.run(t); },
    };
    return api;
  }

  // ---------------------------------------------------------------- the cutaway (the same in every state)
  function cutaway(root, G, scene) {
    const { win, P } = G;
    K = P.K;
    const fire = new Set(FIRE[scene].lit);
    // the context macrophage, its ring and the window's connectors
    const ctxG = g(root);
    const mac = F.macrophage(ctxG, { x: G.mac.x, y: G.mac.y, r: G.mac.r, seed: 4, emph: 'context' });
    nm(mac.grp, 'cell', 'Macrophage', ['A sentinel cell in the tissue. The', 'window magnifies a strip of its edge.'], T.mac);
    const [rx, ry] = mac.edge(G.mac.ring, -G.mac.rr * 0.35);
    const rr = G.mac.rr;
    F.label(ctxG, { x: G.mac.lab.x, y: G.mac.lab.y, name: 'Macrophage', gloss: [G.mac.gloss], fill: T.mac });

    // the window
    const mg = F.magnifier(root, { x: win.x, y: win.y, w: win.w, h: win.h, from: { x: rx, y: ry, r: rr } });
    const Wg = g(mg.inner, { transform: `translate(${win.x} ${win.y})` });
    const back = g(Wg), sus = g(Wg), mid = g(Wg), tok = g(Wg), front = g(Wg);
    const labs = g(root, { transform: `translate(${win.x} ${win.y})` });
    // the scene's labels step back while a name card is open (so no leader runs under it)
    const lbl = g(root, { transform: `translate(${win.x} ${win.y})`, class: 'pr-labs' });
    const TH = P.TH, MY = P.MY, face = MY - TH / 2;
    // cytoplasm and the plasma membrane
    el('rect', { x: -4, y: MY, width: win.w + 8, height: win.h - MY + 4, fill: mix(MAC.wash, INK.plate, 0.35), class: 'fk-ground' }, back);
    const memG = g(back);
    F.membrane(memG, -4, win.w + 4, MY, TH, F.membraneTone('macrophage', 'subject'), { level: 'bands' });
    // the ER, running in behind the nucleus
    const [ex0, ex1, erTop] = P.er;
    const erG = g(back), lumen = 12;
    cisterna(erG, { x0: ex0, x1: ex1, y: erTop, th: TH, lumen, bare: P.st });
    nm(erG, 'place', 'ER membrane', ['The endoplasmic reticulum, where the cell', 'makes many proteins. STING sits on it.'], T.mac);
    // the nucleus (its edge), with the macrophage's own DNA
    const nucG = g(back), ownG = g(back);
    // (its card leaves sensor 7 and STING in view: on phones they stand as one block, and it goes above both)
    const ownClear = () => (G.compact ? [[win.x + P.st - 40 * K, win.y + P.s7[1] - 40 * K, P.s7[0] - P.st + 74 * K, win.h]] : [Sx[7].grp, Sx.S.grp]);
    const nuc = nucleusEdge(nucG, ownG, { x: P.nuc[0], y: P.nuc[1], r: P.nuc[2], own: P.own, win });
    nm(nucG, 'place', 'Nucleus', ['Holds the macrophage’s own DNA.'], T.mac);
    nm(ownG, 'own', TOKEN_NAMES.own[0], TOKEN_NAMES.own[1], T.mac, { pad: 6, at: () => nuc.ring.map((v, i) => (i < 2 ? v + [win.x, win.y][i] : v)), clear: ownClear });
    // the endosome
    const [cx, cy, cr] = P.endo;
    const torn = scene === 'crushed' || scene === 'rupture';
    const ves = vesicle(back, { cx, cy, r: cr, th: TH, tear: P.tear, open: scene === 'crushed' ? 'torn' : scene === 'rupture' ? 'leaky' : null });
    if (torn) F.setAlpha(ves.whole, 0);
    nm(ves.grp, 'place', torn ? (scene === 'crushed' ? 'Torn endosome' : 'Leaky endosome') : 'Endosome',
      scene === 'bacterium' ? ['A bubble of membrane where the cell breaks', 'down what it took in. Here, a phagosome', 'fused with endosomes.']
        : torn ? (scene === 'crushed' ? ['A swallowed crystal', 'has torn its membrane.'] : ['Some of the swallowed DNA', 'escapes into the cytoplasm.'])
          : ['A bubble of membrane where the cell', 'breaks down what it took in.'], T.mac);
    nm(memG, 'place', 'Plasma membrane', ['The cell’s outer membrane.', 'Sensors 1, 2 and 3 span it.'], T.mac);

    // the sensors: each at rest, and one that fires drawn again over that in its deep tone
    const Sx = {};
    const sensor = (n, draw) => {
      const grp = g(mid), rest = draw(g(grp), { role: F.MOL.sensor, set: F.MOL.sensor, emph: REST });
      const lit = fire.has(n) ? g(grp) : null;
      Sx[n] = { ...rest, grp, lit, looks: lit ? [rest, draw(lit, { role: FIRING, set: FIRING, emph: 'subject' })] : [rest] };
      // where the "+" of a surface sensor hangs right under it, one ring holds both
      const both = () => { const [a, b] = [grp, E.chips[`sensor-${n}`]].map((q) => q.getBBox()), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y + a.height, b.y + b.height); return [win.x + a.x + a.width / 2, win.y + (y0 + y1) / 2, (y1 - y0) / 2 - 2]; };
      nmSensor(grp, n, fire.has(n), G.name, fire.has(n) && n <= 2 && !G.compact ? { at: both } : {});
    };
    const onRim = (deg) => F.polar(cx, cy, ves.rim(deg) - TH / 2, deg);
    const tlrAt = (n, [x, y], ang, prof) => sensor(n, (p, o) => receptor(p, { x, y, ang, prof, th: TH, ...o }));
    tlrAt(1, [P.s1, face], 0, 'lps');
    tlrAt(2, [P.s2, face], 0, 'flagellin');
    sensor(3, (p, o) => channel(p, { x: P.s3, y: face, th: TH, ...o }));
    tlrAt(4, onRim(P.e4), P.e4 - 90, 'ssrna');
    tlrAt(5, onRim(P.e5), P.e5 - 90, 'dna');
    sensor(6, (p, o) => F.rigI(p, { x: P.s6[0], y: P.s6[1], k: K, ...o }));
    sensor(7, (p, o) => F.cgas(p, { x: P.s7[0], y: P.s7[1], k: K, ...o }));
    sensor(8, (p, o) => F.nlr(p, { x: P.s8[0], y: P.s8[1], k: K, ...o }));
    sensor('S', (p, o) => F.sting(p, { x: P.st, y: erTop, k: K, th: TH, ...o }));
    // the damage sensor's parts lie loose and the channel is shut until something sets them off
    if (!fire.has(8)) for (const { g: w, mid: m, loose: l } of Sx[8].wedges) w.setAttribute('transform', `translate(${fx(l.x)} ${fx(l.y)}) rotate(${fx(l.rotation)} ${fx(m[0])} ${fx(m[1])})`);
    if (!fire.has(3)) for (const h of Sx[3].halves) h.g.setAttribute('transform', `translate(${fx(-h.sg * P2X_SHUT)} 0)`);

    // badges: pale, and deep over it for the sensors that fire
    const bAt = badgeSpots(G, Sx, face, erTop, TH);
    const pale = {}, deep = {};
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 'S']) {
      // one badge per sensor; a firing one gets a deep disc over its pale one, under its number
      const br = G.compact ? 9 : 10;
      pale[n] = F.badge(labs, bAt[n][0], bAt[n][1], n, { fill: PALE_BADGE, r: br });
      if (fire.has(n)) { deep[n] = el('circle', { cx: bAt[n][0], cy: bAt[n][1], r: br, fill: SENSOR.lit }); pale[n].insertBefore(deep[n], pale[n].lastChild); }
    }
    // places
    const f3 = INK.type3;
    F.caps(labs, P.outCaps[0], P.outCaps[1], G.compact ? 'Outside' : 'Outside the macrophage', { fill: f3, anchor: P.outCaps[2] || null });
    F.caps(labs, P.cytoCaps[0], P.cytoCaps[1], 'Cytoplasm', { fill: f3 });
    F.caps(labs, cx, cy + cr - TH / 2 - 12, 'Endosome', { fill: f3, anchor: 'middle' });
    return { G, P, win, root, back, sus, mid, tok, front, labs, lbl, mac: mac.grp, keep: [...fire].flatMap((n) => [Sx[n].grp, pale[n]]), chips: {}, clear: {}, Sx, fire, face, MY, TH, erTop, ves, bAt, pale, deep, nuc };
  }

  /** the damage sensor's badge while its parts lie loose: in the ring's one gap; it moves in with them */
  const LOOSE8 = ([x, y]) => [x - 22 * K, y - 47 * K];
  function badgeSpots(G, Sx, face, erTop, TH) {
    const k = K, P = G.P, br = G.compact ? 9 : 10;
    // beside the signalling end of a sensor in the endosome's wall, on the side away from the window's edge
    const wall = (n, q) => at(...Sx[n].foot, Sx[n].ang, q * (12 + (br + 4) / k), TH / k + 13);
    const inside = {
      4: wall(4, -1), 5: wall(5, 1),
      6: [P.s6[0] - 30 * k - br - 3, P.s6[1] - 22 * k], 7: [P.s7[0] - 30 * k - br - 4, P.s7[1] - 12 * k],
      8: Sx[8].lit ? [P.s8[0] - 20 * k - br, P.s8[1] - 20 * k - br] : LOOSE8(P.s8), S: [P.st - 26 * k - br - 4, erTop - 12 * k],
    };
    if (G.compact) return { 1: [P.s1 - 21, P.MY + 19], 2: [P.s2 - 22, P.MY + 19], 3: [P.s3 - 32, P.MY + 19], ...inside };
    return { 1: [P.s1 + 27 * k + br + 5, face - 28 * k], 2: [P.s2 + 24 * k + br + 5, face - 28 * k], 3: [P.s3 - 35 * k - br - 4, face - 12 * k], ...inside };
  }

  // ---------------------------------------------------------------- shared scene pieces
  /** a token seated in a sensor's recess (its own group, so it can drop in) */
  function seat(c, sn, kind, from) {
    const s = c.Sx[sn], w = g(c.tok);
    token(w, { x: s.recess[0], y: s.recess[1], kind, from, ang: s.ang || 0 });
    c.keep.push(w);
    return w;
  }
  /** the "+" chip of a firing sensor and the outputs it triggers: 'c' a cytokine dot, 'i' an interferon */
  function fires(c, [x, y], outs, dir = [1, 0], n = null) {
    const grp = g(c.front), r = c.G.compact ? 8 : 9;
    F.chip(grp, { x, y, r, sign: 1, state: 'on' });
    // each output's half-width, with a 4.5 px gap after the chip and between outputs
    let at = r;
    outs.forEach((o) => {
      const half = o === 'c' ? 4.4 : IFN_HALF;
      const ox = x + dir[0] * (at + 4.5 + half), oy = y + dir[1] * (at + 4.5 + half);
      at += 4.5 + 2 * half;
      if (o === 'c') F.cytokine(grp, { x: ox, y: oy, r: 4.4, from: 'macrophage' });
      else F.ifn1(grp, { x: ox, y: oy, r: IFN_R, from: 'macrophage' });
    });
    const kinds = new Set(outs);
    const what = kinds.has('c') && kinds.has('i') ? 'inflammatory cytokines and interferons' : kinds.has('i') ? 'interferons' : 'inflammatory cytokines';
    c.keep.push(grp);
    c.chips[`sensor-${n}`] = grp;
    const name = n === 'S' ? 'STING fires' : `Sensor ${n} fires`, cut = SLIM.name[`${n} fires`]?.[c.G.name], own = SLIM[`${n} fires`]?.[c.G.name] || FIRE_GLOSS[n] || ['It signals: the cell starts', `making ${what}.`];
    nm(grp, 'output', cut ? () => '' : name, cut ? [...cut.map((q) => [[q, 'fk-name', ROLE.go.text]]), ...own] : own, ROLE.go.text, { label: name, pad: 6, clear: () => c.clear[`fires-${n}`] || [] });
    return grp;
  }
  const lab = (c, key, o) => {
    const s = SPOT[c.G.name][c.scene]?.[key];
    if (!s) return null;
    return F.label(c.lbl, { x: s[0], y: s[1], anchor: s[2] || 'start', ...o, ...(s[3] ? { gloss: s[3] } : {}), ...(s[4] ? { name: s[4] } : {}), ...(s[5] ? { via: s[5] } : {}), ...(s[6] ? { from: s[6] } : {}) });
  };
  /**
   * The readout beside the window: sensors firing, a key of them, and what was released. In a column at its left on
   * desktop; under it, in three columns ('split': the sensors, the cytokines, the interferons) on a tablet and two
   * ('stack': the sensors, all that was released) on a phone.
   */
  function readout(c, sc, scene, times) {
    const { G } = c, R = G.read, root = c.root, column = R.mode === 'column', stack = R.mode === 'stack';
    const grp = g(root), fire = FIRE[scene];
    const items = fire.lit;
    const key = (p, x, y, it, gap = R.gloss ? 8 : 2) => F.key(p, x, y, [it], { chars: 30, gap });
    // all nine by their pale badges, in as many columns as R.list has places (under a title that says "sensors", a phone's
    // narrow columns leave the word out)
    const atRest = (p, y0, gap) => {
      const all = [1, 2, 3, 4, 5, 6, 7, 8, 'S'], xs = R.list || [R.x], per = Math.ceil(all.length / xs.length);
      let y = y0;
      all.forEach((n, i) => { if (i % per === 0) y = y0; y = key(p, xs[Math.floor(i / per)], y, { n, name: stack ? SENSORS[n].name.replace(/ sensor$/, '') : SENSORS[n].name, fill: PALE_BADGE }, gap); });
    };
    if (scene === 'idle') {
      F.caps(grp, R.x, R.y, 'Its sensors', { fill: INK.type2 });
      atRest(grp, R.y + 30, 8);
      return grp;
    }
    const n8 = items.filter((n) => n !== 'S').length;
    // the count ticks up as each sensor fires (STING relays for 7 and is not counted)
    const ticks = items.filter((n) => n !== 'S').map((n) => times.lit[n]).sort((a, b) => a - b);
    const capsG = F.caps(grp, R.x, R.y, 'Sensors firing', { fill: INK.type2 });
    sc.appear(capsG, ticks.length ? ticks[0] : times.end);
    const counts = [];
    for (let k = ticks.length ? 1 : 0; k <= n8; k++) {
      const cg = g(grp);
      if (column) F.text(cg, R.x, R.y + 42, [[String(k), 'fk-read fk-num', INK.type], [' of 8', 'fk-name', INK.type2]], 'fk-read');
      else F.text(cg, R.x2 - 28, R.y, [[String(k), 'fk-name fk-num', INK.type], [' of 8', 'fk-gloss', INK.type2]], 'fk-name', { anchor: 'end' });
      counts.push(cg);
    }
    counts.forEach((cg, i) => {
      const t0 = ticks.length ? ticks[i] : times.end;
      if (i < counts.length - 1) sc.span(cg, t0, ticks[i + 1]);
      else sc.appear(cg, t0, 0.05);
    });
    let y = column ? R.y + 74 : R.y + 28;
    const keyItems = {};
    if (!items.length) {
      const nt = g(grp);
      F.text(nt, R.x, y, 'None', 'fk-name', { fill: INK.type });
      F.text(nt, R.x, y + 17, 'every recess stays empty', 'fk-gloss', { fill: INK.type2 });
      sc.appear(nt, times.end);
      y += 50;
      // under the window, where there is room, a key of the nine that stay pale
      if (!column) atRest(grp, R.y + 78);
    } else {
      for (const n of items) {
        const kg = g(grp);
        const it = { n, name: n === 'S' ? (stack ? 'STING, 7’s partner' : 'STING, sensor 7’s partner') : SENSORS[n].name, fill: SENSOR.lit };
        if (R.gloss) it.gloss = DID[scene]?.[n];
        y = key(kg, R.x, y, it);
        keyItems[n] = kg;
        sc.appear(kg, times.lit?.[n] ?? times.end);
      }
    }
    // released
    const rel = g(grp);
    const [rx, ry] = column ? [R.x, y + 14] : [R.x2, R.y];
    F.caps(rel, rx, ry, 'Released', { fill: INK.type2 });
    const RNG = F.rng(scene.length * 7 + 3);
    // cytokine dots on a 15.5 × 16 grid, the larger interferon bundles on a 20 × 21 one: a row where the column's width
    // `w` holds them, else even rows, so that none is left over alone
    const rows = (x0, y0, n, kind, name, gloss, w) => {
      F.text(rel, x0, y0, [[`${n} `, 'fk-name fk-num', INK.type], [name, 'fk-name', INK.type]], 'fk-name');
      F.text(rel, x0, y0 + 17, gloss, 'fk-gloss', { fill: INK.type2 });
      const signs = g(rel);
      const ifn = kind === 'i', dx = ifn ? 20 : 15.5, dy = ifn ? 21 : 16, top = ifn ? 39 : 36;
      const most = Math.max(1, Math.floor((w - 2 * (ifn ? IFN_HALF : 4.4)) / dx) + 1), cols = Math.ceil(n / Math.ceil(n / most));
      for (let i = 0; i < n; i++) {
        const px = x0 + (ifn ? IFN_HALF : 7) + (i % cols) * dx + (RNG() - 0.5) * 2, py = y0 + top + Math.floor(i / cols) * dy + (RNG() - 0.5) * 2;
        if (!ifn) F.cytokine(signs, { x: px, y: py, r: 4.4, from: 'macrophage' });
        else F.ifn1(signs, { x: px, y: py, r: IFN_R, ang: 20 + (RNG() - 0.5) * 24, from: 'macrophage' });
      }
      nm(signs, `released-${kind}`, kind === 'c' ? 'Inflammatory cytokines' : 'Interferons',
        kind === 'c' ? ['Recruit immune cells. Drawn in the color', 'of their sender, the macrophage.'] : ['Type I interferons, antiviral cytokines:', 'they put neighboring cells into an', 'antiviral state.'], T.mac, { pad: 4 });
      return y0 + top + Math.ceil(n / cols) * dy + 14;
    };
    if (!fire.nc && !fire.ni) {
      F.text(rel, rx, ry + 28, 'Nothing', 'fk-name', { fill: INK.type });
      F.text(rel, rx, ry + 45, 'no sensor fired', 'fk-gloss', { fill: INK.type2 });
    } else {
      // side by side on a tablet, one under the other elsewhere
      const [cy, iy] = stack ? [['cytokines', 'inflammatory'], ['', 'antiviral']] : [['inflammatory cytokines', 'recruit immune cells'], ['', 'protect neighboring cells']], x3 = R.x3 || rx;
      let yy = ry + 28;
      if (fire.nc) yy = rows(rx, yy, fire.nc, 'c', ...cy, (R.x3 ? R.x3 - 14 : R.end) - rx);
      if (fire.ni) rows(x3, R.x3 ? ry + 28 : yy, fire.ni, 'i', fire.ni === 1 ? 'interferon' : 'interferons', iy[1], R.end - x3);
    }
    sc.appear(rel, times.end);
    return grp;
  }

  // ================================================================ the scenes
  function drawScene(root, L) {
    const G = geom(L.name);
    const scene = S.scene;
    const c = cutaway(root, G, scene);
    c.scene = scene;
    const sc = script();
    const out = { pre: sc.pre, run: sc.run, leave: [], back: [], end: 0, lbl: c.lbl, keep: c.keep, chips: c.chips, clear: c.clear };
    let times = { end: 0 };
    if (scene === 'idle') c.keep.push(readout(c, sc, scene, times));
    else times = SCENE[scene](c, sc, out);
    if (scene !== 'idle') { const rd = readout(c, sc, scene, times); out.leave.push(rd); c.keep.push(rd); }
    for (const n of c.fire) {
      out.leave.push(c.Sx[n].lit, c.deep[n]);
      sc.appear([c.Sx[n].lit, c.deep[n]], times.lit[n], 0.5);
    }
    out.leave.push(c.sus, c.tok, c.front);
    if (scene === 'crushed' || scene === 'rupture') { out.leave.push(c.ves.torn); out.back.push(c.ves.whole); }
    out.end = times.end;
    return out;
  }

  const SCENE = {
    bacterium(c, sc) {
      const { P, Sx, G } = c, k = K, [cx, cy] = P.endo;
      const [bx, by, len, w] = G.sus.bact, tilt = 177;
      const bw = g(c.sus);
      sugarCoat(bw, { x: bx, y: by, len, w, ang: tilt, k: Math.max(0.85, k) });
      F.bacterium(bw, { x: bx, y: by, len, w, ang: tilt, flagella: 1, emph: 'subject' });
      nm(bw, 'suspect', 'Swimming bacterium', ['LPS on its outer wall,', 'flagellin in its tail.'], T.bact);
      sc.from(bw, [G.win.w - bx + len, -36], 0, 1.1);
      // what it sheds: a few free pieces, and one of each in 1 and 2
      const free = g(c.tok), freeF = g(c.tok);
      for (const [x, y, a] of G.bits.lps) token(free, { x, y, kind: 'lps', ang: a, k: 0.72 * k });
      for (const [x, y, a] of G.bits.fla) token(freeF, { x, y, kind: 'flagellin', ang: a, k: 0.72 * k });
      if (G.bits.lps.length) nmToken(free, 'lps', T.bact);
      nmToken(freeF, 'flagellin', T.bact);
      const lps = seat(c, 1, 'lps', 'bact'), fla = seat(c, 2, 'flagellin', 'bact');
      nmToken(lps, 'lps', T.bact); nmToken(fla, 'flagellin', T.bact);
      sc.appear([free, freeF], 0.8, 0.3).from(free, [0, -24 * k], 0.8, 0.8).from(freeF, [0, -24 * k], 0.85, 0.8);
      sc.appear([lps, fla], 0.85, 0.3).from(lps, [0, -34 * k], 0.85, 0.6).from(fla, [0, -34 * k], 0.95, 0.6);
      // the swallowed one, broken open in the endosome, its DNA spilling; one strand in 5's trough
      const swal = g(c.sus), sx = cx - 2 * k, sy = cy + (G.compact ? 35 : 40) * k;
      const bb = F.bacterium(swal, { x: sx, y: sy, len: 88 * k, w: 33 * k, ang: -10, flagella: 0, state: 'broken', emph: 'context' });
      nm(swal, 'swallowed', 'Swallowed bacterium', ['In a phagosome, fused with endosomes:', 'digested, it spills its DNA.'], T.bact);
      const spill = g(c.tok);
      strand(spill, { x: cx - 3 * k, y: cy + (G.compact ? -4 : 2) * k, len: 46 * k, ang: -58, from: 'bdna', bend: 10 * k });
      nmToken(spill, 'bdna', T.bact);
      const dna = seat(c, 5, 'dna', 'bdna');
      nmToken(dna, 'bdna', T.bact);
      sc.appear(swal, 1.8, 0.4);
      for (const hv of bb.halves) sc.from(hv.g, [-hv.off[0], -hv.off[1]], 2.2, 0.6);
      sc.appear(spill, 2.4, 0.4).appear(dna, 2.45, 0.3).from(dna, [cx - Sx[5].recess[0], cy + 20 * k - Sx[5].recess[1]], 2.45, 0.7);
      // fires
      const f1 = fires(c, Sx[1].tail, ['c'], [1, 0], 1), f2 = fires(c, Sx[2].tail, ['c'], [1, 0], 2), f5 = fires(c, Sx[5].tail, ['c'], [1, 0], 5);
      sc.appear(f1, 1.65).appear(f2, 1.7).appear(f5, 3.25);
      // what each card leaves in view
      c.clear['sensor-5'] = [swal, spill];
      c.clear['sensor-1'] = [free, c.mac];
      c.clear['fires-1'] = [bw];
      // labels
      const turn = at(bx, by, tilt, 0, 0, 1), onBody = (u, v) => [turn[0] + u, turn[1] + v];
      const L1 = lab(c, 'sus', { name: 'Swimming bacterium', fill: T.bact, to: onBody(len / 2 - w * 0.34, w * 0.2) });
      const L2 = lab(c, 'lps', { name: 'LPS', gloss: ['shed from the', 'outer wall'], fill: T.bact, to: [Sx[1].recess[0] + 6 * k, Sx[1].recess[1] - 19 * k] });
      const L3 = lab(c, 'fla', { name: 'Flagellin', gloss: ['tail protein'], fill: T.bact, to: [Sx[2].recess[0] + 9 * k, Sx[2].recess[1] - 27 * k] });
      const L4 = lab(c, 'swal', { name: 'Swallowed bacterium', gloss: ['broken open in an endosome'], fill: T.bact, to: at(sx, sy, -10, (G.compact ? -39 : 40) * k, 4 * k, 1) });
      const L5 = lab(c, 'dna', { name: 'Bacterial DNA', gloss: ['once it is digested'], fill: T.bact, to: at(...Sx[5].recess, Sx[5].ang, -13, 5) });
      sc.appear(L1?.grp, 0.9).appear([L2?.grp, L3?.grp], 1.3).appear(L4?.grp, 2.0).appear(L5?.grp, 3.0);
      return { lit: { 1: 1.35, 2: 1.45, 5: 3.05 }, end: 3.4 };
    },

    virus(c, sc) {
      const { P, Sx, G } = c, k = K, [cx, cy] = P.endo;
      const [vx, vy, vr] = G.sus.virus;
      const vw = g(c.sus);
      F.virus(vw, { x: vx, y: vy, r: vr, spikes: 14, emph: 'subject' });
      nm(vw, 'suspect', 'Virus', ['Enlarged hundreds of times. Nothing', 'on its surface fits sensor 1 or 2.'], T.virus);
      sc.from(vw, [-(vx + vr * 2), -30], 0, 1.0);
      // in the endosome, an opened virus; its single strand lies in 4's dimples
      const ow = g(c.sus);
      const ox = cx + 34 * k, oy = cy + (G.compact ? 27 : 34) * k, or = 25 * k;
      openedVirus(ow, { x: ox, y: oy, r: or, ang: -142 });
      nm(ow, 'swallowed', 'Virus, opened', ['Swallowed into the endosome,', 'where it releases its RNA.'], T.virus);
      const ss = seat(c, 4, 'ssrna', 'virus');
      nmToken(ss, 'ssrna', T.virus);
      sc.appear(ow, 1.2, 0.4).appear(ss, 1.6, 0.3).from(ss, [ox - Sx[4].recess[0], oy - Sx[4].recess[1]], 1.6, 0.7);
      // in the cytoplasm, the copied double strands; one held by its odd end in 6
      const dsG = g(c.tok);
      const r6 = Sx[6].recess;
      const [du, dv] = G.compact ? [13, 4] : [0, 0];
      dsPiece(dsG, { x: r6[0] - 6 * k + du, y: r6[1] + 73 * k + dv, ang: -14 });
      dsPiece(dsG, { x: r6[0] + 21 * k + du * 0.3, y: r6[1] + 91 * k + dv * 1.5, ang: 10 });
      nmToken(dsG, 'dsrna', T.virus);
      const ds = seat(c, 6, 'dsrna', 'virus');
      nmToken(ds, 'dsrna', T.virus);
      sc.appear(dsG, 2.1, 0.4).appear(ds, 2.3, 0.3).from(ds, [-10 * k, 74 * k], 2.3, 0.7);
      // the outputs run where there is room: clear of the window's edge and, on phones, of the endosome
      const f4 = fires(c, at(...Sx[4].foot, Sx[4].ang, 0, c.TH / k + (G.compact ? 24 : 28)), ['c'], [0, -1], 4);
      const f6 = fires(c, [P.s6[0] - 38 * k, P.s6[1] + (G.compact ? 30 : 8) * k], ['i', 'i'], [-1, 0], 6);
      sc.appear(f4, 2.5).appear(f6, 3.2);
      const L1 = lab(c, 'sus', { name: 'Virus', gloss: ['nothing on it fits', 'sensor 1 or 2'], fill: T.virus });
      const L2 = lab(c, 'ss', { name: 'Viral RNA', gloss: ['single strand, in an endosome'], fill: T.virus, to: at(...Sx[4].recess, Sx[4].ang, G.compact ? 29 : 12, G.compact ? -20 : -2.6) });
      const L3 = lab(c, 'opened', { name: 'Virus, opened', gloss: ['in the endosome'], fill: T.virus, to: [ox + 0.62 * or, oy + 0.2 * or] });
      const L4 = lab(c, 'ds', { name: 'Viral RNA', gloss: ['double strand, made as', 'the virus copies itself'], fill: T.virus, to: at(...r6, 0, -13.6, 5.4) });
      sc.appear(L1?.grp, 0.8).appear([L2?.grp, L3?.grp], 2.2).appear(L4?.grp, 2.9);
      return { lit: { 4: 2.2, 6: 3.0 }, end: 3.4 };
    },

    crushed(c, sc) { return damage(c, sc, false); },
    rupture(c, sc) { return damage(c, sc, true); },
    healthy(c, sc) { return touch(c, sc, 'healthy'); },
    cancer(c, sc) { return touch(c, sc, 'cancer'); },
  };

  /** the healthy body cell or the intact cancer cell: it touches, drifts back, and nothing fits */
  function touch(c, sc, kind) {
    const { G, Sx } = c, k = K;
    const [x, y, r] = G.sus.cell;
    const cw = g(c.sus);
    if (kind === 'healthy') F.healthyCell(cw, { x, y, r, sides: 6, seed: 8, mhc: 8, emph: 'subject' });
    else F.cancerCell(cw, { x, y, r, seed: 3, emph: 'subject' });
    nm(cw, 'suspect', kind === 'healthy' ? 'Healthy body cell' : 'Cancer cell',
      kind === 'healthy' ? ['Every molecule on it is ‘self’,', 'and in its proper place.'] : ['Built from the body’s own molecules;', 'intact, it spills nothing.'], T[kind]);
    const reach = c.face - 52 * k - (y + r * 1.22) + 2;
    sc.path(cw, [-(x + r * 2.2), -24], [[0, reach, 0, 1.1], [0, 0, 1.5, 1.0]]);
    const arw = g(c.front);
    F.arrow(arw, [[x + r * 1.42, y + r * 0.42], [x + r * 1.42, y - r * 0.28]], { color: INK.type3, w: 1.5 });
    sc.appear(arw, 2.3, 0.4);
    const L1 = lab(c, 'sus', { name: kind === 'healthy' ? 'Healthy body cell' : 'Cancer cell', gloss: ['touches, then drifts back'], fill: T[kind] });
    const L2 = lab(c, 'empty', { name: 'Every recess stays empty', gloss: ['nothing here fits one'], fill: T.sensor, to: at(...Sx[2].recess, 0, 8, 6) });
    const L3 = lab(c, 'own', { name: 'Its own DNA', gloss: ['kept in the nucleus'], fill: T.mac, to: c.nuc.mid });
    sc.appear(L1?.grp, 0.8).appear([L2?.grp, L3?.grp], 2.3);
    return { lit: {}, end: 2.6, count: 2.6 };
  }

  /** the crushed body cell, or the cancer cell dying messily: what spills out, and what it sets off */
  function damage(c, sc, cancer) {
    const { G, P, Sx } = c, k = K, [cx, cy, cr] = P.endo;
    const [x, y, r0] = cancer ? G.sus.cell : G.sus.crushed;
    const r = cancer ? r0 * 0.96 : r0;
    const cellW = g(c.sus);
    if (cancer) {
      // the intact cell, as the cancer state left it, gives way to the burst one
      const whole = g(cellW);
      F.cancerCell(whole, { x, y, r: r0, seed: 3, emph: 'subject' });
      sc.vanish(whole, 0.1, 0.5);
    }
    const burstG = g(cellW);
    const { mouths } = brokenCell(burstG, { x, y, r, entity: cancer ? 'cancer' : 'healthy', form: cancer ? 'dying' : 'crushed', seed: cancer ? 3 : 8 });
    nm(burstG, 'suspect', cancer ? 'Cancer cell, dying messily' : 'Crushed body cell', [cancer ? 'Burst open: its ATP and DNA spill out.' : 'Burst open: ATP, DNA and uric acid', ...(cancer ? [] : ['spill out.'])], cancer ? T.cancer : T.healthy);
    if (cancer) sc.appear(burstG, 0.15, 0.5);
    else sc.from(cellW, [-(x + r * 2), -20], 0, 0.9);
    const ts = cancer ? 0.4 : 0.8;   // the spill starts
    // spilled ATP (two of them seat in 3's pockets), crystals (crushed only) and DNA
    const sp = SPILL[G.name][cancer ? 'rupture' : 'crushed'];
    const atpG = g(c.tok), cryG = g(c.tok), dnaG = g(c.tok);
    // each thing it spills leaves by the break nearest to where it ends up
    const mouth = (u, v) => mouths.reduce((m, c) => (Math.hypot(c[0] - u, c[1] - v) < Math.hypot(m[0] - u, m[1] - v) ? c : m)), spilt = (tg, u, v, t) => { const m = mouth(u, v); sc.from(tg, [m[0] - u, m[1] - v], t, 0.9); };
    for (const [ax, ay, a] of sp.atp) {
      const tg = g(atpG);
      token(tg, { x: ax, y: ay, kind: 'atp', from: 'alarm', ang: a, k: 0.88 * k });
      spilt(tg, ax, ay, ts);
    }
    nmToken(atpG, 'atp', T.alarm);
    if (!cancer) {
      for (const [ax, ay, a] of sp.cry) {
        const tg = g(cryG);
        token(tg, { x: ax, y: ay, kind: 'crystal', from: 'alarm', ang: a, k: 0.88 * k });
        spilt(tg, ax, ay, ts + 0.15);
      }
      nmToken(cryG, 'crystal', T.alarm);
    }
    for (const [ax, ay, a] of sp.dna) {
      const tg = g(dnaG);
      strand(tg, { x: ax, y: ay, len: 50 * k, ang: a, from: 'alarm', bend: 12 * k });
      spilt(tg, ax, ay, ts + 0.1);
    }
    nmToken(dnaG, 'sdna', T.alarm);
    sc.appear([atpG, cryG, dnaG], ts, 0.3);
    // ATP seats in the channel's two mouths, and it opens
    const ch = Sx[3], tA = cancer ? 1.2 : 1.6, open = tA + 0.6;
    for (const q of [-1, 1]) {
      const w = g(c.tok), [u, v, a] = P2X_SEAT, [px, py] = at(P.s3, c.face, 0, q * u, v);
      token(w, { x: px, y: py, kind: 'atp', from: 'alarm', ang: q * a });
      nmToken(w, 'atp', T.alarm);
      sc.appear(w, tA, 0.3);
      sc.path(w, [q * (28 - P2X_SHUT) * k, -30 * k], [[-q * P2X_SHUT * k, 0, tA, 0.6], [0, 0, open, 0.5]]);
    }
    for (const look of ch.looks) for (const h of look.halves) sc.settle(h.g, { x: -h.sg * P2X_SHUT }, open, 0.5);
    const kG = g(c.front);
    const kx = P.s3, k0 = c.MY + c.TH / 2 + 32 * k, k1 = c.face - 62 * k;
    F.arrow(kG, [[kx, k0], [kx, k1]], { color: INK.type2, w: 1.5 });
    for (const [dx, f] of [[-3.2, 0.06], [3.4, 0.24], [-3, 0.46], [3, 0.66], [-3.6, 0.86]]) F.dot(kG, kx + dx * k * 0.9, k0 + (k1 - k0) * f, 2.9 * Math.max(1, k * 0.9), { lit: INK.paper, sh: F.MOL.linker.base }, { stroke: INK.pen, 'stroke-width': 0.8 });
    nm(kG, 'token', TOKEN_NAMES.potassium[0], TOKEN_NAMES.potassium[1], INK.type, { pad: 8 });
    sc.appear(kG, tA + 0.9, 0.4);
    // the arrow from the channel to the damage sensor
    const s8 = Sx[8], a38 = g(c.front), from8 = [kx - 12 * k, k0 + 2], d8 = Math.atan2(s8.y - from8[1], s8.x - from8[0]);
    F.arrow(a38, [from8, [s8.x - Math.cos(d8) * (s8.r + 7), s8.y - Math.sin(d8) * (s8.r + 7)]], { color: INK.lead, w: 1.3 });
    sc.appear(a38, tA + 1.1, 0.4);
    // inside: the endosome's breach (a swallowed crystal tears it; or DNA leaks out)
    const tB = cancer ? 2.2 : 3.2;
    const gp = c.ves.gap;
    const inside = g(c.tok);
    if (!cancer) {
      const [qx, qy, qa, qk] = P.cry;
      token(inside, { x: qx, y: qy, kind: 'crystal', from: 'alarm', ang: qa, k: qk * k });
      nmToken(inside, 'crystal', T.alarm);
      sc.appear(inside, tB - 0.7, 0.4);
    }
    const dIn = g(c.tok);
    strand(dIn, { x: cx - 26 * k, y: cy + 38 * k, len: 50 * k, ang: 18, from: 'alarm', bend: 12 * k });
    nmToken(dIn, 'sdna', T.alarm);
    sc.appear(dIn, tB - 0.5, 0.4);
    sc.vanish(c.ves.whole, tB, 0.4).appear(c.ves.torn, tB, 0.4);
    const aT8 = g(c.front);
    const fromT = G.compact ? [gp[0] + 8 * k, gp[1] - 28 * k] : [gp[0] + 22 * k, gp[1] - 26 * k], dT = Math.atan2(s8.y - fromT[1], s8.x - fromT[0]);
    F.arrow(aT8, [fromT, [s8.x - Math.cos(dT) * (s8.r + 7), s8.y - Math.sin(dT) * (s8.r + 7)]], { color: INK.lead, w: 1.3 });
    sc.appear(aT8, tB + 0.3, 0.4);
    // DNA out through the breach: one strand just outside a tear, or on its way through a leak; one in 7's trough
    const out = g(c.tok);
    const thr = F.polar(0, 0, 1, P.tear), [ox, oy, oa] = cancer ? [gp[0] + thr[0] * 9 * k, gp[1] + thr[1] * 9 * k, P.tear] : P.out;
    strand(out, { x: ox, y: oy, len: 50 * k, ang: oa, from: 'alarm', bend: (cancer ? -4 : -12) * k });
    nmToken(out, 'sdna', T.alarm);
    sc.appear(out, tB + 0.3, 0.3).from(out, cancer ? [-40 * k * thr[0], -40 * k * thr[1]] : [-30 * k, -8 * k], tB + 0.3, 0.6);
    const d7 = seat(c, 7, 'dna', 'alarm');
    nmToken(d7, 'sdna', T.alarm);
    const r7 = Sx[7].recess;
    sc.appear(d7, tB + 0.5, 0.3).from(d7, [gp[0] - r7[0], gp[1] - r7[1]], tB + 0.5, 0.9);
    const t7 = tB + 1.4, t8 = cancer ? 2.4 : 3.8;
    // the damage sensor assembles
    for (const look of s8.looks) for (const w of look.wedges) sc.settle(w.g, { ...w.loose, transformOrigin: '50% 50%' }, t8 - 0.5, 0.7);
    const [bx, by] = c.bAt[8], [lx, ly] = LOOSE8(P.s8);
    sc.from(c.pale[8], [lx - bx, ly - by], t8 - 0.5, 0.7);
    // cGAMP from 7 to STING
    const st0 = Sx.S, gm = g(c.front);
    const g1 = g(gm), g2 = g(gm);
    const cr0 = 4.4 * Math.max(0.95, k);
    cgamp(g1, { x: st0.seat[0], y: st0.seat[1] - 6 * k, r: cr0 });
    const gx2 = (r7[0] + st0.seat[0]) / 2 + (G.compact ? 14 : 4) * k, gy2 = (r7[1] + st0.seat[1]) / 2 + 10 * k;
    cgamp(g2, { x: gx2, y: gy2, r: cr0 });
    c.keep.push(gm);
    nm(gm, 'token', TOKEN_NAMES.cgamp[0], TOKEN_NAMES.cgamp[1], T.sensor, { pad: 6, at: () => [c.win.x + gx2, c.win.y + gy2, cr0 * 2.2] });
    const tS = t7 + 0.7;
    sc.appear([g1, g2], t7 + 0.1, 0.3).from(g1, [r7[0] - st0.seat[0], r7[1] + 10 * k - st0.seat[1]], t7 + 0.1, 0.6).from(g2, [r7[0] - gx2, r7[1] + 10 * k - gy2], t7 + 0.2, 0.5);
    // outputs
    const f8 = fires(c, [s8.tail[0], s8.tail[1]], cancer ? ['c'] : ['c', 'c'], [1, 0], 8);
    const fS = fires(c, [st0.right[0] + 4, st0.right[1] - 2], ['i'], [1, 0], 'S');
    sc.appear(f8, t8 + 0.3).appear(fS, tS + 0.3);
    // what each card leaves in view
    c.clear['fires-8'] = [Sx[6].grp, c.pale[6], inside, out];
    c.clear['sensor-S'] = [out];
    // labels
    const L = [];
    const Ls = lab(c, 'sus', { name: cancer ? 'Cancer cell, dying' : 'Crushed body cell', gloss: [cancer ? 'spills ATP and DNA' : 'spills what belongs inside'], fill: cancer ? T.cancer : T.healthy });
    const a0 = sp.atp[0];
    const La = lab(c, 'atp', { name: 'ATP', gloss: ['opens channel 3'], fill: T.alarm, to: at(a0[0], a0[1], a0[2], 9, -20, 0.88 * k) });
    const Lc = cancer ? null : lab(c, 'cry', { name: 'Uric-acid crystal', gloss: ['forms outside cells'], fill: T.alarm, to: at(sp.cry[1][0], sp.cry[1][1], sp.cry[1][2], 14, -1, 0.88 * k) });
    const Lk = lab(c, 'k', { name: 'K⁺ leaks out', fill: INK.type, to: [kx + 4, k0 - 8 * k] });
    const Lt = lab(c, cancer ? 'leak' : 'tear', { name: cancer ? 'Leaky endosome' : 'Torn endosome', gloss: [cancer ? 'some DNA escapes' : 'by a swallowed crystal'], fill: T.mac, to: c.ves.lip });
    const Ld = lab(c, 'dna', { name: 'Spilled DNA', gloss: ['escaped the endosome'], fill: T.alarm, to: G.compact ? at(...r7, 0, 12, 4) : at(ox, oy, oa, 21 * k, -7 * k, 1) });
    L.push(Ls, La, Lc, Lk, Lt, Ld);
    sc.appear(Ls?.grp, ts).appear([La?.grp, Lc?.grp], ts + 0.6).appear(Lk?.grp, tA + 0.9).appear(Lt?.grp, tB + 0.2).appear(Ld?.grp, t7);
    return { lit: { 3: tA + 0.5, 8: t8, 7: t7, S: tS }, end: tS + 0.5 };
  }

  // where the spilled molecules land, window-local [x, y, ang]; the first ATP is the one its label names
  const SPILL = {
    desktop: {
      crushed: { atp: [[694, 84, -12], [264, 100, 16], [344, 64, -20], [452, 74, 24], [500, 152, 2]], cry: [[214, 134, -24], [676, 142, 14]], dna: [[394, 118, 8]] },
      rupture: { atp: [[694, 82, -12], [330, 118, 28], [424, 158, -30], [512, 70, 8]], dna: [[410, 98, 12], [600, 96, -18]] },
    },
    tablet: {
      crushed: { atp: [[448, 74, -12], [178, 84, 16], [232, 76, -20], [310, 58, 24], [306, 126, 2]], cry: [[140, 112, -24], [514, 154, 12]], dna: [[272, 96, 8]] },
      rupture: { atp: [[448, 74, -12], [222, 94, 28], [294, 128, -30], [382, 66, 8]], dna: [[290, 78, 12], [430, 116, -18]] },
    },
    compact: {
      crushed: { atp: [[104, 124, -12], [137, 60, 8], [200, 54, -24], [206, 116, 24]], cry: [[154, 98, -24], [252, 92, 14]], dna: [[262, 44, 8]] },
      rupture: { atp: [[82, 149, -14], [240, 104, -14], [288, 92, 20]], dna: [[188, 112, 8]] },
    },
  };

  // ================================================================ chrome: tray, card, legend
  const tray = ctx.ui.chips({
    label: 'Offer the macrophage', hideLabel: true, required: true, value: null, parent: null,
    options: SUSPECTS.map((s) => ({ value: s.value, label: s.label })),
  });
  tray.el.classList.add('pr-tray');
  // a click replays even the suspect already chosen (the tray's own onChange skips a repeat)
  for (const [v, b] of tray.buttons) b.addEventListener('click', () => choose(v), { signal: ctx.signal });
  // a suspect needs the drawn stage: the tray is off until focusStage has drawn it
  for (const b of tray.buttons.values()) b.disabled = true;
  const card = ctx.ui.infoCard({ placement: 'below', closable: false, empty: EMPTY });
  (ctx.stage.closest('.fig__main') || ctx.stage).before(tray.el);

  const icon = (kind) => {
    const s = el('svg', { viewBox: '-17 -15 34 24', 'aria-hidden': 'true', focusable: 'false', 'data-fk-ids': `${ID}-icon-${kind}` });
    // each token's scale and offset, to stand whole in the icon's box
    const [k, dx, dy] = { lps: [0.42, 0, 3.1], flagellin: [0.47, -1.7, 3.4], bdna: [0.88, 0, -7.4], sdna: [0.88, 0, -7.4], ssrna: [0.52, -3, 4.2], dsrna: [0.88, 0, -7.8], atp: [0.55, -3.4, 2.5], crystal: [0.5, 0, -3] }[kind];
    const from = kind === 'bdna' ? 'bdna' : kind === 'lps' || kind === 'flagellin' ? 'bact' : kind === 'ssrna' || kind === 'dsrna' ? 'virus' : 'alarm';
    const f = g(s, { transform: `translate(${dx} ${dy}) scale(${k})` });
    tokenLocal(f, kind === 'bdna' || kind === 'sdna' ? 'dna' : kind, from, { k });
    return s;
  };
  const tokenList = (kinds) => h('ul', { class: 'pr-tokens', 'aria-label': 'Patterns drawn on the stage' },
    ...kinds.map((k) => h('li', null, icon(k), h('span', null, TOKEN_NAMES[k][0]))));
  /** a step's readout: **Detected:** … **Sensors:** … as a definition list (or a paragraph) */
  function readoutBody(i, kinds) {
    const html = ctx.steps?.[i]?.html || '';
    const parts = html.split(/<strong>([^<]*?)<\/strong>/);
    const body = h('div', null);
    if (parts.length < 3) {
      body.append(h('p', { html }));
      if (kinds.length) body.append(tokenList(kinds));
      return body;
    }
    const dl = h('dl', { class: 'pr-rows' });
    for (let j = 1; j < parts.length; j += 2) {
      const k = parts[j].replace(/[:.]\s*$/, '').trim();
      const dd = h('dd', { html: parts[j + 1].trim() });
      if (k === 'Detected' && kinds.length) dd.append(tokenList(kinds));
      dl.append(h('dt', null, k), dd);
    }
    body.append(dl);
    return body;
  }
  function showCard() {
    const sp = SUSPECTS.find((x) => x.value === S.current);
    if (!sp) { card.hide(); return; }
    const rup = S.current === 'cancer' && S.ruptured;
    const body = rup ? readoutBody(RUPTURE.step, RUPTURE.tokens) : readoutBody(sp.step, sp.tokens);
    if (S.current === 'cancer' && !S.ruptured) {
      const more = h('div', { class: 'pr-more' });
      ctx.ui.button({ label: 'What if it dies messily?', small: true, parent: more, onClick: () => rupture() });
      body.append(more);
    }
    card.show({
      kicker: 'Offered to the macrophage', title: sp.label,
      badge: sp.alarm || rup ? { kind: 'yes', label: 'Alarm' } : { kind: 'no', label: 'No alarm' }, body,
    });
  }

  // legend: the sensors by place, firing ones marked; molecular names; the two-sign output key
  const legendEl = h('div', { class: 'pr-legend' });
  legendEl.style.setProperty('--pr-ink', SENSOR.lit);
  legendEl.style.setProperty('--pr-on', INK.white);
  const legendHead = h('div', { class: 'pr-legend__head' }, h('p', { class: 'pr-h' }, 'Sensors'));
  legendEl.append(legendHead);
  ctx.ui.toggle({
    label: 'Show molecular names', parent: legendHead,
    onChange: (on) => { S.mol = on; legendEl.classList.toggle('show-mol', on); names.refresh?.(); },
  });
  const items = new Map();
  const groups = h('div', { class: 'pr-groups' });
  for (const z of PLACES) {
    const ol = h('ol', null);
    for (const n of z.ns) {
      const s = SENSORS[n];
      const nameEl = n === 'S' ? 'STING, sensor 7’s partner on the ER' : s.name;
      const li = h('li', { dataset: { n: String(n) } },
        h('span', { class: 'pr-num', 'aria-hidden': 'true' }, String(n)),
        h('span', null, h('span', { class: 'visually-hidden' }, n === 'S' ? 'S. ' : `${n}. `), nameEl,
          s.mol ? h('span', { class: 'pr-mol' }, ` · ${s.mol}`) : '',
          h('span', { class: 'visually-hidden pr-state' }, '')));
      items.set(String(n), li);
      ol.append(li);
    }
    groups.append(h('div', { class: 'pr-group' }, h('p', { class: 'pr-h' }, z.label), ol));
  }
  legendEl.append(groups, h('p', { class: 'pr-note' }, NOTE));
  const keyIcon = (kind) => {
    const s = el('svg', { viewBox: '-8 -8 16 16', 'aria-hidden': 'true', focusable: 'false', 'data-fk-ids': `${ID}-key-${kind}` });
    if (kind === 'c') F.cytokine(s, { x: 0, y: 0, r: 5, from: 'macrophage' });
    else F.ifn1(s, { x: 0, y: 0, r: 7.6, from: 'macrophage' });
    return s;
  };
  legendEl.append(h('div', null, h('p', { class: 'pr-h' }, 'Cytokines the macrophage secretes'),
    h('ul', { class: 'pr-key' }, h('li', null, keyIcon('c'), h('span', null, KEY_C)), h('li', null, keyIcon('i'), h('span', null, KEY_I)))));
  ctx.controls.append(legendEl);
  function markLegend() {
    const lit = new Set(FIRE[S.scene].lit.map(String));
    for (const [n, li] of items) {
      li.classList.toggle('is-lit', lit.has(n));
      const s = li.querySelector('.pr-state');
      if (s) s.textContent = lit.has(n) ? ' (firing)' : '';
    }
  }

  // ================================================================ play, land, choose
  function show({ play = false } = {}) {
    tl?.kill(); tl = null;
    names.hide();
    st.redraw();
    if (!E?.run) { names.sync(); return; }
    const t = gsap.timeline({ paused: true, onComplete: () => names.sync() });
    E.pre(); E.run(t);
    tl = t;
    if (!play || ctx.reducedMotion || !ctx.visible || document.hidden) { t.progress(1); names.sync(); return; }
    names.sync();
    t.play();
  }
  /** after a layout change (focusStage redrew): the state at its end */
  function land() {
    tl?.kill(); tl = null;
    if (E?.run) { const t = gsap.timeline({ paused: true }); E.pre(); E.run(t); t.progress(1); }
    names.sync();
  }
  /** fade what the last suspect set off back toward idle, then play the next */
  function swap(fn) {
    leaving?.kill(); leaving = null;
    tl?.kill(); tl = null;
    if (ctx.reducedMotion || !E || S.sceneShown === 'idle') { fn(); return; }
    names.hide();
    const t = gsap.timeline({ onComplete: () => { leaving = null; fn(); } });
    F.fade(t, E.leave, 0, 0, 0.35);
    F.fade(t, E.back, 1, 0, 0.35);
    leaving = t;
  }
  function choose(v) {
    S.current = v; S.ruptured = false;
    tray.set(v);
    swap(() => { S.scene = v; S.sceneShown = v; markLegend(); show({ play: true }); });
    showCard();
    S.scene = v;
    markLegend();
  }
  function rupture() {
    if (S.current !== 'cancer' || S.ruptured) return;
    S.ruptured = true;
    leaving?.kill(); leaving = null;
    S.scene = 'rupture'; S.sceneShown = 'rupture';
    markLegend();
    showCard();
    show({ play: true });
    ctx.announce('The cancer cell bursts.');
  }

  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 2.1: a strip of a macrophage’s edge, magnified, with its eight numbered sensors in their places' },
    draw: (root, L) => { E = drawScene(root, L); },
    onLayout: () => { names.hide(); land(); },
  });
  S.sceneShown = 'idle';
  markLegend();
  land();
  for (const b of tray.buttons.values()) b.disabled = false;

  return {
    destroy() { tl?.kill(); leaving?.kill(); names.hide(); },
  };
}
