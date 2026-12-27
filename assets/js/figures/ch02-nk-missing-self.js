// ch02-nk-missing-self · Figure 2.3 "The missing-self balance", on the Focus kit (assets/js/focus/).
//
// One idea: the balance is the contact. An NK cell docks on a target cell; a window opens the
// contact at molecular scale as eight receptor stations, each an inhibitory receptor (a KIR) beside
// an activating one (NKG2D). A KIR that meets MHC class I lights a "−" chip, an NKG2D that meets a
// stress ligand (MICA) lights a "+", and a receptor facing bare membrane shows the dashed "off" ring.
// At the window's left end stand two contacts that no slider moves: a third kind of receptor on the
// everyday ligands any cell with a nucleus carries, each under a pale "+". So the window holds exactly
// the signals that lie on the balance, in every state.
// The value rule per receptor, live: a receptor that holds its partner is the subject, one with
// nothing to read is faint, the membranes are context, so the window shows at a glance which brakes
// are on and where class I is missing (named "No MHC class I" on a bare place).
// The KIR's elbow sits on the end of the class I molecule, off its peptide: NK cells sense that class I is
// there, hardly what it shows. Where a class I is missing its place is drawn, a dashed silhouette.
// The stations stand in two halves with a lane between them, where the NK cell fires. Each pair leans a
// little its own way about the point where its two molecules meet, so that no two stand alike and none lets go.
// On a phone the same contact runs in two tiers, one picture torn before the lane, so that its molecules keep a size
// at which each pair is seen to meet.
// The same chips are the weights on a beam balance that tilts by the model's net.
// The cell-scale view shows the moment that the window magnifies, with the verdict beside it on wide stages, in
// ch05-kill's grammar in the NK cell's tone: on a kill the granules mass at the contact and one fuses in the lane,
// whatever the stations hold (the NK cell sums its signals, then fires); what comes of it is a small pair by the
// verdict, as in ch03-antibody: the NK cell intact, the target apoptotic (an infected one keeps its virions
// inside). On a spare the bonds release, the NK cell's side of the window lifting
// well clear with the signals it summed, and the NK cell moves on; on a close call it stays docked.
//
// The model is the draft's, keyed to the molecules drawn (doubt 6): nM = round(window × 8) class I
// and nL = round(stress × 8) ligands at the contact; I = nM / 8, A = 0.2 + 0.8 × nL / 8 (0.2: the
// everyday activating signals from the few ligands any cell with a nucleus carries, two pale
// weights); net = A − I; killed if net ≥ 0.15, spared if net ≤ −0.10, otherwise a close call;
// tilt = clamp(net) × 18°. Each brake weighs 1.25 activating signals (8 brakes = 1.0, 10 activating
// signals = 1.0), drawn as a larger chip.
// Controls (the live figure's): the two sliders move everything live and say "Would be …" until the
// NK cell decides (doubt 1); four presets set the target and both sliders and decide; "Let the NK
// cell decide" runs it for the current sliders; "Replay" runs it again after a kill or a spare.
// Hover, tap or keyboard names every part (F.namer). Nothing moves on its own; reduced motion lands
// on end states.
//
// Cells and molecules are the kit's (nkCell pressed on its target, kir, nkg2d, mica, mhc1 and fusedGranule on a
// contactGround); the figure draws the balance and, from the kit's traced domains, the everyday contact.
import * as F from '../focus/index.js';

const ID = 'ch02-nk-missing-self';
const { INK, PEN, COLLAGEN, ROLE, MOL, SYN, g, el, fx, mix, solid } = F;
const D2R = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** wrap to at most `chars` a line, with the lines as even as that line count allows (no one-word last line) */
function wrapEven(str, chars) {
  const n = F.wrap(str, chars).length;
  let w = Math.ceil(str.length / n);
  while (w < chars && F.wrap(str, w).length > n) w++;
  return F.wrap(str, w);
}

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 700 }, tablet: { w: 600, h: 828 }, compact: { w: 328, h: 929 } };

// ------------------------------------------------------------------ the model
const N = 8;                                    // receptor stations at the contact
const ORDER_M = [3, 7, 1, 5, 0, 4, 2, 6];       // the stations that hold class I first, as the window fills
const ORDER_L = [4, 0, 6, 2, 5, 1, 7, 3];       // and stress ligands
const rankOf = (order) => { const r = []; order.forEach((s, i) => { r[s] = i; }); return r; };
const RANK_M = rankOf(ORDER_M), RANK_L = rankOf(ORDER_L);
const W = { brake: 1 / N, go: 0.8 / N };        // 0.125 and 0.1
function model(win, flags) {
  const nM = Math.round(win * N), nL = Math.round(flags * N);
  const I = nM * W.brake, A = 0.2 + nL * W.go;
  const net = Math.round((A - I) * 1000) / 1000;
  const verdict = net >= 0.15 ? 'killed' : net <= -0.1 ? 'spared' : 'close';
  return { nM, nL, I, A, net, verdict, tilt: clamp(net, -1, 1) * 18 };
}
const hasM = (i, nM) => RANK_M[i] < nM;
const hasL = (i, nL) => RANK_L[i] < nL;

const PRESETS = [
  { value: 'healthy', label: 'Healthy cell', type: 'healthy', win: 1.0, flags: 0.05 },
  { value: 'infected', label: 'Virus-infected cell hiding from T cells', type: 'infected', win: 0.15, flags: 0.7 },
  { value: 'kept', label: 'Cancer cell that kept its window', type: 'cancer', win: 0.9, flags: 0.55 },
  { value: 'emptied', label: 'Cancer cell that emptied its window', type: 'cancer', win: 0, flags: 0.65 },
];
const TYPE = {
  healthy: { name: 'Healthy cell', ent: 'healthy' },
  infected: { name: 'Infected cell', ent: 'healthy' },
  cancer: { name: 'Cancer cell', ent: 'cancer' },
};
// the healthy target once the reader has moved a slider off its preset: a cell covered in stress ligands is not healthy
const BODY = 'Body cell';
const windowWord = (v) => { const c = Math.round(v * N); return c === 8 ? 'Full' : c >= 5 ? 'Mostly full' : c >= 3 ? 'Half empty' : c >= 1 ? 'Nearly empty' : 'Empty'; };
const flagWord = (v) => { const c = Math.round(v * N); return c === 0 ? 'None' : c <= 2 ? 'A few' : c <= 5 ? 'Some' : 'Many'; };

// the verdict: a prediction while the sliders move (doubt 1), the outcome once the NK cell decides
const VERDICT = {
  spared: { kind: 'yes', would: 'Would be spared', word: 'Spared', why: 'The brakes outweigh the activating signals.', then: 'The bonds release; the NK cell moves on.' },
  close: { kind: 'partial', would: 'A close call', word: 'Close call', why: 'The two sides nearly balance.', then: 'It stays docked: a real contact this close could end either way.' },
  killed: { kind: 'no', would: 'Would be killed', word: 'Killed', why: 'The activating signals outweigh the brakes.', then: 'Granules fire; the target dies by apoptosis and the NK cell leaves intact.' },
};
// the killer-T-cell line, keyed to the class I drawn (doubts 5 and 6)
function tNote(type, nM) {
  if (nM === 0) return 'With no window at all, a killer T cell cannot see this cell.';
  if (type === 'healthy') return 'A killer T cell would see only normal fragments and move on.';
  if (nM >= 3) return 'A killer T cell can read this window and may spot the abnormal fragments (Chapters 4–5).';
  return 'With little left in the window, a killer T cell may miss this cell.';
}
// the emptied window's payoff, under the verdict once the NK cell has killed
const NOTE2 = 'Hiding from T cells made it visible to this NK cell.';

// names (hover, tap, keyboard): a name and one to three short gloss lines
const NAMES = {
  nk: ['NK cell', 'A natural killer cell: a large granular lymphocyte. It kills without prior exposure to its target.'],
  nkLeft: ['NK cell, after the kill', 'Unharmed: perforin spares the killer, and it moves on to its next target.'],
  nkSpared: ['NK cell', 'It let go: the brakes won, so it moves on to check other cells.'],
  healthy: ['Healthy cell', 'A body cell with a nucleus. Its window shows only fragments of its own proteins.'],
  body: [BODY, 'It has a nucleus. Its window shows only fragments of its own proteins.'],
  bodyEmpty: [BODY, 'It has a nucleus, but here no class I is left in its window.'],
  infected: ['Virus-infected cell', 'Some fragments in its window are viral (vermilion). Many viruses strip class I and also dodge NK cells; this shows only the principle.'],
  infectedEmpty: ['Virus-infected cell', 'Its virus has stripped all its class I. Many viruses also dodge NK cells; this shows only the principle.'],
  cancerKept: ['Cancer cell', 'It still shows class I, a few with abnormal fragments (vermilion), and raises stress ligands.'],
  cancerEmpty: ['Cancer cell', 'It has lost its class I, which hides it from killer T cells, but it still raises stress ligands.'],
  dead: ['Dying target', 'Apoptosis: it shrinks, blebs and breaks up. Nothing spills out.'],
  deadInfected: ['Dying target', 'Apoptosis: it shrinks and breaks up, its unfinished virions trapped in the fragments, which phagocytes clear.'],
  mhcPin: ['MHC class I', 'The shop window: fragments of the proteins the cell makes. NK cells sense mainly that it is there, hardly what it shows.'],
  stressPin: ['Stress ligand', 'MICA: raised when a cell is infected, damaged or turning cancerous.'],
  kir: ['Inhibitory receptor (a KIR)', 'It binds MHC class I and sends a brake signal (−).'],
  nkg2d: ['Activating receptor (NKG2D)', 'It binds stress ligands and sends an activating signal (+).'],
  mhc: ['MHC class I', 'The shop window. The inhibitory receptor senses mainly that it is there, hardly which fragment it holds.'],
  otherRec: ['Activating receptor (another kind)', 'An NK cell carries several kinds. This one holds an everyday ligand, so its signal (+) is always there.'],
  common: ['Everyday ligand', 'Any cell with a nucleus carries a few of these, healthy or not. They bind activating receptors.'],
  commonChip: ['Everyday activating signal (+)', 'Always there: sent by a receptor that holds an everyday ligand. It lies on the balance too, as pale as here.'],
  mica: ['Stress ligand (MICA)', 'MHC-like, but it holds no peptide and has no β2m. Healthy cells show very little.'],
  brakeChip: ['Brake signal (−)', 'Sent by an inhibitory receptor that holds MHC class I.'],
  goChip: ['Activating signal (+)', 'Sent by an activating receptor that holds a stress ligand.'],
  offChip: ['No signal', 'This receptor faces bare membrane: it has nothing to hold.'],
  granule: ['Granule', 'Fused with the NK cell’s membrane, it releases perforin and granzymes into the cleft.'],
  payload: ['Perforin and granzymes', 'Perforin opens pores in the target’s membrane; granzymes enter and trigger apoptosis.'],
  brakes: ['Brakes', 'One per class I the NK cell holds. Inhibition dominates: each outweighs one activating signal.'],
  gos: ['Activating signals', 'One per stress ligand held, plus the everyday ones. In real cells, very many can override a full window.'],
  everyday: ['Everyday activating signals', 'Any cell with a nucleus carries a few ligands for activating receptors. Red blood cells, with no nucleus, carry almost none and are spared.'],
  beam: ['The balance', 'Simplified: a real NK cell weighs many kinds of receptor at once.'],
  granulesCell: ['Granules', 'Sacs of perforin and granzymes. They gather at the contact only when the NK cell kills.'],
};

// ------------------------------------------------------------------ geometry per layout
// Text stays out of the cone between the contact's source ring and the window it opens. The
// receptors' names point at stations that fill early, the inhibitory one's left of the activating
// one's, as the receptors stand in every station and the pans hang. The NK cell's band is deep enough that the
// names in it clear the chips once they lift (strip.lift, nm: more where a nanometre is small, so that the gap is
// seen).
// cell.coneTo: where the cone's two lines meet the window's edge, where its corners lie too far off.
// strip.second: a phone's second tier, below the first by `gap` (its nkH and tgH; tear: px between a torn edge and the
// frame's line it stands in for). strip.lane: px left free in the middle, between the two halves: where the granule fires. sac: that granule's
// half width and half height. ev: px for each of the two everyday contacts at the left end; evGap: px between them
// and the first station. sway: how much of its lean (LEAN_M, LEAN_L) a pair takes. chipUp: how far a signal's disc
// stands above the membrane.
// after: the pair that shows the outcome of a kill, the two cells' x and r; its y, where it is not set, follows the
// verdict's last line. verdict.noteChars: the line width of the emptied window's payoff; tnote: the killer-T-cell line,
// under the verdict (before the payoff) or under the window; bal.glossBrake: the brakes' weight; bal.sum: what the
// sum of the activating signals calls the stress ligands' share
function geom(name) {
  if (name === 'compact') {
    return {
      name, phone: true,
      // top to bottom: the verdict with the payoff and the outcome, in a column beside the cells and clear of the
      // cone, the window, the T-cell line, the balance (nearest the sliders)
      bal: { cx: 164, cy: 813, half: 80, drop: 56, panW: 100, k: 0.72, base: 85, rB: 7.2, head: 727, glossBrake: ['each outweighs', 'one activating signal'], sum: 'from stress' },
      every: { x: 320, y: 919, anchor: 'end', lines: ['everyday activating signals'] },
      verdict: { x: 22, y: 34, chars: 23, s: 22, noteChars: 21 },
      after: { x: [58, 111], r: [19, 27] },
      tnote: { mode: 'window', x: 14, chars: 46, gap: 20 },
      cell: { x: 244, y: 196, r: 66, nr: 41, gap: 3, perMol: 1, drift: [-120, 48], src: 13, capsDy: 24, coneTo: [122, 314] },
      strip: { x: 4, y: 298, w: 320, s: 3.3, lift: 4.6, nkH: 74, tgH: 24, second: { gap: 6, tear: 10, nkH: 42, tgH: 47 }, pad: 3, lane: 50, ev: 19, evGap: 4, sway: 0.9, sac: [9.6, 9.4], chipR: 7.6, chipUp: 11.6, nkCaps: false },
      rec: { mode: 'band', kSt: 1, nSt: 2 },
    };
  }
  if (name === 'tablet') {
    return {
      name, phone: false,
      // the verdict over the balance, both above the cone's right edge; the T-cell line under the window
      bal: { cx: 430, cy: 268, half: 96, drop: 66, panW: 116, k: 0.88, base: 106, rB: 8.6, head: 174, glossBrake: ['each outweighs one activating signal'], sum: 'stress' },
      every: { x: 470, y: 404, lines: ['everyday activating', 'signals'] },
      verdict: { x: 318, y: 44, chars: 36, s: 26, noteChars: 30 },
      after: { x: [194, 258], y: 78, r: [24, 33] },
      tnote: { mode: 'window', x: 16, chars: 76, gap: 24 },
      cell: { x: 142, y: 336, r: 86, nr: 52, gap: 4, perMol: 2, drift: [-42, -46], src: 16, capsDy: 28, coneTo: [5, 372] },
      strip: { x: 5, y: 500, w: 590, s: 3.8, lift: 4.6, nkH: 92, tgH: 65, pad: 3, lane: 50, ev: 20.5, evGap: 6, sway: 0.8, sac: [10.5, 10], chipR: 8.8, chipUp: 13, nkCaps: true },
      rec: { mode: 'band', kSt: 3, nSt: 4 },
    };
  }
  // the window across the whole plate, its receptors as large as eight pairs and the two everyday contacts can
  // stand in a row; under
  // it, left to right, the two cells, the verdict on them, and the balance
  return {
    name, phone: false,
    bal: { cx: 846, cy: 522, half: 126, drop: 92, panW: 146, k: 1.05, base: 156, rB: 11.4, head: 432, glossBrake: ['each outweighs one activating signal'], sum: 'from stress' },
    every: { x: 1064, y: 588, lines: ['everyday', 'activating', 'signals'] },
    verdict: { x: 336, y: 470, chars: 38, s: 28, noteChars: 30 },
    after: { x: [384, 446], r: [23, 32] },
    tnote: { mode: 'verdict', chars: 40 },
    cell: { x: 196, y: 586, r: 75, nr: 45, gap: 4, perMol: 2, drift: [-130, 36], src: 15, capsDy: 30, coneTo: [122, 270] },
    strip: { x: 20, y: 56, w: 1112, s: 7, lift: 4, nkH: 86, tgH: 50, pad: 5, lane: 84, ev: 33, evGap: 12, sway: 1.25, sac: [22, 13], chipR: 12, chipUp: 17, nkCaps: true },
    rec: { mode: 'above', y: 28, kSt: 3, nSt: 4 },
  };
}

// ------------------------------------------------------------------ CSS
const CSS = `
[data-figure="${ID}"] .nk-sliders { display: flex; flex-wrap: wrap; gap: var(--s-3) var(--s-5); flex-basis: 100%; }
[data-figure="${ID}"] .nk-sliders .slider { flex: 1 1 16rem; }
[data-figure="${ID}"] .nk-presets { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--s-2); flex-basis: 100%; }
[data-figure="${ID}"] .nk-presets .btn { height: auto; min-height: var(--btn-h); padding-block: 0.4rem; white-space: normal; text-align: center; line-height: 1.25; justify-content: center; }
[data-figure="${ID}"].is-compact .nk-presets { grid-template-columns: repeat(2, minmax(0, 1fr)); }
[data-figure="${ID}"] [hidden] { display: none !important; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ------------------------------------------------------------------ parts of the figure's own
// where a station's molecules stand, nm from its class I: the KIR to the side of it, its elbow on the
// platform's end (off the peptide), then the pair of the activating receptor and its stress ligand.
// SPAN: from the class I's left edge to the stress ligand's right one
const ST = { left: 2.8, kir: 1.8, go: 9.5, span: 15.3 };
// how each pair stands, station by station: [its lean about the point where the two meet (degrees), nm up or
// down, nm aside]; LEAN_M the KIR on class I, LEAN_L NKG2D on the stress ligand (true: seen from behind)
const LEAN_M = [[-3.2, 0.3, 0], [2.4, -0.4, -0.05], [-1.2, 0.5, -0.2], [-4.4, -0.3, 0.8], [4.6, 0.15, 0], [1.4, 0.4, -0.2], [-2.6, -0.5, 0.45], [-1.6, 0.2, 0]];
const LEAN_L = [[3.6, -0.35, 0.1], [-4, 0.3, 0.2], [1.2, -0.1, -0.1, true], [-2.6, 0.4, 0.7], [4.4, 0.45, 0], [-1.4, -0.4, 0, true], [3, 0.3, 0.3], [-4.6, -0.2, 0.15]];
const LEAN_E = [[-2.8, 0.2], [3.2, -0.4, true]];

// the stress ligand, a step lighter than the kit's yellow: beside class I the two part in value as well as in hue
const LIGAND = { lit: mix(ROLE.alarm.lit, INK.paper, 0.36), sh: mix(ROLE.alarm.lit, ROLE.alarm.sh, 0.6), line: ROLE.alarm.line };
// the everyday weights: the activating colour, pale and opaque
const EVERYDAY = mix(ROLE.go.lit, INK.paper, 0.5);
// an everyday ligand: a grey sage, akin to its pale chip and to neither class I nor the stress ligand
const COMMON = MOL.cd45;

/** a slender stalk along pts ([x, y], px), cased in ink as the kit's are, w px wide */
function stalkOf(p, pts, w, set, emph) {
  const c = F.quiet(set, emph), d = F.I.toD(F.I.spline(pts, false, 0.5), 1), o = { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  el('path', { ...o, stroke: F.inkAt(emph), 'stroke-width': fx(w + 2) }, p);
  el('path', { ...o, stroke: mix(c.base, c.deep, 0.35), 'stroke-width': fx(w) }, p);
}
/** a traced molecule mirrored left to right about its foot, its light still from the upper left */
function mirrored(p, key, { x, y, ...o }) {
  const turn = 84;   // the kit shades by a group's turn: at this one the light, mirrored, falls where the page's does
  return F.traced(g(p, { transform: `translate(${fx(x)} ${fx(y)}) scale(-1 1) rotate(${turn})` }), key, { ...o, rot: -turn });
}
/** an everyday contact: on the NK cell another kind of activating receptor, one domain on a stalk; on the target the
 *  ligand it holds, two domains on a stalk (flip: both seen from the other side). Each stands in its own group; top,
 *  bot: their feet. → a point on the ligand */
function everydayPair(up, low, { top, bot, s, emph, flip = false }) {
  const k = s / 10, th = SYN.th * s, w = Math.max(1.6, 5.4 * k), rc = F.receptorSet('nk'), m = flip ? -1 : 1, at = (f, x, y) => [f.x + m * x * k, f.y + y * k], draw = flip ? mirrored : F.traced;
  stalkOf(up, [[-1, -th / k - 2], [0, 2], [-2, 16], [2.5, 30], [0, 46]].map(([x, y]) => at(top, x, y)), w, rc, emph);
  draw(up, 'pd1', { x: top.x, y: top.y, s, links: false, emph, tones: () => rc });
  stalkOf(low, [[4.5, th / k + 2], [3, -2], [5, -12], [3.2, -26]].map(([x, y]) => at(bot, x, y)), w, COMMON, emph);
  draw(low, 'b7', { x: bot.x, y: bot.y, s, links: false, emph, tones: () => COMMON });
  return at(bot, -2, -39);
}
/** the same ligand as a pin on a whole cell: two small domains on a stalk, len + 1.6 r tall */
function everydayPin(p, { x, y, ang, len, r }) {
  const at = (u, v) => { const [a, b] = F.polar(x, y, u, ang); return F.polar(a, b, v, ang + 90); }, o = { size: 2 * r, line: true, lw: 0.9 };
  stalkOf(p, [at(-0.5, 0), at(len * 0.5, 0)], 1.1, COMMON, 1);
  for (const [u, v, k] of [[len * 0.42 + 0.3 * r, 0.12 * r, 0.72], [len * 0.42 + 1.5 * r, -0.14 * r, 0.8]]) { const [cx, cy] = at(u, v); solid(p, F.I.toD(F.I.polar(cx, cy, (t) => k * r * (1 + 0.09 * Math.sin(2 * t + u)), 9), 1), { lit: COMMON.base, sh: COMMON.deep, line: COMMON.core, ink: PEN }, o); }
}

/** the edge along which a picture is torn: [[x, y], …] from y0 to y1 about x, ragged; two edges with the same `mid` height
 *  match, piece to piece */
function tornEdge(x, y0, y1, mid) {
  const step = 5.5, jag = (i) => { const q = F.rng(i + 90); q(); return (q() - 0.5) * 5 + 1.4 * Math.sin(i * 0.9); }, out = [[x + jag(Math.floor((y0 - mid) / step)), y0]];
  for (let i = Math.floor((y0 - mid) / step) + 1; mid + i * step < y1; i++) out.push([x + jag(i), mid + i * step]);
  return [...out, [x + jag(Math.ceil((y1 - mid) / step)), y1]];
}

// the balance: an old brass instrument, pale enough that the chips on it stay the subject
const BRASS = { lit: mix(COLLAGEN.base, INK.plate, 0.22), sh: mix(COLLAGEN.base, COLLAGEN.deep, 0.75), line: PEN, ink: PEN };
const turnedD = (half) => F.I.toD(F.I.spline([...half.map(([y, w]) => [w, y]), ...half.slice().reverse().map(([y, w]) => [-w, y])], true, 0.34), 1);
/** its stand: a turned pillar on a stepped foot, from the pivot (x, y) down to y + h */
function stand(p, { x, y, h, k }) {
  const grp = g(p, { transform: `translate(${fx(x)} ${fx(y)})` }), foot = 15 * k, H = h - foot, o = { line: true, lw: 1.2 };
  solid(grp, turnedD([[4 * k, 4 * k], [H * 0.1, 3.4 * k], [H * 0.13, 6.6 * k], [H * 0.17, 6.6 * k], [H * 0.2, 3.6 * k], [H * 0.5, 4.8 * k], [H * 0.72, 8.6 * k], [H * 0.82, 5 * k], [H * 0.86, 8 * k], [H * 0.9, 8 * k], [H * 0.93, 5.4 * k], [H + 2 * k, 13 * k]]), BRASS, { ...o, size: 16 * k });
  solid(grp, `M${fx(-13 * k)},${fx(H)}H${fx(13 * k)}C${fx(17 * k)},${fx(H + 6 * k)} ${fx(33 * k)},${fx(H + 4 * k)} ${fx(37 * k)},${fx(h - 5 * k)}H${fx(-37 * k)}C${fx(-33 * k)},${fx(H + 4 * k)} ${fx(-17 * k)},${fx(H + 6 * k)} ${fx(-13 * k)},${fx(H)}Z`, BRASS, { ...o, size: 12 * k });
  solid(grp, F.rrect(0, h - 2.4 * k, 84 * k, 5.4 * k, 1.8 * k), BRASS, { ...o, size: 6 * k });
  return grp;
}
/** its beam about the pivot: deep over the knife edge and tapering to an eye at each end, a needle down the pillar */
function beamOf(p, { half, k }) {
  const grp = g(p), top = [[-half - 5 * k, 0], [-half, -4.4 * k], [-half * 0.55, -5.4 * k], [-half * 0.18, -8.6 * k], [0, -12.5 * k], [half * 0.18, -8.6 * k], [half * 0.55, -5.4 * k], [half, -4.4 * k], [half + 5 * k, 0]];
  const low = [[half, 4 * k], [half * 0.55, 2.4 * k], [half * 0.18, 4.6 * k], [0, 8 * k], [-half * 0.18, 4.6 * k], [-half * 0.55, 2.4 * k], [-half, 4 * k]];
  const len = 58 * k;
  el('path', { d: `M${fx(-1.5 * k)},${fx(4 * k)}L0,${fx(len)}L${fx(1.5 * k)},${fx(4 * k)}Z`, fill: PEN }, grp);
  solid(grp, F.I.toD(F.I.spline([...top, ...low], true, 0.42), 1), BRASS, { size: 14 * k, line: true, lw: 1.3 });
  for (const q of [-1, 1]) el('circle', { cx: fx(q * half), cy: 0, r: fx(1.7 * k), fill: PEN }, grp);
  el('circle', { cx: 0, cy: 0, r: fx(4 * k), fill: BRASS.lit, stroke: PEN, 'stroke-width': 1.1 }, grp);
  return grp;
}
/** one pan hung from (0, 0): two cords to a shallow dish `drop` below, the weights standing in it
 *  → { grp, wts (their group, between the dish's far rim and its near wall), floor: y } */
function panOf(p, { w, drop, k }) {
  const grp = g(p), rx = w / 2, ry = 5 * k, y = drop, cord = mix(PEN, COLLAGEN.core, 0.35);
  el('path', { d: F.ellipseD(0, y, rx, ry), fill: mix(BRASS.sh, COLLAGEN.core, 0.18), stroke: PEN, 'stroke-width': 1 }, grp);
  el('path', { d: `M0,${fx(3.4 * k)}L${fx(-rx + 1.5)},${fx(y)}M0,${fx(3.4 * k)}L${fx(rx - 1.5)},${fx(y)}`, fill: 'none', stroke: cord, 'stroke-width': 1 }, grp);
  el('circle', { cx: 0, cy: fx(2.6 * k), r: fx(2.6 * k), fill: 'none', stroke: PEN, 'stroke-width': 1.2 }, grp);
  const wts = g(grp);
  solid(grp, `M${fx(-rx)},${fx(y)}A${fx(rx)},${fx(ry)} 0 0 0 ${fx(rx)},${fx(y)}C${fx(rx * 0.86)},${fx(y + 15 * k)} ${fx(rx * 0.4)},${fx(y + 17 * k)} 0,${fx(y + 17 * k)}C${fx(-rx * 0.4)},${fx(y + 17 * k)} ${fx(-rx * 0.86)},${fx(y + 15 * k)} ${fx(-rx)},${fx(y)}Z`, BRASS, { size: 16 * k, line: true, lw: 1.2 });
  return { grp, wts, floor: y + ry * 0.45 };
}
/** the places of n equal discs of radius r piled on a floor at y: rows of 4, 3, 2 and 1, each row in the
 *  hollows of the one below → [[x, y], …], the bottom row first, left to right */
function pile(n, r, gap, floor, base = 4) {
  const step = 2 * r + gap, rise = step * 0.875, out = [];
  for (let row = 0, left = n; left > 0; row++) {
    const cap = Math.max(1, base - row), m = Math.min(cap, left), slots = row ? cap : m;
    // a row not full keeps to its middle hollows
    const from = Math.floor((slots - m) / 2);
    for (let i = 0; i < m; i++) out.push([(from + i - (slots - 1) / 2) * step, floor - r - row * rise]);
    left -= m;
  }
  return out;
}

// ================================================================== the figure
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;
  const S = { type: 'healthy', win: 1.0, flags: 0.05, preset: 'healthy', decided: null };
  let E = null;          // what draw() made
  let tl = null;         // the running decision
  // one tracker for the figure's lifetime: the runtime pauses and resumes whichever decision is current
  ctx.track({ pause() { tl?.pause(); }, resume() { tl?.resume(); }, stop() { tl?.kill(); tl = null; } });
  let st = null;
  let M = model(S.win, S.flags);
  let keepTilt = false;  // a redraw for a new target type keeps the beam swinging

  const names = F.namer(ctx, {
    order: ['nk', 'target', 'nkLeft', 'dead', 'mhcPin', 'stressPin', 'kir', 'nkg2d', 'mhc', 'mica', 'otherRec', 'common', 'brakeChip', 'goChip', 'commonChip', 'offChip', 'granule', 'payload', 'brakes', 'gos', 'everyday', 'beam'],
    // a card stays off the partner of what it names: a molecule's off the receptors, ligands and chips
    // (it goes over the NK cell's band or under the target's membrane), a weight's off the pans' counts, a cell's off
    // the other cell and, on wide stages, off the zoom's lines and the verdict
    onChange: (rec) => { if (rec?.lane) leadDown(rec); },
    keepOut: (rec) => {
      if (!E) return [];
      // (once the NK cell has let go, its signals stand higher: a phone's card has to go over them)
      if (rec.inWin) { const up = E.G.phone && S.decided === 'spared' ? E.win.lift : 0; return E.win.tiers.map(({ zone }) => ({ ...zone, y0: zone.y0 - up })); }
      if (['brakes', 'gos', 'everyday'].includes(rec.kind)) return E.G.phone ? [] : [E.bal.counts];
      const wide = E.G.name === 'desktop';
      // (on a phone under the pair, off the words over it)
      if (rec.kind === 'dead' || rec.kind === 'nkLeft') return E.G.phone ? [[10, 14, 160, E.afterY - E.G.after.r[1] - 18], E.after] : [E.verdictG, E.after];
      if (rec.kind === 'target') return wide ? [E.nkWrap, E.verdictG, E.conn[0]] : [E.nkWrap];
      return rec.kind === 'nk' && wide && S.decided === 'spared' ? [E.tWrap, E.verdictG] : [];
    },
  });
  const nm = (node, kind, key, o = {}) => {
    if (!node) return null;
    const [name, gloss] = Array.isArray(key) ? key : NAMES[key];
    return names.add(node, { kind, name, gloss, ...o });
  };
  /** the card of a ligand in a phone's first tier stands over that tier: its leader comes down the clear lane beside
   *  the ligand's pair (rec.lane, its x), past the signals and the receptors, and the card stands over the lane */
  function leadDown(rec) {
    const card = E.root.querySelector('.fk-card'), plate = card?.querySelector('.fk-card-plate');
    if (!plate) return;
    const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => parseFloat(plate.getAttribute(k))), ring = card.firstElementChild.getBBox(), lane = rec.lane();
    if (y + h > ring.y) return;
    const nx = clamp(clamp(x, lane + 14 - w, lane - 14), 6, E.L.w - 6 - w), words = plate.nextElementSibling;
    plate.setAttribute('x', fx(nx));
    words.setAttribute('transform', `translate(${fx(nx - x)} 0) ${words.getAttribute('transform')}`);
    card.querySelector('.fk-lead')?.remove();
    el('path', { d: `M${fx(lane)},${fx(y + h)}L${fx(clamp(lane, ring.x + 3, ring.x + ring.width - 3))},${fx(ring.y)}`, class: 'fk-lead' }, card);
  }
  const T = (ent) => F.tone(ent).text;
  const tgtEnt = () => TYPE[S.type].ent;
  /** the target's name: a healthy cell only while its preset holds */
  const tgtName = () => (S.type === 'healthy' && !S.preset ? BODY : TYPE[S.type].name);
  const nameTarget = () => { for (const q of E?.tNames || []) if (q.textContent !== tgtName()) q.textContent = tgtName(); };

  // ---------------------------------------------------------------- the beam's tilt (a spring)
  const tilt = F.settle(ctx, { t: new F.Spring(M.tilt, 1.6, 0.6) }, ({ t }) => renderTilt(t));
  function renderTilt(deg) {
    const B = E?.bal;
    if (!B) return;
    const a = deg * D2R;
    B.beam.setAttribute('transform', `translate(${fx(B.cx)} ${fx(B.cy)}) rotate(${fx(deg)})`);
    for (const p of B.pans) {
      const x = B.cx + p.side * B.half * Math.cos(a), y = B.cy + p.side * B.half * Math.sin(a);
      p.g.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
      p.at = [x, y];
    }
    if (B.everyLab && B.everyTo) B.everyLab.retarget(B.everyTo());
  }

  // ================================================================ drawing
  function draw(root, L) {
    const G = geom(L.name);
    E = { G, L, root };
    const back = g(root), mid = g(root), front = g(root);
    const labs = g(root, { class: 'nk-labs', 'pointer-events': 'none' });
    E.labs = labs;
    const cone = g(back);
    drawCells(back, front, labs, G);
    drawWindow(mid, labs, G, cone, front);
    drawBalance(mid, labs, G);
    E.verdictG = g(root, { class: 'nk-verdict' });
    drawAfter(root, G);
    E.dynLabs = g(labs);
    applyCounts({ instant: true });
  }

  /** the target, alive, or dying by apoptosis: an infected one dies with its unfinished virions inside, trapped in the
   *  fragments */
  function targetCell(p, { x, y, r }, dying = false) {
    const type = S.type, vir = type === 'infected' ? { virions: [[-0.52, 0.2], [0.42, -0.34], [0.12, 0.6], [0.56, 0.3]] } : {};
    return type === 'cancer' ? F.cancerCell(p, { x, y, r, seed: 4, state: dying ? 'apoptotic' : 'alive' })
      : F.healthyCell(p, { x, y, r, sides: 7, seed: 3, state: dying ? 'apoptotic' : type === 'infected' ? 'infected' : 'healthy', ...vir });
  }
  /** what comes of a kill, small, by the verdict: the NK cell intact, its target dying. placed by drawVerdict */
  function drawAfter(root, G) {
    const A = G.after, p = E.after = g(root, { class: 'nk-after' }), nk = g(p), dead = g(p);
    F.nkCell(nk, { x: A.x[0], y: 0, r: A.r[0], seed: 5 });
    targetCell(dead, { x: A.x[1], y: 0, r: A.r[1] }, true);
    nm(nk, 'nkLeft', 'nkLeft', { fill: T('nk') });
    nm(dead, 'dead', S.type === 'infected' ? 'deadInfected' : 'dead', { fill: T(tgtEnt()) });
    F.setAutoAlpha(p, 0);   // gsap.set's write, without its read
  }

  // ---------------------------------------------------------------- cell scale: the NK cell docked on its target
  function drawCells(back, front, labs, G) {
    const C = G.cell, type = S.type, ent = tgtEnt();
    const tWrap = g(back), alive = g(tWrap);
    const tc = targetCell(g(alive), C);
    // the contact: the middle of the target's top
    const top = tc.edge(-90, 0);
    // surface molecules all round, skipping the contact (the window shows those): perMol pins per molecule
    const pinsM = g(alive, { class: 'fk-pins' }), pinsL = g(alive, { class: 'fk-pins' }), pinsE = g(alive, { class: 'fk-pins' });
    const slots = 2 * N * C.perMol, span = 360 - 92, len = Math.max(5, C.r * 0.075), pr = Math.max(3, C.r * (C.perMol > 1 ? 0.041 : 0.046)), q = F.rng(17);
    const pinM = [], pinL = [];
    // a pin that would lie under one of the zoom's lines stands a little to the side of it
    const ends = C.y < G.strip.y ? (C.coneTo || [G.strip.x, G.strip.x + G.strip.w]).map((x) => [x, G.strip.y]) : [];
    const clearOf = (a) => {
      // from the pin's foot, middle and head; each line leaves the ring where it is tangent to it, on its outer side
      const cy = top[1] - C.gap / 2, at = [0, len * 0.6, len + pr].map((o) => tc.edge(a, o));
      return Math.min(99, ...ends.flatMap(([ex, ey], i) => { const dx = ex - C.x, dy = ey - cy, L = Math.hypot(dx, dy), sd = i ? 1 : -1; return at.map(([hx, hy]) => Math.abs(((hx - C.x) * dy - (hy - cy) * dx) / L - sd * C.src)); }));
    };
    const aside = (a) => [0, 2, -2, 4, -4, 6, -6, 8, -8, 10, -10, 12, -12, 14, -14].map((d) => a + d).find((b) => clearOf(b) > pr + (G.phone ? 3.2 : 1.5)) ?? a;
    // class I and stress ligands in turn, and among them the everyday ligands, two for each molecule's pins (null)
    const round = Array.from({ length: slots }, (_, k) => (k % 8 === 4 ? [null, k] : [k])).flat();
    for (const [i, k] of round.entries()) {
      const a = aside(-90 + 46 + (i + 0.5 + (q() - 0.5) * (C.perMol > 1 ? 0.36 : 0.6)) * (span / round.length));   // a little uneven, as they drift
      const [px, py, n] = tc.edge(a, 0.4);
      if (k == null) {
        const grp = g(pinsE);
        everydayPin(grp, { x: px, y: py, ang: n, len: len * 0.9, r: pr * 0.92 });
        nm(grp, 'common', 'common', { fill: INK.type2, pad: 5 });
        continue;
      }
      const j = Math.floor(k / 2);
      if (k % 2 === 0) {
        const grp = g(pinsM);
        const hot = type !== 'healthy' && j % 4 === 1;
        F.mhcPin(grp, { x: px, y: py, ang: n, len, r: pr, role: hot ? 'hot' : 'pep' });
        pinM.push({ grp, group: j % N });
        nm(grp, 'mhcPin', 'mhcPin', { fill: INK.type2, pad: 5 });
      } else {
        const grp = g(pinsL);
        F.stressPin(grp, { x: px, y: py, ang: n, len, r: pr * 1.05 });
        pinL.push({ grp, group: (j + 3) % N });
        nm(grp, 'stressPin', 'stressPin', { fill: ROLE.alarm.text, pad: 5 });
      }
    }
    const tKey = () => (type === 'cancer' ? (M.nM ? 'cancerKept' : 'cancerEmpty') : `${type === 'healthy' && !S.preset ? 'body' : type}${M.nM ? '' : 'Empty'}`);
    nm(tc.grp.parentNode, 'target', 'healthy', { fill: T(ent), name: tgtName, label: () => `The target: ${tgtName()}`, gloss: () => NAMES[tKey()][1] });

    // the NK cell: one wrapper moved when it leaves; the docked body, pressed flat on the target's
    // surface, cross-fades to a round one
    const gap = C.gap, nr = C.nr;
    const nkX = C.x, nkY = top[1] - gap - nr * 0.62;
    const nkWrap = g(front, { class: 'nk-nk' });
    const docked = g(nkWrap), off = g(nkWrap);
    const dk = F.nkCell(docked, { x: nkX, y: nkY, r: nr, seed: 5, on: tc, gap, granules: false });
    // once it has let go, the NK cell is context
    F.nkCell(off, { x: nkX, y: nkY - nr * 0.12, r: nr * 0.96, seed: 5, emph: 'context' });
    F.setAutoAlpha(off, 0);
    // its granules, drawn here one by one, for they move: scattered (deciding), massed at the contact (killing)
    const face = dk.faceDist ?? nr * 0.6, grR = Math.max(2.6, nr * 0.085);
    const POSE = {
      // round its flanks, off the contact (the angles from straight down)
      scat: [-66, 72, -88, 94, -113, 117, -139, 141].map((d, i) => { const [ex, ey] = dk.edge(90 + d, -grR * (2.1 + (i % 3) * 0.5)); return [(ex - nkX) / nr, (ey - nkY) / nr]; }),
      clus: Array.from({ length: 8 }, (_, i) => { const row = i % 2, u = Math.floor(i / 2) - 1.5; return [(u + (row ? 0.5 : 0)) * 0.2, (face - grR * (row ? 4.2 : 2)) / nr - Math.abs(u) * 0.02]; }),
    };
    const grG = g(docked);
    const grs = POSE.scat.map((_, i) => { const w = g(grG); F.granule(w, { x: 0, y: 0, r: grR * (0.88 + 0.12 * ((i * 5) % 3)), seed: i + 2 }); return w; });
    const domes = [-0.17, 0.17].map((u) => { const w = g(docked); F.granule(w, { x: nkX + u * nr, y: nkY + face - 1, r: grR * 1.3, docked: true, dir: 1 }); return w; });
    F.setAutoAlpha(domes, 0);
    const placeGr = (pose) => grs.forEach((w, i) => { const [u, v] = POSE[pose][i]; gsap.set(w, { x: nkX + u * nr, y: nkY + v * nr }); });
    placeGr('scat');
    nm(nkWrap, 'nk', 'nk', { fill: T('nk'), gloss: () => NAMES[S.decided === 'spared' ? 'nkSpared' : 'nk'][1] });
    const nkCaps = g(nkWrap);
    F.caps(nkCaps, nkX, nkY - nr * 1.08 - 11, 'NK cell', { anchor: 'middle', fill: T('nk') });

    // the target's name under it
    E.tNames = [F.caps(labs, C.x, C.y + C.r + C.capsDy, TYPE[type].name, { anchor: 'middle', fill: T(ent) })];

    // the source ring on the cleft
    E.src = { x: C.x, y: top[1] - gap / 2, r: C.src };
    Object.assign(E, { tWrap, pinM, pinL, nkWrap, docked, round: off, grs, domes, POSE, placeGr, nk: { x: nkX, y: nkY, r: nr } });
  }

  // ---------------------------------------------------------------- the contact at molecular scale
  function drawWindow(mid, labs, G, cone, front) {
    const Sx = G.strip, s = Sx.s, sb = F.synapseBands(s);
    E.stations = Array(N);
    const { x, y, w, second } = Sx, ev = 2 * Sx.ev + Sx.evGap;   // ev: the everyday contacts' stretch, at the left end
    // one tier, or two: each the same strip of contact, the NK cell's band above it (nkH) and the target's below (tgH)
    const tierAt = (y0, { nkH, tgH }) => { const cy = y0 + nkH - sb.yT + sb.th / 2 + 4; return { y0, cy, y1: cy + sb.yB + sb.th / 2 + tgH }; };
    const tiers = [tierAt(y, Sx)];
    if (second) tiers.push(tierAt(tiers[0].y1 + second.gap, second));
    const lastT = tiers[tiers.length - 1], h = lastT.y1 - y;
    const box = { x, y, w, h };
    const mg = F.magnifier(mid, box);
    const lift = Sx.lift * s;
    // the two cells' bands, gently curved, the NK cell's drawn past the window so that a lift shows no paper.
    // The membranes are context: the molecules that read, and the places with nothing to read, lead
    for (const [i, q] of tiers.entries()) {
      const I = g(mg.inner);
      if (second) { const id = F.uid(mid, 'tier'); el('rect', { x, y: q.y0, width: w, height: q.y1 - q.y0 }, el('clipPath', { id }, mg.grp)); I.setAttribute('clip-path', `url(#${id})`); }
      q.B = F.contactGround(I, { box: [x, q.y0, x + w, q.y1], s, y: q.cy, over: lift + 6, wave: { amp: s * 0.36, length: w * 0.62, phase: 0.8 + 2.3 * i }, top: { entity: 'nk', emph: 'context' }, bottom: { entity: tgtEnt(), emph: 'context' } });
      q.tg = g(I); q.killG = g(I); q.nkS = g(I);   // the target's molecules, the kill, the NK cell's side
      q.nkS.append(q.B.top.grp);
      // zone: what a molecule's card keeps off. bandY: where the target's cytoplasm begins
      q.bandY = q.cy + sb.yB + sb.th / 2;
      q.zone = { x0: x, x1: x + w, y0: q.B.yTf - sb.th - Sx.chipUp - Sx.chipR - 7, y1: q.bandY + 2 };
    }
    // the stations, in two halves with a lane between them; in two tiers, the picture is torn before the lane
    const half = N / 2, tear = second ? second.tear : 0, pw = second ? (w - tear - Sx.lane - Sx.pad) / half : (w - 2 * Sx.pad - ev - Sx.lane) / N;
    const xl = second ? x + tear + Sx.lane / 2 : x + Sx.pad + ev + half * pw + Sx.lane / 2;
    const tierOf = (k) => tiers[second && k >= half ? 1 : 0];
    const x0 = (k) => (k < half ? (second ? x + w - tear - (half - k) * pw : x + Sx.pad + ev + k * pw) : xl + Sx.lane / 2 + (k - half) * pw) + (pw - ST.span * s) / 2;
    const pad = G.phone ? 2 : 4;
    if (second) {
      // the tear: the plate shows between the two pieces, whose torn ends match; the frame runs round what is left
      const [t0, t1] = tiers, R = tornEdge(x + w - tear * 0.6, t0.y0, t0.y1, t0.cy), Lf = tornEdge(x + tear * 0.6, t1.y0, t1.y1, t1.cy), pts = (q) => q.map(([a, b]) => `${fx(a)},${fx(b)}`).join('L');
      el('path', { d: `M${pts([[x + w + 2, y - 2], [R[0][0], y - 2], ...R, [x - 2, t0.y1], [x - 2, t1.y1 + 2], [Lf[Lf.length - 1][0], t1.y1 + 2], ...Lf.slice().reverse(), [x + w + 2, t1.y0]])}Z`, fill: INK.plate, class: 'fk-ground' }, mg.grp);
      const o = { fill: 'none', stroke: PEN, 'stroke-linejoin': 'round' };
      for (const [e, sx, q] of [[R, x, t0], [Lf, x + w, t1]]) {
        el('path', { ...o, d: `M${pts([e[0], [sx, q.y0], [sx, q.y1], e[e.length - 1]])}`, 'stroke-width': 1.1 }, mg.grp);
        el('path', { ...o, d: `M${pts(e)}`, 'stroke-width': 0.8 }, mg.grp);
      }
      mg.rim.remove();
    }
    // a pair leans about the point where its two molecules meet, SYN.mhcTop over the target: both of its feet stay in
    // their membranes. → { tf, at(point) }
    const lean = (B, X, [sway, up = 0]) => {
      const deg = sway * Sx.sway, c = [X, B.at(X).yBf - SYN.mhcTop * s], t = deg * D2R, dy = -up * s;
      return { tf: `translate(0 ${fx(dy)}) rotate(${fx(deg)} ${fx(c[0])} ${fx(c[1])})`, at: ([px, py]) => [c[0] + (px - c[0]) * Math.cos(t) - (py - c[1]) * Math.sin(t), c[1] + dy + (px - c[0]) * Math.sin(t) + (py - c[1]) * Math.cos(t)] };
    };
    // a signal, inside the NK cell over its receptor's tail
    const chipAt = (B, X, o) => ({ x: X, y: B.at(X).yTf - sb.th - Sx.chipUp, r: Sx.chipR, ...o });
    // where a card's leader comes down to a ligand of the first of two tiers: an x between two pairs (leadDown())
    const lane = (i, at) => (second && i < half ? at : null);
    for (let i = 0; i < N; i++) {
      const tier = tierOf(i), { B, tg, nkS } = tier, foot = (side, X) => ({ ...B.foot(side, X), s });
      const LM = LEAN_M[i], LL = LEAN_L[i], mx = x0(i) + (ST.left + (LM[2] || 0)) * s, kx = mx + ST.kir * s, gx = x0(i) + (ST.left + ST.go + (LL[2] || 0)) * s;
      const vM = lean(B, mx, LM), vL = lean(B, gx, LL), flip = !!LL[3];
      // a receptor that holds its partner is the subject; under it, always there, the same receptor pale. Its signal
      // stands with it (one ring names the two)
      const two = (draw, X, kind, v, more = {}) => {
        const wrap = g(nkS), body = g(wrap, { transform: v.tf }), o = { ...foot('top', X), ...more };
        draw(body, { ...o, emph: 'faint' });
        const on = draw(body, o), pt = {};
        for (const q of Object.keys(on.at)) pt[q] = v.at(on.at[q]);
        nm(wrap, kind, kind, { fill: T('nk'), pad, inWin: true });
        return { ...pt, wrap, on: on.grp };
      };
      const K = two(F.kir, kx, 'kir', vM), Nk = two(F.nkg2d, gx, 'nkg2d', vL, { flip });
      // class I and MICA are drawn at every station and shown by count; where class I is missing, its place
      const pep = S.type === 'cancer' && i % 4 === 1 ? 'neo' : S.type === 'infected' && i % 4 === 1 ? 'foreign' : 'self';
      const goneG = g(tg, { transform: vM.tf }), gone = F.mhc1(goneG, { ...foot('bottom', mx), absent: true });
      const mhcG = g(tg), Mh = F.mhc1(g(mhcG, { transform: vM.tf }), { ...foot('bottom', mx), peptide: pep, form: pep === 'self' ? ['self1', 'self2', 'self3'][i % 3] : null });
      nm(mhcG, 'mhc', 'mhc', { fill: INK.type2, pad, inWin: true, lane: lane(i, () => (i ? columnK(E.stations[i]) : (E.common[1][0] + kx) / 2)) });
      const micaG = g(tg), Mi = F.mica(g(micaG, { transform: vL.tf }), { ...foot('bottom', gx), role: LIGAND, flip });
      nm(micaG, 'mica', 'mica', { fill: ROLE.alarm.text, pad, inWin: true, lane: lane(i, () => columnN(E.stations[i])) });
      // on when the receptor holds its partner, off (dashed, empty) when it holds nothing
      const chip = (wrap, X, sign) => {
        const on = g(wrap), off = g(wrap), key = sign < 0 ? 'brakeChip' : 'goChip';
        F.chip(on, chipAt(B, X, { sign, state: 'on' }));
        F.chip(off, chipAt(B, X, { sign, state: 'off', ...(G.phone ? { r: 0.85 * Sx.chipR } : {}) }));
        nm(on, key, key, { fill: sign < 0 ? ROLE.brake.text : ROLE.go.text, inWin: true });
        nm(off, 'offChip', 'offChip', { fill: INK.type2, inWin: true });
        return { on, off };
      };
      const chK = chip(K.wrap, K.foot[0], -1), chN = chip(Nk.wrap, Nk.foot[0], 1);
      E.stations[i] = { i, tier, K, Nk, mhcG, micaG, gone: goneG, chK, chN, at: { mhc: vM.at(Mh.at.b2m), mica: vL.at(Mi.a3), none: vM.at(gone.at.foot) } };
    }
    // the everyday contacts, the same in every state
    E.common = LEAN_E.map((v, i) => {
      const { B, nkS, tg } = tiers[0], X = x + Sx.pad + (i + 0.5) * Sx.ev + (G.phone ? 1 : 0), V = lean(B, X, v), wrap = g(nkS), lig = g(tg);
      const held = everydayPair(g(wrap, { transform: V.tf }), g(lig, { transform: V.tf }), { top: B.foot('top', X), bot: B.foot('bottom', X), s, emph: 0.62, flip: !!v[2] });
      nm(wrap, 'otherRec', 'otherRec', { fill: T('nk'), pad, inWin: true });
      nm(lig, 'common', 'common', { fill: INK.type2, pad, inWin: true, lane: lane(0, () => (X + (i ? E.stations[0].K.foot[0] : X + Sx.ev)) / 2) });
      const c = g(wrap);
      F.chip(c, chipAt(B, V.at([X, B.at(X).yTf])[0], { sign: 1, state: 'on', color: EVERYDAY }));
      nm(c, 'commonChip', 'commonChip', { fill: ROLE.go.text, inWin: true });
      return V.at(held);
    });
    // columns: the clear one left of a station's KIR, and right of its NKG2D
    const St = E.stations;
    const columnK = (q) => (q.K.foot[0] + (q.i % half ? St[q.i - 1].Nk.foot[0] : q.K.foot[0] - 8.2 * s)) / 2, columnN = (q) => (q.Nk.foot[0] + ((q.i + 1) % half ? St[q.i + 1].K.foot[0] : q.Nk.foot[0] + 8.2 * s)) / 2;
    E.win = { box, tiers, tear, lift, xl, sb };
    // the cells' names (the NK cell's over the window's corner, on the side away from the cone; the target's at its
    // band's foot)
    const wide = G.name === 'desktop', { bandY } = tiers[0], right = x + w - 10, footY = y + h - (G.phone ? 9 : wide ? 14 : 12);
    if (Sx.nkCaps) F.caps(labs, wide ? x : x + w, y - 8, 'NK cell', { anchor: wide ? 'start' : 'end', fill: T('nk') });
    const tCaps = F.caps(labs, right, footY, TYPE[S.type].name, { anchor: 'end', fill: T(tgtEnt()) });
    E.tCapsX0 = right - (tCaps.getComputedTextLength?.() || 110);
    E.tCapsY = footY;
    E.tNames.push(tCaps);
    // the everyday ligands' name: at the band's left, or (tablets) at its foot, level with the cell's
    const lig = E.common[1], eTo = [lig[0] + 0.5 * s, lig[1] + 0.6 * s];
    E.commonLab = F.label(labs, { x: eTo[0] + (wide ? 20 : 11), y: wide ? bandY + 26 : G.phone ? bandY + 17 : footY, name: 'Everyday ligands', gloss: wide ? ['on any cell with a nucleus'] : [], fill: INK.type2, to: eTo });
    // the source ring on the contact, and the lines from it to the window: whole behind the cells, fainter
    // over them. The ring stays where the contact was once the NK cell has let go
    const cTo = G.cell.coneTo, to = cTo ? cTo.map((q) => [q, E.src.y < y ? y : y + h]) : box;
    const zoom = F.sourceRing(front, { ...E.src, to }), behind = g(cone);
    zoom.grp.setAttribute('pointer-events', 'none');
    for (const l of zoom.lines) { behind.append(l.cloneNode()); l.setAttribute('opacity', 0.5); }
    E.conn = [zoom.grp, behind];
    // the receptors' names and what each reads, one per kind of signal: above the window (leaders
    // drop through the free column beside the station), or in its NK band on tablets and
    // phones. Inhibitory on the left, activating on the right, as in every station and on the
    // balance. (KIR and NKG2D are on the name cards.)
    const R = G.rec, sK = St[R.kSt], sN = St[R.nSt], gK = columnK(sK), gN = columnN(sN);
    // on the receptor's domain
    const toK = [sK.K.d2[0] - 0.6 * s, sK.K.d2[1] - 0.9 * s], toN = [sN.Nk.head[0] + 0.8 * s, sN.Nk.head[1] - 0.9 * s];
    const ly = R.mode === 'band' ? y + 19 : R.y;
    const startY = R.mode === 'band' ? ly + 24 : y - 6;
    const LK = { name: 'Inhibitory receptor', gloss: ['reads MHC class I'] }, LN = { name: 'Activating receptor', gloss: ['reads stress ligands'] };
    const wK = F.measureLabel(labs, { x: 0, y: 0, ...LK }), wN = F.measureLabel(labs, { x: 0, y: 0, ...LN });
    const bwK = wK.x1 - wK.x0, bwN = wN.x1 - wN.x0, lo = x + 8, hi = x + w - 8 - E.win.tear;
    // each block spans its leader's column (the inhibitory one ends just past it, the activating one
    // starts just before), kept inside the window
    const xK = Math.max(lo, gK - bwK + 18), xN = Math.min(hi - bwN, gN - 18);
    const labK = F.label(labs, { x: xK, y: ly, ...LK, fill: ROLE.brake.text, to: toK, via: [[gK, startY], [gK, toK[1]]] });
    const labN = F.label(labs, { x: xN, y: ly, ...LN, fill: ROLE.go.text, to: toN, via: [[gN, startY], [gN, toN[1]]] });
    // the NK cell's side raised by u (0 to 1 of its lift), the two leaders' ends with it
    E.raise = (u) => {
      gsap.set(tiers.map((q) => q.nkS), { y: -lift * u });
      for (const [lab, [px, py], gx] of [[labK, toK, gK], [labN, toN, gN]]) { const yy = py - lift * u; lab.retarget([px, yy], { via: [[gx, startY], [gx, yy]] }); }
    };
  }

  /** the kill at lens scale (ch05-kill's grammar), in the lane, whatever the stations hold (the NK cell sums its
   *  signals, then fires at one spot): a granule fuses with the membrane, perforin and granzymes cross the cleft, a
   *  pore stands open in the target's membrane. Drawn, hidden, when a kill first needs it */
  function drawFire() {
    const G = E.G, Sx = G.strip, s = Sx.s, { xl, sb, tiers } = E.win, { B, killG } = tiers[tiers.length - 1], L = B.at(xl), crown = SYN.gap * s * 0.15, dome = g(null), pay = g(killG), perf = g(killG);
    B.top.grp.after(dome);   // over the band, under the receptors
    const sac = F.fusedGranule(dome, { band: B.top, x: xl, rx: Sx.sac[0], ry: Sx.sac[1], neck: G.name === 'desktop' ? 1.5 : 0.5, held: 5, keep: true, run: SYN.gap * s - crown - 1.2 * s });
    pay.append(sac.loose.grp);
    F.perforinPore(perf, { x: xl, y: L.yB, th: sb.th, w: 4.2 * s, h: crown });
    // (its wall is one line with the cell's membrane: the name rings the sac alone)
    const [bx0, by0, bx1, by1] = sac.box;
    nm(sac.inside, 'granule', 'granule', { fill: ROLE.pay.text, inWin: true, at: () => [(bx0 + bx1) / 2, (by0 + by1) / 2, Math.max(bx1 - bx0, by1 - by0) / 2] });
    nm(pay, 'payload', 'payload', { fill: ROLE.pay.text, pad: 6, inWin: true });
    nm(perf, 'payload', 'payload', { fill: ROLE.pay.text, pad: 6, inWin: true });
    // its name over it; on a phone beside it, over the signals
    const name = G.phone ? F.label(E.labs, { x: bx1 + 9, y: by0 + 6, name: 'Granule fires', fill: ROLE.pay.text, to: sac.near(bx1 + 9, by0 + 3) }).grp : F.label(E.labs, { x: xl, y: G.name === 'desktop' ? G.rec.y : Sx.y + 19, anchor: 'middle', name: 'Granule', gloss: [G.name === 'desktop' ? 'releases perforin and granzymes' : 'fires'], fill: ROLE.pay.text, to: [xl, sac.box[1] + 2] }).grp;
    F.setAutoAlpha([dome, pay, perf, name], 0);   // gsap.set's write, without its read
    E.fire = { dome, pay, perf, name };
  }

  // ---------------------------------------------------------------- the balance: the same chips, weighed
  function drawBalance(mid, labs, G) {
    const Bg = G.bal, k = Bg.k, cx = Bg.cx, cy = Bg.cy;
    const grp = g(mid, { class: 'nk-balance' });
    stand(grp, { x: cx, y: cy, h: Bg.base, k });
    const beam = beamOf(grp, { half: Bg.half, k });
    nm(beam, 'beam', 'beam');
    const pans = [-1, 1].map((side) => {
      const P = panOf(grp, { w: Bg.panW, drop: Bg.drop, k });
      const sub = side < 0 ? [g(P.wts)] : [g(P.wts), g(P.wts)];   // brakes | everyday, activating signals
      // the everyday pair drawn last, so its hit pad lies over the activating signals' (which spans it)
      if (side > 0) P.wts.append(sub[0]);
      return { g: P.grp, wts: P.wts, sub, side, floor: P.floor, at: [cx + side * Bg.half, cy] };
    });
    nm(pans[0].sub[0], 'brakes', 'brakes', { fill: ROLE.brake.text });
    nm(pans[1].sub[0], 'everyday', 'everyday', { fill: ROLE.go.text, ...(G.name === 'desktop' ? { gloss: F.wrap(NAMES.everyday[1], 48) } : {}) });   // three long lines: the card goes under the pan, off the counts
    nm(pans[1].sub[1], 'gos', 'gos', { fill: ROLE.go.text });
    // the pans' headings and counts (counts set in applyCounts)
    const hx = Bg.half;
    F.caps(labs, cx - hx, Bg.head, 'Inhibitory (−)', { anchor: 'middle', fill: ROLE.brake.text });
    F.caps(labs, cx + hx, Bg.head, 'Activating (+)', { anchor: 'middle', fill: ROLE.go.text });
    const cntG = g(labs);
    E.bal = { counts: [cx - hx - 70, Bg.head - 12, 2 * hx + 140, 40 + 16 * Bg.glossBrake.length], grp, beam, pans, cx, cy, half: Bg.half, k, cntG, G: Bg, everyLab: null, everyTo: null };
  }
  /** stack the weights on the pans: one "−" per class I held, two pale everyday "+" and one "+" per ligand held */
  function stackWeights() {
    // a brake is the larger disc, as its weight is (1.25 : 1)
    const B = E.bal, rB = B.G.rB, rG = rB * 0.89;
    const put = (pan, list, r) => {
      for (const q of pan.sub) for (const c of [...q.children]) if (!c.classList.contains('fk-hitpad')) c.remove();
      const at = pile(list.length, r, r * 0.16, pan.floor);
      pan.chips = list.map((c, i) => {
        const [x, y] = at[i], cg = g(c.everyday || pan.sub.length === 1 ? pan.sub[0] : pan.sub[1]);
        F.chip(cg, { x, y, r, sign: c.sign, state: 'on', color: c.everyday ? EVERYDAY : null });
        return { x, y, r, el: cg, everyday: !!c.everyday };
      });
    };
    put(B.pans[0], Array.from({ length: M.nM }, () => ({ sign: -1 })), rB);
    // the everyday weights at the right end of the bottom row, nearest their label
    const goList = Array.from({ length: M.nL }, () => ({ sign: 1 }));
    goList.splice(Math.min(4, M.nL + 2) - 2, 0, { sign: 1, everyday: true }, { sign: 1, everyday: true });
    put(B.pans[1], goList, rG);
    F.setAutoAlpha(B.pans[0].sub[0], M.nM ? 1 : 0);
    F.setAutoAlpha(B.pans[1].sub[1], M.nL ? 1 : 0);
    // the counts over the pans
    const Bg = B.G, cx = B.cx, hx = B.half;
    B.cntG.replaceChildren();
    F.text(B.cntG, cx - hx, Bg.head + 22, [[String(M.nM), 'fk-head', ROLE.brake.text], [M.nM === 1 ? ' brake' : ' brakes', 'fk-gloss', INK.type2]], 'fk-gloss', { anchor: 'middle' });
    F.lines(B.cntG, cx - hx, Bg.head + 40, Bg.glossBrake, 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
    F.text(B.cntG, cx + hx, Bg.head + 22, [[String(M.nL + 2), 'fk-head', ROLE.go.text], [' activating signals', 'fk-gloss', INK.type2]], 'fk-gloss', { anchor: 'middle' });
    F.text(B.cntG, cx + hx, Bg.head + 40, M.nL ? `${M.nL} ${Bg.sum} + 2 everyday` : 'both everyday', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
    // the everyday weights' label, its leader following the right pan
    E.everyG?.remove();
    const Ev = E.G.every, pan = B.pans[1], ev = pan.chips.filter((c) => c.everyday).pop();
    E.everyG = g(E.labs);
    B.everyTo = () => [pan.at[0] + ev.x + ev.r * 0.62, pan.at[1] + ev.y + ev.r * 0.42];
    B.everyLab = F.label(E.everyG, { x: Ev.x, y: Ev.y, gloss: Ev.lines, anchor: Ev.anchor || 'start', fill: INK.type2, to: B.everyTo() });
  }

  // ================================================================ state → picture
  function applyCounts({ instant = false } = {}) {
    M = model(S.win, S.flags);
    if (!E) return;
    nameTarget();
    const dur = instant || ctx.reducedMotion ? 0 : F.DUR.quick;
    // at once (dur 0): what the zero-length tween does (it kills the target's other tweens, overwrite: true,
    // and writes), without its read of the current value (F.setAutoAlpha)
    const to = (e, v) => { if (dur) gsap.to(e, { autoAlpha: v, duration: dur, overwrite: true }); else { gsap.killTweensOf(e); F.setAutoAlpha(e, v); } };
    const vis = (els, on) => { for (const e of [].concat(els)) if (e) to(e, on ? 1 : 0); };
    for (const s of E.stations) {
      const m = hasM(s.i, M.nM), l = hasL(s.i, M.nL);
      vis(s.mhcG, m); vis(s.gone, !m); vis(s.chK.on, m); vis(s.chK.off, !m); vis(s.K.on, m);
      vis(s.micaG, l); vis(s.chN.on, l); vis(s.chN.off, !l); vis(s.Nk.on, l);
    }
    for (const p of E.pinM) vis(p.grp, hasM(p.group, M.nM));
    for (const p of E.pinL) vis(p.grp, hasL(p.group, M.nL));
    stackWeights();
    tilt.to('t', M.tilt);
    if (instant && !keepTilt) tilt.snap();
    renderTilt(tilt.springs.t.x);
    drawLigandLabels();
    drawVerdict();
    if (dur) gsap.delayedCall(dur + 0.02, () => names.sync()); else names.sync();
  }

  /** name what the target shows in the window, and what it lacks: the class I and the stress ligand,
   *  each on a molecule that is shown, and a place where class I is missing (the bare membrane under
   *  an inhibitory receptor with nothing to read). The class I is tied to "the shop window", as the
   *  chapter and the slider call it; the other glosses are on the cards. The labels apart, their
   *  leaders uncrossed, clear of the target's name at the band's foot. */
  function drawLigandLabels() {
    E.dynLabs.replaceChildren();
    const G = E.G, s = G.strip.s, off = G.phone ? 12 : 22;
    const KIND = {
      mhc: { name: 'MHC class I', gloss: ['the shop window'], fill: INK.type2, at: (q) => [q.at.mhc[0] + 0.3 * s, q.at.mhc[1] + 0.6 * s] },
      mica: { name: 'Stress ligand', gloss: [], fill: ROLE.alarm.text, at: (q) => [q.at.mica[0] + 0.3 * s, q.at.mica[1] + 0.8 * s] },
      // the dashed place of the class I that is not there
      none: { name: 'No MHC class I', gloss: [], fill: INK.type2, at: (q) => q.at.none },
    };
    const width = {}, pore = M.verdict === 'killed' ? G.strip.lane * 0.5 + 6 : 0;   // px kept free each side of the pore
    for (const [k, K] of Object.entries(KIND)) { const m = F.measureLabel(E.dynLabs, { x: 0, y: 0, name: K.name, gloss: K.gloss }); width[k] = m.x1 - m.x0; }
    const W0 = E.win, lastT = W0.tiers[W0.tiers.length - 1], block = (q, kind, side) => {
      const K = KIND[kind], [tx, ty] = K.at(q), { tier } = q, first = tier === W0.tiers[0], fires = tier === lastT;
      // (a phone's first tier has room for one line)
      const bw = width[kind], y = tier.bandY + (G.phone ? 17 : 26), gloss = G.phone && first ? [] : K.gloss;
      const lim = G.name === 'desktop' ? E.tCapsX0 - 30 : W0.box.x + W0.box.w - 12 - (fires ? 0 : W0.tear), left = first ? E.common[1][0] + 14 : W0.box.x + W0.tear + 8;
      // right of its leader, left of it, or (side 0) under the molecule, as near the window's edge as it must be
      const x = side > 0 ? tx + off : side < 0 ? tx - off - bw : Math.min(tx - 8, lim - bw);
      if (fires && pore && x < W0.xl + pore && x + bw > W0.xl - pore) return null;
      if (x < left || x + bw > lim) return null;
      const box = { x0: x, x1: x + bw, y0: y - 12, y1: y + 4 + 17 * gloss.length }, cl = E.commonLab.box;
      // clear of the everyday ligands' name, and of the cell's where that stands lower in the same band
      if (first && box.y1 > cl.y0 - 1 && x < cl.x1 + (G.name === 'desktop' ? 40 : G.phone ? 14 : 24)) return null;
      if (fires && box.y1 > E.tCapsY - 11 && x + bw > E.tCapsX0 - 12) return null;
      const from = F.leaderFrom({ ...box, nameY: y }, [tx, ty]);
      return { x, y, tier, name: K.name, gloss, fill: K.fill, to: [tx, ty], box, from };
    };
    const cands = (list, kind, sides = [1, -1]) => [...list.flatMap((q) => sides.map((sd) => block(q, kind, sd))), ...list.map((q) => block(q, kind, 0))].filter(Boolean);
    // (in two tiers, first the one with room for its gloss)
    const byGloss = (list) => (G.phone ? [...list.filter((q) => q.tier === lastT), ...list.filter((q) => q.tier !== lastT)] : list);
    const all = [
      { kind: 'mhc', c: cands(byGloss(E.stations.filter((q) => hasM(q.i, M.nM))), 'mhc') },
      { kind: 'mica', c: cands(E.stations.filter((q) => hasL(q.i, M.nL)).reverse(), 'mica', [-1, 1]) },
      { kind: 'none', c: cands(E.stations.filter((q) => !hasM(q.i, M.nM)), 'none') },
    ].filter((s) => s.c.length);
    const cross = (a, b, c, d) => {
      const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
      return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
    };
    const over = (A, B) => { for (let t = 0; t <= 1; t += 0.1) { const px = A.from[0] + (A.to[0] - A.from[0]) * t, py = A.from[1] + (A.to[1] - A.from[1]) * t; if (px > B.box.x0 - 4 && px < B.box.x1 + 4 && py > B.box.y0 && py < B.box.y1) return true; } return false; };
    // two names on one line read as one ("No MHC class I MHC class I"): keep them well apart
    const gap = G.name === 'desktop' ? 44 : G.phone ? 14 : 24;
    const hits = (A, B) => {
      if (A.tier !== B.tier) return false;
      if (A.box.x0 < B.box.x1 + gap && B.box.x0 < A.box.x1 + gap) return true;
      return cross(A.from, A.to, B.from, B.to) || over(A, B) || over(B, A);
    };
    // the first combination, one label of each kind shown, in which no two collide
    const search = (sets, i, chosen) => {
      if (i === sets.length) return chosen;
      for (const c of sets[i].c) if (chosen.every((o) => !hits(o, c))) { const r = search(sets, i + 1, [...chosen, c]); if (r) return r; }
      return null;
    };
    // where all three cannot fit, the window keeps the name of what it mostly shows: class I, or its absence
    // ("No MHC class I" names the molecule too)
    let pick = search(all, 0, []);
    for (const drop of M.nM > N / 2 ? ['none', 'mhc', 'mica'] : ['mhc', 'mica', 'none']) {
      if (pick) break;
      pick = search(all.filter((s) => s.kind !== drop), 0, []);
    }
    for (const only of ['none', 'mica', 'mhc']) {
      if (pick) break;
      pick = search(all.filter((s) => s.kind === only), 0, []);
    }
    for (const b of pick || []) F.label(E.dynLabs, { x: b.x, y: b.y, name: b.name, gloss: b.gloss, fill: b.fill, to: b.to });
  }

  function drawVerdict() {
    const V = E.G.verdict, P = VERDICT[M.verdict], done = S.decided === M.verdict;
    const grp = E.verdictG;
    grp.replaceChildren();
    const col = done ? INK.type : INK.type3;
    F.verdictMark(grp, { x: V.x, y: V.y - 7, kind: P.kind, s: V.s, w: done ? 3 : 2.2, color: col });
    F.text(grp, V.x + V.s * 0.5 + 12, V.y, done ? P.word : P.would, done ? 'fk-head' : 'fk-name', { fill: done ? INK.type : INK.type2 });
    const tx = V.x + V.s * 0.5 + 12, ls = wrapEven(done ? P.then : P.why, V.chars);
    F.lines(grp, tx, V.y + 20, ls, 'fk-gloss', { fill: INK.type2 });
    let y = V.y + 20 + (ls.length - 1) * 16;
    // what a killer T cell can read in this window, live: under the verdict, or under the window
    const Tn = E.G.tnote, tl2 = wrapEven(tNote(S.type, M.nM), Tn.chars);
    if (Tn.mode === 'verdict') { y += 24; F.lines(grp, tx, y, tl2, 'fk-note', { fill: INK.type2 }); y += (tl2.length - 1) * 16; } else {
      const { box } = E.win;
      F.lines(grp, Tn.x, box.y + box.h + Tn.gap, tl2, 'fk-note', { fill: INK.type2 });
    }
    // the emptied window, once the NK cell has killed: what hiding from T cells cost it
    if (S.preset === 'emptied' && S.decided === 'killed') F.lines(grp, tx, y + 28, wrapEven(NOTE2, V.noteChars), 'fk-name', { fill: T(tgtEnt()), lh: 18 });
    // what comes of a kill, under the last line, or beside the verdict
    if (S.preset === 'emptied' && S.decided === 'killed') y += 28 + 18 * (wrapEven(NOTE2, V.noteChars).length - 1);
    const A = E.G.after;
    E.afterY = A.y ?? y + 14 + A.r[1];
    E.after.setAttribute('transform', `translate(0 ${fx(E.afterY)})`);
  }

  // ================================================================ the decision
  /** back to the docked, deciding state, at once */
  function restore() {
    tl?.kill(); tl = null;
    S.decided = null;
    if (!E) return;
    gsap.set(E.nkWrap, { x: 0, y: 0 });
    F.setAutoAlpha(E.docked, 1);
    F.setAutoAlpha(E.round, 0);
    F.setAutoAlpha(E.domes, 0);
    E.placeGr('scat');
    F.setAutoAlpha(E.after, 0);
    E.raise(0);
    if (E.fire) F.setAutoAlpha(Object.values(E.fire), 0);
  }
  /** the decision's timeline, built from the docked state */
  function build(v) {
    const t = gsap.timeline({ paused: true });
    const C = E.G.cell, nk = E.nk;
    if (v === 'killed') {
      if (!E.fire) drawFire();
      // granules mass at the contact and two dock
      E.grs.forEach((q, i) => { const [u, w] = E.POSE.clus[i]; F.move(t, q, { x: nk.x + u * nk.r, y: nk.y + w * nk.r }, 0.05 * i); });
      F.fade(t, E.domes, 1, 0.75);
      // at lens scale: the NK cell has summed its signals and fires at one spot, the lane between the
      // receptors; a granule fuses, perforin and granzymes cross
      F.fade(t, [E.fire.dome, E.fire.name], 1, 0.8);
      F.fade(t, E.fire.pay, 1, 1.1);
      F.fade(t, E.fire.perf, 1, 1.45);
      // what comes of it, by the verdict: the target dies by apoptosis, the NK cell leaves intact
      F.fade(t, E.after, 1, 1.9, { dur: 0.7 });
    } else if (v === 'spared') {
      // the bonds release: the NK cell's side of the window lifts well clear, with the signals it summed, and the
      // NK cell moves on; the ring stays where the contact was
      const up = { u: 0 };
      t.to(up, { u: 1, duration: 0.8, ease: 'power2.inOut', onUpdate: () => E.raise(up.u) }, 0.15);
      F.fade(t, E.docked, 0, 0.35, { dur: 0.4 });
      F.fade(t, E.round, 1, 0.35, { dur: 0.4 });
      F.move(t, E.nkWrap, { x: C.drift[0], y: C.drift[1] }, 0.35, { dur: 1.0 });
    } else {
      t.to({}, { duration: 0.01 });
    }
    return t;
  }
  function decide({ play = true, say = true } = {}) {
    restore();
    const v = M.verdict;
    S.decided = v;
    drawVerdict();
    const t = build(v);
    tl = t;
    replayBtn.el.hidden = v === 'close';
    if (say) ctx.announce(`The NK cell decides: ${VERDICT[v].word}. ${VERDICT[v].then}`);
    if (!play || ctx.reducedMotion || !ctx.visible || document.hidden) { t.progress(1); names.sync(); return; }
    t.eventCallback('onComplete', () => names.sync());
    t.play();
    names.sync();
  }

  // ================================================================ controls
  const sliders = ctx.h('div', { class: 'nk-sliders' });
  ctx.controls.append(sliders);
  const winS = ctx.ui.slider({
    label: 'Shop window (MHC class I)', min: 0, max: 1, step: 0.05, value: S.win, parent: sliders,
    format: windowWord, describe: (v) => `Shop window ${windowWord(v).toLowerCase()}`, ticks: ['empty', 'full'],
    onInput: (v) => onSlide({ win: v }),
  });
  const flagS = ctx.ui.slider({
    label: 'Stress ligands', min: 0, max: 1, step: 0.05, value: S.flags, parent: sliders,
    format: flagWord, describe: (v) => `Stress ligands: ${flagWord(v).toLowerCase()}`, ticks: ['none', 'many'],
    onInput: (v) => onSlide({ flags: v }),
  });
  const presetRow = ctx.h('div', { class: 'nk-presets', role: 'group', 'aria-label': 'Presets' });
  ctx.controls.append(presetRow);
  const presetBtns = PRESETS.map((p) => ctx.ui.button({ label: p.label, small: true, parent: presetRow, pressed: p.value === S.preset, onClick: () => applyPreset(p) }));
  const decideBtn = ctx.ui.button({ label: 'Let the NK cell decide', icon: 'play', variant: 'primary', onClick: () => decide() });
  const replayBtn = ctx.ui.button({ label: 'Replay', icon: 'replay', variant: 'ghost', onClick: () => decide() });
  replayBtn.el.hidden = true;
  const paintPresets = () => PRESETS.forEach((p, i) => { presetBtns[i].pressed = p.value === S.preset; });
  // the presets and the decision need the drawn stage: off until focusStage has drawn it
  const gated = [...presetBtns, decideBtn];
  for (const b of gated) b.disabled = true;

  let lastWould = M.verdict;
  function onSlide(patch) {
    Object.assign(S, patch);
    const released = !!S.preset;
    if (released) { S.preset = null; paintPresets(); nameTarget(); }
    const restored = !!(S.decided || tl);
    if (restored) { restore(); replayBtn.el.hidden = true; }
    const before = M.nM * 100 + M.nL;
    M = model(S.win, S.flags);
    if (M.nM * 100 + M.nL !== before || !E) applyCounts();
    else { drawVerdict(); if (restored || released) names.sync(); }   // same counts, but restore() may have hidden the outcome, and the target's name may have changed
    if (M.verdict !== lastWould) { ctx.announce(`${VERDICT[M.verdict].would}.`); lastWould = M.verdict; }
  }
  function applyPreset(p) {
    const retype = p.type !== S.type;
    Object.assign(S, { type: p.type, win: p.win, flags: p.flags, preset: p.value });
    winS.set(p.win, { silent: true });
    flagS.set(p.flags, { silent: true });
    paintPresets();
    restore();
    M = model(S.win, S.flags);
    if (retype) { names.hide(); keepTilt = true; st.redraw(); keepTilt = false; } else applyCounts();
    lastWould = M.verdict;
    decide();
  }

  // ================================================================ stage
  // the one stage tag; what the model simplifies is in the caption
  ctx.tag('Illustrative');
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: `Figure ${ctx.number}: an NK cell docked on a target cell; the contact magnified at molecular scale; a balance weighing brake signals against activating signals` },
    draw: (root, L) => { draw(root, L); },
    onLayout: () => {
      names.hide();
      const v = S.decided;
      tl?.kill(); tl = null;
      if (v) { S.decided = v; const t = build(v); tl = t; drawVerdict(); t.progress(1); }
      tilt.snap();
      names.sync();
    },
  });
  // the presets' first: the healthy cell, deciding only when the reader asks
  names.sync();
  for (const b of gated) b.disabled = false;

  return { destroy() { tl?.kill(); names.hide(); } };
}
