// ch08-side-effects — "Side effects by organ" (Figure 8.4)
//
// An explorer over a body map. For the chosen drug class each of 13 organs shows a sourced frequency
// band three ways: the organ's own tint on the body (deeper = more common), a four-step meter on its
// label (a length from the meter's left end) and the band's name. The four hormone glands are marked
// "often permanent". Pointing at, tapping or tabbing to an organ (on the body, on its label, or in the
// list view) gives its details: in the plate's right column on the desktop layout (a default organ per
// drug until the reader picks one), in an info card under the stage on narrower ones. The trial-wide
// rates (any and severe side effects in CheckMate 067, deaths pooled across trials) stand in the plate
// as a small bar table with the chosen drug as the subject. A switch overlays the brake ("−") that each
// tissue relies on; a second switch swaps the body for a list of the same organs.
//
// A chart in the Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md; ch08-tail is the
// sibling on this page): the finding top left, the subject in the first series ink, names and values on
// the marks, the footnote and the source line at the foot of the plate. The body map is an anatomical plate
// drawn here in the kit's hand (ink.js for every line, tokens.js for every colour): the trunk from the front,
// the head turned to the side, the thirteen organs as washes of the series ink on paper, and the parts that
// carry no data (brain, airways, great vessels, stomach, small bowel, bones) in pale sand.
import * as F from '../focus/index.js';
import { C, chartRoot, headline, textBlock, sourceLine, hatchFill } from './shared/chart.js';

const ID = 'ch08-side-effects';

// ------------------------------------------------------------------ data (from the draft's figure block)
const DRUGS = [
  { value: 'pd1', label: 'PD-1 or PD-L1 blocker alone', short: 'PD-1 or PD-L1 blocker', with: 'a PD-1 or PD-L1 blocker' },
  { value: 'ctla4', label: 'CTLA-4 blocker alone', short: 'CTLA-4 blocker', with: 'a CTLA-4 blocker' },
  { value: 'both', label: 'Both together', short: 'Both together', with: 'both drugs together' },
];
const DI = { pd1: 0, ctla4: 1, both: 2 };

// Bands. cells: the meter's filled cells; hatch: one more cell hatched (a range); p: the organ's tint (the
// opacity of the first series ink over paper; shade and inner lines follow it). The steps are even to the eye, from
// near paper to near the full ink, so that two neighbours can be told apart on organs a few pixels wide.
const BAND = {
  R: { tag: 'rare', cells: 1, p: 0.07 },
  U: { tag: 'uncommon', cells: 2, p: 0.38 },
  UC: { tag: 'uncommon–common', cells: 2, hatch: true, p: 0.53 },
  C: { tag: 'common', cells: 3, p: 0.7 },
  V: { tag: 'very common', cells: 4, p: 0.96 },
};
const KEY = [
  { b: 'R', range: 'under 1%' }, { b: 'U', range: '1–5%' }, { b: 'C', range: '5–20%' }, { b: 'V', range: 'over 20%' },
];

// Organs, head to toe. bands: PD-1 or PD-L1 blocker · CTLA-4 blocker · both. Card text verbatim from the draft.
const ORGANS = [
  { id: 'eye', name: 'Eyes', bands: ['R', 'R', 'R'],
    card: 'Inflammation inside the eye (uveitis) is rare, under 1% of patients [32].' },
  { id: 'pituitary', name: 'Pituitary', gland: true, bands: ['R', 'U', 'C'],
    card: 'Hypophysitis, inflammation of the master hormone gland at the base of the brain, causes headaches and fatigue. It is typical of ipilimumab: about 3% of patients on ipilimumab and 6% on both, but under 1% on PD-1 blockers [33]. Lost hormones, especially cortisol, usually need lifelong replacement [32].' },
  { id: 'thyroid', name: 'Thyroid', gland: true, bands: ['C', 'U', 'C'],
    card: 'The most common hormone problem. The thyroid may first become overactive for a few weeks, then underactive, often for good. An underactive thyroid affected about 4% of patients on ipilimumab, 7% on PD-1 blockers and 13% on both [33]. Treated with a daily thyroid-hormone pill, usually for life.' },
  { id: 'lungs', name: 'Lungs', bands: ['U', 'R', 'C'],
    card: 'Pneumonitis, inflammation of the lungs, causes cough and breathlessness. It affects about 1–3% of patients on a PD-1 or PD-L1 blocker, more in lung cancer [32], and 6.6% of melanoma patients on the combination [36]. It was the leading cause of reported deaths linked to PD-1 or PD-L1 blockers, at 35% [32].' },
  { id: 'muscle', name: 'Nerves & muscles', short: ['Nerves &', 'muscles'], bands: ['R', 'R', 'R'],
    card: 'Serious inflammation of muscles (myositis) or of the nerve–muscle junction (a myasthenia-like weakness) is rare, affecting well under 1% of patients [32][37]. It can occur together with myocarditis.' },
  { id: 'heart', name: 'Heart', bands: ['R', 'R', 'R'],
    card: 'Myocarditis, inflammation of the heart muscle, is rare but the most dangerous side effect. Severe cases were reported in about 1 in 1,700 patients on nivolumab and 1 in 370 on the combination, usually within weeks of starting [35]; nearly half of reported cases have been fatal [32]. At one hospital, 11 of 964 treated patients (1.1%) developed myocarditis of any severity [55].' },
  { id: 'liver', name: 'Liver', bands: ['U', 'UC', 'C'],
    card: 'Hepatitis (any severity) usually shows up on routine blood tests before it causes symptoms. It affects about 1–6% of patients on PD-1 or PD-L1 blockers and 17–22% on the combination [32].' },
  { id: 'adrenals', name: 'Adrenal glands', short: ['Adrenals'], gland: true, bands: ['R', 'R', 'U'],
    card: 'Damage to the adrenal glands themselves is rare with a single drug (about 1% or less) but affected about 4% of patients on the combination in one large analysis. Cortisol must then be replaced for life [33].' },
  { id: 'pancreas', name: 'Pancreas', gland: true, bands: ['R', 'R', 'R'],
    card: 'Very rarely, about 0.2% of patients, T cells destroy the insulin-making cells, causing sudden diabetes that needs insulin for life [33].' },
  { id: 'kidneys', name: 'Kidneys', bands: ['U', 'U', 'U'],
    card: 'Kidney inflammation is uncommon (kidney injury in about 2% of patients overall) and is usually found on blood tests [32].' },
  { id: 'skin', name: 'Skin', bands: ['V', 'V', 'V'],
    card: 'The most common target. Rash and itching are frequent, and in melanoma, patches of skin can lose their color as T cells attack pigment cells, healthy and cancerous alike. Usually mild. In CheckMate 067, skin side effects of any severity affected 46% of patients on nivolumab, 56% on ipilimumab and 62% on both [15].' },
  { id: 'gut', name: 'Gut (colon)', short: ['Gut'], bands: ['U', 'C', 'C'],
    card: 'Diarrhea is common (any severity: about 20% of patients on a PD-1 blocker, 35% on ipilimumab, over 40% on both), but diagnosed inflammation of the colon (colitis) affects about 1%, 12% and 14% [32]. Colitis is the hallmark of ipilimumab and caused about 70% of reported deaths linked to CTLA-4 blockers [32]. Treated with corticosteroids and, if needed, other immunosuppressive drugs.' },
  { id: 'joints', name: 'Joints', bands: ['U', 'U', 'U'],
    card: 'Joint aches affect about 8% of patients; true arthritis about 1% [32].' },
];
const OB = Object.fromEntries(ORGANS.map((o) => [o.id, o]));

// The trial-wide rates (the draft's header lines, verbatim in their numbers).
const TRIAL = [   // CheckMate 067 [15]: any treatment-related side effect · severe (grade 3–4)
  { d: 'pd1', name: 'Nivolumab', any: 86, severe: 21 },
  { d: 'ctla4', name: 'Ipilimumab', any: 86, severe: 28 },
  { d: 'both', name: 'Both', any: 96, severe: 59 },
];
const DEATHS = [  // pooled across trials [32]
  { d: 'pd1', name: 'PD-1 or PD-L1 blocker', value: 'about 1 in 270' },
  { d: 'ctla4', name: 'CTLA-4 blocker', value: '1 in 90' },
  { d: 'both', name: 'Both', value: '1 in 80' },
];

const cite = (n) => ({ text: `[${n}]`, href: `#src-${n}`, label: `Source ${n}` });
const citeHTML = (s) => s.replace(/\s?\[(\d+)\]/g, (_, n) => `<sup class="cite"><a href="#src-${n}" aria-label="Source ${n}">${n}</a></sup>`);

const FOOTNOTE = 'Bands count patients diagnosed with inflammation of that organ, of any severity — not symptoms such as tiredness or diarrhea alone. The heart’s band rests on reported severe cases. Skin figures come from one melanoma trial; most others are pooled across trials and cancer types, and real rates vary with dose and cancer.';
const WHY = 'Healthy tissues use the same brakes. Many express PD-L1, especially when inflamed — in two patients who died of heart inflammation, the injured heart muscle expressed it [35] — and CTLA-4 keeps T cells that could attack them from being activated. A checkpoint inhibitor releases these brakes everywhere it reaches.';
const SOURCE = ['Sources: CheckMate 067 ', cite(15), '; pooled reviews and analyses ', cite(32), cite(33), cite(36), '; case and safety reports ', cite(35), cite(37), cite(55), '.'];
const UNIT = 'Share of patients affected, any severity';
// The one line each drug's picture states.
const FINDINGS = {
  pd1: 'PD-1 or PD-L1 blocker alone: only skin and thyroid commonly inflamed',
  ctla4: 'CTLA-4 blocker alone: the gut joins the skin as a common target',
  both: 'Both together: six of the 13 organs commonly inflamed',
};
// The organ the desktop panel explains until the reader picks one (the one its finding turns on).
const DEFAULT = { pd1: 'thyroid', ctla4: 'gut', both: 'liver' };
const HINT = 'Point at, tap or tab to any organ for its details.';

// ------------------------------------------------------------------ the body map
// Body units: thousandths of the standing height, x from the midline to the viewer's right (the viewer's left is
// the person's right), y down from the crown. Outlines are the points of a smooth closed curve; what comes in pairs
// is drawn on the viewer's right and mirrored.
const SKIN = { lit: F.mix(F.MOL.section.base, F.INK.paper, 0.5), sh: F.mix(F.MOL.section.base, F.MOL.section.deep, 0.3), ink: F.mix(F.PEN, F.INK2, 0.6) };
const PALE = { lit: F.mix(F.MOL.section.base, F.INK.paper, 0.25), sh: F.mix(F.MOL.section.base, F.MOL.section.deep, 0.4), ink: F.INK2 };   // (never darker than the palest band)
const BONE = { lit: F.mix(F.INK.paper, F.MOL.section.base, 0.42), sh: F.MOL.section.deep, ink: F.INK2 };
const mirror = (pts) => pts.map(([x, y]) => [-x, y]);

// the body's one outline: the head in profile, then the viewer's right side down to the shin (cut below the knee)
const HEAD = [[-2, 0], [22, 3.5], [41, 16], [52, 33], [56, 49], [54.3, 57], [58.5, 66], [65.5, 77], [64.3, 81.5], [57.3, 84.3], [57.8, 88.5], [59.6, 92.3], [56.4, 95.6], [58, 99.2], [54.6, 104], [56.4, 111], [52.8, 119.5], [44, 124.5], [32, 126], [27.5, 131.5]];
const NAPE = [[-31, 131], [-32, 116], [-36, 100], [-44, 83], [-52, 65], [-55.5, 43], [-46, 19], [-26, 4]];
const SHOULDER = [[29, 141], [34, 153.5], [52, 163], [80, 168.5], [102, 172.5]];
const ARM = [[119, 178.5], [131, 191.5], [136.5, 212], [136, 238], [132.5, 266], [131, 298], [129, 330], [126.5, 352], [128, 367], [131, 384], [131.5, 402], [128.5, 431], [124, 462], [120.8, 489], [121, 505], [125.5, 517], [131.5, 528], [138, 541], [141.5, 554], [139, 559.5], [134, 555], [129.5, 547], [127.6, 552], [128, 570], [127, 590], [125.5, 602], [122, 604], [119.8, 599], [119, 610], [115.6, 613.5], [112.8, 608], [110.6, 606.5], [107.6, 605.5], [105.6, 596], [102.5, 592.5], [100, 586], [99.5, 566], [98, 545], [97.6, 524], [99, 506], [98.3, 489], [95, 461], [90.5, 430], [87, 403], [86.8, 385], [89, 367], [88.6, 350], [87, 328], [85.5, 300], [85.6, 274], [87, 252]];
const FLANK = [[86.5, 241], [85.5, 262], [84, 290], [81, 320], [77.5, 350], [75.5, 376], [76.5, 400], [82, 428], [89, 456], [94, 486], [96, 516], [95.5, 548], [92.5, 588], [87.5, 628], [82.5, 662], [78.8, 690], [77.8, 710], [78.8, 726], [76.8, 744], [78, 768], [80.5, 796], [79, 832], [71, 880]];
const INSEAM = [[33, 880], [26, 832], [23.5, 796], [25, 768], [27.5, 746], [25.5, 728], [26.5, 712], [24.5, 692], [19, 662], [13, 622], [8.5, 584], [5.5, 554], [3.6, 540]];
const ramp = (v, a, b) => { const t = F.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const turn = ([x, y], [px, py], deg) => { const c = Math.cos(deg * F.D2R), s = Math.sin(deg * F.D2R), dx = x - px, dy = y - py; return [px + dx * c + dy * s, py - dx * s + dy * c]; };
/** a point of the hanging arm once the arm is raised from the side by `spread` degrees (the forearm a little more) */
const armAt = (spread) => ([x, y]) => turn(turn([x, y], [109, 368], (2 + spread * 0.35) * ramp(y, 345, 395)), [103, 192], spread * ramp(y, 186, 262));
/** how far the hand reaches from the midline */
const armReach = (spread) => Math.max(...ARM.map((q) => armAt(spread)(q)[0]));
function bodyOutline(spread) {
  const side = [...SHOULDER, ...ARM.map(armAt(spread)), ...FLANK, ...INSEAM];
  return [...HEAD, ...side, [0, 534], ...mirror(side).reverse(), ...NAPE];
}
// lines on the skin, for one side: the neck's cord, the armpit's fold; on the arm: elbow, wrist, thumb, fingers
const CREASES = [[[24, 135], [16, 152], [5, 172]], [[86, 243], [92, 226], [93, 205]]];
const ARM_CREASES = [[[114, 374], [103, 377], [93, 371]], [[101.5, 508], [109, 510.5], [117, 508.5]], [[118, 519], [115, 533], [121, 546]],
  [[119.8, 599], [119.6, 580], [119.2, 566]], [[112.4, 607], [111.8, 584], [111.4, 566]], [[105.4, 595], [105, 578], [104.6, 564]]];

// what carries no data: the brain cut down its middle, the airways, the great vessels, stomach and duodenum, bones
const BRAIN = [[44, 41], [40.5, 27], [29, 15.5], [10, 9], [-12, 9.5], [-32, 17], [-44.5, 32], [-47.5, 47], [-42, 58], [-29, 59.5], [-14, 53], [-3, 52], [7, 56], [17, 57], [28, 54], [39, 50]];
const CALLOSUM = [[19, 49], [22.5, 43], [17, 37], [3, 34.5], [-11, 36], [-20, 42], [-21, 47], [-16.5, 47.5], [-14, 43.5], [-6, 40.5], [5, 39.5], [14, 41.5], [17, 45]];
const CEREBELLUM = [[-10, 60], [-19, 60], [-31, 63.5], [-39.5, 66], [-38, 75], [-28, 82], [-16, 82], [-9.5, 74]];
const BRAINSTEM = [[-8, 52], [2, 54], [4.6, 61], [5, 69], [2, 76], [-1.5, 83], [-4, 98], [-6, 118], [-13, 118], [-12.5, 98], [-10.5, 82], [-9.5, 70], [-10, 60]];
const SULCI = [
  [[-31, 17], [-26, 23], [-30, 30], [-25, 36]], [[-10, 9.5], [-13, 16], [-7, 21], [-10, 27]], [[12, 9.5], [8, 16], [14, 21], [11, 27]], [[31, 17], [25, 21], [29, 28], [24, 33]],
  [[-46.5, 40], [-38, 42], [-33, 38], [-28, 43]], [[43, 37], [36, 40], [33, 36], [28, 40]], [[-43, 55], [-34, 51], [-28, 54]],
  [[-27, 47], [-24, 35], [-11, 30.5], [6, 30], [20, 35], [25, 46]],
];
const FOLIA = [[[-12, 70], [-20, 71], [-34, 70]], [[-20, 71], [-28, 76.5]], [[-21, 71], [-27, 66]]];
const LARYNX = [[-9.5, 133], [-4, 135.5], [0, 138], [4, 135.5], [9.5, 133], [9, 142], [6, 149], [0, 151], [-6, 149], [-9, 142]];
const TRACHEA = [[0, 149], [0, 180], [0, 214]];
const BRONCHI = [[[0, 206], [-4, 219], [-14, 229], [-27, 238]], [[0, 206], [5, 219], [16, 227], [27, 233]]];
const ARCH = [[[-10.5, 218], [-11.5, 234], [-12, 256]], [[3, 252], [1, 232], [6, 220], [15, 220.5], [19, 230], [19.5, 246]], [[11, 254], [14, 241], [22, 234.5], [32, 236]]];
const TRUNKS = [[[-6.5, 300], [-6.5, 360], [-6.5, 465]], [[5, 300], [5, 360], [5, 465]]];
const RENAL = [[[4, 401], [20, 400], [37, 404]], [[-5, 404], [-20, 404], [-37, 407]]];
const STOMACH = [[12, 312], [22, 305.5], [38, 302.5], [55, 306], [66, 319], [66, 335], [57, 347], [42, 352], [24, 351.5], [8, 349], [-3, 350], [-4, 342.5], [6, 340], [18, 338], [26, 331], [23, 322]];
const DUODENUM = [[-2, 346.5], [-18, 349], [-28.5, 358], [-30.5, 374], [-26, 389], [-12, 395], [6, 392]];
const COLLARBONE = [[6, 181.5], [18, 182], [34, 178], [54, 172.5], [74, 173.5], [90, 178]];
// the thigh bone, whole: its head and neck at the hip, the outer and inner knobs, a shaft that leans in and widens to the knee
const FEMUR = [[56, 518.5], [51.5, 512.5], [44.5, 510], [36.5, 512.5], [32, 520], [32.8, 528.5], [39, 534.5], [47, 535.5], [53, 535], [58, 540.5], [60.6, 548], [58.6, 555], [61.6, 562.2], [63, 577.6], [61.6, 600], [58, 630], [53.5, 658], [48.5, 676], [45.6, 692],
  [60, 692], [60.8, 676], [64.8, 658], [70.2, 630], [74.4, 600], [77, 577.6], [80, 557.9], [84, 541], [83.4, 528], [78.6, 519.5], [72.5, 519], [68.5, 524.5], [62, 522.5]];
const FEMUR_LINES = [[[56, 518.5], [57.6, 526], [53, 535]], [[70.5, 526], [68, 537], [60.6, 548]]];
const TIBIA = [[52, 742], [51.5, 780], [51, 850]];
const FIBULA = [[66.5, 744], [66, 790], [64, 850]];

// the organs
const EYE = [[35, 63], [36.2, 58.3], [39.5, 55.3], [43.4, 54.6], [47.4, 55.9], [49.8, 58.6], [52.2, 60.6], [53.1, 63], [52.2, 65.4], [49.8, 67.4], [47.4, 70.1], [43.4, 71.4], [39.5, 70.7], [36.2, 67.7]];
const PITUITARY = [[8.7, 73.6], [9.8, 70], [11.8, 69], [13.3, 70], [16.2, 67.8], [20.7, 68.8], [22.9, 73.2], [21.4, 78.2], [17, 80.4], [13.2, 79.2], [10.8, 78.8], [9.1, 76.8]];
const THYROID = [[-3, 156], [-8, 154], [-11, 147], [-14.5, 139.5], [-19.5, 142], [-23.5, 154], [-22.5, 166], [-16.5, 171], [-9.5, 166.5], [0, 165], [9.5, 166.5], [16.5, 171], [22.5, 166], [23.5, 154], [19.5, 142], [14.5, 139.5], [11, 147], [8, 154], [3, 156]];
const LUNG_R = [[-36, 169.5], [-51, 180], [-65, 204], [-73, 236], [-76.5, 268], [-77, 294], [-74.5, 308], [-64, 298.5], [-49, 288], [-31, 283], [-17, 286], [-14, 270], [-16, 248], [-14.5, 226], [-17, 206], [-23, 184], [-29, 173]];
const LUNG_L = [[36, 169.5], [51, 180], [65, 204], [73, 236], [76.5, 264], [77, 284], [74, 296], [65, 291.5], [55.5, 288], [52, 275], [45, 260], [33, 247], [21, 240], [15.5, 226], [17, 206], [23, 184], [29, 173]];
const HEART = [[-14, 250], [-19.5, 263], [-19, 279], [-11, 291], [4, 298.5], [24, 306.5], [41, 311], [51.5, 307], [53, 294], [48, 277], [38, 260], [25, 248.5], [12, 246], [-2, 244.5]];
const LIVER = [[-74, 330], [-71.5, 315], [-59, 304.5], [-41, 298], [-20, 299], [0, 306], [20, 311], [35, 316], [29, 323], [14, 329], [1, 334], [-9, 338], [-13, 343], [-27, 350], [-38, 354], [-52, 362.5], [-66, 365], [-75, 355], [-77, 341]];
const PANCREAS = [[-23, 372], [-20, 364], [-13, 361], [-6, 363], [2, 361.5], [9, 363], [17, 359.5], [25, 361], [33, 356.5], [41, 357], [48, 353.5], [52.5, 357], [49, 362], [41, 364.5], [35, 368], [26, 369], [18, 372.5], [9, 372.5], [1, 376], [-5, 377], [-5.5, 385], [-12, 390.5], [-20, 386.5], [-22, 379]];
const KIDNEY = [[45, 383], [53, 386], [58, 396], [58.5, 408], [54, 420], [46, 427], [38, 425.5], [34, 418.5], [36.5, 411], [38.5, 405], [36.5, 398.5], [33.5, 392], [36.5, 385]];
const ADRENAL = [[30.5, 387], [31, 379], [36.5, 370], [43, 365.5], [49, 371], [56.5, 384], [52.5, 385.5], [47, 380.5], [41.5, 379], [36.5, 382.5]];
const COLON = [[-60, 511], [-66.5, 501], [-68.5, 484], [-68, 463], [-66.5, 448], [-59, 439], [-47, 441.5], [-32, 450.5], [-14, 456], [8, 456], [28, 449], [43, 438], [54, 430], [65, 434], [70, 447], [70.5, 466], [70, 484], [63, 498], [51, 502], [38, 499.5], [25, 504], [13, 514], [4, 527]];
// the small bowel: loops of one tube, from the back to the front; the last runs across them all, from the caecum to under the last bend of the colon
const BOWEL = [
  [[-48, 498], [-48.5, 500.5], [-41, 502.5], [-32, 500.5], [-29, 492]],
  [[-20, 500], [-16, 506], [-6, 508], [3, 503], [4, 490]],
  [[33, 480], [41, 469.5], [52, 470], [55.5, 479], [49, 487], [41, 489], [35, 496]],
  [[-46, 492], [-51.5, 481], [-46.5, 471], [-36, 469], [-29, 476.5], [-28, 490]],
  [[14, 486], [13, 474.5], [21.5, 467.5], [32.5, 470], [35.5, 480], [31.5, 495]],
  [[-22, 495], [-21.5, 482], [-14.5, 473], [-3.5, 471.5], [4, 478.5], [3, 488]],
  [[-60, 499], [-51.5, 493], [-43, 486.5], [-33.5, 485.5], [-26.5, 492], [-17.5, 498], [-7, 495.5], [0, 487.5], [9.5, 483.5], [19, 487.5], [26, 494], [35, 499]],
];
// the thigh from the front: the great muscle's outer, inner and middle bellies, then the strap that crosses them; fibre: lines along each
const THIGH = [
  { pts: [[70, 538], [82, 560], [87.5, 592], [85.5, 630], [78, 662], [67, 684], [58, 684], [58, 640], [60, 580]], fibre: [[[74, 556], [80, 592], [77, 636], [66, 676]], [[68, 556], [72.5, 596], [71, 638], [62, 678]]] },
  { pts: [[50, 590], [40, 600], [31, 620], [26, 646], [28, 672], [38, 690], [50, 690], [54, 660], [53, 620]], fibre: [[[41, 612], [34, 636], [33, 660], [41, 682]], [[46, 622], [41, 646], [41, 666], [47, 684]]] },
  { pts: [[60, 530], [68, 552], [71.5, 588], [69, 628], [62, 662], [55.5, 686], [49.5, 662], [45.5, 628], [46, 588], [51, 552]], fibre: [[[59.5, 548], [64.5, 590], [62, 634], [56.5, 672]], [[58, 556], [58, 600], [56.5, 644], [55, 676]], [[56, 552], [51.5, 592], [52.5, 634], [54, 668]]] },
  { pts: [[84, 494], [90.5, 502], [80, 526], [62, 560], [45, 602], [35, 642], [31.4, 674], [32, 702], [33.6, 720], [37, 735], [32.5, 735], [29.4, 721], [27.6, 702], [25.6, 673], [28.6, 636], [37.5, 594], [54, 552], [71, 518]], fibre: [[[83, 506], [64, 540], [45.5, 584], [31.5, 640], [28.6, 684]]] },
];
const NERVE = [[[37, 519], [42, 545], [48, 572], [57, 592], [60, 620]], [[48, 572], [50.5, 600], [46, 634], [42, 660]], [[57, 592], [67, 600], [76, 620]]];
const KNEE = [
  [[46, 684], [45, 696], [36.5, 706], [33, 714], [36, 722], [44.5, 724], [52.5, 719.5], [60.5, 724], [69, 722], [72, 714], [68.5, 706], [60.5, 696], [60, 684]],   // the thigh bone's end
  [[34, 731], [44, 728.5], [52.5, 730], [61, 728.5], [71, 731], [70, 739], [62, 747], [59.5, 758], [45.5, 758], [43, 747], [35, 739]],                           // the shin bone's head
  [[52.5, 696], [60, 699], [61.5, 706], [57, 713], [52.5, 715.5], [48, 713], [43.5, 706], [45, 699]],                                                                         // the kneecap
];
// the skin's patches, on the hanging forearm; HAIRS: lines on the largest
const RASH = [
  [[128, 426], [127.4, 438], [125, 452], [122, 465], [117, 468.5], [113, 464], [108, 467], [104.5, 473.5], [100, 472.5], [98.6, 461.5], [100.4, 453.5], [96.6, 446], [96, 435], [100, 430], [105, 432], [109, 425.5], [115, 426], [121, 420.5], [126, 420]],
  [[94, 412.5], [101, 410], [107.5, 412.5], [108, 419], [103, 422], [98.5, 426.5], [93.5, 424], [91.5, 417.5]],
  [[112.6, 479], [118, 477.5], [120.2, 483], [118.2, 490.5], [113.2, 492], [109.4, 488], [109.6, 482.8]],
];
const HAIRS = [[[104, 436], [108, 441]], [[116, 433], [119, 439]], [[102.5, 447], [106.5, 453]], [[112, 449], [115, 455]], [[120, 452], [121, 458]], [[105, 461], [107.5, 466]]];

/**
 * Where each organ's label stands (side), the end of its leader (target, on the organ's rim), the brake chip's place
 * and the discs that take the pointer [x, y, r], all in body units. On an organ no larger than these marks, the chip and
 * the leader's dot (pin: its radius, px) stand off the rim: [x, y] there, then how far out the mark's centre lies, in its
 * own radii; tie: where a line from a chip that stands clear of its organ meets it. Paired organs draw both.
 */
const PLACES = {
  eye: { side: 'R', target: [49.6, 67.6, 0.8, 0.6], pin: 1.8, chip: [54, 38, 1.17, -0.68], tie: [47, 56], hit: [[43, 63, 17]] },
  pituitary: { side: 'R', target: [22.7, 73.4, 1, 0.05], pin: 1.8, chip: [15.6, 80, 0.4, 0.98], hit: [[15.5, 74, 16]] },
  thyroid: { side: 'L', target: [-23, 158], chip: [22.6, 150, 0.75, -0.2], hit: [[0, 156, 25]] },
  lungs: { side: 'L', target: [-76, 262], chip: [-57, 206], hit: [[-46, 240, 36], [-52, 278, 24], [50, 225, 30], [64, 265, 20]] },
  heart: { side: 'R', target: [51, 307], chip: [22, 276], hit: [[17, 277, 32]] },
  liver: { side: 'L', target: [-77, 343], chip: [-60, 320], hit: [[-48, 332, 30], [0, 320, 20]] },
  pancreas: { side: 'R', target: [52, 357], chip: [8, 371], hit: [[-14, 375, 14], [12, 367, 12], [36, 362, 12]] },
  adrenals: { side: 'R', target: [55, 383], chip: [-54, 381, -0.25, 0], hit: [[43, 376, 13], [-43, 380, 13]] },
  kidneys: { side: 'L', target: [-58.6, 410], chip: [-39, 417], hit: [[46, 406, 20], [-46, 410, 20]] },
  skin: { side: 'L', arm: true, target: [127, 441], chip: [112, 461], hit: [[111, 446, 30]] },
  gut: { side: 'R', target: [78.5, 468], chip: [-68, 448], hit: [[0, 480, 40], [-50, 478, 30], [50, 474, 32]] },
  muscle: { side: 'R', target: [87, 606], chip: [80, 556], hit: [[62, 570, 26], [56, 620, 30], [52, 660, 26]] },
  joints: { side: 'R', target: [72, 714], chip: [-70, 700], hit: [[53, 722, 28], [-53, 722, 28]] },
};
/** an organ's place on a layout: its arms' spread, and the side its label takes there when it is not the usual one */
function placeOf(id, B, alt) {
  const S = { ...PLACES[id], ...(alt && alt[id]) };
  if (!S.arm) return S;
  const on = ([x, y, ...r]) => { const q = armAt(B.spread)([x, y]); return [-q[0], q[1], ...r]; };
  return { ...S, target: on(S.target), chip: on(S.chip), hit: S.hit.map(on) };
}

// ------------------------------------------------------------------ the pen, on this map
const LIGHT = F.I.LIGHT;
const chainOf = (pts, P) => F.I.spline(pts.map(P), true);
/** fine pen lines, each through its points, as one path */
const penLines = (p, lines, P, w, color, attrs = {}) => F.el('path', { d: lines.map((pts) => F.I.toD(F.I.spline(pts.map(P), false), 1)).join(''), fill: 'none', stroke: color, 'stroke-width': F.fx(w), 'stroke-linecap': 'round', ...attrs }, p);
// the light on a form: its outline drawn in from the lit edge (the wash), and the crescent of its shaded side
const washIn = (chs, g) => chs.map((c) => F.I.toD(F.I.offset(c, (x, y) => { const q = Math.max(0, x * LIGHT[0] + y * LIGHT[1]); return -g * q * q; }), 1)).join('');
const crescent = (chs, depth) => chs.map((c) => F.I.toD(c, 1) + F.I.toD(F.I.offset(c, (x, y) => { const q = Math.max(0, -(x * LIGHT[0] + y * LIGHT[1])); return -depth * q * q - 0.15; }), 1)).join('');
/** the pen's contour as the kit lays it: an ink copy under the shape, moved a little away from the light, thin toward it and full in its shadow */
const contour = (p, d, lw, ink = F.PEN) => F.el('path', { d, fill: ink, stroke: ink, 'stroke-width': F.fx(2.2 * lw), 'stroke-linejoin': 'round', transform: `translate(${F.fx(-LIGHT[0] * lw * 0.5)},${F.fx(-LIGHT[1] * lw * 0.5)})`, class: 'fk-pen' }, p);
/** a part that carries no data: a quiet contour, a wash and, where depth says so, its half tone */
function quietPart(p, chs, tone, { depth = 0, lw = 0.8 } = {}) {
  const d = F.I.chainsD(chs, 1);
  contour(p, d, lw, tone.ink);
  F.el('path', { d, fill: tone.lit }, p);
  if (depth) F.el('path', { d: crescent(chs, depth), fill: tone.sh, 'fill-rule': 'evenodd', opacity: 0.75 }, p);
}
/** a tube's outline along points in stage px, w wide, round at its ends; sac: the length of one bulge of its wall (0: smooth) */
function tubeOf(px, w, sac = 0) {
  const S = F.spline(px, 8), n = Math.max(6, Math.round(S.len / (sac ? sac / 6 : 11))), m = sac ? Math.round(S.len / sac) : 0, cap = w / 2 / S.len, a = [], b = [];
  const ends = [0, 0.1, 0.45].map((q) => q * cap);
  const ts = [...ends, ...Array.from({ length: n - 1 }, (_, i) => (i + 1) / n).filter((t) => t > cap && t < 1 - cap), ...ends.map((t) => 1 - t).reverse()];
  for (const t of ts) {
    const [x, y, deg] = S.at(t), q = (deg + 90) * F.D2R, e = Math.min(1, Math.min(t, 1 - t) / cap);
    const r = (w / 2) * Math.max(0.05, Math.sqrt(1 - (1 - e) ** 2)) * (m ? 0.8 + 0.27 * Math.sqrt(Math.abs(Math.sin(t * m * Math.PI))) : 1);
    // on the inside of a bend the wall is never wider than the bend's own radius
    const dt = 3 / S.len, k = ((((S.at(t + dt)[2] - S.at(t - dt)[2]) % 360) + 540) % 360 - 180) * F.D2R, inner = (6 / Math.max(1e-3, Math.abs(k))) * 0.8;
    const ra = k > 0 ? Math.min(r, inner) : r, rb = k < 0 ? Math.min(r, inner) : r;
    a.push([x + Math.cos(q) * ra, y + Math.sin(q) * ra]); b.unshift([x - Math.cos(q) * rb, y - Math.sin(q) * rb]);
  }
  return F.I.spline([...a, ...b], true, 0.42);
}

// The tint of a band on drawn parts: a paper base, the first series ink over it (drawn back from the light, so a
// sliver of paper is left along the lit edge), a half tone, inner lines and the pen's contour. A `tints` list holds
// the elements whose opacity follows the band: [element, attribute, opacity of p].
const SHADE = `color-mix(in srgb, ${C.s1} 55%, ${F.PEN})`;
const washAt = (p) => p, shadeAt = (p) => 0.14 + 0.4 * p, lineAt = (p) => 0.45 + 0.35 * p;
function tintedPart(p, chs, tints, { depth = 3, lw = 1.2, lines = null } = {}) {
  const d = F.I.chainsD(chs, 1);
  // (a swatch is drawn many times over: its geometry is kept)
  const [wash, half] = F.I.memo(`se|${depth}|${d}`, () => [washIn(chs, Math.min(1.7, depth * 0.5)), crescent(chs, depth)]);
  contour(p, d, lw);
  F.el('path', { d, fill: F.INK.paper }, p);
  tints.push([F.el('path', { d: wash, style: `fill:${C.s1}` }, p), 'fill-opacity', washAt]);
  tints.push([F.el('path', { d: half, 'fill-rule': 'evenodd', style: `fill:${SHADE}` }, p), 'fill-opacity', shadeAt]);
  if (lines) tints.push([lines(p), 'opacity', lineAt]);
}
const setTints = (tints, b) => { for (const [e, attr, f] of tints) e.setAttribute(attr, F.fx(f(b.p))); };

/**
 * The plate: the body, then its parts from the back to the front. B: the layout's body (cx, top, H, crop, spread).
 * → for each organ id { tints, choose(on) } (choose: shows or hides the ring round a chosen organ)
 */
function drawAnatomy(p, B) {
  const u = B.H / 1000, P = ([x, y]) => [B.cx + x * u, B.top + y * u], fine = B.H > 480;
  const items = Object.fromEntries(ORGANS.map((o) => [o.id, { tints: [], choose: null }]));
  const lw = fine ? 1.2 : 1, ch = (pts) => chainOf(pts, P), tube = (pts, w, sac) => tubeOf(pts.map(P), w * u, sac);
  const flip = (s, dy = 0) => (pts) => pts.map(([x, y]) => [s * x, y + (s < 0 ? dy : 0)]);
  const skin = F.g(p, { class: 'se-body', 'aria-hidden': 'true' });
  const G = F.g(p, { class: 'se-organs', 'aria-hidden': 'true' });
  const quiet = (chs, tone, o) => quietPart(G, chs, tone, { lw: fine ? 0.8 : 0.7, ...o });
  const fold = (lines, w = 0.85, color = F.PEN) => (g) => penLines(g, lines, P, fine ? w : w * 0.85, color);      // an organ's inner lines
  // an organ of one or more parts [chain, options] (options.under: what is drawn just beneath that part), the ring of
  // a chosen organ under all of them
  const organ = (id, parts) => {
    const grp = F.g(G, { class: 'se-organ' }), all = F.I.chainsD(parts.map(([c]) => c), 1), T = items[id].tints;
    const ring = F.g(grp, { class: 'se-ring' });
    items[id].choose = (on) => {        // the ring is drawn the first time it is asked for
      if (on && !ring.firstChild) for (const [c, w] of [[F.INK.type, fine ? 8.8 : 7.4], [F.INK.paper, fine ? 4.6 : 3.8]]) F.el('path', { d: all, 'stroke-width': w, 'stroke-linejoin': 'round', style: `fill:none;stroke:${c}` }, ring);
      F.setAlpha(ring, on ? 1 : 0);
    };
    for (const [c, { under, ...o }] of parts) { under?.(grp); tintedPart(grp, [c], T, { lw, ...o }); }
  };

  // the body: cut below the knees, where the drawing thins out into the plate
  const cut = B.top + B.crop * B.H, cid = F.uid(p, 'clip');
  F.el('rect', { x: B.cx - B.H, y: B.top - 20, width: 2 * B.H, height: cut - B.top + 20 }, F.el('clipPath', { id: cid }, skin));
  const bg = F.g(skin, { 'clip-path': `url(#${cid})` }), outline = ch(bodyOutline(B.spread));
  F.solid(bg, F.I.chainsD([outline], 1), SKIN, { e: 9 * u, line: true, lw: fine ? 1.15 : 0.95 });
  for (const s of [1, -1]) {
    penLines(bg, [...CREASES, ...ARM_CREASES.map((q) => q.map(armAt(B.spread)))].map(flip(s)), P, fine ? 0.8 : 0.65, F.INK2);
    for (const [q, w] of [[FIBULA, 6], [TIBIA, 13], ]) quietPart(bg, [tube(flip(s)(q), w)], BONE, w > 6 ? { depth: 1.6 } : {});
  }
  quietPart(bg, [ch(mirror(FEMUR))], BONE, { depth: 5 * u });
  penLines(bg, FEMUR_LINES.map(mirror), P, fine ? 0.75 : 0.6, F.INK2);
  const gid = F.uid(p, 'fade'), grad = F.el('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, skin);
  F.el('stop', { offset: 0, 'stop-color': F.INK.plate, 'stop-opacity': 0 }, grad);
  F.el('stop', { offset: 1, 'stop-color': F.INK.plate, 'stop-opacity': 1 }, grad);
  F.el('rect', { x: B.cx - 0.1 * B.H, y: cut - 0.04 * B.H, width: 0.2 * B.H, height: 0.04 * B.H + 1, fill: `url(#${gid})`, 'data-fk-ground': '' }, skin);

  // the head: the brain cut down its middle, the pituitary hanging from it, the eye on its nerve
  quiet([ch(BRAINSTEM)], PALE, { depth: 1.8 });
  quiet([ch(CEREBELLUM)], PALE, { depth: 2 });
  if (fine) penLines(G, FOLIA, P, 0.7, F.INK2);
  quiet([ch(BRAIN)], PALE, { depth: 4 * u });
  penLines(G, SULCI, P, fine ? 0.8 : 0.6, F.INK2);
  quiet([ch(CALLOSUM)], BONE);
  penLines(G, [[[11.5, 55.5], [13.2, 61.5], [13.6, 69.6]]], P, fine ? 1.8 : 1.2, PALE.ink);
  organ('pituitary', [[ch(PITUITARY), { depth: 2.4 * u, lines: fold([[[13.3, 70], [12.4, 74.5], [13.2, 79.2]]]) }]]);
  quiet([tube([[37, 62.5], [27, 59.5], [15, 57]], 4)], BONE);
  organ('eye', [[ch(EYE), { depth: 2.6 * u, lines: fold([[[49.6, 58.8], [47.9, 63], [49.6, 67.2]]]) }]]);

  // behind the organs: vessels, airways, stomach and duodenum
  for (const q of RENAL) quiet([tube(q, 4.5)], PALE);
  for (const q of TRUNKS) quiet([tube(q, 9)], PALE, { depth: 1.6 });
  for (const q of BRONCHI) quiet([tube(q, 7)], BONE);
  quiet([tube(TRACHEA, 11)], BONE, { depth: 1.5 });
  if (fine) penLines(G, [173, 178, 183, 188, 193, 198, 203].map((y) => [[-5, y], [0, y + 0.8], [5, y]]), P, 0.65, F.INK2);
  quiet([ch(LARYNX)], BONE, { depth: 1.5 });
  quiet([ch(STOMACH)], PALE, { depth: 6 * u });
  quiet([tube(DUODENUM, 10)], PALE, { depth: 1.6 });

  organ('liver', [[ch(LIVER), { depth: 8 * u, lines: fold([[[-10, 302], [-8, 318], [-10, 336]]]) }]]);
  organ('lungs', [
    [ch(LUNG_R), { depth: 9 * u, lines: fold([[[-75, 246], [-52, 247], [-17, 238]], [[-76, 272], [-58, 281], [-46, 288]]]) }],
    [ch(LUNG_L), { depth: 9 * u, lines: fold([[[75, 248], [66, 266], [57, 287]]]) }],
  ]);
  for (const s of [1, -1]) { const q = flip(s)(COLLARBONE); quiet([ch([...q.map(([x, y]) => [x, y - 2.6]), ...q.map(([x, y]) => [x, y + 2.6]).reverse()])], BONE, { depth: 1.4 }); }
  for (const i of [1, 0, 2]) quiet([tube(ARCH[i], 10)], PALE, { depth: 1.6 });
  organ('heart', [[ch(HEART), { depth: 9 * u, lines: fold([[[22, 249], [31, 268], [40, 290], [46, 307]], [[31, 268], [40, 273]], [[37, 283], [28, 289]], [[-6, 247], [-9, 262], [-5, 278], [2, 291]]]) }]]);
  organ('thyroid', [[ch(THYROID), { depth: 4 * u }]]);
  organ('pancreas', [[ch(PANCREAS), { depth: 3.6 * u, lines: fine ? fold([[[-14, 382], [-8, 370], [12, 367], [44, 358.5]]]) : null }]]);
  const both = (q) => [1, -1].map((s) => ch(flip(s, 4)(q)));      // the person's right kidney hangs a little lower
  organ('kidneys', both(KIDNEY).map((c) => [c, { depth: 5 * u }]));
  organ('adrenals', both(ADRENAL).map((c) => [c, { depth: 3 * u }]));

  // the small bowel's loops (no data), and round them the colon with its sacs, which carries the gut's band
  for (const q of BOWEL) quiet([tube(q, 10.4)], PALE, { depth: 3 * u });
  organ('gut', [[tube(COLON, 17.5, 13.5 * u), { depth: 4 * u }]]);

  // a thigh: its muscles with the nerve that works them, and their tendon on the kneecap; then both knees
  const nerve = (g) => { for (const q of NERVE) quietPart(g, [tube(q, fine ? 3.6 : 4.4)], BONE, { lw: 0.9 }); };
  organ('muscle', THIGH.map((q, i) => [ch(q.pts), { depth: 5 * u, under: i === 3 ? nerve : null, lines: fold(fine ? q.fibre : q.fibre.slice(0, 1)) }]));
  quiet([tube([[55, 678], [53.5, 690], [52.5, 704]], 10)], BONE, { depth: 1.5 });
  organ('joints', [1, -1].flatMap((s) => KNEE.map((q) => [ch(flip(s)(q)), { depth: 4 * u }])));

  // the skin, on the forearm: blotches of a rash
  const on = (pts) => mirror(pts.map(armAt(B.spread)));
  organ('skin', RASH.map((q, i) => [ch(on(q)), { depth: 4 * u, lines: i ? null : fold(HAIRS.map(on), 1.2, F.INK.paper) }]));
  return items;
}

// ------------------------------------------------------------------ layouts
const LAYOUTS = {
  desktop: { w: 1152, h: 792 },
  tablet: { w: 600, h: 886 },
  compact: { w: 328, h: 962 },
};
// The liver's and kidneys' labels stand a little higher than their organs (lift, px), so that the kidneys' leader
// passes over the skin's patches on the forearm.
const LIFTED = { liver: { lift: 16 }, kidneys: { lift: 16 } };
// m: margin. body: the map (cx, top, H: the standing height in px, crop: where the legs are cut, spread: how far
// the arms are raised from the sides, in degrees). gap: from the hand to a label column's inner edge. alt: what a
// layout changes in PLACES, and lifts. meter: cell size. panel: the desktop's right column. trial: the trial-wide
// table (x, y, w; two: blocks side by side). chipR: a brake chip's radius. slot: the free corner beside the legs. list: the list view's rows.
// foot: the footnote and the source line.
const GEO = {
  desktop: { m: 36, headY: 50, headW: 720, headLines: 1, keyY: 100, keyCols: 4, keyW: 178, chipR: 6.4,
    body: { cx: 400, top: 128, H: 700, crop: 0.8, spread: 9 }, gap: 30, alt: LIFTED, meter: { w: 11, h: 9, gap: 2 }, lh: 18, labelMeter: true,
    panel: { x: 806, w: 310, sep: 774 }, trial: { x: 806, y: 140, w: 310, two: false },
    slot: { x: 36, y: 618, w: 230 }, list: { y: 160, pitch: 38, cols: 1, nameX: 60, meterX: 262, permX: 470 },
    foot: { x: 36, y: 714, w: 700 } },
  tablet: { m: 20, headY: 40, headLines: 1, headW: 560, keyY: 84, keyCols: 2, keyW: 280, chipR: 5.6,
    body: { cx: 300, top: 140, H: 540, crop: 0.8, spread: 3 }, gap: 16, alt: LIFTED, meter: { w: 10, h: 8, gap: 2 }, lh: 17, labelMeter: true,
    panel: null, trial: { x: 20, y: 616, w: 560, two: true },
    slot: { x: 20, y: 488, w: 160 }, list: { y: 156, pitch: 34, cols: 1, nameX: 40, meterX: 228, permX: 400 },
    foot: { x: 20, y: 756, w: 560 } },
  compact: { m: 14, headY: 32, headLines: 2, headW: 300, keyY: 98, keyCols: 2, keyW: 146, chipR: 4.8,
    body: { cx: 164, top: 168, H: 372, crop: 0.8, spread: 1.5 }, gap: 9, meter: null, lh: 15, labelMeter: false,
    // the phone's right column is full by the knees, and its left one stands higher still
    alt: { joints: { side: 'L', target: [-72, 714], chip: [70, 700] }, thyroid: { lift: 34 }, lungs: { lift: 34 }, liver: { lift: 34 }, kidneys: { lift: 34 } },
    panel: null, trial: { x: 14, y: 520, w: 300, two: false },
    slot: { x: 14, y: 452, w: 92 }, list: { y: 186, pitch: 44, cols: 2, nameX: 14, meterX: null, permX: null },
    foot: { x: 14, y: 780, w: 300 } },
};

const CSS = `
[data-figure="${ID}"] svg .se-hot, [data-figure="${ID}"] svg .se-li { cursor: pointer; outline: none; }
[data-figure="${ID}"] svg .se-band { fill: transparent; }
[data-figure="${ID}"] svg .is-active > .se-band, [data-figure="${ID}"] svg .se-back.is-active { fill: var(--ck-band); }
[data-figure="${ID}"] svg .se-back, [data-figure="${ID}"] svg .se-hot.is-active > .se-band { fill: transparent; }
[data-figure="${ID}"] svg .se-hot:focus-visible > .se-band, [data-figure="${ID}"] svg .se-li:focus-visible > .se-band { stroke: var(--stage-focus); stroke-width: 2; }
[data-figure="${ID}"] svg .se-hit { fill: transparent; }
[data-figure="${ID}"] .se-cmp { margin: 0; padding: 0; list-style: none; display: grid; gap: 2px; font-family: var(--font-ui); font-size: 13px; }
[data-figure="${ID}"] .se-cmp li { display: flex; justify-content: space-between; gap: 12px; padding: 2px 6px; color: var(--ink-2); }
[data-figure="${ID}"] .se-cmp li.is-on { background: color-mix(in srgb, var(--ink) 6%, transparent); color: var(--ink); font-weight: 600; }
[data-figure="${ID}"] .se-cmp b { font-weight: 650; }
[data-figure="${ID}"] .se-perm-note { display: flex; align-items: center; gap: 6px; font-family: var(--font-ui); font-size: 13px; font-weight: 600; color: var(--ink); }
[data-figure="${ID}"] .se-perm-note svg { width: 16px; height: 16px; }
[data-figure="${ID}"] .se-why-cap[hidden] { display: none; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}
const pillSVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 20.4a4.9 4.9 0 0 1-7-7l9.8-9.8a4.9 4.9 0 0 1 7 7z"/><path d="M8.5 8.5l7 7"/></svg>';

// ------------------------------------------------------------------ small marks
/** The band meter: four cells from (x, y) (top left), the band's share filled from the left. → { el, set(band), w } */
function meter(p, x, y, M, band) {
  const el = F.g(p, { class: 'se-meter' });
  const cells = [0, 1, 2, 3].map((i) => F.el('rect', { x: x + i * (M.w + M.gap), y, width: M.w, height: M.h }, el));
  const set = (b) => {
    cells.forEach((c, i) => {
      const full = i < b.cells, hatch = b.hatch && i === b.cells;
      c.setAttribute('style', full ? `fill:${C.s1};stroke:${C.s1};stroke-width:1`
        : hatch ? `fill:${hatchFill(c, 'var(--chart-1)', { spacing: 3, width: 1.1 })};stroke:${C.s1};stroke-width:1`
          : `fill:none;stroke:${C.context};stroke-width:1`);
    });
  };
  set(band);
  return { el, set, w: 4 * M.w + 3 * M.gap };
}
/** the sign of "often permanent": a capsule taken for life (x, y: its centre) */
const pill = (p, x, y) => F.capsule(p, { x, y, len: 15, w: 6.8, ang: -45 });
/** a drop of a band's tint as the organs carry it (the phone's key and list); (x, y): the top left of its box */
function swatch(p, x, y, b, size = 13) {
  const r = size / 2, tints = [];
  tintedPart(F.g(p, { class: 'se-swatch', transform: `translate(${F.fx(x + r)},${F.fx(y + r)})` }), [F.I.polar(0, 0, (a) => r * (1 + 0.05 * Math.sin(2 * a + 0.6) + 0.04 * Math.sin(3 * a)), 12)], tints, { depth: 1.6, lw: 1 });
  const set = (bb) => setTints(tints, bb);
  set(b);
  return { set };
}

/**
 * Stack label blocks in one column: keep their order, never overlap, stay near their wish (least
 * squares). An item's `lo` is the highest its top may go (a label that must not rise above its organ).
 */
function stack(items, { min, max, gap }) {
  let cl = items.map((it) => ({ items: [it], top: Math.max(it.want, it.lo ?? -Infinity), h: it.h }));
  const settle = (c) => {
    let off = 0, sum = 0, lo = min;
    for (const it of c.items) { sum += it.want - off; lo = Math.max(lo, (it.lo ?? -Infinity) - off); off += it.h + gap; }
    c.h = off - gap;
    c.top = Math.max(lo, Math.min(max - c.h, sum / c.items.length));
  };
  let merged = true;
  while (merged) {
    merged = false;
    for (let i = 0; i < cl.length - 1; i++) {
      const a = cl[i], b = cl[i + 1];
      if (a.top + a.h + gap > b.top) {
        const c = { items: [...a.items, ...b.items] };
        settle(c);
        cl = [...cl.slice(0, i), c, ...cl.slice(i + 2)];
        merged = true;
        break;
      }
    }
  }
  for (const c of cl) { let y = c.top; for (const it of c.items) { it.top = y; y += it.h + gap; } }
  return items;
}

export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;

  // ---------------------------------------------------------------- state
  let G = GEO.desktop;
  let drug = 'pd1';
  let pinned = null;          // the organ the reader chose (a click, a tap, Enter)
  let preview = null;         // the organ under the mouse or keyboard focus
  let why = false;
  let listView = false;
  let E = null;               // drawn elements for the current layout (refilled by draw)
  let cardFor = null;

  // ---------------------------------------------------------------- controls (under the stage)
  const seg = ctx.ui.segmented({
    label: 'Drug', value: drug,
    options: DRUGS.map((d) => ({ value: d.value, label: d.label })),
    onChange: (v) => setDrug(v),
  });
  const whyT = ctx.ui.toggle({ label: 'Show the brakes in healthy tissue', checked: false, onChange: (on) => setWhy(on) });
  const listT = ctx.ui.toggle({ label: 'List view', checked: false, onChange: (on) => setList(on) });
  const ctlEls = [seg.el, whyT.el, listT.el];
  const lock = (on) => ctlEls.forEach((el) => el.querySelectorAll('button, input').forEach((b) => { b.disabled = on; }));
  lock(true);

  const card = ctx.ui.infoCard({ placement: 'below', empty: 'Hover over, tap or tab to an organ to see what can happen there.', closable: true });
  card.el.querySelector('.info-card__close')?.addEventListener('click', () => { pinned = null; preview = null; paint(); }, { signal: ctx.signal });
  const whyCap = ctx.h('p', { class: 'se-why-cap', hidden: true, 'aria-live': 'polite', html: citeHTML(WHY) });
  ctx.caption.append(whyCap);

  // ---------------------------------------------------------------- draw
  function draw(root, L) {
    G = GEO[L.name];
    const wide = !!G.panel;
    card.el.style.display = wide ? 'none' : '';
    cardFor = null;
    const ck = chartRoot(root, { plate: true });
    const B = G.body;
    const P = (x, y) => [B.cx + (x * B.H) / 1000, B.top + (y * B.H) / 1000];
    E = { root, ck, hots: {}, items: {}, rows: {}, trial: {}, deaths: {} };

    E.head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: FINDINGS[drug], unit: UNIT, lines: G.headLines });
    drawKey(ck);

    // ---- the map: the body and its organs, leaders, labels, brake chips
    E.map = F.g(ck, { class: 'se-map' });
    const plate = F.g(E.map);
    E.items = drawAnatomy(plate, B);
    plate.style.display = 'none';           // out of the way while the labels are measured
    E.whyG = F.g(E.map, { class: 'se-why', 'aria-hidden': 'true' });
    const hotG = F.g(E.map, { class: 'se-hots', role: 'group', 'aria-label': 'Organs, head to toe' });
    for (const o of ORGANS) {
      const S = E.items[o.id].S = placeOf(o.id, B, G.alt);
      const [qx, qy, ox = 0, oy = 0] = S.chip, [rx, ry] = P(qx, qy), r = G.chipR, cx = rx + ox * r, cy = ry + oy * r;
      if (S.tie) { const [ex, ey] = P(...S.tie); F.el('line', { x1: cx, y1: cy, x2: ex, y2: ey, stroke: F.ROLE.brake.lit, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, E.whyG); }
      F.chip(E.whyG, { x: cx, y: cy, r, sign: -1, state: 'on' });
    }
    drawLabels(hotG, P);
    F.setAlpha(E.whyG, why ? 1 : 0);
    // the slot beside the legs: the brake's key when it shows; the hint on the desktop
    // (the phone has no room beside the legs: its brake key is the key's last cell)
    E.whyKey = F.g(G.labelMeter ? E.map : ck);
    const sl = G.labelMeter ? G.slot : { x: G.m + G.keyW, y: G.keyY + 40, w: G.keyW };
    F.chip(E.whyKey, { x: sl.x + 7, y: sl.y - 4.5, r: G.chipR, sign: -1, state: 'on' });
    textBlock(E.whyKey, { x: sl.x + (G.labelMeter ? 22 : 20), y: sl.y, w: sl.w - 22, text: G.labelMeter ? 'A brake that holds back T cells in this tissue' : 'the tissue’s own brake', className: 'fk-gloss', fill: F.INK.type2, lh: 16 });
    F.setAlpha(E.whyKey, why && !listView ? 1 : 0);
    if (wide) textBlock(E.map, { x: sl.x, y: sl.y + 54, w: sl.w, text: HINT, className: 'fk-ctx', fill: F.INK.type3, lh: 16 });

    // ---- the list view (the same organs as rows)
    E.list = F.g(ck, { class: 'se-list', role: 'group', 'aria-label': 'Organs, head to toe (list)' });
    drawList(E.list);

    // ---- the trial-wide rates and, on the desktop, the details column
    if (wide) F.el('line', { x1: G.panel.sep, x2: G.panel.sep, y1: G.trial.y - 12, y2: G.foot.y + 34, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
    // under the map on narrower layouts: clear of the body and of the lowest label
    const labelsBottom = Math.max(...Object.values(E.hots).map((h) => h.top + h.h));
    const ty = wide ? G.trial.y : Math.max(G.trial.y, labelsBottom + 40, B.top + B.crop * B.H + 34);
    const tb = drawTrial(ck, ty);
    if (wide) {
      E.panelY = tb + 40;
      F.el('line', { x1: G.panel.x, x2: G.panel.x + G.panel.w, y1: tb + 16, y2: tb + 16, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      E.panel = F.g(ck, { class: 'se-panel' });
    }

    // ---- the foot
    const fy = wide ? G.foot.y : Math.max(G.foot.y, tb + 38);
    const foot = textBlock(ck, { x: G.foot.x, y: fy, w: G.foot.w, text: FOOTNOTE, className: 'ck-src', fill: F.INK.type2, lh: 16 });
    sourceLine(ck, { x: G.foot.x, y: foot.bottom + 22, w: G.foot.w, text: SOURCE });

    F.setAlpha(E.map, listView ? 0 : 1);
    F.setAlpha(E.list, listView ? 1 : 0);
    paintBands(true);
    plate.style.display = '';
    paint();
  }

  // the band key under the finding: each band's name and range beside its mark, which is the tint the organs carry on
  // the map (and in the phone's list) and the meter that the wider layouts' list shows in its place
  function drawKey(p) {
    const row = (parent, mark) => {
      let flow = G.m;
      KEY.forEach((it, i) => {
        const b = BAND[it.b], one = G.keyCols === KEY.length;
        const x = one ? flow : G.m + (i % G.keyCols) * G.keyW, y = G.keyY + Math.floor(i / G.keyCols) * 20;
        const tx = x + mark(parent, x, y, b);
        const t = F.text(parent, tx, y, [[b.tag, 'ck-val is-strong'], [`  ${it.range}`, 'fk-gloss', F.INK.type2]], 'fk-gloss', { fill: F.INK.type });
        let tw = 0;
        try { tw = t.getComputedTextLength(); } catch { /* not rendered */ }
        flow = tx + (tw || 120) + 30;
      });
    };
    E.keyTint = F.g(p, { class: 'se-key' });
    const size = G.labelMeter ? 15 : 13;
    row(E.keyTint, (g, x, y, b) => { swatch(g, x, y - 4.6 - size / 2, b, size); return size + 7; });
    if (!G.labelMeter) {
      // the phone's labels carry the pill sign alone: its key is the key's last row
      const y = G.keyY + 40;
      pill(E.keyTint, G.m + 6.5, y - 4.5);
      F.text(E.keyTint, G.m + 20, y, 'often permanent', 'fk-gloss', { fill: F.INK.type2 });
      return;
    }
    E.keyMeter = F.g(p, { class: 'se-key' });
    row(E.keyMeter, (g, x, y, b) => meter(g, x, y - 9, G.meter, b).w + 8);
    F.setAlpha(E.keyTint, listView ? 0 : 1);
    F.setAlpha(E.keyMeter, listView ? 1 : 0);
  }

  // Labels: two columns, each label at its organ's height where it can be; a leader from its inner edge.
  function drawLabels(p, P) {
    const B = G.body;
    const reach = (armReach(B.spread) * B.H) / 1000 + G.gap;
    const xL = B.cx - reach, xR = B.cx + reach;
    const blocks = { L: [], R: [] };
    for (const o of ORGANS) {
      const it = E.items[o.id];
      const S = it.S;
      const left = S.side === 'L';
      const names = !G.labelMeter && o.short ? o.short : [o.name];
      // on the phone "uncommon–common" breaks after its dash: the label keeps a line for it
      const wrapUC = !G.labelMeter && o.bands.includes('UC');
      const nLines = names.length + 1 + (wrapUC ? 1 : 0) + (o.gland && G.labelMeter ? 1 : 0);
      const [qx, qy, ox = 0, oy = 0] = S.target, [rx, ry] = P(qx, qy), pin = (S.pin || 0) * (G.labelMeter ? 1 : 0.8), tx = rx + ox * pin, ty = ry + oy * pin;
      const want = ty + 5 - 13 - (S.lift || 0);
      // the heart's leader passes under the lung to reach it: its label never stands above it
      blocks[S.side].push({ o, it, left, names, wrapUC, h: (nLines - 1) * G.lh + 13, want, lo: o.id === 'heart' ? want - 2 : null, tx, ty, pin });
    }
    const top = G.keyY + (G.labelMeter ? 22 : 56), bottom = G.body.top + G.body.crop * G.body.H + 24;
    const rowGap = G.labelMeter ? 10 : 9;
    for (const side of ['L', 'R']) {
      const col = blocks[side].sort((a, b) => a.ty - b.ty);
      stack(col, { min: top, max: bottom, gap: rowGap });
    }
    const backs = F.g(p.parentNode);               // the bands of all labels lie under all their words
    p.before(backs);
    const order = (q) => ORGANS.indexOf(q.o);      // head to toe in the document, for keys and screen readers
    for (const q of [...blocks.L, ...blocks.R].sort((a, b) => order(a) - order(b))) {
      const { o, it, left } = q;
      const x = left ? xL : xR, anchor = left ? 'end' : null;
      const id = `se-${o.id}`;
      const hot = F.g(p, { class: 'se-hot', 'data-id': o.id, role: 'button', tabindex: -1, 'aria-pressed': 'false', 'data-fk-label': id });
      // the label takes the pointer over its whole share of the column, out to the plate's edge
      F.el('rect', { class: 'se-hit', x: left ? 4 : x - 8, y: q.top - rowGap / 2, width: left ? x + 4 : 2 * B.cx - x + 4, height: q.h + rowGap, 'data-fk-ground': '' }, hot);
      const band = F.el('rect', { class: 'se-band', 'data-fk-ground': '' }, hot);
      const back = F.el('rect', { class: 'se-back', 'data-fk-ground': '' }, backs);
      const blk = F.g(hot);
      const ny = q.top + 13;
      const nameT = F.lines(blk, x, ny, q.names, 'fk-name', { lh: G.lh, anchor, fill: F.INK.type });
      const wy = ny + q.names.length * G.lh;
      let m = null, word;
      if (G.labelMeter) {
        const M = G.meter, mw = 4 * M.w + 3 * M.gap;
        m = meter(blk, left ? x - mw : x, wy - 9, M, BAND.R);
        word = F.text(blk, left ? x - mw - 7 : x + mw + 7, wy, '', 'ck-val is-strong', { anchor, fill: F.INK.type });
        if (o.gland) {
          const py = wy + G.lh;
          const pt = F.text(blk, left ? x : x + 17, py, 'often permanent', 'fk-gloss', { anchor, fill: F.INK.type2 });
          let pw = 0;
          try { pw = pt.getComputedTextLength(); } catch { /* not rendered */ }
          pill(blk, left ? x - (pw || 98) - 11 : x + 6, py - 4.5);
        }
      } else {
        word = F.lines(blk, x, wy, [''], 'ck-val is-strong', { lh: G.lh, anchor, fill: F.INK.type });
        word.wrapUC = q.wrapUC;
        if (o.gland) {
          let nw = 0;
          try { nw = nameT.lastChild.getComputedTextLength(); } catch { /* not rendered */ }
          nw = nw || q.names[q.names.length - 1].length * 8;
          const lastY = ny + (q.names.length - 1) * G.lh;
          pill(blk, left ? x - nw - 10 : x + nw + 10, lastY - 5);
        }
      }
      // the organ itself takes the pointer too
      for (const [hx, hy, hr] of it.S.hit) {
        const [cx, cy] = P(hx, hy);
        F.el('circle', { class: 'se-hit', cx, cy, r: Math.max((hr * G.body.H) / 1000, 12), 'data-fk-ground': '' }, hot);
      }
      const lead = F.leader(hot, [[left ? x + 6 : x - 6, ny - 5], [q.tx, q.ty]], { owner: id });
      if (q.pin) lead.dot.setAttribute('r', F.fx(q.pin));
      E.hots[o.id] = { o, g: hot, blk, band, back, word, meter: m, lead, pin: q.pin, top: q.top, h: q.h, x, left };
      bind(hot, o.id);
    }
  }
  // a band's name on a label; on the phone "uncommon–common" takes two lines
  function setWord(t, tag) {
    const ts = t.querySelector('tspan');
    if (!ts) { t.textContent = tag; return; }
    const x = ts.getAttribute('x'), y = Number(ts.getAttribute('y'));
    t.split = t.wrapUC && tag.includes('–');
    const parts = t.split ? [`${tag.split('–')[0]}–`, tag.split('–')[1]] : [tag];
    t.replaceChildren(...parts.map((s, i) => F.el('tspan', { x, y: y + i * G.lh, text: s })));
  }
  // the bands behind the labels (selection, focus) fit their blocks as they read now: their widths measured (all, then
  // all set), their heights from the first name's capitals to the last baseline, clear of the labels above and below
  function fitBands() {
    const boxes = Object.values(E.hots).map((h) => { try { return [h, h.blk.getBBox()]; } catch { return [h, null]; /* not rendered */ } });
    for (const [h, bb] of boxes) {
      if (!bb || !bb.width) continue;
      const last = h.top + h.h - (h.word.wrapUC && !h.word.split ? G.lh : 0);
      const at = { x: bb.x - 7, y: h.top - 3, width: bb.width + 14, height: last - h.top + 9 };
      for (const r of [h.band, h.back]) for (const k in at) r.setAttribute(k, F.fx(at[k]));
    }
  }

  // The list view: one row per organ, head to toe (on the phone, two columns of name over band)
  function drawList(p) {
    const Lg = G.list;
    const perCol = Math.ceil(ORGANS.length / Lg.cols), colW = (G.foot.w + 10) / Lg.cols;
    ORGANS.forEach((o, i) => {
      const c = Math.floor(i / perCol), y = Lg.y + (i % perCol) * Lg.pitch;
      const nx = Lg.nameX + c * colW;
      const row = F.g(p, { class: 'se-li', 'data-id': o.id, role: 'button', tabindex: -1, 'aria-pressed': 'false', 'data-fk-label': `se-li-${o.id}` });
      const x1 = Lg.permX ? Lg.permX + 140 : nx + colW - 16;
      const band = F.el('rect', { class: 'se-band', x: nx - 8, y: y - 19, width: x1 - nx + 16, height: Lg.pitch - 6, 'data-fk-ground': '' }, row);
      const nm = F.text(row, nx, y, o.name, 'fk-name', { fill: F.INK.type });
      let m = null, word;
      if (Lg.meterX) {
        m = meter(row, Lg.meterX, y - 9, G.meter, BAND.R);
        word = F.text(row, Lg.meterX + m.w + 8, y, '', 'ck-val is-strong', { fill: F.INK.type });
        if (o.gland) { pill(row, Lg.permX + 6, y - 4.5); F.text(row, Lg.permX + 17, y, 'often permanent', 'fk-gloss', { fill: F.INK.type2 }); }
      } else {
        m = swatch(row, nx, y + 6, BAND.R, 12);
        word = F.text(row, nx + 17, y + 17, '', 'ck-val is-strong', { fill: F.INK.type });
        if (o.gland) {
          let nw = 0;
          try { nw = nm.getComputedTextLength(); } catch { /* not rendered */ }
          pill(row, nx + (nw || o.name.length * 8) + 12, y - 5);
        }
      }
      E.rows[o.id] = { g: row, band, word, meter: m };
      bind(row, o.id);
    });
  }

  // The trial-wide rates: CheckMate 067's any and severe side effects as bars (0–100%), then the deaths
  // pooled across trials. The chosen drug's row is the subject. Returns the bottom.
  function drawTrial(p, top) {
    const T = { ...G.trial, y: top };
    const tg = F.g(p, { class: 'se-trial' });
    const wA = T.two ? T.w * 0.51 : T.w, between = 36;
    let y = T.y;
    F.caps(tg, T.x, y, 'Treatment-related side effects');
    textBlock(tg, { x: T.x, y: y + 18, w: wA, text: ['One melanoma trial, CheckMate 067 ', cite(15)], className: 'fk-gloss', fill: F.INK.type2, lh: 16 });
    const nameW = T.two ? 74 : 78, colW = (wA - nameW - 8) / 2, barMax = colW - 40;
    const c1 = T.x + nameW, c2 = c1 + colW + 8;
    y += 44;
    F.text(tg, c1, y, 'Any', 'fk-ctx', { fill: F.INK.type3 });
    F.text(tg, c2, y, 'Severe (grade 3–4)', 'fk-ctx', { fill: F.INK.type3 });
    y += 10;
    const y0 = y;
    for (const r of TRIAL) {
      const g = F.g(tg);
      const nm = F.text(g, T.x, y + 13, r.name, 'fk-gloss', { fill: F.INK.type });
      const bars = [[c1, r.any], [c2, r.severe]].map(([bx, v]) => {
        const w = (barMax * v) / 100;
        const bar = F.el('rect', { x: bx, y: y + 1, width: w, height: 16 }, g);
        const val = F.text(g, bx + w + 6, y + 13.5, `${v}%`, 'ck-val', { fill: F.INK.type });
        return { bar, val };
      });
      E.trial[r.d] = { nm, bars };
      y += 26;
    }
    // each column's baseline (0%)
    for (const cx of [c1, c2]) F.el('line', { x1: cx - 0.5, x2: cx - 0.5, y1: y0 - 3, y2: y - 5, stroke: F.INK.lead, 'stroke-width': 1 }, tg);
    const bottomA = y;
    // deaths
    const bx = T.two ? T.x + wA + between : T.x, bw = T.two ? T.w - wA - between : T.w;
    let yb = T.two ? T.y : y + 22;
    F.caps(tg, bx, yb, 'Deaths from side effects');
    textBlock(tg, { x: bx, y: yb + 18, w: bw, text: ['Pooled across trials ', cite(32)], className: 'fk-gloss', fill: F.INK.type2, lh: 16 });
    // (side by side, the two tables' rows stand on the same lines)
    yb = T.two ? y0 + 13 : yb + 44;
    const pitch = T.two ? 26 : 21;
    for (const r of DEATHS) {
      const nm = F.text(tg, bx, yb, r.name, 'fk-gloss', { fill: F.INK.type });
      const val = F.text(tg, bx + bw, yb, r.value, 'ck-val', { anchor: 'end', fill: F.INK.type });
      E.deaths[r.d] = { nm, val };
      yb += pitch;
    }
    return Math.max(bottomA, yb - pitch + 4);
  }

  // ---------------------------------------------------------------- the details
  function drawPanel(id) {
    const pg = E.panel;
    pg.replaceChildren();
    if (!id) return;
    const o = OB[id];
    const d = DI[drug];
    const { x, w } = G.panel;
    let y = E.panelY;
    F.caps(pg, x, y, `${DRUGS[d].short}: ${BAND[o.bands[d]].tag}`, { fill: C.s1 });
    y += 26;
    F.text(pg, x, y, o.name, 'fk-head', { fill: F.INK.type });
    y += 14;
    DRUGS.forEach((dd, i) => {
      const on = i === d;
      if (on) F.el('rect', { x: x - 6, y: y + 3, width: w + 22, height: 22, 'data-fk-ground': '', style: `fill:${C.band}` }, pg);
      F.text(pg, x, y + 18, dd.short, 'fk-gloss', { fill: on ? F.INK.type : F.INK.type2 });
      const mt = meter(pg, x + 146, y + 9, G.meter, BAND[o.bands[i]]);
      F.text(pg, x + 146 + mt.w + 7, y + 18, BAND[o.bands[i]].tag, on ? 'ck-val is-strong' : 'ck-val', { fill: on ? F.INK.type : F.INK.type2 });
      y += 22;
    });
    y += 30;
    if (o.gland) {
      pill(pg, x + 6, y - 4.5);
      F.text(pg, x + 20, y, 'Often permanent', 'fk-name', { fill: F.INK.type });
      y += 26;
    }
    // the source numbers stay with their words here (plain text); the source line under the map links them
    textBlock(pg, { x, y, w, text: o.card, className: 'fk-gloss', fill: F.INK.type, lh: 17 });
  }
  function organBody(o) {
    const rowsHTML = DRUGS.map((dd, i) => `<li class="${dd.value === drug ? 'is-on' : ''}"><span>${dd.label}</span><b>${BAND[o.bands[i]].tag}</b></li>`).join('');
    const perm = o.gland ? `<p class="se-perm-note">${pillSVG}<span>Often permanent</span></p>` : '';
    return `<ul class="se-cmp" aria-label="How often, by drug">${rowsHTML}</ul>${perm}<p>${citeHTML(o.card)}</p>`;
  }

  // ---------------------------------------------------------------- painting
  function paintBands(instant = false) {
    if (!E) return;
    const d = DI[drug];
    for (const o of ORGANS) {
      const b = BAND[o.bands[d]];
      const it = E.items[o.id];
      if (instant || ctx.reducedMotion || !ctx.visible) { gsap.killTweensOf(it.tints.map(([t]) => t)); setTints(it.tints, b); } else {
        for (const [t, attr, f] of it.tints) gsap.to(t, { attr: { [attr]: f(b.p) }, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' });
      }
      const h = E.hots[o.id];
      setWord(h.word, b.tag);
      h.meter?.set(b);
      h.g.setAttribute('aria-label', `${o.name}: ${b.tag} with ${DRUGS[d].with}${o.gland ? '. Hormone damage often permanent' : ''}. Show details.`);
      const r = E.rows[o.id];
      r.word.textContent = b.tag;
      r.meter?.set(b);
      r.g.setAttribute('aria-label', h.g.getAttribute('aria-label'));
    }
    fitBands();
    for (const r of TRIAL) {
      const on = r.d === drug, t = E.trial[r.d];
      t.nm.style.fill = on ? F.INK.type : F.INK.type2;
      t.nm.style.fontWeight = on ? '600' : '';
      for (const b of t.bars) {
        b.bar.setAttribute('style', `fill:${on ? C.s1 : C.context}`);
        b.val.setAttribute('class', on ? 'ck-val is-strong' : 'ck-val');
        b.val.style.fill = on ? F.INK.type : F.INK.type2;
      }
    }
    for (const r of DEATHS) {
      const on = r.d === drug, t = E.deaths[r.d];
      t.nm.style.fill = on ? F.INK.type : F.INK.type2;
      t.nm.style.fontWeight = on ? '600' : '';
      t.val.setAttribute('class', on ? 'ck-val is-strong' : 'ck-val');
      t.val.style.fill = on ? F.INK.type : F.INK.type2;
    }
    E.head.set(FINDINGS[drug]);
  }

  const shownId = () => preview || pinned || (G.panel ? DEFAULT[drug] : null);
  function paint() {
    if (!E) return;
    const id = shownId();
    for (const o of ORGANS) {
      const on = o.id === id;
      const h = E.hots[o.id], r = E.rows[o.id];
      h.g.classList.toggle('is-active', on);
      h.back.classList.toggle('is-active', on);
      r.g.classList.toggle('is-active', on);
      h.g.setAttribute('aria-pressed', String(o.id === pinned));
      r.g.setAttribute('aria-pressed', String(o.id === pinned));
      E.items[o.id].choose(on);
      h.lead.path.style.stroke = on ? F.INK.type : '';
      if (h.lead.dot) h.lead.dot.style.fill = on ? F.INK.type : '';
      if (h.pin) F.setAlpha(h.lead.dot, on ? 0 : 1);      // (within the ring of so small an organ the dot would make an eye)
    }
    roving();
    if (G.panel) { drawPanel(id); return; }
    const cid = preview || pinned;
    const key = cid ? `${cid}:${drug}` : null;
    if (key === cardFor) return;
    cardFor = key;
    if (!cid) { card.hide(); return; }
    const o = OB[cid], d = DI[drug];
    card.show({ kicker: `${DRUGS[d].short}: ${BAND[o.bands[d]].tag}`, title: o.name, body: organBody(o), scroll: scrollNext });
    scrollNext = false;
  }
  let scrollNext = false;

  // ---------------------------------------------------------------- input: pointer, touch and keys
  let focusId = 'eye';
  function roving() {
    for (const o of ORGANS) {
      E.hots[o.id].g.setAttribute('tabindex', !listView && o.id === focusId ? 0 : -1);
      E.rows[o.id].g.setAttribute('tabindex', listView && o.id === focusId ? 0 : -1);
    }
  }
  function bind(el, id) {
    ctx.on(el, 'pointerenter', (e) => { if (e.pointerType === 'mouse' && G.panel && preview !== id) { preview = id; paint(); } });
    ctx.on(el, 'pointerleave', (e) => { if (e.pointerType === 'mouse' && preview === id && document.activeElement !== el) { preview = null; paint(); } });
    ctx.on(el, 'click', (e) => pick(id, e.pointerType === 'touch' || !G.panel));
    ctx.on(el, 'focus', () => { focusId = id; preview = id; paint(); });
    ctx.on(el, 'blur', () => { if (preview === id) { preview = null; paint(); } });
    ctx.on(el, 'keydown', (e) => keys(e, id));
  }
  function pick(id, scroll = false) {
    pinned = id;
    focusId = id;
    scrollNext = scroll && !G.panel;
    paint();
    const o = OB[id], b = BAND[o.bands[DI[drug]]];
    if (G.panel) ctx.announce(`${o.name}: ${b.tag} with ${DRUGS[DI[drug]].with}.`);
  }
  function keys(e, id) {
    const i = ORGANS.findIndex((o) => o.id === id);
    let j = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = Math.min(ORGANS.length - 1, i + 1);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = Math.max(0, i - 1);
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = ORGANS.length - 1;
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id); return; }
    else if (e.key === 'Escape') { if (pinned || preview) { e.preventDefault(); pinned = null; preview = null; paint(); } return; }
    if (j == null) return;
    e.preventDefault();
    focusId = ORGANS[j].id;
    roving();
    (listView ? E.rows : E.hots)[focusId].g.focus();
  }

  // ---------------------------------------------------------------- controls
  function setDrug(v) {
    drug = v;
    if (!E) return;
    paintBands();
    cardFor = null;
    paint();
    ctx.announce(`${DRUGS[DI[v]].label}. ${FINDINGS[v]}.`);
  }
  function setWhy(on) {
    why = on;
    whyCap.hidden = !on;
    if (!E) return;
    fadeTo([E.whyG, E.whyKey], on ? 1 : 0);
    if (!listView) return;
    fadeTo(E.whyKey, whyKeyOn());
  }
  // the brake's key shows with the chips: on the map only (on the phone it stands outside the map group)
  const whyKeyOn = () => (why && !listView ? 1 : 0);
  function fadeTo(els, v) {
    if (ctx.reducedMotion || !ctx.visible) F.setAlpha(els, v);
    else gsap.to(els, { autoAlpha: v, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' });
  }
  function setList(on) {
    listView = on;
    if (!E) return;
    fadeTo(E.map, on ? 0 : 1);
    fadeTo(E.list, on ? 1 : 0);
    if (!G.labelMeter) fadeTo(E.whyKey, whyKeyOn());
    else { fadeTo(E.keyTint, on ? 0 : 1); fadeTo(E.keyMeter, on ? 1 : 0); }
    roving();
  }

  // ---------------------------------------------------------------- lifecycle
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    draw,
    svg: { interactive: true, label: 'Body map of the organs that checkpoint inhibitors can inflame, with how often each is inflamed for the chosen drug. Tab to the organs and use the arrow keys to move between them.' },
  });
  lock(false);

  return { destroy() { card.hide(); } };
}
