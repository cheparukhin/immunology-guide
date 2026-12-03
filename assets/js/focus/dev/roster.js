// _focus-roster.html: every entity the Focus kit draws, at subject, context and faint emphasis.
// ?labels=0 draws the same tiles numbered and unlabelled (for a blind naming test); window.__roster
// holds the number → name key, the label audit and the palette checks for the shot script.
// Imports the kit's modules directly (not index.js), so new factories show here before index.js exports them.
import { el, g, circleD, spline } from '../svg.js';
import { INK, EMPH, tone, membraneTone } from '../tokens.js';
import { membrane, cellBody, solid } from '../glyphs.js';
import * as C from '../cells.js';
import * as M from '../molecules.js';
import * as K from '../marks.js';
import * as P from '../pathogens.js';
import * as O from '../organelles.js';
import * as PL from '../places.js';
import { text, badge } from '../labels.js';
import { audit } from '../audit.js';
import { fontsReady } from '../stage.js';
import { palcheck } from './palcheck.js';

const LABELS = new URLSearchParams(location.search).get('labels') !== '0';
const SW = 100, GAP = 6, PAD = 10, HEAD = 50;
const W = 2 * PAD + 3 * SW + 2 * GAP;
const EMPHS = ['subject', 'context', 'faint'];
const SYN_TH = 2.2;

// ------------------------------------------------------------------ helpers for the slots
/** a membrane across the slot at molecular scale (the cell below), returning the foot y (its outer face) */
function memb(p, x0, yFace, s, host, emph) {
  const th = SYN_TH * s;
  membrane(clipped(p, x0 + 4, yFace - th, SW - 8, 3 * th), x0, x0 + SW, yFace + th / 2, th, membraneTone(host, emph));
  return yFace;
}
/** a background group clipped to a box (left out of the slot check) */
let clipN = 0;
function clipped(p, x, y, w, h) {
  const id = `roster-clip-${++clipN}`;
  const cp = el('clipPath', { id }, p);
  el('rect', { x, y, width: w, height: h }, cp);
  return g(p, { 'clip-path': `url(#${id})`, 'data-bg': '' });
}
/** a large host cell whose upper arc shows at the slot's foot; pins go on its edge */
function hostArc(p, x0, y0, h, host, emph, { R = 64, top = 46 } = {}) {
  const cx = x0 + SW / 2, cy = y0 + top + R;
  const inner = clipped(p, x0, y0, SW, h);
  cellBody(inner, circleD(cx, cy, R), tone(host, emph), { size: 2 * R, lw: 2.2 });
  return (deg, out = 0) => [cx + Math.cos((deg * Math.PI) / 180) * (R + out), cy + Math.sin((deg * Math.PI) / 180) * (R + out), deg];
}
const faded = (p, emph) => g(p, emph === 'subject' ? {} : { opacity: EMPH[emph] });
const pins3 = (p, edge, fn, degs = [-124, -90, -56]) => degs.forEach((d) => { const [x, y, a] = edge(d); fn(p, x, y, a); });

// ------------------------------------------------------------------ the roster
// draw(p, emph, cx, cy, box) with box = { x0, y0, h }
const SECTIONS = [
  ['Cells', [
    ['Killer T cell', "killerT()", 100, (p, e, x, y) => C.killerT(p, { x, y, r: 26, emph: e })],
    ['Helper T cell', "helperT()", 100, (p, e, x, y) => C.helperT(p, { x, y, r: 26, emph: e })],
    ['Regulatory T cell', "regT()", 100, (p, e, x, y) => C.regT(p, { x, y, r: 26, emph: e })],
    ['Naive T cell', "tCell({ state: 'naive' })", 100, (p, e, x, y) => C.tCell(p, { x, y, r: 26, state: 'naive', emph: e })],
    ['Activated T cell', "tCell({ state: 'activated' })", 100, (p, e, x, y) => C.tCell(p, { x: x + 3, y: y + 3, r: 23, state: 'activated', polarity: -35, emph: e })],
    ['Memory T cell', "tCell({ state: 'memory' })", 100, (p, e, x, y) => C.tCell(p, { x, y, r: 26, state: 'memory', emph: e })],
    ['Exhausted T cell', "tCell({ state: 'exhausted' })", 100, (p, e, x, y) => C.tCell(p, { x, y, r: 26, state: 'exhausted', emph: e })],
    ['Dividing T cell', "tCell({ state: 'dividing' })", 100, (p, e, x, y) => C.tCell(p, { x, y, r: 26, state: 'dividing', ang: -30, emph: e })],
    ['CAR T cell', "carT()", 100, (p, e, x, y) => C.carT(p, { x, y, r: 26, emph: e })],
    ['Thymocyte (developing T cell)', "thymocyte({ pins: true })", 100, (p, e, x, y) => C.thymocyte(p, { x, y, r: 28, pins: true, emph: e })],
    ['Dying thymocyte', "thymocyte({ state: 'dying' })", 100, (p, e, x, y) => C.thymocyte(p, { x, y, r: 28, state: 'dying', emph: e })],
    ['B cell', "bCell()", 100, (p, e, x, y) => C.bCell(p, { x, y, r: 26, emph: e })],
    ['Memory B cell', "bCell({ state: 'memory' })", 100, (p, e, x, y) => C.bCell(p, { x, y, r: 26, state: 'memory', emph: e })],
    ['Dividing B cell', "bCell({ state: 'dividing' })", 100, (p, e, x, y) => C.bCell(p, { x, y, r: 26, state: 'dividing', ang: -30, emph: e })],
    ['Plasma cell', "plasmaCell()", 100, (p, e, x, y) => C.plasmaCell(p, { x: x + 4, y, r: 28, ang: 200, emph: e })],
    ['NK cell', "nkCell()", 100, (p, e, x, y) => C.nkCell(p, { x, y, r: 30, emph: e })],
    ['Macrophage', "macrophage()", 100, (p, e, x, y) => C.macrophage(p, { x, y, r: 34, emph: e })],
    ['Macrophage that has engulfed a dead cell', "macrophage({ engulfed: true })", 100, (p, e, x, y) => C.macrophage(p, { x, y, r: 34, engulfed: true, emph: e })],
    ['Macrophage with a small engulfed fragment', "macrophage({ engulfed: { deg } })", 100, (p, e, x, y) => C.macrophage(p, { x, y, r: 34, engulfed: { deg: 20, size: 0.18 }, emph: e })],
    ['Apoptotic body (a dead cell’s fragment)', "apoptoticBody()", 100, (p, e, x, y) => { C.apoptoticBody(p, { x: x - 14, y: y - 10, r: 18, seed: 2, emph: e }); C.apoptoticBody(p, { x: x + 20, y: y + 18, r: 13, seed: 4, chromatin: 2, emph: e }); }],
    ['Tumor-associated macrophage', "tam()", 100, (p, e, x, y) => C.tam(p, { x, y, r: 33, seed: 4, emph: e })],
    ['Dendritic cell', "dendritic({ pins: true })", 100, (p, e, x, y) => C.dendritic(p, { x, y, r: 20, pins: true, emph: e })],
    ['Immature dendritic cell', "dendritic({ state: 'immature' })", 100, (p, e, x, y) => C.dendritic(p, { x, y, r: 26, state: 'immature', emph: e })],
    ['Neutrophil', "neutrophil()", 100, (p, e, x, y) => C.neutrophil(p, { x, y, r: 30, emph: e })],
    ['Crawling neutrophil', "neutrophil({ state: 'crawling' })", 100, (p, e, x, y) => C.neutrophil(p, { x: x - 6, y, r: 27, state: 'crawling', polarity: 0, emph: e })],
    ['MDSC (myeloid-derived suppressor cell)', "mdsc()", 100, (p, e, x, y) => C.mdsc(p, { x, y, r: 26, emph: e })],
    ['Mast cell', "mastCell()", 100, (p, e, x, y) => C.mastCell(p, { x, y, r: 30, emph: e })],
    ['Healthy body cell', "healthyCell({ mhc: 6 })", 100, (p, e, x, y) => C.healthyCell(p, { x, y, r: 32, mhc: 6, emph: e })],
    ['Infected cell', "healthyCell({ state: 'infected' })", 100, (p, e, x, y) => C.healthyCell(p, { x, y, r: 32, state: 'infected', mhc: 6, emph: e })],
    ['Stressed cell', "healthyCell({ state: 'stressed' })", 100, (p, e, x, y) => C.healthyCell(p, { x, y, r: 32, state: 'stressed', mhc: 6, emph: e })],
    ['Dying body cell (apoptosis)', "healthyCell({ state: 'apoptotic' })", 100, (p, e, x, y) => C.healthyCell(p, { x, y, r: 34, state: 'apoptotic', emph: e })],
    ['Cancer cell', "cancerCell()", 100, (p, e, x, y) => C.cancerCell(p, { x, y, r: 36, seed: 3, emph: e })],
    ['Cancer cell showing neoantigens', "cancerCell({ mhc: 6 })", 100, (p, e, x, y) => C.cancerCell(p, { x, y, r: 32, seed: 5, mhc: 6, emph: e })],
    ['Dividing cancer cell', "cancerCell({ state: 'dividing' })", 100, (p, e, x, y) => C.cancerCell(p, { x, y, r: 36, seed: 7, state: 'dividing', emph: e })],
    ['Dying cancer cell (apoptosis)', "cancerCell({ state: 'apoptotic' })", 100, (p, e, x, y) => C.cancerCell(p, { x, y, r: 38, seed: 2, state: 'apoptotic', emph: e })],
    ['Fibroblast', "fibroblast()", 100, (p, e, x, y) => C.fibroblast(p, { x, y, len: 88, w: 18, ang: -20, emph: e })],
    ['Red blood cell', "redBloodCell({ view: 'face' | 'side' })", 100, (p, e, x, y) => { C.redBloodCell(p, { x: x - 14, y: y - 12, r: 22, emph: e }); C.redBloodCell(p, { x: x + 18, y: y + 30, r: 22, view: 'side', ang: -8, emph: e }); }],
    ['Platelet', "platelet()", 100, (p, e, x, y) => { for (const [dx, dy, s] of [[-18, -14, 1], [16, -4, 2], [-4, 20, 3]]) C.platelet(p, { x: x + dx, y: y + dy, r: 11, seed: s, emph: e }); }],
    ['Blood vessel in cross-section', "vessel()", 100, (p, e, x, y) => C.vessel(p, { x, y, rx: 46, ry: 38, wall: 11, rbc: 3, emph: e })],
    ['Cortical thymic epithelial cell', "corticalEpi()", 100, (p, e, x, y) => C.corticalEpi(p, { x, y, r: 15, reach: 22, arms: 4, ang: -30, emph: e })],
    ['Medullary thymic epithelial cell', "medullaryEpi()", 100, (p, e, x, y) => C.medullaryEpi(p, { x, y, rx: 40, ry: 31, aireR: 3, emph: e, pins: [-150, -110, -70, -30, 30, 70, 110, 150].map((deg, i) => ({ deg, role: i === 2 ? 'hot' : 'pep', len: 4.5, r: 2.8 })) })],
  ]],
  ['Pathogens and foreign bodies', [
    ['Bacterium', "bacterium()", 100, (p, e, x, y) => P.bacterium(p, { x: x + 10, y, len: 54, w: 20, ang: -20, emph: e })],
    ['Virus', "virus()", 100, (p, e, x, y) => P.virus(p, { x, y, r: 22, emph: e })],
    ['Splinter', "splinter()", 100, (p, e, x, y) => P.splinter(p, { x, y, len: 84, w: 15, ang: -24, emph: e })],
  ]],
  ['Places', [
    ['Lymph node', "lymphNode({ follicles })", 100, (p, e, x, y) => PL.lymphNode(p, { cx: x, cy: y, rx: 46, ry: 40, lw: 1.6, follicles: [-150, -105, -60], emph: e })],
    ['Inside a lymph node', "lymphNodeInterior()", 100, (p, e, x, y) => PL.lymphNodeInterior(faded(p, e), { x: x - 46, y: y - 44, w: 92, h: 88, rx: 10 })],
    ['Lymph node, as a place sign', "lymphNodeIcon({ on })", 70, (p, e, x, y) => PL.lymphNodeIcon(p, { x, y, on: e !== 'faint' })],
    ['Lymph node sign with T cells', "lymphNodeIcon({ dc: false, cells: 3 })", 70, (p, e, x, y) => PL.lymphNodeIcon(p, { x, y, rx: 26, ry: 17, dc: false, cells: 3, on: e !== 'faint' })],
    ['Lymph vessel along its length', "vesselAlong({ kind: 'lymph' })", 100, (p, e, x, y) => PL.vesselAlong(p, { c: spline([[x - 44, y - 30], [x - 6, y - 6], [x + 10, y + 24], [x + 44, y + 36]]), w: 24, kind: 'lymph', valves: [0.55], blind: true, emph: e })],
    ['Blood vessel along its length', "vesselAlong({ kind: 'blood' })", 100, (p, e, x, y) => PL.vesselAlong(p, { c: spline([[x - 34, y + 24], [x - 8, y + 4], [x + 14, y - 6], [x + 34, y - 26]]), w: 26, kind: 'blood', rbc: [0.3, 0.7], emph: e })],
  ]],
  ['Compartments inside a cell', [
    ['Endosome (swallowed material)', "endosome()", 100, (p, e, x, y) => O.endosome(p, { x, y, r: 30, cargo: 5, tagged: 2, emph: e })],
    ['Lysosome', "lysosome()", 100, (p, e, x, y) => O.lysosome(p, { x, y, r: 16, emph: e })],
    ['Endoplasmic reticulum', "er()", 100, (p, e, x, y) => O.er(p, { x, y, w: 90, h: 66, sacs: 3, emph: e })],
  ]],
  ['Molecules, at molecular scale', [
    ['T-cell receptor with CD3', "tcr()", 120, (p, e, x, y, b) => M.tcr(p, { x, y: memb(p, b.x0, b.y0 + b.h - 32, 6.2, 'cd8', e), s: 6.2, dir: -1, emph: e })],
    ['B-cell receptor', "bcr()", 120, (p, e, x, y, b) => M.bcr(p, { x, y: memb(p, b.x0, b.y0 + b.h - 28, 5.4, 'bCell', e), s: 5.4, dir: -1, emph: e })],
    ['MHC class I with a self peptide', "mhc1({ peptide: 'self' })", 100, (p, e, x, y, b) => M.mhc1(p, { x: x + 4, y: memb(p, b.x0, b.y0 + b.h - 26, 7.2, 'healthy', e), s: 7.2, dir: -1, peptide: 'self', emph: e })],
    ['MHC class I with a neoantigen', "mhc1({ peptide: 'neo' })", 100, (p, e, x, y, b) => M.mhc1(p, { x: x + 4, y: memb(p, b.x0, b.y0 + b.h - 26, 7.2, 'cancer', e), s: 7.2, dir: -1, peptide: 'neo', emph: e })],
    ['MHC class I with a viral peptide', "mhc1({ peptide: 'foreign' })", 100, (p, e, x, y, b) => M.mhc1(p, { x: x + 4, y: memb(p, b.x0, b.y0 + b.h - 26, 7.2, 'healthy', e), s: 7.2, dir: -1, peptide: 'foreign', emph: e })],
    ['Empty MHC class I (in the ER)', "mhc1({ peptide: 'none' })", 100, (p, e, x, y, b) => M.mhc1(p, { x: x + 4, y: memb(p, b.x0, b.y0 + b.h - 26, 7.2, 'healthy', e), s: 7.2, dir: -1, peptide: 'none', emph: e })],
    ['MHC class II with a foreign peptide', "mhc2({ peptide: 'foreign' })", 100, (p, e, x, y, b) => M.mhc2(p, { x, y: memb(p, b.x0, b.y0 + b.h - 26, 7.2, 'dc', e), s: 7.2, dir: -1, peptide: 'foreign', emph: e })],
    ['CD8 co-receptor', "cd8()", 120, (p, e, x, y, b) => M.cd8(p, { x, y: memb(p, b.x0, b.y0 + b.h - 22, 4.8, 'cd8', e), s: 4.8, dir: -1, emph: e })],
    ['CD4 co-receptor', "cd4({ to })", 120, (p, e, x, y, b) => { const s = 4.8, f = memb(p, b.x0, b.y0 + b.h - 22, s, 'cd4', e); return M.cd4(p, { x: x + 10, y: f, s, dir: -1, to: [x - 16, f - 15 * s], emph: e }); }],
    ['PD-1', "pd1()", 100, (p, e, x, y, b) => M.pd1(p, { x, y: memb(p, b.x0, b.y0 + b.h - 24, 7, 'cd8', e), s: 7, dir: -1, emph: e })],
    ['PD-L1', "pdl1()", 100, (p, e, x, y, b) => M.pdl1(p, { x, y: memb(p, b.x0, b.y0 + b.h - 24, 7, 'cancer', e), s: 7, dir: -1, emph: e })],
    ['CTLA-4', "ctla4()", 100, (p, e, x, y, b) => M.ctla4(p, { x, y: memb(p, b.x0, b.y0 + b.h - 24, 7, 'cd8', e), s: 7, dir: -1, emph: e })],
    ['CD28', "cd28()", 100, (p, e, x, y, b) => M.cd28(p, { x, y: memb(p, b.x0, b.y0 + b.h - 24, 7, 'cd8', e), s: 7, dir: -1, emph: e })],
    ['B7 (CD80 or CD86)', "b7()", 100, (p, e, x, y, b) => M.b7(p, { x, y: memb(p, b.x0, b.y0 + b.h - 24, 7, 'dc', e), s: 7, dir: -1, emph: e })],
    ['Antibody (IgG)', "igg({ variant: 'antibody' })", 100, (p, e, x, y, b) => M.igg(p, { at: [x, b.y0 + 40], s: 8, variant: 'antibody', emph: e })],
    ['Drug antibody', "igg({ variant: 'drug' })", 100, (p, e, x, y, b) => M.igg(p, { at: [x, b.y0 + 40], s: 8, variant: 'drug', emph: e })],
    ['Antibody-drug conjugate', "adc({ dar: 4 })", 100, (p, e, x, y, b) => M.adc(p, { at: [x, b.y0 + 42], s: 7, dar: 4, emph: e })],
    ['CAR (chimeric antigen receptor)', "car()", 140, (p, e, x, y, b) => M.car(p, { x, y: memb(p, b.x0, b.y0 + 58, 5, 'cd8', e), s: 5, dir: -1, emph: e })],
    ['Tumor surface antigen (a CAR target)', "antigen({ shape: 'circle' })", 90, (p, e, x, y, b) => M.antigen(p, { x, y: memb(p, b.x0, b.y0 + b.h - 22, 7, 'cancer', e), s: 7, dir: -1, emph: e })],
    ['T-cell engager (CD3 to a surface protein)', "engager({ top, bot })", 100, (p, e, x, y, b) => M.engager(p, { top: [x, b.y0 + 14], bot: [x, b.y0 + b.h - 14], s: 6.4, emph: e })],
    ['Proteasome', "proteasome()", 110, (p, e, x, y) => M.proteasome(p, { x, y, s: 4.2, emph: e })],
    ['Peptide', "peptide()", 60, (p, e, x, y) => { const q = faded(p, e); M.peptide(q, { x0: x - 40, x1: x + 40, y, r: 4.4, n: 9, kind: 'self' }); }],
    ['Receptor with its matching ligand', "receptor() + ligand()", 100, (p, e, x, y, b) => { const s = 7, f = memb(p, b.x0, b.y0 + b.h - 24, s, 'healthy', e); M.receptor(p, { x, y: f, s, dir: -1, profile: 'notch', emph: e }); M.ligand(p, { x, y: f, s, dir: -1, profile: 'notch', fit: 1, emph: e }); }],
  ]],
  ['Signs at cell scale', [
    ['MHC class I pin, self peptide', "mhcPin({ role: 'pep' })", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'healthy', e); pins3(faded(p, e), ed, (q, px, py, a) => K.mhcPin(q, { x: px, y: py, ang: a, len: 8, r: 4 })); }],
    ['MHC class I pin, neoantigen', "mhcPin({ role: 'hot' })", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cancer', e); pins3(faded(p, e), ed, (q, px, py, a) => K.mhcPin(q, { x: px, y: py, ang: a, len: 8, r: 4, role: 'hot' })); }],
    ['T-cell receptor pin', "tcrPin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cd8', e); pins3(faded(p, e), ed, (q, px, py, a) => K.tcrPin(q, { x: px, y: py, ang: a, len: 11, cup: 5 })); }],
    ['B-cell receptor pin', "bcrPin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'bCell', e); pins3(faded(p, e), ed, (q, px, py, a) => K.bcrPin(q, { x: px, y: py, ang: a, size: 9 })); }],
    ['CAR pin', "carPin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cd8', e); pins3(faded(p, e), ed, (q, px, py, a) => K.carPin(q, { x: px, y: py, ang: a, size: 11 })); }],
    ['PD-1 pin', "pd1Pin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cd8', e); pins3(faded(p, e), ed, (q, px, py, a) => K.pd1Pin(q, { x: px, y: py, ang: a, len: 8, r: 3.4 })); }],
    ['PD-L1 pin', "pdl1Pin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cancer', e); pins3(faded(p, e), ed, (q, px, py, a) => K.pdl1Pin(q, { x: px, y: py, ang: a, len: 10, r: 4 })); }],
    ['B7 pin', "b7Pin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'dc', e); pins3(faded(p, e), ed, (q, px, py, a) => K.b7Pin(q, { x: px, y: py, ang: a, len: 10, r: 4 })); }],
    ['Stress-ligand pin', "stressPin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'healthy', e); pins3(faded(p, e), ed, (q, px, py, a) => K.stressPin(q, { x: px, y: py, ang: a, len: 8, r: 4 })); }],
    ['Surface-antigen pin', "antigenPin({ shape })", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cancer', e); const sh = ['circle', 'diamond', 'square']; let i = 0; pins3(faded(p, e), ed, (q, px, py, a) => K.antigenPin(q, { x: px, y: py, ang: a, len: 8, r: 4.2, shape: sh[i++] })); }],
    ['Drug antibody bound to the cell surface', "yPin({ variant: 'drug' })", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cd8', e); pins3(faded(p, e), ed, (q, px, py, a) => { const h = [px + Math.cos((a * Math.PI) / 180) * 9, py + Math.sin((a * Math.PI) / 180) * 9]; K.yPin(q, { x: h[0], y: h[1], ang: a, size: 9 }); }, [-116, -90, -64]); }],
    ['Activating signal', "chip({ sign: 1 })", 70, (p, e, x, y) => K.chip(faded(p, e), { x, y, r: 15, sign: 1 })],
    ['Inhibitory signal (a brake)', "chip({ sign: -1 })", 70, (p, e, x, y) => K.chip(faded(p, e), { x, y, r: 15, sign: -1 })],
    ['Brake engaged but silent', "chip({ sign: -1, state: 'silent' })", 70, (p, e, x, y) => K.chip(faded(p, e), { x, y, r: 15, sign: -1, state: 'silent' })],
    ['No signal (blocked)', "chip({ state: 'off' })", 70, (p, e, x, y) => K.chip(faded(p, e), { x, y, r: 15, sign: -1, state: 'off' })],
    ['Engaged, unsigned (CTLA-4 holding B7)', "chip({ sign: 0, state: 'silent' })", 70, (p, e, x, y) => K.chip(faded(p, e), { x, y, r: 15, sign: 0, state: 'silent' })],
    ['TOX (the exhausted family)', "toxMark({ x, y, r })", 80, (p, e, x, y) => { const c = C.tCell(p, { x, y, r: 26, state: 'resting', granules: false, emph: e }); K.toxMark(faded(p, e), { x: c.at.nucleus[0], y: c.at.nucleus[1], r: 26 }); }],
    ['TCF1 (the stem-like reserve)', "tcf1Mark({ x, y, r })", 80, (p, e, x, y) => { const c = C.tCell(p, { x, y, r: 26, state: 'resting', granules: false, emph: e }); const q = faded(p, e); K.toxMark(q, { x: c.at.nucleus[0], y: c.at.nucleus[1], r: 26 }); K.tcf1Mark(q, { x: c.at.nucleus[0], y: c.at.nucleus[1], r: 26 }); }],
    ['Padlock: terminal, TCF1 lost', "lockMark({ x, y, k })", 80, (p, e, x, y) => { const c = C.tCell(p, { x: x - 8, y: y + 4, r: 24, state: 'exhausted', emph: e }); const [lx, ly] = c.edge(-55.5, 11); K.lockMark(faded(p, e), { x: lx, y: ly, k: 7 }); }],
    ['Verdicts: yes, partly, no', "verdictMark({ kind })", 60, (p, e, x, y) => { const q = faded(p, e); ['yes', 'partial', 'no'].forEach((kind, i) => K.verdictMark(q, { x: x - 28 + i * 28, y, kind, s: 16, w: 2.4 })); }],
    ['T-cell engager bridging two cells', "engagerBridge()", 90, (p, e, x, y, b) => { const t = C.tCell(p, { x, y: b.y0 + 22, r: 18, state: 'resting', granules: false, emph: e }); const ed = hostArc(p, b.x0, b.y0, b.h, 'cancer', e, { R: 64, top: 62 }); const [ex, ey] = ed(-90, 0.3); K.engagerBridge(faded(p, e), { x1: x, y1: t.edge(90)[1] + 1, x2: ex, y2: ey - 1, h: 6 }); }],
    ['Clone keys', "shapeD(shape)", 70, (p, e, x, y) => { const q = faded(p, e); ['circle', 'square', 'diamond', 'triangle', 'star', 'pentagon'].forEach((sh, i) => solid(q, K.shapeD(sh, x - 37 + (i % 3) * 37, y - 13 + Math.floor(i / 3) * 28, 7.5), 'gold', { size: 15, e: 1.6, line: true, lw: 0.9 })); }],
    ['Recognition ring', "recognition()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'healthy', e); const q = faded(p, e); let hot = null; pins3(q, ed, (r, px, py, a) => { const m = K.mhcPin(r, { x: px, y: py, ang: a, len: 8, r: 4, role: hot ? 'pep' : 'hot' }); hot ||= m.head; }, [-90, -64, -116]); K.recognition(q, { x: hot[0], y: hot[1], r: 8, chipR: 8, ang: -40 }); }],
    ['Lytic granule', "granule()", 70, (p, e, x, y) => { const q = faded(p, e); K.granule(q, { x: x - 18, y: y + 4, r: 12 }); K.granule(q, { x: x + 16, y: y - 6, r: 10 }); }],
    ['Granule docked at the membrane', "granule({ docked: true })", 80, (p, e, x, y, b) => { cellBody(clipped(p, b.x0, b.y0, SW, b.h), circleD(x, b.y0 + 50 - 90, 90), tone('cd8', e), { size: 180, lw: 2.2 }); K.granule(faded(p, e), { x, y: b.y0 + 49, r: 14, docked: true, dir: 1 }); }],
    ['Perforin', "perforin()", 70, (p, e, x, y) => { const q = faded(p, e); for (const [dx, a] of [[-22, 20], [0, -12], [22, 8]]) K.perforin(q, { x: x + dx, y, ang: a, s: 1.6 }); }],
    ['Granzyme', "granzyme()", 70, (p, e, x, y) => { const q = faded(p, e); for (const [dx, dy] of [[-20, 6], [2, -8], [22, 8]]) K.granzyme(q, { x: x + dx, y: y + dy, s: 1.6 }); }],
    ['Perforin pore, seen from above', "pore()", 80, (p, e, x, y) => K.pore(faded(p, e), { x, y, r: 26, n: 11 })],
    ['Interferon-γ', "ifng()", 70, (p, e, x, y) => { const q = faded(p, e); K.ifng(q, { x: x - 16, y: y - 6, r: 7 }); K.ifng(q, { x: x + 18, y: y + 10, r: 7 }); }],
    ['Type I interferon', "ifn1({ from })", 70, (p, e, x, y) => { const q = faded(p, e); K.ifn1(q, { x: x - 16, y: y - 6, r: 8 }); K.ifn1(q, { x: x + 18, y: y + 10, r: 8, ang: 45, from: 'dc' }); }],
    ['Cytokine', "cytokine({ from: 'cd4' })", 70, (p, e, x, y) => { const q = faded(p, e); for (const [dx, dy] of [[-22, 4], [-6, -12], [10, 8], [26, -6]]) K.cytokine(q, { x: x + dx, y: y + dy, r: 4.4, from: 'cd4' }); }],
    ['TGF-β', "tgfb()", 70, (p, e, x, y) => { const q = faded(p, e); K.tgfb(q, { x: x - 14, y: y - 6, a: 5 }); K.tgfb(q, { x: x + 18, y: y + 10, a: 5 }); }],
    ['Lactic acid', "lactate({ n: 3 })", 70, (p, e, x, y) => { const q = faded(p, e); K.lactate(q, { x: x - 12, y, r: 4.6, n: 3 }); K.lactate(q, { x: x + 20, y: y + 4, r: 4.6, n: 1 }); }],
    ['Adenosine', "adenosine()", 70, (p, e, x, y) => { const q = faded(p, e); K.adenosine(q, { x: x - 14, y: y + 4, a: 7 }); K.adenosine(q, { x: x + 16, y: y - 6, a: 7 }); }],
    ['Low oxygen (the dotted zone)', "lowOxygen()", 80, (p, e, x, y) => K.lowOxygen(faded(p, e), { x, y, r: 30 })],
    ['Collagen fibres', "collagen()", 70, (p, e, x, y) => K.collagen(faded(p, e), { x0: x - 44, y0: y, x1: x + 44, y1: y, n: 4, gap: 9, amp: 3, wave: 9, dense: true })],
    ['Danger signal', "danger()", 70, (p, e, x, y) => { const q = faded(p, e); K.danger(q, { x: x - 14, y: y + 2, r: 12 }); K.danger(q, { x: x + 20, y: y - 8, r: 8, rot: 20 }); }],
  ]],
];

// ------------------------------------------------------------------ draw
const main = document.getElementById('roster');
document.querySelector('[data-mode]').innerHTML = LABELS
  ? 'Labelled. The same sheet, numbered and unlabelled: <a href="_focus-roster.html?labels=0">?labels=0</a>.'
  : 'Numbered and unlabelled.';
await fontsReady();

const entries = [], spills = [];
let n = 0;
for (const [sec, list] of SECTIONS) {
  const h2 = document.createElement('h2');
  h2.textContent = sec;
  main.append(h2);
  const grid = document.createElement('div');
  grid.className = 'grid';
  main.append(grid);
  for (const [name, call, sh, draw] of list) {
    n++;
    const H = HEAD + sh + PAD;
    const plate = document.createElement('div');
    plate.className = 'fk-plate';
    plate.style.width = W + 'px';
    grid.append(plate);
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'fk-svg', role: 'img', 'aria-label': LABELS ? name : `Glyph ${n}` }, plate);
    svg.dataset.fkIds = `roster-${n}`;
    if (LABELS) {
      text(svg, PAD, 24, name, 'fk-name', { fill: INK.type });
      text(svg, PAD, 41, call, 'fk-ctx', { fill: INK.type3 });
    } else {
      badge(svg, PAD + 10, 24, n, { r: 11 });
    }
    EMPHS.forEach((emph, i) => {
      const x0 = PAD + i * (SW + GAP), y0 = HEAD;
      const slot = g(svg, { 'data-slot': emph });
      draw(slot, emph, x0 + SW / 2, y0 + sh / 2, { x0, y0, h: sh });
      // QA: a glyph must stay inside its slot (2 px of slack), or it runs into its neighbour
      const b = [...slot.children].filter((c) => c.tagName !== 'clipPath' && !c.hasAttribute('data-bg')).map((c) => c.getBBox()).filter((q) => q.width || q.height)
        .reduce((a, q) => ({ x: Math.min(a.x, q.x), y: Math.min(a.y, q.y), r: Math.max(a.r, q.x + q.width), b: Math.max(a.b, q.y + q.height) }), { x: Infinity, y: Infinity, r: -Infinity, b: -Infinity });
      b.width = b.r - b.x; b.height = b.b - b.y;
      const over = Math.max(x0 - b.x, b.x + b.width - (x0 + SW), y0 - b.y, b.y + b.height - (y0 + sh));
      if (over > 2) spills.push(`${n} ${name} (${emph}): ${over.toFixed(1)} px`);
    });
    entries.push({ n, name, section: sec, call, svg });
  }
}

// audit every tile, then report (labelled mode shows it under the sheet)
const rep = { texts: 0, min: Infinity, small: [], overlaps: [], offStage: [] };
for (const e of entries) {
  const a = audit(e.svg);
  rep.texts += a.texts;
  if (a.min != null) rep.min = Math.min(rep.min, a.min);
  for (const k of ['small', 'overlaps', 'offStage']) rep[k].push(...a[k].map((s) => `${e.n}: ${s}`));
}
rep.ok = !rep.small.length && !rep.overlaps.length && !rep.offStage.length && !spills.length;
const pal = palcheck();
if (LABELS) {
  const h2 = document.createElement('h2');
  h2.textContent = 'Checks';
  main.append(h2);
  const pre = document.createElement('pre');
  const lines = [
    `${entries.length} entities, ${entries.length * 3} glyphs. Label audit: ${rep.texts} texts, smallest ${rep.min} px, ${rep.small.length} under 12 px, ${rep.overlaps.length} overlaps, ${rep.offStage.length} off the plate; ${spills.length} glyphs outside their slot.`,
    ...rep.small, ...rep.overlaps, ...rep.offStage, ...spills,
    '',
    'Palette separation (dev/palcheck.js, a port of palette-test/tools/palcheck.py):',
    ...Object.entries(pal.scenes).map(([k, v]) => `  scene ${k}: min dE ${v.min} (${v.minPair}); under CVD ${v.minCvd} (${v.minCvdPair})`),
    ...Object.entries(pal.families).map(([k, v]) => `  family ${k}: min dE ${v.min} (${v.minPair})${v.minCvd != null ? `; under CVD ${v.minCvd} (${v.minCvdPair})` : ''}`),
    ...Object.entries(pal.grounds).flatMap(([k, v]) => [`  hero ground ${k} ${v.ground}: nearest cell ${v.minCell} dE ${v.min}; under CVD ${v.minCvdCell} ${v.minCvd}; text ink ${v.text}:1`, ...(v.flat.length ? [`    body the ground's colour: ${v.flat.join(', ')}`] : [])]),
    `  ${pal.fails.length} fails:`, ...pal.fails.map((f) => `    ${f}`),
  ];
  pre.textContent = lines.join('\n');
  main.append(pre);
}
window.__roster = { labels: LABELS, entries: entries.map(({ n, name, section, call }) => ({ n, name, section, call })), audit: rep, spills, palcheck: pal, ready: true };
