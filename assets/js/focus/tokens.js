//# allFunctionsCalledOnLoad
// Focus kit · colour tokens. Paper, inks and washes.
//   INK       the stock and the inks every figure shares: paper, plate, frame, type, leaders, and `pen`, the one
//             warm black of every drawn contour. The page stock is the site's own (plate, paper).
//   tone set  { paper, base, deep, core }: one hue in close steps. `base` is the wash a part is filled with, `deep`
//             the second wash (its shade on the side away from the light), `core` the pooled pigment (the tint of
//             its inner lines) and `paper` the light left on its lit shoulder.
//   MOL       the sets of molecules, by the shape library's chain keys (shapes.js) and by the kit's own parts
//   CELL      the sets of cells, { cyt, nuc }: cytoplasm and nucleus; cellSet(entity) finds one by any kit name
//   quiet(set, emph), stepped(set, emph), nucleusOf(sets, emph, r), inkAt(emph), innerInk(set, emph), tintOf(cyt), lipidOf(cyt, emph),
//   washOf(set, node), rich(set, step, night), drained(set, k), heroOf(node), inHero(fn, ground)
//             the value rule and the derived paints the drawing modules share
//   PALETTE   the whole-guide identity tone of each entity, read from its set; ramp() gives its four steps
//   ROLE      the molecular roles as { lit, sh, line, text, ink }, read from MOL; roleSet(name) gives the set
//   tone(entity, emph), membraneTone(entity, emph)      what a cell glyph and a bilayer are painted with
// Emphasis is the value rule: 'subject' deep and saturated under a black pen line, 'context' quieter and paler
// under a warm grey line, 'faint' receded.
// dev/palcheck.js scores these tones in the scenes that share them: run it before changing a value here.
import { NS } from './svg.js';

export const INK = Object.freeze({
  paper: '#f8f4ea',   // cream stock: loupe interiors, the cleft between two cells
  plate: '#f4ede2',   // the stage plate (focus.css)
  frame: '#d5ccc1',   // hairline frame, tally tile rules
  type: '#1d1c1a', type2: '#4e4941', type3: '#645e55',
  lead: '#90847a',    // leaders, dial ticks
  pen: '#2a221d',     // the contour of every drawn thing: one warm black
  cond: '#3d3026', condSh: '#2a1f17',   // a condensed (apoptotic) nucleus
  coil: '#d9cfc3',    // helix stripes
  white: '#ffffff',
});
/** the ground the washes are mixed toward: the stage plate */
export const PAPER = INK.plate;
/** the pen's ink, and its two quieter steps (secondary lines; ghosted paths and rules) */
export const PEN = INK.pen, INK2 = '#5d5148', INK3 = '#8d8073';
export const RULE = '#e1d6c2';

// ------------------------------------------------------------------ colour math
const rgbs = new Map();   // the colours asked for, as [r, g, b]
const rgbOf = (hex) => { let c = rgbs.get(hex); if (!c) { if (rgbs.size > 4000) rgbs.clear(); rgbs.set(hex, c = hexToRgb(hex)); } return c; };
export function hexToRgb(hex) {
  let h = String(hex).trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));
const hex2 = (x) => HEX[Math.max(0, Math.min(255, Math.round(x)))];
export const rgbToHex = (c) => `#${hex2(c[0])}${hex2(c[1])}${hex2(c[2])}`;
/** mix colour a toward b by t (sRGB) */
export function mix(a, b, t) {
  const A = rgbOf(a), B = rgbOf(b);
  return `#${hex2(A[0] + (B[0] - A[0]) * t)}${hex2(A[1] + (B[1] - A[1]) * t)}${hex2(A[2] + (B[2] - A[2]) * t)}`;
}
const toLin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const toSrgb = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(Math.max(0, c), 1 / 2.4) - 0.055);
export function oklab(hex) {
  const [R, G, B] = hexToRgb(hex).map(toLin);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export function fromOklab([L, a, b]) {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return rgbToHex([toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)]);
}
const lch = (hex) => { const [L, a, b] = oklab(hex); return [L, Math.hypot(a, b), Math.atan2(b, a)]; };
const fromLch = (L, C, h) => fromOklab([L, C * Math.cos(h), C * Math.sin(h)]);
export function luminance(hex) {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
/** WCAG contrast ratio */
export function contrast(a, b) {
  const A = luminance(a), B = luminance(b);
  return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05);
}
/** the colour, darkened in OKLab (hue kept) until it reaches `min` contrast on `bg`: for text */
export function textOn(hex, bg = INK.plate, min = 4.6) {
  let [L, C, h] = lch(hex), out = hex;
  for (let i = 0; i < 60 && contrast(out, bg) < min; i++) { L -= 0.01; out = fromLch(L, C, h); }
  return out;
}

// ------------------------------------------------------------------ tone sets
/** a tone set: the wash, the second wash, the pooled pigment and (default: the wash gone nearly to paper) the reserved light */
export const T = (base, deep, core, paper = null) => Object.freeze({ base, deep, core, paper: paper || mix(base, PAPER, 0.86) });

/** the guide's sign for a drug: a dark umber, flat */
export const DRUG = '#4a3322';

// Molecules. The keys are the chain keys of shapes.js, then the kit's own parts.
//   T-cell blues lie between a violet blue and a greenish one (OKLab hue about -100 to -112).
//   PD-1 is a deep ink blue and PD-L1 a clearly lighter carmine: they stay apart in greyscale (palcheck V1).
//   CD3 is a pale grey, so that the receptor leads within its complex.
//   Vermilion is kept for what is foreign or changed: a virus and its peptides, a mutated residue. Binding loops are orange gold.
export const MOL = Object.freeze({
  tcra: T('#9cbad9', '#7299c4', '#2d5689'), tcrb: T('#5c8bc2', '#3e6ba6', '#214981'), cdr: T('#f29a2e', '#d67a18', '#9a530a', '#fbdcae'),
  mhc: T('#d3bd98', '#bb9c6e', '#8e754a'), b2m: T('#cfcbb9', '#aeaa94', '#807c69'),
  pep: T('#e0492b', '#b9331a', '#84210f', '#f6c3ae'), self: T('#9f9281', '#807466', '#4d443a', '#e1dacf'),
  cd3: T('#cbd3de', '#aab5c5', '#778498'), zeta: T('#b3bcc9', '#939eae', '#677386'),
  heavy: T('#d8a84e', '#bb8932', '#8a601b'), light: T('#ebd8a6', '#d3bb7b', '#a38b4f'), gly: T('#b4c19c', '#93a47a', '#6a7b52'),
  bond: T('#c2912f', '#a8781f', '#6f4d10'), drugbond: T(DRUG, '#33221a', '#1e1410', '#a08a78'),
  pd1: T('#1c548f', '#053a70', '#01244b', '#b7c9e2'), pdl1: T('#cc5873', '#ac3c58', '#7d2039', '#f3ccd2'),
  fcr: T('#8aaab0', '#688b91', '#456a70'), cd8: T('#93abd6', '#708bbd', '#4a6396'), cd4: T('#94b0cc', '#7092b1', '#486989'),
  lfa1a: T('#c3bcae', '#a39b8b', '#787062'), lfa1b: T('#aea697', '#8f8777', '#665f52'), icam1: T('#cdbf9f', '#af9f7c', '#857656'),
  cd2: T('#a3bccb', '#829eaf', '#5a7687'), cd58: T('#ccbb9f', '#ae9c7e', '#847258'), cd45: T('#b0b9aa', '#90998a', '#697164'),
  gzb: T('#79a67c', '#578560', '#375f40', '#d3e3cf'), sub: T('#e0492b', '#b9331a', '#84210f'), pfn: T('#8bb08a', '#688f6b', '#44674a'), pfnin: T('#b4c2a8', '#93a486', '#6c7d61'),
  kin: T('#93b5a8', '#719588', '#4d6e62'), phos: T('#e6b446', '#c2921f', '#8b650f'), cyt: T('#cbc4ad', '#aba48c', '#827c67'),
  ptA: T('#bfa684', '#9f8563', '#765f43'), ptB: T('#a58a68', '#866c4c', '#5f4a32'), ptC: T('#d0c4ab', '#b0a48a', '#877d66'),
  b7: T('#a2d4bf', '#7eb69e', '#487f68'), cd28: T('#4fa7a3', '#318682', '#115657', '#d3edea'), ctla4: T('#41609f', '#2a4681', '#142b59', '#c3d0e6'),
  mhc2a: T('#cfc0a2', '#b0a07f', '#877960'), mhc2b: T('#bcbca2', '#9c9c82', '#757560'),
  cyk: T('#e3ae72', '#c58c4c', '#956530'), ag1: T('#bf96b6', '#a07597', '#775170'), ag2: T('#ca9494', '#aa7171', '#7f4e4e'),
  section: T('#ecd9c0', '#d9bf9c', '#a98c66', '#f6ecdc'), pepsection: T('#f3b29c', '#e08f77', '#a9553f', '#fbe0d6'),
  // the kit's own parts
  il2rb: T('#9db6d6', '#7b97bd', '#526d95'), gc: T('#b9c4d2', '#97a5b9', '#6c7a90'), stat: T('#d9c6a0', '#bca77c', '#8f7c56'), drug: T('#463326', '#312319', '#1d140e', '#a59589'),
  dnaA: T('#c9b7d3', '#a88fb8', '#77598c'), dnaB: T('#dccfe2', '#bfaacb', '#8c72a0'),
  antigen: T('#cbbadd', '#ae98c1', '#7a638d'),                 // a surface target (CD19, HER2): lavender
  alarm: T('#faca22', '#d8a118', '#7a5a0c', '#fbeeb8'),        // danger signals and stress ligands: a full warm yellow, a step from the light chain's cream and from a bacterium's lime
  brake: T('#982647', '#791434', '#530821', '#efc4cb'),        // the inhibitory signal: deep carmine
  go: T('#2b8171', '#126558', '#00453b', '#bcdcd3'),           // the activating signal: viridian
  linker: T('#738291', '#566575', '#364452', '#cad2da'),       // ADC linkers, CAR hinges: slate
  warhead: T('#493a2d', '#32261b', '#1e140c', '#aea296'),      // an ADC's payload, a splinter: umber
  granM: T('#454482', '#312f68', '#1d184b', '#b8bbdb'),        // mast-cell granules: indigo
  cd79: T('#be8f48', '#9e712c', '#6e4b11'),                    // Igα / Igβ beside the B-cell receptor: deep ochre
  mouse: T('#809cb6', '#5f7e9b', '#385571', '#cdd9e6'),        // mouse-derived antibody parts
  none: T('#d8d0c3', '#c0b6a7', '#908475'),                    // "no binding": neglect
  // proteins.js
  comp: T('#c4cbd0', '#a3adb6', '#69747f'),                    // complement: the grey blue of tissue fluid
  sensor: T('#7d9ac6', '#5c7bab', '#2f4d7e'),                  // a pattern-recognition sensor: slate blue, light enough to show its repeats
  plum: T('#9b5f98', '#7c417a', '#4b1a49', '#ead5e7'),         // a cancer cell's own signalling proteins, outside the cell
  plumIn: T('#c9a3c6', '#ae82ab', '#74486f', '#f0e2ee'),       // ... and inside it: a step paler
  sugar: T('#a9c79a', '#87a878', '#557548'),                   // a sugar on a ligand: leaf green
  ribo: T('#c9c8d2', '#a9a8b6', '#6f6d80'),                    // a ribosome: grey lilac
  trna: T('#c6c0df', '#a59dc6', '#6c6294'),                    // a transfer RNA: violet
  factor: T('#b7bd82', '#979e5f', '#666c34'),                  // a release factor: olive
  pol: T('#d5cfc0', '#b8b09d', '#857d69'),                     // RNA polymerase: stone
});

// Cells: cytoplasm and nucleus. The first ten are the style's own; the rest are drawn in the same family, each in
// the hue the guide's text gives it. A nucleus is deep enough for the value rule to show in greyscale: from subject
// to context it lightens by STEP x 0.5 in OKLab (stepped()), and it must still stand off its own pale wash there, so
// the nuclei of the pale cells (helper, B, healthy, thymocyte, fibroblast, epithelium) lie at lightness 0.72 or under.
const C2 = (cyt, nuc) => Object.freeze({ cyt: T(...cyt), nuc: T(...nuc) });
/** a tone set drained toward a warm grey by k: an exhausted cell's colour (its line drains least) */
export const drained = (t, k = 0.5) => { const G = '#cbc6bf'; return T(mix(t.base, G, k), mix(t.deep, G, k), mix(t.core, G, k * 0.7), mix(t.paper, G, k * 0.5)); };
const KILLER = C2(['#9dbadc', '#7397c6', '#42679f'], ['#4168a5', '#254987', '#021a57', '#b4c8e4']);
export const CELL = Object.freeze({
  killer: KILLER,
  helper: C2(['#c4d7e9', '#a2bdd8', '#6e90b4'], ['#6e96bd', '#4b78a4', '#234c7a', '#cfddeb']),
  b: C2(['#f1de9e', '#dfc269', '#ae8e30'], ['#b68900', '#946500', '#805d00', '#e7d8a2']),
  plasma: C2(['#e6c078', '#cf9f4c', '#9c7124'], ['#b98636', '#93661e', '#6b4810', '#ecd4a6']),
  nk: C2(['#eecaad', '#d9a683', '#a87652'], ['#ae7149', '#87512d', '#4d2100', '#e5ccb9']),
  macro: C2(['#f4c59f', '#e9a177', '#bb6e46'], ['#de7e57', '#b75b39', '#9b2400', '#fbd7c5']),
  dc: C2(['#98bb95', '#6b9a72', '#3f6a4a'], ['#437556', '#27573c', '#002714', '#c6d8c3']),
  // a neutrophil: rose, deep enough to be seen in blood (GROUND.blood) and cooler than a macrophage's orange; its
  // lobes a plum rose, which tells it from the vessel's lining, whose wash is close to its own
  neutro: C2(['#ecc3bb', '#daaaa4', '#aa7a76'], ['#9c476a', '#7b314e', '#652a38', '#e2bdc6']),
  cancer: C2(['#dcbad3', '#c497ba', '#8e5886'], ['#6f1c6d', '#500051', '#2e0031', '#e1c0d9']),
  // a body cell: sand, its hue turning from straw toward tan as it deepens (a straw yellow made deep is khaki)
  healthy: C2(['#ebe0ca', '#dbc9ab', '#ab916f'], ['#b8a07f', '#987b58', '#665019', '#efe6d7']),
  // a regulatory T cell: slate violet, its chromatin light enough for FOXP3's dark marks
  treg: C2(['#b9b9d9', '#9899c2', '#656593'], ['#736fa8', '#554f87', '#372a6e', '#cecfe5']),
  // a developing T cell: the palest of the T-cell blues, its nucleus a grey slate beside theirs
  thymocyte: C2(['#dbe6f2', '#c2d3e6', '#88a1bf'], ['#8492a3', '#61758d', '#344c6b', '#ccd5e0']),
  // an exhausted T cell: the killer drained toward a warm grey
  exhausted: Object.freeze({ cyt: drained(KILLER.cyt, 0.5), nuc: drained(KILLER.nuc, 0.4) }),
  // a tumour-associated macrophage
  tam: C2(['#f4c59f', '#e9a177', '#bb6e46'], ['#de7e57', '#b75b39', '#9b2400', '#fbd7c5']),   // the macrophage's own orange: a mood does not change who it is
  // no cell: the V segments of a receptor gene, rose
  geneV: C2(['#e8b6c7', '#d092a8', '#9d5d76'], ['#aa647a', '#87455b', '#4d0024', '#efd1d7']),
  // a myeloid-derived suppressor cell: olive
  mdsc: C2(['#c8cc98', '#a9ae6c', '#757a39'], ['#72792b', '#565d0b', '#44490d', '#cfd3ae']),
  // a mast cell: rose lilac (its granules are MOL.granM)
  mast: C2(['#c6b8cb', '#ac9ab1', '#7d6a83'], ['#75607c', '#59455f', '#27162b', '#c7bdca']),
  fibroblast: C2(['#d0bb9a', '#b79a6e', '#886c3e'], ['#998a6f', '#7c6d55', '#7e6d51', '#efe9d8']),
  endothelium: C2(['#dabbb4', '#c79b91', '#966861'], ['#b56f68', '#91504c', '#5b2d2b', '#eacec9']),
  // a red cell: a dusky rose, kept clear of the peptide's vermilion; `nuc` is its deeper rim (it has no nucleus)
  rbc: C2(['#d98f80', '#c06f61', '#8f4a40', '#f0cbc2'], ['#c06f61', '#a05348', '#763a32', '#ead3c3']),
  // a platelet: a grey fragment; `nuc` is the tone of its granules
  platelet: C2(['#cfd1d7', '#b1b4bd', '#737783'], ['#9196a2', '#707582', '#4d576d', '#d6d9df']),
  // a bacterium: yellow green; `nuc` is its nucleoid
  bacteria: C2(['#b7ce7b', '#97b050', '#5b7225'], ['#647c20', '#495e04', '#324201', '#d3e2ad']),
  // a virus: a pale envelope round a vermilion capsid (`nuc`)
  virus: C2(['#fcc5b7', '#ef9f8d', '#be604d'], ['#e0492b', '#b9331a', '#84210f', '#f6c3ae']),
  // an epithelial cell (the thymus's): a greyer, greener sand than a body cell's
  epithelium: C2(['#e1dbc5', '#ccc4a6', '#998f6d'], ['#a39874', '#837852', '#5a4f2f', '#e6e0c9']),
});
export const GRANULE = T('#6f9f74', '#4c7d56', '#2f5a3a', '#cfe1cb');   // lytic granules: green
export const MEMB = T('#ecdfc6', '#d9c7a5', '#a8946e', '#f6efe0');      // a membrane in section, of no named cell
export const BLOOD = CELL.rbc.cyt;
export const COLLAGEN = T('#dccaa8', '#bda47b', '#8f7752', '#efe6d2');
export const FIBRO = CELL.fibroblast;
export const MUSCLE = T('#d6b096', '#bd8f73', '#86604a');               // the smooth muscle of an artery's coat
export const LYMPH = T('#ebe5c8', '#d8cfa6', '#a79d6e', '#f7f2e2');     // lymph in a vessel: straw
const NODE = T('#c9dae9', '#a8c1d8', '#698aa9');                         // the lymph node's wash (palette key `lymph`): the T cells' blue, pale

// ------------------------------------------------------------------ the value rule
/** emphasis as a number, and as the opacity of things drawn without a tone of their own */
export const EMPH = Object.freeze({ subject: 1, context: 0.5, faint: 0.26 });
/** an explicit opacity wins; else the emphasis's (subject: no attribute) */
export const emphOpacity = (emph, opacity = null) => (opacity != null ? opacity : emph && emph !== 'subject' ? EMPH[emph] ?? 1 : null);
/** emphasis as a number: 'subject' | 'context' | 'faint', or 0..1 */
export const emphOf = (e) => (typeof e === 'string' ? EMPH[e] ?? 1 : e ?? 1);
const quietCache = new WeakMap();
/**
 * A tone set taken back a little toward a warm grey and then toward the paper: emph 1 is the subject, 0.5 context,
 * 0.26 faint. The wash pales most and the core least, so that a context cell keeps its own hue and a line to be told
 * by: it is quieter, never grey.
 */
export function quiet(t, emph = 1) {
  emph = emphOf(emph);
  if (emph >= 0.999) return t;
  let m = quietCache.get(t);
  if (!m) quietCache.set(t, m = new Map());
  let q = m.get(emph);
  if (!q) {
    const k = 1 - emph, g = (c, f) => mix(mix(c, '#b7ab99', k * 0.1), PAPER, k * f);
    m.set(emph, q = Object.freeze({ base: g(t.base, 0.62), deep: g(t.deep, 0.6), core: g(t.core, 0.22), paper: mix(t.paper, PAPER, k * 0.8) }));
  }
  return q;
}
/** the pen's ink at an emphasis: context lines are a warm grey, never black; below context they pale toward the paper too, so that a field of faint cells stays a ground */
export const inkAt = (emph = 1) => { emph = emphOf(emph); return emph >= 0.999 ? PEN : mix(mix(PEN, '#a3978a', Math.min(1, (1 - emph) * 1.25)), PAPER, Math.max(0, 0.5 - emph) * 1.25); };
/** an inner line (a domain over a domain, a nucleus): finer than the contour, in a deep tone of the part's own hue */
export const innerInk = (t, emph = 1) => mix(inkAt(emph), t.core, 0.6);
/** the value rule's step for what carries a cell's identity, its nucleus: OKLab lightness per unit of 1 - emphasis */
export const STEP = 0.4;
const stepCache = new WeakMap();
/**
 * A tone set taken a fixed step lighter in OKLab: STEP x (1 - emph), which is 0.2 at context and 0.3 at faint, losing
 * chroma as it goes and stopping short of the paper. A cell's nucleus is drawn with it, so that in a trio of subject,
 * context and faint the subject can be pointed to in greyscale whatever its hue; quiet() serves washes, whose steps
 * are small by design. The core (the tint of lines) lightens least.
 */
export function stepped(t, emph = 1) {
  emph = emphOf(emph);
  if (emph >= 0.999) return t;
  let m = stepCache.get(t);
  if (!m) stepCache.set(t, m = new Map());
  let q = m.get(emph);
  if (!q) {
    const k = 1 - emph, top = 0.845 + 0.05 * k;
    const up = (hex, f, cap) => { const [L, a, b] = oklab(hex), c = 1 - 0.8 * k * f; return fromOklab([Math.max(L, Math.min(cap, L + STEP * k * f)), a * c, b * c]); };
    m.set(emph, q = Object.freeze({ base: up(t.base, 1, top), deep: up(t.deep, 1, top - 0.035), core: up(t.core, 0.6, top - 0.1), paper: mix(t.paper, PAPER, k * 0.8) }));
  }
  return q;
}
const nucCache = new WeakMap();
/**
 * nucleusOf(S, emph, r) → the tone set the nucleus of a cell { cyt, nuc } is drawn with at an emphasis: stepped(), but
 * always deeper than the cytoplasm it lies in (by 0.045 in OKLab lightness), or a pale cell in context is a disc with a
 * hole of light in it. r: the cell's radius; one of 16 px and under is one of a crowd, and gives up less of its
 * nucleus's depth and colour (at least 0.09 below the cytoplasm at context, 0.05 at faint), so that a crowd in context
 * keeps its dark centres and the subject still leads it.
 */
export function nucleusOf(S, emph = 1, r = 99) {
  emph = emphOf(emph); const small = r <= 16;
  if (emph >= 0.999) return S.nuc;
  let m = nucCache.get(S.nuc);
  if (!m) nucCache.set(S.nuc, m = new Map());
  const key = `${S.cyt.base}/${emph}/${small ? 1 : 0}`;
  let q = m.get(key);
  if (!q) {
    const t = stepped(S.nuc, emph), k = 1 - emph, f = small ? 0.84 : 1, L0 = oklab(S.nuc.base)[0], Lt = oklab(t.base)[0], gap = small ? (k < 0.6 ? 0.09 : 0.05) : 0.045;
    const to = Math.min(L0 + (Lt - L0) * f, Math.max(L0 + 0.1 * (k / 0.5), oklab(quiet(S.cyt, emph).base)[0] - gap)), d = to - Lt, c = small ? 1.3 : 1.12;
    const move = (hex) => { const [L, a, b] = oklab(hex); return fromOklab([Math.max(0, L + d), a * c, b * c]); };
    m.set(key, q = Object.freeze({ base: move(t.base), deep: move(t.deep), core: move(t.core), paper: d < -0.02 ? mix(t.paper, move(t.base), 0.35) : t.paper }));
  }
  return q;
}
/**
 * A tone set as a hero prints it. A hero's cell is the diagram's cell, lit the same way: a pale body under a wash that
 * deepens from the light to the shade, on a ground that is a colour and sets it off. So the set keeps its steps, with a
 * little more colour (c, a factor on its chroma), dL on its lightness and hue (deg) on its hue; the reserved light
 * stays, and the shade goes a little deeper than the wash, so that the round of the body carries at a poster's size.
 * night: on the cover's deep ground, where a pale cell glares: a step deeper and fuller, its shade turned toward the ground.
 */
/** the cover's ground, a deep ink blue (HERO.ground.deep; tokens.css --fk-hero-deep) */
export const NIGHT = '#00284e';
const richCache = new WeakMap();
export function rich(t, { c = 1.16, dL = -0.012, hue = 0 } = {}, night = false) {
  let m = richCache.get(t);
  if (!m) richCache.set(t, m = new Map());
  const key = `${c}/${dL}/${hue}/${night ? 1 : 0}`;
  let q = m.get(key);
  if (!q) {
    const ch = Math.cos((hue * Math.PI) / 180), sh = Math.sin((hue * Math.PI) / 180), at = (hex, l, k) => { const [L, a, b] = oklab(hex); return fromOklab([Math.max(0, Math.min(1, L + l)), (a * ch - b * sh) * k, (a * sh + b * ch) * k]); };
    q = night
      ? T(at(t.base, dL - 0.03, c * 1.12), mix(at(t.deep, dL - 0.05, c * 1.12), NIGHT, 0.1), mix(t.core, NIGHT, 0.2), at(t.paper, -0.015, c * 1.1))
      : T(at(t.base, dL, c), at(t.deep, dL * 1.5 - 0.012, c), at(t.core, dL, c * 0.96), at(t.paper, 0, c));
    m.set(key, q);
  }
  return q;
}
const turnCache = new WeakMap();
/**
 * A tone set turned by deg of OKLab hue and dL lighter: a subclone of a cell, of its hue family still, told from its
 * parent in colour and (dL) in greyscale. The shade moves with the wash; the core, the tint of lines, half as far.
 */
export function turned(t, deg = 0, dL = 0) {
  if (!deg && !dL) return t;
  let m = turnCache.get(t);
  if (!m) turnCache.set(t, m = new Map());
  const key = `${deg}/${dL}`;
  let q = m.get(key);
  if (!q) {
    const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
    const rot = (hex, l) => { const [L, a, b] = oklab(hex); return fromOklab([Math.max(0, Math.min(1, L + l)), a * c - b * s, a * s + b * c]); };
    m.set(key, q = T(rot(t.base, dL), rot(t.deep, dL * 0.9), rot(t.core, dL * 0.5), rot(t.paper, dL * 0.5)));
  }
  return q;
}
/**
 * heroOf(node) -> the hero ground a node is drawn on ('warm' | 'cool' | 'deep', or true for one without a named
 * ground), or null outside a hero. A hero is a stage with class fk-hero (hero.js) or a figure the build stamped
 * data-ground. Drawing modules read it to take a hero's tones (rich) and, on the deep ground, its line.
 */
export function heroOf(node) {
  let n = node;
  while (n && n.nodeType === 1) {
    if (n.classList && n.classList.contains('fk-hero')) { const f = n.closest ? n.closest('[data-ground]') : null; return (f && f.dataset.ground) || true; }
    const on = n.getAttribute('data-ground'); if (on) return on;
    n = n.parentNode;
  }
  return null;
}
/** the pale tint a cell's interior takes in a working diagram: lighter than any protein in front of it, never grey */
export const tintOf = (cyt, f = 0.7) => mix(mix(mix(cyt.base, cyt.deep, 0.25), '#ffffff', f * 0.72), PAPER, 0.22);
/** the bilayer of a cell, from its cytoplasm set: head groups and leaflets in its tint, a pale core, the midline, the edge */
export function lipidOf(cyt, emph = 1) {
  const c = quiet(cyt, emph);
  return { head: mix(c.base, c.deep, 0.1), core: mix(c.base, PAPER, 0.82), mid: mix(c.base, PAPER, 0.45), line: mix(c.core, c.deep, 0.4), face: mix(c.base, PAPER, 0.52), leaflet: mix(mix(c.base, c.deep, 0.3), PAPER, 0.2) };
}

/**
 * The tints of grounds: tissue (tumour, stroma, healthy, marrow), what fills a vessel (blood, lymph) and the zones of a
 * lymph node (sinus, cortex, zone: the T cells', follicle). One place, one tint, whichever module draws it.
 */
export const GROUND = Object.freeze({
  tumour: tintOf(CELL.cancer.cyt, 0.62), stroma: mix(COLLAGEN.paper, PAPER, 0.25), healthy: mix(tintOf(CELL.healthy.cyt, 0.5), PAPER, 0.15),
  blood: mix(tintOf(BLOOD), INK.paper, 0.35), marrow: mix(tintOf(BLOOD), INK.paper, 0.55), lymph: mix(LYMPH.base, PAPER, 0.25),
  sinus: mix(LYMPH.base, PAPER, 0.2), cortex: mix(COLLAGEN.paper, PAPER, 0.3), zone: tintOf(NODE, 0.42), follicle: mix(mix(tintOf(CELL.b.cyt, 0.6), CELL.b.cyt.base, 0.2), CELL.b.cyt.deep, 0.22),
});
/** a ground's tint at an emphasis: a ground is quiet already, so only `faint` pales it */
export const groundAt = (c, emph = 1) => (emphOf(emph) < 0.4 ? mix(c, PAPER, 0.4) : c);

// A wash that settles: one linear gradient a tone, lighter toward the light. Its <linearGradient> is made once
// under the stage root that holds `node` (the element with data-fk-ids), with an id unique to that root.
const washes = new WeakMap();
/**
 * washOf(set, node, { flat }) → a paint for the `fill` attribute: `url(#…)`, or the flat base where a gradient cannot
 * go: outside a stage root (a detached group, a canvas sprite's hidden lab: sprites.js reads no gradients). Use it from
 * radius 36 up (in a hero, whose cells are few, from 26: cells.js levelIn); smaller things are flat. hero.js retones it.
 */
export function washOf(t, node = null, { flat = false } = {}) {
  let root = node;
  while (root && !(root.getAttribute && root.getAttribute('data-fk-ids'))) root = root.parentNode;
  if (!root || flat) return t.base;
  let made = washes.get(root);
  if (!made) washes.set(root, made = new Map());
  const key = t.base.slice(1) + t.deep.slice(1) + t.paper.slice(1);
  let g = made.get(key);
  if (!g || !g.parentNode) {
    const doc = root.ownerDocument, host = root.defs && root.defs.parentNode === root ? root.defs : root.insertBefore(doc.createElementNS(NS, 'defs'), root.firstChild);
    g = doc.createElementNS(NS, 'linearGradient');
    for (const [k, v] of [['id', `${root.dataset.fkIds}-w${key}`], ['x1', 0.1], ['y1', 0], ['x2', 0.9], ['y2', 1]]) g.setAttribute(k, v);
    for (const [o, c] of [[0, mix(t.base, t.paper, 0.5)], [0.5, t.base], [1, mix(t.base, t.deep, 0.55)]]) { const s = doc.createElementNS(NS, 'stop'); s.setAttribute('offset', o); s.setAttribute('stop-color', c); g.appendChild(s); }
    host.appendChild(g);
    made.set(key, g);
  }
  return `url(#${g.id})`;
}

// ------------------------------------------------------------------ entities
// names the figures use for the same entities
const ALIAS = {
  macrophage: 'm1', tam: 'm2', dc: 'dendritic', self: 'healthy', drug: 'antibody', killer: 'cd8',
  helper: 'cd4', regulatory: 'treg', b: 'bCell', bcell: 'bCell', natural: 'nk', splinter: 'payload',
  macro: 'm1', neutro: 'neutrophil', epi: 'epithelium', ctec: 'epithelium', mtec: 'epithelium',
};
const deeper = (t) => T(t.deep, t.core, mix(t.core, PEN, 0.45), mix(t.base, t.paper, 0.6));
const pair = (t) => Object.freeze({ cyt: t, nuc: deeper(t) });
// every palette key's sets: a cell's own pair, or a molecule's or a ground's set with a deeper one for what lies in it
const SETS = Object.freeze({
  healthy: CELL.healthy, cancer: CELL.cancer, cd8: CELL.killer, cd4: CELL.helper, treg: CELL.treg, thymocyte: CELL.thymocyte,
  exhausted: CELL.exhausted, bCell: CELL.b, plasma: CELL.plasma, nk: CELL.nk, m1: CELL.macro, m2: CELL.tam, geneV: CELL.geneV,
  dendritic: CELL.dc, neutrophil: CELL.neutro, mdsc: CELL.mdsc, mast: CELL.mast, fibroblast: CELL.fibroblast,
  endothelium: CELL.endothelium, rbc: CELL.rbc, platelet: CELL.platelet, bacteria: CELL.bacteria, virus: CELL.virus,
  epithelium: CELL.epithelium,
  antibody: pair(MOL.heavy), mhc: pair(MOL.mhc), selfPeptide: pair(MOL.self), foreignPeptide: pair(MOL.pep),
  inhibitory: pair(MOL.brake), activating: pair(MOL.cd28), cytotoxic: pair(GRANULE), antigen: pair(MOL.antigen),
  mastGranule: pair(MOL.granM), b7: pair(MOL.b7), danger: pair(MOL.alarm), payload: pair(MOL.warhead),
  linker: pair(MOL.linker), mouse: pair(MOL.mouse), lymph: pair(NODE), ecm: pair(COLLAGEN),
});
/**
 * cellSet(entity, hero) → { cyt, nuc }: the cytoplasm and nucleus sets of any kit entity or alias (cd8 | killer, cd4 | helper,
 * treg, thymocyte, exhausted, bCell | b, plasma, nk, m1 | macrophage, m2 | tam, geneV, mdsc, dendritic | dc, neutrophil, mast,
 * healthy | self, cancer, fibroblast, endothelium, rbc, platelet, bacteria, virus, epithelium, lymph, ecm, and the
 * molecular palette keys, whose `cyt` is the molecule's own set). hero: true gives the sets a hero draws with (rich()),
 * 'deep' those of the cover's night ground.
 */
const heroSets = new Map();
export function cellSet(entity, hero = false) {
  const s = SETS[entity] || SETS[ALIAS[entity]];
  if (!s) throw new Error(`focus: no tone set for "${entity}"`);
  if (!hero) return s;
  const night = hero === 'deep', key = `${night ? 1 : 0}/${ALIAS[entity] || entity}`;
  let h = heroSets.get(key);
  if (!h) { const [cyt, nuc] = HERO_STEP[ALIAS[entity] || entity] || [{}, {}]; heroSets.set(key, h = Object.freeze({ cyt: rich(s.cyt, cyt, night), nuc: rich(s.nuc, { c: 1.06, dL: 0, ...nuc }, night) })); }
  return h;
}
const receptorSets = new Map();
/** the set a cell's own receptors take (proteins.js `host`): its body's hue, two steps deeper, so that they show on it and can lead */
export function receptorSet(entity) {
  let t = receptorSets.get(entity);
  if (!t) { const c = cellSet(entity).cyt; receptorSets.set(entity, t = T(mix(c.deep, c.core, 0.22), mix(c.deep, c.core, 0.6), mix(c.core, PEN, 0.2), mix(c.base, PAPER, 0.5))); }
  return t;
}
// Where a cell's step in a hero is not rich()'s own, for [its wash, its nucleus]. The cancer cell goes a step deeper, so
// that its pale body stands off the warm ground in value too, and the killer T cell a longer one, so that the two, which
// most heroes set side by side, part in value as well as in hue; the cancer cell's nucleus is lit enough for its
// chromatin to show. A body cell's sand turns a little toward tan (a straw yellow made deep is khaki), and its nucleus
// gives up some colour, which the heroes' own fuller nuclei put back. Pathogens keep their tones.
const HERO_STEP = {
  cd8: [{ dL: -0.05, c: 1.14 }, {}], cancer: [{ dL: -0.032, c: 1.14 }, { dL: 0.03, c: 0.96 }], healthy: [{ dL: 0, c: 1.1, hue: -4 }, { hue: -2, c: 0.86 }],
  nk: [{ dL: -0.03, c: 1.2 }, {}], neutrophil: [{ dL: 0.004, c: 1.02 }, {}],
  bacteria: [{ dL: 0, c: 1 }, { c: 1 }], virus: [{ dL: 0, c: 1 }, { c: 1 }],
};

/**
 * Whole-guide identity tones, one per entity: the tone a reader would name it by. Each is read from the entity's set:
 * the nucleus for the cells that are known by a deep tone, the deeper cytoplasm for the pale ones, the wash for molecules.
 */
export const PALETTE = Object.freeze({
  healthy: CELL.healthy.cyt.deep, cancer: CELL.cancer.nuc.base, cd8: CELL.killer.nuc.base, cd4: CELL.helper.nuc.base, treg: CELL.treg.nuc.base,
  bCell: CELL.b.cyt.deep, antibody: MOL.heavy.base, nk: CELL.nk.nuc.base, m1: CELL.macro.cyt.deep, m2: CELL.tam.cyt.deep, geneV: CELL.geneV.cyt.deep,
  dendritic: CELL.dc.nuc.base, neutrophil: CELL.neutro.nuc.base, mdsc: CELL.mdsc.nuc.base, fibroblast: CELL.fibroblast.cyt.deep,
  bacteria: CELL.bacteria.cyt.base, virus: CELL.virus.nuc.base, mhc: MOL.mhc.base, selfPeptide: MOL.self.base,
  foreignPeptide: MOL.pep.base, inhibitory: MOL.brake.base, activating: MOL.cd28.base, cytotoxic: GRANULE.deep,
  rbc: CELL.rbc.nuc.deep, platelet: CELL.platelet.cyt.base, endothelium: CELL.endothelium.cyt.deep, lymph: NODE.deep, ecm: COLLAGEN.deep,
  antigen: MOL.antigen.base, mast: CELL.mast.cyt.base,
  mastGranule: MOL.granM.base, b7: MOL.b7.base, danger: MOL.alarm.base, payload: MOL.warhead.base, linker: MOL.linker.base, mouse: MOL.mouse.base,
});
const KEY_OF = new Map(Object.entries(PALETTE).map(([k, v]) => [v.toLowerCase(), k]).reverse());

/** a line in a set's own hue, deep enough to draw with (OKLab lightness at most LINE_L): its core, darkened where the core is light */
const LINE_L = 0.44;
function lineOf(t) {
  const L = oklab(t.core)[0];
  return L <= LINE_L ? t.core : mix(t.core, PEN, Math.min(0.7, (L - LINE_L) / (L - 0.26)));
}
const rampCache = new Map();
/**
 * ramp(key | hex) → { wash, body, mid, rim }: an entity's four steps, lightest first. For a palette key (or an
 * anchor's hex): the tint of its interior, its wash, its identity tone and its line. Any other hex is stepped in
 * OKLCH about itself.
 */
export function ramp(hexOrKey) {
  const hex = hexOrKey[0] === '#';
  const name = hex ? KEY_OF.get(hexOrKey.toLowerCase()) : ALIAS[hexOrKey] || hexOrKey;
  const hit = rampCache.get(name || hexOrKey);
  if (hit) return hit;
  let R;
  if (name && SETS[name]) {
    const S = SETS[name], mid = PALETTE[name] || S.cyt.deep, steps = [tintOf(S.cyt), S.cyt.base, mid, lineOf(S.nuc)];
    // lightest first: a molecule whose wash is its identity tone has its body a step above it
    if (oklab(steps[1])[0] <= oklab(mid)[0] + 0.02) steps[1] = mix(mid, steps[0], 0.5);
    R = { wash: steps[0], body: steps[1], mid, rim: steps[3] };
  } else if (hex) {
    const [L, C, h] = lch(hexOrKey);
    R = { wash: fromLch(0.95, C * 0.25, h), body: fromLch(Math.min(0.93, L + 0.15), C * 0.55, h), mid: fromLch(L, C, h), rim: fromLch(Math.min(0.42, L - 0.18), Math.min(0.13, C * 0.85 + 0.01), h) };
  } else throw new Error(`focus: no palette anchor "${hexOrKey}"`);
  R = Object.freeze(R);
  rampCache.set(name || hexOrKey, R);
  return R;
}

// ------------------------------------------------------------------ molecular roles
/** the least contrast of a name in its entity's colour on the plate (the kit's floor for any text is 4.6:1) */
const NAME_MIN = 5.5;
// { lit, sh, line, text, ink }: the wash and its shade for a solid, a line in the role's own hue (stalks, rings, inner
// lines: its set's core, so a pale role's lines are pale), the colour for its name, and the pen's ink for its contour.
const ROLE_SET = Object.freeze({
  ink: MOL.pd1, tint: MOL.tcra, rcpt: MOL.cd3, corec: MOL.cd4, self: MOL.mhc, pep: MOL.self, hot: MOL.pep, gold: MOL.cdr,
  pay: T(GRANULE.deep, GRANULE.core, mix(GRANULE.core, PEN, 0.45), GRANULE.paper), pdl1: MOL.pdl1, brake: MOL.brake, go: MOL.go,
  plum: CELL.cancer.nuc, drug: MOL.heavy, drugL: MOL.light, knot: MOL.drugbond, ab: MOL.heavy, abL: MOL.light,
  none: MOL.none, cd28: MOL.cd28, b7: MOL.b7, antigen: MOL.antigen, alarm: MOL.alarm, warhead: MOL.warhead, linker: MOL.linker,
  virus: CELL.virus.nuc, granM: MOL.granM, cd79: MOL.cd79,
});
/** roleSet(name) → the tone set a role is read from (for drawing it with the pen: quiet(), innerInk(), washOf()) */
export function roleSet(name) {
  const s = ROLE_SET[name];
  if (!s) throw new Error(`focus: no tone set for role "${name}"`);
  return s;
}
const role = (t, o = {}) => { const line = o.line || t.core; return Object.freeze({ lit: t.base, sh: mix(t.base, t.deep, 0.7), line, text: textOn(o.text || (contrast(t.deep, INK.plate) >= NAME_MIN ? t.deep : t.core), INK.plate, NAME_MIN), ink: PEN }); };
export const ROLE = Object.freeze({
  ink: role(MOL.pd1, { text: MOL.pd1.base }),     // the T cell's deep ink blue: PD-1, CTLA-4
  tint: role(MOL.tcra, { text: MOL.pd1.base }),   // the partner chain: TCR alpha
  rcpt: role(MOL.cd3, { text: MOL.pd1.base }),    // CD3, co-receptors as context: pale grey
  corec: role(MOL.cd4, { text: MOL.pd1.base }),   // a co-receptor that is the subject
  self: role(MOL.mhc),                            // MHC, beta2m: warm stone
  pep: role(MOL.self),                            // self peptides: grey
  hot: role(MOL.pep, { text: '#c03214' }),        // what is recognized: neoantigen, insulin
  gold: role(MOL.cdr, { text: '#6b4208' }),       // CDR loops, receptor-pin cups: orange gold
  pay: role(ROLE_SET.pay),                        // granules, perforin, granzymes: dark green
  pdl1: role(MOL.pdl1, { text: MOL.brake.base }), // PD-L1: light carmine
  brake: role(MOL.brake),                         // the inhibitory signal
  go: role(MOL.go),                               // the activating signal
  plum: role(CELL.cancer.nuc),                    // cancer-cell molecules other than PD-L1
  drug: role(MOL.heavy, { line: PEN, text: DRUG }),    // drug IgG heavy chain: ochre
  drugL: role(MOL.light, { line: PEN, text: DRUG }),   // drug IgG light chain
  knot: Object.freeze({ lit: DRUG, sh: DRUG, line: DRUG, text: DRUG, ink: DRUG }),   // the drug sign: a drug antibody's hinge, flat, in the dark umber of its label (marks.js drugHinge)
  ab: role(MOL.heavy, { text: MOL.heavy.core }),  // a natural antibody
  abL: role(MOL.light, { line: MOL.heavy.core, text: MOL.heavy.core }),
  cond: Object.freeze({ lit: INK.cond, sh: INK.condSh, line: INK.condSh, text: INK.cond, ink: PEN }),
  paper: Object.freeze({ lit: INK.paper, sh: INK.paper, line: INK.lead, text: INK.type, ink: INK.lead }),
  none: role(MOL.none, { text: '#594b37' }),      // "no binding": neglect (thymus dial, tally)
  cd28: role(MOL.cd28),                           // CD28, the go co-receptor: a blue teal, a clear step from its partner B7's mint
  b7: role(MOL.b7),                               // B7 (CD80 / CD86) on the antigen-presenting cell: pale mint
  antigen: role(MOL.antigen),                     // a surface target (CD19, HER2): lavender
  alarm: role(MOL.alarm),                         // danger signals and stress ligands: a full yellow
  warhead: role(MOL.warhead, { text: MOL.warhead.base }),   // the ADC's drug payload
  linker: role(MOL.linker),                       // ADC linkers, CAR hinges: slate
  virus: role(CELL.virus.nuc),                    // a virus's capsid and spikes: vermilion
  granM: role(MOL.granM),                         // mast-cell granules: indigo
  cd79: role(MOL.cd79, { text: MOL.heavy.core }), // Igα / Igβ beside the BCR: deep ochre
});
/** resolve a role name or a tone object to { lit, sh, line } */
export const roleOf = (r) => (typeof r === 'string' ? ROLE[r] || (() => { throw new Error(`focus: no role "${r}"`); })() : r);

// ------------------------------------------------------------------ cell tones
let heroScope = false;
/**
 * inHero(fn, ground = true) → fn(), run with tone() giving a hero's tones by default (ground: 'deep' for the cover's night).
 * focusHero composes and renders a hero inside it, so that a hero that paints a shape of its own in a cell's colour gets
 * the tones the kit's cells take there.
 */
export function inHero(fn, ground = true) { const was = heroScope; heroScope = ground || true; try { return fn(); } finally { heroScope = was; } }
const toneCache = new Map();
/**
 * Fills for a cell of `entity` (any name cellSet() knows) at emph 'subject' | 'context' | 'faint'.
 * → { lit, sh, line, nuc, nucSh, text, wash, ink }: body wash and shade, a line in the cell's own hue, nucleus wash
 *   and shade, the colour for its name (at least 5.5:1 on the plate), the tint of its cytoplasm in molecular bands, and the
 *   pen's ink for its contour at that emphasis.
 * The wash follows quiet() and the nucleus nucleusOf(), as in a drawn cell of more than 16 px.
 * hero: true gives the fuller tones a hero draws its cells in (rich(); HERO.tone in hero.js), 'deep' those of the night
 * ground; it is the default inside inHero().
 */
export function tone(entity, emph = 'subject', hero = heroScope) {
  const key = `${entity}|${emph}|${hero === 'deep' ? 2 : hero ? 1 : 0}`;
  if (toneCache.has(key)) return toneCache.get(key);
  const S = cellSet(entity, hero), subject = emphOf(emph) >= 0.999;
  const c = quiet(S.cyt, emph), n = nucleusOf(S, emph), nq = quiet(S.nuc, emph);
  const text = subject ? textOn(contrast(S.nuc.deep, INK.plate) >= NAME_MIN ? S.nuc.deep : lineOf(S.nuc), INK.plate, NAME_MIN) : INK.type3;
  // a cell's shade is a close step from its wash (a molecule's, in ROLE, a firmer one: its parts are small)
  const t = Object.freeze({ lit: c.base, sh: mix(c.base, c.deep, 0.5), line: subject ? lineOf(nq) : nq.core, nuc: n.base, nucSh: mix(n.base, n.deep, 0.5), text, wash: tintOf(S.cyt), ink: inkAt(emph) });
  toneCache.set(key, t);
  return t;
}

/**
 * membraneTone(entity, emph) → { head, core, tail, line, leaf }: a bilayer in its cell's tint, for membrane() and
 * arcMembrane(): the leaflet bands, the pale tail zone, its midline and the edge line; head: the head groups, drawn only
 * where a call asks for rows of lipids.
 */
export function membraneTone(entity, emph = 'subject') {
  const L = lipidOf(cellSet(entity).cyt, emph);
  return { head: L.head, core: L.core, tail: L.mid, line: L.line, leaf: L.leaflet };
}

/** type sizes (px at 1 unit = 1 px) and line steps; the CSS classes are in css/focus.css */
export const TYPE = Object.freeze({ name: 15, gloss: 13, ctx: 12.5, head: 17, caps: 12, read: 40, dom: 12, note: 12, nameToGloss: 17, glossStep: 16, min: 12 });
