// Focus kit · palette separation checks on the kit's own tokens. No DOM: it runs in the roster page
// (_focus-roster.html) and from node:
//   node -e "import('./assets/js/focus/dev/palcheck.js').then((m) => m.printReport())"
// Checks:
//   C1 an anchor's rim against the stage stock >= 3:1
//   C2 pairs that share a scene: OKLab dE >= 0.10 on the better of body / nucleus (anchor) / rim
//   C3 the same pairs under deuteranopia and protanopia (Machado 2009, severity 1): dE >= 0.05
//   C4 pairs within a family: dE >= 0.08 (kill set 0.10, warm run 0.12)
// Beside the tumour's scene there are five of cell anchors (C2/C3) and three of molecular roles (C3/C4 on
// ROLE { lit, sh, line }, for the roles in NEW_ROLES).
// T2/T3: C2 and C3 on the fills cells are drawn in, tone(k, emph) { lit, nuc, line }, at subject and at
// context emphasis, for the cells of each scene (tonecheck(); it takes any tone function, so two token
// sets can be compared).
// DNA (dna.js): C2 and C3 on tile tones { lit, sh, line }. One scene holds the tones that share a row
// of letters or a gene row, every pair; the other sets the default strand bar, DNA.strand, against
// segmentTone(k) of every palette anchor at each emphasis.
// Hero grounds (hero.js): G1, every cell a hero draws, in a hero's own tone (HERO.tone), against each ground, HERO.ground's
// warm, cool and deep: the better of its body, nucleus and line must stand dE >= 0.10 off the ground
// (0.05 under CVD), or the cell has no edge there. A ground is chosen for its subject (warm under a cool
// subject, cool under a warm or pale one), so a cell that fails on one ground is listed for it, not
// failed: the list says which ground not to put it on. G2, the plain text ink on each ground, >= 7:1.
// Named properties (namedcheck(); listed apart from the counts above, which they do not enter):
//   V1 PD-1 and PD-L1 stay apart in greyscale: their washes differ by at least 0.15 in OKLab lightness
//   V2 the T-cell blues lie between a violet blue and a greenish one: OKLab hue from -116 to -96 degrees
//   V3 CD3 is pale: lightness at least 0.82, chroma at most 0.03, and lighter than both receptor chains
//   V4 a cell's name colour, tone(k).text, is at least 4.6:1 on the plate, for every entity
//   V5 a killer T cell and a cancer cell stay apart for colour-blind readers: dE at least 0.10 at subject and
//      0.08 at context under deuteranopia and protanopia (twice and 1.6 times the general floor of C3)
//   V6 the value rule: from subject to context to faint a cell's nucleus and its pen line each get lighter
//   V7 its step: from subject to context a nucleus gets lighter by at least 0.15 in OKLab, so that the subject of a
//      trio can be pointed to in greyscale (the red cell and the platelet have no nucleus and are left out)
//   V8 the subclones of a tumour (cells.js CLONE) stay within the cancer cell's hue family: every one nearer to it than to
//      any other cell a tumour holds
import { PALETTE, ROLE, MOL, CELL, INK, ramp, mix, oklab, hexToRgb, rgbToHex, contrast, tone } from '../tokens.js';
import { DNA, segmentTone } from '../dna.js';
import { HERO } from '../hero.js';
import { CLONE, cloneTone } from '../cells.js';

const STAGE = '#F8F4EA';
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const unlin = (c) => { c = Math.min(1, Math.max(0, c)); return 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055); };
const MACHADO = {
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
};
export function cvd(hex, kind) {
  const v = hexToRgb(hex).map(lin), M = MACHADO[kind];
  return rgbToHex(M.map((row) => unlin(row[0] * v[0] + row[1] * v[1] + row[2] * v[2])));
}
export const dE = (a, b) => { const A = oklab(a), B = oklab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };

// the entities palcheck.py scores, keyed as there (splinter: the kit draws it from the payload anchor)
const ANCHORS = { ...PALETTE, foreignPeptide: PALETTE.foreignPeptide, pdl1: mix(PALETTE.inhibitory, '#FFFFFF', 0.32), splinter: PALETTE.payload };
const tones = (k) => { const R = ramp(ANCHORS[k]); return [R.body, ANCHORS[k].toUpperCase(), R.rim]; };

const TME = ['cancer', 'cd8', 'treg', 'm2', 'mdsc', 'dendritic', 'fibroblast', 'endothelium', 'rbc', 'inhibitory', 'pdl1', 'foreignPeptide', 'mhc', 'bCell'];
const FAMILIES = {
  lymphoid: ['cd8', 'cd4', 'treg', 'bCell', 'nk'],
  myeloid: ['m1', 'm2', 'dendritic', 'neutrophil', 'mdsc', 'mast'],
  'warm reds': ['virus', 'inhibitory', 'rbc', 'm1', 'm2', 'nk', 'neutrophil', 'cancer'],
  molecules: ['mhc', 'selfPeptide', 'foreignPeptide', 'inhibitory', 'activating', 'bCell', 'antigen', 'b7', 'pdl1'],
  body: ['healthy', 'cancer', 'fibroblast', 'endothelium', 'rbc', 'platelet'],
  'warm run': ['m1', 'm2', 'cancer', 'virus', 'rbc'],
  lilacs: ['treg', 'mast', 'platelet', 'antigen', 'pdl1'],
  kill: ['cd8', 'cytotoxic', 'cancer', 'inhibitory', 'foreignPeptide', 'mhc', 'activating', 'healthy', 'pdl1'],
};
const FAMILY_MIN = { 'warm run': 0.12, kill: 0.10 };
// scenes the roster's new cells live in (C2 and C3, like the tumour scene). These pair anchors the
// palette test fitted but never scored together: their fails are reported, not fixed here.
const SCENES = {
  'inflammation (ch02)': ['neutrophil', 'm1', 'mast', 'mastGranule', 'bacteria', 'rbc', 'endothelium', 'healthy', 'platelet', 'splinter', 'danger', 'fibroblast'],
  'NK and missing self (ch02)': ['nk', 'healthy', 'cancer', 'virus', 'mhc', 'danger', 'activating', 'inhibitory', 'cytotoxic'],
  'B cells and antibodies (ch03)': ['bCell', 'cd4', 'dendritic', 'virus', 'bacteria', 'm1'],
  'antibody-drug conjugate (ch09)': ['cancer', 'healthy', 'antigen', 'bCell', 'payload', 'linker'],
  'CAR T cells (ch10)': ['cd8', 'cd4', 'cancer', 'healthy', 'antigen', 'bCell', 'linker', 'activating'],
};
// molecular roles by the scenes they share; only pairs with a role the roster added are checked
const ROLE_SCENES = {
  synapse: ['ink', 'tint', 'rcpt', 'corec', 'self', 'pep', 'hot', 'gold', 'pay', 'pdl1', 'brake', 'go', 'plum', 'drug', 'drugL', 'knot', 'cd28', 'b7', 'antigen', 'linker', 'warhead'],
  'B cell': ['ab', 'abL', 'cd79', 'hot', 'self', 'pep', 'gold', 'virus'],
  'danger and stress': ['alarm', 'self', 'pep', 'hot', 'virus', 'pay', 'go', 'brake', 'granM', 'ab', 'abL', 'rcpt'],
};
const NEW_ROLES = new Set(['cd28', 'b7', 'antigen', 'alarm', 'warhead', 'linker', 'cd79', 'virus', 'granM', 'knot']);
// pairs drawn alike on purpose, told apart by something other than colour (listed, not failed)
const SAME_BY_DESIGN = {
  'go|cd28': 'CD28 is the go co-receptor; its chip carries the sign',
  'hot|virus': 'a virus and its peptides are both what is foreign',
};

function pairDE(A, B, kind = null) {
  const f = kind ? (h) => cvd(h, kind) : (h) => h;
  let m = 0;
  for (let i = 0; i < A.length; i++) m = Math.max(m, dE(f(A[i]), f(B[i])));
  return m;
}
// DNA tiles that share a row: the default strand, ch03-vdj's families at subject (V, D, J; C on the
// stone ramp, paler) and the gold of letters added at a join
const DNA_TILES = {
  strand: DNA.strand, m2: segmentTone('m2'), mdsc: segmentTone('mdsc'), mastGranule: segmentTone('mastGranule'),
  'healthy, paler': segmentTone('healthy', 'subject', { levels: { subject: 0.72 } }), gold: ROLE.gold,
};
const combos = (ks) => { const out = []; for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) out.push([ks[i], ks[j]]); return out; };
const skip = (a, b) => (a === 'inhibitory' && b === 'pdl1') || (a === 'pdl1' && b === 'inhibitory') || ((a === 'virus' && b === 'foreignPeptide') || (a === 'foreignPeptide' && b === 'virus'));

export function palcheck() {
  const T = Object.fromEntries(Object.keys(ANCHORS).map((k) => [k, tones(k)]));
  const fails = [], scenes = {}, families = {};
  for (const k of Object.keys(ANCHORS)) { const c = contrast(T[k][2], STAGE); if (c < 3) fails.push(`C1 rim ${k} ${c.toFixed(2)}:1`); }
  const scene = (name, ks) => {
    let mn = Infinity, mc = Infinity, worst = '', worstC = '';
    for (const [a, b] of combos(ks)) {
      if (skip(a, b)) continue;
      const n = pairDE(T[a], T[b]), d = pairDE(T[a], T[b], 'deutan'), p = pairDE(T[a], T[b], 'protan');
      if (n < mn) { mn = n; worst = `${a}/${b}`; }
      if (Math.min(d, p) < mc) { mc = Math.min(d, p); worstC = `${a}/${b}`; }
      if (n < 0.10) fails.push(`C2 ${name}: ${a}/${b} ${n.toFixed(3)}`);
      if (Math.min(d, p) < 0.05) fails.push(`C3 ${name}: ${a}/${b} deutan ${d.toFixed(3)} protan ${p.toFixed(3)}`);
    }
    scenes[name] = { min: +mn.toFixed(3), minPair: worst, minCvd: +mc.toFixed(3), minCvdPair: worstC };
  };
  scene('tumour (palette test)', TME);
  for (const [name, ks] of Object.entries(SCENES)) scene(name, ks);
  for (const [fam, ks] of Object.entries(FAMILIES)) {
    let mn = Infinity, worst = '';
    for (const [a, b] of combos(ks)) {
      if (skip(a, b)) continue;
      const n = pairDE(T[a], T[b]);
      if (n < mn) { mn = n; worst = `${a}/${b}`; }
      if (n < (FAMILY_MIN[fam] ?? 0.08)) fails.push(`C4 ${fam}: ${a}/${b} ${n.toFixed(3)}`);
    }
    families[fam] = { min: +mn.toFixed(3), minPair: worst };
  }
  // molecular roles: lit / sh / line, plain and under CVD, within each role scene
  const RT = (k) => [ROLE[k].lit, ROLE[k].sh, ROLE[k].line];
  for (const [name, ks] of Object.entries(ROLE_SCENES)) {
    let rmin = Infinity, rminPair = '', rcvd = Infinity, rcvdPair = '';
    const byDesign = [];
    for (const [a, b] of combos(ks)) {
      if (!NEW_ROLES.has(a) && !NEW_ROLES.has(b)) continue;
      const why = SAME_BY_DESIGN[`${a}|${b}`] || SAME_BY_DESIGN[`${b}|${a}`];
      const n = pairDE(RT(a), RT(b)), c = Math.min(pairDE(RT(a), RT(b), 'deutan'), pairDE(RT(a), RT(b), 'protan'));
      if (why) { byDesign.push(`${a}/${b} ${n.toFixed(3)}: ${why}`); continue; }
      if (n < rmin) { rmin = n; rminPair = `${a}/${b}`; }
      if (c < rcvd) { rcvd = c; rcvdPair = `${a}/${b}`; }
      if (n < 0.08) fails.push(`C4 roles, ${name}: ${a}/${b} ${n.toFixed(3)}`);
      if (c < 0.05) fails.push(`C3 roles, ${name}: ${a}/${b} under CVD ${c.toFixed(3)}`);
    }
    families[`roles: ${name}`] = { min: +rmin.toFixed(3), minPair: rminPair, minCvd: +rcvd.toFixed(3), minCvdPair: rcvdPair, byDesign };
  }
  // DNA: tile tones as [lit, sh, line]
  const tileScene = (name, set, pairs) => {
    let mn = Infinity, mc = Infinity, worst = '', worstC = '';
    const tri = (k) => [set[k].lit, set[k].sh, set[k].line];
    for (const [a, b] of pairs) {
      const n = pairDE(tri(a), tri(b)), c = Math.min(pairDE(tri(a), tri(b), 'deutan'), pairDE(tri(a), tri(b), 'protan'));
      if (n < mn) { mn = n; worst = `${a}/${b}`; }
      if (c < mc) { mc = c; worstC = `${a}/${b}`; }
      if (n < 0.10) fails.push(`C2 ${name}: ${a}/${b} ${n.toFixed(3)}`);
      if (c < 0.05) fails.push(`C3 ${name}: ${a}/${b} under CVD ${c.toFixed(3)}`);
    }
    scenes[name] = { min: +mn.toFixed(3), minPair: worst, minCvd: +mc.toFixed(3), minCvdPair: worstC };
  };
  tileScene('DNA tiles in one row (dna.js)', DNA_TILES, combos(Object.keys(DNA_TILES)));
  const every = { strand: DNA.strand };
  for (const k of Object.keys(PALETTE)) for (const emph of Object.keys(DNA.levels)) every[`${k} ${emph}`] = segmentTone(k, emph);
  tileScene('DNA.strand against every anchor (dna.js)', every, Object.keys(every).slice(1).map((k) => ['strand', k]));
  return { fails, scenes, families, tones: tonecheck(), grounds: groundcheck(fails), named: namedcheck() };
}

// the cells the heroes draw in full colour (hero.js, HERO.R)
const HERO_CELLS = ['cd8', 'cd4', 'treg', 'bCell', 'nk', 'healthy', 'cancer', 'm1', 'm2', 'dendritic', 'neutrophil', 'mast', 'fibroblast', 'bacteria', 'virus'];
/** G1 and G2 on HERO.ground: per ground, the cell nearest to it and the cells that do not stand off it */
export function groundcheck(fails = []) {
  const out = {};
  for (const [name, ground] of Object.entries(HERO.ground)) {
    let mn = Infinity, mc = Infinity, worst = '', worstC = '';
    const near = [];
    for (const k of HERO_CELLS) {
      const t = HERO.tone(k), A = [t.lit, t.nuc, t.line], B = [ground, ground, ground];
      const n = pairDE(A, B), c = Math.min(pairDE(A, B, 'deutan'), pairDE(A, B, 'protan'));
      if (n < mn) { mn = n; worst = k; }
      if (c < mc) { mc = c; worstC = k; }
      if (n < 0.10 || c < 0.05) near.push(`${k} ${n.toFixed(3)} (CVD ${c.toFixed(3)})`);
    }
    // the body alone: a cell whose fill is the ground's reads as a hole in it, whatever its line
    const flat = HERO_CELLS.filter((k) => dE(HERO.tone(k).lit, ground) < 0.05);
    const text = contrast(HERO.text[name], ground);
    if (text < 7) fails.push(`G2 hero ground ${name}: text ink ${text.toFixed(2)}:1`);
    out[name] = { ground, min: +mn.toFixed(3), minCell: worst, minCvd: +mc.toFixed(3), minCvdCell: worstC, near, flat, text: +text.toFixed(2) };
  }
  return out;
}

// the cells of each scene that are drawn with tone() (molecules and signs are left out), and the cells of
// the two figures that gather the most kinds
const CELLS = new Set(['healthy', 'cancer', 'cd8', 'cd4', 'treg', 'bCell', 'nk', 'm1', 'm2', 'dendritic', 'neutrophil', 'mast', 'mdsc', 'fibroblast', 'endothelium', 'rbc', 'platelet', 'bacteria', 'virus']);
const TONE_SCENES = {
  ...Object.fromEntries([['tumour (palette test)', TME], ...Object.entries(SCENES)].map(([k, ks]) => [k, ks.filter((x) => CELLS.has(x))])),
  'whole team (ch05)': ['healthy', 'virus', 'm1', 'nk', 'dendritic', 'cd4', 'cd8', 'bCell', 'endothelium', 'rbc'],
  'brakes (ch05)': ['cd8', 'cd4', 'treg', 'dendritic', 'healthy'],
};
/** T2/T3 on tone(k, emph) { lit, nuc, line } for every scene, at subject and at context */
export function tonecheck(toneFn = tone) {
  const fails = { subject: [], context: [] }, scenes = {};
  for (const emph of ['subject', 'context']) {
    const T = (k) => { const t = toneFn(k, emph); return [t.lit, t.nuc, t.line]; };
    for (const [name, ks] of Object.entries(TONE_SCENES)) {
      let mn = Infinity, mc = Infinity, worst = '', worstC = '';
      for (const [a, b] of combos(ks)) {
        const n = pairDE(T(a), T(b)), c = Math.min(pairDE(T(a), T(b), 'deutan'), pairDE(T(a), T(b), 'protan'));
        if (n < mn) { mn = n; worst = `${a}/${b}`; }
        if (c < mc) { mc = c; worstC = `${a}/${b}`; }
        if (n < 0.10) fails[emph].push(`T2 ${emph}, ${name}: ${a}/${b} ${n.toFixed(3)}`);
        if (c < 0.05) fails[emph].push(`T3 ${emph}, ${name}: ${a}/${b} under CVD ${c.toFixed(3)}`);
      }
      scenes[`${emph}, ${name}`] = { min: +mn.toFixed(3), minPair: worst, minCvd: +mc.toFixed(3), minCvdPair: worstC };
    }
  }
  return { fails, scenes };
}

const hueOf = (hex) => { const [, a, b] = oklab(hex); return (Math.atan2(b, a) * 180) / Math.PI; };
const chromaOf = (hex) => { const [, a, b] = oklab(hex); return Math.hypot(a, b); };
/** V1 to V8 on the kit's own tokens → { fails: [...], lines: [what was measured, one line a check] } */
export function namedcheck(toneFn = tone) {
  const fails = [], lines = [], L = (hex) => oklab(hex)[0];
  const say = (ok, id, text) => { lines.push(`${id} ${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) fails.push(`${id} ${text}`); };
  const dL = Math.abs(L(MOL.pd1.base) - L(MOL.pdl1.base));
  say(dL >= 0.15, 'V1', `PD-1 ${MOL.pd1.base} L ${L(MOL.pd1.base).toFixed(2)}, PD-L1 ${MOL.pdl1.base} L ${L(MOL.pdl1.base).toFixed(2)}: apart by ${dL.toFixed(2)}`);
  const blues = { 'killer cytoplasm': CELL.killer.cyt.base, 'killer nucleus': CELL.killer.nuc.base, 'helper cytoplasm': CELL.helper.cyt.base, 'helper nucleus': CELL.helper.nuc.base, 'thymocyte cytoplasm': CELL.thymocyte.cyt.base, 'thymocyte nucleus': CELL.thymocyte.nuc.base, 'TCR alpha': MOL.tcra.base, 'TCR beta': MOL.tcrb.base, 'PD-1': MOL.pd1.base, CD4: MOL.cd4.base, 'lymph node': PALETTE.lymph };
  const off = Object.entries(blues).filter(([, h]) => { const d = hueOf(h); return d < -116 || d > -96; }).map(([k, h]) => `${k} ${hueOf(h).toFixed(0)}`);
  const hs = Object.values(blues).map(hueOf);
  say(!off.length, 'V2', `T-cell blues: hue ${Math.min(...hs).toFixed(0)} to ${Math.max(...hs).toFixed(0)} degrees${off.length ? `; outside -116..-96: ${off.join(', ')}` : ''}`);
  const cd3 = MOL.cd3.base;
  say(L(cd3) >= 0.82 && chromaOf(cd3) <= 0.03 && L(cd3) > L(MOL.tcra.base) && L(cd3) > L(MOL.tcrb.base), 'V3', `CD3 ${cd3}: L ${L(cd3).toFixed(2)}, chroma ${chromaOf(cd3).toFixed(3)}; TCR alpha L ${L(MOL.tcra.base).toFixed(2)}, beta L ${L(MOL.tcrb.base).toFixed(2)}`);
  const keys = [...Object.keys(PALETTE), 'thymocyte', 'exhausted', 'plasma', 'epithelium', 'macrophage', 'tam', 'dc', 'self', 'killer', 'helper', 'regulatory', 'splinter'];
  const low = keys.map((k) => [k, contrast(toneFn(k, 'subject').text, INK.plate)]).filter(([, c]) => c < 4.6);
  const minText = Math.min(...keys.map((k) => contrast(toneFn(k, 'subject').text, INK.plate)));
  say(!low.length, 'V4', `name colours on the plate: lowest ${minText.toFixed(2)}:1 over ${keys.length} entities${low.length ? `; under 4.6: ${low.map(([k, c]) => `${k} ${c.toFixed(2)}`).join(', ')}` : ''}`);
  const tri = (k, e) => { const t = toneFn(k, e); return [t.lit, t.nuc, t.line]; };
  for (const [emph, floor] of [['subject', 0.10], ['context', 0.08]]) {
    const A = tri('cd8', emph), B = tri('cancer', emph), d = pairDE(A, B, 'deutan'), p = pairDE(A, B, 'protan');
    say(d >= floor && p >= floor, 'V5', `killer T cell and cancer cell at ${emph}: deutan ${d.toFixed(3)}, protan ${p.toFixed(3)} (floor ${floor})`);
  }
  const cells = Object.keys(CELL), wrong = [];
  for (const k of cells) {
    const [s, c, f] = ['subject', 'context', 'faint'].map((e) => toneFn(k, e));
    if (!(L(s.nuc) < L(c.nuc) && L(c.nuc) < L(f.nuc))) wrong.push(`${k} nucleus`);
    if (!(L(s.ink) < L(c.ink) && L(c.ink) < L(f.ink))) wrong.push(`${k} line`);
  }
  say(!wrong.length, 'V6', `value rule over ${cells.length} cells: nucleus and pen line lighter at each step${wrong.length ? `; not so: ${wrong.join(', ')}` : ''}`);
  const steps = cells.filter((k) => k !== 'rbc' && k !== 'platelet').map((k) => [k, L(toneFn(k, 'context').nuc) - L(toneFn(k, 'subject').nuc)]), short = steps.filter(([, d]) => d < 0.145);
  const least = steps.reduce((a, b) => (b[1] < a[1] ? b : a));
  say(!short.length, 'V7', `nucleus step from subject to context: least ${least[1].toFixed(2)} (${least[0]})${short.length ? `; under 0.15: ${short.map(([k]) => k).join(', ')}` : ''}`);
  const others = ['cd8', 'cd4', 'treg', 'healthy', 'm2', 'mdsc', 'dendritic', 'fibroblast'], strays = [];
  let far = 0;
  CLONE.forEach((c, i) => {
    const t = cloneTone(i), A = [t.lit, t.nuc, t.line], own = pairDE(A, tri('cancer', 'subject')), near = Math.min(...others.map((k) => pairDE(A, tri(k, 'subject'))));
    far = Math.max(far, own);
    if (own >= near) strays.push(`clone ${i}`);
  });
  say(!strays.length, 'V8', `subclones within the cancer cell's family: farthest dE ${far.toFixed(3)}${strays.length ? `; nearer another cell: ${strays.join(', ')}` : ''}`);
  return { fails, lines };
}

export function printReport() {
  const r = palcheck();
  const lines = [];
  for (const [k, v] of Object.entries(r.scenes)) lines.push(`scene  ${k}: min dE ${v.min} (${v.minPair}), under CVD ${v.minCvd} (${v.minCvdPair})`);
  for (const [k, v] of Object.entries(r.families)) lines.push(`family ${k}: min dE ${v.min} (${v.minPair})${v.minCvd != null ? `, under CVD ${v.minCvd} (${v.minCvdPair})` : ''}`);
  for (const v of Object.values(r.families)) for (const b of v.byDesign || []) lines.push(`  same by design: ${b}`);
  for (const [k, v] of Object.entries(r.grounds)) {
    lines.push(`ground ${k} ${v.ground}: nearest cell ${v.minCell} dE ${v.min}, under CVD ${v.minCvdCell} ${v.minCvd}; text ink ${v.text}:1`);
    if (v.near.length) lines.push(`  no edge on it: ${v.near.join(', ')}`);
    if (v.flat.length) lines.push(`  body the ground's colour (lift() it, or take the other ground): ${v.flat.join(', ')}`);
  }
  lines.push(`${r.fails.length} fails`);
  for (const f of r.fails) lines.push(`  ${f}`);
  const t = r.tones;
  for (const [k, v] of Object.entries(t.scenes)) lines.push(`tones  ${k}: min dE ${v.min} (${v.minPair}), under CVD ${v.minCvd} (${v.minCvdPair})`);
  for (const emph of ['subject', 'context']) {
    lines.push(`${t.fails[emph].length} tone fails at ${emph}`);
    for (const f of t.fails[emph]) lines.push(`  ${f}`);
  }
  lines.push(`${r.named.fails.length} named properties not met`);
  for (const l of r.named.lines) lines.push(`  ${l}`);
  console.log(lines.join('\n'));
  return r;
}
