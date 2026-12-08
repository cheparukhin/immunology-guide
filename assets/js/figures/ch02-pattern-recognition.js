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
// Drawn locally in the kit's grammar (kit requests; ch07's DC sensing, ch11-oncolytic's RIG-I and
// ch12's STING agonists can reuse them): tlr (an ectodomain with a token-shaped recess, a stalk and
// the TIR domain), p2x7 (two halves round a pore, an ATP pocket each), rigI, cgas, cgamp, nlrp3 (loose
// wedges or a ring), sting (a V-dimer on the ER), vesicle (an endosome at molecular scale, with a
// tear), burstCell (a body or cancer cell broken open), brokenBacterium (two halves, contents out),
// and the tokens: LPS, flagellin, DNA ladder, ssRNA beads, dsRNA with its 5'-triphosphate, ATP and
// the urate needle; PROFILE holds each token's plug, shared by its sensor's recess.
import * as F from '../focus/index.js';

const ID = 'ch02-pattern-recognition';
const { INK, ROLE, el, g, mix, fx, polyD, circleD, rrect, tone } = F;
const D2R = Math.PI / 180;
const MOVE = F.EASE.move;

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 720 }, tablet: { w: 600, h: 850 }, compact: { w: 328, h: 990 } };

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
  7: { place: 'cytoplasm', name: 'Misplaced-DNA sensor', mol: 'cGAS', gloss: ['In the cytoplasm: any DNA loose there.', 'It makes cGAMP, for STING.'] },
  8: { place: 'cytoplasm', name: 'Damage sensor', mol: 'NLRP3 inflammasome', gloss: ['Binds nothing: assembles when potassium', 'leaks out or an endosome tears.'] },
  S: { place: 'cytoplasm', name: 'STING', mol: null, gloss: ['Sensor 7’s partner, on the ER membrane:', 'cGAMP sets it off; it triggers interferons.'] },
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
  cgamp: ['cGAMP', 'The messenger sensor 7 makes once it holds DNA; it sets off STING.'],
  own: ['The macrophage’s own DNA', 'Kept in the nucleus, out of sensor 7’s reach.'],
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
// the interferon sign (the kit's ifn1, a rounded rhombus) at about twice the cytokine dot (r 4.4), so
// its four corners read at every width; IFN_HALF: its half-width, tilted about 20°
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
  8: ['It activates IL-1β, an inflammatory', 'cytokine, which the cell then releases.'],
};
// Tab order by kind: each firing sensor is its own stop (the subject); idle ones share one
const ORDER = (scene) => ['suspect', 'token', ...FIRE[scene].lit.map((n) => `sensor-${n}`), 'swallowed', 'sensor', 'output', 'released-c', 'released-i', 'own', 'place', 'cell'];

// ------------------------------------------------------------------ inks
const SENSOR = ROLE.ink;
const UNLIT = 0.34;
const MAC = tone('macrophage', 'subject');
const MICROBE = (() => { const t = tone('bacteria', 'subject'); return { lit: t.lit, sh: t.sh, line: t.line, text: t.text }; })();
const TOKEN_ROLE = { bact: MICROBE, virus: ROLE.virus, alarm: ROLE.alarm, own: { lit: mix(MAC.nuc, MAC.nucSh, 0.4), sh: MAC.nucSh, line: MAC.nucSh } };
const T = {
  sensor: SENSOR.text, bact: MICROBE.text, virus: ROLE.virus.text, alarm: F.textOn(ROLE.alarm.line, INK.plate),
  healthy: tone('healthy', 'subject').text, cancer: tone('cancer', 'subject').text, mac: MAC.text,
};
const PALE_BADGE = mix(INK.type3, INK.plate, 0.25);

// ================================================================== local parts (kit grammar)
let K = 1;   // sensor scale for the current layout
const frame = (p, x, y, ang = 0, k = K) => g(p, { transform: `translate(${fx(x)} ${fx(y)})${ang ? ` rotate(${fx(ang)})` : ''}${k !== 1 ? ` scale(${fx(k)})` : ''}` });
/** a point of a frame placed at (x, y), turned by ang and scaled by K, from its local (u, v) */
function at(x, y, ang, u, v, k = K) {
  const a = ang * D2R, c = Math.cos(a), s = Math.sin(a);
  return [x + (u * c - v * s) * k, y + (u * s + v * c) * k];
}

// socket profiles: [x, depth] across a head's top edge (depth into the head)
const semi = (r, d, cx = 0, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (i * Math.PI) / n; return [cx + Math.cos(a) * r, Math.sin(a) * d]; });
const PROFILE = {
  lps: [[-15, 0], [-15, 12], [-9, 12], [-9, 0], [-3, 0], [-3, 12], [3, 12], [3, 0], [9, 0], [9, 12], [15, 12], [15, 0]],
  flagellin: semi(10, 10),
  dna: [[-17, 0], [-17, 11], [17, 11], [17, 0]],
  ssrna: [-15, -5, 5, 15].flatMap((c) => semi(5, 6, c, 8)),
  dsrna: [[-18, 0], [-18, 14], [-9, 14], [-9, 9], [17, 9], [17, 0]],
};
/** a head block from y0 (its base) to y1 (its top, y1 < y0), width w, its top cut by `prof` */
function headD(w, y0, y1, prof, rb = 8) {
  const h = w / 2, pts = [`M${fx(-h)},${fx(y1)}`];
  for (const [x, d] of prof || []) pts.push(`L${fx(x)},${fx(y1 + d)}`);
  pts.push(`L${fx(h)},${fx(y1)}`, `L${fx(h)},${fx(y0 - rb)}`, `Q${fx(h)},${fx(y0)} ${fx(h - rb)},${fx(y0)}`, `L${fx(-h + rb)},${fx(y0)}`, `Q${fx(-h)},${fx(y0)} ${fx(-h)},${fx(y0 - rb)}Z`);
  return pts.join('');
}

/** a double strand: two rails and rungs from x0 to x1 between y0 and y1 */
function ladder(p, x0, x1, y0, y1, R, rot = 0) {
  F.solid(p, rrect((x0 + x1) / 2, y0 + 1.4, x1 - x0, 2.8, 1.4), R, { size: 3, line: true, lw: 0.8, rot });
  F.solid(p, rrect((x0 + x1) / 2, y1 - 1.4, x1 - x0, 2.8, 1.4), R, { size: 3, line: true, lw: 0.8, rot });
  for (let x = x0 + 3; x < x1 - 1; x += 4.4) el('line', { x1: x, y1: y0 + 2.8, x2: x, y2: y1 - 2.8, stroke: R.line, 'stroke-width': 1.1 }, p);
}
/** a token in its local frame: the plug below y = 0 (into a recess), the body above */
function tokenLocal(p, kind, R, rot = 0) {
  const o = { line: true, lw: 0.9, rot };
  if (kind === 'lps') {
    for (const [a, b] of [[-14.4, -9.6], [-2.4, 2.4], [9.6, 14.4]]) F.solid(p, rrect((a + b) / 2, 5.5, b - a, 12.5, 1.6), R, { size: 6, ...o });
    F.solid(p, rrect(0, -4, 34, 9, 3), R, { size: 9, ...o });
    [[-4, -13], [2, -20], [-3, -27], [3, -34]].forEach(([x, y]) => F.solid(p, circleD(x, y, 4.2), R, { size: 8, ...o }));
  } else if (kind === 'flagellin') {
    F.solid(p, 'M-9.4,1A9.4,9.4 0 0 0 9.4,1L9.4,-26A9.4,9.4 0 0 0 -9.4,-26Z', R, { size: 18, ...o });
    for (const y of [-22, -14, -6]) el('line', { x1: -8, y1: y, x2: 8, y2: y + 3, stroke: R.line, 'stroke-width': 0.9, opacity: 0.7 }, p);
  } else if (kind === 'dna') {
    ladder(p, -16.6, 16.6, 0.8, 10.4, R, rot);
  } else if (kind === 'ssrna') {
    // the backbone along the dimples, a base in each, then the strand trailing away from the head
    el('path', { d: 'M-15,1.6L15,1.6Q22,1.6 25,-6L28,-16', fill: 'none', stroke: R.line, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, p);
    for (const c of [-15, -5, 5, 15]) F.dot(p, c, 1.6, 4.4, R);
    F.dot(p, 25, -6.5, 3.8, R); F.dot(p, 28, -16, 3.8, R);
  } else if (kind === 'dsrna') {
    for (const y of [3, 7.5]) { el('line', { x1: -8, y1: y, x2: 16, y2: y, stroke: R.line, 'stroke-width': 1.2 }, p); for (let x = -6; x <= 15; x += 5.2) F.dot(p, x, y, 2.4, R); }
    for (const y of [3, 7.5, 12]) F.dot(p, -13.5, y, 2.5, { lit: mix(R.lit, INK.white, 0.25), sh: R.line });
  } else if (kind === 'atp') {
    F.solid(p, rrect(0, 4, 9.6, 8.4, 1.5), R, { size: 8, ...o });
    F.solid(p, polyD([[-5, -1], [5, -1], [6, -6], [0, -10], [-6, -6]], true), R, { size: 8, ...o });
    [[3, -13], [6, -18], [9, -23]].forEach(([x, y]) => F.dot(p, x, y, 2.6, R));
  } else if (kind === 'crystal') {
    F.solid(p, polyD([[-26, 0], [0, -5], [26, 0], [0, 5]], true), R, { size: 10, ...o });
  }
}
/** a free token at (x, y), turned by ang */
function token(p, { x, y, kind, from = 'bact', ang = 0, k = 1 }) {
  const f = g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)}) scale(${fx(k)})` });
  tokenLocal(f, kind, TOKEN_ROLE[from], ang);
  return f;
}
/** a longer free DNA strand: a ladder along a gentle curve, as short straight pieces */
function strand(p, { x, y, len = 60, ang = 0, bend = 14, from = 'bact', k = 1 }) {
  const f = g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)}) scale(${fx(k)})` });
  const R = TOKEN_ROLE[from], n = Math.max(2, Math.round(len / 20));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n - 0.5, sub = g(f, { transform: `translate(${fx(t * len)} ${fx(bend * 4 * t * t)}) rotate(${fx(bend * 8 * t * 1.1)})` });
    ladder(sub, -len / n / 2 - 0.5, len / n / 2 + 0.5, -5, 5, R, ang);
  }
  return f;
}
/** a double-stranded RNA piece, free in the cytoplasm */
function dsPiece(p, { x, y, ang = 0, k = 1 }) {
  const f = g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)}) scale(${fx(k)})` });
  tokenLocal(f, 'dsrna', TOKEN_ROLE.virus, ang);
  return f;
}

/**
 * A Toll-like receptor (on the surface or in the endosome): an ectodomain block on a stalk through the
 * membrane, the TIR signalling domain past it (th: the membrane's thickness in px). prof: PROFILE key.
 * → { grp, recess: [x, y] (the token's seat), tail, head, side, ang }
 */
function tlr(p, { x, y, ang = 0, prof, th: thPx = 12, w = 46 }) {
  const th = thPx / K, top = -50;
  const f = frame(p, x, y, ang);
  el('line', { x1: 0, y1: -12, x2: 0, y2: th + 4, stroke: SENSOR.line, 'stroke-width': 4.4, 'stroke-linecap': 'round' }, f);
  el('line', { x1: 0, y1: -12, x2: 0, y2: th + 4, stroke: SENSOR.lit, 'stroke-width': 2, 'stroke-linecap': 'round' }, f);
  F.solid(f, rrect(0, th + 11, 20, 12, 4), SENSOR, { size: 12, line: true, lw: 1, rot: ang });
  F.solid(f, headD(w, -10, top, PROFILE[prof]), SENSOR, { size: 40, line: true, lw: 1.2, rot: ang });
  for (const yy of [-20, -27]) el('line', { x1: -w / 2 + 5, y1: yy, x2: w / 2 - 5, y2: yy, stroke: SENSOR.line, 'stroke-width': 0.8, opacity: 0.5 }, f);
  return { grp: f, ang, recess: at(x, y, ang, 0, top), tail: at(x, y, ang, 0, th + 30), head: at(x, y, ang, 0, top - 10), side: at(x, y, ang, w / 2 + 4, -30), foot: [x, y] };
}

/** The ATP-gated channel (P2X7): two halves spanning the membrane round a pore, an ATP pocket on each half's top. */
function p2x7(p, { x, y, th: thPx = 12 }) {
  const th = thPx / K;
  const f = frame(p, x, y, 0);
  const gap = 12, top = -20, bot = th + 8;
  const halves = [], pockets = [];
  for (const sg of [-1, 1]) {
    const hw = g(f);   // moved as one piece while the channel opens
    const xi = sg * gap / 2, xo = sg * (gap / 2 + 18), pk = sg * (gap / 2 + 9);
    const pocket = [[pk - 5 * sg, 0], [pk - 5 * sg, 8], [pk + 5 * sg, 8], [pk + 5 * sg, 0]];
    const d = polyD([[xi, bot], [xi, top + 4], ...pocket.map(([u, dd]) => [u, top + dd]), [xo, top], [xo + sg * 3, bot - 4], [xo, bot]], true);
    F.solid(hw, d, SENSOR, { size: 20, line: true, lw: 1.1 });
    halves.push({ g: hw, sg, shut: -sg * (gap / 2 - 0.8) * K });
    pockets.push({ g: hw, at: [pk, top] });
  }
  return { grp: f, halves, pockets, x, y, pore: at(x, y, 0, 0, top), tail: at(x, y, 0, 0, bot + 14), left: at(x, y, 0, -gap / 2 - 24, -6) };
}

/** RIG-I in the cytoplasm: a helicase head that grips a double strand by its triphosphate end; two CARDs below */
function rigI(p, { x, y, ang = 0 }) {
  const f = frame(p, x, y, ang);
  F.solid(f, headD(48, 0, -30, PROFILE.dsrna, 12), SENSOR, { size: 36, line: true, lw: 1.2, rot: ang });
  for (const [cx, cy] of [[-12, 9], [-2, 17]]) F.solid(f, rrect(cx, cy, 11, 9, 3.4), SENSOR, { size: 9, line: true, lw: 1, rot: ang });
  return { grp: f, ang, recess: at(x, y, ang, 0, -30), head: at(x, y, ang, 0, -42), right: at(x, y, ang, 28, -10), left: at(x, y, ang, -28, -14), tail: at(x, y, ang, 4, 24) };
}

/** cGAS: a rounded saddle that lies along DNA; holding DNA, it makes the messenger cGAMP */
function cgas(p, { x, y }) {
  const f = frame(p, x, y, 0);
  F.solid(f, headD(54, 0, -26, PROFILE.dna, 16), SENSOR, { size: 34, line: true, lw: 1.2 });
  return { grp: f, ang: 0, recess: at(x, y, 0, 0, -26), head: at(x, y, 0, 0, -38), right: at(x, y, 0, 31, -12), left: at(x, y, 0, -31, -12), tail: at(x, y, 0, 0, 8) };
}
/** cGAMP: a ring of two linked nucleotides, hollow, so it never reads as a cytokine dot */
function cgamp(p, { x, y, r = 3.4 }) {
  const f = g(p);
  for (const dx of [-r * 0.72, r * 0.72]) el('circle', { cx: x + dx, cy: y, r, fill: INK.paper, stroke: SENSOR.line, 'stroke-width': 1.6 }, f);
  return f;
}

/**
 * The NLRP3 inflammasome: seven wedges, loose when idle and closed into a ring round an empty centre
 * when it assembles. It holds nothing: it senses the disturbance, not a molecule. Each wedge is its
 * own group (drawn in the ring), with `loose`, the offset that scatters it.
 */
function nlrp3(p, { x, y, r = 24 }) {
  const f = frame(p, x, y, 0);
  const n = 7, ri = r * 0.38, wedges = [];
  const P2 = (rad, deg) => [rad * Math.cos(deg * D2R), rad * Math.sin(deg * D2R)];
  const R = F.rng(17);
  for (let i = 0; i < n; i++) {
    const a = -90 + (i * 360) / n, a0 = a - 180 / n + 4, a1 = a + 180 / n - 4;
    const wg = g(f);
    F.solid(wg, polyD([P2(ri, a0), P2(r, a0 - 2), P2(r * 1.02, a), P2(r, a1 + 2), P2(ri, a1)], true), SENSOR, { size: 14, line: true, lw: 1 });
    const [mx, my] = P2(r * 0.7, a);
    const out = 16 + R() * 16, side = (R() - 0.5) * 26, spin = (R() - 0.5) * 220;
    const ca = Math.cos(a * D2R), sa = Math.sin(a * D2R);
    wedges.push({ g: wg, mid: [mx, my], loose: { x: ca * out - sa * side, y: sa * out + ca * side, rotation: spin } });
  }
  return { grp: f, wedges, x, y, r: (r + 2) * K, tail: at(x, y, 0, 0, r + 14), right: at(x, y, 0, r + 8, 0), left: at(x, y, 0, -r - 8, 0), top: at(x, y, 0, 0, -r - 6) };
}
const scatter = (gsap, nl) => { for (const w of nl.wedges) gsap.set(w.g, { ...w.loose, transformOrigin: '50% 50%' }); };
const shut = (gsap, ch) => { for (const h of ch.halves) gsap.set(h.g, { x: h.shut }); };

/** STING: a V-shaped dimer standing on the ER's outer face */
function sting(p, { x, y }) {
  const f = frame(p, x, y, 0);
  for (const sg of [-1, 1]) F.solid(f, `M${sg * 2},2L${sg * 6},-6Q${sg * 16},-26 ${sg * 20},-24Q${sg * 26},-20 ${sg * 13},2Z`, SENSOR, { size: 16, line: true, lw: 1.1 });
  return { grp: f, x, y, seat: at(x, y, 0, 0, -14), right: at(x, y, 0, 28, -12), left: at(x, y, 0, -28, -12), head: at(x, y, 0, 0, -32) };
}

/** the endosome at molecular scale: its lumen, and its membrane whole and torn (a gap at `tear` deg) */
function vesicle(p, { cx, cy, r, th = 10, tear = -18, tw = 34 }) {
  const t = F.membraneTone('macrophage', 'subject');
  const grp = g(p);
  const lumen = el('circle', { cx, cy, r: r - th / 2, fill: mix(MAC.wash, INK.paper, 0.55), class: 'fk-ground' }, grp);
  const whole = g(grp), torn = g(grp);
  F.arcMembrane(whole, cx, cy, r, 0, 360, th, t);
  F.arcMembrane(torn, cx, cy, r, tear + tw / 2, tear + 360 - tw / 2, th, t);
  return { grp, lumen, whole, torn, cx, cy, r, gap: [cx + r * Math.cos(tear * D2R), cy + r * Math.sin(tear * D2R)] };
}

/** a body or cancer cell broken open: its outline cut by a ragged gap, its nucleus inside */
function burstCell(p, { x, y, r = 54, entity = 'healthy', gapDeg = 10, gapW = 60, emph = 'context' }) {
  const t = tone(entity, emph), f = g(p);
  const a0 = gapDeg + gapW / 2, a1 = gapDeg + 360 - gapW / 2, n = 60, P = [];
  const wob = entity === 'cancer' ? (i) => 1 + 0.07 * Math.sin(i * 0.55) + 0.04 * Math.sin(i * 1.3) : (i) => 1 + 0.035 * Math.sin(i * 0.9);
  for (let i = 0; i <= n; i++) { const a = (a0 + (i * (a1 - a0)) / n) * D2R, rr = r * wob(i); P.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
  const jag = (a, s) => { const rad = a * D2R; return [[x + r * 0.82 * Math.cos(rad + s * 0.06), y + r * 0.82 * Math.sin(rad + s * 0.06)], [x + r * 0.7 * Math.cos(rad), y + r * 0.7 * Math.sin(rad)]]; };
  const rim = [...jag(a0, -1).reverse(), ...P, ...jag(a1, 1)];
  el('path', { d: polyD([...rim, [x + r * 0.45 * Math.cos(gapDeg * D2R), y + r * 0.45 * Math.sin(gapDeg * D2R)]], true), fill: t.lit, opacity: 0.85 }, f);
  el('path', { d: polyD(rim, false), fill: 'none', stroke: t.line, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, f);
  const nr = entity === 'cancer' ? r * 0.38 : r * 0.3;
  F.solid(f, circleD(x - r * 0.15, y + r * 0.05, nr), { lit: t.nuc, sh: t.nucSh }, { size: 2 * nr });
  return { grp: f, x, y, r, mouth: [x + r * Math.cos(gapDeg * D2R), y + r * Math.sin(gapDeg * D2R)] };
}

/** a swallowed bacterium broken open: the kit's rod in two halves, pulled apart along a ragged break */
function brokenBacterium(p, { x, y, len, w, ang = -10, emph = 'context', root }) {
  const grp = g(p), halves = [];
  const zig = (sg) => {
    const pts = [];
    for (let i = 0; i <= 8; i++) { const v = -w + (i * 2 * w) / 8; pts.push([(i % 2 ? 3 : -3), v]); }
    const far = sg * (len + 20);
    return polyD([[far, -w * 1.4], ...pts.map(([u, v]) => [u, v * 1.4]), [far, w * 1.4]], true);
  };
  for (const sg of [-1, 1]) {
    const id = F.uid(root, 'bb');
    const cp = el('clipPath', { id }, grp);
    el('path', { d: zig(sg), transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)})` }, cp);
    const off = [Math.cos(ang * D2R) * sg * 13, Math.sin(ang * D2R) * sg * 13 + sg * 3];
    // the half rests pulled apart by off; a scene moves the wrapper inside it (from -off: together)
    const half = g(g(grp, { transform: `translate(${fx(off[0])} ${fx(off[1])})` }));
    const inner = g(half, { 'clip-path': `url(#${id})` });
    F.bacterium(inner, { x, y, len, w, ang, flagella: 0, emph });
    halves.push({ g: half, off });
  }
  return { grp, halves };
}

// ================================================================== geometry per layout
// window-local positions (P), the context macrophage, the readout block and the suspects' places
// (sus: bact [x, y, len, w], virus [x, y, r], cell [x, y, r] where body cells touch and drift back,
// crushed [x, y, r]); surface badges sit beside the heads, or under the membrane on phones (below)
function geom(name) {
  if (name === 'desktop') {
    return {
      name, compact: false, below: false,
      win: { x: 272, y: 70, w: 864, h: 634 },
      mac: { x: 146, y: 124, r: 58, ring: 0, rr: 13, lab: { x: 22, y: 240 }, gloss: 'its edge, magnified' },
      read: { mode: 'column', x: 22, y: 300, w: 200, gloss: true, cols: 13 },
      sus: { bact: [170, 56, 200, 56], virus: [211, 92, 46], cell: [214, 86, 56], crushed: [80, 96, 54] },
      P: { MY: 228, TH: 16, K: 1.1, s1: 122, s2: 300, s3: 470, endo: [200, 452, 114], e4: 232, e5: 308, tear: -24, s8: [480, 352], s7: [640, 458], s6: [796, 350], er: [600, 584, 290, 36], st: 648, nuc: [925, 730, 220], own: [222, 242],
        cytoCaps: [16, 262], outCaps: [848, 28, 'end'] },
    };
  }
  if (name === 'tablet') {
    return {
      name, compact: false, below: false,
      win: { x: 8, y: 118, w: 584, h: 520 },
      mac: { x: 56, y: 52, r: 34, ring: 90, rr: 11, lab: { x: 104, y: 46 }, gloss: 'its edge, magnified below' },
      read: { mode: 'split', x: 20, y: 668, w: 560, gloss: false, cols: 13, x2: 312 },
      sus: { bact: [150, 40, 176, 46], virus: [159, 76, 42], cell: [170, 78, 48], crushed: [62, 80, 48] },
      P: { MY: 190, TH: 14, K: 0.92, s1: 92, s2: 226, s3: 360, endo: [150, 384, 90], e4: 232, e5: 308, tear: -24, s8: [372, 296], s7: [452, 404], s6: [536, 296], er: [380, 500, 190, 26], st: 414, nuc: [670, 600, 200], own: [214, 232],
        cytoCaps: [14, 250], outCaps: [570, 26, 'end'] },
    };
  }
  return {
    name, compact: true, below: true,
    win: { x: 6, y: 104, w: 316, h: 600 },
    mac: { x: 40, y: 50, r: 28, ring: 90, rr: 10, lab: { x: 80, y: 44 }, gloss: 'its edge, magnified' },
    read: { mode: 'stack', x: 12, y: 726, w: 304, gloss: false, cols: 9 },
    sus: { bact: [130, 62, 150, 40], virus: [126, 72, 34], cell: [110, 72, 38], crushed: [50, 66, 40] },
    P: { MY: 190, TH: 12, K: 0.76, s1: 44, s2: 154, s3: 278, endo: [98, 360, 76], e4: 232, e5: 308, tear: -30, s8: [258, 280], s7: [232, 500], s6: [262, 396], er: [140, 572, 220, 30], st: 168, nuc: [360, 650, 140], own: [226, 240],
      cytoCaps: [12, 240], outCaps: [306, 22, 'end'], endoCaps: [10, 452, 'start'] },
  };
}

// label spots per scene and layout, window-local: [x, y, anchor, gloss] (gloss: null keeps the
// label's own, an array replaces it); a missing key leaves the label out on that layout
const SPOT = {
  desktop: {
    bacterium: { sus: [404, 92], lps: [158, 128], fla: [346, 136], swal: [336, 512], dna: [336, 430] },
    virus: { sus: [300, 52], ss: [336, 430], opened: [336, 512], ds: [604, 276] },
    crushed: { sus: [150, 28], atp: [600, 60], cry: [600, 136], k: [510, 300], tear: [336, 512], dna: [700, 412] },
    healthy: { sus: [340, 40], empty: [340, 138], own: [700, 492] },
    cancer: { sus: [340, 40], empty: [340, 138], own: [700, 492] },
    rupture: { sus: [300, 36], atp: [600, 60], k: [510, 300], leak: [336, 512], dna: [700, 412] },
  },
  tablet: {
    bacterium: { sus: [350, 72], lps: [118, 104], fla: [262, 110], swal: [262, 436], dna: [262, 352] },
    virus: { sus: [250, 56], ss: [262, 352], opened: [262, 436], ds: [400, 222] },
    crushed: { sus: [124, 30], atp: [430, 66], cry: [430, 128], k: [386, 258], tear: [262, 436], dna: [440, 342] },
    healthy: { sus: [300, 60], empty: [300, 112], own: [246, 448] },
    cancer: { sus: [300, 60], empty: [300, 112], own: [246, 448] },
    rupture: { sus: [250, 50], atp: [430, 66], k: [386, 258], leak: [262, 436], dna: [440, 342] },
  },
  compact: {
    bacterium: { lps: [66, 128, null, []], fla: [180, 128, null, []], swal: [10, 480, null, ['broken open']], dna: [184, 344, null, []] },
    virus: { sus: [190, 34], ss: [10, 480, null, ['single strand'], null, [[108, 432]]], ds: [184, 340, null, ['double strand']] },
    crushed: { atp: [10, 140, null, []], cry: [96, 22, null, []], k: [150, 238], tear: [10, 480], dna: [214, 456, null, []] },
    healthy: { sus: [184, 46, null, ['touches, then', 'drifts back']], empty: [170, 112, null, ['nothing here fits one'], 'Recesses empty'] },
    cancer: { sus: [184, 46, null, ['touches, then', 'drifts back']], empty: [170, 112, null, ['nothing here fits one'], 'Recesses empty'] },
    rupture: { sus: [176, 46, null, ['spills ATP', 'and DNA']], atp: [10, 140, null, []], k: [150, 238], leak: [10, 480], dna: [214, 456, null, []] },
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
  const names = F.namer(ctx, { order: () => ORDER(S.scene), onChange: (rec) => E?.lbl?.classList.toggle('is-off', !!rec) });
  const nm = (node, kind, name, gloss, fill = INK.type, o = {}) => (node ? names.add(node, { kind, name, gloss, fill, label: typeof name === 'string' ? name : o.label, ...o }) : null);
  const sensorName = (n) => () => (S.mol && SENSORS[n].mol ? `${SENSORS[n].name} (${SENSORS[n].mol})` : SENSORS[n].name);
  const nmSensor = (node, n, firing) => nm(node, firing ? `sensor-${n}` : 'sensor', sensorName(n), SENSORS[n].gloss, T.sensor, { label: n === 'S' ? 'STING' : `Sensor ${n}: ${SENSORS[n].name}`, pad: 6 });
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
      /** a sensor turns from pale to deep */
      light(els, at0, dur = 0.5) {
        for (const e of [].concat(els || [])) if (e) steps.push({ pre: () => F.setAlpha(e, UNLIT), run: (t) => F.fade(t, e, 1, at0, dur) });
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
    const conn = g(ctxG);
    const line = (a, b) => el('line', { x1: fx(a[0]), y1: fx(a[1]), x2: fx(b[0]), y2: fx(b[1]), stroke: INK.lead, 'stroke-width': 1, opacity: 0.7 }, conn);
    if (G.mac.ring === 0) { line([rx, ry - rr], [win.x, win.y]); line([rx, ry + rr], [win.x, win.y + win.h]); }
    else { line([rx - rr, ry], [win.x, win.y]); line([rx + rr, ry], [win.x + win.w, win.y]); }
    el('circle', { cx: rx, cy: ry, r: rr, fill: 'none', stroke: INK.lead, 'stroke-width': 1.3 }, ctxG);
    F.label(ctxG, { x: G.mac.lab.x, y: G.mac.lab.y, name: 'Macrophage', gloss: [G.mac.gloss], fill: T.mac });

    // the window
    const mg = F.magnifier(root, { x: win.x, y: win.y, w: win.w, h: win.h });
    const Wg = g(mg.inner, { transform: `translate(${win.x} ${win.y})` });
    const back = g(Wg), sus = g(Wg), mid = g(Wg), tok = g(Wg), front = g(Wg);
    const labs = g(root, { transform: `translate(${win.x} ${win.y})` });
    // the scene's labels step back while a name card is open (so no leader runs under it)
    const lbl = g(root, { transform: `translate(${win.x} ${win.y})`, class: 'pr-labs' });
    const TH = P.TH, MY = P.MY, face = MY - TH / 2;
    // cytoplasm and the plasma membrane
    el('rect', { x: -4, y: MY, width: win.w + 8, height: win.h - MY + 4, fill: mix(MAC.wash, INK.plate, 0.35), class: 'fk-ground' }, back);
    const memG = g(back);
    F.membrane(memG, -4, win.w + 4, MY, TH, F.membraneTone('macrophage', 'subject'));
    // the nucleus (its edge), with the macrophage's own DNA
    const [nx, ny, nr] = P.nuc;
    const nucG = g(back);
    el('circle', { cx: nx, cy: ny, r: nr, fill: mix(MAC.nuc, INK.plate, 0.62), class: 'fk-ground' }, nucG);
    el('circle', { cx: nx, cy: ny, r: nr, fill: 'none', stroke: mix(MAC.line, INK.plate, 0.3), 'stroke-width': 2.4 }, nucG);
    el('circle', { cx: nx, cy: ny, r: nr - 5, fill: 'none', stroke: mix(MAC.line, INK.plate, 0.55), 'stroke-width': 1 }, nucG);
    const ownG = g(back);
    const ownAt = F.polar(nx, ny, nr - 34 * K, P.own[0]);
    strand(ownG, { x: ownAt[0], y: ownAt[1], len: 54, ang: -60, from: 'own', bend: 10, k: K });
    const own2 = F.polar(nx, ny, nr - 44 * K, P.own[1]);
    strand(ownG, { x: own2[0], y: own2[1], len: 44, ang: 12, from: 'own', bend: 8, k: K });
    nm(nucG, 'place', 'Nucleus', ['Holds the macrophage’s own DNA.'], T.mac);
    nm(ownG, 'own', TOKEN_NAMES.own[0], TOKEN_NAMES.own[1], T.mac, { pad: 6 });
    // the ER and the endosome
    const [ex, ey, ew, eh] = P.er;
    const erG = g(back);
    F.er(erG, { x: ex, y: ey, w: ew, h: eh, sacs: 2, host: 'macrophage', emph: 'context' });
    nm(erG, 'place', 'ER membrane', ['The endoplasmic reticulum, where the cell', 'makes many proteins. STING sits on it.'], T.mac);
    const [cx, cy, cr] = P.endo;
    const ves = vesicle(back, { cx, cy, r: cr, th: TH - 2, tear: P.tear, tw: G.compact ? 40 : 34 });
    const torn = scene === 'crushed' || scene === 'rupture';
    F.setAlpha(ves.torn, torn ? 1 : 0);
    F.setAlpha(ves.whole, torn ? 0 : 1);
    nm(ves.grp, 'place', torn ? (scene === 'crushed' ? 'Torn endosome' : 'Leaky endosome') : 'Endosome',
      scene === 'bacterium' ? ['A bubble of membrane where the cell breaks', 'down what it took in. Here, a phagosome', 'fused with endosomes.']
        : torn ? (scene === 'crushed' ? ['A swallowed crystal has torn its membrane.'] : ['Some of the swallowed DNA', 'escapes into the cytoplasm.'])
          : ['A bubble of membrane where the cell', 'breaks down what it took in.'], T.mac);
    nm(memG, 'place', 'Plasma membrane', ['The cell’s outer membrane.', 'Sensors 1, 2 and 3 span it.'], T.mac);

    // the sensors
    const Sx = {};
    Sx[1] = tlr(mid, { x: P.s1, y: face, prof: 'lps', th: TH });
    Sx[2] = tlr(mid, { x: P.s2, y: face, prof: 'flagellin', th: TH });
    Sx[3] = p2x7(mid, { x: P.s3, y: face, th: TH });
    const onRing = (deg) => F.polar(cx, cy, cr - (TH - 2) / 2, deg);
    const [x4, y4] = onRing(P.e4), [x5, y5] = onRing(P.e5);
    Sx[4] = tlr(mid, { x: x4, y: y4, ang: P.e4 - 90, prof: 'ssrna', th: TH - 2 });
    Sx[5] = tlr(mid, { x: x5, y: y5, ang: P.e5 - 90, prof: 'dna', th: TH - 2 });
    Sx[6] = rigI(mid, { x: P.s6[0], y: P.s6[1] });
    Sx[7] = cgas(mid, { x: P.s7[0], y: P.s7[1] });
    Sx[8] = nlrp3(mid, { x: P.s8[0], y: P.s8[1] });
    const erTop = ey - eh / 2 + 3;
    Sx.S = sting(mid, { x: P.st, y: erTop });
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 'S']) { if (!fire.has(n)) F.setAlpha(Sx[n].grp, UNLIT); nmSensor(Sx[n].grp, n, fire.has(n)); }
    if (!fire.has(8)) scatter(gsap, Sx[8]);
    if (!fire.has(3)) shut(gsap, Sx[3]);

    // badges: pale, and deep over it for the sensors that fire
    const bAt = badgeSpots(G, Sx, face, erTop);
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
    if (P.endoCaps) F.caps(labs, P.endoCaps[0], P.endoCaps[1], 'Endosome', { fill: f3, anchor: P.endoCaps[2] });
    else F.caps(labs, cx, cy + cr - 24, 'Endosome', { fill: f3, anchor: 'middle' });
    return { G, P, win, root, back, sus, mid, tok, front, labs, lbl, Sx, fire, face, MY, TH, erTop, ves, pale, deep, nucG, ownG, mac };
  }

  function badgeSpots(G, Sx, face, erTop) {
    const k = K;
    const t4 = Sx[4].tail, t5 = Sx[5].tail;
    if (G.compact) {
      return {
        1: [Sx[1].foot[0] - 20, G.P.MY + 16], 2: [Sx[2].foot[0] - 20, G.P.MY + 16], 3: [Sx[3].x - 30, G.P.MY + 16],
        4: [t4[0] - 4, t4[1] - 15], 5: [t5[0] + 4, t5[1] - 15],
        6: [G.P.s6[0] - 40 * k, G.P.s6[1] - 26 * k], 7: [G.P.s7[0] - 44 * k, G.P.s7[1] - 22 * k], 8: [G.P.s8[0] - 40 * k, G.P.s8[1] - 24 * k], S: [G.P.st - 34 * k, erTop - 18 * k],
      };
    }
    return {
      1: [Sx[1].foot[0] + 40 * k, face - 32 * k], 2: [Sx[2].foot[0] + 40 * k, face - 32 * k], 3: [Sx[3].x - 38 * k, face - 26 * k],
      4: [t4[0] - 6, t4[1] - 18], 5: [t5[0] + 6, t5[1] - 18],
      6: [G.P.s6[0] - 44 * k, G.P.s6[1] - 24 * k], 7: [G.P.s7[0] - 46 * k, G.P.s7[1] - 20 * k], 8: [G.P.s8[0] - 40 * k, G.P.s8[1] - 22 * k], S: [G.P.st - 34 * k, erTop - 16 * k],
    };
  }

  // ---------------------------------------------------------------- shared scene pieces
  /** a token seated in a sensor's recess (its own group, so it can drop in) */
  function seat(c, sn, kind, from) {
    const s = c.Sx[sn], w = g(c.tok);
    const f = g(w, { transform: `translate(${fx(s.recess[0])} ${fx(s.recess[1])}) rotate(${fx(s.ang || 0)}) scale(${fx(K)})` });
    tokenLocal(f, kind, TOKEN_ROLE[from], s.ang || 0);
    return w;
  }
  /** the "+" chip of a firing sensor and the outputs it triggers: 'c' a cytokine dot, 'i' an interferon */
  function fires(c, [x, y], outs, dir = 1, n = null) {
    const grp = g(c.front), r = c.G.compact ? 8 : 9;
    F.chip(grp, { x, y, r, sign: 1, state: 'on' });
    // each output's half-width, with a 4.5 px gap after the chip and between outputs
    let at = r;
    outs.forEach((o) => {
      const half = o === 'c' ? 4.4 : IFN_HALF;
      const ox = x + dir * (at + 4.5 + half);
      at += 4.5 + 2 * half;
      if (o === 'c') F.cytokine(grp, { x: ox, y, r: 4.4, from: 'macrophage' });
      else F.ifn1(grp, { x: ox, y, r: IFN_R, from: 'macrophage' });
    });
    const kinds = new Set(outs);
    const what = kinds.has('c') && kinds.has('i') ? 'inflammatory cytokines and interferons' : kinds.has('i') ? 'interferons' : 'inflammatory cytokines';
    nm(grp, 'output', n === 'S' ? 'STING fires' : `Sensor ${n} fires`, FIRE_GLOSS[n] || [`It signals: the cell starts making`, `${what}.`], ROLE.go.text, { pad: 6 });
    return grp;
  }
  const lab = (c, key, o) => {
    const s = SPOT[c.G.name][c.scene]?.[key];
    if (!s) return null;
    return F.label(c.lbl, { x: s[0], y: s[1], anchor: s[2] || 'start', ...o, ...(s[3] ? { gloss: s[3] } : {}), ...(s[4] ? { name: s[4] } : {}), ...(s[5] ? { via: s[5] } : {}) });
  };
  /** the readout beside the window: sensors firing, a key of them, and what was released */
  function readout(c, sc, scene, times) {
    const { G } = c, R = G.read, root = c.root;
    const grp = g(root), fire = FIRE[scene];
    const items = fire.lit;
    const key = (p, x, y, it) => F.key(p, x, y, [it], { chars: 30, gap: R.gloss ? 8 : 2 });
    if (scene === 'idle') {
      F.caps(grp, R.x, R.y, 'Its sensors', { fill: INK.type2 });
      const all = [1, 2, 3, 4, 5, 6, 7, 8, 'S'];
      let y = R.y + 30, x = R.x;
      const two = R.mode !== 'column' && R.mode !== 'stack';
      all.forEach((n, i) => {
        if (two && i === 5) { x = R.x2; y = R.y + 30; }
        y = key(grp, x, y, { n, name: SENSORS[n].name, fill: PALE_BADGE });
      });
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
      if (R.mode === 'column') F.text(cg, R.x, R.y + 42, [[String(k), 'fk-read fk-num', INK.type], [' of 8', 'fk-name', INK.type2]], 'fk-read');
      else F.text(cg, R.mode === 'split' ? R.x2 - 30 : R.x + R.w, R.y, [[String(k), 'fk-name fk-num', INK.type], [' of 8', 'fk-gloss', INK.type2]], 'fk-name', { anchor: 'end' });
      counts.push(cg);
    }
    counts.forEach((cg, i) => {
      const t0 = ticks.length ? ticks[i] : times.end;
      if (i < counts.length - 1) sc.span(cg, t0, ticks[i + 1]);
      else sc.appear(cg, t0, 0.05);
    });
    let y = R.mode === 'column' ? R.y + 74 : R.y + 28;
    const keyItems = {};
    if (!items.length) {
      const nt = g(grp);
      F.text(nt, R.x, y, 'None', 'fk-name', { fill: INK.type });
      F.text(nt, R.x, y + 17, 'every recess stays empty', 'fk-gloss', { fill: INK.type2 });
      sc.appear(nt, times.end);
      y += R.mode === 'column' ? 50 : 40;
    } else {
      for (const n of items) {
        const kg = g(grp);
        const it = { n, name: n === 'S' ? 'STING, sensor 7’s partner' : SENSORS[n].name, fill: SENSOR.lit };
        if (R.gloss) it.gloss = DID[scene]?.[n];
        y = key(kg, R.x, y, it);
        keyItems[n] = kg;
        sc.appear(kg, times.lit?.[n] ?? times.end);
      }
    }
    // released
    const rel = g(grp);
    let rx = R.x, ry = y + (R.mode === 'column' ? 14 : 12);
    if (R.mode === 'split') { rx = R.x2; ry = R.y; }
    F.caps(rel, rx, ry, 'Released', { fill: INK.type2 });
    const RNG = F.rng(scene.length * 7 + 3);
    // cytokine dots on a 15.5 × 16 grid, `cols` to a row; the larger interferon rhombi on a 20 × 21
    // grid, as many to a row as the column's width `w` holds
    const rows = (x0, y0, n, kind, name, gloss, cols0, w) => {
      F.text(rel, x0, y0, [[`${n} `, 'fk-name fk-num', INK.type], [name, 'fk-name', INK.type]], 'fk-name');
      F.text(rel, x0, y0 + 17, gloss, 'fk-gloss', { fill: INK.type2 });
      const signs = g(rel);
      const ifn = kind === 'i', dx = ifn ? 20 : 15.5, dy = ifn ? 21 : 16, top = ifn ? 39 : 36;
      const cols = ifn ? Math.max(1, Math.floor((w - 2 * IFN_HALF) / dx) + 1) : cols0;
      for (let i = 0; i < n; i++) {
        const px = x0 + (ifn ? IFN_HALF : 7) + (i % cols) * dx + (RNG() - 0.5) * 2, py = y0 + top + Math.floor(i / cols) * dy + (RNG() - 0.5) * 2;
        if (!ifn) F.cytokine(signs, { x: px, y: py, r: 4.4, from: 'macrophage' });
        else F.ifn1(signs, { x: px, y: py, r: IFN_R, ang: 20 + (RNG() - 0.5) * 24, from: 'macrophage' });
      }
      nm(signs, `released-${kind}`, kind === 'c' ? 'Inflammatory cytokines' : 'Interferons',
        kind === 'c' ? ['Recruit immune cells. Drawn in the colour', 'of their sender, the macrophage.'] : ['Type I interferons, antiviral cytokines:', 'they put neighboring cells into an', 'antiviral state.'], T.mac, { pad: 4 });
      return y0 + top + Math.ceil(n / cols) * dy + 14;
    };
    if (!fire.nc && !fire.ni) {
      F.text(rel, rx, ry + 28, 'Nothing', 'fk-name', { fill: INK.type });
      F.text(rel, rx, ry + 45, 'no sensor fired', 'fk-gloss', { fill: INK.type2 });
    } else if (R.mode === 'stack') {
      const half = Math.floor(R.w / 2);
      if (fire.nc) rows(rx, ry + 28, fire.nc, 'c', 'cytokines', 'inflammatory', Math.floor((half - 10) / 15.5), half);
      if (fire.ni) rows(rx + half, ry + 28, fire.ni, 'i', fire.ni === 1 ? 'interferon' : 'interferons', 'antiviral', 0, half);
    } else {
      let yy = ry + 28;
      const w = R.mode === 'split' ? R.x + R.w - R.x2 : R.w;
      if (fire.nc) yy = rows(rx, yy, fire.nc, 'c', 'inflammatory cytokines', 'recruit immune cells', R.cols, w);
      if (fire.ni) rows(rx, yy, fire.ni, 'i', fire.ni === 1 ? 'interferon' : 'interferons', 'protect neighboring cells', 0, w);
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
    const out = { pre: sc.pre, run: sc.run, leave: [], dim: [], back: [], end: 0, lbl: c.lbl };
    let times = { end: 0 };
    if (scene === 'idle') readout(c, sc, scene, times);
    else times = SCENE[scene](c, sc, out);
    if (scene !== 'idle') out.leave.push(readout(c, sc, scene, times));
    for (const n of c.fire) {
      out.dim.push(c.Sx[n].grp); out.leave.push(c.deep[n]);
      sc.light(c.Sx[n].grp, times.lit[n]).appear(c.deep[n], times.lit[n]);
    }
    out.leave.push(c.sus, c.tok, c.front);
    if (scene === 'crushed' || scene === 'rupture') { out.leave.push(c.ves.torn); out.back.push(c.ves.whole); }
    out.end = times.end;
    return out;
  }

  const SCENE = {
    bacterium(c, sc, out) {
      const { P, Sx, G } = c, k = K, [cx, cy, cr] = P.endo;
      const [bx, by, len, w] = G.sus.bact;
      const bw = g(c.sus);
      const bac = F.bacterium(bw, { x: bx, y: by, len, w, ang: 180, flagella: 1, emph: 'subject' });
      for (const [u, a] of [[-0.6, 8], [-0.08, -6], [0.22, 10], [0.5, -8]]) token(bw, { x: bx + u * len * 0.5 * 1.6, y: by + w / 2 + 6, kind: 'lps', from: 'bact', ang: a + 180, k: 0.42 * k });
      nm(bw, 'suspect', 'Swimming bacterium', ['LPS on its outer wall,', 'flagellin in its tail.'], T.bact);
      sc.from(bw, [-(bx + len), -20], 0, 1.0);
      // LPS and flagellin drop into 1 and 2
      const lps = seat(c, 1, 'lps', 'bact'), fla = seat(c, 2, 'flagellin', 'bact');
      nmToken(lps, 'lps', T.bact); nmToken(fla, 'flagellin', T.bact);
      sc.appear([lps, fla], 0.85, 0.3).from(lps, [0, -34 * k], 0.85, 0.6).from(fla, [0, -34 * k], 0.95, 0.6);
      // the swallowed one, broken open in the endosome, its DNA spilling; one strand in 5's trough
      const swal = g(c.sus);
      const bb = brokenBacterium(swal, { x: cx - 6 * k, y: cy + 34 * k, len: 96 * k, w: 32 * k, ang: -12, emph: 'context', root: c.root });
      nm(swal, 'swallowed', 'Swallowed bacterium', ['In a phagosome, fused with endosomes:', 'digested, it spills its DNA.'], T.bact);
      const spill = g(c.tok);
      strand(spill, { x: cx - 4 * k, y: cy - 6 * k, len: 40 * k, ang: 30, from: 'bact', bend: 8 });
      nmToken(spill, 'bdna', T.bact);
      const dna = seat(c, 5, 'dna', 'bact');
      nmToken(dna, 'bdna', T.bact);
      sc.appear(swal, 1.8, 0.4);
      for (const hv of bb.halves) sc.from(hv.g, [-hv.off[0], -hv.off[1]], 2.2, 0.6);
      sc.appear(spill, 2.4, 0.4).appear(dna, 2.45, 0.3).from(dna, [cx - Sx[5].recess[0], cy + 20 * k - Sx[5].recess[1]], 2.45, 0.7);
      // fires
      const f1 = fires(c, [Sx[1].tail[0], Sx[1].tail[1]], ['c'], 1, 1);
      const f2 = fires(c, [Sx[2].tail[0], Sx[2].tail[1]], ['c'], 1, 2);
      const f5 = fires(c, [Sx[5].tail[0] + 16, Sx[5].tail[1] + 8], ['c'], 1, 5);
      sc.appear(f1, 1.65).appear(f2, 1.7).appear(f5, 3.25);
      // labels
      const L1 = lab(c, 'sus', { name: 'Swimming bacterium', fill: T.bact, to: [bx + len / 2 - 6, by + w / 2 - 4] });
      const L2 = lab(c, 'lps', { name: 'LPS', gloss: ['shed from the', 'outer wall'], fill: T.bact, to: [Sx[1].recess[0] + 8 * k, Sx[1].recess[1] - 22 * k] });
      const L3 = lab(c, 'fla', { name: 'Flagellin', gloss: ['tail protein'], fill: T.bact, to: [Sx[2].recess[0] + 9 * k, Sx[2].recess[1] - 16 * k] });
      const L4 = lab(c, 'swal', { name: 'Swallowed bacterium', gloss: ['broken open in an endosome'], fill: T.bact, to: [cx + 30 * k, cy + 42 * k] });
      const d5 = Sx[5].recess;
      const L5 = lab(c, 'dna', { name: 'Bacterial DNA', gloss: ['once it is digested'], fill: T.bact, to: [d5[0] + (cx - d5[0]) * 0.12, d5[1] + (cy - d5[1]) * 0.12] });
      sc.appear(L1?.grp, 0.7).appear([L2?.grp, L3?.grp], 1.3).appear(L4?.grp, 2.0).appear(L5?.grp, 3.0);
      return { lit: { 1: 1.35, 2: 1.45, 5: 3.05 }, end: 3.4 };
    },

    virus(c, sc) {
      const { P, Sx, G } = c, k = K, [cx, cy, cr] = P.endo;
      const [vx, vy, vr] = G.sus.virus;
      const vw = g(c.sus);
      F.virus(vw, { x: vx, y: vy, r: vr, spikes: 14, emph: 'subject' });
      nm(vw, 'suspect', 'Virus', ['Enlarged hundreds of times. Nothing', 'on its surface fits sensor 1 or 2.'], T.virus);
      sc.from(vw, [-(vx + vr * 2), -30], 0, 1.0);
      // in the endosome, an opened virus; its single strand lies in 4's dimples
      const ow = g(c.sus);
      const ox = cx + 22 * k, oy = cy + 40 * k;
      F.virus(ow, { x: ox, y: oy, r: 22 * k, spikes: 0, emph: 'context' });
      nm(ow, 'swallowed', 'Virus, opened', ['Swallowed into the endosome,', 'where it releases its RNA.'], T.virus);
      const ss = seat(c, 4, 'ssrna', 'virus');
      nmToken(ss, 'ssrna', T.virus);
      sc.appear(ow, 1.2, 0.4).appear(ss, 1.6, 0.3).from(ss, [ox - Sx[4].recess[0], oy - Sx[4].recess[1]], 1.6, 0.7);
      // in the cytoplasm, the copied double strands; one held by its odd end in 6
      const dsG = g(c.tok);
      const r6 = Sx[6].recess;
      dsPiece(dsG, { x: r6[0] - 14 * k, y: r6[1] + 74 * k, ang: -16, k });
      dsPiece(dsG, { x: r6[0] + 22 * k, y: r6[1] + 96 * k, ang: 12, k });
      nmToken(dsG, 'dsrna', T.virus);
      const ds = seat(c, 6, 'dsrna', 'virus');
      nmToken(ds, 'dsrna', T.virus);
      sc.appear(dsG, 2.1, 0.4).appear(ds, 2.3, 0.3).from(ds, [-10 * k, 74 * k], 2.3, 0.7);
      // both chips point their outputs inward, so none crosses the window's edge
      const f4 = fires(c, G.compact ? [Sx[4].tail[0] - 8, Sx[4].tail[1] + 24] : [Sx[4].tail[0] - 16, Sx[4].tail[1] + 8], ['c'], -1, 4);
      const f6 = fires(c, [P.s6[0] - 34 * k, P.s6[1] + 12 * k], ['i', 'i'], -1, 6);
      sc.appear(f4, 2.5).appear(f6, 3.2);
      const L1 = lab(c, 'sus', { name: 'Virus', gloss: ['nothing on it fits', 'sensor 1 or 2'], fill: T.virus });
      const s4 = Sx[4].recess;
      const L2 = lab(c, 'ss', { name: 'Viral RNA', gloss: ['single strand, in an endosome'], fill: T.virus, to: [s4[0] + 2 * k, s4[1] + 8 * k] });
      const L3 = lab(c, 'opened', { name: 'Virus, opened', gloss: ['in the endosome'], fill: T.virus, to: [ox + 20 * k, oy + 8 * k] });
      const L4 = lab(c, 'ds', { name: 'Viral RNA', gloss: ['double strand, made as', 'the virus copies itself'], fill: T.virus, to: [r6[0] - 20 * k, r6[1] - 2 * k] });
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
    const { G, P, Sx } = c, k = K;
    const [x, y, r] = G.sus.cell;
    const cw = g(c.sus);
    if (kind === 'healthy') F.healthyCell(cw, { x, y, r, sides: 6, seed: 8, mhc: 8, emph: 'subject' });
    else F.cancerCell(cw, { x, y, r, seed: 3, emph: 'subject' });
    nm(cw, 'suspect', kind === 'healthy' ? 'Healthy body cell' : 'Cancer cell',
      kind === 'healthy' ? ['Every molecule on it is ‘self’,', 'and in its proper place.'] : ['Built from the body’s own molecules;', 'intact, it spills nothing.'], T[kind]);
    const reach = c.face - 56 * k - (y + r + 8) + 4;
    sc.path(cw, [-(x + r * 2.2), -24], [[0, reach, 0, 1.1], [0, 0, 1.5, 1.0]]);
    const arw = g(c.front);
    F.arrow(arw, [[x + r * 0.9, y + r * 0.2], [x + r * 1.55, y - r * 0.5]], { color: INK.lead, w: 1.4 });
    sc.appear(arw, 2.3, 0.4);
    const L1 = lab(c, 'sus', { name: kind === 'healthy' ? 'Healthy body cell' : 'Cancer cell', gloss: ['touches, then drifts back'], fill: T[kind] });
    const L2 = lab(c, 'empty', { name: 'Every recess stays empty', gloss: ['nothing here fits one'], fill: T.sensor, to: [Sx[2].recess[0] + 12 * k, Sx[2].recess[1] - 2] });
    const [nx, ny, nr] = P.nuc;
    const oa = F.polar(nx, ny, nr - 34 * K, P.own[0]);
    const L3 = lab(c, 'own', { name: 'Its own DNA', gloss: ['kept in the nucleus'], fill: T.mac, to: [oa[0] - 8 * k, oa[1] - 12 * k] });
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
    burstCell(burstG, { x, y, r, entity: cancer ? 'cancer' : 'healthy', gapDeg: cancer ? 20 : 4, gapW: 62, emph: cancer ? 'subject' : 'context' });
    nm(burstG, 'suspect', cancer ? 'Cancer cell, dying messily' : 'Crushed body cell', [cancer ? 'Burst open: its ATP and DNA spill out.' : 'Burst open: ATP, DNA and uric acid', ...(cancer ? [] : ['spill out.'])], cancer ? T.cancer : T.healthy);
    if (cancer) sc.appear(burstG, 0.15, 0.5);
    else sc.from(cellW, [-(x + r * 2), -20], 0, 0.9);
    const ts = cancer ? 0.4 : 0.8;   // the spill starts
    // spilled ATP (two of them seat in 3's pockets), crystals (crushed only) and DNA
    const sp = SPILL[G.name][cancer ? 'rupture' : 'crushed'];
    const atpG = g(c.tok), cryG = g(c.tok), dnaG = g(c.tok);
    const mouth = [x + r * 0.9, y];
    for (const [ax, ay, a] of sp.atp) {
      const tg = g(atpG);
      token(tg, { x: ax, y: ay, kind: 'atp', from: 'alarm', ang: a, k: 0.9 * k });
      sc.from(tg, [mouth[0] - ax, mouth[1] - ay], ts, 0.9);
    }
    nmToken(atpG, 'atp', T.alarm);
    if (!cancer) {
      for (const [ax, ay, a] of sp.cry) {
        const tg = g(cryG);
        token(tg, { x: ax, y: ay, kind: 'crystal', from: 'alarm', ang: a, k: 0.9 * k });
        sc.from(tg, [mouth[0] - ax, mouth[1] - ay], ts + 0.15, 0.9);
      }
      nmToken(cryG, 'crystal', T.alarm);
    }
    for (const [ax, ay, a] of sp.dna) {
      const tg = g(dnaG);
      strand(tg, { x: ax, y: ay, len: 44 * k, ang: a, from: 'alarm', bend: 9 });
      sc.from(tg, [mouth[0] - ax, mouth[1] - ay], ts + 0.1, 0.9);
    }
    nmToken(dnaG, 'sdna', T.alarm);
    sc.appear([atpG, cryG, dnaG], ts, 0.3);
    // ATP seats in the channel's pockets, and it opens
    const ch = Sx[3];
    const seats = ch.pockets.map((pk) => {
      const w = g(pk.g);
      const f = g(w, { transform: `translate(${fx(pk.at[0])} ${fx(pk.at[1])})` });
      tokenLocal(f, 'atp', TOKEN_ROLE.alarm, 0);
      return w;
    });
    const tA = cancer ? 1.2 : 1.6;
    for (const w of seats) sc.appear(w, tA, 0.3).from(w, [0, -40], tA, 0.6);
    for (const hv of ch.halves) sc.settle(hv.g, { x: hv.shut }, tA + 0.6, 0.5);
    const kG = g(c.front);
    F.arrow(kG, [[ch.x, c.MY + 26 * k], [ch.x, c.face - 34 * k]], { color: INK.lead, w: 1.4 });
    nm(kG, 'token', TOKEN_NAMES.potassium[0], TOKEN_NAMES.potassium[1], INK.type, { pad: 8 });
    sc.appear(kG, tA + 0.9, 0.4);
    // the arrow from the channel to the damage sensor
    const s8 = Sx[8];
    const a38 = g(c.front);
    F.arrow(a38, [[ch.x - 12 * k, c.MY + 30 * k], [s8.x - 6 * k, s8.y - s8.r - 4]], { color: INK.lead, w: 1.2 });
    sc.appear(a38, tA + 1.1, 0.4);
    // inside: the endosome's breach (a swallowed crystal tears it; or DNA leaks out)
    const tB = cancer ? 2.2 : 3.2;
    const gp = c.ves.gap;
    const inside = g(c.tok);
    if (!cancer) {
      const xin = [cx + (gp[0] - cx) * 0.7, cy + (gp[1] - cy) * 0.7];
      token(inside, { x: xin[0], y: xin[1], kind: 'crystal', from: 'alarm', ang: Math.atan2(gp[1] - cy, gp[0] - cx) / D2R, k: 1.2 * k });
      nmToken(inside, 'crystal', T.alarm);
      sc.appear(inside, tB - 0.7, 0.4);
    }
    const dIn = g(c.tok);
    strand(dIn, { x: cx - 30 * k, y: cy + 40 * k, len: 40 * k, ang: 20, from: 'alarm', bend: 8 });
    nmToken(dIn, 'sdna', T.alarm);
    sc.appear(dIn, tB - 0.5, 0.4);
    sc.vanish(c.ves.whole, tB, 0.4).appear(c.ves.torn, tB, 0.4);
    const aT8 = g(c.front);
    F.arrow(aT8, [[gp[0] + 12 * k, gp[1] - 16 * k], [s8.x - s8.r - 6, s8.y + 8 * k]], { color: INK.lead, w: 1.2 });
    sc.appear(aT8, tB + 0.3, 0.4);
    // DNA out through the breach: one strand just outside it, one in 7's trough
    const out = g(c.tok);
    strand(out, { x: gp[0] + 30 * k, y: gp[1] + 18 * k, len: 40 * k, ang: -20, from: 'alarm', bend: 8 });
    nmToken(out, 'sdna', T.alarm);
    sc.appear(out, tB + 0.3, 0.3).from(out, [-30 * k, -14 * k], tB + 0.3, 0.6);
    const d7 = seat(c, 7, 'dna', 'alarm');
    nmToken(d7, 'sdna', T.alarm);
    const r7 = Sx[7].recess;
    sc.appear(d7, tB + 0.5, 0.3).from(d7, [gp[0] - r7[0], gp[1] - r7[1]], tB + 0.5, 0.9);
    const t7 = tB + 1.4, t8 = cancer ? 2.4 : 3.8;
    // the damage sensor assembles
    for (const w of s8.wedges) sc.settle(w.g, { ...w.loose, transformOrigin: '50% 50%' }, t8 - 0.5, 0.7);
    // cGAMP from 7 to STING
    const st0 = Sx.S, gm = g(c.front);
    const g1 = g(gm), g2 = g(gm);
    cgamp(g1, { x: st0.seat[0], y: st0.seat[1] });
    const gx2 = (r7[0] + st0.seat[0]) / 2 + 14 * k, gy2 = (r7[1] + st0.seat[1]) / 2 + 10 * k;
    cgamp(g2, { x: gx2, y: gy2 });
    nm(gm, 'token', TOKEN_NAMES.cgamp[0], TOKEN_NAMES.cgamp[1], T.sensor, { pad: 6 });
    const tS = t7 + 0.7;
    sc.appear([g1, g2], t7 + 0.1, 0.3).from(g1, [r7[0] - st0.seat[0], r7[1] + 10 * k - st0.seat[1]], t7 + 0.1, 0.6).from(g2, [r7[0] - gx2, r7[1] + 10 * k - gy2], t7 + 0.2, 0.5);
    // outputs
    const f8 = fires(c, [s8.tail[0], s8.tail[1]], cancer ? ['c'] : ['c', 'c'], 1, 8);
    const fS = fires(c, [st0.right[0] + 4, st0.right[1] - 2], ['i'], 1, 'S');
    sc.appear(f8, t8 + 0.3).appear(fS, tS + 0.3);
    // labels
    const L = [];
    const Ls = lab(c, 'sus', { name: cancer ? 'Cancer cell, dying' : 'Crushed body cell', gloss: [cancer ? 'spills ATP and DNA' : 'spills what belongs inside'], fill: cancer ? T.cancer : T.healthy });
    const a0 = sp.atp[0];
    const La = lab(c, 'atp', { name: 'ATP', gloss: ['opens channel 3'], fill: T.alarm, to: [a0[0] + 6 * k, a0[1] - 4 * k] });
    const Lc = cancer ? null : lab(c, 'cry', { name: 'Uric-acid crystal', gloss: ['forms outside cells'], fill: T.alarm, to: [sp.cry[1][0] + 6 * k, sp.cry[1][1]] });
    const Lk = lab(c, 'k', { name: 'K⁺ leaks out', fill: INK.type, to: [ch.x + 3, c.MY + 18 * k] });
    const Lt = lab(c, cancer ? 'leak' : 'tear', { name: cancer ? 'Leaky endosome' : 'Torn endosome', gloss: [cancer ? 'some DNA escapes' : 'by a swallowed crystal'], fill: T.mac, to: [gp[0] + 2, gp[1] + 10 * k] });
    const Ld = lab(c, 'dna', { name: 'Spilled DNA', gloss: ['escaped the endosome'], fill: T.alarm, to: [r7[0] + 18 * k, r7[1] - 6 * k] });
    L.push(Ls, La, Lc, Lk, Lt, Ld);
    sc.appear(Ls?.grp, ts).appear([La?.grp, Lc?.grp], ts + 0.6).appear(Lk?.grp, tA + 0.9).appear(Lt?.grp, tB + 0.2).appear(Ld?.grp, t7);
    return { lit: { 3: tA + 0.5, 8: t8, 7: t7, S: tS }, end: tS + 0.5 };
  }

  // where the spilled molecules land, window-local [x, y, ang]; the first ATP is the one its label names
  const SPILL = {
    desktop: {
      crushed: { atp: [[566, 80, -12], [200, 84, 8], [276, 136, -14], [364, 86, 10], [420, 156, 4]], cry: [[212, 172, -24], [528, 130, 18]], dna: [[318, 118, 8]] },
      rupture: { atp: [[566, 80, -12], [300, 128, 8], [392, 168, -10], [452, 70, 4]], dna: [[372, 118, 6], [480, 108, -18]] },
    },
    tablet: {
      crushed: { atp: [[398, 80, -12], [168, 104, 8], [210, 124, -14], [282, 78, 10], [300, 150, 4]], cry: [[160, 150, -24], [398, 138, 18]], dna: [[328, 112, 8]] },
      rupture: { atp: [[398, 80, -12], [256, 128, 8], [300, 160, -10], [344, 100, 4]], dna: [[300, 96, 6], [420, 120, -18]] },
    },
    compact: {
      crushed: { atp: [[110, 124, -12], [130, 60, 8], [204, 62, -14], [210, 120, 10]], cry: [[150, 100, -24], [252, 98, 18]], dna: [[238, 30, 8]] },
      rupture: { atp: [[104, 130, -12], [206, 116, 8], [262, 96, 4]], dna: [[220, 140, 6]] },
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
    const k = { lps: 0.4, flagellin: 0.52, bdna: 0.85, sdna: 0.85, ssrna: 0.62, dsrna: 0.85, atp: 0.62, crystal: 0.55 }[kind] || 0.6;
    const dy = { lps: 3.5, flagellin: 1.5, bdna: -7, sdna: -7, ssrna: -3, dsrna: -10, atp: 0, crystal: -3 }[kind] || 0;
    const from = kind === 'bdna' || kind === 'lps' || kind === 'flagellin' ? 'bact' : kind === 'ssrna' || kind === 'dsrna' ? 'virus' : 'alarm';
    const f = g(s, { transform: `translate(0 ${dy}) scale(${k})` });
    tokenLocal(f, kind === 'bdna' || kind === 'sdna' ? 'dna' : kind, TOKEN_ROLE[from]);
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
    for (const d of E.dim) t.to(d, { opacity: UNLIT, duration: 0.35, ease: F.EASE.fade }, 0);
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
