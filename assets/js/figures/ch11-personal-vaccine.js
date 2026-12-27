// ch11-personal-vaccine · Figure 11.3 "Design a personal vaccine", on the Focus kit (assets/js/focus/).
//
// Four-step interactive design game on one plate. On the left (above, on narrow stages) the tumor: its family
// tree, and the 60 cells of its two branches packed as tissue. On the right (below) the vaccine bench: the
// patient's six HLA class I grooves from above, a peptide that seats and one that does not, eight ranked
// candidates, the mRNA strand with up to four coding stretches, the priming flow, and the game's hit rate
// beside a real trial's.
//
// Cells, grooves, the lipid particle and the marks are the kit's. A branch is a kit subclone: B is clone 1
// (rose, striped), C clone 2 (violet, dotted), the trunk clone 0. Local parts: the packing of the 60 cells and
// what each step draws on it, the tree's limbs, the mRNA's coding stretches, the fit meter, the numbered discs.
//
// Captions live in the draft (ctx.steps). The clinical status line comes from ./shared/cycle-data.js
// (STATUS['mrna-vaccine'].text).
import * as F from '../focus/index.js';
import { STATUS } from './shared/cycle-data.js';

const ID = 'ch11-personal-vaccine';
const { INK, ROLE, D2R, el, g, fx, mix, solid, tile, rrect, rng, mhcPin, verdictMark, verdictDisc } = F;

// ------------------------------------------------------------------ layouts (literal for build reserve)
const LAYOUTS = {
  desktop: { w: 1152, h: 680 },
  tablet: { w: 600, h: 840 },
  compact: { w: 328, h: 764 },
};

// ------------------------------------------------------------------ fixed illustrative data (CONTENT.md)
const MUTS = [
  { id: 1, loc: 'T', pep: 'KMFEWLGRV', mut: 4, stands: true,  fit: [85, 20], resp: [true, false],  anchors: ['circle', 'circle'] },
  { id: 2, loc: 'T', pep: 'VYRDPTQLF', mut: 4, stands: true,  fit: [30, 86], resp: [false, true],  anchors: ['triangle', 'triangle'] },
  { id: 3, loc: 'T', pep: 'ALSEYKNIL', mut: 4, stands: false, fit: [88, 70], resp: [false, false], anchors: null },
  { id: 4, loc: 'B', pep: 'FLDCRVETM', mut: 3, stands: true,  fit: [82, 35], resp: [true, false],  anchors: null },
  { id: 5, loc: 'B', pep: 'QTWPHLAKY', mut: 4, stands: true,  fit: [60, 84], resp: [false, true],  anchors: null },
  { id: 6, loc: 'B', pep: 'NVLKFSYRL', mut: 4, stands: true,  fit: [25, 70], resp: [false, false], anchors: null },
  { id: 7, loc: 'C', pep: 'GLWTEAFKV', mut: 2, stands: true,  fit: [78, 30], resp: [false, false], anchors: null },
  { id: 8, loc: 'C', pep: 'RYTDLVNQI', mut: 3, stands: true,  fit: [45, 88], resp: [true, true],   anchors: null },
];
const BY_ID = Object.fromEntries(MUTS.map((m) => [m.id, m]));
const MAX = 4;
const N_B = 33;
const N_C = 27;
/** the cells that show no class I once T cells attack their branch: so many in each, whatever the vaccine */
const N_BARE = { B: 2, C: 1 };
const bareText = (n, noun) => `${n} ${n === 1 ? noun : `${noun}s`}`;
const LOC_NAME = { T: 'Trunk', B: 'Branch B', C: 'Branch C' };

// Six inherited HLA class I grooves per patient (up to six: two alleles each of HLA-A, -B, -C).
// Geometrically consistent with kit groove.js fits():
//   M1 (circle, circle) fits Patient 1 groove 1 [round, round] and fits no Patient 2 groove.
//   M2 (triangle, triangle) fits no Patient 1 groove and fits Patient 2 groove 1 [triangle, triangle].
const HLA_GROOVES = [
  [['round', 'round'], ['square', 'square'], ['round', 'square'], ['square', 'round'], ['wide', 'round'], ['round', 'wide']],
  [['triangle', 'triangle'], ['triangle', 'square'], ['square', 'triangle'], ['triangle', 'round'], ['round', 'triangle'], ['wide', 'triangle']],
];

// Reader-facing copy
const TXT = {
  s1Note: 'Tumor DNA was compared with normal DNA from blood: these eight protein-changing mutations are found only in the tumor. Tap a row to see which cancer cells carry it.',
  micro: 'Same tumor, different HLA types: a thought experiment. Each person’s HLA molecules bind different peptides, so the predictions change.',
  stands: 'Yes = the tumor expresses this protein strongly, and the mutant peptide looks clearly different from the normal one.',
  full: 'The vaccine is full. Remove one first.',
  switched: 'Same tumor, different HLA types: choose again.',
  chooseHint: 'Choose up to four mutations, then press Make & test.',
  autoNote: 'You didn’t choose, so this vaccine used the four with the best predicted binding.',
  kinder: 'This game is kinder than reality. Here about one mutation in three works; in one pancreatic-cancer vaccine study, about one target in nine drew a T-cell response strong enough to detect directly in blood. That is why real vaccines carry up to 20 or 34 targets, not four.',
  all: 'Every cancer cell carried at least one target the T cells recognized.',
  some: (x) => `T cells attacked the branches they could see. Branch ${x} carried none of your successful targets, and grew back.`,
  none: 'None of your picks triggered T cells. In real trials, too, some patients’ vaccines produce no detectable response.',
  always: 'Even cells with a recognized target are not all killed: some stop displaying it, and some sit where T cells cannot work. Covering every branch helps; it does not guarantee a cure.',
  rojasNote: '25 of 230 targets drew blood-detectable T-cell responses (Rojas 2023).',
};

// ------------------------------------------------------------------ scoped CSS
const CSS = `
[data-figure="${ID}"] .pv-mono {
  font-family: var(--font-mono);
  font-size: 13.5px;
  font-weight: 560;
  letter-spacing: 0.055em;
}
[data-figure="${ID}"] .pv-mono-sm {
  font-family: var(--font-mono);
  font-size: 12.2px;
  font-weight: 560;
  letter-spacing: 0.025em;
}
[data-figure="${ID}"] .pv-mut {
  font-weight: 800;
  text-decoration: underline;
  text-underline-offset: 2.5px;
  text-decoration-thickness: 1.8px;
}
[data-figure="${ID}"] .pv-card { cursor: pointer; }
[data-figure="${ID}"] .pv-card:focus { outline: none; }
[data-figure="${ID}"] .pv-card .pv-row-focus { opacity: 0; pointer-events: none; }
[data-figure="${ID}"] .pv-card:focus-visible .pv-row-focus { opacity: 1; }
[data-figure="${ID}"] .pv-tab { cursor: pointer; }
[data-figure="${ID}"] .pv-tab[data-locked="true"] { cursor: default; }
[data-figure="${ID}"] .pv-info { cursor: help; }
[data-figure="${ID}"] .pv-info:focus { outline: none; }
[data-figure="${ID}"] .pv-info:focus-visible .pv-info-ring { opacity: 1; }
[data-figure="${ID}"] .pv-s4-labs { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .fk-svg.pv-card-open .pv-s4-labs { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  [data-figure="${ID}"] .pv-s4-labs { transition: none; }
}
[data-figure="${ID}"] .pv-bar {
  flex: 1 1 100%; display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-4);
}
[data-figure="${ID}"] .pv-bar .segmented[data-locked="true"] { opacity: 0.62; }
[data-figure="${ID}"] .pv-bar .segmented[data-locked="true"] button { cursor: default; }
[data-figure="${ID}"] .pv-bar .btn[hidden] { display: none; }
[data-figure="${ID}"] .pv-note {
  flex: 1 1 100%; max-width: var(--measure);
  font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.55; color: var(--ink-2);
}
[data-figure="${ID}"] .pv-note p { margin: 0; }
[data-figure="${ID}"] .pv-note p + p { margin-top: 0.45em; }
[data-figure="${ID}"] .pv-note .pv-note__sum { font-family: var(--font-ui); font-weight: 600; color: var(--ink); }
[data-figure="${ID}"] .pv-note .pv-note__alert { font-family: var(--font-ui); font-weight: 600; color: var(--accent); }
[data-figure="${ID}"] .pv-note .pv-note__status { font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); }
`;

function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ------------------------------------------------------------------ the branches
/** a branch's subclone in the kit: the trunk is the cancer cell as it is, B striped, C dotted */
const CLONE_OF = { T: 0, B: 1, C: 2 };

/** A branch's sign in a row or a key: one of its cells, small. */
function branchSwatch(p, { x, y, r = 8, loc = 'T', emph = 'subject' }) {
  return F.cancerCell(p, { x, y, r, seed: loc === 'T' ? 3 : loc === 'B' ? 11 : 17, clone: CLONE_OF[loc], emph }).grp;
}

// ------------------------------------------------------------------ peptide in a groove
/** One groove with a peptide seated in it, or (fits: false) held over the pockets its anchors do not enter. */
function pocketFitChip(p, { x, y, w = 86, h = 30, pockets, anchors, fits = true }) {
  const grp = g(p, { class: 'pv-fit-chip' });
  const gr = F.grooveMini(grp, { x, y, w, h, pockets, highlight: true, seated: fits ? { anchors, role: 'pep', mutant: 5 } : null });
  if (!fits) {
    const u = gr.u, ly = y - h * 0.82;
    el('path', {
      d: gr.px.map((q) => `M${fx(q)},${fx(ly + u * 0.42)}V${fx(y - u * 0.5)}`).join(''),
      fill: 'none', stroke: ROLE.brake.lit, 'stroke-width': 1.3, 'stroke-dasharray': '2.4 2.4',
    }, grp);
    F.peptideMini(grp, { px0: gr.px[0], px1: gr.px[1], y: ly, u, anchors, role: 'pep', mutant: 5, seated: false });
  }
  return grp;
}

// ------------------------------------------------------------------ the vaccine's mRNA
/**
 * One messenger RNA strand with room for four coding stretches, its bases hanging from it: the kit's rope, its cap
 * at the left end, and on it a stretch that swells in vermilion for each pick (its branch's cell and its number over
 * it), an open place where none is chosen, and the tail. (x, y): the top left of the labels; the strand lies 27 below.
 */
function mrnaStrand(p, { x, y, w, picks = [], compact = false }) {
  const grp = g(p, { class: 'pv-mrna' });
  const wave = (t) => y + 29 + 1.7 * Math.sin((t / w) * (compact ? 11 : 17) + 0.6);
  const teeth = (a, b, len) => { let d = ''; for (let t = a; t <= b; t += 4.6) d += `M${fx(x + t)},${fx(wave(t))}v${fx(len)}`; return d; };
  /** a length of the strand from a to b, wd thick, round-ended, in the pen's line */
  const cord = (a, b, wd, lit, sh) => {
    const n = Math.max(3, Math.round((b - a) / 16)), d = F.I.toD(F.I.spline(Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [x + t, wave(t)]; }), false, 0.5), 2);
    const lay = (stroke, sw, move) => el('path', { d, fill: 'none', stroke, 'stroke-width': fx(sw), 'stroke-linecap': 'round', ...(move ? { transform: `translate(${move})` } : {}) }, grp);
    lay(INK.pen, wd + 2, '0.4,0.6');
    lay(sh, wd);
    lay(lit, wd * 0.64, `${fx(-wd * 0.05)},${fx(-wd * 0.15)}`);
  };
  const padL = compact ? 13 : 20, tail = compact ? 20 : 40, gap = compact ? 9 : 16, thick = compact ? 7.6 : 8.4;
  const sw = (w - padL - tail - gap * 3) / 4;
  // the bases, then the strand over them
  const at = (i) => { const a = padL + i * (sw + gap); return [a, a + sw]; };
  const bare = [[8, at(0)[0] - 3], ...[0, 1, 2].map((i) => [at(i)[1] + 3, at(i + 1)[0] - 2]), [at(3)[1] + 3, w - 3]];
  el('path', { d: bare.map(([a, b]) => teeth(a, b, 6.5)).join(''), fill: 'none', stroke: mix(ROLE.hot.sh, INK.paper, 0.3), 'stroke-width': 1.3, 'stroke-linecap': 'round' }, grp);
  const nR = Math.round(w / 16);
  F.mrnaRope(grp, Array.from({ length: nR + 1 }, (_, i) => { const t = w - 3 - ((w - 7.5) * i) / nR; return [x + t, wave(t)]; }), { w: 3.2, cap: true, emph: 'context' });
  for (let i = 0; i < 4; i++) {
    const a = at(i)[0] + thick / 2, b = at(i)[1] - thick / 2, mid = x + (a + b) / 2, pk = picks[i];
    if (!pk) {
      el('path', { d: rrect(mid, wave((a + b) / 2), b - a + thick, thick + 1.5, (thick + 1.5) / 2), fill: INK.plate, stroke: INK.lead, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, grp);
      continue;
    }
    el('path', { d: teeth(a, b, thick / 2 + 7), fill: 'none', stroke: ROLE.hot.sh, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, grp);
    cord(a, b, thick, ROLE.hot.lit, ROLE.hot.sh);
    branchSwatch(grp, { x: mid - 15, y: y + 9, r: compact ? 7.4 : 8.5, loc: pk.loc });
    F.text(grp, mid - 2, y + 14, `M${pk.id}`, 'fk-key', { fill: ROLE.hot.text });
  }
  return grp;
}

/** Relative predicted HLA-binding meter: a bar without a number, since the game's
 *  fits are made up. Drawn with tile(), which needs no clip path, so rows can be redrawn freely. */
function fitMeter(p, { x, y, w = 132, h = 9, value = 50, emph = 'subject', picked = false }) {
  const grp = g(p, { class: 'pv-meter' });
  const op = emph === 'faint' ? 0.52 : emph === 'context' ? 0.85 : 1;
  const inner = g(grp, op < 1 ? { opacity: op } : {});
  el('rect', {
    x: fx(x), y: fx(y), width: fx(w), height: fx(h), rx: 2,
    fill: mix(INK.plate, INK.frame, 0.58), class: 'fk-ground', 'data-fk-ground': '',
  }, inner);
  const fw = Math.max(5, (w * value) / 100);
  const role = picked
    ? (value >= 65 ? ROLE.ink : ROLE.tint)
    : (value >= 65 ? ROLE.ink : value >= 40 ? ROLE.tint : ROLE.rcpt);
  tile(inner, x + fw / 2, y + h / 2, fw, h, 2, role, { lw: 0 });
  return grp;
}

/** Numbered badge disc (audit-safe via fk-badge). */
function numBadge(p, x, y, n, { r = 9.5, fill = INK.paper, stroke = INK.type2, textFill = INK.type, lw = 1.2, opacity = 1 } = {}) {
  const grp = g(p, { class: 'fk-badge', ...(opacity < 1 ? { opacity } : {}) });
  const disc = el('circle', { cx: fx(x), cy: fx(y), r: fx(r), fill, stroke, 'stroke-width': lw }, grp);
  const label = F.text(grp, x, y + 4.2, String(n), 'fk-key', { anchor: 'middle', fill: textFill });
  return { grp, disc, label };
}

/** an anchor's shape, small: under a letter, and in the line that names it */
const anchorSign = (p, shape, x, y, r) => el('path', { d: F.anchorD(shape, x, y, r), fill: ROLE.pep.sh, stroke: ROLE.pep.line, 'stroke-width': 0.8 }, p);

/** A peptide's letters, the changed one in red; showAnchors: under the two anchor letters (positions 2 and 9) of the
 *  peptides the grooves above are shown with (M1 and M2), the anchors' shapes. */
function peptideText(p, x, y, m, cls, emph = 'subject', { showAnchors = false, compact = false } = {}) {
  const pre = m.pep.slice(0, m.mut);
  const ch = m.pep[m.mut];
  const post = m.pep.slice(m.mut + 1);
  // Text stays dark enough to read at every emphasis
  const baseFill = emph === 'subject' ? INK.type : emph === 'context' ? INK.type2 : INK.type3;
  const mutFill = emph === 'faint' ? mix(ROLE.hot.text, INK.type3, 0.32) : ROLE.hot.text;
  const op = emph === 'faint' ? 0.78 : 1;
  const grp = g(p, op < 1 ? { opacity: op } : {});
  const t = el('text', { x: fx(x), y: fx(y), class: cls }, grp);
  if (pre) el('tspan', { style: { fill: baseFill }, text: pre }, t);
  el('tspan', { class: 'pv-mut', style: { fill: mutFill }, text: ch }, t);
  if (post) el('tspan', { style: { fill: baseFill }, text: post }, t);

  if (showAnchors && m.anchors) {
    // under the letters as they are set
    const chW = compact ? 7.5 : 8.7;
    const anchorG = g(grp, { class: 'pv-anchors' });
    [1, 8].forEach((idx, k) => {
      let cx = x + (idx + 0.5) * chW;
      let bottom = y + 2.2;
      try {
        const ext = t.getExtentOfChar(idx);
        if (ext && ext.width > 0) {
          cx = ext.x + ext.width / 2;
          bottom = Math.max(bottom, ext.y + ext.height);
        }
      } catch { /* fallback to estimated width */ }
      anchorSign(anchorG, m.anchors[k], cx, bottom + (compact ? 3.4 : 4), compact ? 2.9 : 3.3);
    });
  }
  return grp;
}

// ------------------------------------------------------------------ the tumor: 60 cells on one lattice (33 B, 27 C)
/**
 * The tumor's 60 places, the same at every size: T = { cx, cy, pitch, ratio } centres them in their own box.
 * → { sites, rc (a cell's radius), hw, hh (the half box), pts(pad) (the outline round them), out(deg, d), inside(x, y, m) }.
 * A site is { x, y, idx, br, k (its branch and subclone), seed, nk (its nucleus's size), rim }.
 */
function tumorPlan(T) {
  const { cx, cy, pitch, ratio } = T;
  const R = rng(707), ph1 = R() * 6.28, ph2 = R() * 6.28, all = [];
  for (let j = -10; j <= 10; j++) {
    for (let i = -12; i <= 12; i++) {
      const u = i + (j & 1) * 0.5 + (R() - 0.5) * 0.18, v = j * 0.866 + (R() - 0.5) * 0.18, a = Math.atan2(v, u);
      all.push({ u, v, d: Math.hypot(u / ratio, v) * (1 + 0.09 * Math.sin(3 * a + ph1) + 0.06 * Math.sin(5 * a + ph2)) });
    }
  }
  const cells = all.sort((a, b) => a.d - b.d).slice(0, N_B + N_C);
  const span = (k) => [Math.min(...cells.map((s) => s[k])), Math.max(...cells.map((s) => s[k]))];
  const [u0, u1] = span('u'), [v0, v1] = span('v'), rc = pitch * 0.5;
  const S = cells.map((s, idx) => ({
    idx, x: cx + (s.u - (u0 + u1) / 2) * pitch, y: cy + (s.v - (v0 + v1) / 2) * pitch,
    seed: 100 + idx, nk: 0.82 + 0.36 * ((idx * 0.618) % 1),
    score: (0.82 * s.u + 0.57 * s.v) / ratio + (R() - 0.5) * 0.7,
  }));
  [...S].sort((a, b) => a.score - b.score).forEach((s, i) => { s.br = i < N_B ? 'B' : 'C'; s.k = CLONE_OF[s.br]; });
  // the outline: out along each ray to the farthest cell it meets, then smoothed
  const rayR = (a, pad) => Math.max(...S.map((s) => { const dx = s.x - cx, dy = s.y - cy, t = dx * Math.cos(a) + dy * Math.sin(a), h = Math.abs(dy * Math.cos(a) - dx * Math.sin(a)), q = rc * 1.2 + pad; return h < q ? t + Math.sqrt(q * q - h * h) : 0; }));
  const N = 72, memo = {};
  const radii = (pad) => (memo[pad] ??= (() => {
    const raw = Array.from({ length: N }, (_, i) => rayR((i / N) * 2 * Math.PI, pad)), wide = raw.map((_, i) => Math.max(...[-2, -1, 0, 1, 2].map((j) => raw[(i + j + N) % N])));
    return wide.map((_, i) => { let u = 0, v = 0; for (let j = -4; j <= 4; j++) { const k = Math.exp(-(j * j) / 7); u += k * wide[(i + j + N) % N]; v += k; } return u / v; });
  })());
  const pts = (pad = 0) => radii(pad).map((r, i) => [cx + Math.cos((i / N) * 2 * Math.PI) * r, cy + Math.sin((i / N) * 2 * Math.PI) * r]);
  const out = (deg, d = 0) => { const r = radii(0)[Math.round((((deg % 360) + 360) % 360) / (360 / N)) % N] + d; return [cx + Math.cos(deg * D2R) * r, cy + Math.sin(deg * D2R) * r]; };
  /** whether a point lies in the outline by at least m px */
  const inside = (x, y, m = 0) => { const t = Math.atan2(y - cy, x - cx) / (2 * Math.PI) * N; return Math.hypot(x - cx, y - cy) < radii(0)[((Math.round(t) % N) + N) % N] - m; };
  S.forEach((s) => { s.rim = Math.hypot(s.x - cx, s.y - cy) > rayR(Math.atan2(s.y - cy, s.x - cx), 0) - rc * 1.5; });
  return { cx, cy, pitch, rc, sites: S, hw: ((u1 - u0) / 2) * pitch + rc, hh: ((v1 - v0) / 2) * pitch + rc, pts, out, inside };
}

/** How each place of `list` is pressed by its neighbours: the kit's packing, only laid out. special: places kept for others. */
function pressed(plan, list, special = []) {
  const nest = F.tumourNest(null, { pts: plan.pts(0), cells: list.map((s) => ({ x: s.x, y: s.y, r: s.r ?? plan.rc })), special, cell: plan.rc, draw: false, ground: false, grow: 1.26, gap: Math.max(1.4, plan.pitch * 0.045), dividing: 0 });
  return list.map((s, i) => ({ s, x: s.x, y: s.y, r: nest.cells[i].r, flat: nest.cells[i].flat }));
}

/** the free side of a pressed cell: the middle and width (deg) of the widest arc no neighbour takes */
function freeArc(flat) {
  if (!flat || !flat.length) return { mid: -90, width: 360 };
  const a = flat.map((f) => ((f.ang % 360) + 360) % 360).sort((p, q) => p - q);
  let best = { mid: 0, width: 0 };
  a.forEach((v, i) => { const next = i + 1 < a.length ? a[i + 1] : a[0] + 360; if (next - v > best.width) best = { mid: (v + next) / 2, width: next - v }; });
  return best;
}

/**
 * One cell of the packed tumor, with its MHC class I pins in a layer above the cells: two on a free side, one at a
 * corner between neighbours. pins: false for a cell that has lost its class I.
 */
function nestCell(p, pinLayer, q, { k = q.s.k, emph = 'subject', pins = true } = {}) {
  const cell = F.cancerCell(p, { x: q.x, y: q.y, r: q.r, seed: q.s.seed, clone: k, flat: q.flat, nucleus: { k: q.s.nk }, emph });
  let pinG = null;
  if (pins) {
    pinG = g(pinLayer, { class: 'fk-pins' });
    const arc = freeArc(q.flat), at = arc.width > 100 ? [arc.mid - arc.width * 0.17, arc.mid + arc.width * 0.17] : [arc.mid];
    const len = Math.max(3.2, q.r * 0.15), r = Math.max(1.9, q.r * 0.092);
    for (const deg of at) { const [px, py, a] = cell.edge(deg, -0.4); mhcPin(pinG, { x: px, y: py, ang: arc.width > 100 ? a : deg, len, r, role: 'pep', emph }); }
  }
  return { cell, pinG };
}

/** the places cells have left, on the tumor's ground: each cell's outline as it was packed, tone on tone */
function emptyPlaces(p, list, color, w) {
  let d = '';
  for (const q of list) {
    const stop = (a) => (q.flat || []).reduce((r, f) => { const c = Math.cos(a - f.ang * D2R); return c > 0.05 ? Math.min(r, f.d / c) : r; }, q.r * 0.99);
    d += F.I.toD(F.I.spline(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 2 * Math.PI + 0.2, r = stop(a); return [q.x + Math.cos(a) * r, q.y + Math.sin(a) * r]; }), true, 0.42), 1);
  }
  return el('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linejoin': 'round', class: 'fk-ground', 'data-fk-ground': '' }, p);
}

/** the least circle round circles [x, y, r], as [x, y, r]: a centre that walks toward whatever reaches farthest */
function around(list) {
  let x = list.reduce((n, q) => n + q[0], 0) / list.length, y = list.reduce((n, q) => n + q[1], 0) / list.length;
  const far = () => list.reduce((a, q) => { const d = Math.hypot(q[0] - x, q[1] - y) + q[2]; return d > a.d ? { q, d } : a; }, { d: -1 });
  for (let i = 1; i <= 120; i++) { const { q } = far(); x += (q[0] - x) / (i + 1); y += (q[1] - y) / (i + 1); }
  return [x, y, far().d];
}

// Attach synthetic .click() on SVG interactive groups so eval("fig.querySelector(...).click()") works like HTML buttons
function makeClickable(node) {
  node.click = function click() {
    this.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  };
  return node;
}

// ------------------------------------------------------------------ game math helpers
const rankedFor = (patient) => [...MUTS].sort((a, b) => b.fit[patient] - a.fit[patient] || a.id - b.id);
const autoPicksFor = (patient) => rankedFor(patient).slice(0, MAX).map((m) => m.id);
const joinList = (arr) => (arr.length > 1 ? `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}` : String(arr[0] ?? ''));

function computeOutcome(patient, picks) {
  const ids = picks.length ? picks.slice() : autoPicksFor(patient);
  const hits = ids.filter((id) => BY_ID[id].resp[patient]);
  const locs = new Set(hits.map((id) => BY_ID[id].loc));
  const trunkHits = hits.filter((id) => BY_ID[id].loc === 'T');
  const cov = {
    trunk: locs.has('T'),
    B: locs.has('T') || locs.has('B'),
    C: locs.has('T') || locs.has('C'),
  };
  return {
    ids, hits, trunkHits,
    k: hits.length, n: ids.length,
    auto: !picks.length,
    cov,
    all: cov.B && cov.C,
    none: !cov.B && !cov.C,
  };
}

function outcomeSummaryLines(o, compact) {
  if (o.none) {
    return {
      head: compact ? 'No pick triggered T cells' : 'None of your picks triggered T cells',
      sub: compact
        ? ['All 60 cancer cells keep growing.']
        : ['All 60 cancer cells stay intact and divide at the rim.'],
    };
  }
  if (o.all) {
    const hitLabel = o.trunkHits.length
      ? (o.hits.length > 1 ? `Trunk target ${o.trunkHits[0]} (plus ${joinList(o.hits.filter((id) => id !== o.trunkHits[0]))})` : `Trunk target ${o.trunkHits[0]}`)
      : `Branch targets ${joinList(o.hits)}`;
    return {
      head: compact ? 'Both branches targeted (57/60 cleared)' : 'Every cancer cell carried a recognized target',
      sub: compact
        ? [`${hitLabel} cleared 57 of 60;`, '3 cells without class I hid.']
        : [`${hitLabel} cleared 57 of 60 cells;`, '3 cells without class I hid. Coverage isn’t a cure.'],
    };
  }
  const miss = o.cov.B ? 'C' : 'B';
  const hitBr = o.cov.B ? 'B' : 'C';
  const totalN = o.cov.B ? N_B : N_C;
  const clearedN = totalN - N_BARE[hitBr];
  const hid = `${bareText(N_BARE[hitBr], 'bare cell')} hid`;
  return {
    head: compact ? `Branch ${miss} had no target and regrew` : `Branch ${miss} had no recognized target, and grew back`,
    sub: compact
      ? [`Branch ${hitBr} cleared (${clearedN}/${totalN}); ${hid}.`]
      : [`Branch ${hitBr} cleared (${clearedN} of ${totalN}; ${hid});`, `Branch ${miss} keeps class I, lacks the target and divides.`],
  };
}

// ------------------------------------------------------------------ phone step 4: vertical layout
// The plate's height is held across steps (step 1's table needs it). The pick ledger holds one
// position in every outcome, so it never jumps when the outcome changes: placed for the tallest
// outcome (two rows of chips, a two-line result) so that its last line ends at lastBase.
const S4C = { lastBase: 743, subStep: 16.5, rowPitch: 42, rowH: 36, headGap: 26 };

/** Rows of pick chips on the phone: one chip a row for two picks or fewer, else two a row. */
const compactChipRows = (n) => (n <= 2 ? n : Math.ceil(n / 2));

/** Phone step 4: the ledger's top (its heading sits 12 below), the same in every outcome. */
const COMPACT_LEDGER_Y = S4C.lastBase - 20 - S4C.subStep - S4C.headGap - (2 * S4C.rowPitch - (S4C.rowPitch - S4C.rowH)) - 20;

// ------------------------------------------------------------------ layout geometry per tier
// tumor13 and tumor4 are the same 60 places (tumorPlan): on desktop they coincide, so that the tumor of step 4
// is the one of steps 1–3, months later; on narrow stages step 4 draws it larger.
function geomFor(name) {
  if (name === 'compact') {
    return {
      name, compact: true, w: 328, h: 764, pad: 12,
      tag: [316, 24],   // on the tree heading's baseline
      tree: { x0: 12, y0: 12, w: 304, compact: true },
      tumor13: { cx: 164, cy: 273, pitch: 25, ratio: 1.4, titleX: 12, titleY: 160 },
      tumor4: { cx: 164, cy: 370, pitch: 30, ratio: 1.4, tR: 14, titleX: 12, titleY: 164 },
      benchX: 12, benchW: 304,
      hlaY: 164,
      tableY1: 391, tableY2: 304, rowH12: 38, keyH: 14,
      s1SumY: 750,
      mrnaY: 668,
      flowY3: 158, tableY3: 302, rowH3: 36, tallyY3: 628,
    };
  }
  if (name === 'tablet') {
    return {
      name, compact: false, tablet: true, w: 600, h: 840, pad: 20,
      tag: [580, 26],
      tree: { x0: 20, y0: 14, w: 560, compact: false, tight: true },
      tumor13: { cx: 300, cy: 321, pitch: 33.6, ratio: 1.9, titleX: 20, titleY: 188 },
      tumor4: { cx: 300, cy: 384, pitch: 43, ratio: 1.9, tR: 19, titleX: 20, titleY: 188 },
      benchX: 20, benchW: 560,
      hlaY: 176,
      tableY1: 450, tableY2: 356, rowH12: 38, keyH: 16,
      s1SumY: 814,
      mrnaY: 724,
      flowY3: 174, tableY3: 357, rowH3: 38, tallyY3: 708,
      ledgerY4: 590,
    };
  }
  return {
    name, compact: false, tablet: false, w: 1152, h: 680, pad: 32,
    tag: [1120, 34],
    tree: { x0: 32, y0: 22, w: 504, compact: false, tight: false },
    tumor13: { cx: 284, cy: 453, pitch: 46, ratio: 1.4, titleX: 32, titleY: 238 },
    tumor4: { cx: 284, cy: 453, pitch: 46, ratio: 1.4, tR: 21, titleX: 32, titleY: 238 },
    benchX: 576, benchW: 544,
    hlaY: 28,
    tableY1: 150, tableY2: 204, rowH12: 40, keyH: 16,
    s1SumY: 526,
    mrnaY: 583,
    flowY3: 22, tableY3: 208, rowH3: 37, tallyY3: 544,
    ledgerX4: 676, ledgerW4: 444, ledgerY4: 84,
  };
}

// ================================================================== MOUNT
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap, h } = ctx;

  // ---------------------------------------------------------------- game state
  let stepIx = 0;         // 0..3
  let patient = 0;        // 0 = Patient 1, 1 = Patient 2
  let picks = [];         // ordered mutation ids (max 4)
  let hot = null;         // inspected mutation id in Step 1 (or hovered)
  let notice = '';        // Step 2 inline notice (full warning / patient switched)
  let noticeKind = '';    // 'full' | 'switched' | ''
  let lastNoticeKey = '';

  // Single tracked player handle for non-stepper interactive transitions (patient FLIP glides)
  let activeTweens = [];
  const trackHandle = ctx.track({
    pause() { activeTweens.forEach((t) => t.pause()); },
    resume() { activeTweens.forEach((t) => t.resume()); },
    stop() {
      activeTweens.forEach((t) => t.kill());
      activeTweens = [];
    },
  });
  function clearInteractiveTweens() {
    activeTweens.forEach((t) => t.kill());
    activeTweens = [];
  }

  // Drawn scene references (refilled on every layout change)
  let V = null;
  let stepper = null;

  // ---------------------------------------------------------------- naming cards (hover, tap, keyboard)
  const names = F.namer(ctx, {
    onChange(rec) {
      V?.root?.classList.toggle('pv-card-open', !!rec);
    },
  });

  // ---------------------------------------------------------------- HTML controls (in ctx.controls)
  const ctrlBar = h('div', { class: 'pv-bar' });
  ctx.controls.append(ctrlBar);

  const ptSeg = ctx.ui.segmented({
    label: 'Whose tumor?',
    value: '0',
    parent: ctrlBar,
    options: [
      { value: '0', label: 'Patient 1' },
      { value: '1', label: 'Patient 2' },
    ],
    onChange(v) {
      const nextP = Number(v);
      if (stepIx !== 1) {
        ptSeg.set(String(patient), { silent: true });
        return;
      }
      choosePatient(nextP);
    },
  });

  const btnGroup = ctx.ui.group({ parent: ctrlBar });
  const makeBtn = ctx.ui.button({
    label: 'Make & test',
    variant: 'primary',
    parent: btnGroup,
    onClick() {
      if (stepIx === 1 && picks.length > 0) stepper?.go(2);
    },
  });
  const againBtn = ctx.ui.button({
    label: 'Choose again',
    icon: 'replay',
    parent: btnGroup,
    onClick() {
      stepper?.go(1);
    },
  });
  const resetBtn = ctx.ui.button({
    label: 'Reset',
    icon: 'reset',
    variant: 'ghost',
    parent: btnGroup,
    onClick() {
      picks = [];
      patient = 0;
      hot = null;
      notice = '';
      noticeKind = '';
      ptSeg.set('0', { silent: true });
      applyInteractiveState({ animateRank: false });
      stepper?.go(0);
    },
  });

  const liveNote = h('div', { class: 'pv-note', 'aria-live': 'polite' });
  ctx.controls.append(liveNote);

  // ---------------------------------------------------------------- stage
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 11.3: Design a personal cancer vaccine' },
    draw(root, L) {
      drawScene(root, L);
    },
    onLayout() {
      stepper?.rebuild();
      applyInteractiveState({ animateRank: false });
      names.sync();
    },
  });

  // ---------------------------------------------------------------- build scene once per layout
  function drawScene(root, L) {
    V?.ctxTumor?.cancel();
    V?.ahead?.cancel();
    const G = geomFor(L.name);
    V = {
      root, L, G,
      tree: null,
      tumorSub: null, tumorCtx: null, ctxTumor: null, tumorCellsSub: [], tumorBadges: [],
      gTumor13: null, gStep4Tumor: null,
      s4FootWrap: null, s4UncovWrap: null, s4BareWrap: null, s4KillWrap: null, s4Labs: null,
      s4BareAnchor: null, s4KillAnchor: null, s4UncovAnchor: null,
      s4BareRec: null, s4UncovRec: null,
      gBench12: null, gHlaWrap: null, gGrooves: [null, null], gFitWrap: null, gFit: [null, null],
      tabBtns: [], tabUnderline: null, changedKey: null, thoughtText: null, hlaCompactCap: null, hlaCompactFit: null,
      gTable12Step: null, anchorKey: null, rows: {}, infoG: null,
      gStep1Sum: null, s1SumBars: null, s1SumMsg: null,
      gStep2Mrna: null, mrnaCount: null, mrnaSlotWrap: null, mrnaNotice: null, mrnaKey: '',
      gBench3: null, flow3Wrap: null, flow3LnpWrap: null, flow3DcWrap: null, flow3ReadWrap: null, dcAnchor: null,
      table3Wrap: null, tally3Wrap: null,
      gStep4Ledger: null, s4LnpWrap: null, s4LedgerBody: null,
      s4PlanKey: '', s3PlanKey: '',
    };

    // The stage tag, in every step
    F.caps(root, G.tag[0], G.tag[1], 'Illustrative', { anchor: 'end', fill: INK.type2 });

    // 1. Anchored Tumor Family Tree (Steps 1–4)
    V.tree = buildTree(root, G);

    // 2. Anchored Intact 60-cell Tumor (Steps 1–3 on desktop; Step 1 on tablet & compact)
    V.gTumor13 = buildTumor13(root, G);

    // 3. Step 4 Hero Tumor (larger on desktop, dynamic content updated on patient/picks change)
    V.gStep4Tumor = g(root, { class: 'pv-s4-tumor-outer' });
    V.s4FootWrap = g(V.gStep4Tumor, { class: 'pv-s4-foot' });
    V.s4UncovWrap = g(V.gStep4Tumor, { class: 'pv-s4-uncov' });
    V.s4BareWrap = g(V.gStep4Tumor, { class: 'pv-s4-bare' });
    V.s4KillWrap = g(V.gStep4Tumor, { class: 'pv-s4-kill' });
    V.s4Labs = g(V.gStep4Tumor, { class: 'pv-s4-labs', style: 'pointer-events:none' });

    V.s4BareRec = names.add(V.s4BareWrap, {
      kind: 'bare-survivor',
      name: 'Bare survivor (no MHC class I)',
      gloss: 'Stopped displaying MHC class I (for example by losing B2M), hiding from killer T cells even though it carries the targeted mutation.',
      fill: F.cloneTone(1).text,
      at: () => V.s4BareAnchor,
      // The card keeps off every cell of the step-4 tumor, so it never half-covers one. On the phone,
      // where no place beside the survivor is free, it keeps off the whole span of cells and leaves
      // clear air above the pick ledger, so it settles on bare ground clear of every cell.
      keepOut: () => {
        const cells = V.s4Cells || [];
        if (!V.G.compact || !cells.length) return cells.map(([x, y, r]) => [x - r, y - r, 2 * r, 2 * r]);
        const x0 = Math.min(...cells.map(([x, , r]) => x - r));
        const x1 = Math.max(...cells.map(([x, , r]) => x + r));
        const y0 = Math.min(...cells.map(([, y, r]) => y - r));
        const y1 = Math.max(...cells.map(([, y, r]) => y + r));
        return [[x0, y0, x1 - x0, y1 - y0], [0, COMPACT_LEDGER_Y - 8, V.G.w, V.G.h - COMPACT_LEDGER_Y + 8]];
      },
    });
    names.add(V.s4KillWrap, {
      kind: 'killer-t',
      name: 'Activated killer T cell',
      gloss: 'Recognizes a target neoantigen on MHC class I, presses close, and triggers apoptosis in the cancer cell.',
      fill: ROLE.ink.text,
      at: () => V.s4KillAnchor,
    });
    V.s4UncovRec = names.add(V.s4UncovWrap, {
      kind: 'uncovered-cell',
      name: () => {
        const o = computeOutcome(patient, picks);
        return o.none ? 'Intact cancer cell (with MHC class I)' : 'Uncovered cancer cell (with MHC class I)';
      },
      gloss: () => {
        const o = computeOutcome(patient, picks);
        return o.none
          ? 'Still displays MHC class I, but none of your vaccine picks triggered killer T cells, so the tumor keeps growing.'
          : 'Still displays MHC class I, but carries none of the targets that triggered T cells, so vaccine-primed killers cannot recognize it.';
      },
      fill: F.cloneTone(2).text,
      at: () => V.s4UncovAnchor,
    });

    // 4. Steps 1–2 Design Bench (HLA grooves, fit/misfit pair, 8 interactive rows, Step 1 summary, Step 2 mRNA)
    V.gBench12 = buildBench12(root, G);

    // 5. Step 3 Make & Test Bench (flow + 8 tested rows + 1-in-3 vs 1-in-9 tally directly below)
    V.gBench3 = buildBench3(root, G);

    // 6. Step 4 Quiet 4-pick Ledger & Dynamic Outcome
    V.gStep4Ledger = buildStep4Ledger(root, G);

    // Steps 3 and 4 follow in idle time, or when they are reached (applyInteractiveState)
    applyInteractiveState({ animateRank: false });
  }

  // ---------------------------------------------------------------- 1. TUMOR FAMILY TREE
  // One limb for the trunk and one for each branch, tapering toward the cells they lead to; each mutation a
  // numbered disc on the limb where it arose.
  function buildTree(root, G) {
    const { x0, y0, w, compact, tight } = G.tree;
    const grp = g(root, { class: 'pv-tree' });
    const titleEl = F.caps(grp, x0, y0 + 12, 'Tumor family tree', { fill: INK.type });

    const yc = y0 + (compact ? 78 : tight ? 84 : 96);
    const rootR = compact ? 12 : tight ? 15 : 18;
    // Phone: the root sits far enough in that its two-line label starts at the margin, and the
    // founder far enough right that the trunk heading clears the rising branch.
    const xr = x0 + Math.max(23, rootR + 5);
    const xF = x0 + w * (compact ? 0.445 : 0.49);
    const rF = compact ? 11.5 : tight ? 14.5 : 17;
    const xN = x0 + w - (compact ? 60 : tight ? 80 : 84);
    const rN = compact ? 13.5 : tight ? 17 : 20.5;
    const off = compact ? 37 : tight ? 42 : 48;
    const yB = yc - off;
    const yC = yc + off;
    const mr = compact ? 8 : 10;
    const W = compact ? [10, 8.4, 6.6, 4.4] : tight ? [12.5, 10.5, 8, 5] : [14.5, 12, 9.4, 5.8];   // trunk, then branch: at its start and its end

    const xStart = xF + rF * 0.5;
    const curveSpan = compact ? 15 : 30;
    const xRun0 = xStart + curveSpan;
    const limbOf = { T: [[xr, yc], [(xr + xF) / 2, yc - 0.8], [xF, yc]] };
    for (const [k, ey] of [['B', yB], ['C', yC]]) {
      limbOf[k] = [[xStart - 4, yc], [xStart + curveSpan * 0.3, yc + (ey - yc) * 0.13], [xStart + curveSpan * 0.52, yc + (ey - yc) * 0.52], [xStart + curveSpan * 0.86, ey - (ey - yc) * 0.08], [xRun0 + curveSpan * 0.6, ey], [(xRun0 + xN) / 2, ey + (k === 'B' ? -0.8 : 0.8)], [xN, ey]];
    }
    const limbD = (k, grow = 0) => F.I.stroke(F.I.spline(limbOf[k], false, 0.5), (k === 'T' ? W[0] : W[2]) + grow, (k === 'T' ? W[1] : W[3]) + grow, null, 1);
    const limbTone = (k, emph) => { const t = F.cloneTone(CLONE_OF[k], emph); return { lit: mix(t.lit, t.sh, 0.25), sh: mix(t.sh, t.line, 0.12), line: t.line, ink: t.ink }; };

    // Step 4: the stretch of the tree that a recognized mutation reaches, as a band of the T cells' blue behind it
    const reach = g(grp, { class: 'pv-reach' });
    const limbs = {};
    for (const k of ['B', 'C', 'T']) limbs[k] = solid(grp, limbD(k), limbTone(k, 'subject'), { size: k === 'T' ? W[0] : W[2], line: true, lw: compact ? 1.1 : 1.35 });

    // Root: original healthy cell
    const rootWrap = g(grp);
    const pair = (wrap, draw) => { const ctx1 = draw(wrap, 'context'), sub = draw(wrap, 'subject'); return { sub: sub.grp, ctx: ctx1.grp }; };
    const rootCells = pair(rootWrap, (p, emph) => F.healthyCell(p, { x: xr, y: yc, r: rootR, seed: 4, emph }));
    names.add(rootWrap, {
      kind: 'original-cell',
      name: 'Original healthy cell',
      gloss: 'The normal cell this tumor began from, before acquiring cancer mutations.',
      fill: F.tone('healthy', 'subject').text,
    });
    F.lines(grp, xr, yc + rootR + (compact ? 15 : 16), ['Original', 'cell'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 14 });

    // Founder: first cancer cell
    const founderWrap = g(grp);
    const founderCells = pair(founderWrap, (p, emph) => F.cancerCell(p, { x: xF, y: yc, r: rF, seed: 3, emph }));
    names.add(founderWrap, {
      kind: 'founder-cell',
      name: 'First cancer cell',
      gloss: 'Every cancer cell in the tumor descends from here and shares trunk mutations 1–3.',
      fill: F.cloneTone(0).text,
    });
    if (!compact) {
      F.text(grp, xF - 4, yc - rF - 11, 'First cancer cell', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    }

    const trunkLab = compact
      ? F.caps(grp, x0, yc - 24, 'Trunk · every cell', { fill: F.cloneTone(0).text })
      : F.caps(grp, (xr + xF) / 2 + 12, yc + 32, 'Trunk · every cell', { anchor: 'middle', fill: F.cloneTone(0).text });

    // Branch end nodes: a cell of each branch
    const nodes = {};
    for (const bn of [{ key: 'B', k: 1, y: yB, pct: '55%', seed: 11 }, { key: 'C', k: 2, y: yC, pct: '45%', seed: 17 }]) {
      const wrap = g(grp);
      // Step 4 "covered" ring: a true circle with an air gap round the cell. The branch letter
      // (lx below) and the last mutation disc (bPadR) stand far enough off to clear it.
      const rRing = rN * 1.08 + (compact ? 3.6 : 4.6);
      const ring = g(wrap, { opacity: 0 });
      el('circle', { cx: fx(xN), cy: fx(bn.y), r: fx(rRing), fill: INK.plate, stroke: ROLE.ink.lit, 'stroke-width': compact ? 2 : 2.6 }, ring);
      const { sub, ctx: ctx1 } = pair(wrap, (p, emph) => F.cancerCell(p, { x: xN, y: bn.y, r: rN, seed: bn.seed, clone: bn.k, emph }));
      F.setAutoAlpha(ctx1, 0);
      names.add(wrap, {
        kind: `tree-branch-${bn.key.toLowerCase()}`,
        name: `Branch ${bn.key} (${bn.pct} of cells)`,
        gloss: bn.key === 'B'
          ? '33 of 60 cancer cells: carries trunk mutations 1–3 plus Branch B mutations 4–6.'
          : '27 of 60 cancer cells: carries trunk mutations 1–3 plus Branch C mutations 7–8.',
        fill: F.cloneTone(bn.k).text,
      });
      const lx = xN + rRing + (compact ? 5 : 8);
      const labelEl = F.text(grp, lx, bn.y + 4.5, [[bn.key, 'fk-name', F.cloneTone(bn.k).text], [` ${bn.pct}`, 'fk-gloss', INK.type2]], 'fk-name');
      nodes[bn.key] = { wrap, ring, sub, ctx: ctx1, labelEl };
    }

    // Candidate mutation discs 1..8
    // Phone: the first branch disc sits at the end of the branch's bend, to space the discs out.
    const tSpan0 = xr + rootR + (compact ? 5 : 8);
    const tSpan1 = xF - rF - (compact ? 5 : 10);
    const tSlots = (compact ? [0.14, 0.5, 0.86] : [0.18, 0.5, 0.82]).map((t) => tSpan0 + (tSpan1 - tSpan0) * t);
    const bA = xRun0 + (compact ? 3 : 14);
    const bB = xN - rN - (compact ? 17.5 : 27);
    const pos = {
      1: [tSlots[0], yc], 2: [tSlots[1], yc], 3: [tSlots[2], yc],
      4: [bA, yB], 5: [(bA + bB) / 2, yB], 6: [bB, yB],
      7: [bA + (bB - bA) * 0.26, yC], 8: [bA + (bB - bA) * 0.74, yC],
    };
    const discs = {};
    for (const m of MUTS) {
      const [mx, my] = pos[m.id];
      const dg = g(grp);
      const hiRing = el('circle', { cx: fx(mx), cy: fx(my), r: fx(mr + 4), fill: 'none', stroke: ROLE.hot.lit, 'stroke-width': 2, opacity: 0 }, dg);
      const b = numBadge(dg, mx, my, m.id, { r: mr });
      const vx = mx + mr * 0.82;
      const vy = my - mr * 0.82;
      const vr = compact ? 4.8 : 6;
      const okG = g(dg, { opacity: 0 });
      el('circle', { cx: fx(vx), cy: fx(vy), r: fx(vr), fill: ROLE.go.lit, stroke: INK.plate, 'stroke-width': 1.2 }, okG);
      verdictMark(okG, { x: vx, y: vy, kind: 'yes', s: compact ? 5.2 : 6.4, color: INK.white, w: 1.6 });
      const noG = g(dg, { opacity: 0 });
      el('circle', { cx: fx(vx), cy: fx(vy), r: fx(vr), fill: INK.paper, stroke: INK.lead, 'stroke-width': 1.1 }, noG);
      verdictMark(noG, { x: vx, y: vy, kind: 'no', s: compact ? 4.5 : 5.4, color: INK.type2, w: 1.4 });
      discs[m.id] = { grp: dg, hiRing, ...b, okG, noG };
    }

    /** the reach of the recognized mutations: from the first one on a limb to the cells that inherit it */
    let reachKey = '';
    function setReach(hits) {
      const key = hits.join(',');
      if (key === reachKey) return;
      reachKey = key;
      reach.replaceChildren();
      const first = (loc) => Math.min(...hits.filter((id) => BY_ID[id].loc === loc).map((id) => pos[id][0]));
      const trunk = first('T'), wide = compact ? 7.5 : 10;
      let d = '';
      if (Number.isFinite(trunk)) d += `${limbD('B', wide)}${limbD('C', wide)}${F.I.stroke(F.I.spline([[trunk, yc], [(trunk + xF) / 2, yc], [xF + 4, yc]], false, 0.5), W[0] + wide, W[1] + wide, null, 1)}`;
      else for (const [k, ey] of [['B', yB], ['C', yC]]) { const x1 = first(k); if (Number.isFinite(x1)) d += F.I.stroke(F.I.spline([[x1, ey], [(x1 + xN) / 2, ey], [xN, ey]], false, 0.5), W[2] + wide - 1, W[3] + wide, null, 1); }
      if (d) el('path', { d, fill: mix(ROLE.ink.lit, INK.plate, 0.32), stroke: mix(ROLE.ink.lit, INK.plate, 0.32), 'stroke-width': 1, 'stroke-linejoin': 'round' }, reach);
    }

    const paint = {};
    const setLimb = (k, emph) => { if (paint[k] !== emph) { paint[k] = emph; limbs[k].recolor(limbTone(k, emph)); } };
    return { grp, titleEl, trunkLab, setLimb, setReach, ends: [rootCells, founderCells], nodes, discs };
  }

  // ---------------------------------------------------------------- 2. INTACT 60-CELL TUMOR (STEPS 1–3)
  function buildTumor13(root, G) {
    const T = G.tumor13;
    const plan = V.plan13 = tumorPlan(T);
    const packed = pressed(plan, plan.sites);
    const grp = g(root, { class: 'pv-tumor-13' });

    const titleEl = F.caps(grp, T.titleX, T.titleY, 'The tumor', { fill: INK.type });
    const subStr = G.compact
      ? '60 cells · 33 B · 27 C'
      : 'All 60 cells carry trunk 1–3 · 33 striped (B) · 27 dotted (C)';
    const subEl = F.text(
      grp,
      G.compact ? G.w - G.pad : T.titleX + 86,
      T.titleY,
      subStr,
      'fk-gloss',
      { anchor: G.compact ? 'end' : 'start', fill: F.cloneTone(0).text },
    );

    F.tissueGround(grp, { kind: 'tumour', pts: plan.pts(plan.pitch * 0.12) });

    // The same cells twice, one over the other: pale behind, where a step or a chosen row takes a cell back to
    // context, and full in front. The pale ones wait for idle time, or for the moment they are first shown.
    const ctxG = g(grp, { class: 'pv-tumor-ctx' });
    const ctxCells = g(ctxG);
    const ctxPins = g(ctxG);
    let nCtx = 0;
    V.ctxTumor = F.later(() => {
      if (nCtx < packed.length) nestCell(ctxCells, ctxPins, packed[nCtx++], { emph: 0.3 });
      return nCtx >= packed.length;
    });
    const subG = g(grp, { class: 'pv-tumor-sub' });
    const subCells = g(subG);
    const subPins = g(subG, { style: 'pointer-events:none' });
    const drawn = packed.map((q) => ({ ...q.s, ...nestCell(subCells, subPins, q) }));
    V.tumorCellsSub = drawn;

    // The cells that carry a name card: one on each branch's free edge
    const rim = (br, dir) => drawn.filter((s) => s.br === br && s.rim).reduce((a, b) => (dir * a.x > dir * b.x ? a : b));
    for (const [s, br, more] of [[rim('B', -1), 'B', 'Branch B mutations 4–6'], [rim('C', 1), 'C', 'Branch C mutations 7–8']]) {
      names.add(s.cell.grp, {
        kind: `tumor-cell-${br.toLowerCase()}`,
        name: `Branch ${br} cancer cell`,
        gloss: `Displays peptides on MHC class I. Carries trunk mutations 1–3 plus ${more}.`,
        fill: F.cloneTone(CLONE_OF[br]).text,
      });
    }

    // Each branch's letter, just off the tumor's edge beside its own cells
    for (const [br, k, deg] of [['B', 1, G.compact ? 216 : 200], ['C', 2, G.tablet ? 26 : 38]]) {
      const [bx, by] = plan.out(deg, G.compact ? 16 : 25);
      V.tumorBadges.push({ br, ...numBadge(grp, bx, by, br, { r: G.compact ? 8.5 : 10.5, fill: F.cloneTone(k).line, stroke: INK.plate, textFill: INK.white, lw: 1.4 }) });
    }

    V.tumorSub = subG;
    V.tumorCtx = ctxG;
    V.tumorTitle = titleEl;
    V.tumorSubhead = subEl;
    return grp;
  }

  // ---------------------------------------------------------------- 3. STEP 4 HERO TUMOR (DYNAMIC BY OUTCOME)
  // The 60 places of step 1, months later. A branch the T cells do not recognize still fills its places, class I
  // pins and all, and divides into the ones left empty beside it; a cleared branch has left its cells' empty
  // places, its bare survivors (the same cells in every outcome), killer T cells among them and one at work.
  function refreshStep4Content() {
    if (!V) return;
    const G = V.G;
    const o = computeOutcome(patient, picks);
    const key = `${G.name}|${patient}|${o.ids.join(',')}`;
    if (key === V.s4PlanKey) return;
    V.s4PlanKey = key;

    for (const layer of [V.s4FootWrap, V.s4UncovWrap, V.s4BareWrap, V.s4KillWrap, V.s4Labs]) layer.replaceChildren();
    V.s4BareAnchor = null;
    V.s4KillAnchor = null;
    V.s4UncovAnchor = null;
    V.s4Cells = [];
    refreshStep4Ledger(o);

    const T = G.tumor4;
    const plan = V.plan4 ??= tumorPlan(T);
    const { sites, rc, pitch, cx, cy, hw, hh } = plan;
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const regrow = o.all || o.none ? null : o.cov.B ? 'C' : 'B';   // the branch nothing recognizes

    F.caps(V.s4FootWrap, T.titleX, T.titleY, 'The tumor', { fill: INK.type });
    F.tissueGround(V.s4FootWrap, { kind: 'tumour', pts: plan.pts(pitch * 0.12) });

    // Match the uncovered cell's name card to the current outcome
    if (V.s4UncovRec) V.s4UncovRec.fill = F.cloneTone(o.none ? 0 : CLONE_OF[regrow] ?? 0).text;

    // ---- the cells without class I: two of B, one of C, on the rim away from the other branch. No pin on them, ever
    const pickNear = (pool, u, v) => pool.reduce((a, b) => (Math.hypot(a.x - cx - u * hw, a.y - cy - v * hh) <= Math.hypot(b.x - cx - u * hw, b.y - cy - v * hh) ? a : b));
    const survivors = [['B', -0.62, -0.66], ['B', -0.88, 0.28], ['C', 0.9, -0.43]]
      .filter(([br]) => !o.none && br !== regrow)
      .map(([br, u, v]) => pickNear(sites.filter((s) => s.br === br && s.rim), u, v));

    // ---- the cells that are alive and unrecognized, and those of them that divide
    const front = [];      // places the regrowing branch has taken back from the cleared one
    let dividers = [];     // { x, y, ang, r, k }
    if (o.none) {
      // four of the sixty are dividing, on the rim, each drawn out along it
      const taken = [];
      for (const deg of G.compact ? [-62, 68, 128, -128] : [-52, 30, 140, -138]) {
        const [tx, ty] = plan.out(deg, -rc);
        const s = sites.filter((q) => q.rim && !taken.includes(q)).reduce((a, b) => (Math.hypot(a.x - tx, a.y - ty) < Math.hypot(b.x - tx, b.y - ty) ? a : b));
        taken.push(s);
        const a = Math.atan2(s.y - cy, s.x - cx);
        dividers.push({ s, x: s.x + Math.cos(a) * pitch * 0.12, y: s.y + Math.sin(a) * pitch * 0.12, ang: a / D2R + 90, k: s.k });
      }
    } else if (regrow) {
      const own = sites.filter((s) => s.br === regrow);
      const near = sites.filter((s) => s.br !== regrow && !survivors.includes(s))
        .map((s) => ({ s, d: Math.min(...own.map((u) => dist(u, s))) }))
        .sort((a, b) => a.d - b.d).slice(0, regrow === 'B' ? 4 : 5).map((q) => q.s)
        .sort((a, b) => a.y - b.y);
      const div = [near[0], near[near.length >> 1], near[near.length - 1]];
      near.filter((s) => !div.includes(s)).forEach((s) => front.push({ ...s, k: CLONE_OF[regrow], seed: 300 + s.idx }));
      dividers = div.map((s, i) => {
        // away from its own branch by a little, and drawn out along the front
        const sum = own.reduce((u, q) => { const d = dist(q, s), f = d < pitch * 1.7 ? 1 / d : 0; return [u[0] + (s.x - q.x) * f, u[1] + (s.y - q.y) * f]; }, [0, 0]), a = Math.atan2(sum[1], sum[0]);
        return { s, x: s.x + Math.cos(a) * pitch * 0.1, y: s.y + Math.sin(a) * pitch * 0.1, ang: a / D2R + 90 + [-14, 10, 16][i], k: CLONE_OF[regrow] };
      });
    }
    const rDiv = rc * 0.84;
    const living = o.all ? [] : [...sites.filter((s) => (o.none || s.br === regrow) && !dividers.some((d) => d.s === s)), ...front];
    const nest = living.length ? pressed(plan, living, dividers.map((d) => ({ x: d.x, y: d.y, r: rc * 0.98 }))) : [];
    const cellLayer = g(V.s4UncovWrap);
    const pinLayer = g(V.s4UncovWrap, { style: 'pointer-events:none' });
    const divLayer = g(V.s4UncovWrap);
    const occupied = [...living, ...dividers];
    const cleared = sites.filter((s) => !o.none && s.br !== regrow && occupied.every((q) => dist(q, s) > pitch * 0.4));

    // ---- the empty places of the cleared cells
    if (cleared.length) emptyPlaces(V.s4FootWrap, pressed(plan, cleared), mix(F.GROUND.tumour, F.cloneTone(0, 'context').sh, 0.55), G.compact ? 0.9 : 1.1);

    // ---- killer T cells and dying cells, each on open ground: clear of every living cell and its pins, of the bare
    // survivors, which nothing recognizes, and of one another
    const open = [];
    if (cleared.length) {
      const step = pitch / 3, xs = cleared.map((s) => s.x), ys = cleared.map((s) => s.y);
      for (let y = Math.min(...ys); y <= Math.max(...ys); y += step) for (let x = Math.min(...xs); x <= Math.max(...xs); x += step) if (cleared.some((s) => Math.hypot(s.x - x, s.y - y) < pitch * 0.85)) open.push({ x, y });
    }
    const taken = [...occupied.map((s) => ({ x: s.x, y: s.y, r: rc * 1.34 })), ...survivors.map((s) => ({ x: s.x, y: s.y, r: rc * 1.16 }))];
    const room = (x, y, r) => Math.min(999, ...taken.map((q) => Math.hypot(q.x - x, q.y - y) - q.r - r));
    /** the open spot nearest (u, v), in half boxes from the tumor's centre, with room for a thing of radius r (or for its
     *  `parts`); null when the nearest is not near */
    const seat = (u, v, r, parts = [[0, 0, r]], gap = G.compact ? 3 : 4.5) => {
      const ok = open.filter((c) => parts.every(([dx, dy, q]) => plan.inside(c.x + dx, c.y + dy, q * 0.8) && room(c.x + dx, c.y + dy, q) >= gap));
      const c = ok.length ? pickNear(ok, u, v) : null;
      return c && Math.hypot(c.x - cx - u * hw, c.y - cy - v * hh) < pitch * 1.9 ? c : null;
    };
    const tR = T.tR, side = regrow === 'B' ? -1 : 1;
    const tReach = tR * (G.compact ? 1.24 : 1.54);   // a crawling T cell, with its receptors where they are drawn
    const sep = tR * 0.84 + rc * 0.86 + (G.compact ? 5 : 7);
    // (say: the side of the docked pair its label stands on, 1 below, -1 above)
    const plot = o.all
      ? { dock: [-0.05, -0.02], say: 1, t: [[0.42, -0.52, 152], [0.44, 0.56, -140], [-0.5, -0.06, 20], [-0.12, -0.74, 40], [-0.52, 0.66, -30]], d: [[0.14, -0.58], [0.7, 0.06], [0.1, 0.72], [-0.34, 0.4], [-0.34, -0.44]] }
      : regrow === 'C'
        ? { dock: [-0.42, -0.02], say: -1, t: [[-0.24, -0.66, -150], [-0.6, 0.62, 196], [-0.86, -0.2, 20]], d: [[-0.5, 0.3], [-0.1, -0.66], [-0.8, -0.5]] }
        : { dock: [0.62, 0.06], say: 1, t: [[0.42, 0.66, -28], [0.64, -0.28, 160]], d: [[0.16, 0.8], [0.34, 0.4], [0.97, -0.08], [0.66, 0.5]] };
    const nearestSite = (c) => sites.reduce((a, b) => (dist(a, c) < dist(b, c) ? a : b));
    let kill = null, say = null;
    // The words for the docked pair's contact, on the open ground over or under it, a leader's length off
    const SAY = { w: 98, h: 30, lines: ['receptor meets', 'target on class I'], off: Math.max(tR, rc) + (G.compact ? 23 : 25) };
    const sayAt = (dir) => {
      const x0 = (kill.x + kill.tx) / 2, y = (kill.y + kill.ty) / 2 + dir * SAY.off;
      const clear = (x) => plan.inside(x - SAY.w / 2, y, -3) && plan.inside(x + SAY.w / 2, y, -3)
        && taken.slice(0, -2).every((q) => Math.hypot(Math.max(Math.abs(q.x - x) - SAY.w / 2, 0), Math.max(Math.abs(q.y - y) - SAY.h / 2, 0)) > q.r - rc * 0.2);
      const dx = [0, 5, -5, 10, -10, 16, -16, 22, -22, 28, -28, 34, -34].find((d) => clear(x0 + d));
      return dx == null ? null : { x: x0 + dx, y, dir };
    };
    const crawlers = [];
    const dying = [];
    if (cleared.length) {
      const at = seat(...plot.dock, 0, [[-side * sep * 0.5, 0, tR * 1.12], [side * sep * 0.5, 0, rc * 1.02]]);
      if (at) {
        kill = { x: at.x + side * sep * 0.5, y: at.y + 2, k: regrow === 'B' ? 2 : 1, tx: at.x - side * sep * 0.5, ty: at.y - 2 };
        taken.push({ x: kill.tx, y: kill.ty, r: tR * 1.15 }, { x: kill.x, y: kill.y, r: rc * 1.3 });
        say = sayAt(plot.say) || sayAt(-plot.say);
        if (say) taken.push(...[-0.3, 0, 0.3].map((k) => ({ x: say.x + k * SAY.w, y: say.y, r: SAY.h / 2 + 2 })));
      }
      for (const [u, v, pol] of plot.t) {
        const c = seat(u, v, tReach);
        if (c) { crawlers.push({ x: c.x, y: c.y, pol }); taken.push({ x: c.x, y: c.y, r: tReach }); }
      }
      // (a cleared Branch C is narrow: on desktop, where the plate beside it is free, one comes in from outside)
      if (regrow === 'B' && !G.compact && !G.tablet) crawlers.push({ x: cx + hw * 1.13, y: cy - hh * 0.06, pol: 196 });
      for (const [u, v] of plot.d) {
        const c = seat(u, v, rc * 0.95, undefined, 3);
        if (c) { dying.push({ x: c.x, y: c.y, k: regrow === 'B' ? 2 : regrow === 'C' ? 1 : nearestSite(c).k }); taken.push({ x: c.x, y: c.y, r: rc * 0.92 }); }
      }
    }

    // ---- draw: what is dying lies lowest, then the living branch, its dividing cells, the survivors, the T cells
    dying.forEach((d, i) => F.cancerCell(V.s4FootWrap, { x: d.x, y: d.y, r: rc * 0.98, seed: 500 + i, state: 'apoptotic', clone: d.k, emph: 'context' }));
    for (const q of nest) nestCell(cellLayer, pinLayer, q);
    dividers.forEach((d, i) => {
      F.dividingCell(divLayer, {
        x: d.x, y: d.y, r: rDiv, entity: 'cancer', clone: d.k, progress: 0.66, ang: d.ang, seed: 40 + i, emph: 'subject', spindle: false,
        pins: { pin: 'mhc', at: [-72], len: Math.max(3.2, rc * 0.19), r: Math.max(1.9, rc * 0.115) },
      });
    });
    for (const s of survivors) F.cancerCell(V.s4BareWrap, { x: s.x, y: s.y, r: rc * 1.04, seed: s.seed, clone: s.k, nucleus: { k: s.nk }, emph: 'subject' });
    if (kill) {
      const ang = Math.atan2(kill.ty - kill.y, kill.tx - kill.x) / D2R;
      // the pair in the contact is drawn larger than the free pins, for it is what the label names; what has come away
      // from the dying cell drifts on its far side, off the label's leader
      const dk = F.dock(V.s4KillWrap, {
        a: { draw: F.killerT, r: tR, state: 'activated', granules: true, seed: 5 },
        b: { draw: F.cancerCell, x: kill.x, y: kill.y, r: rc * 1.06, seed: 610, state: 'apoptotic', clone: kill.k, bodies: [[ang + 152, 1.34, 0.15, 1], [ang + 212, 1.3, 0.11, 0]], pins: [{ deg: ang + 118, pin: 'neo' }, { deg: ang - 112, pin: 'mhc' }] },
        ang, pairs: [{ a: { pin: 'tcr', cup: tR * 0.22 }, b: { pin: 'neo', r: tR * 0.17 } }],
      });
      kill.tx = dk.a.x; kill.ty = dk.a.y;
      kill.at = dk.pairs[0].at;
      V.s4KillAnchor = [kill.tx, kill.ty, tR + 4];
    }
    crawlers.forEach((t, i) => {
      const c = F.killerT(V.s4KillWrap, { x: t.x, y: t.y, r: tR, state: 'activated', polarity: t.pol, granules: 'rear', seed: 2 + i * 3, emph: 0.74 });
      if (!G.compact) for (const d of [-58, 4, 66]) { const [px, py, a] = c.edge(t.pol + d); F.tcrPin(c.grp, { x: px, y: py, ang: a, len: tR * 0.24, cup: tR * 0.13, emph: 0.74 }); }
    });

    if (survivors.length) {
      const s0 = survivors[0];
      V.s4BareAnchor = [s0.x, s0.y, rc + 4];
      if (V.s4BareRec) V.s4BareRec.fill = F.cloneTone(s0.k).text;
    }
    if (dividers.length) V.s4UncovAnchor = [dividers[0].x, dividers[0].y, rc * 1.3];

    // Every cell drawn, as [x, y, r]: what leaders must not cross, and what the bare survivor's name card keeps off.
    const allT = [...crawlers.map((t) => [t.x, t.y, tR * 1.1]), ...(kill ? [[kill.tx, kill.ty, tR]] : [])];
    const bareAt = survivors.map((s) => [s.x, s.y, rc * 0.98]);
    const divAt = dividers.map((d) => [d.x, d.y, rc * 0.8]);
    V.s4Cells = [
      ...living.map((s) => [s.x, s.y, rc * 1.1]), ...divAt, ...bareAt, ...allT,
      ...dying.map((s) => [s.x, s.y, rc * 0.85]), ...(kill ? [[kill.x, kill.y, rc]] : []),
    ];
    const cellsAt = [...V.s4Cells], blockers = [...cellsAt];

    // The receptor of the T cell at work, named where it meets its target
    if (kill && say) {
      const y0 = say.y - SAY.h / 2 + 11, [qx, qy] = kill.at, edge = say.y - say.dir * (SAY.h / 2 + 3);
      F.label(V.s4Labs, { x: say.x, y: y0, gloss: SAY.lines, anchor: 'middle', from: [Math.min(say.x + SAY.w * 0.4, Math.max(say.x - SAY.w * 0.4, qx)), edge], to: [qx, qy + say.dir * tR * 0.36], dot: false });
      blockers.push(...[-0.3, 0, 0.3].map((k) => [say.x + k * SAY.w, say.y, SAY.h / 2 + 2]));
      cellsAt.push(...[-0.3, 0, 0.3].map((k) => [say.x + k * SAY.w, say.y, SAY.h / 2]));
    }

    // One of the dying cells is named, where a word has room beside it clear of every other cell, and well off the living
    const word = { w: G.compact ? 31 : 33, h: 13 };
    const spotsBy = (d) => [[0, rc * 1.02 + 10], [0, -rc * 1.02 - 2], [rc * 1.05 + word.w / 2 + 3, 4], [-rc * 1.05 - word.w / 2 - 3, 4]].map(([dx, dy]) => [d.x + dx, d.y + dy]);
    const freeWord = ([x, y]) => plan.inside(x - word.w / 2, y, 4) && plan.inside(x + word.w / 2, y, 4)
      && cellsAt.every(([a, b, r], i) => Math.hypot(Math.max(Math.abs(x - a) - word.w / 2, 0), Math.max(Math.abs(y - word.h * 0.35 - b) - word.h / 2, 0)) > r + (i < living.length ? rc * 0.6 : 4));
    const named = dying.flatMap(spotsBy).find(freeWord);
    if (named) {
      F.text(V.s4Labs, named[0], named[1], 'dying', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      blockers.push([named[0], named[1] - 4, word.w / 2 + 3]);
    }

    // Each branch letter keeps its place beside the cells that are left of it
    const letter = (br, deg) => {
      const [bx, by] = plan.out(deg, G.compact ? 16 : 25);
      blockers.push([bx, by, G.compact ? 14 : 18]);
      numBadge(V.s4UncovWrap, bx, by, br, { r: G.compact ? 8.5 : 10.5, fill: F.cloneTone(CLONE_OF[br]).line, stroke: INK.plate, textFill: INK.white, lw: 1.4 });
    };
    if (regrow !== 'C' && !o.all) letter('B', G.compact ? 216 : 200);
    if (regrow !== 'B' && !o.all) letter('C', G.tablet ? 26 : 38);

    // ---- labels, outside the tumor, each leader on the nearest cell it can reach clear of the others
    const leftX = T.titleX;
    const rightX = G.compact || G.tablet ? G.w - G.pad : 536;
    const topY = T.titleY + (G.compact ? 28 : 27);
    const botY = G.compact ? cy + hh + 30 : G.tablet ? cy + hh + 22 : cy + hh - 2;
    const toward = (list) => F.nearestClear(list, { blockers });
    const lab = (opts) => F.label(V.s4Labs, opts);
    const bareGloss = `${bareText(survivors.length, G.compact ? 'bare cell' : 'bare survivor')} ${survivors.length === 1 ? 'hides' : 'hide'}`;

    // what this outcome does not draw answers nothing and takes no Tab stop
    for (const [wrap, drawn] of [[V.s4UncovWrap, living.length], [V.s4BareWrap, survivors.length], [V.s4KillWrap, allT.length]]) wrap.style.display = drawn ? '' : 'none';

    if (o.none) {
      lab({
        x: leftX, y: topY,
        name: 'No T cells responded', gloss: [G.compact ? '60 intact, with class I' : 'all 60 intact, with class I'],
        fill: F.cloneTone(0).text,
        to: toward(living.filter((s) => s.rim && s.y < cy - hh * 0.3 && s.x < cx).map((s) => [s.x, s.y, rc * 0.98])),
      });
      lab({
        x: rightX, y: G.compact ? botY : topY,
        name: 'Tumor keeps growing', gloss: ['divides at rim'], anchor: 'end', fill: F.cloneTone(2).text,
        to: toward([divAt[G.compact ? 1 : 0]]),
      });
      return;
    }
    if (o.all) {
      lab({ x: leftX, y: topY, name: 'No MHC class I', gloss: [bareGloss], fill: F.cloneTone(survivors[0]?.k ?? 1).text, to: toward(bareAt) });
      lab({ x: rightX, y: topY, name: 'Killer T cells', gloss: ['clear both branches'], anchor: 'end', fill: ROLE.ink.text, to: toward(allT) });
      // The footprint: 57 of the 60 places are empty
      const empty = cleared.filter((s) => s.y > cy + hh * 0.3 && cellsAt.every(([x, y, r]) => Math.hypot(x - s.x, y - s.y) > r + rc * 0.75));
      lab({ x: G.compact ? leftX : rightX, y: botY, anchor: G.compact ? 'start' : 'end', name: '57 of 60 cleared', gloss: [o.trunkHits.length ? 'trunk mutation in all 60' : 'both branches targeted'], fill: INK.type2, to: empty.length ? toward(empty.map((s) => [s.x, s.y, rc * 0.5])) : [cx, cy + hh * 0.7] });
      return;
    }
    lab({
      x: regrow === 'C' ? rightX : leftX, y: topY, anchor: regrow === 'C' ? 'end' : 'start',
      name: `Branch ${regrow} regrows`, gloss: ['no target · divides'], fill: F.cloneTone(CLONE_OF[regrow]).text,
      // (C: a dividing cell, where the way to it is free)
      to: (box) => {
        const rim = living.filter((s) => s.rim && s.br === regrow).map((s) => [s.x, s.y, rc]), first = regrow === 'C' && F.nearestTarget(box, divAt.slice(0, 1), { blockers });
        return (first && first.clear ? first : F.nearestTarget(box, rim, { blockers })).point;
      },
    });
    lab({
      x: regrow === 'C' ? leftX : rightX, y: topY, anchor: regrow === 'C' ? 'start' : 'end',
      name: 'No MHC class I', gloss: [bareGloss], fill: F.cloneTone(survivors[0]?.k ?? 1).text, to: toward(bareAt),
    });
    const gone = regrow === 'C' ? 'B' : 'C';
    // (right of a cleared Branch C the tumor's flank leaves room beside its T cells)
    const beside = regrow === 'B' && !G.compact && !G.tablet;
    lab({
      x: beside ? 508 : regrow === 'C' ? leftX : rightX, y: beside ? 566 : botY, anchor: beside || regrow === 'C' ? 'start' : 'end',
      name: 'Killer T cells', gloss: [`clear Branch ${gone}`], fill: ROLE.ink.text, to: toward(allT),
    });
  }

  // ---------------------------------------------------------------- 4. STEPS 1 & 2 DESIGN BENCH
  function buildBench12(root, G) {
    const grp = g(root, { class: 'pv-bench-12' });
    const x = G.benchX;
    const w = G.benchW;

    // 4a. HLA grooves block (visible Steps 1–2 on desktop; Step 2 only on tablet & compact)
    const hlaWrap = g(grp, { class: 'pv-hla-wrap' });
    const hy = G.hlaY;

    if (G.compact) {
      V.hlaCompactCap = F.caps(hlaWrap, x, hy + 10, 'Patient 1 · 6 HLA class I grooves', { fill: INK.type });
      const gw = 94, gh = 42, gapX = 11, gapY = 9;
      const gx0 = x + gw / 2;
      const gy0 = hy + 40;
      const grHit = g(hlaWrap);
      for (const pIdx of [0, 1]) {
        const pg = g(grHit);
        HLA_GROOVES[pIdx].forEach((pk, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const gx = gx0 + col * (gw + gapX);
          const gy = gy0 + row * (gh + gapY);
          const isFirst = i === 0;
          F.grooveMini(pg, {
            x: gx, y: gy, w: gw, h: gh, pockets: pk, emph: isFirst ? 'subject' : 'faint', highlight: isFirst,
            seated: isFirst ? { anchors: pIdx === 0 ? ['circle', 'circle'] : ['triangle', 'triangle'], role: 'pep', mutant: 5 } : null,
          });
        });
        V.gGrooves[pIdx] = pg;
      }
      names.add(grHit, {
        kind: 'hla-grooves',
        name: () => `Patient ${patient + 1} · up to 6 HLA class I grooves`,
        gloss: 'Most people inherit up to six main HLA class I grooves (two alleles each of HLA-A, -B and -C). Pocket shapes decide which peptides bind.',
        fill: ROLE.self.text,
      });
      V.hlaCompactFit = F.text(hlaWrap, x, gy0 + gh + gapY + gh / 2 + 17, '', 'fk-gloss', { fill: INK.type2 });
    } else {
      // Desktop & Tablet: clickable Patient 1 | Patient 2 stage tabs + 6 biological MHC-I grooves
      const tabY = hy + 14;
      V.tabBtns = [0, 1].map((pIdx) => {
        const tx = x + pIdx * 92;
        const tg = g(hlaWrap, { class: 'pv-tab' });
        el('rect', { x: fx(tx - 8), y: fx(tabY - 26), width: 86, height: 40, fill: 'none', 'pointer-events': 'all', 'data-fk-ground': '' }, tg);
        const label = F.text(tg, tx, tabY, `Patient ${pIdx + 1}`, 'fk-name', { fill: pIdx === 0 ? ROLE.ink.text : INK.type3 });
        tg.addEventListener('click', (e) => { e.stopPropagation(); choosePatient(pIdx); }, { signal: ctx.signal });
        return { grp: tg, label, x: tx };
      });
      V.tabUnderline = el('line', {
        x1: fx(x), y1: fx(tabY + 6), x2: fx(x + 68), y2: fx(tabY + 6),
        stroke: ROLE.ink.lit, 'stroke-width': 2.4, 'stroke-linecap': 'round',
      }, hlaWrap);
      F.caps(hlaWrap, x + 188, tabY - 1, '6 HLA class I grooves', { fill: INK.type2 });

      // Step 2's subtitle, clear above the six grooves
      V.thoughtText = F.text(hlaWrap, x, tabY + 21, 'Same tumor, different HLA types: a thought experiment.', 'fk-gloss', { fill: INK.type2 });

      const gw = G.tablet ? 86 : 84;
      const gh = 42;
      const gap = (w - 6 * gw) / 5;
      const gy = hy + 72;
      const grHit = g(hlaWrap);
      for (const pIdx of [0, 1]) {
        const pg = g(grHit);
        HLA_GROOVES[pIdx].forEach((pk, i) => {
          const gx = x + gw / 2 + i * (gw + gap);
          F.grooveMini(pg, { x: gx, y: gy, w: gw, h: gh, pockets: pk, emph: i ? 'faint' : 'subject', highlight: i === 0 });
        });
        V.gGrooves[pIdx] = pg;
      }
      names.add(grHit, {
        kind: 'hla-grooves',
        name: () => `Patient ${patient + 1} · up to 6 HLA class I grooves`,
        gloss: 'Most people inherit up to six main HLA class I grooves (two alleles each of HLA-A, -B and -C). Each groove’s pockets bind specific peptide anchor shapes.',
        fill: ROLE.self.text,
      });

      // Step 2: that first groove drawn larger with a peptide that seats in it, and one that does not
      const fitWrap = g(hlaWrap, { class: 'pv-fit-wrap' });
      const cw = G.tablet ? 118 : 116, ch = 46;
      const fy = gy + 73;
      el('line', { x1: fx(x + gw / 2), y1: fx(gy + gh / 2 + 3), x2: fx(x + gw / 2), y2: fx(fy - ch / 2 - 3), stroke: INK.lead, 'stroke-width': 1 }, fitWrap);
      for (const pIdx of [0, 1]) {
        const fg = g(fitWrap);
        const M1 = { anchors: ['circle', 'circle'], txt: 'M1 · anchors M, V' };
        const M2 = { anchors: ['triangle', 'triangle'], txt: 'M2 · anchors Y, F' };
        const pockets = pIdx === 0 ? ['round', 'round'] : ['triangle', 'triangle'];
        const [good, bad] = pIdx === 0 ? [M1, M2] : [M2, M1];
        const block = (bx, pep, fits) => {
          pocketFitChip(fg, { x: bx + cw / 2, y: fy, w: cw, h: ch, pockets, anchors: pep.anchors, fits });
          const tx = bx + cw + 14;
          verdictMark(fg, { x: tx + 5, y: fy - 4, kind: fits ? 'yes' : 'no', s: fits ? 10 : 9, color: fits ? ROLE.go.lit : ROLE.brake.lit, w: 2.1 });
          F.text(fg, tx + 17, fy + 0.5, pep.txt, 'fk-gloss', { fill: INK.type });
          F.text(fg, tx + 17, fy + 16.5, fits ? 'seats in one groove' : 'fits no groove', 'fk-gloss', { fill: fits ? INK.type : INK.type2 });
        };
        block(x, good, true);
        block(x + (G.tablet ? 296 : 284), bad, false);
        V.gFit[pIdx] = fg;
      }
      names.add(fitWrap, {
        kind: 'pocket-fit',
        name: 'Peptide–groove fit (positions 2 and 9)',
        gloss: 'Anchor residues at positions 2 and 9 must fit a groove’s pockets. Software such as NetMHCpan estimates how tightly each peptide will bind.',
        fill: ROLE.hot.text,
      });
      V.gFitWrap = fitWrap;
    }
    V.gHlaWrap = hlaWrap;

    // 4b. Unified 8-row Candidate Table (glides smoothly between Step 1 y and Step 2 y!)
    const tableStepG = g(grp, { class: 'pv-table-12', transform: `translate(0 ${fx(G.tableY1)})` });
    const col = G.compact
      ? { num: x + 12.5, sw: x + 30.5, pep: x + 42, bar: x + 132, barW: 76, out: x + 266 }
      : { num: x + 16, sw: x + 39, loc: x + 53, pep: x + 106, bar: x + 260, barW: G.tablet ? 156 : 146, out: x + (G.tablet ? 484 : 472) };

    const hyT = 12;
    F.caps(tableStepG, x, hyT, G.compact ? 'Candidates' : 'Mutation', { fill: INK.type2 });
    if (!G.compact) F.caps(tableStepG, col.pep, hyT, 'Peptide', { fill: INK.type2 });
    F.caps(tableStepG, col.bar, hyT, G.compact ? 'HLA fit' : 'Predicted HLA fit', { fill: INK.type2 });

    // "Stands out?" opens its explanation (.pv-info)
    const infoG = makeClickable(g(tableStepG, { class: 'pv-info' }));
    const infoRight = G.compact ? x + w - 2 : x + w - 2;
    const infoW = G.compact ? 94 : 114;
    el('rect', {
      class: 'pv-info-ring',
      x: fx(infoRight - infoW), y: fx(hyT - 13), width: fx(infoW + 4), height: 22, rx: 4,
      fill: 'none', stroke: ROLE.ink.lit, 'stroke-width': 1.8, opacity: 0, 'data-fk-ground': '',
    }, infoG);
    if (G.compact) {
      F.caps(infoG, infoRight, hyT, 'Stands out?', { anchor: 'end', fill: INK.type2 });
    } else {
      const icx = infoRight - 7;
      F.caps(infoG, icx - 12, hyT, 'Stands out?', { anchor: 'end', fill: INK.type2 });
      el('circle', { cx: fx(icx), cy: fx(hyT - 3.8), r: 6.2, fill: 'none', stroke: INK.type2, 'stroke-width': 1.2 }, infoG);
      el('line', { x1: fx(icx), y1: fx(hyT - 4.4), x2: fx(icx), y2: fx(hyT - 1.1), stroke: INK.type2, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, infoG);
      el('circle', { cx: fx(icx), cy: fx(hyT - 6.6), r: 0.9, fill: INK.type2 }, infoG);
    }
    names.add(infoG, {
      kind: 'stands-out',
      name: 'Stands out?',
      gloss: TXT.stands,
      fill: INK.type,
      pad: 13,
      // over the tumor's lower edge on narrow stages, over the last grooves on desktop: never on the table it heads
      keepOut: () => [
        [x, (stepIx ? G.tableY2 : G.tableY1) - 1, w, 400],
        ...(G.compact || G.tablet ? [] : [[x, G.hlaY, 332, 100]]),
        [G.tag[0] - 96, 0, 96, G.tag[1] + 4],
      ],
    });
    V.infoG = infoG;

    // What the marks on the letters are, in the peptides' own column: the changed letter, and in Step 2 the anchors' shapes
    const keyY = hyT + G.keyH, keyX = G.compact ? x : col.pep, ar = G.compact ? 3.1 : 3.4;
    const key = (p, str) => F.text(p, keyX, keyY, [['W', 'pv-mut', ROLE.hot.text], [str, 'fk-gloss', INK.type2]], 'fk-gloss');
    V.anchorKey = g(tableStepG, { class: 'pv-anchor-key' });
    if (!G.compact) key(V.changedKey = g(tableStepG), ' the changed letter');
    const changed = key(G.compact ? tableStepG : V.anchorKey, G.compact ? ' changed letter' : ' changed');
    const ax = keyX + (changed.getBBox().width || (G.compact ? 92 : 68)) + (G.compact ? 17 : 16);
    anchorSign(V.anchorKey, 'circle', ax, keyY - 4, ar);
    anchorSign(V.anchorKey, 'triangle', ax + ar * 3, keyY - 4, ar);
    F.text(V.anchorKey, ax + ar * 5.4, keyY, G.compact ? 'anchors: must fit the pockets' : 'anchors', 'fk-gloss', { fill: INK.type2 });

    const ruleY = keyY + 7;
    el('line', { x1: fx(x), y1: fx(ruleY), x2: fx(x + w), y2: fx(ruleY), stroke: INK.frame, 'stroke-width': 1 }, tableStepG);

    const rowH = G.rowH12;
    const rowsWrap = g(tableStepG, { transform: `translate(0 ${fx(ruleY + 1)})` });
    const initList = rankedFor(0);

    MUTS.forEach((m) => {
      const initRank = initList.findIndex((q) => q.id === m.id);
      const rankG = g(rowsWrap, { transform: `translate(0 ${fx(initRank * rowH)})` });
      const rowBtn = makeClickable(g(rankG, {
        class: 'pv-card',
        'data-id': String(m.id),
        role: 'button',
        tabindex: '0',
        'aria-pressed': 'false',
        'aria-label': `Mutation ${m.id}`,
      }));

      // Transparent full-row hit target (audit-exempt ground) + keyboard focus ring
      el('rect', {
        x: fx(x), y: 1, width: fx(w), height: fx(rowH - 2), rx: 4,
        fill: 'none', 'pointer-events': 'all', 'data-fk-ground': '',
      }, rowBtn);
      const bandRect = el('rect', {
        x: fx(x), y: 2, width: fx(w), height: fx(rowH - 4), rx: 4,
        fill: mix(ROLE.hot.lit, INK.paper, 0.91), opacity: 0, class: 'fk-ground', 'data-fk-ground': '',
      }, rowBtn);
      const accentBar = el('rect', {
        x: fx(x), y: 3, width: 3.5, height: fx(rowH - 6), rx: 1.5,
        fill: ROLE.hot.lit, opacity: 0,
      }, rowBtn);
      el('rect', {
        class: 'pv-row-focus',
        x: fx(x + 1), y: 2, width: fx(w - 2), height: fx(rowH - 4), rx: 4,
        fill: 'none', stroke: ROLE.ink.lit, 'stroke-width': 2, 'data-fk-ground': '',
      }, rowBtn);
      const divider = el('line', {
        x1: fx(x), y1: 0, x2: fx(x + w), y2: 0,
        stroke: INK.frame, 'stroke-width': 0.7, opacity: 0.65,
      }, rowBtn);

      const contentG = g(rowBtn, { class: 'pv-row-body' });

      rowBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        names.hide();
        tapRow(m.id);
      }, { signal: ctx.signal });
      rowBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          names.hide();
          tapRow(m.id);
        }
      }, { signal: ctx.signal });
      rowBtn.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse' && stepIx === 0) setHot(m.id);
      }, { signal: ctx.signal });
      rowBtn.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse' && stepIx === 0) setHot(null);
      }, { signal: ctx.signal });
      rowBtn.addEventListener('focus', () => {
        if (stepIx === 0) setHot(m.id);
      }, { signal: ctx.signal });
      rowBtn.addEventListener('blur', () => {
        if (stepIx === 0) setHot(null);
      }, { signal: ctx.signal });

      V.rows[m.id] = {
        m, rankG, rowBtn, bandRect, accentBar, divider, contentG, col, rowH,
        lastKey: '',
      };
    });
    V.gTable12Step = tableStepG;

    // 4c. Step 1: how many cells carry each group of mutations
    const s1Sum = g(grp, { class: 'pv-s1-summary' });
    if (!G.compact && !G.tablet) {
      const sy = G.s1SumY;
      el('line', { x1: fx(x), y1: fx(sy), x2: fx(x + w), y2: fx(sy), stroke: INK.frame, 'stroke-width': 1 }, s1Sum);
      F.caps(s1Sum, x, sy + 20, 'Who carries each mutation · tap a row to inspect', { fill: INK.type2 });
      const items = [
        { loc: 'T', label: 'Trunk (1–3)', count: '60 of 60 cells (all)', frac: 1, k: 0 },
        { loc: 'B', label: 'Branch B (4–6)', count: '33 of 60 (55%)', frac: N_B / 60, k: 1 },
        { loc: 'C', label: 'Branch C (7–8)', count: '27 of 60 (45%)', frac: N_C / 60, k: 2 },
      ];
      V.s1SumBars = {};
      items.forEach((it, idx) => {
        const by = sy + 36 + idx * 30;
        const ig = g(s1Sum);
        const hi = el('rect', {
          x: fx(x - 4), y: fx(by - 2), width: fx(w + 8), height: 24, rx: 4,
          fill: mix(F.cloneTone(it.k).lit, INK.paper, 0.86), opacity: 0,
          class: 'fk-ground', 'data-fk-ground': '',
        }, ig);
        branchSwatch(ig, { x: x + 8, y: by + 10, r: 7.8, loc: it.loc, emph: 'subject' });
        const lab = F.text(ig, x + 22, by + 14.5, it.label, 'fk-gloss', { fill: INK.type });
        const bx = x + 150;
        const bw = 224;
        el('rect', { x: fx(bx), y: fx(by + 6), width: fx(bw), height: 8, rx: 2, fill: mix(INK.plate, INK.frame, 0.55), class: 'fk-ground', 'data-fk-ground': '' }, ig);
        const t = F.cloneTone(it.k);
        solid(ig, rrect(bx + (bw * it.frac) / 2, by + 10, bw * it.frac, 8, 2), { lit: t.lit, sh: t.sh, line: t.line }, { size: 8, e: 1.1 });
        F.text(ig, bx + bw + 14, by + 14.5, it.count, 'fk-gloss', { fill: INK.type2 });
        V.s1SumBars[it.loc] = { grp: ig, hi, lab };
      });
    } else {
      V.s1SumMsg = F.text(s1Sum, x, G.s1SumY, 'Tap a row to highlight which cancer cells carry it.', 'fk-gloss', { fill: INK.type2 });
    }
    V.gStep1Sum = s1Sum;

    // 4d. Step 2 mRNA coding-segment strand + inline notice
    const mrnaG = g(grp, { class: 'pv-s2-mrna' });
    const vy = G.mrnaY;
    F.caps(mrnaG, x, vy, G.compact ? 'mRNA vaccine' : 'mRNA vaccine · coding segments', { fill: INK.type });
    V.mrnaCount = F.caps(mrnaG, x + w, vy, '0 of 4 chosen', { anchor: 'end', fill: INK.type2 });
    V.mrnaSlotWrap = g(mrnaG);
    names.add(V.mrnaSlotWrap, {
      kind: 'mrna-strand',
      name: 'mRNA vaccine strand',
      gloss: 'One mRNA molecule encoding your chosen mutations as stretches of ~25–34 amino acids, translated inside cells and trimmed for MHC display.',
      fill: ROLE.hot.text,
    });
    V.mrnaNotice = F.text(mrnaG, x, vy + (G.compact ? 76 : 70), TXT.chooseHint, 'fk-gloss', { fill: INK.type2 });
    V.gStep2Mrna = mrnaG;

    return grp;
  }

  // ---------------------------------------------------------------- 5. STEP 3 MAKE & TEST BENCH
  function buildBench3(root, G) {
    const grp = g(root, { class: 'pv-bench-3' });
    V.flow3Wrap = g(grp, { class: 'pv-flow-3' });
    V.flow3LnpWrap = g(V.flow3Wrap);
    V.flow3DcWrap = g(V.flow3Wrap);
    V.flow3ReadWrap = g(V.flow3Wrap);
    V.table3Wrap = g(grp, { class: 'pv-table-3' });
    V.tally3Wrap = g(grp, { class: 'pv-tally-3' });

    names.add(V.flow3LnpWrap, {
      kind: 'lipid-mrna',
      name: 'Lipid-wrapped mRNA',
      gloss: 'Lipids protect the mRNA and help cells take it up: lipid nanoparticles injected into a muscle (intismeran autogene) or a lipoplex carrying two mRNA strands infused into a vein (autogene cevumeran).',
      fill: ROLE.hot.text,
    });
    names.add(V.flow3DcWrap, {
      kind: 'mature-dc',
      name: 'Mature dendritic cell',
      // Two long lines where the plate is wide: the card lies in the band of captions under the cell, and leaves the
      // count above it and the results below it in sight.
      gloss: G.compact
        ? 'Takes up the mRNA, translates the encoded stretches, matures (showing B7), and presents fragments on MHC class I and II to prime killer and helper T cells.'
        : ['Takes up the mRNA, translates the encoded stretches, matures (showing B7), and', 'presents fragments on MHC class I and II to prime killer and helper T cells.'],
      fill: F.tone('dc', 'subject').text,
      at: () => V.dcAnchor,
      keepOut: () => [[G.benchX, G.tableY3 + (G.compact ? 0 : 31), G.benchW, 22 + 8 * G.rowH3], ...(G.compact ? [] : [[0, 0, G.w, G.flowY3 + 20]])],
    });
    names.add(V.tally3Wrap, {
      kind: 'hit-tally',
      name: 'Game vs. real-trial response rate',
      gloss: 'In Rojas 2023, 25 of 230 vaccine targets (11%, ~1 in 9) across MHC class I and II drew blood-detectable T-cell responses (CD8 and CD4).',
      fill: ROLE.ink.text,
    });

    return grp;
  }

  function refreshStep3Content() {
    if (!V) return;
    const G = V.G;
    const o = computeOutcome(patient, picks);
    const key = `${G.name}|${patient}|${o.ids.join(',')}|${o.auto}`;
    if (key === V.s3PlanKey) return;
    V.s3PlanKey = key;

    V.flow3LnpWrap.replaceChildren();
    V.flow3DcWrap.replaceChildren();
    V.flow3ReadWrap.replaceChildren();
    V.table3Wrap.replaceChildren();
    V.tally3Wrap.replaceChildren();

    const x = G.benchX;
    const w = G.benchW;
    const fy = G.flowY3;

    // 5a. Make & test flow (put captions in flow3ReadWrap so namer() rings circle only the LNP/DC icons cleanly!)
    F.caps(V.flow3ReadWrap, x, fy + 12, `Vaccine made & tested · Patient ${patient + 1}`, { fill: INK.type });
    // over the count, whose picks it names
    const auto = (px, py, anchor) => o.auto && F.caps(V.flow3ReadWrap, px, py, 'Best-predicted four', { anchor, fill: ROLE.ink.text });

    // The mature dendritic cell. In the notches between its processes that face the count, one T cell for each pick that
    // worked, its receptor on that pick's peptide; in the others the vaccine's peptides wait, on class I or II, beside B7.
    const priming = (cx, cy, r, tR) => {
      const dc = F.dendritic(V.flow3DcWrap, { x: cx, y: cy, r, state: 'mature', seed: 192, emph: 'subject' });   // (a seed with three notches to the right)
      const pins = g(dc.grp, { class: 'fk-pins' }), len = Math.max(3.4, r * 0.2), pr = Math.max(2, r * 0.12);
      const off = (deg) => Math.abs(((deg + 540) % 360) - 180);
      const notches = [...dc.at.notches].sort((p, q) => off(p) - off(q));
      const stand = (deg, draw) => { const [px, py, a] = dc.edge(deg, 0.3); draw(pins, { x: px, y: py, ang: a, len, r: pr }); };
      notches.slice(o.k).forEach((deg, i) => {
        const side = deg > 90 || deg < -90 ? 1 : -1;
        stand(deg - 15 * side, (pg, q) => mhcPin(pg, { ...q, role: 'hot', cls: i % 2 ? 2 : 1 }));
        stand(deg + 16 * side, F.b7Pin);
      });
      const held = notches.slice(0, o.k).map((deg, i) => F.dock(V.flow3ReadWrap, {
        a: { draw: F.killerT, r: tR * [1, 1.05, 0.96, 1.02][i], state: 'activated', granules: false, seed: 3 + i * 4 }, b: dc, ang: deg, pairs: [{ a: 'tcr', b: 'neo' }],
      }).a);
      V.dcAnchor = around([...dc.at.ends.map(([px, py]) => [px, py, 1]), ...held.map((t) => [t.x, t.y, t.r * 1.06])]);   // (with the T cells on it)
    };
    const says = `of ${o.n} ${o.n === 1 ? 'pick' : 'picks'}`;
    if (G.compact) {
      const cy = fy + 65, base = cy + 59;
      const xL = x + 34, xD = xL + 84, xR = xD + 58;
      F.lipidNanoparticle(V.flow3LnpWrap, { x: xL, y: cy, r: 21, seed: 5 });
      F.text(V.flow3ReadWrap, x, base, 'mRNA in lipid', 'fk-gloss', { fill: INK.type });
      F.arrow(V.flow3ReadWrap, [[xL + 27, cy], [xL + 46, cy]], { color: INK.lead, w: 1.3 });
      priming(xD, cy, 16.5, 10.5);
      F.text(V.flow3ReadWrap, xD + 11, base, 'Dendritic cell', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      const num = F.text(V.flow3ReadWrap, xR, cy, String(o.k), 'fk-head fk-num', { fill: ROLE.ink.text });
      F.text(V.flow3ReadWrap, xR + (num.getBBox().width || 16) + 6, cy, says, 'fk-name', { fill: INK.type });
      F.text(V.flow3ReadWrap, xR, cy + 18, 'triggered T cells', 'fk-gloss', { fill: INK.type2 });
      auto(x + w, fy + 30, 'end');
    } else {
      const cy = fy + 75, base = cy + 71;
      const xL = x + 62, xD = xL + 158, xR = xD + 100;
      F.lipidNanoparticle(V.flow3LnpWrap, { x: xL, y: cy, r: 30, seed: 5 });
      F.text(V.flow3ReadWrap, xL, base, 'Lipid-wrapped mRNA', 'fk-gloss', { anchor: 'middle', fill: INK.type });
      F.arrow(V.flow3ReadWrap, [[xL + 46, cy], [xL + 90, cy]], { color: INK.lead, w: 1.4 });
      priming(xD, cy, 24.5, 14);
      F.text(V.flow3ReadWrap, xD + 6, base, o.k > 0 ? 'Dendritic cell primes T cells' : 'Dendritic cell presents targets', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      const num = F.text(V.flow3ReadWrap, xR, cy + 6, String(o.k), 'fk-read fk-num', { fill: ROLE.ink.text });
      F.text(V.flow3ReadWrap, xR + (num.getBBox().width || 24) + 8, cy + 2, says, 'fk-name', { fill: INK.type });
      F.text(V.flow3ReadWrap, xR, cy + 27, 'triggered T cells', 'fk-gloss', { fill: INK.type2 });
      auto(xR, cy - 33, null);
    }

    // 5b. The eight candidates, tested
    const ty = G.tableY3;
    const rowH = G.rowH3;
    const col = G.compact
      ? { num: x + 13, sw: x + 31, pep: x + 42.5, bar: x + 131, barW: 46, res: x + 186 }
      : { num: x + 16, sw: x + 39, loc: x + 53, pep: x + 100, bar: x + 216, barW: 102, res: x + 344 };

    F.caps(V.table3Wrap, x, ty + 12, G.compact ? 'Tested' : 'Mutation', { fill: INK.type2 });
    if (!G.compact) F.caps(V.table3Wrap, col.pep, ty + 12, 'Peptide', { fill: INK.type2 });
    F.caps(V.table3Wrap, col.bar, ty + 12, G.compact ? 'Fit' : 'Predicted fit', { fill: INK.type2 });
    F.caps(V.table3Wrap, col.res, ty + 12, 'T-cell test', { fill: INK.type });
    el('line', { x1: fx(x), y1: fx(ty + 20), x2: fx(x + w), y2: fx(ty + 20), stroke: INK.frame, 'stroke-width': 1 }, V.table3Wrap);

    const list = rankedFor(patient);
    const ry0 = ty + 22;
    list.forEach((m, i) => {
      const ry = ry0 + i * rowH;
      const rcy = ry + rowH / 2;
      const picked = o.ids.includes(m.id);
      const hit = picked && m.resp[patient];
      const emph = picked ? 'subject' : 'faint';

      if (picked) {
        const bandFill = hit ? mix(ROLE.ink.lit, INK.paper, 0.91) : mix(INK.plate, INK.frame, 0.35);
        el('rect', { x: fx(x), y: fx(ry + 2), width: fx(w), height: fx(rowH - 4), rx: 4, fill: bandFill, class: 'fk-ground', 'data-fk-ground': '' }, V.table3Wrap);
        el('rect', { x: fx(x), y: fx(ry + 3), width: 3.5, height: fx(rowH - 6), rx: 1.5, fill: hit ? ROLE.ink.lit : INK.lead }, V.table3Wrap);
      }
      if (i > 0) {
        el('line', { x1: fx(x), y1: fx(ry), x2: fx(x + w), y2: fx(ry), stroke: INK.frame, 'stroke-width': 0.7, opacity: 0.65 }, V.table3Wrap);
      }

      const bFill = picked ? (hit ? ROLE.ink.lit : INK.paper) : INK.paper;
      const bStroke = picked ? (hit ? ROLE.ink.line : INK.lead) : INK.lead;
      const bTxt = picked ? (hit ? INK.white : INK.type2) : INK.type3;
      numBadge(V.table3Wrap, col.num, rcy, m.id, { r: G.compact ? 8 : 9.2, fill: bFill, stroke: bStroke, textFill: bTxt, lw: 1.2, opacity: picked ? 1 : 0.68 });
      branchSwatch(V.table3Wrap, { x: col.sw, y: rcy, r: G.compact ? 6.8 : 8.2, loc: m.loc, emph: picked ? 'subject' : 'context' });
      if (!G.compact) {
        F.text(V.table3Wrap, col.loc, rcy + 4.3, m.loc === 'T' ? 'Trunk' : m.loc, 'fk-gloss', {
          fill: picked ? INK.type : INK.type3,
          attrs: picked ? {} : { opacity: 0.8 },
        });
      }
      peptideText(V.table3Wrap, col.pep, rcy + 4.3, m, G.compact ? 'fk-gloss pv-mono-sm' : 'fk-gloss pv-mono', emph);
      fitMeter(V.table3Wrap, { x: col.bar, y: rcy - 4.5, w: col.barW, h: 8.5, value: m.fit[patient], emph, picked });

      if (picked) {
        if (hit) {
          const isUnexp = m.fit[patient] < 55;
          verdictDisc(V.table3Wrap, { x: col.res + 7.5, y: rcy, r: G.compact ? 6.8 : 7.8 });
          if (!G.compact) {
            F.killerT(V.table3Wrap, { x: col.res + 28, y: rcy, r: 8, state: 'resting', granules: false, seed: 3 + m.id * 4, emph: 'subject', lw: 1.1 });
            F.text(V.table3Wrap, col.res + 44, rcy + 4.3, isUnexp ? 'Unexpected response' : 'T cells responded', 'fk-gloss', { fill: ROLE.ink.text });
          } else {
            F.text(V.table3Wrap, col.res + 20, rcy + 4.3, isUnexp ? 'Unexpected' : 'Responded', 'fk-gloss', { fill: ROLE.ink.text });
          }
        } else {
          el('circle', { cx: fx(col.res + 7.5), cy: fx(rcy), r: G.compact ? 6.8 : 7.8, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1.2 }, V.table3Wrap);
          verdictMark(V.table3Wrap, { x: col.res + 7.5, y: rcy, kind: 'no', s: G.compact ? 6 : 6.8, color: INK.type2, w: 1.6 });
          F.text(V.table3Wrap, col.res + (G.compact ? 20 : 24), rcy + 4.3, 'No response', 'fk-gloss', { fill: INK.type2 });
        }
      }
    });

    // 5c. The game's hit rate, over all its mutations and not the picks alone, beside a real trial's
    const tly = G.tallyY3, works = list.filter((m) => m.resp[patient]).length;
    el('line', { x1: fx(x), y1: fx(tly), x2: fx(x + w), y2: fx(tly), stroke: INK.frame, 'stroke-width': 1 }, V.tally3Wrap);
    F.caps(V.tally3Wrap, x, tly + 18, G.compact ? 'Real vaccines: up to 20 or 34 targets' : 'Real vaccines carry up to 20 or 34 targets', { fill: INK.type });

    const dotY = tly + 36;
    const cellSz = G.compact ? 12 : 16;
    const dotGap = G.compact ? 4.5 : 6;
    F.text(V.tally3Wrap, x, dotY + 10, G.compact ? `Game: ${works} of all ${list.length}` : `This game: ${works} of all ${list.length} mutations`, 'fk-gloss', { fill: INK.type2 });
    F.tally(V.tally3Wrap, {
      x, y: dotY + 19, cols: list.length, cell: cellSz, gap: dotGap, shape: 'dot',
      groups: [{ n: works, role: 'ink' }, { n: list.length - works, role: 'empty' }],
    });

    const rxT = x + (G.compact ? 152 : 236);
    F.text(V.tally3Wrap, rxT, dotY + 10, 'Real trial: ~1 in 9', 'fk-gloss', { fill: INK.type });
    F.tally(V.tally3Wrap, {
      x: rxT, y: dotY + 19, cols: 9, cell: cellSz, gap: dotGap, shape: 'dot',
      groups: [{ n: 1, role: 'ink' }, { n: 8, role: 'empty' }],
    });

    if (G.compact) {
      F.lines(V.tally3Wrap, x, dotY + 56, ['25 of 230 targets drew blood-detectable', 'T-cell responses (Rojas 2023).'], 'fk-gloss', { fill: INK.type2, lh: 15.5 });
    } else {
      F.note(V.tally3Wrap, x, dotY + 58, TXT.rojasNote);
    }
  }

  // ---------------------------------------------------------------- 6. STEP 4 LEDGER & OUTCOME
  function buildStep4Ledger(root, G) {
    const grp = g(root, { class: 'pv-s4-ledger' });
    V.s4LnpWrap = g(grp, G.compact ? { style: 'display:none' } : {});   // (the phone's ledger has no particle)
    V.s4LedgerBody = g(grp);
    names.add(V.s4LnpWrap, {
      kind: 's4-lipid-mrna',
      name: 'Tested mRNA vaccine',
      gloss: 'Lipid-wrapped mRNA encoding your chosen targets. In step 4, vaccine-primed T cells — not the vaccine itself — attack the tumor.',
      fill: ROLE.hot.text,
    });
    return grp;
  }

  function refreshStep4Ledger(o) {
    const G = V.G;
    V.s4LnpWrap.replaceChildren();
    V.s4LedgerBody.replaceChildren();
    const sum = outcomeSummaryLines(o, G.compact);

    if (G.compact) {
      const x = G.benchX;
      const w = G.benchW;
      // Starts at one height in every outcome (COMPACT_LEDGER_Y); one chip a row for two picks or fewer.
      const sy = COMPACT_LEDGER_Y;
      const rows = compactChipRows(o.ids.length);
      const perRow = rows === o.ids.length ? 1 : 2;
      F.caps(V.s4LedgerBody, x, sy + 12, `Vaccine picks · ${o.k} of ${o.n} responded`, { fill: INK.type2 });
      const cellW = perRow === 1 ? w : (w - 8) / 2;
      o.ids.forEach((id, i) => {
        const m = BY_ID[id];
        const hit = m.resp[patient];
        const col = i % perRow;
        const row = Math.floor(i / perRow);
        const bx = x + col * (cellW + 8);
        const by = sy + 20 + row * S4C.rowPitch;
        const bcy = by + S4C.rowH / 2;
        el('rect', {
          x: fx(bx), y: fx(by), width: fx(cellW), height: S4C.rowH, rx: 4,
          fill: hit ? mix(ROLE.ink.lit, INK.paper, 0.9) : mix(INK.plate, INK.frame, 0.34),
          class: 'fk-ground', 'data-fk-ground': '',
        }, V.s4LedgerBody);
        numBadge(V.s4LedgerBody, bx + 14, bcy, m.id, {
          r: 8.2, fill: hit ? ROLE.ink.lit : INK.paper, stroke: hit ? ROLE.ink.line : INK.lead, textFill: hit ? INK.white : INK.type2, lw: 1.1,
        });
        branchSwatch(V.s4LedgerBody, { x: bx + 32.5, y: bcy, r: 6.8, loc: m.loc, emph: hit ? 'subject' : 'context' });
        F.text(V.s4LedgerBody, bx + 45, bcy + 4, m.loc === 'T' ? 'Trunk' : m.loc, 'fk-gloss', { fill: hit ? INK.type : INK.type2 });
        if (hit) {
          verdictDisc(V.s4LedgerBody, { x: bx + cellW - 14, y: bcy, r: 6.8 });
        } else {
          verdictMark(V.s4LedgerBody, { x: bx + cellW - 14, y: bcy, kind: 'no', s: 6.8, color: INK.type2, w: 1.5 });
        }
      });
      const oy = sy + 20 + rows * S4C.rowPitch - (S4C.rowPitch - S4C.rowH) + S4C.headGap;
      F.text(V.s4LedgerBody, x, oy, sum.head, 'fk-name', { fill: INK.type });
      F.lines(V.s4LedgerBody, x, oy + 20, sum.sub, 'fk-gloss', { fill: INK.type2, lh: 16.5 });
      return;
    }

    if (G.tablet) {
      const x = G.benchX;
      const w = G.benchW;
      const sy = G.ledgerY4;
      F.lipidNanoparticle(V.s4LnpWrap, { x: x + 19, y: sy + 21, r: 18, emph: 'context', seed: 5 });
      F.caps(V.s4LedgerBody, x + 44, sy + 14, `Tested vaccine · Patient ${patient + 1}`, { fill: INK.type2 });
      F.text(V.s4LedgerBody, x + 44, sy + 32, `${o.k} of ${o.n} triggered T cells`, 'fk-name', { fill: INK.type });

      const cellW = (w - 12) / 2;
      o.ids.forEach((id, i) => {
        const m = BY_ID[id];
        const hit = m.resp[patient];
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = x + col * (cellW + 12);
        const by = sy + 48 + row * 44;
        const bcy = by + 18;
        el('rect', {
          x: fx(bx), y: fx(by), width: fx(cellW), height: 36, rx: 4,
          fill: hit ? mix(ROLE.ink.lit, INK.paper, 0.91) : mix(INK.plate, INK.frame, 0.34),
          class: 'fk-ground', 'data-fk-ground': '',
        }, V.s4LedgerBody);
        if (hit) el('rect', { x: fx(bx), y: fx(by + 2), width: 3, height: 32, rx: 1.5, fill: ROLE.ink.lit }, V.s4LedgerBody);
        numBadge(V.s4LedgerBody, bx + 18, bcy, m.id, {
          r: 9, fill: hit ? ROLE.ink.lit : INK.paper, stroke: hit ? ROLE.ink.line : INK.lead, textFill: hit ? INK.white : INK.type2, lw: 1.1,
        });
        branchSwatch(V.s4LedgerBody, { x: bx + 40, y: bcy, r: 7.8, loc: m.loc, emph: hit ? 'subject' : 'context' });
        F.text(V.s4LedgerBody, bx + 54, bcy + 4.3, m.loc === 'T' ? 'Trunk' : m.loc, 'fk-gloss', { fill: hit ? INK.type : INK.type2 });
        const vx = bx + 116;
        if (hit) {
          verdictDisc(V.s4LedgerBody, { x: vx, y: bcy, r: 7 });
          const covers = m.loc === 'T' ? 'Targets all cells' : `Targets ${m.loc}`;
          F.text(V.s4LedgerBody, vx + 15, bcy + 4.3, covers, 'fk-gloss', { fill: ROLE.ink.text });
        } else {
          el('circle', { cx: fx(vx), cy: fx(bcy), r: 7, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1.1 }, V.s4LedgerBody);
          verdictMark(V.s4LedgerBody, { x: vx, y: bcy, kind: 'no', s: 6.2, color: INK.type2, w: 1.5 });
          F.text(V.s4LedgerBody, vx + 15, bcy + 4.3, 'No response', 'fk-gloss', { fill: INK.type2 });
        }
      });
      const oy = sy + 160;
      F.text(V.s4LedgerBody, x, oy, sum.head, 'fk-head', { fill: INK.type });
      F.lines(V.s4LedgerBody, x, oy + 24, sum.sub, 'fk-body', { fill: INK.type2, lh: 20 });
      return;
    }

    // Desktop right column (x = 676..1120, balanced vertically alongside the larger hero tumor!)
    const x = G.ledgerX4;
    const w = G.ledgerW4;
    const y = G.ledgerY4 + (4 - Math.max(2, o.ids.length)) * 24;   // (a shorter ledger stands lower, beside the tumor's middle)

    F.lipidNanoparticle(V.s4LnpWrap, { x: x + 22, y: y + 26, r: 21, emph: 'context', seed: 5 });
    F.caps(V.s4LedgerBody, x + 54, y + 18, `Tested vaccine · Patient ${patient + 1}`, { fill: INK.type2 });
    F.text(V.s4LedgerBody, x + 54, y + 38, `${o.k} of ${o.n} triggered T cells`, 'fk-name', { fill: INK.type });

    const ry0 = y + 68;
    const rowH = 50;
    el('line', { x1: fx(x), y1: fx(ry0), x2: fx(x + w), y2: fx(ry0), stroke: INK.frame, 'stroke-width': 1 }, V.s4LedgerBody);

    o.ids.forEach((id, i) => {
      const m = BY_ID[id];
      const hit = m.resp[patient];
      const ry = ry0 + i * rowH;
      const rcy = ry + rowH / 2;

      if (hit) {
        el('rect', { x: fx(x), y: fx(ry + 3), width: fx(w), height: fx(rowH - 6), rx: 4, fill: mix(ROLE.ink.lit, INK.paper, 0.91), class: 'fk-ground', 'data-fk-ground': '' }, V.s4LedgerBody);
        el('rect', { x: fx(x), y: fx(ry + 4), width: 3.5, height: fx(rowH - 8), rx: 1.5, fill: ROLE.ink.lit }, V.s4LedgerBody);
      }
      if (i > 0) el('line', { x1: fx(x), y1: fx(ry), x2: fx(x + w), y2: fx(ry), stroke: INK.frame, 'stroke-width': 0.7, opacity: 0.65 }, V.s4LedgerBody);

      numBadge(V.s4LedgerBody, x + 18, rcy, m.id, {
        r: 9.5, fill: hit ? ROLE.ink.lit : INK.paper, stroke: hit ? ROLE.ink.line : INK.lead, textFill: hit ? INK.white : INK.type2, lw: 1.2,
      });
      branchSwatch(V.s4LedgerBody, { x: x + 44, y: rcy, r: 8.5, loc: m.loc, emph: hit ? 'subject' : 'context' });
      F.text(V.s4LedgerBody, x + 58, rcy + 4.5, m.loc === 'T' ? 'Trunk' : m.loc, 'fk-gloss', { fill: hit ? INK.type : INK.type2 });
      peptideText(V.s4LedgerBody, x + 114, rcy + 4.5, m, 'fk-gloss pv-mono', hit ? 'context' : 'faint');

      const rx = x + 266;
      if (hit) {
        verdictDisc(V.s4LedgerBody, { x: rx, y: rcy, r: 7.5 });
        const covers = m.loc === 'T' ? 'Targets all cells' : `Targets ${m.loc}`;
        F.text(V.s4LedgerBody, rx + 16, rcy + 4.5, covers, 'fk-gloss', { fill: ROLE.ink.text });
      } else {
        el('circle', { cx: fx(rx), cy: fx(rcy), r: 7.5, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1.1 }, V.s4LedgerBody);
        verdictMark(V.s4LedgerBody, { x: rx, y: rcy, kind: 'no', s: 6.5, color: INK.type2, w: 1.6 });
        F.text(V.s4LedgerBody, rx + 16, rcy + 4.5, 'No response', 'fk-gloss', { fill: INK.type2 });
      }
    });

    // Dynamic outcome block beneath ledger
    const oy = ry0 + Math.max(2, o.ids.length) * rowH + 44;
    F.text(V.s4LedgerBody, x, oy, sum.head, 'fk-head', { fill: INK.type });
    F.lines(V.s4LedgerBody, x, oy + 26, sum.sub, 'fk-body', { fill: INK.type2, lh: 21 });

    // Below it, how many cells each branch has left: the bar and the words beside it count the same cells
    const by0 = oy + 92;
    el('line', { x1: fx(x), y1: fx(by0), x2: fx(x + w), y2: fx(by0), stroke: INK.frame, 'stroke-width': 1 }, V.s4LedgerBody);
    F.caps(V.s4LedgerBody, x, by0 + 20, 'Cancer cells left', { fill: INK.type2 });

    const branches = [
      { key: 'B', k: 1, total: N_B, covered: o.cov.B, hide: N_BARE.B },
      { key: 'C', k: 2, total: N_C, covered: o.cov.C, hide: N_BARE.C },
    ];
    branches.forEach((b, idx) => {
      const rY = by0 + 36 + idx * 32;
      branchSwatch(V.s4LedgerBody, { x: x + 8, y: rY + 10, r: 7.8, loc: b.key, emph: b.covered ? 'context' : 'subject' });
      F.text(V.s4LedgerBody, x + 22, rY + 14.5, `Branch ${b.key} (${b.total})`, 'fk-gloss', { fill: INK.type });
      const bx = x + 136;
      const bw = 136;
      const track = el('rect', { x: fx(bx), y: fx(rY + 6), width: fx(bw), height: 8, rx: 2, fill: mix(INK.plate, INK.frame, 0.52), class: 'fk-ground', 'data-fk-ground': '' }, V.s4LedgerBody);
      void track;
      const remFrac = b.covered ? b.hide / b.total : 1;
      const t = F.cloneTone(b.k, b.covered ? 'context' : 'subject');
      const fw = Math.max(8, bw * remFrac);
      solid(V.s4LedgerBody, rrect(bx + fw / 2, rY + 10, fw, 8, 2), { lit: t.lit, sh: t.sh, line: t.line }, { size: 8, e: 1.1 });
      const statusTxt = b.covered
        ? `${b.hide} of ${b.total} left (hidden)`
        : `all ${b.total} left · ${o.none ? 'divides' : 'regrows'}`;
      F.text(V.s4LedgerBody, bx + bw + 14, rY + 14.5, statusTxt, 'fk-gloss', { fill: b.covered ? INK.type2 : F.cloneTone(b.k).text });
    });
  }

  // ---------------------------------------------------------------- apply dynamic interactive state (in-place)
  function applyInteractiveState({ animateRank = false } = {}) {
    if (!V) return;
    const G = V.G;
    const o = computeOutcome(patient, picks);
    const step = stepIx + 1; // 1..4
    const treeSub = step === 1 || step === 4;
    const activePicks = step >= 3 ? o.ids : picks;
    const hotLoc = step === 1 && hot != null ? BY_ID[hot].loc : null;

    // --- 1. Tree emphasis & discs
    const T = V.tree;
    T.titleEl.style.fill = treeSub ? INK.type : INK.type2;
    T.setReach(step === 4 ? o.hits : []);
    T.setLimb('T', treeSub ? 'subject' : 'context');
    T.trunkLab.style.fill = treeSub ? F.cloneTone(0).text : INK.type2;
    for (const c of T.ends) { F.setAutoAlpha(c.sub, treeSub ? 1 : 0); F.setAutoAlpha(c.ctx, treeSub ? 0 : 1); }

    for (const k of ['B', 'C']) {
      const uncovered = step === 4 && !o.cov[k];
      const lit = uncovered || (step === 1 && (!hotLoc || hotLoc === 'T' || hotLoc === k));
      T.setLimb(k, lit ? 'subject' : 'context');
      const nd = T.nodes[k];
      nd.ring.setAttribute('opacity', step === 4 && o.cov[k] ? '1' : '0');
      F.setAutoAlpha(nd.sub, lit ? 1 : 0);
      F.setAutoAlpha(nd.ctx, lit ? 0 : 1);
    }

    for (const m of MUTS) {
      const d = T.discs[m.id];
      const picked = activePicks.includes(m.id);
      const hit = picked && m.resp[patient];
      let fill = INK.paper, stroke = INK.type2, textFill = INK.type, lw = 1.2;
      if (step === 1 && hot === m.id) {
        fill = ROLE.hot.lit; stroke = ROLE.hot.line; textFill = INK.white; lw = 1.5;
      } else if (step === 2 && picked) {
        fill = ROLE.hot.lit; stroke = ROLE.hot.line; textFill = INK.white; lw = 1.4;
      } else if (step >= 3 && picked) {
        if (hit) { fill = ROLE.ink.lit; stroke = ROLE.ink.line; textFill = INK.white; lw = 1.4; }
        else { fill = mix(INK.plate, INK.frame, 0.55); stroke = INK.lead; textFill = INK.type2; lw = 1.1; }
      } else if (step >= 3) {
        fill = mix(INK.paper, INK.plate, 0.5); stroke = mix(INK.lead, INK.plate, 0.3); textFill = INK.type3; lw = 1.1;
      } else if (!treeSub) {
        stroke = INK.lead; textFill = INK.type2;
      }
      d.disc.setAttribute('fill', fill);
      d.disc.setAttribute('stroke', stroke);
      d.disc.setAttribute('stroke-width', String(lw));
      d.label.style.fill = textFill;
      d.hiRing.setAttribute('opacity', step === 1 && hot === m.id ? '0.7' : '0');
      d.okG.setAttribute('opacity', step >= 3 && picked && hit ? '1' : '0');
      d.noG.setAttribute('opacity', step >= 3 && picked && !hit ? '1' : '0');
    }

    // --- 2. Step 1: the cells that do not carry the chosen mutation go back to context (the pale ones behind them show)
    const dims = (br) => hotLoc && hotLoc !== 'T' && hotLoc !== br;
    if ((hotLoc && hotLoc !== 'T') || (step >= 2 && step < 4 && !G.compact && !G.tablet)) V.ctxTumor?.flush();
    V.tumorCellsSub.forEach((c) => {
      const v = dims(c.br) ? 'hidden' : 'inherit';
      c.cell.grp.style.visibility = v;
      if (c.pinG) c.pinG.style.visibility = v;
    });
    V.tumorBadges.forEach((b) => {
      const quiet = dims(b.br) || step !== 1;
      const t = F.cloneTone(CLONE_OF[b.br]);
      b.disc.setAttribute('fill', quiet ? INK.paper : t.line);
      b.disc.setAttribute('stroke', quiet ? INK.lead : INK.plate);
      b.label.style.fill = quiet ? INK.type2 : INK.white;
    });
    V.tumorTitle.style.fill = step === 1 ? INK.type : INK.type2;
    V.tumorSubhead.setAttribute('opacity', step === 1 ? '1' : '0');

    // --- 3. HLA grooves & tabs & fit/misfit pair
    V.gGrooves.forEach((pg, idx) => {
      if (pg) F.setAutoAlpha(pg, idx === patient ? 1 : 0);
    });
    V.gFit.forEach((fg, idx) => {
      if (fg) F.setAutoAlpha(fg, idx === patient ? 1 : 0);
    });
    if (G.compact) {
      if (V.hlaCompactCap) V.hlaCompactCap.textContent = `Patient ${patient + 1} · 6 HLA class I grooves`;
      if (V.hlaCompactFit) {
        V.hlaCompactFit.textContent = patient === 0
          ? 'M1 (M, V) seats in one groove · M2 fits none'
          : 'M2 (Y, F) seats in one groove · M1 fits none';
      }
    } else {
      V.tabBtns.forEach((tb, idx) => {
        tb.label.style.fill = idx === patient ? ROLE.ink.text : INK.type3;
        tb.grp.setAttribute('data-locked', String(step !== 2));
      });
      if (V.tabUnderline) {
        const tx = V.tabBtns[patient].x;
        V.tabUnderline.setAttribute('x1', fx(tx));
        V.tabUnderline.setAttribute('x2', fx(tx + 68));
      }
    }

    // --- 4. Candidate 8-row table (Steps 1 & 2) + FLIP glide on patient switch
    const list = rankedFor(patient);
    const visStep = step <= 2 ? step : 2;
    const noPicksS2 = visStep === 2 && picks.length === 0;
    const canInteract = step === 1 || step === 2;

    if (animateRank) clearInteractiveTweens();
    list.forEach((m, rankIdx) => {
      const R = V.rows[m.id];
      const targetY = rankIdx * R.rowH;
      const picked = visStep === 2 && picks.includes(m.id);
      const isHot = visStep === 1 && hot === m.id;
      const strong = m.fit[patient] >= 65;

      const rowEmph = visStep === 1
        ? (isHot ? 'subject' : 'context')
        : noPicksS2
          ? (strong ? 'subject' : 'context')
          : (picked ? 'subject' : 'context');

      R.divider.setAttribute('opacity', rankIdx > 0 ? '0.65' : '0');
      R.bandRect.setAttribute('opacity', picked || isHot ? '1' : '0');
      R.bandRect.setAttribute('fill', isHot ? mix(ROLE.ink.lit, INK.paper, 0.9) : mix(ROLE.hot.lit, INK.paper, 0.91));
      R.accentBar.setAttribute('opacity', picked || isHot ? '1' : '0');
      R.accentBar.setAttribute('fill', isHot ? ROLE.ink.lit : ROLE.hot.lit);

      R.rowBtn.setAttribute('aria-pressed', String(picked));
      R.rowBtn.setAttribute('tabindex', canInteract ? '0' : '-1');

      // Rank glide on patient toggle (F.EASE.move, snapped under reduced motion or off-screen)
      const prevY = Number(R.rankG.dataset.y ?? targetY);
      R.rankG.dataset.y = String(targetY);
      if (animateRank && !ctx.reducedMotion && ctx.visible && Math.abs(prevY - targetY) > 0.5) {
        const tw = gsap.fromTo(
          R.rankG,
          { attr: { transform: `translate(0 ${fx(prevY)})` } },
          {
            attr: { transform: `translate(0 ${fx(targetY)})` },
            duration: 0.5, ease: F.EASE.move,
          },
        );
        activeTweens.push(tw);
      } else {
        R.rankG.setAttribute('transform', `translate(0 ${fx(targetY)})`);
      }

      // Redraw row internals only when visible row state changes (Steps 3–4 keep Step 2 state)
      const rKey = `${visStep}|${patient}|${picked}|${isHot}|${rowEmph}`;
      if (rKey !== R.lastKey) {
        R.lastKey = rKey;
        R.contentG.replaceChildren();
        const rcy = R.rowH / 2;
        const c = R.col;
        let bFill = INK.paper, bStroke = INK.lead, bTxt = INK.type2;
        if (picked) { bFill = ROLE.hot.lit; bStroke = ROLE.hot.line; bTxt = INK.white; }
        else if (isHot) { bFill = ROLE.ink.lit; bStroke = ROLE.ink.line; bTxt = INK.white; }
        else if (rowEmph === 'subject') { bStroke = INK.type2; bTxt = INK.type; }
        numBadge(R.contentG, c.num, rcy, m.id, { r: G.compact ? 8 : 9.5, fill: bFill, stroke: bStroke, textFill: bTxt, lw: 1.2 });
        branchSwatch(R.contentG, { x: c.sw, y: rcy, r: G.compact ? 7.0 : 8.2, loc: m.loc, emph: rowEmph });
        if (!G.compact) {
          F.text(R.contentG, c.loc, rcy + 4.3, m.loc === 'T' ? 'Trunk' : m.loc, 'fk-gloss', {
            fill: rowEmph === 'subject' ? INK.type : INK.type2,
          });
        }
        peptideText(R.contentG, c.pep, rcy + 4.3, m, G.compact ? 'fk-gloss pv-mono-sm' : 'fk-gloss pv-mono', rowEmph, {
          showAnchors: visStep === 2, compact: G.compact,
        });
        fitMeter(R.contentG, {
          x: c.bar, y: rcy - 4.5, w: c.barW, h: 9,
          value: m.fit[patient], emph: rowEmph,
          picked: picked || isHot || (noPicksS2 && strong),
        });
        if (m.stands) {
          verdictMark(R.contentG, {
            x: c.out, y: rcy, kind: 'yes', s: 9.5,
            color: visStep === 1 && !isHot ? mix(ROLE.go.lit, INK.plate, 0.25) : ROLE.go.lit, w: 2,
          });
        } else {
          el('line', { x1: fx(c.out - 14), y1: fx(rcy), x2: fx(c.out - 6), y2: fx(rcy), stroke: INK.type2, 'stroke-width': 2, 'stroke-linecap': 'round' }, R.contentG);
          F.text(R.contentG, c.out - 1, rcy + 4.3, 'No', 'fk-gloss', { fill: INK.type2 });
        }
      }
    });

    // --- 5. Step 1 carrier breakdown highlight
    if (V.s1SumBars) {
      for (const loc of ['T', 'B', 'C']) {
        const active = hotLoc === loc;
        V.s1SumBars[loc].hi.setAttribute('opacity', active ? '1' : '0');
        V.s1SumBars[loc].grp.setAttribute('opacity', hotLoc && !active ? '0.52' : '1');
      }
    } else if (V.s1SumMsg) {
      if (hot != null) {
        const hm = BY_ID[hot];
        const share = hm.loc === 'T' ? 'all 60 cancer cells' : hm.loc === 'B' ? '33 of 60 cells (Branch B)' : '27 of 60 cells (Branch C)';
        V.s1SumMsg.textContent = `Mutation ${hm.id} (${LOC_NAME[hm.loc]}) · ${share}`;
        V.s1SumMsg.style.fill = ROLE.ink.text;
      } else {
        V.s1SumMsg.textContent = 'Tap a row to highlight which cancer cells carry it.';
        V.s1SumMsg.style.fill = INK.type2;
      }
    }

    // --- 6. Step 2 mRNA coding-segment strand + inline notice
    V.mrnaCount.textContent = `${picks.length} of ${MAX} chosen`;
    V.mrnaCount.style.fill = picks.length ? ROLE.hot.text : INK.type2;
    const mk = `${G.name}|${picks.join(',')}`;
    if (mk !== V.mrnaKey) {
      V.mrnaKey = mk;
      V.mrnaSlotWrap.replaceChildren();
      mrnaStrand(V.mrnaSlotWrap, {
        x: G.benchX, y: G.mrnaY + (G.compact ? 10 : 8), w: G.benchW,
        picks: picks.map((id) => ({ id, loc: BY_ID[id].loc })),
        compact: G.compact,
      });
    }
    if (V.mrnaNotice) {
      const msg = notice || (G.compact ? 'Choose up to 4, then press Make & test.' : TXT.chooseHint);
      V.mrnaNotice.textContent = msg;
      V.mrnaNotice.style.fill = noticeKind === 'full' ? ROLE.hot.text : noticeKind === 'switched' ? ROLE.ink.text : INK.type2;
    }

    // --- 7. Refresh Step 3 & Step 4 hidden/visible layers
    // (now if its step shows, else in idle time: a tap on a row need not wait for a tumor nobody sees yet)
    if (step >= 3) refreshStep3Content();
    if (step === 4) refreshStep4Content();
    V.ahead?.cancel();
    const drawnAs = () => `${V.s3PlanKey}/${V.s4PlanKey}`, was = drawnAs();
    const ahead = [refreshStep3Content, refreshStep4Content, () => { if (drawnAs() !== was) names.sync(); }];
    V.ahead = F.later(() => { ahead.shift()(); return !ahead.length; });

    // --- 8. HTML controls & live note below stage
    syncControlsAndNote(o);
  }

  // ---------------------------------------------------------------- interactions
  function setHot(id) {
    if (hot === id) return;
    hot = id;
    applyInteractiveState({ animateRank: false });
  }

  function tapRow(id) {
    if (stepIx === 0) {
      hot = hot === id ? null : id;
      applyInteractiveState({ animateRank: false });
      if (hot != null) {
        const hm = BY_ID[hot];
        const share = hm.loc === 'T' ? 'all 60 cancer cells' : hm.loc === 'B' ? '33 of 60 cells in Branch B' : '27 of 60 cells in Branch C';
        ctx.announce(`Mutation ${hm.id}, ${LOC_NAME[hm.loc]}: carried by ${share}.`);
      }
      return;
    }
    if (stepIx !== 1) return;
    const idx = picks.indexOf(id);
    if (idx >= 0) {
      picks.splice(idx, 1);
      notice = '';
      noticeKind = '';
      ctx.announce(`Mutation ${id} removed. ${picks.length} of ${MAX} chosen.`);
    } else if (picks.length >= MAX) {
      notice = TXT.full;
      noticeKind = 'full';
      ctx.announce(TXT.full);
      applyInteractiveState({ animateRank: false });
      return;
    } else {
      picks.push(id);
      notice = '';
      noticeKind = '';
      ctx.announce(`Mutation ${id} added. ${picks.length} of ${MAX} chosen.`);
    }
    applyInteractiveState({ animateRank: false });
    names.sync();
  }

  function choosePatient(p) {
    if (stepIx !== 1 || p === patient) return;
    patient = p;
    picks = [];
    notice = TXT.switched;
    noticeKind = 'switched';
    ptSeg.set(String(p), { silent: true });
    ctx.announce(`Patient ${p + 1}. ${TXT.switched}`);
    applyInteractiveState({ animateRank: true });
    names.sync();
  }

  function syncControlsAndNote(o) {
    const locked = stepIx !== 1;
    ptSeg.el.setAttribute('data-locked', String(locked));
    ptSeg.el.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-disabled', String(locked));
    });
    // The group is locked as a whole: say so on the element its label names, so the dimmed label reads as a disabled control's.
    ptSeg.el.querySelector('[aria-labelledby]')?.setAttribute('aria-disabled', String(locked));
    makeBtn.el.hidden = stepIx >= 2;
    makeBtn.disabled = !(stepIx === 1 && picks.length > 0);
    againBtn.el.hidden = stepIx < 2;
    resetBtn.el.hidden = stepIx < 2;

    const noteKey = `${stepIx}|${patient}|${o.ids.join(',')}|${o.auto}|${notice}|${hot}`;
    if (noteKey === lastNoticeKey) return;
    lastNoticeKey = noteKey;

    if (stepIx === 0) {
      if (hot != null) {
        const hm = BY_ID[hot];
        const share = hm.loc === 'T' ? 'all 60 cancer cells' : hm.loc === 'B' ? '33 of 60 cancer cells (Branch B)' : '27 of 60 cancer cells (Branch C)';
        liveNote.innerHTML = `<p class="pv-note__sum">Mutation ${hm.id} (${LOC_NAME[hm.loc]}): carried by ${share}.</p><p>${TXT.s1Note}</p>`;
      } else {
        liveNote.innerHTML = `<p>${TXT.s1Note}</p>`;
      }
    } else if (stepIx === 1) {
      const alertP = notice ? `<p class="pv-note__alert">${notice}</p>` : '';
      liveNote.innerHTML = `${alertP}<p>${TXT.micro}</p>`;
    } else if (stepIx === 2) {
      const autoP = o.auto ? `<p>${TXT.autoNote}</p>` : '';
      liveNote.innerHTML = `${autoP}<p class="pv-note__sum">${o.k} of your ${o.n} ${o.n === 1 ? 'pick' : 'picks'} triggered a T-cell response.</p><p>${TXT.kinder}</p>`;
    } else {
      const msg = o.all ? TXT.all : o.none ? TXT.none : TXT.some(o.cov.B ? 'C' : 'B');
      liveNote.innerHTML = `<p class="pv-note__sum">${msg}</p><p>${TXT.always}</p><p class="pv-note__status">Where things stand: ${STATUS['mrna-vaccine'].text}.</p>`;
    }
  }

  // ---------------------------------------------------------------- stepper (4 steps, verbatim draft captions)
  function resetLayers() {
    if (!V) return;
    const G = V.G;
    F.setAutoAlpha(V.gTumor13, 1);
    F.setAutoAlpha(V.tumorSub, 1);
    F.setAutoAlpha(V.gStep4Tumor, 0);
    F.setAutoAlpha(V.gBench12, 1);
    F.setAutoAlpha(V.gHlaWrap, G.compact || G.tablet ? 0 : 1);
    if (V.gFitWrap) F.setAutoAlpha(V.gFitWrap, 0);
    if (V.thoughtText) F.setAutoAlpha(V.thoughtText, 0);
    F.setAutoAlpha(V.gStep1Sum, 1);
    F.setAutoAlpha(V.gStep2Mrna, 0);
    F.setAutoAlpha(V.anchorKey, 0);
    if (V.changedKey) F.setAutoAlpha(V.changedKey, 1);
    F.setAutoAlpha(V.gBench3, 0);
    F.setAutoAlpha(V.gStep4Ledger, 0);
    V.gTable12Step.setAttribute('transform', `translate(0 ${fx(G.tableY1)})`);
  }

  stepper = ctx.ui.stepper({
    scene: st.root,
    reset() {
      resetLayers();
    },
    steps: [
      // Step 1: Read the tumor (left tree & tumor lead; right grooves/rows context)
      {
        enter(tl) {
          tl.to(V.gTumor13, { autoAlpha: 1, duration: 0.45, ease: F.EASE.fade }, 0);
        },
      },
      // Step 2: Choose up to four (right bench leads; grooves + fit demo + mRNA open; tumor context)
      {
        enter(tl) {
          const G = V.G;
          if (G.compact || G.tablet) {
            F.fade(tl, V.gTumor13, 0, 0, 0.35);
            F.fade(tl, V.gHlaWrap, 1, 0.12, 0.4);
          } else {
            F.fade(tl, V.tumorSub, 0, 0, 0.4);
          }
          F.fade(tl, V.gStep1Sum, 0, 0, 0.3);
          if (V.thoughtText) F.fade(tl, V.thoughtText, 1, 0.15, 0.35);
          if (V.gFitWrap) F.fade(tl, V.gFitWrap, 1, 0.15, 0.4);
          tl.to(V.gTable12Step, { attr: { transform: `translate(0 ${fx(G.tableY2)})` }, duration: 0.55, ease: F.EASE.move }, 0.05);
          F.fade(tl, V.gStep2Mrna, 1, 0.2, 0.4);
          F.fade(tl, V.anchorKey, 1, 0.2, 0.4);
          if (V.changedKey) F.fade(tl, V.changedKey, 0, 0, 0.25);
        },
      },
      // Step 3: Make and test (lipid mRNA -> mature DC -> k of n + tested table + 1/3 vs 1/9 tally)
      {
        enter(tl) {
          const G = V.G;
          F.fade(tl, V.gBench12, 0, 0, 0.3);
          F.fade(tl, V.gBench3, 1, 0.15, 0.45);
        },
      },
      // Step 4: Months later (hero tumor with T cells, bare survivors, regrowing branch + quiet ledger)
      {
        enter(tl) {
          const G = V.G;
          F.fade(tl, V.gBench3, 0, 0, 0.3);
          if (!G.compact && !G.tablet) {
            F.fade(tl, V.gTumor13, 0, 0, 0.3);
          }
          F.fade(tl, V.gStep4Tumor, 1, 0.15, 0.5);
          F.fade(tl, V.gStep4Ledger, 1, 0.2, 0.45);
        },
      },
    ],
    onChange(i) {
      stepIx = i;
      names.hide();
      if (i !== 1) {
        notice = '';
        noticeKind = '';
      }
      if (i !== 0) hot = null;
      applyInteractiveState({ animateRank: false });
      const o = computeOutcome(patient, picks);
      if (i === 2) ctx.announce(`${o.k} of ${o.n} ${o.n === 1 ? 'pick' : 'picks'} triggered a T-cell response.`);
      if (i === 3) ctx.announce(o.all ? TXT.all : o.none ? TXT.none : TXT.some(o.cov.B ? 'C' : 'B'));
      names.syncAfter(stepper);
    },
  });

  return {
    destroy() {
      V?.ctxTumor?.cancel();
      V?.ahead?.cancel();
      trackHandle.stop();
      names.hide();
    },
  };
}
