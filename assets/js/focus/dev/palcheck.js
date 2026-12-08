// Focus kit · palette separation checks: a port of explorations/round6/palette-test/tools/palcheck.py
// (the "new" arm) run on the kit's own tokens, plus the sets the roster added. No DOM: it runs in the
// roster page (_focus-roster.html) and from node:
//   node -e "import('./assets/js/focus/dev/palcheck.js').then((m) => m.printReport())"
// Checks, thresholds as in palcheck.py:
//   C1 an anchor's rim against the stage stock >= 3:1
//   C2 pairs that share a scene: OKLab dE >= 0.10 on the better of body / nucleus (anchor) / rim
//   C3 the same pairs under deuteranopia and protanopia (Machado 2009, severity 1): dE >= 0.05
//   C4 pairs within a family: dE >= 0.08 (kill set 0.10, warm run 0.12)
// The roster adds five scenes of cell anchors (C2/C3) and three scenes of molecular roles (C3/C4 on
// ROLE { lit, sh, line }) for the roles it introduced.
// T2/T3: C2 and C3 on the fills cells are drawn in, tone(k, emph) { lit, nuc, line }, at subject and at
// context emphasis, for the cells of each scene (tonecheck(); it takes any tone function, so two token
// sets can be compared).
// DNA (dna.js): C2 and C3 on tile tones { lit, sh, line }. One scene holds the tones that share a row
// of letters or a gene row, every pair; the other sets the default strand bar, DNA.strand, against
// segmentTone(k) of every palette anchor at each emphasis.
// Hero grounds (hero.js): G1, every cell a hero draws, at subject, against each ground, HERO.ground's
// warm, cool and deep: the better of its body, nucleus and line must stand dE >= 0.10 off the ground
// (0.05 under CVD), or the cell has no edge there. A ground is chosen for its subject (warm under a cool
// subject, cool under a warm or pale one), so a cell that fails on one ground is listed for it, not
// failed: the list says which ground not to put it on. G2, the plain text ink on each ground, >= 7:1.
import { PALETTE, ROLE, ramp, mix, oklab, hexToRgb, rgbToHex, contrast, tone } from '../tokens.js';
import { DNA, segmentTone } from '../dna.js';
import { HERO } from '../hero.js';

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
  return { fails, scenes, families, tones: tonecheck(), grounds: groundcheck(fails) };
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
      const t = tone(k, 'subject'), A = [t.lit, t.nuc, t.line], B = [ground, ground, ground];
      const n = pairDE(A, B), c = Math.min(pairDE(A, B, 'deutan'), pairDE(A, B, 'protan'));
      if (n < mn) { mn = n; worst = k; }
      if (c < mc) { mc = c; worstC = k; }
      if (n < 0.10 || c < 0.05) near.push(`${k} ${n.toFixed(3)} (CVD ${c.toFixed(3)})`);
    }
    // the body alone: a cell whose fill is the ground's reads as a hole in it, whatever its line
    const flat = HERO_CELLS.filter((k) => dE(tone(k, 'subject').lit, ground) < 0.05);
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
  console.log(lines.join('\n'));
  return r;
}
