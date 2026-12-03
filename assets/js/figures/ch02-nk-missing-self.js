// ch02-nk-missing-self · Figure 2.3 "The missing-self balance", on the Focus kit (assets/js/focus/).
//
// One idea: the balance is the contact. An NK cell docks on a target cell; a window opens the
// contact at molecular scale as eight receptor stations, each an inhibitory receptor (a KIR) beside
// an activating one (NKG2D). A KIR that meets MHC class I lights a "−" chip, an NKG2D that meets a
// stress ligand (MICA) lights a "+", and a receptor facing bare membrane shows the dashed "off" ring.
// The value rule per receptor, live: a receptor that holds its partner is the subject, one with
// nothing to read is faint, the membranes are context, so the window shows at a glance which brakes
// are on and where class I is missing (named "No MHC class I" on a bare place).
// The KIR touches class I on its helix, off the peptide, which sits short and low in the groove.
// The same chips are the weights on a beam balance that tilts by the model's net.
// The cell-scale view shows what follows, with the verdict under it on wide stages, in ch05-kill's
// grammar in the NK cell's tone: on a kill the granules mass at the contact and fire at one spot,
// two neighbouring stations whatever they hold (the NK cell sums its signals, then fires), the
// target turns apoptotic (an infected one keeps its virions inside) and the NK cell leaves intact
// (as context), its side of the window lifting off with the signals it summed; on a spare the bonds
// release and the NK cell moves on; on a close call it stays docked.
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
// Drawn locally in the kit's grammar (kit requests): kir, nkg2d, mica (nm scale), class I with a
// short peptide seated in the groove (mhc1 has no such option), dockedNK (as ch03-antibody draws it:
// the NK cell pressed flat on a target), the beam balance, the connector, virions in a dying cell.
import * as F from '../focus/index.js';

const ID = 'ch02-nk-missing-self';
const { INK, ROLE, SYN, IG, g, el, fx, mix, solid, rrect, circleD, polar } = F;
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
const LAYOUTS = { desktop: { w: 1152, h: 700 }, tablet: { w: 600, h: 828 }, compact: { w: 328, h: 1060 } };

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
// on a kill the NK cell fires at one spot, whatever those stations hold: it sums its signals first
const FIRE = { desktop: [3, 4], tablet: [3, 4], compact: [2, 3] };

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
  nkLeft: ['NK cell', 'Unharmed: perforin spares the killer, and it moves on to its next target.'],
  nkSpared: ['NK cell', 'It let go: the brakes won, so it moves on to check other cells.'],
  healthy: ['Healthy cell', 'A body cell with a nucleus. Its window shows only fragments of its own proteins.'],
  healthyEmpty: ['Healthy cell', 'A body cell with a nucleus, here with no class I left in its window.'],
  infected: ['Virus-infected cell', 'Some fragments in its window are viral (vermilion). Many viruses strip class I and also dodge NK cells; this shows only the principle.'],
  infectedEmpty: ['Virus-infected cell', 'Its virus has stripped all its class I. Many viruses also dodge NK cells; this shows only the principle.'],
  cancerKept: ['Cancer cell', 'It still shows class I, a few with abnormal fragments (vermilion), and raises stress ligands.'],
  cancerEmpty: ['Cancer cell', 'It has lost its class I, which hides it from killer T cells, but it still raises stress ligands.'],
  dead: ['Dying target', 'Apoptosis: it shrinks, blebs and breaks up. Nothing spills out.'],
  deadInfected: ['Dying target', 'Apoptosis: it shrinks and breaks up, its unfinished virions trapped in the fragments, which phagocytes clear.'],
  mhcPin: ['MHC class I', 'The shop window: fragments of the cell’s own proteins. NK cells sense mainly that it is there, hardly what it shows.'],
  stressPin: ['Stress ligand', 'MICA: raised when a cell is infected, damaged or turning cancerous.'],
  kir: ['Inhibitory receptor (a KIR)', 'It binds MHC class I and sends a brake signal (−).'],
  nkg2d: ['Activating receptor (NKG2D)', 'It binds stress ligands and sends an activating signal (+).'],
  mhc: ['MHC class I', 'The shop window. The inhibitory receptor senses mainly that it is there, hardly which fragment it holds.'],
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
// one's, as the receptors stand in every station and the pans hang; on phones both sit in the first
// row. The NK bands are deep enough that their names and caps clear the chips once they lift.
// verdict.noteChars: the line width of the emptied window's payoff; tnote: the killer-T-cell line,
// under the verdict (before the payoff) or under the window; bal.glossBrake: the brakes' weight
function geom(name) {
  if (name === 'compact') {
    return {
      name, phone: true,
      // top to bottom: the verdict (on the first screen; under the cells would put it in the cone),
      // the cells, the window, the T-cell line and the payoff, the balance (nearest the sliders)
      bal: { cx: 164, cy: 956, half: 80, drop: 40, panW: 96, k: 0.78, base: 24, cols: 4, colsGo: 5, head: 864, glossBrake: ['each outweighs one', 'activating signal'] },
      every: { x: 320, y: 1048, anchor: 'end', lines: ['everyday activating signals'] },
      verdict: { x: 14, y: 34, chars: 40, s: 22, noteChars: 34, note2: 'tnote' },
      tnote: { mode: 'window', x: 14, chars: 46, gap: 24 },
      cell: { x: 190, y: 227, r: 54, nr: 31, gap: 8, perMol: 2, leave: [84, 6], drift: [52, 2], src: 12, capsAt: [12, 216] },
      strip: { x: 6, y: 314, w: 316, s: 4.8, nkH: [76, 34], tgH: 46, rows: [[0, 4], [4, 8]], gapY: 8, chipR: 8.5, nkCaps: false },
      rec: { mode: 'band', kSt: 1, nSt: 2 },
    };
  }
  if (name === 'tablet') {
    return {
      name, phone: false,
      // the verdict over the balance, both above the cone's right edge; the T-cell line under the window
      bal: { cx: 430, cy: 268, half: 96, drop: 50, panW: 108, k: 0.88, base: 34, cols: 4, colsGo: 5, head: 174, glossBrake: ['each outweighs one activating signal'] },
      every: { x: 470, y: 388, lines: ['everyday activating', 'signals'] },
      verdict: { x: 318, y: 50, chars: 36, s: 26, noteChars: 30 },
      tnote: { mode: 'window', x: 16, chars: 76, gap: 24 },
      cell: { x: 142, y: 330, r: 84, nr: 46, gap: 10, perMol: 3, leave: [-50, -62], drift: [-36, -46], src: 16, capsDy: 26 },
      strip: { x: 12, y: 486, w: 576, s: 6.2, nkH: [90], tgH: 52, rows: [[0, 8]], chipR: 10, nkCaps: true },
      rec: { mode: 'band', kSt: 3, nSt: 4 },
    };
  }
  return {
    name, phone: false,
    bal: { cx: 725, cy: 560, half: 140, drop: 60, panW: 140, k: 1.1, base: 44, cols: 4, colsGo: 5, head: 458, glossBrake: ['each outweighs one activating signal'] },
    every: { x: 956, y: 656, lines: ['everyday activating signals'] },
    verdict: { x: 30, y: 540, chars: 40, s: 28, noteChars: 30 },
    tnote: { mode: 'verdict', chars: 44 },
    cell: { x: 158, y: 358, r: 104, nr: 58, gap: 12, perMol: 3, leave: [-62, -78], drift: [-40, -54], src: 20, capsDy: 30 },
    strip: { x: 318, y: 74, w: 814, s: 9, nkH: [88], tgH: 66, rows: [[0, 8]], chipR: 12.5, nkCaps: true },
    rec: { mode: 'above', y: 36, kSt: 3, nSt: 4 },
  };
}

// ------------------------------------------------------------------ CSS
const CSS = `
[data-figure="${ID}"] .fk-svg .nk-labs { transition: opacity 0.2s; }
[data-figure="${ID}"] .fk-svg .nk-labs.is-off { opacity: 0; }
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

// ------------------------------------------------------------------ local parts (kit requests)
const NKT = (emph = 'subject') => F.tone('nk', emph);
const nkRole = (emph = 'subject') => { const t = NKT(emph); return { lit: t.lit, sh: t.sh, line: t.line }; };
const NM = { micaTop: 6.8 };   // nm above the target's outer face: MICA's platform top (class I: SYN.mhcTop)

/** KIR from the NK cell's outer face (x, y) growing down: two Ig domains, D2 by the membrane, D1
 *  leaning out to the class I it reads; its tip reaches the class I's helix crest across SYN.gap,
 *  KIR.tip nm right of its stem (the class I stands KIR.mhc nm left of it, so the tip lands on the
 *  helix at KIR.tip − KIR.mhc nm from the platform's centre, clear of the peptide) */
const KIR = { tip: 0.9, mhc: -0.9 };
function kir(p, { x, y, s }) {
  const grp = g(p, { class: 'nk-kir' }), R = nkRole(), Y = (u) => y + u * s;
  const reach = SYN.gap - SYN.mhcTop;           // 10.2 nm
  F.chain(grp, x - 0.4 * s, Y(0), x - 0.4 * s, Y(1.5), R.line, IG.chain * s);
  F.igDomain(grp, { cx: x - 0.4 * s, cy: Y(3.55), w: IG.w * s, h: IG.h * s, role: R, lw: 1.2 });
  const c1 = [x + 0.45 * s, Y(reach - 2.25)];
  F.igDomain(grp, { cx: c1[0], cy: c1[1], w: IG.w * s, h: IG.h * s, role: R, lw: 1.2, rot: -16 });
  return { grp, tip: [x + KIR.tip * s, Y(reach)], d2: [x - 0.4 * s, Y(3.55)], d1: c1 };
}
/** MHC class I side view from the target's outer face (x, y) growing up, as the kit's mhc1 draws it
 *  (α3 and β2m under the α1–α2 platform, the far helix behind the peptide, the near one in front),
 *  but with a short peptide seated in the groove, its top below the helix crest and set toward the
 *  end away from the KIR, which touches the helix: NK cells sense that class I is there, not what it
 *  shows (kit request: mhc1({ seat: 'low' })). pep 'self' | 'neo' (one vermilion residue, not
 *  raised: nothing here reads it) | 'foreign' (a viral peptide, all vermilion) */
function classI(p, { x, y, s, pep = 'self' }) {
  const grp = g(p, { class: 'nk-mhc1' }), R = ROLE.self, X = (n) => x + n * s, Y = (u) => y - u * s;
  const lw = clamp(0.1 * s, 1, 1.6), cw = IG.chain * s;
  const dom = (xn, u0, u1) => F.igDomain(grp, { cx: X(xn), cy: (Y(u0) + Y(u1)) / 2, w: IG.w * s, h: Math.abs(Y(u1) - Y(u0)), role: 'self', line: true, lw });
  F.chain(grp, X(-1.35), Y(-SYN.th - 0.2), X(-1.35), Y(0.5), R.line, cw);
  F.chain(grp, X(-1.35), Y(4.6), X(-1.35), Y(4.95), R.line, cw);
  dom(-1.35, 0.5, 4.6);
  dom(1.35, 0.8, 4.3);
  solid(grp, rrect(X(0), Y(5.6), 7.4 * s, 1.4 * s, 0.6 * s), 'self', { size: 1.4 * s, line: true, lw });
  F.helix(grp, X(-3.4), X(3.4), Y(7.15), 1.15 * s, { role: 'self', lw: lw * 0.9 });
  const r = 0.42 * s, x0 = X(-2.6), x1 = X(0.2), py = Y(7.1);
  const P = F.peptide(grp, { x0, x1, y: py, r, n: 5, kind: pep === 'foreign' ? 'foreign' : 'self', dir: -1 });
  if (pep === 'neo') solid(grp, circleD(x0, py, r), 'hot', { size: 2 * r, e: Math.max(1, r * 0.35) });
  F.helix(grp, X(-3.4), X(3.4), Y(6.45), 1.15 * s, { role: 'self', lw: lw * 0.9 });
  return { grp, at: { foot: [X(-1.35), Y(0)], a3: [X(-1.35), Y(2.55)], b2m: [X(1.35), Y(2.55)], floor: [X(0), Y(5.6)], helix: [X(KIR.tip - KIR.mhc), Y(7.725)], peptide: P.beads } };
}
/** NKG2D: a homodimer, two stalks splaying to two C-type lectin heads whose lower faces meet MICA */
function nkg2d(p, { x, y, s }) {
  const grp = g(p, { class: 'nk-nkg2d' }), R = nkRole(), Y = (u) => y + u * s;
  const reach = SYN.gap - NM.micaTop;           // 11.2 nm
  const hh = 2.6, hw = 1.9, hc = reach - hh / 2;
  for (const sg of [-1, 1]) {
    el('path', { d: `M${fx(x + sg * 0.35 * s)},${fx(Y(0))}L${fx(x + sg * 0.35 * s)},${fx(Y(3))}L${fx(x + sg * 1.0 * s)},${fx(Y(hc - hh / 2))}`, fill: 'none', stroke: R.line, 'stroke-width': IG.chain * s, 'stroke-linejoin': 'round' }, grp);
  }
  for (const sg of [-1, 1]) solid(grp, rrect(x + sg * 1.0 * s, Y(hc), hw * s, hh * s, 0.9 * s), R, { size: hw * s, line: true, lw: 1.2 });
  return { grp, tip: [x, Y(reach)], head: [x + 1.0 * s, Y(hc)] };
}
/** MICA (a stress ligand) at nm scale, its foot on the target's outer face (x, y), growing up: an α3
 *  domain under a bare α1–α2 platform, no β2m, no peptide, no helices (never MHC class I) */
function mica(p, { x, y, s }) {
  const grp = g(p, { class: 'nk-mica' });
  const R = ROLE.alarm, Y = (u) => y - u * s;
  F.chain(grp, x, Y(-SYN.th - 0.2), x, Y(0.4), R.line, IG.chain * s);
  F.igDomain(grp, { cx: x, cy: Y(2.45), w: IG.w * s, h: IG.h * s, role: 'alarm', lw: 1.2 });
  F.chain(grp, x, Y(4.5), x, Y(4.75), R.line, IG.chain * s);
  solid(grp, rrect(x, Y(5.75), 3.9 * s, 2.0 * s, 0.7 * s), 'alarm', { size: 2 * s, line: true, lw: 1.2 });
  return { grp, top: [x, Y(NM.micaTop)], a3: [x, Y(2.45)], plat: [x, Y(5.75)] };
}

const softMin = (a, b, k = 4) => (b === Infinity ? a : -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k)));
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** distance along the ray from (x, y) at angle a (rad) to the outline of cell `on`, or Infinity */
function rayToCell(x, y, a, on, max) {
  const inside = (d) => {
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    const deg = Math.atan2(py - on.y, px - on.x) / D2R;
    const [ex, ey] = on.edge(deg);
    return Math.hypot(px - on.x, py - on.y) < Math.hypot(ex - on.x, ey - on.y);
  };
  let lo = null;
  for (let d = 0; d <= max; d += max / 40) if (inside(d)) { lo = d; break; }
  if (lo === null) return Infinity;
  let a0 = Math.max(0, lo - max / 40), a1 = lo;
  for (let i = 0; i < 18; i++) { const m = (a0 + a1) / 2; if (inside(m)) a1 = m; else a0 = m; }
  return a1;
}
/** the NK cell pressed flat against the cell `on`, `gap` px off its surface (ch03-antibody's dockedNK);
 *  pol: the direction (deg) from its centre toward the target; its kidney nucleus sits behind */
function dockedNK(p, { x, y, r, on, pol, gap = 14 }) {
  const t = NKT(), grp = g(p, { class: 'fk-nk fk-nk-docked' });
  const P = pol * D2R;
  const base = (a) => { const d = angDiff(a, P); return r * (1.08 + 0.36 * Math.sin(d) ** 2) * (1 + 0.04 * Math.cos(d)); };
  const n = 120, sample = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI, b = base(a), sR = rayToCell(x, y, a, on, b * 1.5);
    sample.push({ a, b, s: sR === Infinity ? Infinity : sR - gap });
  }
  const R = (a) => { const i = Math.round(((((a / (2 * Math.PI)) % 1) + 1) % 1) * n) % n; return softMin(sample[i].b, sample[i].s); };
  F.cellBody(grp, F.blobD(x, y, R, { n }), t, { size: 2.4 * r, lw: r >= 22 ? 3.4 : Math.max(1.6, r * 0.15) });
  const nc = [x - Math.cos(P) * r * 0.36, y - Math.sin(P) * r * 0.36], ind = P + Math.PI;
  const NR = (a) => r * 0.48 * (1 - 0.32 * Math.exp(-Math.pow(angDiff(a, ind) / 0.55, 2)));
  solid(grp, F.blobD(nc[0], nc[1], NR, { n: 56 }), { lit: t.nuc, sh: t.nucSh }, { size: r });
  const edge = (deg) => { const a = deg * D2R, rr = R(a); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr, deg]; };
  return { grp, x, y, r, edge, faceDist: R(P) };
}

/** the source ring at a contact and two connectors to the window's corners that face it; with
 *  ring: false, the connectors alone, meeting at the source (once the NK cell has gone) */
function connect(p, src, Wn, { ring = true } = {}) {
  const grp = g(p, { class: 'nk-conn' });
  const r0 = ring ? src.r : 0;
  const cx = Wn.x + Wn.w / 2, cy = Wn.y + Wn.h / 2;
  const dx = (src.x - cx) / (Wn.w / 2), dy = (src.y - cy) / (Wn.h / 2);
  let corners;
  if (Math.abs(dx) > Math.abs(dy)) { const x = dx < 0 ? Wn.x : Wn.x + Wn.w; corners = [[x, Wn.y], [x, Wn.y + Wn.h]]; } else { const y = dy < 0 ? Wn.y : Wn.y + Wn.h; corners = [[Wn.x, y], [Wn.x + Wn.w, y]]; }
  for (const [x, y] of corners) {
    const a = Math.atan2(y - src.y, x - src.x);
    el('line', { x1: fx(src.x + Math.cos(a) * r0), y1: fx(src.y + Math.sin(a) * r0), x2: x, y2: y, stroke: INK.lead, 'stroke-width': 1, opacity: 0.75 }, grp);
  }
  if (ring) el('circle', { cx: fx(src.x), cy: fx(src.y), r: src.r, fill: 'none', stroke: INK.lead, 'stroke-width': 1.3 }, grp);
  return grp;
}
const ground = (p, attrs) => el('rect', { ...attrs, class: 'fk-ground' }, p);

// the beam's inks: a pale instrument, so the chips stay the subject
const BEAM = { lit: mix(INK.plate, INK.type2, 0.28), sh: mix(INK.plate, INK.type2, 0.5), line: mix(INK.plate, INK.type, 0.6) };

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
    order: ['nk', 'target', 'dead', 'mhcPin', 'stressPin', 'kir', 'nkg2d', 'mhc', 'mica', 'brakeChip', 'goChip', 'offChip', 'granule', 'payload', 'brakes', 'gos', 'everyday', 'beam'],
    onChange: (rec) => { for (const l of E?.labRoots || []) l.classList.toggle('is-off', !!rec); },
  });
  const nm = (node, kind, key, o = {}) => {
    if (!node) return null;
    const [name, gloss] = Array.isArray(key) ? key : NAMES[key];
    return names.add(node, { kind, name, gloss, ...o });
  };
  const T = (ent) => F.tone(ent).text;
  const tgtEnt = () => TYPE[S.type].ent;

  // ---------------------------------------------------------------- the beam's tilt (a spring)
  const tilt = F.settle(ctx, { t: new F.Spring(M.tilt, 1.6, 0.6) }, ({ t }) => renderTilt(t));
  function renderTilt(deg) {
    const B = E?.bal;
    if (!B) return;
    const a = deg * D2R;
    B.beam.setAttribute('transform', `rotate(${fx(deg)} ${fx(B.cx)} ${fx(B.cy)})`);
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
    E = { G, L, root, labRoots: [] };
    const back = g(root), mid = g(root), front = g(root);
    const labs = g(root, { class: 'nk-labs' });
    E.labRoots.push(labs);
    E.labs = labs;
    drawCells(back, front, labs, G);
    drawStrips(mid, labs, G);
    drawBalance(mid, labs, G);
    E.verdictG = g(root, { class: 'nk-verdict' });
    E.dynLabs = g(labs);
    applyCounts({ instant: true });
  }

  // ---------------------------------------------------------------- cell scale: the NK cell docked on its target
  function drawCells(back, front, labs, G) {
    const C = G.cell, type = S.type, ent = tgtEnt();
    const mk = (pp, state) => (type === 'cancer'
      ? F.cancerCell(pp, { x: C.x, y: C.y, r: C.r, seed: 4, state: state === 'dead' ? 'apoptotic' : 'alive' })
      : F.healthyCell(pp, { x: C.x, y: C.y, r: C.r, sides: 7, seed: 3, state: state === 'dead' ? 'apoptotic' : type === 'infected' ? 'infected' : 'healthy' }));
    const tWrap = g(back);
    const alive = g(tWrap), dead = g(tWrap);
    const tc = mk(g(alive), 'alive');
    const tcDead = mk(dead, 'dead');
    // an infected cell dies with its unfinished virions inside: apoptosis traps them in the fragments
    if (type === 'infected') {
      const vr = Math.max(2.4, C.r * 0.12);
      for (const [u, v] of [[-0.26, 0.42], [0.1, 0.5], [0.44, 0.22]]) {   // clear of the cone at every layout
        const vx = C.x + u * C.r, vy = C.y + v * C.r;
        solid(dead, F.polyD(Array.from({ length: 6 }, (_, i) => polar(vx, vy, vr, i * 60 + 30)), true), 'virus', { size: 2 * vr, e: Math.max(0.9, vr * 0.3) });
      }
    }
    // the contact: the middle of the target's top
    const top = tc.edge(-90, 0);
    // surface molecules all round, skipping the contact (the window shows those): perMol pins per molecule
    const pinsM = g(alive, { class: 'fk-pins' }), pinsL = g(alive, { class: 'fk-pins' });
    const slots = 2 * N * C.perMol, span = 360 - 84, len = Math.max(5, C.r * 0.075), pr = Math.max(2.4, C.r * 0.033);
    const pinM = [], pinL = [];
    for (let k = 0; k < slots; k++) {
      const a = -90 + 42 + (k + 0.5) * (span / slots);
      const [px, py, n] = tc.edge(a, 0.4);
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
    const tKey = type === 'cancer' ? null : type;
    nm(tc.grp.parentNode, 'target', tKey || 'cancerKept', { fill: T(ent), name: TYPE[type].name, label: `The target: ${TYPE[type].name}`, gloss: () => NAMES[type === 'cancer' ? (M.nM === 0 ? 'cancerEmpty' : 'cancerKept') : M.nM === 0 ? `${type}Empty` : type][1] });
    nm(dead, 'dead', type === 'infected' ? 'deadInfected' : 'dead', { fill: T(ent) });
    F.setAutoAlpha(dead, 0);   // gsap.set's write, without its read

    // the NK cell: one wrapper moved when it leaves; the docked body cross-fades to a round one
    const gap = C.gap, nr = C.nr;
    const nkX = C.x, nkY = top[1] - gap - nr * 0.62;
    const nkWrap = g(front, { class: 'nk-nk' });
    const docked = g(nkWrap), round = g(nkWrap);
    const dk = dockedNK(docked, { x: nkX, y: nkY, r: nr, on: tc, pol: 90, gap });
    // once it has decided, the NK cell is context: the outcome is the target's
    F.nkCell(round, { x: nkX, y: nkY - nr * 0.12, r: nr * 0.96, seed: 5, emph: 'context' });
    F.setAutoAlpha(round, 0);
    // granules in two poses: scattered (deciding) and massed at the contact (killing)
    const grR = Math.max(2.4, nr * 0.1);
    const POSE = {
      scat: [[-0.98, -0.18], [1.0, -0.1], [-0.72, 0.22], [0.74, 0.26], [-0.86, -0.56]],
      clus: [[-0.34, 0.3], [0, 0.42], [0.32, 0.3], [-0.16, 0.12], [0.18, 0.16]],
    };
    const grG = g(docked);
    const grs = POSE.scat.map(() => { const q = g(grG); F.granule(q, { x: 0, y: 0, r: grR }); return q; });
    const face = dk.faceDist;
    const domes = [-0.2, 0.2].map((u) => { const q = g(docked); F.granule(q, { x: nkX + u * nr, y: nkY + face - 1.6, r: grR * 1.15, docked: true, dir: 1 }); return q; });
    F.setAutoAlpha(domes, 0);
    const placeGr = (pose) => grs.forEach((q, i) => { const [u, v] = POSE[pose][i]; gsap.set(q, { x: nkX + u * nr, y: nkY + v * nr }); });
    placeGr('scat');
    nm(nkWrap, 'nk', 'nk', { fill: T('nk'), gloss: () => NAMES[S.decided === 'killed' ? 'nkLeft' : S.decided === 'spared' ? 'nkSpared' : 'nk'][1] });
    const nkCaps = g(nkWrap);
    F.caps(nkCaps, nkX, nkY - nr * 1.08 - 14, 'NK cell', { anchor: 'middle', fill: T('nk') });

    // the target's name under it (on phones beside it, out of the cone)
    if (C.capsAt) F.caps(labs, C.capsAt[0], C.capsAt[1], TYPE[type].name, { fill: T(ent) });
    else F.caps(labs, C.x, C.y + C.r + C.capsDy, TYPE[type].name, { anchor: 'middle', fill: T(ent) });

    // the source ring on the cleft
    E.src = { x: C.x, y: top[1] - gap / 2, r: C.src };
    E.srcDead = { x: C.x, y: tcDead.edge(-90, 0)[1] - 2, r: C.src };
    Object.assign(E, { tWrap, alive, dead, pinM, pinL, nkWrap, docked, round, grs, domes, POSE, placeGr, nk: { x: nkX, y: nkY, r: nr }, contactTop: top });
  }

  // ---------------------------------------------------------------- the contact at molecular scale
  function drawStrips(mid, labs, G) {
    const Sx = G.strip, s = Sx.s, sb = F.synapseBands(s);
    E.stations = Array(N);
    E.strips = [];
    let y = Sx.y;
    const nkSides = [], bondGs = [], killGs = [];
    Sx.rows.forEach(([i0, i1], row) => {
      const n = i1 - i0, x = Sx.x, w = Sx.w;
      const nkH = Sx.nkH[row] ?? Sx.nkH[0];
      const cy = y + nkH - sb.yT + sb.th / 2 + 4;
      const h = cy + sb.yB + sb.th / 2 + Sx.tgH - y;
      const box = { x, y, w, h };
      const mg = F.magnifier(mid, box), I = mg.inner;
      const lift = 1.8 * s;
      // the target's side: cytoplasm (ground) and membrane, then its molecules
      // the membranes are context: the molecules that read, and the places with nothing to read, lead
      const tg = g(I);
      ground(tg, { x, y: cy + sb.yB, width: w, height: y + h - cy - sb.yB, fill: F.tone(tgtEnt()).wash });
      F.membrane(tg, x - 6, x + w + 6, cy + sb.yB, sb.th, F.membraneTone(tgtEnt(), 'context'));
      const killG = g(I);
      // the NK cell's side: cytoplasm (reaching above the window, so a lift shows no paper), membrane, receptors, chips
      const nkS = g(I);
      ground(nkS, { x, y: y - lift - 4, width: w, height: cy + sb.yT - y + lift + 4, fill: NKT().wash });
      F.membrane(nkS, x - 6, x + w + 6, cy + sb.yT, sb.th, F.membraneTone('nk', 'context'));
      const bonds = g(I);
      const sw = w / n, yN = cy + sb.yTf, yT = cy + sb.yBf, yChip = cy + sb.yChip - (G.phone ? 3 : 5);
      const colX = (k) => x + 4 + (sw - 8 / n) * (k + 0.5);
      for (let k = 0; k < n; k++) {
        const i = i0 + k, cx = colX(k), kx = cx - 0.2 * sw, gx = cx + 0.2 * sw;
        const K = kir(nkS, { x: kx, y: yN, s }), Nk = nkg2d(nkS, { x: gx, y: yN, s });
        nm(K.grp, 'kir', 'kir', { fill: T('nk'), pad: 4 });
        nm(Nk.grp, 'nkg2d', 'nkg2d', { fill: T('nk'), pad: 4 });
        // class I and MICA are drawn at every station and shown by count
        const pep = S.type === 'cancer' && i % 4 === 1 ? 'neo' : S.type === 'infected' && i % 4 === 1 ? 'foreign' : 'self';
        const mhcG = g(tg);
        const Mh = classI(mhcG, { x: kx + KIR.mhc * s, y: yT, s, pep });
        nm(mhcG, 'mhc', 'mhc', { fill: INK.type2 });
        const micaG = g(tg);
        const Mi = mica(micaG, { x: gx, y: yT, s });
        nm(micaG, 'mica', 'mica', { fill: ROLE.alarm.text });
        const cK = g(bonds), cN = g(bonds);
        F.contact(cK, K.tip[0], K.tip[1] + 1, 0.42 * s, { stroke: INK.type, lw: 1.3 });
        F.contact(cN, Nk.tip[0], Nk.tip[1] + 1, 0.42 * s, { stroke: INK.type, lw: 1.3 });
        // the signals: on when the receptor holds its partner, off (dashed, empty) when it holds nothing
        const chip = (xx, sign) => {
          const on = g(nkS), off = g(nkS);
          F.chip(on, { x: xx, y: yChip, r: Sx.chipR, sign, state: 'on' });
          F.chip(off, { x: xx, y: yChip, r: Sx.chipR, sign, state: 'off' });
          nm(on, sign < 0 ? 'brakeChip' : 'goChip', sign < 0 ? 'brakeChip' : 'goChip', { fill: sign < 0 ? ROLE.brake.text : ROLE.go.text });
          nm(off, 'offChip', 'offChip', { fill: INK.type2 });
          return { on, off };
        };
        const chK = chip(kx, -1), chN = chip(gx, 1);
        // the kill at lens scale (ch05-kill's grammar): a granule docks between the pair, perforin and
        // granzymes cross the cleft, perforin stands in the target's membrane
        const dome = g(nkS);
        F.granule(dome, { x: cx, y: cy + sb.yT - sb.th / 2, r: 1.9 * s, docked: true, dir: 1 });
        const pay = g(killG);
        F.payload(pay, { x: cx + 0.6 * s, y: yN + 1.2 * s, s: 0.075 * s, dir: 1 });
        const perf = g(killG);
        F.perforin(perf, { x: cx - 0.4 * s, y: cy + sb.yB, s: s / 7 });
        F.perforin(perf, { x: cx + 0.4 * s, y: cy + sb.yB, s: s / 7 });
        nm(dome, 'granule', 'granule', { fill: ROLE.pay.text });
        nm(pay, 'payload', 'payload', { fill: ROLE.pay.text, pad: 6 });
        nm(perf, 'payload', 'payload', { fill: ROLE.pay.text, pad: 6 });
        F.setAutoAlpha([dome, pay, perf], 0);   // gsap.set's write, without its read
        E.stations[i] = { i, row, cx, kx, gx, K, Nk, Mh, Mi, mhcG, micaG, cK, cN, chK, chN, dome, pay, perf, yChip };
      }
      nkSides.push(nkS); bondGs.push(bonds); killGs.push(killG);
      E.strips.push({ box, mg, cy, sb, lift, i0, i1, colX, sw, gap: (k) => x + 4 + (sw - 8 / n) * (k + 1) });
      y += h + (Sx.gapY || 0);
    });
    E.nkSides = nkSides; E.bondGs = bondGs; E.killGs = killGs;
    // the cells' names in the window (the NK cell's in its band, above the chips; the target's at its band's foot)
    const A = E.strips[0], B = E.strips[E.strips.length - 1];
    if (Sx.nkCaps) F.caps(labs, A.box.x + A.box.w - 10, A.box.y + 22, 'NK cell', { anchor: 'end', fill: T('nk') });
    const tCaps = F.caps(labs, B.box.x + B.box.w - 10, B.box.y + B.box.h - (G.phone ? 10 : 14), TYPE[S.type].name, { anchor: 'end', fill: T(tgtEnt()) });
    E.tCapsX0 = B.box.x + B.box.w - 10 - (tCaps.getComputedTextLength?.() || 110);
    // connectors: the source ring on the cleft to the first window; once the NK cell has gone, the
    // bare cone to the target's top (spared) or the dying target's (killed)
    E.conn = connect(mid, E.src, A.box);
    E.connOff = { spared: connect(mid, E.src, A.box, { ring: false }), killed: connect(mid, E.srcDead, A.box, { ring: false }) };
    F.setAutoAlpha(Object.values(E.connOff), 0);
    // the receptors' names and what each reads, one per kind of signal: above the window (leaders
    // drop through the free column beside the station), or in the first row's NK band on tablets
    // and phones. Inhibitory on the left, activating on the right, as in every station and on the
    // balance. (KIR and NKG2D are on the name cards.)
    const R = G.rec, top = A.box.y;
    const sK = E.stations[R.kSt], sN = E.stations[R.nSt];
    const kCol = sK.i - A.i0, nCol = sN.i - A.i0;
    const gK = kCol > 0 ? A.gap(kCol - 1) : A.box.x + 4, gN = A.gap(nCol);
    const toK = [sK.K.d2[0] - IG.w * Sx.s * 0.5 - 1, sK.K.d2[1]], toN = [sN.Nk.head[0] + 1.0 * Sx.s, sN.Nk.head[1]];
    const ly = R.mode === 'band' ? top + 19 : R.y;
    const startY = R.mode === 'band' ? ly + 24 : top - 6;
    const LK = { name: 'Inhibitory receptor', gloss: ['reads MHC class I'] }, LN = { name: 'Activating receptor', gloss: ['reads stress ligands'] };
    const wK = F.measureLabel(labs, { x: 0, y: 0, ...LK }), wN = F.measureLabel(labs, { x: 0, y: 0, ...LN });
    const bwK = wK.x1 - wK.x0, bwN = wN.x1 - wN.x0, lo = A.box.x + 8, hi = A.box.x + A.box.w - 8;
    // each block spans its leader's column (the inhibitory one ends just past it, the activating one
    // starts just before), kept inside the window
    const xK = Math.max(lo, gK - bwK + 18), xN = Math.min(hi - bwN, gN - 18);
    F.label(labs, { x: xK, y: ly, ...LK, fill: ROLE.brake.text, to: toK, via: [[gK, startY], [gK, toK[1]]] });
    F.label(labs, { x: xN, y: ly, ...LN, fill: ROLE.go.text, to: toN, via: [[gN, startY], [gN, toN[1]]] });
  }

  // ---------------------------------------------------------------- the balance: the same chips, weighed
  function drawBalance(mid, labs, G) {
    const Bg = G.bal, k = Bg.k, cx = Bg.cx, cy = Bg.cy;
    const grp = g(mid, { class: 'nk-balance' });
    const baseY = cy + Bg.drop + Bg.base * k;
    const stand = g(grp);
    solid(stand, `M${fx(cx)},${fx(cy)}L${fx(cx + 24 * k)},${fx(baseY)}L${fx(cx - 24 * k)},${fx(baseY)}Z`, BEAM, { size: 30 * k, line: true, lw: 1.2 });
    solid(stand, rrect(cx, baseY + 4 * k, 90 * k, 8 * k, 3 * k), BEAM, { size: 8 * k, line: true, lw: 1.2 });
    const beam = g(grp);
    solid(beam, rrect(cx, cy, 2 * Bg.half + 12 * k, 8 * k, 4 * k), BEAM, { size: 8 * k, line: true, lw: 1.2 });
    el('circle', { cx: fx(cx), cy: fx(cy), r: 5 * k, fill: INK.paper, stroke: BEAM.line, 'stroke-width': 1.4 }, grp);
    nm(beam, 'beam', 'beam');
    const pans = [-1, 1].map((side) => {
      const pg = g(grp), pw = Bg.panW, py = Bg.drop;
      el('path', { d: `M0,0L${fx(-pw / 2 + 6)},${fx(py)}M0,0L${fx(pw / 2 - 6)},${fx(py)}`, fill: 'none', stroke: BEAM.line, 'stroke-width': 1 }, pg);
      solid(pg, `M${fx(-pw / 2)},${fx(py)}L${fx(pw / 2)},${fx(py)}Q${fx(pw / 2 - 8)},${fx(py + 10 * k)} 0,${fx(py + 10 * k)}Q${fx(-pw / 2 + 8)},${fx(py + 10 * k)} ${fx(-pw / 2)},${fx(py)}Z`, BEAM, { size: 10 * k, line: true, lw: 1.2 });
      const wts = g(pg);
      const sub = side < 0 ? [g(wts)] : [g(wts), g(wts)];   // brakes | everyday, activating signals
      // the everyday pair drawn last, so its hit pad lies over the activating signals' (which spans it)
      if (side > 0) wts.append(sub[0]);
      return { g: pg, wts, sub, side, py, at: [cx + side * Bg.half, cy] };
    });
    nm(pans[0].sub[0], 'brakes', 'brakes', { fill: ROLE.brake.text });
    nm(pans[1].sub[0], 'everyday', 'everyday', { fill: ROLE.go.text });
    nm(pans[1].sub[1], 'gos', 'gos', { fill: ROLE.go.text });
    // the pans' headings and counts (counts set in applyCounts)
    const hx = Bg.half;
    F.caps(labs, cx - hx, Bg.head, 'Inhibitory (−)', { anchor: 'middle', fill: ROLE.brake.text });
    F.caps(labs, cx + hx, Bg.head, 'Activating (+)', { anchor: 'middle', fill: ROLE.go.text });
    const cntG = g(labs);
    E.bal = { grp, beam, pans, cx, cy, half: Bg.half, k, baseY, cntG, G: Bg, everyLab: null, everyTo: null };
  }
  /** stack the weights on the pans: one "−" per class I held, two pale everyday "+" and one "+" per ligand held */
  function stackWeights() {
    const B = E.bal, k = B.k;
    const rB = 12 * k, rG = 10.5 * k;
    const put = (pan, list, r, cols) => {
      for (const q of pan.sub) for (const c of [...q.children]) if (!c.classList.contains('fk-hitpad')) c.remove();
      const step = 2 * r + 3 * k, chips = [];
      list.forEach((c, i) => {
        const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, list.length - row * cols);
        const x = (col - (inRow - 1) / 2) * step, y = pan.py - r - 1 - row * (step - 2 * k);
        const cg = g(c.everyday || pan.sub.length === 1 ? pan.sub[0] : pan.sub[1], c.everyday ? { opacity: 0.45 } : {});
        F.chip(cg, { x, y, r, sign: c.sign, state: 'on' });
        chips.push({ x, y, r, el: cg, everyday: !!c.everyday });
      });
      pan.chips = chips;
    };
    put(B.pans[0], Array.from({ length: M.nM }, () => ({ sign: -1 })), rB, B.G.cols);
    // the everyday weights at the right end of the bottom row, nearest their label
    const colsGo = B.G.colsGo || B.G.cols, goList = Array.from({ length: M.nL }, () => ({ sign: 1 }));
    const bottom = Math.min(colsGo, M.nL + 2);
    goList.splice(bottom - 2, 0, { sign: 1, everyday: true }, { sign: 1, everyday: true });
    put(B.pans[1], goList, rG, colsGo);
    F.setAutoAlpha(B.pans[0].sub[0], M.nM ? 1 : 0);
    F.setAutoAlpha(B.pans[1].sub[1], M.nL ? 1 : 0);
    // the counts over the pans
    const Bg = B.G, cx = B.cx, hx = B.half;
    B.cntG.replaceChildren();
    F.text(B.cntG, cx - hx, Bg.head + 22, [[String(M.nM), 'fk-head', ROLE.brake.text], [M.nM === 1 ? ' brake' : ' brakes', 'fk-gloss', INK.type2]], 'fk-gloss', { anchor: 'middle' });
    if (Bg.glossBrake) F.lines(B.cntG, cx - hx, Bg.head + 40, Bg.glossBrake, 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
    F.text(B.cntG, cx + hx, Bg.head + 22, [[String(M.nL + 2), 'fk-head', ROLE.go.text], [' activating signals', 'fk-gloss', INK.type2]], 'fk-gloss', { anchor: 'middle' });
    // the everyday weights' label, its leader following the right pan
    E.everyG?.remove();
    const Ev = E.G.every, pan = B.pans[1], ev = pan.chips.filter((c) => c.everyday).pop();
    E.everyG = g(E.labs);
    B.everyTo = () => [pan.at[0] + ev.x, pan.at[1] + ev.y + ev.r + 2];
    B.everyLab = F.label(E.everyG, { x: Ev.x, y: Ev.y, gloss: Ev.lines, anchor: Ev.anchor || 'start', fill: INK.type2, to: B.everyTo() });
  }

  // ================================================================ state → picture
  function applyCounts({ instant = false } = {}) {
    M = model(S.win, S.flags);
    if (!E) return;
    const dur = instant || ctx.reducedMotion ? 0 : F.DUR.quick;
    // at once (dur 0): what the zero-length tween does (it kills the target's other tweens, overwrite: true,
    // and writes), without its read of the current value (F.setAutoAlpha)
    const to = (e, v) => { if (dur) gsap.to(e, { autoAlpha: v, duration: dur, overwrite: true }); else { gsap.killTweensOf(e); F.setAutoAlpha(e, v); } };
    const vis = (els, on) => { for (const e of [].concat(els)) if (e) to(e, on ? 1 : 0); };
    // a receptor that holds its partner is signalling: the subject; one with nothing to read is faint
    const emph = (e, on) => to(e, on ? 1 : F.EMPH.faint);
    for (const s of E.stations) {
      const m = hasM(s.i, M.nM), l = hasL(s.i, M.nL);
      vis(s.mhcG, m); vis(s.cK, m); vis(s.chK.on, m); vis(s.chK.off, !m); emph(s.K.grp, m);
      vis(s.micaG, l); vis(s.cN, l); vis(s.chN.on, l); vis(s.chN.off, !l); emph(s.Nk.grp, l);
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
      mhc: { name: 'MHC class I', gloss: ['the shop window'], fill: INK.type2, at: (q) => [q.Mh.at.b2m[0] + 4, q.Mh.at.b2m[1] + 6] },
      mica: { name: 'Stress ligand', gloss: [], fill: ROLE.alarm.text, at: (q) => [q.Mi.a3[0] + 0.8 * s, q.Mi.a3[1] + 6] },
      // where its class I would stand, on the target's bare outer face
      none: { name: 'No MHC class I', gloss: [], fill: INK.type2, at: (q) => [q.kx + KIR.mhc * s, E.strips[q.row].cy + E.strips[q.row].sb.yBf] },
    };
    const width = {};
    for (const [k, K] of Object.entries(KIND)) { const m = F.measureLabel(E.dynLabs, { x: 0, y: 0, name: K.name, gloss: K.gloss }); width[k] = m.x1 - m.x0; }
    const block = (q, kind, side) => {
      const Sp = E.strips[q.row], yb = Sp.cy + Sp.sb.yB + Sp.sb.th / 2;
      const K = KIND[kind], [tx, ty] = K.at(q);
      const bw = width[kind], y = yb + (G.phone ? 20 : 26);
      const x = side > 0 ? tx + off : tx - off - bw;
      const lim = q.row === E.strips.length - 1 ? E.tCapsX0 - 12 : Sp.box.x + Sp.box.w - 8;
      if (x < Sp.box.x + 6 || x + bw > lim) return null;
      const box = { x0: x, x1: x + bw, y0: y - 12, y1: y + 4 + 17 * K.gloss.length };
      const from = F.leaderFrom({ ...box, nameY: y }, [tx, ty]);
      return { x, y, name: K.name, gloss: K.gloss, fill: K.fill, to: [tx, ty], box, from, row: q.row };
    };
    const cands = (list, kind) => list.flatMap((q) => [block(q, kind, 1), block(q, kind, -1)]).filter(Boolean);
    const all = [
      { kind: 'mhc', c: cands(E.stations.filter((q) => hasM(q.i, M.nM)), 'mhc') },
      { kind: 'mica', c: cands(E.stations.filter((q) => hasL(q.i, M.nL)), 'mica').reverse() },
      { kind: 'none', c: cands(E.stations.filter((q) => !hasM(q.i, M.nM)), 'none') },
    ].filter((s) => s.c.length);
    const cross = (a, b, c, d) => {
      const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
      return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
    };
    // two names on one line read as one ("No MHC class I MHC class I"): keep them well apart
    const gap = G.name === 'desktop' ? 44 : 24;
    const hits = (A, B) => {
      if (A.row !== B.row) return false;
      if (A.box.x0 < B.box.x1 + gap && B.box.x0 < A.box.x1 + gap) return true;
      return cross(A.from, A.to, B.from, B.to);
    };
    // the first combination, one label of each kind shown, in which no two collide
    const search = (sets, i, chosen) => {
      if (i === sets.length) return chosen;
      for (const c of sets[i].c) if (chosen.every((o) => !hits(o, c))) { const r = search(sets, i + 1, [...chosen, c]); if (r) return r; }
      return null;
    };
    // where all three cannot fit, the class I's name goes first ("No MHC class I" names it too), then
    // the stress ligand's: what is missing stays named
    let pick = search(all, 0, []);
    for (const drop of ['mhc', 'mica', 'none']) {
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
    let nx = tx, ny = y;   // where the payoff follows: the verdict, or (V.note2 'tnote') the T-cell line
    if (Tn.mode === 'verdict') { y += 24; F.lines(grp, tx, y, tl2, 'fk-note', { fill: INK.type2 }); y += (tl2.length - 1) * 16; ny = y; } else {
      const lastS = E.strips[E.strips.length - 1].box, ty = lastS.y + lastS.h + Tn.gap;
      F.lines(grp, Tn.x, ty, tl2, 'fk-note', { fill: INK.type2 });
      if (V.note2 === 'tnote') { nx = Tn.x; ny = ty + (tl2.length - 1) * 16; }
    }
    // the emptied window, once the NK cell has killed: what hiding from T cells cost it
    if (S.preset === 'emptied' && S.decided === 'killed') F.lines(grp, nx, ny + 28, wrapEven(NOTE2, V.noteChars), 'fk-name', { fill: T(tgtEnt()), lh: 18 });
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
    F.setAutoAlpha(E.alive, 1);
    F.setAutoAlpha(E.dead, 0);
    gsap.set(E.nkSides, { y: 0 });
    F.setAutoAlpha(E.bondGs, 1);
    F.setAutoAlpha(E.conn, 1);
    F.setAutoAlpha(Object.values(E.connOff), 0);
    for (const s of E.stations) F.setAutoAlpha([s.dome, s.pay, s.perf], 0);
  }
  /** the decision's timeline, built from the docked state */
  function build(v) {
    const t = gsap.timeline({ paused: true });
    const C = E.G.cell, nk = E.nk;
    if (v === 'killed') {
      // granules mass at the contact and two dock
      E.grs.forEach((q, i) => { const [u, w] = E.POSE.clus[i]; F.move(t, q, { x: nk.x + u * nk.r, y: nk.y + w * nk.r }, 0.05 * i); });
      F.fade(t, E.domes, 1, 0.75);
      // at lens scale: the NK cell has summed its signals and fires at one spot, two neighbouring
      // stations whatever they hold; granules dock, perforin and granzymes cross
      const firing = FIRE[E.G.name].map((i) => E.stations[i]);
      F.fade(t, firing.map((q) => q.dome), 1, 0.8);
      F.fade(t, firing.map((q) => q.pay), 1, 1.1);
      F.fade(t, firing.map((q) => q.perf), 1, 1.45);
      // the target turns apoptotic
      F.fade(t, E.alive, 0, 1.9, { dur: 0.7 });
      F.fade(t, E.dead, 1, 1.9, { dur: 0.7 });
      // the NK cell detaches intact and leaves
      F.fade(t, E.docked, 0, 2.6, { dur: 0.4 });
      F.fade(t, E.round, 1, 2.6, { dur: 0.4 });
      F.move(t, E.nkWrap, { x: C.leave[0], y: C.leave[1] }, 2.6, { dur: 1.1 });
      // the window: the bonds go and the NK cell's side lifts off, keeping the signals it summed (what
      // was missing stays in view); the cone now points at the dying target
      F.fade(t, E.bondGs, 0, 2.6, { dur: 0.4 });
      E.strips.forEach((Sp, i) => F.move(t, E.nkSides[i], { y: -Sp.lift }, 2.65));
      F.fade(t, E.conn, 0, 2.6, { dur: 0.4 });
      F.fade(t, E.connOff.killed, 1, 2.8, { dur: 0.4 });
    } else if (v === 'spared') {
      // the bonds release: the NK cell's side of the window lifts off, and the NK cell moves on
      F.fade(t, E.bondGs, 0, 0.1, { dur: 0.3 });
      E.strips.forEach((Sp, i) => F.move(t, E.nkSides[i], { y: -Sp.lift }, 0.15));
      F.fade(t, E.docked, 0, 0.35, { dur: 0.4 });
      F.fade(t, E.round, 1, 0.35, { dur: 0.4 });
      F.move(t, E.nkWrap, { x: C.drift[0], y: C.drift[1] }, 0.35, { dur: 1.0 });
      F.fade(t, E.conn, 0, 0.35, { dur: 0.4 });
      F.fade(t, E.connOff.spared, 1, 0.5, { dur: 0.4 });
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
    if (S.preset) { S.preset = null; paintPresets(); }
    const restored = !!(S.decided || tl);
    if (restored) { restore(); replayBtn.el.hidden = true; }
    const before = M.nM * 100 + M.nL;
    M = model(S.win, S.flags);
    if (M.nM * 100 + M.nL !== before || !E) applyCounts();
    else { drawVerdict(); if (restored) names.sync(); }   // same counts, but restore() may have swapped the dying target for the living one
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
