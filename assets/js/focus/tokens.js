// Focus kit · colour tokens. Three layers:
//   INK      the stock and the inks every figure shares: paper, plate, frame, type, leaders
//   PALETTE  the whole-guide entity anchors (round6/palette-test/tools/palette.json), one per
//            cell type or molecule family, with ramp() deriving wash / body / mid / rim from each
//   ROLE     the Focus molecular roles (Prussian-blue immune chains, ochre loops, vermilion for what
//            is recognized, umber self, green payload, carmine brakes, sand drug with its dark hinge)
// tone(entity, emph) turns an entity into the fills a cell glyph needs, at the strength of the
// value rule: 'subject' deep and saturated, 'context' pale, 'faint' receded.

export const INK = Object.freeze({
  paper: '#f8f4ea',   // cream stock: loupe interiors, the cleft between two cells
  plate: '#f4ede2',   // the stage plate (focus.css)
  frame: '#d5ccc1',   // hairline frame, tally tile rules
  type: '#1d1c1a', type2: '#4e4941', type3: '#645e55',
  lead: '#90847a',    // leaders, loupe rims, dial ticks
  cond: '#3d3026', condSh: '#2a1f17',   // a condensed (apoptotic) nucleus
  coil: '#d9cfc3',    // helix stripes
  white: '#ffffff',
});

/** Whole-guide entity anchors (identity tones). */
export const PALETTE = Object.freeze({
  healthy: '#D0C2AF', cancer: '#74417C', cd8: '#366C97', cd4: '#74A8B8', treg: '#7D839D',
  bCell: '#EDB87A', antibody: '#EDB87A', nk: '#B6744C', m1: '#E58B55', m2: '#C0869C',
  dendritic: '#3E6F54', neutrophil: '#E6C8CE', mdsc: '#7C813E', fibroblast: '#BFB6AE',
  bacteria: '#A6C15E', virus: '#DA553A', mhc: '#E7E4DD', selfPeptide: '#A79A91',
  foreignPeptide: '#DA553A', inhibitory: '#971140', activating: '#49988B', cytotoxic: '#3F704B',
  rbc: '#9F4A41', platelet: '#DCDEE3', endothelium: '#BC968D', lymph: '#90B8CA', ecm: '#C1B5AB',
  antigen: '#C1C4E1', mast: '#B5A7B9',
  // also in palette.json (scored by palcheck): mast-cell granules, B7, danger, ADC warhead, linker,
  // mouse-derived antibody parts
  mastGranule: '#454482', b7: '#AAD4C2', danger: '#F2D98C', payload: '#493A2D', linker: '#9BA6B1', mouse: '#7191A8',
});
// names the figures use for the same anchors
const ALIAS = {
  macrophage: 'm1', tam: 'm2', dc: 'dendritic', self: 'healthy', drug: 'antibody', killer: 'cd8',
  helper: 'cd4', regulatory: 'treg', b: 'bCell', bcell: 'bCell', plasma: 'bCell', natural: 'nk',
  splinter: 'payload',
};

// ------------------------------------------------------------------ colour math
export function hexToRgb(hex) {
  let h = String(hex).trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex([r, g, b]) {
  const c = (x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}
/** mix colour a toward b by t (sRGB) */
export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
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

const CONTEXT_ANCHORS = new Set([PALETTE.fibroblast, PALETTE.endothelium]);
/** wash / body / mid / rim for an anchor (mirrors palette-test/tools/palcheck.py ramp()) */
export function ramp(hexOrKey) {
  const base = hexOrKey[0] === '#' ? hexOrKey : PALETTE[ALIAS[hexOrKey] || hexOrKey];
  if (!base) throw new Error(`focus: no palette anchor "${hexOrKey}"`);
  const [L, C, h] = lch(base);
  return {
    wash: fromLch(0.95, C * 0.25, h),
    body: fromLch(Math.min(0.93, L + 0.15), C * 0.55, h),
    mid: fromLch(L, C, h),
    rim: fromLch(CONTEXT_ANCHORS.has(base) ? L - 0.22 : Math.min(0.42, L - 0.18), Math.min(0.13, C * 0.85 + 0.01), h),
  };
}

// ------------------------------------------------------------------ molecular roles
// { lit, sh, line } for solids; `text` where the role also names things.
const carmine = ramp('inhibitory');
export const ROLE = Object.freeze({
  ink:   { lit: '#13497e', sh: '#003167', line: '#003167', text: '#13497e' },   // immune chains: TCR beta, PD-1
  tint:  { lit: '#698eb8', sh: '#5277a2', line: '#5277a2', text: '#13497e' },   // partner chain: TCR alpha
  rcpt:  { lit: '#c9d6e5', sh: '#b2c3d8', line: '#7f98b8', text: '#13497e' },   // CD3, co-receptors as context
  corec: { lit: '#c9d6e5', sh: '#b2c3d8', line: '#13497e', text: '#13497e' },   // a co-receptor that is the subject
  self:  { lit: '#e7ded3', sh: '#d4c8bc', line: '#6f6055', text: '#594b37' },   // MHC, beta2m
  pep:   { lit: '#6d6157', sh: '#564a41', line: '#564a41', text: '#594b37' },   // self peptides
  hot:   { lit: '#c84127', sh: '#a63420', line: '#a63420', text: '#c03214' },   // what is recognized: neoantigen, insulin
  gold:  { lit: '#e5a83a', sh: '#d09100', line: '#d09100', text: '#5f4106' },   // CDR loops, receptor-pin cups
  pay:   { lit: '#377152', sh: '#18593a', line: '#18593a', text: '#18593a' },   // granules, perforin, granzymes
  pdl1:  { lit: mix(carmine.mid, carmine.body, 0.38), sh: carmine.mid, line: carmine.rim, text: '#8a1039' }, // PD-L1: light carmine
  brake: { lit: carmine.mid, sh: '#740a30', line: '#740a30', text: '#8a1039' }, // the inhibitory signal
  go:    { lit: '#2f8475', sh: '#1f6c5f', line: '#1f6c5f', text: '#1f6c5f' },   // the activating signal
  plum:  { lit: '#74417c', sh: '#5d2f66', line: '#3f1146', text: '#74417c' },   // cancer-cell molecules other than PD-L1
  drug:  { lit: '#edb87a', sh: '#d99c5a', line: INK.type, text: '#6d4200' },    // drug IgG heavy chain: sand, ink outline
  drugL: { lit: '#f6d3a6', sh: '#e9bd86', line: INK.type, text: '#6d4200' },    // drug IgG light chain
  knot:  { lit: '#6d4200', sh: '#6d4200', line: '#6d4200', text: '#6d4200' },   // the drug sign: a drug antibody's hinge, drawn flat in the deep umber of its label (marks.js drugHinge)
  ab:    { lit: '#edb87a', sh: '#d99c5a', line: '#6d4200', text: '#6d4200' },   // a natural antibody: umber outline
  abL:   { lit: '#f6d3a6', sh: '#e9bd86', line: '#6d4200', text: '#6d4200' },
  cond:  { lit: INK.cond, sh: INK.condSh, line: INK.condSh, text: INK.cond },
  paper: { lit: INK.paper, sh: INK.paper, line: INK.lead, text: INK.type },
  none:  { lit: '#d9cfc3', sh: '#c9bdb0', line: '#a99c91', text: '#594b37' },   // "no binding": neglect (thymus dial, tally)
  // roster additions, each from its palette anchor's ramp (wash / body / mid / rim)
  ...anchorRoles(),
});
/** a molecular role from an anchor: the identity tone lit, a step toward the rim as shade, the rim as line */
function anchorRole(key, { lit = null, k = 0.3 } = {}) {
  const R = ramp(key), L = lit || R.mid;
  return { lit: L, sh: mix(L, R.rim, k), line: R.rim, text: textOn(R.rim) };
}
function anchorRoles() {
  return {
    cd28:   anchorRole('activating'),          // CD28, the go co-receptor: viridian
    b7:     anchorRole('b7', { k: 0.22 }),     // B7 (CD80 / CD86) on the antigen-presenting cell: pale mint
    antigen: anchorRole('antigen', { lit: mix(ramp('antigen').mid, ramp('antigen').rim, 0.1), k: 0.24 }), // a surface target (CD19, HER2): lavender
    alarm:  anchorRole('danger', { k: 0.45 }), // danger signals and stress ligands: pale gold, dark ochre line
    warhead: { lit: PALETTE.payload, sh: '#33271c', line: '#1d0e02', text: '#493a2d' }, // the ADC's drug payload
    linker: anchorRole('linker', { lit: mix(ramp('linker').mid, ramp('linker').rim, 0.6) }), // ADC linkers, CAR hinges: slate
    virus:  anchorRole('virus'),               // a virus's capsid and spikes: vermilion
    granM:  anchorRole('mastGranule'),         // mast-cell granules: indigo
    cd79:   anchorRole('bCell', { lit: mix(ramp('bCell').mid, ramp('bCell').rim, 0.25), k: 0.3 }), // Igα / Igβ beside the BCR: deep ochre
  };
}

/** the value rule for things without a cell tone (molecules, marks): opacity by emphasis */
export const EMPH = Object.freeze({ subject: 1, context: 0.5, faint: 0.26 });
/** an explicit opacity wins; else the emphasis's (subject: no attribute) */
export const emphOpacity = (emph, opacity = null) => (opacity != null ? opacity : emph && emph !== 'subject' ? EMPH[emph] ?? 1 : null);

// ------------------------------------------------------------------ cell tones
// Focus overrides: the killer T cell at full strength is the Prussian-blue sign; self cells are
// the umber neutrals; the immature thymocyte is the immune wash with an ink membrane.
const OVERRIDE = {
  cd8: { subject: { lit: '#698eb8', sh: '#5277a2', line: '#13497e', nuc: '#13497e', nucSh: '#003167', text: '#13497e', wash: '#ebf1f6' } },
  healthy: {
    subject: { lit: '#ede3d6', sh: '#e1d6c7', line: '#5e5046', nuc: '#bdaf9b', nucSh: '#ab9c87', text: '#594b37', wash: '#f1ebe2' },
    context: { lit: '#f3eee6', sh: '#ebe4da', line: '#a2958a', nuc: '#ece5dc', nucSh: '#e0d7cc', text: INK.type3, wash: '#f1ebe2' },
    faint: { lit: '#f5f0e9', sh: '#efe9e0', line: '#c3b8ad', nuc: '#f0eae2', nucSh: '#e7e0d6', text: INK.type3, wash: '#f1ebe2' },
  },
  thymocyte: {
    subject: { lit: '#e0e9f4', sh: '#d2deeb', line: '#13497e', nuc: '#acc0d7', nucSh: '#9ab0ca', text: '#13497e', wash: '#ebf1f6' },
    context: { lit: '#eff3f6', sh: '#e6ecf1', line: '#7f98b8', nuc: '#dfe7ef', nucSh: '#d4dee8', text: INK.type3, wash: '#ebf1f6' },
    faint: { lit: '#f2f4f5', sh: '#eaeef1', line: '#c3d1e0', nuc: '#e6ecf1', nucSh: '#dde5ec', text: INK.type3, wash: '#ebf1f6' },
  },
  cancer: { any: { wash: '#f3e8f0' } },
};
// subjects drawn at the anchor itself: the virus is its vermilion capsid inside a pale envelope, the
// bacterium a fresh yellow green whose dark wall and nucleoid need a light body
const ANCHOR_SUBJECT = new Set(['virus', 'bacteria']);
// Each cell's subject body: OKLab lightness L, and chroma C or nucleus step `nuc` where the anchor's own
// do not serve. Chosen against the tone check (dev/palcheck.js T2/T3: cells that share a scene stay apart
// at subject, in colour and under deutan and protan vision) and against what the figures need:
//   cd4   the helper stays clearly lighter than the killer T cell (tint body, ink nucleus) beside it
//   treg  told from other T cells by its slate violet, light enough for FOXP3's dark marks
//   nk    its payload-green granules stay readable on its body; a deep nucleus keeps it off the virus
//   m1    pale peach, so its Fc receptors stay distinct from the sand antibody Fc they grip; its
//         emphasis is in a deep nucleus
//   bCell packed clones stay countable: the umber outline holds against the nucleus
//   neutrophil  its pale rose, deepened, would turn grey without more chroma
// The rest sit where the check put them; a cell not listed takes deepOf's map.
const SUBJECT = {
  cancer: { L: 0.58 }, dendritic: { L: 0.59 }, rbc: { L: 0.64 }, endothelium: { L: 0.68 }, mast: { L: 0.67 },
  treg: { L: 0.7, C: 0.07 }, mdsc: { L: 0.72 }, nk: { L: 0.735, nuc: 0.24 }, cd4: { L: 0.77 }, m2: { L: 0.77 },
  fibroblast: { L: 0.78 }, neutrophil: { L: 0.78, C: 0.065 }, bCell: { L: 0.81 }, platelet: { L: 0.86 },
  m1: { L: 0.87, C: 0.075, nuc: 0.22 },
};
/**
 * The subject's fills, deep and saturated: the anchor's identity tone (OKLCH) at the lightness in
 * SUBJECT, or else from one monotone map (anchor 0.46 → 0.58, slope 0.58), at the anchor's chroma; the
 * nucleus a step deeper. The killer T cell's override (tint body, ink nucleus) sits among them.
 */
function deepOf(R, name) {
  const [L, C0, h] = lch(R.mid), s = SUBJECT[name] || {};
  const Lb = s.L ?? 0.58 + 0.58 * (L - 0.46), dn = s.nuc ?? 0.15;
  const Cb = Math.min(0.1, s.C ?? C0), Cn = Math.min(0.12, Math.max(C0, s.C || 0));
  const [Lr, Cr, hr] = lch(R.rim);   // the membrane stays a clear step below the body (a context anchor's rim is light)
  return { body: fromLch(Lb, Cb, h), sh: fromLch(Lb - 0.06, Cb, h), nuc: fromLch(Lb - dn, Cn, h), nucSh: fromLch(Lb - dn - 0.06, Cn, h), line: Lr > Lb - 0.26 ? fromLch(Lb - 0.26, Cr, hr) : R.rim };
}
/** a subject drawn at its anchor: the identity tone as the body (the ramp's mid where its body is nearly the wash,
 *  with a deep nucleus there: the bacterium's nucleoid loop) */
function anchorOf(R) {
  const pale = oklab(R.body)[0] > 0.88, body = pale ? R.mid : R.body;
  return { body, sh: mix(body, pale ? R.rim : R.mid, 0.32), line: R.rim, nuc: pale ? mix(R.mid, R.rim, 0.6) : R.mid, nucSh: mix(R.mid, R.rim, pale ? 0.75 : 0.5) };
}
// context: the ramp's pale mixes. Killer T cells, the commonest context crowd, have anything darker
// than a floor moved most of the way to it, so they recede behind the subject; cancer cells, which fill
// whole tumours, a little. Lifting the others costs more separation (the tone check) than it gains.
const CONTEXT_LIFT = { cd8: 0.7, cancer: 0.3 };
function toward(hex, min, k = 0.7) {
  const [L, C, h] = lch(hex);
  return L >= min ? hex : fromLch(L + k * (min - L), C, h);
}
const toneCache = new Map();
/**
 * Fills for a cell of `entity` (a PALETTE key or alias: cd8, cd4, treg, cancer, healthy|self, tam,
 * macrophage, mdsc, dc, fibroblast, endothelium, rbc, thymocyte, ...) at emph 'subject' | 'context' | 'faint'.
 * → { lit, sh, line, nuc, nucSh, text, wash }: body face and shade, membrane line, nucleus face and
 *   shade, the colour for its name (>= 4.6:1 on the plate), and the cytoplasm wash for molecular bands.
 */
export function tone(entity, emph = 'subject') {
  const key = `${entity}|${emph}`;
  if (toneCache.has(key)) return toneCache.get(key);
  const name = ALIAS[entity] || entity;
  const ov = OVERRIDE[name] || OVERRIDE[entity] || {};
  let t = ov[emph];
  if (!t) {
    const R = ramp(name === 'thymocyte' ? 'cd8' : name);
    const text = textOn(contrast(R.mid, INK.plate) >= 4.6 ? R.mid : R.rim);
    if (emph === 'subject') { const S = ANCHOR_SUBJECT.has(name) ? anchorOf(R) : deepOf(R, name); t = { lit: S.body, sh: S.sh, line: S.line, nuc: S.nuc, nucSh: S.nucSh, text, wash: R.wash }; }
    else if (emph === 'context') {
      const k = CONTEXT_LIFT[name] ?? 0;
      t = { lit: toward(mix(R.wash, R.body, 0.3), 0.89, k), sh: toward(mix(R.wash, R.body, 0.58), 0.84, k), line: toward(mix(R.rim, R.body, 0.42), 0.6, k), nuc: toward(mix(R.body, R.mid, 0.3), 0.68, k), nucSh: toward(mix(R.body, R.mid, 0.55), 0.63, k), text: INK.type3, wash: R.wash };
    }
    else t = { lit: R.wash, sh: mix(R.wash, R.body, 0.25), line: mix(R.rim, INK.plate, 0.6), nuc: mix(R.wash, R.body, 0.5), nucSh: mix(R.wash, R.body, 0.7), text: INK.type3, wash: R.wash };
    if (ov.any) t = { ...t, ...ov.any };
  }
  t = Object.freeze({ ...t });
  toneCache.set(key, t);
  return t;
}

/** resolve a role name or a tone object to { lit, sh, line } */
export const roleOf = (r) => (typeof r === 'string' ? ROLE[r] || (() => { throw new Error(`focus: no role "${r}"`); })() : r);

/** membrane colours (molecular scale) for an entity: head groups, the hydrophobic core, the tails */
export function membraneTone(entity, emph = 'subject') {
  const name = ALIAS[entity] || entity;
  const ctx = emph !== 'subject';
  const fixed = {
    cd8: ctx ? { head: '#9eb7d4', core: '#ebf1f6', tail: '#e0e7ee' } : { head: '#698eb8', core: '#ebf1f6', tail: '#e0e7ee' },
    thymocyte: ctx ? { head: '#9eb7d4', core: '#ebf1f6', tail: '#e0e7ee' } : { head: '#698eb8', core: '#ebf1f6', tail: '#e0e7ee' },
    healthy: ctx ? { head: '#a99c91', core: '#f1ebe2', tail: '#d4c8bc' } : { head: '#5e5046', core: '#f1ebe2', tail: '#d4c8bc' },
    cancer: ctx ? { head: '#b99fbb', core: '#f3e8f0', tail: '#eadbe6' } : { head: '#74417c', core: '#f3e8f0', tail: '#eadbe6' },
  }[name];
  if (fixed) return fixed;
  const R = ramp(name);
  // a subject's head groups: the darker of the ramp's mid-body mix and the cell's subject body
  const a = mix(R.mid, R.body, 0.25), b = tone(name, 'subject').lit;
  return ctx ? { head: R.body, core: R.wash, tail: mix(R.wash, R.body, 0.5) } : { head: oklab(a)[0] <= oklab(b)[0] ? a : b, core: R.wash, tail: mix(R.wash, R.body, 0.6) };
}

/** type sizes (px at 1 unit = 1 px) and line steps; the CSS classes are in css/focus.css */
export const TYPE = Object.freeze({ name: 15, gloss: 13, ctx: 12.5, head: 17, caps: 12, read: 40, dom: 12, note: 12, nameToGloss: 17, glossStep: 16, min: 12 });
