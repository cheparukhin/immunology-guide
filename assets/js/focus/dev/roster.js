// _focus-roster.html: every entity the Focus kit draws, at subject, context and faint emphasis.
// ?labels=0 draws the same tiles numbered and unlabelled (for a blind naming test); window.__roster
// holds the number → name key, the label audit and the palette checks for the shot script.
// Imports the kit's modules directly (not index.js), so new factories show here before index.js exports them.
import { el, g, circleD, spline } from '../svg.js';
import { INK, EMPH, tone, membraneTone, mix } from '../tokens.js';
import { membrane, cellBody } from '../glyphs.js';
import * as C from '../cells.js';
import * as M from '../molecules.js';
import * as K from '../marks.js';
import * as P from '../pathogens.js';
import * as O from '../organelles.js';
import * as PL from '../places.js';
import * as T from '../tissue.js';
import * as B from '../bodies.js';
import * as X from '../contact.js';
import * as R from '../proteins.js';
import * as G from '../groove.js';
import * as D from '../dna.js';
import { text, badge } from '../labels.js';
import { audit } from '../audit.js';
import { fontsReady } from '../stage.js';
import { palcheck } from './palcheck.js';

const LABELS = new URLSearchParams(location.search).get('labels') !== '0';
const SW = 100, GAP = 6, PAD = 10, HEAD = 50;
const W = 2 * PAD + 3 * SW + 2 * GAP, BETWEEN = 12;   // a tile's width, and the space between two (the page's grid gap)
const EMPHS = ['subject', 'context', 'faint'];

// ------------------------------------------------------------------ helpers for the slots
/** a membrane across the slot at molecular scale (the cell below), returning the foot y (its outer face) */
function memb(p, x0, yFace, s, host, emph) {
  const th = M.SYN.th * s;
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
// [name, call, slot height, draw(p, emph, cx, cy, box), { cols, only }] with box = { x0, y0, h, sw }. An entity is drawn at a size
// figures use and, where it means little alone, in the company it keeps there: `cols: 2` gives it a tile two columns
// wide (slots of 214 px), `only: ['subject']` a tile with fewer than the three slots (for what takes no emphasis).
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
    ['Dying T cell (apoptosis)', "tCell({ state: 'dying' })", 100, (p, e, x, y) => C.tCell(p, { x, y, r: 28, state: 'dying', emph: e })],
    ['Killer T cell pressed on its target', "killerT({ on, gap })", 100, (p, e, x, y) => { const t = C.cancerCell(p, { x: x + 18, y: y + 22, r: 26, seed: 3, emph: e === 'subject' ? 'context' : 'faint' }); C.killerT(p, { x: x - 18, y: y - 20, r: 20, on: t, gap: 4, emph: e }); }],
    ['T cell docked on a target', "dock({ a, b, ang, pairs })", 100, (p, e, x, y) => B.dock(p, { a: { draw: C.killerT, r: 18, emph: e }, b: { draw: C.cancerCell, x: x + 14, y: y + 20, r: 24, seed: 5, emph: e }, ang: -128, pairs: [{ a: 'tcr', b: 'neo' }] })],
    ['Cell in division: chromosomes on the plate', "dividingCell({ progress: 0.3 })", 100, (p, e, x, y) => C.dividingCell(p, { x, y, r: 26, entity: 'cd8', progress: 0.3, emph: e })],
    ['Cell in division: the furrow', "dividingCell({ progress: 0.62 })", 100, (p, e, x, y) => C.dividingCell(p, { x, y, r: 24, entity: 'cd8', progress: 0.62, emph: e })],
    ['CAR T cell', "carT()", 100, (p, e, x, y) => C.carT(p, { x, y, r: 26, emph: e })],
    ['Thymocyte (developing T cell)', "thymocyte({ pins: true })", 100, (p, e, x, y) => C.thymocyte(p, { x, y, r: 28, pins: true, emph: e })],
    ['Dying thymocyte', "thymocyte({ state: 'dying' })", 100, (p, e, x, y) => C.thymocyte(p, { x, y, r: 28, state: 'dying', emph: e })],
    ['B cell', "bCell()", 100, (p, e, x, y) => C.bCell(p, { x, y, r: 26, emph: e })],
    ['Memory B cell', "bCell({ state: 'memory' })", 100, (p, e, x, y) => C.bCell(p, { x, y, r: 26, state: 'memory', emph: e })],
    ['Dividing B cell', "bCell({ state: 'dividing' })", 100, (p, e, x, y) => C.bCell(p, { x, y, r: 26, state: 'dividing', ang: -30, emph: e })],
    ['Plasma cell', "plasmaCell()", 100, (p, e, x, y) => C.plasmaCell(p, { x: x + 4, y, r: 28, ang: 200, emph: e })],
    ['NK cell', "nkCell()", 100, (p, e, x, y) => C.nkCell(p, { x, y, r: 30, emph: e })],
    ['Monocyte', "monocyte()", 100, (p, e, x, y) => C.monocyte(p, { x, y, r: 28, emph: e })],
    ['Macrophage', "macrophage()", 100, (p, e, x, y) => C.macrophage(p, { x, y, r: 34, emph: e })],
    ['Macrophage that has engulfed a dead cell', "macrophage({ engulfed: true })", 100, (p, e, x, y) => C.macrophage(p, { x, y, r: 34, engulfed: true, emph: e })],
    ['Macrophage with a small engulfed fragment', "macrophage({ engulfed: { deg } })", 100, (p, e, x, y) => C.macrophage(p, { x, y, r: 34, engulfed: { deg: 20, size: 0.18 }, emph: e })],
    ['Macrophage closing on a bacterium', "macrophage({ cup })", 100, (p, e, x, y) => { const m = C.macrophage(p, { x: x - 12, y: y + 10, r: 28, cup: { deg: -35, prey: { len: 20, w: 9 }, close: 0.6 }, emph: e }); const [px, py] = m.cup.at.prey; P.bacterium(p, { x: px, y: py, len: 20, w: 9, ang: m.cup.at.ang, flagella: 0, emph: e }); }],
    ['Phagosome holding a bacterium', "phagosome({ holds: 'bacterium' })", 80, (p, e, x, y) => C.phagosome(p, { x, y, r: 30, holds: 'bacterium', emph: e })],
    ['Phagosome with a bacterium in pieces', "phagosome({ holds: 'pieces' })", 80, (p, e, x, y) => C.phagosome(p, { x, y, r: 26, holds: 'pieces', emph: e })],
    ['Apoptotic body (a dead cell’s fragment)', "apoptoticBody()", 100, (p, e, x, y) => { C.apoptoticBody(p, { x: x - 14, y: y - 10, r: 18, seed: 2, emph: e }); C.apoptoticBody(p, { x: x + 20, y: y + 18, r: 13, seed: 4, chromatin: 2, emph: e }); }],
    ['Tumor-associated macrophage', "tam()", 100, (p, e, x, y) => C.tam(p, { x, y, r: 33, seed: 4, emph: e })],
    ['Dendritic cell', "dendritic({ pins: true })", 150, (p, e, x, y) => C.dendritic(p, { x, y, r: 44, pins: true, emph: e }), { cols: 2 }],
    ['Dendritic cell in a crowd', "dendritic({ r: 18 })", 100, (p, e, x, y) => { C.dendritic(p, { x: x - 18, y: y - 14, r: 18, emph: e }); C.dendritic(p, { x: x + 24, y: y + 22, r: 12, seed: 3, emph: e }); }],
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
    ['Burst cancer cell (lysis)', "burstCell()", 100, (p, e, x, y) => C.burstCell(p, { x: x - 8, y, r: 30, tear: -20, emph: e })],
    ['Debris of a burst cell', "cellDebris()", 70, (p, e, x, y) => C.cellDebris(p, { x, y, r: 9, n: 5, spread: 26, emph: e })],
    ['Subclones of a tumour', "cancerCell({ clone: 1 … 4 })", 100, (p, e, x, y) => [1, 2, 3, 4].forEach((k, i) => C.cancerCell(p, { x: x - 23 + (i % 2) * 46, y: y - 23 + (i > 1 ? 46 : 0), r: 20, seed: 3 + i, clone: k, emph: e }))],
    ['Cancer cell: surface antigen and PD-L1', "cancerCell({ antigen: 3, pdl1: 3 })", 100, (p, e, x, y) => C.cancerCell(p, { x, y, r: 32, seed: 5, antigen: 3, pdl1: 3, emph: e })],
    ['Fibroblast', "fibroblast()", 100, (p, e, x, y) => C.fibroblast(p, { x, y, len: 88, w: 18, ang: -20, emph: e })],
    ['Red blood cell', "redBloodCell({ view: 'face' | 'side' })", 100, (p, e, x, y) => { C.redBloodCell(p, { x: x - 14, y: y - 12, r: 22, emph: e }); C.redBloodCell(p, { x: x + 18, y: y + 30, r: 22, view: 'side', ang: -8, emph: e }); }],
    ['Platelet', "platelet()", 100, (p, e, x, y) => { for (const [dx, dy, s] of [[-18, -14, 1], [16, -4, 2], [-4, 20, 3]]) C.platelet(p, { x: x + dx, y: y + dy, r: 11, seed: s, emph: e }); }],
    ['Blood vessel in cross-section', "vessel()", 100, (p, e, x, y) => C.vessel(p, { x, y, rx: 46, ry: 38, wall: 11, rbc: 5, emph: e })],
    ['Cortical thymic epithelial cell', "corticalEpi()", 100, (p, e, x, y) => C.corticalEpi(p, { x, y, r: 15, reach: 22, arms: 4, ang: -30, emph: e })],
    ['Medullary thymic epithelial cell', "medullaryEpi()", 100, (p, e, x, y) => C.medullaryEpi(p, { x, y, rx: 40, ry: 31, aireR: 3, emph: e, pins: [-150, -110, -70, -30, 30, 70, 110, 150].map((deg, i) => ({ deg, role: i === 2 ? 'hot' : 'pep', len: 4.5, r: 2.8 })) })],
  ]],
  ['Pathogens and foreign bodies', [
    ['Bacterium', "bacterium()", 100, (p, e, x, y) => P.bacterium(p, { x: x + 10, y, len: 54, w: 20, ang: -20, emph: e })],
    ['Virus', "virus()", 100, (p, e, x, y) => P.virus(p, { x, y, r: 22, emph: e })],
    ['Virus with an envelope', "envelopedVirus()", 100, (p, e, x, y) => P.envelopedVirus(p, { x, y, r: 28, emph: e })],
    ['Capsid (a virion inside a cell)', "capsid()", 70, (p, e, x, y) => { P.capsid(p, { x: x - 18, y: y - 6, r: 14, emph: e }); P.capsid(p, { x: x + 18, y: y + 10, r: 9, emph: e }); }],
    ['Paired cocci', "bacterium({ shape: 'coccus' })", 80, (p, e, x, y) => P.bacterium(p, { x, y, w: 34, shape: 'coccus', ang: -20, emph: e })],
    ['Dividing bacterium', "bacterium({ state: 'dividing' })", 80, (p, e, x, y) => P.bacterium(p, { x, y, len: 72, w: 22, ang: -20, state: 'dividing', flagella: 0, emph: e })],
    ['Broken bacterium', "bacterium({ state: 'broken' })", 80, (p, e, x, y) => P.bacterium(p, { x, y, len: 58, w: 22, ang: -20, state: 'broken', flagella: 0, emph: e })],
    ['Splinter', "splinter()", 100, (p, e, x, y) => P.splinter(p, { x, y, len: 84, w: 15, ang: -24, emph: e })],
  ]],
  ['Places', [
    ['Lymph node', "lymphNode({ follicles })", 170, (p, e, x, y) => PL.lymphNode(p, { cx: x, cy: y, rx: 100, ry: 78, follicles: [-152, -112, -66, 150, 112], fr: 0.26, emph: e }), { cols: 2 }],
    ['Inside a lymph node', "lymphNodeInterior()", 100, (p, e, x, y) => { PL.lymphNodeInterior(faded(p, e), { x: x - 46, y: y - 44, w: 92, h: 88, rx: 10 }); C.dendritic(p, { x: x + 10, y: y + 8, r: 13, seed: 3, emph: e }); for (const [dx, dy, k] of [[-30, -26, 'cd4'], [-26, 22, 'cd8'], [28, -28, 'cd8']]) C.tCell(p, { x: x + dx, y: y + dy, r: 9, kind: k, granules: false, emph: e }); }],
    ['Lymph node, as a place sign', "lymphNodeIcon({ on })", 70, (p, e, x, y) => PL.lymphNodeIcon(p, { x, y, on: e !== 'faint' })],
    ['Lymph node sign with T cells', "lymphNodeIcon({ dc: false, cells: 5 })", 70, (p, e, x, y) => PL.lymphNodeIcon(p, { x, y, rx: 40, ry: 28, dc: false, cells: 5, on: e !== 'faint' })],
    ['Lymph vessel along its length', "vesselAlong({ kind: 'lymph' })", 100, (p, e, x, y) => PL.vesselAlong(p, { c: spline([[x - 44, y - 30], [x - 6, y - 6], [x + 10, y + 24], [x + 44, y + 36]]), w: 24, kind: 'lymph', valves: [0.55], blind: true, emph: e })],
    ['Blood vessel along its length', "vesselAlong({ kind: 'blood' })", 100, (p, e, x, y) => PL.vesselAlong(p, { c: spline([[x - 34, y + 24], [x - 8, y + 4], [x + 14, y - 6], [x + 34, y - 26]]), w: 26, kind: 'blood', rbc: [0.3, 0.7], emph: e })],
    ['Lymph capillary, its closed end', "lymphCapillary({ flaps })", 100, (p, e, x, y) => T.lymphCapillary(p, { pts: [[x - 34, y - 24], [x - 6, y], [x + 34, y + 26]], w: 24, flaps: [0.45], emph: e })],
    ['Capillary', "capillary({ rbc })", 80, (p, e, x, y) => T.capillary(p, { pts: [[x - 44, y + 14], [x - 8, y - 6], [x + 44, y - 12]], r: 7, rbc: [0.3, 0.6], emph: e })],
    ['Arteriole', "arteriole()", 80, (p, e, x, y) => T.arteriole(p, { x0: x - 46, x1: x + 46, y, r: 12, th: 9, rbc: [0.5], emph: e })],
    ['Artery, cut across', "arterySection()", 100, (p, e, x, y) => T.arterySection(p, { x, y, r: 24, th: 14, emph: e })],
    ['New vessel sprouting', "sprout({ parent })", 100, (p, e, x, y) => { const par = PL.vesselAlong(p, { c: spline([[x - 46, y + 34], [x, y + 30], [x + 46, y + 34]]), w: 22, kind: 'blood', emph: e }); T.sprout(p, { pts: [[x - 4, y + 24], [x + 2, y - 4], [x + 18, y - 34]], w: 16, parent: par, emph: e }); }],
    ['Vessel wall with an open junction, a neutrophil at it', "vesselWall() + open(j, w)", 100, (p, e, x, y) => { T.tissueGround(p, { kind: 'blood', x: x - 104, y: y - 2, w: 208, h: 46, texture: false, emph: e }); const w = T.vesselWall(p, { x0: x - 104, x1: x + 104, y: y - 10, th: 14, cell: 52, j0: x - 6, emph: e }), j = w.junction(x - 6); w.open(j, 17); C.neutrophil(p, { x: x - 2, y: y + 20, r: 16, emph: e }); C.redBloodCell(p, { x: x - 74, y: y + 24, r: 9, emph: e === 'subject' ? 'context' : 'faint' }); C.redBloodCell(p, { x: x + 66, y: y + 18, r: 9, view: 'side', ang: 30, emph: e === 'subject' ? 'context' : 'faint' }); }, { cols: 2 }],
    ['T cell squeezing through a vessel wall', "squeezingCell({ gap, k })", 130, (p, e, x, y) => { T.tissueGround(p, { kind: 'blood', x: x - 104, y: y - 62, w: 208, h: 62, texture: false, emph: e }); [[-66, 0.12], [0, 0.45], [66, 0.8]].forEach(([dx, k], i) => { T.vesselWall(p, { x0: x + dx - (i ? 33 : 38), x1: x + dx + (i < 2 ? 33 : 38), y, th: 14, side: -1, cell: 34, gap: [x + dx - 7, x + dx + 7], emph: 'context' }); T.squeezingCell(p, { x: x + dx, y, ang: 90, r: 22, gap: 12, wall: 14, k, seed: 4 - i, emph: e }); }); }, { cols: 2 }],
    ['Bone marrow', "boneMarrow()", 126, (p, e, x, y, b) => { const m = T.boneMarrow(clipped(p, b.x0, b.y0, b.sw, b.h), { x: x - 104, y: y - 60, w: 208, h: 120, emph: e }); C.plasmaCell(p, { x: m.box.x + m.box.w * 0.42, y: y + 4, r: 17, ang: 200, emph: e }); }, { cols: 2 }],
    ['Thymus lobule', "thymusLobule()", 126, (p, e, x, y) => T.thymusLobule(p, { cx: x, cy: y, rx: 94, ry: 56, medulla: { dx: 8, dy: 5 }, emph: e }), { cols: 2 }],
    ['Skin', "skinSection()", 100, (p, e, x, y, b) => B.skinSection(clipped(p, b.x0 + 2, b.y0 + 2, SW - 4, b.h - 4), { x0: x - 48, x1: x + 48, y: y - 40, th: 40, dermis: 44, fibroblasts: 1, emph: e })],
    ['Lining tissue on its basement membrane', "epithelium()", 80, (p, e, x, y) => B.epithelium(p, { x0: x - 46, x1: x + 46, y: y + 24, h: 44, w: 23, emph: e })],
    ['Tumour nest', "tumourNest()", 100, (p, e, x, y) => T.tumourNest(p, { cx: x, cy: y, r: 45, cell: 9.5, seed: 3, emph: e })],
    ['Thin collagen wall round a small nest', "collagenWall({ width: 18 })", 100, (p, e, x, y) => { const n = T.tumourNest(p, { cx: x, cy: y, r: 27, cell: 9.5, seed: 2, emph: e }); T.collagenWall(p, { pts: n.pts, width: 18, gap: 1, seed: 2, emph: e }); }],
    ['Collagen wall round a tumour nest', "collagenWall({ pts: nest.pts })", 200, (p, e, x, y) => { const n = T.tumourNest(p, { cx: x, cy: y, r: 50, cell: 13, seed: 4, emph: e }); T.collagenWall(p, { pts: n.pts, width: 40, fibroblasts: 4, seed: 2, emph: e }); }, { cols: 2 }],
    ['Connective tissue (a ground)', "tissueGround({ kind: 'stroma' })", 80, (p, e, x, y) => T.tissueGround(clipped(p, x - 47, y - 37, 94, 74), { x: x - 46, y: y - 36, w: 92, h: 72, rx: 8, kind: 'stroma', cell: 26, emph: e }) && (C.fibroblast(p, { x: x - 12, y: y + 12, len: 46, w: 10, ang: -14, emph: e }), C.killerT(p, { x: x + 24, y: y - 16, r: 10, emph: e }))],
    ['Body tissue (a ground)', "tissueGround({ kind: 'healthy' })", 80, (p, e, x, y) => T.tissueGround(clipped(p, x - 47, y - 37, 94, 74), { x: x - 46, y: y - 36, w: 92, h: 72, rx: 8, kind: 'healthy', cell: 24, emph: e }) && C.macrophage(p, { x: x + 4, y: y + 2, r: 18, emph: e })],
  ]],
  ['Compartments inside a cell', [
    ['Endosome (swallowed material)', "endosome()", 100, (p, e, x, y) => O.endosome(p, { x, y, r: 30, cargo: 5, tagged: 2, emph: e })],
    ['Lysosome', "lysosome({ host: 'cancer' })", 100, (p, e, x, y) => { O.lysosome(p, { x: x - 12, y: y - 4, r: 24, host: 'cancer', emph: e }); O.lysosome(p, { x: x + 28, y: y + 20, r: 10, seed: 2, host: 'cancer', emph: e }); }],
    ['Endoplasmic reticulum', "er()", 100, (p, e, x, y) => O.er(p, { x, y, w: 90, h: 66, sacs: 3, emph: e })],
    ['Nuclear envelope, thin', "nuclearEnvelope({ th: 8 })", 60, (p, e, x, y) => T.nuclearEnvelope(p, { x0: x - 47, x1: x + 47, y, th: 8, pores: [x + 14], emph: e })],
    ['Nuclear envelope with pores', "nuclearEnvelope()", 90, (p, e, x, y) => { T.tissueGround(p, { kind: 'healthy', x: x - 104, y: y - 8, w: 208, h: 50, texture: false, fill: mix(tone('healthy').nuc, INK.paper, e === 'faint' ? 0.88 : 0.76) }); T.nuclearEnvelope(p, { x0: x - 104, x1: x + 104, y: y - 10, th: 16, pores: [x - 50, x + 56], emph: e }); }, { cols: 2 }],
    ['A nucleus cut open, a gene on its DNA', "nucleusWindow({ gene })", 110, (p, e, x, y, b) => T.nucleusWindow(clipped(p, b.x0, b.y0, b.sw, b.h), { x: x - 104, y: y - 50, w: 208, h: 100, gene: {}, emph: e }), { cols: 2 }],
    ['Lipid nanoparticle carrying mRNA', "lipidNanoparticle()", 80, (p, e, x, y) => T.lipidNanoparticle(p, { x, y, r: 30, emph: e })],
    ['Free mRNA', "mrnaThread()", 60, (p, e, x, y) => T.mrnaThread(p, { x, y, len: 74, w: 3, cap: true, tail: true, emph: e })],
    ['DNA double helix', "dnaHelix()", 60, (p, e, x, y) => D.dnaHelix(p, { x0: x - 46, x1: x + 46, y, amp: 11, period: 42, emph: e })],
    ['A gene on its DNA', "geneRow()", 60, (p, e, x, y) => D.geneRow(p, { x: x - 36, y, w: 72, h: 20, parts: [{ w: 1 }, { w: 1.4, tone: D.segmentTone('mdsc', e) }, { w: 0.6 }, { w: 1, tone: D.segmentTone('m2', e) }] })],
  ]],
  ['Molecules, at molecular scale', [
    ['T-cell receptor with CD3', "tcr()", 131, (p, e, x, y, b) => M.tcr(p, { x, y: memb(p, b.x0, b.y0 + b.h - 43, 6.2, 'cd8', e), s: 6.2, dir: -1, emph: e })],
    ['B-cell receptor', "bcr()", 130, (p, e, x, y, b) => M.bcr(p, { x, y: memb(p, b.x0, b.y0 + b.h - 38, 5.4, 'bCell', e), s: 5.4, dir: -1, emph: e })],
    ['MHC class I with a self peptide', "mhc1({ peptide: 'self' })", 113, (p, e, x, y, b) => M.mhc1(p, { x: x + 4, y: memb(p, b.x0, b.y0 + b.h - 39, 7.2, 'healthy', e), s: 7.2, dir: -1, peptide: 'self', emph: e })],
    ['MHC class I with a neoantigen', "mhc1({ peptide: 'neo' })", 113, (p, e, x, y, b) => M.mhc1(p, { x: x + 4, y: memb(p, b.x0, b.y0 + b.h - 39, 7.2, 'cancer', e), s: 7.2, dir: -1, peptide: 'neo', emph: e })],
    ['MHC class I with a viral peptide', "mhc1({ peptide: 'foreign' })", 113, (p, e, x, y, b) => M.mhc1(p, { x: x + 4, y: memb(p, b.x0, b.y0 + b.h - 39, 7.2, 'healthy', e), s: 7.2, dir: -1, peptide: 'foreign', emph: e })],
    ['Empty MHC class I (in the ER)', "mhc1({ peptide: 'none' })", 113, (p, e, x, y, b) => M.mhc1(p, { x: x + 4, y: memb(p, b.x0, b.y0 + b.h - 39, 7.2, 'healthy', e), s: 7.2, dir: -1, peptide: 'none', emph: e })],
    ['MHC class II with a foreign peptide', "mhc2({ peptide: 'foreign' })", 113, (p, e, x, y, b) => M.mhc2(p, { x, y: memb(p, b.x0, b.y0 + b.h - 39, 7.2, 'dc', e), s: 7.2, dir: -1, peptide: 'foreign', emph: e })],
    ['CD8 co-receptor', "cd8()", 129, (p, e, x, y, b) => M.cd8(p, { x, y: memb(p, b.x0, b.y0 + b.h - 31, 4.8, 'cd8', e), s: 4.8, dir: -1, emph: e })],
    ['CD4 co-receptor', "cd4({ to })", 129, (p, e, x, y, b) => { const s = 4.8, f = memb(p, b.x0, b.y0 + b.h - 31, s, 'cd4', e); return M.cd4(p, { x: x + 10, y: f, s, dir: -1, to: [x - 16, f - 15 * s], emph: e }); }],
    ['PD-1', "pd1()", 113, (p, e, x, y, b) => M.pd1(p, { x, y: memb(p, b.x0, b.y0 + b.h - 37, 7, 'cd8', e), s: 7, dir: -1, emph: e })],
    ['PD-L1', "pdl1()", 113, (p, e, x, y, b) => M.pdl1(p, { x, y: memb(p, b.x0, b.y0 + b.h - 37, 7, 'cancer', e), s: 7, dir: -1, emph: e })],
    ['CTLA-4', "ctla4()", 113, (p, e, x, y, b) => M.ctla4(p, { x, y: memb(p, b.x0, b.y0 + b.h - 37, 7, 'cd8', e), s: 7, dir: -1, emph: e })],
    ['CD28', "cd28()", 113, (p, e, x, y, b) => M.cd28(p, { x, y: memb(p, b.x0, b.y0 + b.h - 37, 7, 'cd8', e), s: 7, dir: -1, emph: e })],
    ['B7 (CD80 or CD86)', "b7()", 113, (p, e, x, y, b) => M.b7(p, { x, y: memb(p, b.x0, b.y0 + b.h - 37, 7, 'dc', e), s: 7, dir: -1, emph: e })],
    ['Antibody (IgG)', "igg({ variant: 'antibody' })", 100, (p, e, x, y, b) => M.igg(p, { at: [x, b.y0 + 40], s: 8, variant: 'antibody', emph: e })],
    ['Drug antibody', "igg({ variant: 'drug' })", 100, (p, e, x, y, b) => M.igg(p, { at: [x, b.y0 + 40], s: 8, variant: 'drug', emph: e })],
    ['Antibody of mouse origin', "igg({ origin: 'mouse' })", 100, (p, e, x, y, b) => M.igg(p, { at: [x, b.y0 + 40], s: 8, variant: 'antibody', origin: 'mouse', emph: e })],
    ['Chimeric antibody', "igg({ origin: 'chimeric' })", 100, (p, e, x, y, b) => M.igg(p, { at: [x, b.y0 + 40], s: 8, variant: 'antibody', origin: 'chimeric', loops: 'fingers', emph: e })],
    ['Antibody-drug conjugate', "adc({ dar: 4 })", 100, (p, e, x, y, b) => M.adc(p, { at: [x, b.y0 + 42], s: 7, dar: 4, emph: e })],
    ['CAR (chimeric antigen receptor)', "car()", 149, (p, e, x, y, b) => M.car(p, { x, y: memb(p, b.x0, b.y0 + 58, 5, 'cd8', e), s: 5, dir: -1, emph: e })],
    ['Tumor surface antigen (a CAR target)', "antigen({ shape: 'circle' })", 103, (p, e, x, y, b) => M.antigen(p, { x, y: memb(p, b.x0, b.y0 + b.h - 35, 7, 'cancer', e), s: 7, dir: -1, emph: e })],
    ['T-cell engager (CD3 to a surface protein)', "engager({ top, bot })", 100, (p, e, x, y, b) => M.engager(p, { top: [x, b.y0 + 14], bot: [x, b.y0 + b.h - 14], s: 6.4, emph: e })],
    ['Proteasome', "proteasome()", 110, (p, e, x, y) => M.proteasome(p, { x, y, s: 4.2, emph: e })],
    ['Peptide', "peptide()", 60, (p, e, x, y) => { M.peptide(p, { emph: e, x0: x - 40, x1: x + 40, y, r: 4.4, n: 9, kind: 'self' }); }],
    ['Peptide groove from above, its peptide seated', "grooveTop() + peptideTop()", 190, (p, e, x, y) => { const u = 44, top = g(p, e === 'subject' ? {} : { opacity: EMPH[e] }); G.grooveTop(top, { x, y, u, pockets: ['round', 'round'], ridge: ['TS', 'ST'] }); G.peptideTop(g(top, { transform: `translate(${x},${y})` }), { u, anchors: ['circle', 'circle'], face: 'TST' }); }, { cols: 2, only: ['subject'] }],
    ['T-cell receptor from above, over the groove', "tcrTop()", 190, (p, e, x, y) => { const u = 44, top = g(p, e === 'subject' ? {} : { opacity: EMPH[e] }); const gt = G.grooveTop(top, { x, y, u, pockets: ['round', 'round'], ridge: ['TS', 'ST'] }); G.tcrTop(top, { at: gt.at, u }); }, { cols: 2, only: ['subject'] }],
    ['Receptor with its matching ligand', "receptor() + ligand()", 113, (p, e, x, y, b) => { const s = 7, f = memb(p, b.x0, b.y0 + b.h - 37, s, 'healthy', e); M.receptor(p, { x, y: f, s, dir: -1, profile: 'notch', emph: e }); M.ligand(p, { x, y: f, s, dir: -1, profile: 'notch', fit: 1, emph: e }); }],
  ]],
  ['Proteins beyond the synapse', [
    ['Fc receptor', "fcReceptor()", 114, (p, e, x, y, b) => R.fcReceptor(p, { x, y: memb(p, b.x0, b.y0 + b.h - 38, 8, 'nk', e), s: 8, dir: -1, tm: true, host: 'nk', emph: e })],
    ['KIR (the NK cell’s inhibitory receptor)', "kir()", 134, (p, e, x, y, b) => R.kir(p, { x, y: memb(p, b.x0, b.y0 + b.h - 36, 8, 'nk', e), s: 8, dir: -1, labels: false, emph: e })],
    ['NKG2D (the NK cell’s activating receptor)', "nkg2d()", 134, (p, e, x, y, b) => R.nkg2d(p, { x, y: memb(p, b.x0, b.y0 + b.h - 36, 8, 'nk', e), s: 8, dir: -1, emph: e })],
    ['MICA (a stress ligand)', "mica()", 113, (p, e, x, y, b) => R.mica(p, { x: x + 4, y: memb(p, b.x0, b.y0 + b.h - 37, 7.2, 'healthy', e), s: 7.2, dir: -1, emph: e })],
    ['ICAM-1', "icam1()", 129, (p, e, x, y, b) => R.icam1(p, { x, y: memb(p, b.x0, b.y0 + b.h - 27, 5, 'endothelium', e), s: 5, dir: -1, emph: e })],
    ['LFA-1 integrin, open', "lfa1({ state: 'open' })", 136, (p, e, x, y, b) => R.lfa1(p, { x: x + 8, y: memb(p, b.x0, b.y0 + b.h - 24, 4.6, 'cd8', e), s: 4.6, dir: -1, emph: e })],
    ['LFA-1 integrin, bent', "lfa1({ state: 'bent' })", 109, (p, e, x, y, b) => R.lfa1(p, { x: x - 8, y: memb(p, b.x0, b.y0 + b.h - 25, 4.8, 'cd8', e), s: 4.8, dir: -1, state: 'bent', emph: e })],
    ['Selectin', "selectin()", 121, (p, e, x, y, b) => R.selectin(p, { x, y: memb(p, b.x0, b.y0 + b.h - 29, 6, 'endothelium', e), s: 6, emph: e })],
    ['PSGL-1 (the selectin’s sugar-tipped ligand)', "psgl1()", 121, (p, e, x, y, b) => R.psgl1(p, { x, y: memb(p, b.x0, b.y0 + b.h - 29, 6, 'neutrophil', e), s: 6, len: 13, emph: e })],
    ['C1q', "c1q()", 100, (p, e, x, y) => R.c1q(p, { x, y: y - 8, s: 8, emph: e })],
    ['C3b', "c3b()", 60, (p, e, x, y) => { for (const [dx, dy, a] of [[-26, 4, 20], [2, -8, -30], [28, 8, 60]]) R.c3b(p, { x: x + dx, y: y + dy, r: 9, ang: a, emph: e }); }],
    ['Membrane attack pore, in section', "macPore()", 80, (p, e, x, y, b) => { const th = 16; memb(p, b.x0, y + 4, th / M.SYN.th, 'bacteria', e); R.macPore(p, { x, y: y + 4 + th / 2, th, w: 24, h: 34, emph: e }); }],
    ['Perforin pore, in section', "perforinPore()", 80, (p, e, x, y, b) => { const th = 16; memb(p, b.x0, y + 4, th / M.SYN.th, 'cancer', e); R.perforinPore(p, { x, y: y + 4 + th / 2, th, w: 40, h: 28, emph: e }); }],
    ['Toll-like receptor', "tlr({ prof: 'flagellin' })", 110, (p, e, x, y, b) => { memb(p, b.x0, b.y0 + b.h - 34, 12 / M.SYN.th, 'macrophage', e); R.tlr(p, { x, y: b.y0 + b.h - 34, k: 1.1, th: 12, emph: e }); }],
    ['RIG-I', "rigI()", 90, (p, e, x, y) => R.rigI(p, { x, y: y + 14, k: 1.1, emph: e })],
    ['cGAS', "cgas()", 80, (p, e, x, y) => R.cgas(p, { x, y: y + 18, k: 1.3, emph: e })],
    ['STING', "sting()", 90, (p, e, x, y, b) => { memb(p, b.x0, b.y0 + b.h - 26, 10 / M.SYN.th, 'macrophage', e); R.sting(p, { x, y: b.y0 + b.h - 26, k: 1.3, th: 10, emph: e }); }],
    ['Inflammasome (NLRP3)', "nlr()", 100, (p, e, x, y) => R.nlr(p, { x, y, r: 24, k: 1.4, emph: e })],
    ['Cytokine receptor, empty', "cytokineReceptor()", 170, (p, e, x, y, b) => R.cytokineReceptor(p, { x, y: memb(p, b.x0, b.y0 + 76, 4.9, 'cd8', e), s: 4.9, dir: -1, emph: e })],
    ['Cytokine receptor, holding its cytokine', "cytokineReceptor({ state: 'bound' })", 170, (p, e, x, y, b) => R.cytokineReceptor(p, { x, y: memb(p, b.x0, b.y0 + 76, 4.9, 'cd8', e), s: 4.9, dir: -1, state: 'bound', emph: e })],
    ['STAT, paired', "stat({ state: 'dimer' })", 80, (p, e, x, y) => R.stat(p, { x, y, s: 9, state: 'dimer', emph: e })],
    ['EGFR holding a growth factor', "egfr({ ligand: true, on: true })", 172, (p, e, x, y, b) => R.egfr(p, { x, y: memb(p, b.x0, b.y0 + 94, 6.6, 'cancer', e), s: 6.6, ligand: true, on: true, emph: e })],
    ['KRAS, switched on by a mutation', "kras({ state: 'on', mutant: true })", 116, (p, e, x, y, b) => { const th = M.SYN.th * 9, f = memb(p, b.x0, b.y0 + 8, 9, 'cancer', e); R.kras(p, { x: x - 8, y: f + th, s: 9, state: 'on', mutant: true, emph: e }); }],
    ['Kinase', "relay({ on: true })", 80, (p, e, x, y) => R.relay(p, { x, y, r: 28, on: true, emph: e })],
    ['CD40 ligand on CD40', "cd40Pair()", 146, (p, e, x, y, b) => { const s = 5, yT = b.y0 + 24, yA = yT + M.SYN.gap * s, th = M.SYN.th * s; membrane(clipped(p, b.x0 + 4, yT - th, SW - 8, th), b.x0, b.x0 + SW, yT - th / 2, th, membraneTone('cd4', e)); memb(p, b.x0, yA, s, 'dc', e); R.cd40Pair(p, { x, yT, yA, s, emph: e }); }],
    ['TAP (the peptide pump)', "tap()", 90, (p, e, x, y, b) => { memb(p, b.x0, y - 8, 16 / M.SYN.th, 'healthy', e); R.tap(p, { x, y, ang: 90, k: 1.1, emph: e }); }],
    ['Peptidase', "peptidase()", 70, (p, e, x, y) => R.peptidase(p, { x, y, r: 22, emph: e })],
    ['Protease', "protease()", 70, (p, e, x, y) => R.protease(p, { x, y, r: 22, ang: -30, emph: e })],
    ['Ribosome', "ribosome({ r })", 90, (p, e, x, y) => R.ribosome(p, { x, y, r: 28, emph: e })],
    ['Transfer RNA', "trna()", 100, (p, e, x, y) => R.trna(p, { cx: x, y0: y - 38, y1: y + 40, w: 44, emph: e })],
    ['Release factor', "releaseFactor()", 100, (p, e, x, y) => R.releaseFactor(p, { cx: x, y0: y - 38, y1: y + 40, w: 44, emph: e })],
    ['RNA polymerase', "rnaPolymerase()", 80, (p, e, x, y) => R.rnaPolymerase(p, { x, y, w: 88, h: 56, emph: e })],
    ['Chain of amino acids, one changed', "beadChain({ marks })", 60, (p, e, x, y) => R.beadChain(p, { pts: Array.from({ length: 9 }, (_, i) => [x - 40 + i * 10, y + Math.sin(i * 0.9) * 6]), r: 4, marks: [{ i: 5, role: 'hot', r: 1.25 }], emph: e })],
    ['Folded protein', "foldedProtein({ marks })", 80, (p, e, x, y) => R.foldedProtein(p, { x, y, rx: 38, ry: 30, marks: [{ i: 6, role: 'hot', r: 1.3 }], emph: e })],
    ['Freed drug payload', "warhead({ stub, lysine })", 60, (p, e, x, y) => { R.warhead(p, { x: x - 20, y, r: 9, emph: e }); R.warhead(p, { x: x + 14, y, r: 9, stub: 0, lysine: true, emph: e }); }],
  ]],
  ['Contact at molecular scale', [
    ['T-cell receptor on its peptide, two cells', "contactGround() + tcr() + mhc1()", 150, (p, e, x, y, b) => { const s = 5, q = clipped(p, b.x0 + 2, b.y0 + 2, SW - 4, b.h - 4), c = X.contactGround(q, { box: [b.x0, b.y0, b.x0 + SW, b.y0 + b.h], s, top: { entity: 'cd8', emph: e }, bottom: { entity: 'cancer', emph: e } }); M.mhc1(q, { ...c.foot('bottom', x), s, peptide: 'neo', emph: e }); M.tcr(q, { ...c.foot('top', x), s, emph: e }); }],
    ['PD-1 on PD-L1, two cells', "contactGround() + pd1() + pdl1()", 150, (p, e, x, y, b) => { const s = 5, q = clipped(p, b.x0 + 2, b.y0 + 2, SW - 4, b.h - 4), c = X.contactGround(q, { box: [b.x0, b.y0, b.x0 + SW, b.y0 + b.h], s, top: { entity: 'cd8', emph: e }, bottom: { entity: 'cancer', emph: e } }); M.pdl1(q, { ...c.foot('bottom', x), s, emph: e }); M.pd1(q, { ...c.foot('top', x), s, emph: e }); }],
  ]],
  ['Signs at cell scale', [
    ['MHC class I pin, self peptide', "mhcPin({ role: 'pep' })", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'healthy', e); pins3(p, ed, (q, px, py, a) => K.mhcPin(q, { emph: e, x: px, y: py, ang: a, len: 8, r: 4 })); }],
    ['MHC class I pin, neoantigen', "mutPin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cancer', e); pins3(p, ed, (q, px, py, a) => K.mutPin(q, { emph: e, x: px, y: py, ang: a, len: 7, r: 5 })); }],
    ['MHC class I pin, foreign peptide', "mhcPin({ role: 'hot' })", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cancer', e); pins3(p, ed, (q, px, py, a) => K.mhcPin(q, { emph: e, x: px, y: py, ang: a, len: 8, r: 4, role: 'hot' })); }],
    ['MHC class II pin', "mhcPin({ cls: 2 })", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'dc', e); pins3(p, ed, (q, px, py, a) => K.mhcPin(q, { emph: e, x: px, y: py, ang: a, len: 8, r: 4, role: 'hot', cls: 2 })); }],
    ['T-cell receptor pin', "tcrPin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cd8', e); pins3(p, ed, (q, px, py, a) => K.tcrPin(q, { emph: e, x: px, y: py, ang: a, len: 11, cup: 5 })); }],
    ['B-cell receptor pin', "bcrPin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'bCell', e); pins3(p, ed, (q, px, py, a) => K.bcrPin(q, { emph: e, x: px, y: py, ang: a, size: 9 })); }],
    ['CAR pin', "carPin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cd8', e); pins3(p, ed, (q, px, py, a) => K.carPin(q, { emph: e, x: px, y: py, ang: a, size: 11 })); }],
    ['PD-1 pin', "pd1Pin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cd8', e); pins3(p, ed, (q, px, py, a) => K.pd1Pin(q, { emph: e, x: px, y: py, ang: a, len: 8, r: 3.4 })); }],
    ['PD-L1 pin', "pdl1Pin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cancer', e); pins3(p, ed, (q, px, py, a) => K.pdl1Pin(q, { emph: e, x: px, y: py, ang: a, len: 10, r: 4 })); }],
    ['B7 pin', "b7Pin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'dc', e); pins3(p, ed, (q, px, py, a) => K.b7Pin(q, { emph: e, x: px, y: py, ang: a, len: 10, r: 4 })); }],
    ['Stress-ligand pin', "stressPin()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'healthy', e); pins3(p, ed, (q, px, py, a) => K.stressPin(q, { emph: e, x: px, y: py, ang: a, len: 8, r: 4 })); }],
    ['Surface-antigen pin', "antigenPin({ shape })", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cancer', e); const sh = ['circle', 'diamond', 'square']; let i = 0; pins3(p, ed, (q, px, py, a) => K.antigenPin(q, { emph: e, x: px, y: py, ang: a, len: 8, r: 4.2, shape: sh[i++] })); }],
    ['Drug antibody bound to the cell surface', "yPin({ variant: 'drug' })", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cd8', e); pins3(p, ed, (q, px, py, a) => { const h = [px + Math.cos((a * Math.PI) / 180) * 9, py + Math.sin((a * Math.PI) / 180) * 9]; K.yPin(q, { emph: e, x: h[0], y: h[1], ang: a, size: 9 }); }, [-116, -90, -64]); }],
    ['Activating signal', "chip({ sign: 1 })", 70, (p, e, x, y) => K.chip(p, { emph: e, x, y, r: 15, sign: 1 })],
    ['Inhibitory signal (a brake)', "chip({ sign: -1 })", 70, (p, e, x, y) => K.chip(p, { emph: e, x, y, r: 15, sign: -1 })],
    ['Brake engaged but silent', "chip({ sign: -1, state: 'silent' })", 70, (p, e, x, y) => K.chip(p, { emph: e, x, y, r: 15, sign: -1, state: 'silent' })],
    ['No signal (blocked)', "chip({ state: 'off' })", 70, (p, e, x, y) => K.chip(p, { emph: e, x, y, r: 15, sign: -1, state: 'off' })],
    ['Engaged, unsigned (CTLA-4 holding B7)', "chip({ sign: 0, state: 'silent' })", 70, (p, e, x, y) => K.chip(p, { emph: e, x, y, r: 15, sign: 0, state: 'silent' })],
    ['TOX (the exhausted family)', "toxMark({ x, y, r })", 80, (p, e, x, y) => { const c = C.tCell(p, { x, y, r: 26, state: 'resting', granules: false, emph: e }); K.toxMark(faded(p, e), { x: c.at.nucleus[0], y: c.at.nucleus[1], r: 26 }); }],
    ['TCF1 (the stem-like reserve)', "tcf1Mark({ x, y, r })", 80, (p, e, x, y) => { const c = C.tCell(p, { x, y, r: 26, state: 'resting', granules: false, emph: e }); const q = faded(p, e); K.toxMark(q, { x: c.at.nucleus[0], y: c.at.nucleus[1], r: 26 }); K.tcf1Mark(q, { x: c.at.nucleus[0], y: c.at.nucleus[1], r: 26 }); }],
    ['Padlock: terminal, TCF1 lost', "lockMark({ x, y, k })", 80, (p, e, x, y) => { const c = C.tCell(p, { x: x - 8, y: y + 4, r: 24, state: 'exhausted', emph: e }); const [lx, ly] = c.edge(-55.5, 11); K.lockMark(faded(p, e), { x: lx, y: ly, k: 7 }); }],
    ['Verdicts: yes, partly, no', "verdictMark({ kind })", 60, (p, e, x, y) => { const q = faded(p, e); ['yes', 'partial', 'no'].forEach((kind, i) => K.verdictMark(q, { x: x - 28 + i * 28, y, kind, s: 16, w: 2.4 })); }],
    ['Verdict discs', "verdictDisc({ kind })", 60, (p, e, x, y) => { const q = faded(p, e); ['yes', 'partial', 'no'].forEach((kind, i) => K.verdictDisc(q, { x: x - 30 + i * 30, y, kind, r: 11 })); }],
    ['A blocked step', "blockMark()", 60, (p, e, x, y) => K.blockMark(faded(p, e), { x: x + 14, y, stem: 42, bar: 26, w: 3 })],
    ['Capsule (a medicine by mouth)', "capsule()", 60, (p, e, x, y) => K.capsule(p, { x, y, len: 44, w: 18, emph: e })],
    ['Scalpel (surgery)', "scalpel()", 80, (p, e, x, y) => K.scalpel(faded(p, e), { x, y, s: 2.4 })],
    ['Syringe (an injection)', "syringe()", 80, (p, e, x, y) => K.syringe(p, { x: x + 3, y: y + 2, ang: 40, s: 1, emph: e })],
    ['Sample tube', "vial({ liquid })", 100, (p, e, x, y, b) => K.vial(p, { x: x - 14, y: b.y0 + 18, w: 28, h: 72, liquid: 'virus', emph: e })],
    ['Source of a close-up', "sourceRing({ to })", 80, (p, e, x, y) => { const q = faded(p, e); X.sourceRing(q, { x: x - 28, y: y + 18, r: 10, to: { x: x + 4, y: y - 34, w: 40, h: 50 } }); el('rect', { x: x + 4, y: y - 34, width: 40, height: 50, fill: INK.paper, stroke: INK.pen }, q); }],
    ['T-cell engager bridging two cells', "engagerBridge()", 90, (p, e, x, y, b) => { const t = C.tCell(p, { x, y: b.y0 + 22, r: 18, state: 'resting', granules: false, emph: e }); const ed = hostArc(p, b.x0, b.y0, b.h, 'cancer', e, { R: 64, top: 62 }); const [ex, ey] = ed(-90, 0.3); K.engagerBridge(p, { emph: e, x1: x, y1: t.edge(90)[1] + 1, x2: ex, y2: ey - 1, h: 6 }); }],
    ['Clone keys', "cloneKey({ shape })", 70, (p, e, x, y) => ['circle', 'square', 'diamond', 'triangle', 'star', 'pentagon'].forEach((shape, i) => K.cloneKey(p, { x: x - 34 + (i % 3) * 34, y: y - 14 + Math.floor(i / 3) * 29, r: 8.5, shape, emph: e }))],
    ['Receptor tips cut to their keys', "cloneSocket() + cloneKey({ base: true })", 90, (p, e, x, y) => ['diamond', 'circle'].forEach((shape, i) => { const cx = x - 24 + i * 48; K.cloneSocket(p, { x: cx, y: y - 4, r: 9, shape, ang: 90, emph: e }); K.cloneKey(p, { x: cx, y: y - 4 + (i ? 22 : 0), r: 9, shape, role: 'hot', ang: -90, base: true, emph: e }); })],
    ['Receptors and the keyed peptides they read', "clonePin() + keyPin()", 90, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'cancer', e, { top: 58 }); ['triangle', 'square', 'star'].forEach((shape, i) => { const [px, py, a] = ed([-120, -90, -60][i]); K.keyPin(p, { x: px, y: py, ang: a, len: 6, r: 4.6, shape, emph: e }); const q = K.REACH.key({ len: 6, r: 4.6 }), c = K.REACH.clone({ len: 6, r: 4.6 }), d = q.dock + c.dock + (i === 1 ? 0 : 8), [cx, cy] = ed([-118, -90, -62][i], d); K.clonePin(p, { x: cx, y: cy, ang: a + 180, len: 6, r: 4.6, shape, emph: e }); }); }],
    ['Recognition ring', "recognition()", 80, (p, e, x, y, b) => { const ed = hostArc(p, b.x0, b.y0, b.h, 'healthy', e); const q = faded(p, e); let hot = null; pins3(p, ed, (r, px, py, a) => { const m = K.mhcPin(r, { emph: e, x: px, y: py, ang: a, len: 8, r: 4, role: hot ? 'pep' : 'hot' }); hot ||= m.head; }, [-90, -64, -116]); K.recognition(q, { x: hot[0], y: hot[1], r: 8, chipR: 8, ang: -40 }); }],
    ['Lytic granule', "granule()", 70, (p, e, x, y) => { K.granule(p, { emph: e, x: x - 18, y: y + 4, r: 12 }); K.granule(p, { emph: e, x: x + 16, y: y - 6, r: 10 }); }],
    ['Granule docked at the membrane', "granule({ docked: true })", 80, (p, e, x, y, b) => { cellBody(clipped(p, b.x0, b.y0, SW, b.h), circleD(x, b.y0 + 50 - 90, 90), tone('cd8', e), { size: 180, lw: 2.2 }); K.granule(p, { emph: e, x, y: b.y0 + 49, r: 14, docked: true, dir: 1 }); }],
    ['Perforin', "perforin()", 70, (p, e, x, y) => { for (const [dx, a] of [[-22, 20], [0, -12], [22, 8]]) K.perforin(p, { emph: e, x: x + dx, y, ang: a, s: 1.6 }); }],
    ['Granzyme', "granzyme()", 70, (p, e, x, y) => { for (const [dx, dy] of [[-20, 6], [2, -8], [22, 8]]) K.granzyme(p, { emph: e, x: x + dx, y: y + dy, s: 1.6 }); }],
    ['Perforin pore, seen from above', "pore()", 80, (p, e, x, y) => K.pore(p, { emph: e, x, y, r: 26 })],
    ['Interferon-γ', "ifng()", 70, (p, e, x, y) => { K.ifng(p, { emph: e, x: x - 16, y: y - 6, r: 7 }); K.ifng(p, { emph: e, x: x + 18, y: y + 10, r: 7 }); }],
    ['Type I interferon', "ifn1({ from })", 70, (p, e, x, y) => { K.ifn1(p, { emph: e, x: x - 16, y: y - 6, r: 8 }); K.ifn1(p, { emph: e, x: x + 18, y: y + 10, r: 8, ang: 45, from: 'dc' }); }],
    ['Cytokine', "cytokine({ from: 'cd4' })", 70, (p, e, x, y) => { for (const [dx, dy] of [[-22, 4], [-6, -12], [10, 8], [26, -6]]) K.cytokine(p, { emph: e, x: x + dx, y: y + dy, r: 4.4, from: 'cd4' }); }],
    ['TGF-β', "tgfb()", 70, (p, e, x, y) => { const q = faded(p, e); K.tgfb(q, { x: x - 14, y: y - 6, a: 5 }); K.tgfb(q, { x: x + 18, y: y + 10, a: 5 }); }],
    ['Lactic acid', "lactate({ n: 3 })", 70, (p, e, x, y) => { K.lactate(p, { emph: e, x: x - 12, y, r: 4.6, n: 3 }); K.lactate(p, { emph: e, x: x + 20, y: y + 4, r: 4.6, n: 1 }); }],
    ['Adenosine', "adenosine()", 70, (p, e, x, y) => { const q = faded(p, e); K.adenosine(q, { x: x - 14, y: y + 4, a: 7 }); K.adenosine(q, { x: x + 16, y: y - 6, a: 7 }); }],
    ['Low oxygen (the dotted zone)', "lowOxygen()", 80, (p, e, x, y) => K.lowOxygen(faded(p, e), { x, y, r: 30 })],
    ['Collagen fibres', "collagen()", 70, (p, e, x, y) => K.collagen(p, { emph: e, x0: x - 44, y0: y, x1: x + 44, y1: y, n: 4, gap: 9, amp: 3, wave: 9, dense: true })],
    ['Danger signal', "danger()", 70, (p, e, x, y) => { K.danger(p, { emph: e, x: x - 14, y: y + 2, r: 12 }); K.danger(p, { emph: e, x: x + 20, y: y - 8, r: 8, rot: 20 }); }],
  ]],
];

// ------------------------------------------------------------------ draw
const main = document.getElementById('roster');
document.querySelector('[data-mode]').innerHTML = LABELS
  ? 'Labelled. The same sheet, numbered and unlabelled: <a href="_focus-roster.html?labels=0">?labels=0</a>.'
  : 'Numbered and unlabelled.';
await fontsReady();

const entries = [], spills = [];
let n = 0, glyphs = 0;
for (const [sec, list] of SECTIONS) {
  const h2 = document.createElement('h2');
  h2.textContent = sec;
  main.append(h2);
  const grid = document.createElement('div');
  grid.className = 'grid';
  main.append(grid);
  for (const [name, call, sh, draw, { cols = 1, only = EMPHS } = {}] of list) {
    n++;
    const H = HEAD + sh + PAD, W1 = cols * W + (cols - 1) * BETWEEN, sw = (W1 - 2 * PAD - (only.length - 1) * GAP) / only.length;
    const plate = document.createElement('div');
    plate.className = 'fk-plate';
    plate.style.width = W1 + 'px'; plate.style.maxWidth = '100%';
    grid.append(plate);
    const svg = el('svg', { viewBox: `0 0 ${W1} ${H}`, width: W1, height: H, class: 'fk-svg', role: 'img', 'aria-label': LABELS ? name : `Glyph ${n}` }, plate);
    svg.dataset.fkIds = `roster-${n}`;
    if (cols > 1) Object.assign(svg.style, { maxWidth: '100%', height: 'auto' });   // (a wide tile shrinks on a phone)
    if (LABELS) {
      text(svg, PAD, 24, name, 'fk-name', { fill: INK.type });
      text(svg, PAD, 41, call, 'fk-ctx', { fill: INK.type3 });
    } else {
      badge(svg, PAD + 10, 24, n, { r: 11 });
    }
    glyphs += only.length;
    only.forEach((emph, i) => {
      const x0 = PAD + i * (sw + GAP), y0 = HEAD;
      const slot = g(svg, { 'data-slot': emph });
      draw(slot, emph, x0 + sw / 2, y0 + sh / 2, { x0, y0, h: sh, sw });
      // QA: a glyph must stay inside its slot (2 px of slack), or it runs into its neighbour
      const b = [...slot.children].filter((c) => c.tagName !== 'clipPath' && !c.hasAttribute('data-bg')).map((c) => { const q = c.getBoundingClientRect(), o = svg.getBoundingClientRect(), k = W1 / o.width; return { x: (q.x - o.x) * k, y: (q.y - o.y) * k, width: q.width * k, height: q.height * k }; }).filter((q) => q.width || q.height)
        .reduce((a, q) => ({ x: Math.min(a.x, q.x), y: Math.min(a.y, q.y), r: Math.max(a.r, q.x + q.width), b: Math.max(a.b, q.y + q.height) }), { x: Infinity, y: Infinity, r: -Infinity, b: -Infinity });
      b.width = b.r - b.x; b.height = b.b - b.y;
      const over = Math.max(x0 - b.x, b.x + b.width - (x0 + sw), y0 - b.y, b.y + b.height - (y0 + sh));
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
    `${entries.length} entities, ${glyphs} glyphs. Label audit: ${rep.texts} texts, smallest ${rep.min} px, ${rep.small.length} under 12 px, ${rep.overlaps.length} overlaps, ${rep.offStage.length} off the plate; ${spills.length} glyphs outside their slot.`,
    ...rep.small, ...rep.overlaps, ...rep.offStage, ...spills,
    '',
    'Palette separation (dev/palcheck.js):',
    ...Object.entries(pal.scenes).map(([k, v]) => `  scene ${k}: min dE ${v.min} (${v.minPair}); under CVD ${v.minCvd} (${v.minCvdPair})`),
    ...Object.entries(pal.families).map(([k, v]) => `  family ${k}: min dE ${v.min} (${v.minPair})${v.minCvd != null ? `; under CVD ${v.minCvd} (${v.minCvdPair})` : ''}`),
    ...Object.entries(pal.grounds).flatMap(([k, v]) => [`  hero ground ${k} ${v.ground}: nearest cell ${v.minCell} dE ${v.min}; under CVD ${v.minCvdCell} ${v.minCvd}; text ink ${v.text}:1`, ...(v.flat.length ? [`    body the ground's colour: ${v.flat.join(', ')}`] : [])]),
    `  ${pal.fails.length} fails:`, ...pal.fails.map((f) => `    ${f}`),
    '  named properties:', ...pal.named.lines.map((l) => `    ${l}`),
  ];
  pre.textContent = lines.join('\n');
  main.append(pre);
}
window.__roster = { labels: LABELS, entries: entries.map(({ n, name, section, call }) => ({ n, name, section, call })), audit: rep, spills, palcheck: pal, ready: true };
