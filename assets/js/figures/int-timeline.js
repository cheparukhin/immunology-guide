// int-timeline — "Milestones in cancer immunotherapy, 1891–2026" (Interlude, Figure 1)
//
// A chart of real dates (FIGURE-AUDIT §4, Charts; docs/shared/chart.md §0a). Time is drawn to scale and
// never compressed: each of five lanes is a string that begins at its first milestone, each milestone is
// a mark on it shaped by its type (ring: finding, result or prize; diamond: US approval; slashed ring:
// setback), and each era carries its count over its true width (3, 11, 14). One lane is the subject, in the first series ink: a chosen lane, else the open card's lane, else
// Checkpoint inhibitors. The others are context, told apart by position and name: lanes take no series
// inks, because shape already carries the milestone's type (rule 20's exception, recorded in the
// figure's direction).
//
// Each lane is headed by a drawing of what it works with: a killer T cell on a cancer cell (the idea that immunity
// recognizes cancer), bacteria, an antibody, a T cell with a drug on its brake, a CAR T cell. In the lists it stands,
// small, beside the lane's name in each of its rows: on the tablet before it, on the row's second line; on the phone,
// where a milestone takes one line, after it at the row's right end.
//
// Desktop: the time line. A chosen lane opens and repeats its marks in an evenly spaced row, each joined
// to its date by a hairline; "1975–2026" spreads the dense years and names all 25 marks since 1975, the
// three earlier ones folded behind an axis break. A mark's card takes the head of the plate,
// the place of the finding and the eras, so opening it never moves the page.
// Tablet and phone: one brick per milestone, stacked by decade on a time line to scale, then every
// milestone as a row; a row's card opens under the row.
// Hover, focus or a tap names a mark (namer); a click, a tap, Enter or Space opens its card; the arrow
// keys move between marks and an open card follows; Esc closes it. The draft's block has no captions.
import * as F from '../focus/index.js';
import { C, MARK, markerPath, chartRoot, headline, textBlock, sourceLine, axisBreak } from './shared/chart.js';
import { STATUS } from './shared/cycle-data.js';

const ID = 'int-timeline';

// ------------------------------------------------------------------ data (verbatim from the draft's `data`)
const DATA = {
  "lanes": [
    {"id": "ideas",      "label": "Ideas & recognition",            "glyph": "book",      "description": "Theories, lab discoveries and prizes that changed what people thought was possible."},
    {"id": "microbes",   "label": "Microbes, cytokines & vaccines", "glyph": "bacterium", "description": "Stimulating immunity with microbes, cytokines or vaccines (Chapter 11; cytokines return in Chapter 12)."},
    {"id": "antibodies", "label": "Antibody drugs",                 "glyph": "y",         "description": "Lab-made antibodies that mark or block cancer cells, carry drugs into them, or link T cells to them (Chapter 9)."},
    {"id": "checkpoints", "label": "Checkpoint inhibitors",          "glyph": "brake",     "description": "Antibodies that release the brakes on T cells (Chapter 8)."},
    {"id": "cells",      "label": "Cell therapies",                 "glyph": "cell",      "description": "T cells removed, multiplied or engineered, then returned to the patient (Chapter 10)."}
  ],
  "types": ["finding", "approval", "setback"],
  "sources_note": "Numbers refer to this chapter's Sources list. US approval dates come from FDA announcements and records [8].",
  "milestones": [
    {"id": "coley-1891", "date": "1891", "lane": "microbes", "type": "finding", "tag": "Clinical experiment",
     "title": "Coley's toxins", "short": "Coley's toxins",
     "what": "New York surgeon William Coley injects streptococcal bacteria into a patient's tumor and sees it shrink. He soon switches to heat-killed bacteria, 'Coley's toxins', and treats close to a thousand patients.",
     "why": "The first sustained, systematic attempt to fight cancer by provoking an infection-like reaction (German doctors had tried it before him). Dramatic in some patients, it was inconsistent, never properly tested and eclipsed by radiation.",
     "chapter": "11-vaccines", "sources": [1, 2]},
    {"id": "surveillance-1957", "date": "1957", "lane": "ideas", "type": "finding", "tag": "Idea",
     "title": "Immunosurveillance", "short": "Immunosurveillance",
     "what": "Building on a 1909 guess by Paul Ehrlich, Macfarlane Burnet (1957) and Lewis Thomas (1959) propose that lymphocytes patrol the body and destroy newly transformed cells before they become tumors.",
     "why": "It gave tumor immunology a guiding theory, and gave skeptics a clear target.",
     "chapter": "07-escape", "sources": [2, 3]},
    {"id": "nude-1974", "date": "1974-02", "lane": "ideas", "type": "setback", "tag": "Setback",
     "title": "The nude-mouse 'disproof'", "short": "Nude mice",
     "what": "Osias Stutman finds that nude mice, which lack most T cells, develop no more chemically induced tumors than normal mice.",
     "why": "Widely read as disproving immunosurveillance, it pushed the idea out of fashion for about 25 years. Chapter 7 explains why the experiment misled.",
     "chapter": "07-escape", "sources": [3, 21]},
    {"id": "hybridoma-1975", "date": "1975-08", "lane": "antibodies", "type": "finding", "tag": "Lab finding",
     "title": "Monoclonal antibodies", "short": "Monoclonal antibodies",
     "what": "Georges Köhler and César Milstein in Cambridge fuse antibody-secreting B cells with immortal myeloma (cancer) cells. The resulting 'hybridomas' secrete unlimited amounts of one chosen antibody. They shared the 1984 Nobel Prize with Niels Jerne.",
     "why": "Antibodies became precision tools, then drugs (the first in 1986) and, from 1997, cancer drugs. Every checkpoint inhibitor approved so far is an antibody.",
     "chapter": "09-antibodies", "sources": [4, 2]},
    {"id": "bcg-1976", "date": "1976-08", "lane": "microbes", "type": "finding", "tag": "Clinical study",
     "title": "BCG for bladder cancer", "short": "BCG",
     "what": "Alvaro Morales and colleagues wash the bladders of patients with recurring superficial bladder tumors with BCG, a tuberculosis vaccine, and recurrences fall in their first 9 patients. US approval for bladder cancer follows in 1990.",
     "why": "Coley's idea, done locally and reproducibly. BCG is still a mainstay of early bladder-cancer treatment.",
     "chapter": "11-vaccines", "sources": [5, 8]},
    {"id": "il2-1984", "date": "1984-11", "lane": "microbes", "type": "finding", "tag": "Clinical trial",
     "title": "First IL-2 responder", "short": "IL-2 works",
     "what": "At the US National Cancer Institute, a 33-year-old woman with widespread melanoma responds to very high doses of interleukin-2, a cytokine that makes T cells multiply, given with her own lab-stimulated lymphocytes. Her tumors disappear within months, and nearly 30 years later she was still disease-free.",
     "why": "An immune-only treatment could erase large tumors, at the cost of severe toxicity. IL-2 was approved for kidney cancer (1992) and melanoma (1998); roughly 5–10% of patients respond completely.",
     "chapter": "12-frontier", "sources": [6, 25]},
    {"id": "ctla4-1987", "date": "1987", "lane": "checkpoints", "type": "finding", "tag": "Lab finding",
     "title": "CTLA-4 found", "short": "CTLA-4 found",
     "what": "Pierre Golstein's lab in Marseille finds CTLA-4, a T-cell molecule of unknown function. In 1994–95 two groups show that it is an inhibitory receptor, a brake on T-cell activation.",
     "why": "The first of the brakes that checkpoint drugs would later release.",
     "chapter": "05-t-cells", "sources": [2]},
    {"id": "til-1988", "date": "1988-12", "lane": "cells", "type": "finding", "tag": "Clinical trial",
     "title": "TIL therapy", "short": "First TIL",
     "what": "Steven Rosenberg's team grows T cells out of patients' melanomas, expands them with IL-2 and infuses them back. Tumors shrink in about half of the first 20 patients.",
     "why": "It showed that a patient's own T cells, expanded outside the body, can attack cancer. This is the root of later cell therapies.",
     "chapter": "10-cell-therapy", "sources": [6]},
    {"id": "car-1989", "date": "1989-12", "lane": "cells", "type": "finding", "tag": "Lab finding",
     "title": "Antibody-guided T cells", "short": "Early CAR",
     "what": "Zelig Eshhar's group at the Weizmann Institute gives T cells receptors built partly from antibodies, among the first chimeric antigen receptors (CARs). A Japanese team had reported a similar design in 1987, and Eshhar's 1993 single-chain version became the template for today's CARs.",
     "why": "The blueprint for CAR-T cells, though two more decades of redesign were needed before they worked in patients.",
     "chapter": "10-cell-therapy", "sources": [12, 13]},
    {"id": "pd1-1992", "date": "1992-11", "lane": "checkpoints", "type": "finding", "tag": "Lab finding",
     "title": "PD-1 found", "short": "PD-1 found",
     "what": "Tasuku Honjo's lab in Kyoto, studying genes expressed during apoptosis (programmed cell death), finds PD-1 ('programmed death-1'). Mice lacking it later reveal it as a second brake on T cells.",
     "why": "PD-1 and its ligand PD-L1 are the targets of most of today's checkpoint inhibitors.",
     "chapter": "05-t-cells", "sources": [2]},
    {"id": "ctla4block-1996", "date": "1996-03", "lane": "checkpoints", "type": "finding", "tag": "Lab finding",
     "title": "Releasing the brake", "short": "Releasing the brake",
     "what": "Dana Leach, Matthew Krummel and James Allison show that an antibody blocking CTLA-4 makes mice reject established tumors and stay immune to them afterward.",
     "why": "A new strategy: remove the immune system's brake instead of stimulating it, without needing to know what the T cells recognize.",
     "chapter": "08-checkpoints", "sources": [9, 2]},
    {"id": "rituximab-1997", "date": "1997-11-26", "lane": "antibodies", "type": "approval", "tag": "Approval",
     "title": "Rituximab", "short": "Rituximab",
     "what": "Rituximab (Rituxan), which marks lymphoma cells carrying the CD20 molecule for destruction, becomes the first monoclonal antibody approved in the US to treat cancer. Trastuzumab (Herceptin), for HER2-positive breast cancer, follows in 1998.",
     "why": "Köhler and Milstein's lab tool becomes a mainstream cancer drug.",
     "chapter": "09-antibodies", "sources": [8]},
    {"id": "hpv-2006", "date": "2006-06-08", "lane": "microbes", "type": "approval", "tag": "Approval",
     "title": "HPV vaccine", "short": "HPV vaccine",
     "what": "The first vaccine against human papillomavirus, the virus behind most cervical cancers, is approved in the US.",
     "why": "Blocking the virus prevents the cancer. Preventive vaccines remain the biggest success among cancer vaccines.",
     "chapter": "11-vaccines", "sources": [8]},
    {"id": "treme-2008", "date": "2008-04", "lane": "checkpoints", "type": "setback", "tag": "Setback",
     "title": "A sister drug fails", "short": "Trial stopped",
     "what": "A 655-patient trial of tremelimumab, another antibody that blocks CTLA-4, is stopped after it fails to beat chemotherapy in melanoma. Tumors shrank in no more patients than with chemotherapy, but those responses lasted much longer.",
     "why": "It deepened the skepticism just before the breakthrough. Tremelimumab itself was approved in 2022, in combination, for liver cancer.",
     "chapter": "08-checkpoints", "sources": [10, 8]},
    {"id": "ipilimumab-2011", "date": "2011-03-25", "lane": "checkpoints", "type": "approval", "tag": "Approval",
     "title": "Ipilimumab", "short": "Ipilimumab",
     "what": "In a phase 3 trial in previously treated melanoma, median survival was 10 months with ipilimumab (Yervoy), versus 6.4 months with a comparison vaccine alone. The FDA approves it in March 2011.",
     "why": "The first therapy approved by the FDA shown to help people with metastatic melanoma live longer, and the first approved checkpoint inhibitor.",
     "chapter": "08-checkpoints", "sources": [11, 8]},
    {"id": "emily-2012", "date": "2012-04", "lane": "cells", "type": "finding", "tag": "Clinical trial",
     "title": "Emily Whitehead", "short": "CAR-T for a child",
     "what": "Six-year-old Emily Whitehead, whose leukemia had relapsed twice, becomes the first child to receive the Philadelphia team's CD19-targeted CAR-T cells. Ten years later she was still cancer-free.",
     "why": "CAR-T cells could clear aggressive, treatment-resistant leukemia in a child. Chapter 10 describes her case, including how her doctors saved her from the treatment's side effects.",
     "chapter": "10-cell-therapy", "sources": [14, 15]},
    {"id": "pembro-2014", "date": "2014-09-04", "lane": "checkpoints", "type": "approval", "tag": "Approval",
     "title": "PD-1 blockers", "short": "PD-1 blockers",
     "what": "After a 2012 trial of nivolumab shrank tumors in about one in five to over one in four patients with melanoma, lung or kidney cancer, most of them lastingly, pembrolizumab (Keytruda) becomes the first PD-1 blocker approved in the US. Nivolumab (Opdivo) follows in December.",
     "why": "PD-1 blockers went on to be approved for many types of cancer.",
     "chapter": "08-checkpoints", "sources": [22, 2, 8]},
    {"id": "blinatumomab-2014", "date": "2014-12-03", "lane": "antibodies", "type": "approval", "tag": "Approval",
     "title": "A T-cell engager", "short": "T-cell engager",
     "what": "Blinatumomab (Blincyto), an antibody with two different arms that physically links T cells to leukemia cells, is approved for a form of acute lymphoblastic leukemia.",
     "why": "The first bispecific T-cell engager approved in the US. Others followed, at first mostly for blood cancers.",
     "chapter": "09-antibodies", "sources": [8]},
    {"id": "tvec-2015", "date": "2015-10-27", "lane": "microbes", "type": "approval", "tag": "Approval",
     "title": "A cancer-killing virus", "short": "Cancer-killing virus",
     "what": "Talimogene laherparepvec (T-VEC, Imlygic) is approved for melanoma and is injected directly into tumors. It is a herpes virus engineered to infect and lyse (burst) cancer cells and to make them secrete an immune-attracting cytokine.",
     "why": "The first oncolytic virus approved in the US. The aim is to turn the injected tumor into its own vaccine, but the effect is mostly local: 16% of patients had a lasting response, and it has not been shown to lengthen life.",
     "chapter": "11-vaccines", "sources": [8]},
    {"id": "msi-2017", "date": "2017-05-23", "lane": "checkpoints", "type": "approval", "tag": "Approval",
     "title": "One drug, any organ", "short": "Tissue-agnostic",
     "what": "Pembrolizumab is approved for advanced solid tumors that are mismatch-repair deficient (MSI-high) and have progressed after earlier treatment, wherever in the body they started. About 40% of patients in the supporting trials responded.",
     "why": "The FDA's first cancer approval based on a molecular feature of the tumor rather than the organ it came from.",
     "chapter": "08-checkpoints", "sources": [8]},
    {"id": "kymriah-2017", "date": "2017-08-30", "lane": "cells", "type": "approval", "tag": "Approval",
     "title": "CAR-T approved", "short": "First CAR-T approval",
     "what": "Tisagenlecleucel (Kymriah) is approved for children and young adults whose B-cell leukemia had returned or resisted other treatment. In the pivotal trial, 83% were in remission within three months.",
     "why": "The first CAR-T therapy approved in the US, which the FDA described as the first gene therapy available in the country.",
     "chapter": "10-cell-therapy", "sources": [8, 13]},
    {"id": "nobel-2018", "date": "2018-10-01", "lane": "ideas", "type": "finding", "tag": "Recognition",
     "title": "Nobel Prize to Allison and Honjo", "short": "Nobel Prize",
     "what": "James Allison and Tasuku Honjo share the Nobel Prize in Physiology or Medicine for discovering cancer therapy by inhibiting negative immune regulation.",
     "why": "It recognized the brakes, and the idea of releasing them, as a new pillar of cancer treatment.",
     "chapter": "08-checkpoints", "sources": [2]},
    {"id": "tdxd-2019", "date": "2019-12-20", "lane": "antibodies", "type": "approval", "tag": "Approval",
     "title": "Trastuzumab deruxtecan, an antibody–drug conjugate", "short": "Trastuzumab deruxtecan",
     "what": "Trastuzumab deruxtecan (Enhertu), an antibody that carries a potent cytotoxic drug into cancer cells bearing HER2, is approved for HER2-positive breast cancer. In 2022 it becomes the first drug approved in the US specifically for 'HER2-low' breast cancer.",
     "why": "Not the first antibody–drug conjugate (that was gemtuzumab ozogamicin, in 2000), but its 2022 approval showed that a well-designed one can work even when tumors carry only modest amounts of the target.",
     "chapter": "09-antibodies", "sources": [8]},
    {"id": "lifileucel-2024", "date": "2024-02-16", "lane": "cells", "type": "approval", "tag": "Approval",
     "title": "TIL therapy approved", "short": "First TIL approval",
     "what": "Lifileucel (Amtagvi) is approved for advanced melanoma that had already progressed on PD-1 treatment. About 31% of patients in the supporting trial responded.",
     "why": "The first T-cell therapy approved in the US for a solid tumor, more than 35 years after the first TIL report.",
     "chapter": "10-cell-therapy", "sources": [8, 6]},
    {"id": "tarlatamab-2024", "date": "2024-05-16", "lane": "antibodies", "type": "approval", "tag": "Approval",
     "title": "A T-cell engager for lung cancer", "short": "Engager for lung cancer",
     "what": "Tarlatamab (Imdelltra), a bispecific antibody that links T cells to small-cell lung cancer cells, is approved for patients whose disease progressed after chemotherapy; 40% responded.",
     "why": "Tebentafusp (2022) had shown that T-cell engagers could work in a rare solid tumor. Tarlatamab brought them to a common, aggressive one.",
     "chapter": "09-antibodies", "sources": [8]},
    {"id": "nadina-2024", "date": "2024-06", "lane": "checkpoints", "type": "finding", "tag": "Clinical trial",
     "title": "Treat before surgery", "short": "Before surgery",
     "what": "In a 423-patient trial in stage III melanoma, giving ipilimumab plus nivolumab before surgery left 84% of patients free of progression, recurrence or death at one year, versus 57% with surgery first and nivolumab afterward. Whether they live longer is not yet known.",
     "why": "Strong evidence that timing matters: immunotherapy may work best while the tumor is still in place. Chapter 12 has the details.",
     "chapter": "12-frontier", "sources": [17]},
    {"id": "afamicel-2024", "date": "2024-08-02", "lane": "cells", "type": "approval", "tag": "Approval",
     "title": "Engineered T-cell receptors", "short": "First TCR-T",
     "what": "Afamitresgene autoleucel (Tecelra) is approved for synovial sarcoma, a soft-tissue cancer, in patients with a matching tissue type; 43% responded. It consists of T cells engineered with a receptor that recognizes a peptide from the MAGE-A4 protein.",
     "why": "The first therapy approved in the US that is made of T cells engineered with a new T-cell receptor. Unlike a CAR, it can target proteins made inside the cell.",
     "chapter": "10-cell-therapy", "sources": [8]},
    {"id": "interpath-2026", "date": "2026-08-19", "lane": "microbes", "type": "finding", "tag": "Clinical trial, not yet approved",
     "title": "Personalized mRNA vaccine, phase 3", "short": "mRNA vaccine trial",
     "what": "A personalized mRNA vaccine added to pembrolizumab after surgery reduced recurrences in a phase 3 melanoma trial (2026): at two years 82% of patients were alive without a recurrence, versus 70% on pembrolizumab alone; not yet approved.",
     "why": "After decades of disappointing cancer vaccines, its makers announced in August 2026 what they called the first positive phase 3 result for a vaccine built from each patient's own tumor mutations. The figures followed in October.",
     "chapter": "11-vaccines", "sources": [18, 19]}
  ]
};

// ------------------------------------------------------------------ derived data
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  const frac = m ? (m - 1 + (d ? (d - 0.5) / 31 : 0.5)) / 12 : 0.5;
  const label = d ? `${d} ${MONTHS[m - 1]} ${y}` : m ? `${MONTHS[m - 1]} ${y}` : String(y);
  return { y, t: y + frac, label };
}
// typographic quotes for display (the data keeps the draft's ASCII quotes)
const smart = (s) => String(s)
  .replace(/(^|[\s([{—–-])'/g, '$1‘').replace(/'/g, '’')
  .replace(/(^|[\s([{—–-])"/g, '$1“').replace(/"/g, '”')
  .replace(/\bphase (\d)/g, 'phase\u00a0$1');   // (a phase keeps its number)

const LANES = DATA.lanes.map((l, i) => ({ ...l, index: i }));
const LANE = Object.fromEntries(LANES.map((l) => [l.id, l]));
const MS = DATA.milestones.map((m) => ({ ...m, ...parseDate(m.date) })).sort((a, b) => a.t - b.t);
const BY = Object.fromEntries(MS.map((m) => [m.id, m]));

// The personalized-vaccine card takes the one shared status string (FIGURE-AUDIT §7.2). Its mark is a
// finding's ring, never the approval's diamond.
function statusFor(m) {
  if (m.id !== 'interpath-2026') return null;
  const st = STATUS['mrna-vaccine'];
  return st ? { tag: st.tag, what: st.card ?? `${st.text}.` } : null;
}
const tagOf = (m) => statusFor(m)?.tag ?? m.tag;
const whatOf = (m) => statusFor(m)?.what ?? m.what;
const TYPE_WORD = { finding: 'finding', approval: 'approval', setback: 'setback' };
const ariaOf = (m) => `${m.label}, ${LANE[m.lane].label}, ${TYPE_WORD[m.type]}: ${smart(m.title)}`;
const nameOf = (m) => `${m.label} · ${smart(m.short)}`;

// Eras, as the chapter tells them. `start` is where each era's count is measured from and where its head
// stands: the spans the early accuracy read checked are 1891–1974 (84 years), 1975–2009 (35) and
// 2011–2026 (16); the 2010s band starts at 2010.
const ERAS = [
  { id: 'hunches', label: 'Hunches', from: 1885, to: 1975, start: 1891, years: 84 },
  { id: 'tools', label: 'Tools and doubt', from: 1975, to: 2010, start: 1975, years: 35 },
  { id: 'burst', label: 'Breakthrough and branching out', from: 2010, to: 2027, start: 2010, years: 16 },
];
for (const e of ERAS) e.n = MS.filter((m) => m.t >= e.from && m.t < e.to).length;   // 3, 11, 14
const SPAN = [1885, 2027];
const ZOOM_FROM = 1975;
const ZSPAN = [1975, 2027];

// ------------------------------------------------------------------ words on the stage
const FINDING = {
  overview: `Three milestones in ${ERAS[0].years} years, then fourteen in sixteen`,
  zoom: 'Of the twelve approvals marked, ten came from 2011 on, in four of the five lanes',
};
// a chosen lane's finding: what its own marks show (the unit line under it names the lane)
const LANE_FINDING = {
  ideas: 'A theory in 1957, a setback in 1974, a Nobel Prize in 2018',
  microbes: 'The oldest lane, from 1891 to a positive phase 3 vaccine trial in 2026',
  antibodies: 'A lab method in 1975, the first US approval for cancer in 1997',
  checkpoints: 'Two molecules found by 1992, later shown to be brakes; one failed trial; approvals from 2011',
  cells: 'From the first TIL trial in 1988 to the first TIL approval, more than 35 years later, in 2024',
};
const UNIT = {
  overview: '28 milestones on a time line drawn to scale: four kinds of treatment and one of ideas, one lane each',
  zoom: 'The 25 milestones since 1975, each named; the three before are folded at the left, 1891–1974',
  strip: 'One brick per milestone, by decade, to scale',
};
// copied unchanged from ch08-tail.js (kit request: a shared source-number link for charts)
const cite = (n) => ({ text: `[${n}]`, href: `#src-${n}`, label: `Source ${n}` });
const sourcesOf = (m) => [m.sources.length > 1 ? 'Sources ' : 'Source ', ...m.sources.map(cite)];
const SOURCE = ['Dates: FDA approval records and published papers; see ', { text: 'Sources', href: '#sources', label: 'Sources' }, ' below.'];
const KEY = [['finding', 'finding, result or prize'], ['approval', 'US approval'], ['setback', 'setback']];
// the overview's names: where each stands (R right, L left, A above), and whether it carries its year
const OVERVIEW_NAMES = [
  ['coley-1891', 'R', true], ['surveillance-1957', 'L', true], ['nude-1974', 'R', true], ['hybridoma-1975', 'L'],
  ['bcg-1976', 'L'], ['il2-1984', 'R'], ['ctla4-1987', 'L'], ['til-1988', 'L'], ['car-1989', 'R'],
  ['rituximab-1997', 'R'], ['nobel-2018', 'L'],
];
// the zoomed view's names that stand under their marks: over them, each would read on into the name beside it
const ZOOM_UNDER = ['treme-2008', 'pembro-2014', 'kymriah-2017'];
const HINT_ID = 'ipilimumab-2011';
// the label of the dashed link from the 1975 method to ipilimumab (small-molecule PD-L1 blockers are in trials)
const LINK = ['Monoclonal antibodies, 1975', ': every approved checkpoint drug is one'];
// the nude-mouse setback put immunosurveillance out of fashion for about 25 years (its card)
const SPAN_1974 = { id: 'nude-1974', years: 25, text: ['immunosurveillance out of fashion,', 'about 25 years'] };

// ------------------------------------------------------------------ layouts
// The list layouts' plates grow by an open card, under its row (BASE_H keeps the literal heights).
const LAYOUTS = {
  desktop: { w: 1152, h: 662 },
  tablet: { w: 600, h: 848 },
  compact: { w: 328, h: 1301 },
};
const BASE_H = Object.fromEntries(Object.entries(LAYOUTS).map(([k, v]) => [k, v.h]));
const GEO = {
  // rowH: a list's rows, one under another with no gap between them to miss; icon: the size of the lane's drawing in a row (1: 20 px tall);
  // tagRight: a row is one line, the lane's name at its right end (in two short lines where one would run into the milestone's name)
  // x0–x1 the plot; nameX where the lanes' names start, past their drawings (centred on iconX); zx0 where the zoomed scale starts, past the folded marks, which begin where the names do; lanes of laneH from lanesTop (a chosen lane opens
  // to `open`, the others close to `shut`); an open card takes the head of the plate, its first line at cardTop
  desktop: { x0: 36, x1: 1116, nameX: 104, iconX: 63, headY: 54, headW: 1000, eraY: 140, numY: 182, lanesTop: 214, laneH: 66, open: 186, shut: 36, cardTop: 36,
    zx0: 168, fold: { 'coley-1891': 110, 'surveillance-1957': 120, 'nude-1974': 137 }, breakX: 151 },
  tablet: { x0: 14, x1: 586, headY: 40, headW: 572, headLines: 2, stripBase: 214, brick: 10, gap: 2,
    listY: 242, rowH: 34, icon: 0.9, cols: 2, colGap: 22 },
  compact: { x0: 14, x1: 314, headY: 30, headW: 300, headLines: 3, stripBase: 218, brick: 8, gap: 2,
    listY: 244, rowH: 30, icon: 1, cols: 1, tagRight: true },
};

const CSS = `
[data-figure="${ID}"] svg .tl-m, [data-figure="${ID}"] svg .tl-btn, [data-figure="${ID}"] svg .tl-rep { cursor: pointer; outline: none; }
[data-figure="${ID}"] svg .tl-ghost, [data-figure="${ID}"] svg .tl-ghost * { pointer-events: none !important; }
[data-figure="${ID}"] svg .tl-row__band { fill: transparent; }
[data-figure="${ID}"] svg .tl-row:hover .tl-row__band { fill: var(--ck-hover); }
[data-figure="${ID}"] svg .tl-row.is-open .tl-row__band { fill: var(--ck-band); }
[data-figure="${ID}"] svg .tl-row:focus-visible .tl-row__band, [data-figure="${ID}"] svg .tl-btn:focus-visible .tl-btn__hit { stroke: var(--stage-focus); stroke-width: 2; }
[data-figure="${ID}"] svg .tl-btn:hover .tl-btn__label { text-decoration: underline; }
[data-figure="${ID}"] svg .tl-body { font-size: 14px; }
[data-figure="${ID}"] svg a.ck-link:focus-visible { outline: 2px solid var(--stage-focus); outline-offset: 2px; }
[data-figure="${ID}"] .tl-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 24px; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ------------------------------------------------------------------ the parts (kit requests: drawn here)
/** One milestone's mark, centred on (0, 0) of `p`: its shape is its type. */
function drawMark(p, kind, { r = MARK.point.subject, color = C.context, w = 2 } = {}) {
  if (kind === 'approval') {
    F.el('path', { d: markerPath('diamond', r), style: `fill:${color};stroke:${C.surface};stroke-width:1.6px;paint-order:stroke fill` }, p);
    return;
  }
  F.el('circle', { r, style: `fill:${C.surface};stroke:${color};stroke-width:${w}px` }, p);
  if (kind === 'setback') {
    const q = r * 0.72;
    F.el('path', { d: `M${F.fx(-q)},${F.fx(q)}L${F.fx(q)},${F.fx(-q)}`, style: `fill:none;stroke:${color};stroke-width:${w}px;stroke-linecap:round` }, p);
  }
}

/** drawLane's k for a drawing 20 px tall, small enough to stand between the years of two rows */
const ROW_K = { ideas: 0.45, microbes: 0.52, antibodies: 0.42, checkpoints: 0.4, cells: 0.46 };
/** What a lane works with, drawn about (x, y), 40 px tall at k = 1; v, a row's own number, gives each drawing its seeds and its lean. */
function drawLane(p, id, x, y, k, emph, v = 0) {
  const g = F.g(p, { class: 'tl-lane-icon', transform: `translate(${F.fx(x)} ${F.fx(y)})` });
  const lean = v ? [7, -6, 3, -9, 9, -3][v % 6] : 0;
  if (id === 'ideas') {
    const c = F.cancerCell(g, { x: 7 * k, y: 6 * k, r: 12.5 * k, seed: 5 + v, emph });
    const [tx, ty] = F.polar(7 * k, 6 * k, 22.3 * k, 222 + lean);
    F.killerT(g, { x: tx, y: ty, r: 9.5 * k, seed: 3 + v, on: c, gap: 1.6 * k, emph });
  } else if (id === 'microbes') {
    // (at a lane's head they keep to the left and high: this lane's first mark, 1891, stands just past them)
    const bx = (v ? 0 : -9) * k, by = (v ? 3.5 : 0) * k;
    F.bacterium(g, { x: bx, y: by - 11 * k, len: 29 * k, w: 11.5 * k, ang: -24 + lean, flagella: 0, seed: 2 + v, emph });
    F.bacterium(g, { x: bx, y: by + 4 * k, len: 24 * k, w: 11.5 * k, ang: 9 - lean, flagella: 0, seed: 5 + v, emph });
  } else if (id === 'antibodies') {
    F.yPin(g, { x: 0, y: -0.5 * k, ang: 90 + lean, size: 19.5 * k, variant: 'drug', lobed: true, emph });
  } else if (id === 'checkpoints') {
    // the drug, an upright Y as in the lane above, its stem away from the cell, holds the brake (PD-1) by one arm; small,
    // it is drawn a little larger beside its cell, so that its lobes can still be seen
    const m = k > 0.8 ? 1 : 1.1, at = -132.5 + lean / 2, t = F.killerT(g, { x: 7.6 * k, y: 9.4 * k, r: (k > 0.8 ? 11 : 10.4) * k, seed: 8 + v, emph }), back = F.g(null);
    g.insertBefore(back, g.firstChild);
    for (const deg of [at, 6 + lean, 98 - lean]) {
      const [px, py, ang] = t.edge(deg, -0.3), pin = F.pd1Pin(back, { x: px, y: py, ang: deg === at ? at : ang, len: 3.4 * k, r: 2.7 * k, emph });
      if (deg === at) F.yPin(back, { tip: pin.tip, ang: at, size: 10.6 * k * m, variant: 'drug', lobed: true, arm: 2, emph });
    }
  } else if (k > 0.6) F.carT(g, { x: 0, y: 0, r: 13.4 * k, seed: 4 + v, emph });
  else {
    // (in a row, five receptors for eight, and shorter: more of them would close round so small a cell)
    const t = F.killerT(g, { x: 0, y: 0, r: 13.4 * k, seed: 4 + v, emph }), back = F.g(null);
    g.insertBefore(back, g.firstChild);
    for (const deg of [-102, -28, 34, 100, 171]) { const [px, py, ang] = t.edge(deg + lean, -0.4); F.carPin(back, { x: px, y: py, ang, size: 9.6 * k, emph }); }
  }
  return g;
}

// ================================================================== mount
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;

  // ---------------------------------------------------------------- state
  let sel = new Set();          // chosen lanes (empty: all)
  let openId = null;            // the open card
  let zoom = false;             // 1975–2026
  let hint = true;              // the ring at ipilimumab, until the first interaction
  let hoverLane = null;         // a chip under the pointer or the focus: its lane's description
  let ready = false;
  let L = null;                 // the current layout
  let E = {};                   // what draw() made
  let st = null;
  let kbd = false;              // the last input was a key (focus follows a redraw only then)
  let pendingFocus = null;

  const laneOn = (id) => !sel.size || sel.has(id);
  const inView = (m) => !zoom || m.t >= ZOOM_FROM;
  const visible = () => MS.filter((m) => laneOn(m.lane) && inView(m));
  const subjects = () => new Set(sel.size ? sel : openId ? [BY[openId].lane] : ['checkpoints']);
  const emphOf = (lane) => (subjects().has(lane) ? 'subject' : sel.size ? 'faint' : 'context');
  const fanLane = () => (L?.name === 'desktop' && !zoom && sel.size === 1 ? [...sel][0] : null);
  const findingText = (short = false) => {
    if (sel.size === 1) { const id = [...sel][0]; return short ? LANE_FINDING[id] : `${LANE[id].label}: ${lcFirst(LANE_FINDING[id])}`; }
    return zoom ? FINDING.zoom : FINDING.overview;
  };
  const lcFirst = (s) => (/^[A-Z](?:[a-z]|\s)/.test(s) && !/^(TIL|CAR)/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const unitText = (strip = false) => {
    // a chosen lane's finding names it on the wide layouts; the phone's shorter finding leaves that to the unit
    if (!hoverLane && sel.size === 1 && L?.name !== 'compact') return LANE[[...sel][0]].description;
    const lane = hoverLane ? LANE[hoverLane] : sel.size === 1 ? LANE[[...sel][0]] : null;
    if (lane) return `${lane.label}: ${lane.description}`;
    if (sel.size > 1) return `Showing ${listOf(LANES.filter((l) => sel.has(l.id)).map((l) => l.label))}.`;
    return strip ? UNIT.strip : zoom ? UNIT.zoom : UNIT.overview;
  };
  const listOf = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

  // ---------------------------------------------------------------- controls (under the stage)
  const bar = ctx.h('div', { class: 'tl-controls' });
  ctx.controls.append(bar);
  const chips = ctx.ui.chips({
    label: 'Choose a lane to highlight it', multi: true, parent: bar, value: ['all'],
    options: [{ value: 'all', label: 'All' }, ...LANES.map((l) => ({ value: l.id, label: l.label, title: l.description }))],
    onChange: (_v, { option }) => onChip(option?.value),
  });
  const span = ctx.ui.segmented({
    label: 'Years shown', hideLabel: true, parent: bar, value: 'all',
    options: [{ value: 'all', label: '1891–2026' }, { value: 'zoom', label: '1975–2026' }],
    onChange: (v) => setZoom(v === 'zoom'),
  });
  span.el.classList.add('tl-zoom');
  // stable ids (ctx.ui ids come from a page-wide counter that depends on load order)
  { const lab = span.el.querySelector('.segmented__label'); lab.id = `${ID}-span-label`; span.el.querySelector('[role="radiogroup"]').setAttribute('aria-labelledby', lab.id); }
  const ctlButtons = [...bar.querySelectorAll('button')];
  ctlButtons.forEach((b) => { b.disabled = true; });
  // a chip under the pointer or the focus shows its lane's description in the unit line
  for (const [v, b] of chips.buttons) {
    if (v === 'all') continue;
    const set = (on) => { hoverLane = on ? v : null; E.unit?.set(unitText(L?.name !== 'desktop')); };
    ctx.on(b, 'pointerenter', (e) => { if (e.pointerType === 'mouse') set(true); });
    ctx.on(b, 'pointerleave', () => set(false));
    ctx.on(b, 'focus', () => set(true));
    ctx.on(b, 'blur', () => set(false));
  }

  function onChip(v) {
    hint = false;
    if (!v || v === 'all') sel = new Set();
    else if (sel.has(v)) sel.delete(v);
    else sel.add(v);
    if (sel.size === LANES.length) sel = new Set();
    chips.set(sel.size ? [...sel] : ['all']);
    apply();
    ctx.announce(sel.size ? `Showing ${listOf(LANES.filter((l) => sel.has(l.id)).map((l) => l.label))}. ${sel.size === 1 ? findingText() : ''}` : 'Showing all five lanes.');
  }
  function setZoom(on) {
    if (on === zoom) return;
    zoom = on;
    hint = false;
    if (openId && !inView(BY[openId])) openId = null;   // a card outside the span closes
    span.set(on ? 'zoom' : 'all');
    apply();
    ctx.announce(on ? 'Showing 1975 to 2026, with every milestone since 1975 named; the 3 earlier ones are folded at the left.' : 'Showing the whole span, 1891 to 2026.');
  }

  // ---------------------------------------------------------------- chapters (for "Read more")
  let CHAPTERS = {};
  try {
    const res = await fetch(new URL('../../data/chapters.json', import.meta.url));
    if (res.ok) CHAPTERS = Object.fromEntries((await res.json()).pages.map((p) => [p.id, p]));
  } catch { /* the link falls back to the chapter number */ }
  const chapterOf = (id) => {
    const p = CHAPTERS[id];
    return { href: p?.file || `${id}.html`, text: p ? `${p.label}: ${p.title}` : `Chapter ${Number.parseInt(id, 10)}` };
  };

  // ---------------------------------------------------------------- measuring
  const widths = new Map();
  function tw(str, cls) {
    const k = `${cls}|${str}`;
    if (widths.has(k)) return widths.get(k);
    const t = F.text(E.root || st.root, -9999, -9999, str, cls);
    let w = 0;
    try { w = t.getComputedTextLength(); } catch { /* not rendered */ }
    t.remove();
    w = w || str.length * 7;
    widths.set(k, w);
    return w;
  }
  /** a name in two lines, as even as its words allow; an “&” begins the second, never ends the first */
  function halves(text) {
    const q = text.split(' '), cuts = q.map((_, i) => [q.slice(0, i).join(' '), q.slice(i).join(' ')]).filter(([a]) => a && !a.endsWith('&'));
    return cuts.sort((a, b) => Math.max(...a.map((s) => s.length)) - Math.max(...b.map((s) => s.length)))[0] || [text];
  }
  /** words of `text` in lines no wider than w */
  function wrapTo(text, w, cls) {
    const out = [];
    let cur = '';
    for (const word of text.split(' ')) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && tw(next, cls) > w) { out.push(cur); cur = word; } else cur = next;
    }
    if (cur) out.push(cur);
    return out;
  }

  // ---------------------------------------------------------------- drawing helpers
  const names = F.namer(ctx, { onChange: noteUnder });
  /** On the time line the note of a mark in the last lane hangs under the axis, where it hides no lane's marks (not over
   *  the key, and not under the row of that lane, opened) */
  function noteUnder(rec) {
    const m = rec && BY[rec.kind], layer = m && L.name === 'desktop' && E.root.querySelector('.fk-card'), plate = layer && layer.querySelector('.fk-card-plate');
    if (!plate || m.lane !== LANES[LANES.length - 1].id || fanLane() === m.lane || +plate.getAttribute('x') < E.keyEnd + 12) return;
    const ring = layer.firstElementChild, words = plate.nextElementSibling, x = E.pos[m.id].x, y = E.axisY + 10;
    words.setAttribute('transform', `translate(0,${F.fx(y - plate.getAttribute('y'))}) ${words.getAttribute('transform')}`);
    plate.setAttribute('y', F.fx(y));
    layer.querySelector('.fk-lead')?.remove();
    // (an open card's own pointer stands under the axis at this mark: the leader stops at the axis)
    F.leader(layer, [[x, m.id === openId ? E.axisY : y], [x, +ring.getAttribute('cy') + +ring.getAttribute('r')]], { dot: false });
  }
  const hair = (p, d, color, w = 1, extra = '') => F.el('path', { d, style: `fill:none;stroke:${color};stroke-width:${w}px${extra}` }, p);
  /** a key: data-k names an element across redraws, so a change can move it (move), retrace it (path)
   *  or fade it in (anything new) */
  const keyed = (el, k, kind = 'fade', x = 0, y = 0) => {
    el.setAttribute('data-k', k);
    el.setAttribute('data-kind', kind);
    if (kind === 'move' || kind === 'rect') { el.dataset.x = F.fx(x); el.dataset.y = F.fx(y); }
    return el;
  };
  /** a button drawn in the plate: a label and a hit area at least 44 tall */
  function button(p, { x, y, text, anchor = 'start', cls, act, label, disabled = false, k }) {
    const g = F.g(p, { class: `tl-btn ${cls}`, 'data-act': disabled ? null : act, 'data-k': k, role: 'button', tabindex: disabled ? null : 0,
      'aria-label': label, 'aria-disabled': disabled ? 'true' : null, 'data-fk-label': cls });
    const w = tw(text, 'fk-gloss');
    const bx = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
    F.el('rect', { class: 'tl-btn__hit', x: F.fx(bx - 8), y: F.fx(y - 27), width: F.fx(w + 16), height: 44, rx: 3, fill: 'transparent' }, g);
    F.text(g, x, y, text, 'fk-gloss tl-btn__label', { anchor, fill: disabled ? F.INK.type3 : F.INK.type });
    return g;
  }
  /** a link that wraps to w: one <a>, so one stop for the keyboard */
  function linkBlock(p, { x, y, w, text, href, lh = 17, cls = 'fk-gloss' }) {
    const ls = wrapTo(text, w, cls);
    const a = F.el('a', { href, class: 'ck-link tl-link' }, p);
    const t = F.el('text', { class: cls, style: `fill:${F.INK.type}` }, a);
    ls.forEach((s, i) => F.el('tspan', { x, y: F.fx(y + i * lh), text: s }, t));
    return { el: a, bottom: y + (ls.length - 1) * lh, width: Math.max(...ls.map((s) => tw(s, cls))) };
  }
  function keyRow(p, x, y, { gap = 26, cols = null } = {}) {
    let cx = x;
    KEY.forEach(([kind, word], i) => {
      const at = cols ? [cols[i % cols.length], y + Math.floor(i / cols.length) * 20] : [cx, y];
      const mg = F.g(p, { transform: `translate(${F.fx(at[0] + 7)} ${F.fx(at[1] - 4.5)})` });
      drawMark(mg, kind, { r: 5, color: C.ink2, w: 1.7 });
      F.text(p, at[0] + 19, at[1], word, 'fk-gloss', { fill: F.INK.type2 });
      cx += 19 + tw(word, 'fk-gloss') + gap;
    });
    E.keyEnd = cx - gap;
    return cols ? y + Math.ceil(KEY.length / cols.length - 1) * 20 : y;
  }
  const markInk = (lane) => { const e = emphOf(lane); return e === 'subject' ? C.s1 : e === 'faint' ? C.muted : C.context; };

  // ================================================================ desktop: the time line
  function drawWide(ck) {
    const G = GEO.desktop;
    const { x0, x1, zx0 } = G;
    const X = zoom ? (t) => zx0 + ((t - ZSPAN[0]) / (ZSPAN[1] - ZSPAN[0])) * (x1 - zx0) : (t) => x0 + ((t - SPAN[0]) / (SPAN[1] - SPAN[0])) * (x1 - x0);
    const early = (m) => zoom && m.t < ZOOM_FROM;
    const xOf = (m) => (early(m) ? G.fold[m.id] : X(m.t));
    const fan = fanLane();
    const axisY = G.lanesTop + 5 * G.laneH + 14;
    E.X = X;
    E.axisY = axisY;

    // one flat band over the crowded years
    const bx = X(2010);
    F.el('rect', { x: F.fx(bx), y: G.lanesTop - 12, width: F.fx(x1 + 8 - bx), height: axisY - G.lanesTop + 12, class: 'fk-ground', style: `fill:${C.band}` }, ck);

    // ---- the head of the plate: the finding and the eras, or, while a card is open, the card
    // (it opens in the plate's own room, so nothing under the plate moves)
    const eraText = [];   // the eras' names and counts
    if (!openId) {
      const hg = F.g(ck, { class: 'tl-head' });
      keyed(hg, `head-${zoom ? 'z' : 'f'}`);
      const head = headline(hg, { x: x0, y: G.headY, w: G.headW, text: findingText(), unit: unitText() });
      E.unit = head.unit;
      // eras: a rule where each begins, its name, and its count over its true width
      for (const e of ERAS) {
        if (zoom && e.id === 'hunches') {   // folded with its marks
          F.caps(hg, x0, G.eraY, e.label, { fill: F.INK.type3 });
          F.text(hg, x0, G.numY, String(e.n), 'fk-read', { fill: F.INK.type3 });
          continue;
        }
        const rx = X(e.start), tx = rx + 9;
        const ls = wrapTo(e.label.toUpperCase(), x1 + 4 - tx, 'fk-caps');
        const top = G.eraY - (ls.length - 1) * 15;
        F.el('line', { x1: F.fx(rx), x2: F.fx(rx), y1: top - 12, y2: G.numY + 3, style: `stroke:${C.axis};stroke-width:1px` }, hg);
        eraText.push(...ls.map((s, i) => F.text(hg, tx, top + i * 15, s, 'fk-caps', { fill: F.INK.type2 })),
          F.text(hg, tx, G.numY, String(e.n), 'fk-read', { fill: e.id === 'burst' ? F.INK.type : F.INK.type3 }),   // (the crowd is the subject)
          F.text(hg, tx + tw(String(e.n), 'fk-read') + 8, G.numY, `in ${e.years} years`, 'fk-gloss', { fill: F.INK.type2 }));
      }
    }

    // ---- lanes: heights (a chosen lane opens), names, strings. While a lane is open, every name stands
    // 10 units over its own string (Coley's ring clears the name over it), with the wider gap under the
    // string, so no name pairs with the next string
    const lanes = {};
    let yy = G.lanesTop;
    for (const l of LANES) {
      const h = fan ? (l.id === fan ? G.open : G.shut) : G.laneH;
      const nameY = !fan ? yy + 14 : l.id === fan ? yy + 22 : yy + 13;
      lanes[l.id] = { top: yy, h, yc: fan ? nameY + 10 : yy + 38, nameY };
      yy += h;
    }
    E.lanes = lanes;
    const stringsG = F.g(ck, { class: 'tl-strings' });
    const lanesG = F.g(ck, { class: 'tl-lane-names' });
    const boxes = [];                       // what a name may not touch
    const hit = (b) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    for (const l of LANES) {
      const g = lanes[l.id], e = emphOf(l.id);
      const nm = F.g(lanesG);
      keyed(nm, `lane-${l.id}`, 'move', 0, g.nameY);
      const mv = F.g(nm);
      F.caps(mv, G.nameX, g.nameY, l.label, { fill: e === 'subject' ? C.s1 : e === 'faint' ? F.INK.type3 : F.INK.type2 });
      // the lane's drawing, whole in a lane of the common height, small where a lane is shut
      const small = fan && l.id !== fan, k = small ? 0.7 : l.id === 'microbes' ? 1.12 : l.id === 'checkpoints' ? 1.2 : 1.36;
      drawLane(mv, l.id, G.iconX, g.nameY + (small ? 3 : 17), k, e);
      boxes.push([x0 - 2, g.nameY - 12, G.nameX + tw(l.label.toUpperCase(), 'fk-caps') + 6, g.nameY + 4]);
    }

    // ---- marks: where each stands; two marks closer than a mark's width share the string, one above, one below
    const pos = {};
    for (const l of LANES) {
      const ms = MS.filter((m) => m.lane === l.id);
      for (const m of ms) pos[m.id] = { x: xOf(m), y: lanes[l.id].yc, lane: l.id };
      for (let i = 1; i < ms.length; i++) {
        const a = pos[ms[i - 1].id], b = pos[ms[i].id];
        if (!early(ms[i]) && b.x - a.x < 15) { a.y -= 7; b.y += 7; }
      }
    }
    E.pos = pos;
    const marksG = F.g(ck, { class: 'tl-marks' });
    // a note of the top lane stays level with its string or above it, off the era counts (or the open card's
    // buttons) and the names of its neighbours
    const topRoom = (rec) => [...eraText, ...ck.querySelectorAll('.tl-btn'), [x0, lanes[LANES[0].id].yc + 40, x1 - x0, axisY],
      ...MS.filter((m) => m.lane === LANES[0].id && m.id !== rec.kind).map((m) => ck.querySelector(`[data-fk-label="name-${m.id}"] text`))];
    for (const m of MS) {
      const p = pos[m.id];
      const e = emphOf(m.lane), ghost = early(m), isOpen = m.id === openId;
      const g = F.g(marksG, { class: `tl-m${ghost ? ' tl-ghost' : ''}`, 'data-id': ghost ? null : m.id, 'data-act': ghost ? null : 'open',
        transform: `translate(${F.fx(p.x)} ${F.fx(p.y)})` });
      keyed(g, `m-${m.id}`, 'move', p.x, p.y);
      const mv = F.g(g, { class: 'tl-mv' });
      drawMark(mv, m.type, {
        r: ghost ? 4 : MARK.point.subject * (isOpen ? 1.2 : 1),
        color: ghost ? C.muted : markInk(m.lane),
        w: ghost ? 1.5 : e === 'subject' ? 2.4 : 2,
      });
      if (!ghost) {
        names.add(g, { kind: m.id, name: nameOf(m), gloss: `${LANE[m.lane].label} · ${tagOf(m)}`, label: ariaOf(m), pad: 5, keepOut: m.lane === LANES[0].id ? topRoom : null });
        boxes.push([p.x - 8, p.y - 8, p.x + 8, p.y + 8]);
      }
    }

    // strings: from each lane's first mark to the end of 2026 (the nude-mouse card draws its 25 years dotted)
    const dotted = openId === SPAN_1974.id ? [pos[SPAN_1974.id].x + 8, X(BY[SPAN_1974.id].t + SPAN_1974.years)] : null;
    for (const l of LANES) {
      const g = lanes[l.id], e = emphOf(l.id);
      const ms = MS.filter((m) => m.lane === l.id);
      const xa = pos[ms[0].id].x;
      let d = `M${F.fx(xa)} ${F.fx(g.yc)}H${F.fx(x1)}`;
      if (dotted && l.id === BY[SPAN_1974.id].lane) d = `M${F.fx(xa)} ${F.fx(g.yc)}H${F.fx(dotted[0] - 8)}M${F.fx(dotted[1])} ${F.fx(g.yc)}H${F.fx(x1)}`;
      const ink = e === 'subject' ? C.s1 : e === 'faint' ? C.muted : C.context;
      const path = hair(stringsG, d, ink, e === 'subject' ? 1.8 : 1.1);
      keyed(path, `str-${l.id}`, 'path');
      if (zoom && MS.some((m) => m.lane === l.id && early(m))) {   // the fold's break across the string
        F.el('rect', { x: G.breakX - 4, y: g.yc - 3, width: 8, height: 6, style: `fill:${C.surface}` }, stringsG);
      }
    }
    if (dotted) {
      const g = lanes[BY[SPAN_1974.id].lane];
      const dl = hair(stringsG, `M${F.fx(dotted[0])} ${F.fx(g.yc)}H${F.fx(dotted[1])}`, markInk(BY[SPAN_1974.id].lane), 1.8, ';stroke-dasharray:0.1 5;stroke-linecap:round');
      keyed(dl, 'span-1974');
    }

    // ---- names on the marks
    const labelsG = F.g(ck, { class: 'tl-names' });
    // a name stays in its own lane (the last lane may use the air above the axis)
    const inBounds = (b, m, loose = 0) => {
      const g = lanes[m.lane], last = m.lane === LANES[LANES.length - 1].id;
      return b[0] >= x0 - 2 && b[2] <= x1 + 6 && b[1] >= g.top + 1 - loose && b[3] <= (last ? axisY - 3 : g.top + g.h - 1 + loose);
    };
    function nameAt(m, side, { year = false, strong = null, cls = null, lift = 0, ringed = false } = {}) {
      const p = pos[m.id];
      const e = emphOf(m.lane);
      const on = strong ?? e === 'subject';
      const c = cls || (on ? 'fk-zone is-on' : 'fk-zone');
      const parts = [[smart(m.short), null, null]];
      if (year) parts.push([`  ${m.y}`, 'fk-num', F.INK.type2]);
      const w = tw(smart(m.short) + (year ? `  ${m.y}` : ''), c);
      let x, y, anchor;
      const off = ringed ? 19 : 12;   // a ringed mark keeps its name clear of the ring
      if (side === 'R') { x = p.x + off; y = p.y + 4.5; anchor = 'start'; }
      else if (side === 'L') { x = p.x - off; y = p.y + 4.5; anchor = 'end'; }
      else {
        // above or below: centred on the mark, or slid half its width to one side (still touching it)
        y = side[0] === 'A' ? p.y - 12 - lift : p.y + 20 + lift;
        const slide = side[1] === '<' ? -(w / 2 - 8) : side[1] === '>' ? w / 2 - 8 : 0;
        x = Math.min(Math.max(p.x + slide, x0 + w / 2), x1 - w / 2); anchor = 'middle';
      }
      const xl = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
      // a name beside its mark keeps a word's space from the next one on the string (not from its own mark)
      const box = side === 'R' ? [xl - 2, y - 12, xl + w + 9, y + 4] : side === 'L' ? [xl - 9, y - 12, xl + w + 2, y + 4] : [xl - 3, y - 12, xl + w + 3, y + 4];
      const fill = e === 'faint' ? F.INK.type3 : on ? F.INK.type : F.INK.type2;
      return {
        box, side,
        draw() {
          const lg = F.g(labelsG, { class: 'fk-label', 'data-fk-label': `name-${m.id}` });   // (under a note it goes with its break: the string runs whole)
          keyed(lg, `name-${m.id}-${Math.round(x)}-${Math.round(y)}`);
          // a name set on the string breaks it: the plate shows through behind the name
          if (side === 'R' || side === 'L') F.el('rect', { x: F.fx(xl - 4), y: F.fx(p.y - 3), width: F.fx(w + 8), height: 6, style: `fill:${C.surface}` }, lg);
          F.text(lg, x, y, parts, c, { anchor, fill });
          boxes.push(box);
          return lg;
        },
      };
    }
    const place = (m, order, o = {}) => {
      order = order.flatMap((s) => (s === 'A' || s === 'B' ? [s, `${s}<`, `${s}>`] : [s]));
      for (const s of order) { const n = nameAt(m, s, o); if (inBounds(n.box, m, o.loose) && !hit(n.box)) return { ...n, el: n.draw() }; }
      return null;
    };

    // the open card's mark: ringed, named with its year; until the first interaction, the hint
    const ring = (m, r = 13) => {
      const p = pos[m.id];
      const c = F.el('circle', { cx: F.fx(p.x), cy: F.fx(p.y), r, style: `fill:none;stroke:${F.INK.type};stroke-width:1.4px` }, labelsG);
      boxes.push([p.x - r - 2, p.y - r - 2, p.x + r + 2, p.y + r + 2]);
      return c;
    };
    // what the 1975 antibody method made: a dashed link to the first checkpoint drug, drawn only where its
    // label fits, left of the 1975 mark (on the 1975 card the label is that mark's name), and never across
    // the open antibody lane's row
    const link = !zoom && (fan === 'checkpoints' || (openId === 'hybridoma-1975' && fan !== 'antibodies'));
    if (link) {
      const a = pos['hybridoma-1975'], on = openId === 'hybridoma-1975';
      const x = a.x - (on ? 19 : 12);
      const tg = F.g(labelsG, { 'data-fk-label': 'arc' });
      keyed(tg, `arc-text-${fan || openId}`);
      F.text(tg, x, a.y + 4.5, [[LINK[0], on ? 'fk-zone is-on' : 'fk-zone', F.INK.type], [LINK[1], null, F.INK.type2]], 'fk-gloss', { anchor: 'end' });
      boxes.push([x - tw(LINK[0], 'fk-zone is-on') - tw(LINK[1], 'fk-gloss') - 3, a.y - 8, x + 3, a.y + 6]);
    }
    if (openId && pos[openId] && !early(BY[openId])) {
      const m = BY[openId];
      const o = { year: true, strong: true };
      // an open lane's name sits close over its string: the open mark's name leans into the gap above;
      // a closed lane is too low for a name over its ring: it may lean into the gap above
      const named = (link && openId === 'hybridoma-1975')
        || (m.lane === fan ? place(m, ['A'], { ...o, lift: 8, loose: 14 }) || place(m, ['R', 'L'], { ...o, ringed: true })
          : place(m, ['A', 'B'], { ...o, lift: 8 }) || place(m, ['R', 'L'], { ...o, ringed: true }) || place(m, ['A'], { ...o, lift: 4, loose: 12 }));
      if (!named) console.warn(`[${ID}] no room for the open mark's name`);
      keyed(ring(m), `ring-${openId}`);
    } else if (hint && !zoom && !sel.size) {
      const m = BY[HINT_ID], p = pos[HINT_ID];
      const n = place(m, ['A'], { year: true, strong: true, lift: 8 });
      E.hint = [ring(m)];
      if (n) E.hint.push(n.el);
      E.hint.push(F.note(labelsG, p.x, p.y + 30, 'tap any marker', { anchor: 'middle' }));
      boxes.push([p.x - 45, p.y + 18, p.x + 45, p.y + 33]);
    }
    // the nude-mouse card: its 25 years, named under the dotted string
    if (dotted) {
      const g = lanes[BY[SPAN_1974.id].lane];
      const tg = F.g(labelsG, { 'data-fk-label': 'span-1974' });
      keyed(tg, 'span-1974-text');
      F.lines(tg, dotted[0] + 2, g.yc + 20, SPAN_1974.text, 'fk-gloss', { lh: 15, fill: F.INK.type });
      boxes.push([dotted[0], g.yc + 6, dotted[0] + 240, g.yc + 39]);
    }
    if (zoom) {
      // every milestone since 1975 is named: beside its mark where there is room, else above or below it
      for (const m of MS) {
        if (early(m) || m.id === openId) continue;
        const p = pos[m.id], ly = lanes[m.lane].yc;
        const order = ZOOM_UNDER.includes(m.id) ? ['B', 'A', 'L', 'R'] : p.y < ly ? ['A', 'L', 'R'] : p.y > ly ? ['B', 'R', 'L'] : ['R', 'L', 'A', 'B'];
        if (!place(m, order)) console.warn(`[${ID}] no room for the name of ${m.id}`);
      }
    } else if (!fan) {
      for (const [id, side, year] of OVERVIEW_NAMES) {
        const m = BY[id];
        if (id === openId || emphOf(m.lane) === 'faint') continue;
        place(m, [side], { year: !!year });   // a name stands where it fits
      }
    }

    // ---- a chosen lane, opened: its marks repeated in an evenly spaced row, each joined to its date
    if (fan) {
      const g = lanes[fan], ms = MS.filter((m) => m.lane === fan), n = ms.length;
      // 150 a mark, or the longest name and air, as the plot allows
      const need = Math.max(...ms.map((m) => tw(smart(m.short), 'fk-zone is-on'))) + 28;
      const step = Math.min((x1 - x0) / n, Math.max(150, need)), rowW = step * n;
      const mid = ms.reduce((s, m) => s + pos[m.id].x, 0) / n;
      const left = Math.max(x0, Math.min(x1 - rowW, mid - rowW / 2));
      const sy = g.top + 106, top = sy - 16, bot = sy + 70;
      const rowG = F.g(ck, { class: 'tl-fan' });
      keyed(rowG, `fan-${fan}`);
      // the row is off the time scale: it stands in a framed panel that hides the band and the scale behind it
      F.el('rect', { x: F.fx(left), y: top, width: F.fx(rowW), height: bot - top, rx: 3, class: 'fk-ground', 'data-fk-ground': '',
        style: `fill:${C.surface};stroke:${C.axis};stroke-width:1px` }, rowG);
      ms.forEach((m, i) => {
        const sx = left + step * (i + 0.5), p = pos[m.id];
        hair(rowG, `M${F.fx(p.x)} ${F.fx(p.y + 8)}L${F.fx(sx)} ${F.fx(top)}`, C.s1, 1, ';opacity:0.5');
        const rg = F.g(rowG, { class: 'tl-rep', 'data-act': 'open', 'data-rep': m.id, 'aria-hidden': 'true' });
        F.el('rect', { x: F.fx(sx - step / 2 + 4), y: sy - 14, width: F.fx(step - 8), height: 58, fill: 'transparent' }, rg);
        const mg = F.g(rg, { transform: `translate(${F.fx(sx)} ${sy})` });
        drawMark(mg, m.type, { r: MARK.point.subject * (m.id === openId ? 1.2 : 1), color: C.s1, w: 2.4 });
        F.text(rg, sx, sy + 25, smart(m.short), 'fk-zone is-on', { anchor: 'middle', fill: F.INK.type });
        F.text(rg, sx, sy + 42, String(m.y), 'fk-gloss fk-num', { anchor: 'middle', fill: F.INK.type2 });
      });
      F.note(rowG, left + rowW / 2, bot - 9, 'in date order, evenly spaced', { anchor: 'middle' });
    }

    // ---- the link (its label stands left of the 1975 mark, placed with the names)
    if (link) {
      const a = pos['hybridoma-1975'], b = pos['ipilimumab-2011'];
      const lg = F.g(ck, { class: 'tl-link-arc' });
      keyed(lg, `arc-${fan || openId}`);
      const midY = Math.min(b.y - 22, a.y + 30);
      hair(lg, `M${F.fx(a.x + 6)} ${F.fx(a.y + 5)}C${F.fx(a.x + 40)} ${F.fx(midY)} ${F.fx(b.x - 90)} ${F.fx(midY)} ${F.fx(b.x - 6)} ${F.fx(b.y - 7)}`, F.INK.type3, 1.2, ';stroke-dasharray:3 3');
    }

    // ---- the axis: the years, the fold, the card's date
    const axG = F.g(ck, { class: 'tl-axis' });
    hair(axG, `M${x0} ${axisY}H${x1}`, C.axis);
    const ticks = [];
    for (let y = zoom ? 1975 : 1890; y <= 2020; y += zoom ? 5 : 10) ticks.push(y);
    for (const y of ticks) {
      hair(axG, `M${F.fx(X(y))} ${axisY}v5`, C.axis);
      if (zoom || (y - 1890) % 20 === 0) F.text(axG, X(y), axisY + 20, String(y), 'fk-gloss fk-num', { anchor: 'middle', fill: F.INK.type2 });
    }
    hair(axG, `M${x1} ${axisY}v5`, C.axis);
    F.text(axG, x1, axisY + 20, '2026', 'fk-gloss fk-num', { anchor: 'end', fill: F.INK.type });
    if (zoom) {
      axisBreak(axG, { x: G.breakX, y: axisY, size: 7 });
      F.text(axG, G.breakX - 14, axisY + 20, '1891–1974', 'fk-gloss fk-num', { anchor: 'end', fill: F.INK.type3 });
    }

    // ---- the open card: its date on the axis
    if (openId) {
      const mx = pos[openId].x;
      const notch = F.el('path', { d: `M${F.fx(mx - 5)} ${axisY + 1}h10l-5 7z`, style: `fill:${F.INK.type}` }, ck);
      keyed(notch, `notch-${openId}`);
      drawCardWide(ck, BY[openId], mx);
    }

    // ---- the foot: the key of mark shapes, the source line
    const fy = axisY + 58;
    keyRow(ck, x0, fy);
    sourceLine(ck, { x: x0, y: fy + 24, w: 900, text: SOURCE });
  }

  /** the card, in the head of the plate: a caret on its lower rule points down to the mark; the rule runs on to the edge of
   *  the band under it, so that it goes on past the caret of the last mark too */
  function drawCardWide(p, m, mx) {
    const G = GEO.desktop;
    const { x0, x1 } = G;
    const g = F.g(p, { class: 'tl-card', role: 'group', 'aria-label': `${m.label}: ${smart(m.title)}` });
    keyed(g, `card-${m.id}`);
    const bot = G.lanesTop - 22;
    hair(g, `M${x0} ${bot}H${F.fx(mx - 5)}L${F.fx(mx)} ${bot + 6}L${F.fx(mx + 5)} ${bot}H${x1 + 8}`, C.axis);
    const y0 = G.cardTop;
    // column A: when, which lane and kind, what it is called (and, for ipilimumab, its two medians)
    const aw = 250;
    const mg = F.g(g, { transform: `translate(${x0 + 6} ${y0 - 5})` });
    drawMark(mg, m.type, { r: 5.5, color: markInk(m.lane), w: 2.2 });
    F.text(g, x0 + 20, y0, m.label, 'fk-name fk-num', { fill: F.INK.type });
    const tag = textBlock(g, { x: x0, y: y0 + 22, w: aw, text: `${LANE[m.lane].label} · ${tagOf(m)}`, className: 'fk-gloss', fill: F.INK.type2, lh: 17 });
    const ttl = textBlock(g, { x: x0, y: tag.bottom + 28, w: aw, text: smart(m.title), className: 'fk-head', lh: 21 });
    if (m.id === 'ipilimumab-2011') survivalBars(g, x0, ttl.bottom + 30, 14);
    // columns B and C: what happened, why it mattered
    const bx = 312, bw = 386, cx = 728, cw = x1 - 728;
    F.caps(g, bx, y0 - 1, 'What happened');
    textBlock(g, { x: bx, y: y0 + 22, w: bw, text: smart(whatOf(m)), className: 'fk-gloss tl-body', fill: F.INK.type, lh: 20 });
    F.caps(g, cx, y0 - 1, 'Why it mattered');
    textBlock(g, { x: cx, y: y0 + 22, w: cw - 70, text: smart(m.why), className: 'fk-gloss tl-body', fill: F.INK.type, lh: 20 });
    button(g, { x: x1, y: y0, text: 'Close ✕', anchor: 'end', cls: 'tl-c-close', act: 'close', label: 'Close details', k: 'btn-close' });
    // the foot of the card: where to read on, the sources, the neighbours
    const fy = bot - 18;
    const ch = chapterOf(m.chapter);
    const more = linkBlock(g, { x: bx, y: fy, w: 560, text: `Read more → ${ch.text}`, href: ch.href });
    textBlock(g, { x: bx + more.width + 28, y: fy, w: 200, text: sourcesOf(m), className: 'fk-gloss fk-num', fill: F.INK.type2 });
    navButtons(g, m, x1, fy);
  }

  /** the ipilimumab card's two medians, as two lengths, each named over its bar */
  function survivalBars(p, x, y, k) {
    F.caps(p, x, y, 'Median survival');
    const rows = [[10, '10 months', 'ipilimumab', C.s1], [6.4, '6.4 months', 'comparison vaccine alone', C.context]];
    rows.forEach(([v, val, who, ink], i) => {
      const ty = y + 20 + i * 32;
      F.text(p, x, ty, [[val, 'fk-zone is-on fk-num', F.INK.type], [`  ${who}`, null, F.INK.type2]], 'fk-gloss');
      F.el('rect', { x, y: ty + 5, width: F.fx(v * k), height: 10, style: `fill:${ink}` }, p);
    });
    return y + 20 + 32 + 15;
  }
  function neighbours(m) {
    const vis = visible();
    const prev = [...vis].reverse().find((x) => x.t < m.t || (x.t === m.t && MS.indexOf(x) < MS.indexOf(m)));
    const next = vis.find((x) => x.t > m.t || (x.t === m.t && MS.indexOf(x) > MS.indexOf(m)));
    return { prev, next };
  }
  function navButtons(p, m, xr, y) {
    const { prev, next } = neighbours(m);
    button(p, { x: xr, y, text: 'Later ›', anchor: 'end', cls: 'tl-c-next', act: 'next', disabled: !next, k: 'btn-next',
      label: next ? `Later: ${next.label}, ${smart(next.title)}` : 'Later: none' });
    button(p, { x: xr - tw('Later ›', 'fk-gloss') - 30, y, text: '‹ Earlier', anchor: 'end', cls: 'tl-c-prev', act: 'prev', disabled: !prev, k: 'btn-prev',
      label: prev ? `Earlier: ${prev.label}, ${smart(prev.title)}` : 'Earlier: none' });
  }

  // ================================================================ tablet and phone: the strip and the list
  function drawList(ck) {
    const G = GEO[L.name];
    const tab = L.name === 'tablet';
    const { x0, x1 } = G;
    const subj = subjects();

    // the finding (lines reserved), its unit right under it
    const hg = F.g(ck, { class: 'ck-headline' });
    const fnd = textBlock(hg, { x: x0, y: G.headY, w: G.headW, text: findingText(!tab), className: 'ck-finding', lh: 21, max: G.headLines });
    E.finding = fnd;
    E.unit = textBlock(hg, { x: x0, y: fnd.bottom + 21, w: G.headW, text: unitText(true), className: 'ck-unit', lh: 16 });

    // ---- the strip: one brick per milestone, stacked by decade on a time line to scale
    const sb = G.stripBase, bh = G.brick, bg = G.gap;
    const fold = zoom ? 22 : 0;
    const zs = x0 + fold + 10;
    const SX = zoom ? (t) => zs + ((t - ZSPAN[0]) / (ZSPAN[1] - ZSPAN[0])) * (x1 - zs) : (t) => x0 + ((t - SPAN[0]) / (SPAN[1] - SPAN[0])) * (x1 - x0);
    const tallest = 9;
    F.el('rect', { x: F.fx(SX(2010)), y: sb - tallest * (bh + bg) - 12, width: F.fx(x1 + 6 - SX(2010)), height: tallest * (bh + bg) + 12, class: 'fk-ground', style: `fill:${C.band}` }, ck);
    const stack = {};
    let foldN = 0;
    for (const m of MS) {
      const ink = emphOf(m.lane) === 'subject' ? C.s1 : emphOf(m.lane) === 'faint' ? C.muted : C.context;
      let xa, xb, k;
      if (zoom && m.t < ZOOM_FROM) { xa = x0; xb = x0 + fold - 4; k = ++foldN; }
      else {
        const d = Math.floor(m.y / 10) * 10;
        k = (stack[d] = (stack[d] || 0) + 1);
        xa = SX(Math.max(d, zoom ? ZSPAN[0] : SPAN[0])) + 1; xb = SX(Math.min(d + 10, SPAN[1])) - 1;
      }
      const y = sb - 1 - k * (bh + bg) + bg;
      const r = F.el('rect', { x: F.fx(xa), y: F.fx(y), width: F.fx(xb - xa), height: bh, style: `fill:${zoom && m.t < ZOOM_FROM ? C.muted : ink}` }, ck);
      keyed(r, `b-${m.id}`, 'rect', xa, y);
      r.dataset.w = F.fx(xb - xa);
      if (m.id === openId) {
        F.el('rect', { x: F.fx(xa - 1.5), y: F.fx(y - 1.5), width: F.fx(xb - xa + 3), height: bh + 3, style: `fill:none;stroke:${F.INK.type};stroke-width:1.5px` }, ck);
        F.el('path', { d: `M${F.fx((xa + xb) / 2 - 5)} ${sb + 8}h10l-5 -7z`, style: `fill:${F.INK.type}` }, ck);
      }
    }
    hair(ck, `M${x0} ${sb}H${x1}`, C.axis);
    const yticks = zoom ? (tab ? [1990, 2010] : [2000]) : [1900, 1950, 2000];
    for (const y of yticks) {
      hair(ck, `M${F.fx(SX(y))} ${sb}v4`, C.axis);
      F.text(ck, SX(y), sb + 21, String(y), 'fk-gloss fk-num', { anchor: 'middle', fill: F.INK.type2 });
    }
    hair(ck, `M${x1} ${sb}v4`, C.axis);
    F.text(ck, x1, sb + 21, '2026', 'fk-gloss fk-num', { anchor: 'end', fill: F.INK.type });
    if (zoom) {
      axisBreak(ck, { x: x0 + fold + 3, y: sb, size: 6 });
      F.text(ck, x0, sb + 21, '1891–1974', 'fk-gloss fk-num', { fill: F.INK.type3 });
    } else {
      // the two long gaps, as lengths between the milestones that bound them
      for (const [a, b, s] of [['coley-1891', 'surveillance-1957'], ['surveillance-1957', 'nude-1974']].map(([p, q]) => [BY[p], BY[q], `${BY[q].y - BY[p].y} years`])) {
        const xa = SX(a.t) + 1, xb = SX(b.t) - 1, y = sb - (stack[1970] || 0) * (bh + bg) - 8;   // (its end stands over the bricks of the 1970s)
        hair(ck, `M${F.fx(xa)} ${y}H${F.fx(xb)}M${F.fx(xa)} ${y - 4}v8M${F.fx(xb)} ${y - 4}v8`, C.ink3);
        F.text(ck, (xa + xb) / 2, y - 8, s, 'fk-gloss fk-num', { anchor: 'middle', fill: F.INK.type2 });
      }
    }

    // ---- the list: every milestone, in order, under its era
    const cols = G.cols;
    const colW = cols === 2 ? (x1 - x0 - G.colGap) / 2 : x1 - x0;
    const colX = [x0, x0 + colW + G.colGap];
    let y = G.listY, col = 0;
    const bottoms = [G.listY, G.listY];
    const listG = F.g(ck, { class: 'tl-list', role: 'group', 'aria-label': 'Milestones, oldest first' });
    E.rows = {};
    for (const e of ERAS) {
      if (cols === 2 && e.id === 'burst') { col = 1; y = G.listY; }
      const cx = colX[col];
      const count = [[String(e.n), 'fk-zone is-on fk-num', F.INK.type], [` in ${e.years} years`, null, F.INK.type2]];
      const cw = tw(`${e.n} in ${e.years} years`, 'fk-gloss') + 16;
      const ls = wrapTo(e.label.toUpperCase(), colW - cw, 'fk-caps');
      y += 8;
      ls.forEach((s, i) => F.caps(listG, cx, y + 13 + i * 15, s, { fill: F.INK.type2 }));
      y += (ls.length - 1) * 15;
      F.text(listG, cx + colW, y + 13, count, 'fk-gloss', { anchor: 'end' });
      y += 22;
      for (const m of MS.filter((q) => q.t >= e.from && q.t < e.to)) {
        drawRow(listG, m, cx, colW, y, subj);
        y += G.rowH;
        if (m.id === openId) y = drawCardList(listG, m, y, cx, cx + colW);
      }
      bottoms[col] = y;
    }
    // ---- the key, the source line; the plate ends under them (a card under its row lengthens it)
    const fy = Math.max(...bottoms) + 30;
    const kb = tab ? keyRow(ck, x0, fy) : keyRow(ck, x0, fy, { cols: [x0, x0 + 158] });
    const src = sourceLine(ck, { x: x0, y: kb + (tab ? 24 : 30), w: x1 - x0, text: SOURCE });
    E.bottom = Math.ceil(src.bottom + 16);
    // the plate's literal height is the list's with no card open
    if (!openId && Math.abs(E.bottom - BASE_H[L.name]) > 1) console.warn(`[${ID}] ${L.name} plate ${BASE_H[L.name]}, content ${E.bottom}`);
  }

  // a row's drawing is made once for each emphasis, in the browser's idle moments, and kept over redraws; until the one
  // asked for is made, the row shows the one it has. Each stands under an id root of its own, so its clip paths stay unique.
  const icons = new Map();
  let iconQueue = [], iconWork = null;
  function rowIcon(slot, m, emph) {
    const k = `${L.name}-${m.id}`, have = icons.get(k) || {};
    const show = have[emph] || Object.values(have)[0];
    if (show) slot.append(show);
    if (!have[emph]) iconQueue.push({ slot, m, emph, k, size: GEO[L.name].icon * ROW_K[m.lane] });
  }
  function drawIcons() {
    iconWork?.cancel();
    iconWork = iconQueue.length ? F.later(() => {
      const q = iconQueue.shift();
      if (q) {
        const g = F.g(null, { 'data-fk-ids': `${ID}-${q.k}-${q.emph}` });
        q.slot.append(g);
        drawLane(g, q.m.lane, 0, 0, q.size, q.emph, MS.indexOf(q.m) + 1);
        q.slot.replaceChildren(g);
        icons.set(q.k, { ...icons.get(q.k), [q.emph]: g });
      }
      return !iconQueue.length;
    }) : null;
  }

  function drawRow(p, m, x, w, y, subj) {
    const G = GEO[L.name];
    const ghost = zoom && m.t < ZOOM_FROM;
    const e = emphOf(m.lane);
    const sub = subj.has(m.lane) && !ghost;
    const faint = ghost || e === 'faint';
    const isOpen = m.id === openId;
    const rg = F.g(p, {
      class: `tl-m tl-row${isOpen ? ' is-open' : ''}${ghost ? ' tl-ghost' : ''}`, 'data-id': m.id, 'data-act': ghost ? null : 'row',
      role: ghost ? null : 'button', tabindex: ghost ? null : (faint ? -1 : 0), 'aria-expanded': ghost ? null : String(isOpen),
      'aria-label': ariaOf(m), transform: `translate(0 ${F.fx(y)})`,
    });
    keyed(rg, `row-${m.id}`, 'move', 0, y);
    const mv = F.g(rg, { class: 'tl-mv' });
    F.el('rect', { class: 'tl-row__band', x: x - 6, y: 0, width: w + 12, height: G.rowH, 'data-fk-ground': '' }, mv);
    const cy = G.rowH / 2, y1 = G.tagRight ? cy + 4.5 : cy - 4.5, xn = x + (G.tagRight ? 54 : 56);
    const mg = F.g(mv, { transform: `translate(${x + 7} ${F.fx(y1 - 4.5)})` });
    drawMark(mg, m.type, { r: 5.5, color: ghost ? C.muted : markInk(m.lane), w: sub ? 2.4 : 1.9 });
    const ink = faint ? F.INK.type3 : F.INK.type, name = smart(m.short), nameCls = sub ? 'fk-zone is-on' : 'fk-zone', lane = LANE[m.lane].label, laneInk = { fill: sub ? C.s1 : F.INK.type3 };
    F.text(mv, x + 20, y1, String(m.y), 'fk-gloss fk-num', { fill: faint ? F.INK.type3 : F.INK.type2 });
    F.text(mv, xn, y1, name, nameCls, { fill: ink });
    let at;   // the lane's drawing: by the lane's name, so that it is read with that and not with the milestone
    if (G.tagRight) {
      const xr = x + w - 25, room = xr - xn - tw(name, nameCls) - 5, ls = tw(lane, 'fk-note') <= room ? [lane] : halves(lane);
      ls.forEach((s, i) => F.text(mv, xr, y1 - 0.5 + (i - (ls.length - 1) / 2) * 12.5, s, 'fk-note', { anchor: 'end', ...laneInk }));
      at = [x + w - 10, cy];
    } else {
      F.text(mv, xn, cy + 11.5, lane, 'fk-note', laneInk);
      at = [x + 38, y1 + cy - 5.8];
    }
    rowIcon(F.g(mv, { transform: `translate(${F.fx(at[0])} ${F.fx(at[1])})` }), m, sub ? 'subject' : faint ? 'faint' : 'context');
    E.rows[m.id] = rg;
  }

  // the card of a list row, under the row: a rule down its left side ties it to the row
  function drawCardList(p, m, y0, x0, x1) {
    const g = F.g(p, { class: 'tl-card', role: 'group', 'aria-label': `${m.label}: ${smart(m.title)}` });
    keyed(g, `card-${m.id}`);
    const x = x0 + 22, w = x1 - x;
    let y = y0 + 22;
    F.text(g, x, y, m.label, 'fk-name fk-num', { fill: F.INK.type });
    button(g, { x: x1, y, text: 'Close ✕', anchor: 'end', cls: 'tl-c-close', act: 'close', label: 'Close details', k: 'btn-close' });
    y = textBlock(g, { x, y: y + 20, w, text: `${LANE[m.lane].label} · ${tagOf(m)}`, className: 'fk-gloss', fill: F.INK.type2, lh: 17 }).bottom;
    y = textBlock(g, { x, y: y + 25, w, text: smart(m.title), className: 'fk-head', lh: 21 }).bottom;
    if (m.id === 'ipilimumab-2011') y = survivalBars(g, x, y + 30, 14) - 8;
    F.caps(g, x, y + 30, 'What happened');
    y = textBlock(g, { x, y: y + 50, w, text: smart(whatOf(m)), className: 'fk-gloss tl-body', fill: F.INK.type, lh: 20 }).bottom;
    F.caps(g, x, y + 30, 'Why it mattered');
    y = textBlock(g, { x, y: y + 50, w, text: smart(m.why), className: 'fk-gloss tl-body', fill: F.INK.type, lh: 20 }).bottom;
    const ch = chapterOf(m.chapter);
    y = linkBlock(g, { x, y: y + 28, w, text: `Read more → ${ch.text}`, href: ch.href }).bottom;
    y += 26;
    textBlock(g, { x, y, w: 120, text: sourcesOf(m), className: 'fk-gloss fk-num', fill: F.INK.type2 });
    navButtons(g, m, x1, y);
    const bottom = y + 22;
    hair(g, `M${x0 + 7} ${y0 + 2}V${F.fx(bottom - 6)}`, C.s1, 2);
    return bottom;
  }

  // ================================================================ draw, redraw, motion
  function draw(root, lay) {
    L = lay;
    E = { root };
    const ck = chartRoot(root, { plate: true });
    E.ck = ck;
    iconQueue = [];
    if (L.name === 'desktop') drawWide(ck); else drawList(ck);
    drawIcons();
  }
  /** after every draw: keyboard stops (the namer gives every shown mark one; faint and folded marks get
   *  none, as the arrows skip them) and the open state */
  function afterDraw() {
    if (L.name === 'desktop') {
      for (const g of st.root.querySelectorAll('.tl-marks .tl-m[data-id]')) {
        const m = BY[g.dataset.id];
        if (!laneOn(m.lane) || !inView(m)) g.setAttribute('tabindex', '-1');
        g.setAttribute('aria-expanded', String(m.id === openId));
      }
    }
  }

  let tl = null;
  const motion = { pause() { tl?.pause(); }, resume() { tl?.resume(); }, stop() { if (tl) { tl.progress(1).kill(); tl = null; } } };
  ctx.track(motion);

  function snapshot() {
    const out = new Map();
    for (const el of st.root.querySelectorAll('[data-k]')) out.set(el.dataset.k, { x: +el.dataset.x || 0, y: +el.dataset.y || 0, w: +el.dataset.w || 0, d: el.getAttribute('d') });
    return out;
  }
  const numbers = (d) => (d || '').replace(/-?\d*\.?\d+/g, '#');
  function animate(old) {
    motion.stop();
    if (!old || ctx.reducedMotion || !ctx.visible) return;
    tl = gsap.timeline({ onComplete: () => { tl = null; } });
    for (const el of st.root.querySelectorAll('[data-k]')) {
      const o = old.get(el.dataset.k);
      const kind = el.dataset.kind;
      if (!o) {
        if (kind !== 'static') tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: F.DUR.fade, ease: F.EASE.fade }, el.closest('.tl-card') === el ? 0.15 : 0.4);
        continue;
      }
      if (kind === 'move') {
        const dx = o.x - (+el.dataset.x || 0), dy = o.y - (+el.dataset.y || 0);
        const mv = el.querySelector(':scope > .tl-mv') || el.firstElementChild;
        if (mv && Math.abs(dx) + Math.abs(dy) > 0.5) tl.fromTo(mv, { x: dx, y: dy }, { x: 0, y: 0, duration: F.DUR.move, ease: F.EASE.move }, 0);
      } else if (kind === 'path') {
        const d = el.getAttribute('d');
        if (o.d && d !== o.d && numbers(d) === numbers(o.d)) tl.fromTo(el, { attr: { d: o.d } }, { attr: { d }, duration: F.DUR.move, ease: F.EASE.move }, 0);
        else if (d !== o.d) tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: F.DUR.fade, ease: F.EASE.fade }, 0.3);
      } else if (kind === 'rect') {
        const nx = +el.dataset.x, ny = +el.dataset.y, nw = +el.dataset.w;
        if (Math.abs(o.x - nx) + Math.abs(o.y - ny) + Math.abs(o.w - nw) > 0.5) tl.fromTo(el, { attr: { x: o.x, y: o.y, width: o.w } }, { attr: { x: nx, y: ny, width: nw }, duration: F.DUR.move, ease: F.EASE.move }, 0);
      }
    }
  }

  /** the list layouts' plate takes the height of what draw() made (a card under its row lengthens it); measured again
   *  after the redraw, since a paragraph may wrap otherwise at its first measure */
  function fitList() {
    for (let i = 0; i < 3; i++) {
      if (L.name === 'desktop' || !E.bottom || Math.abs(E.bottom - LAYOUTS[L.name].h) <= 1) return;
      LAYOUTS[L.name].h = E.bottom;
      st.redraw();
    }
  }
  /** redraw for the current state, moving what moved and fading in what is new */
  function apply() {
    if (!ready) return;
    const old = snapshot();
    const act = document.activeElement;
    const inside = st.root.contains(act);
    const focusK = pendingFocus || (kbd && inside ? act.closest('[data-k]')?.dataset.k : null);
    pendingFocus = null;
    names.hide();
    if (!openId) { LAYOUTS.tablet.h = BASE_H.tablet; LAYOUTS.compact.h = BASE_H.compact; }
    st.redraw();
    fitList();
    afterDraw();
    animate(old);
    const to = focusK && st.root.querySelector(`[data-k="${focusK}"]`);
    // the redraw replaced what had the focus: keep it in the figure (on the stage itself after a click,
    // so Esc still closes the card and no name card opens)
    if (to) to.focus({ preventScroll: true });
    else if (inside) st.root.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- the card
  function openCard(id, { focus = null } = {}) {
    const m = BY[id];
    if (!m || !inView(m)) return;
    hint = false;
    openId = id;
    if (focus) pendingFocus = focus;
    apply();
    ctx.announce(`${m.label}, ${LANE[m.lane].label} · ${tagOf(m)}: ${smart(m.title)}. What happened: ${smart(whatOf(m))} Why it mattered: ${smart(m.why)}`);
    if (L.name !== 'desktop') revealCard();
  }
  function closeCard({ refocus = false } = {}) {
    if (!openId) return;
    const was = openId;
    openId = null;
    if (refocus) pendingFocus = L.name === 'desktop' ? `m-${was}` : `row-${was}`;
    apply();
    ctx.announce('Details closed.');
  }
  // the phone: bring the opened card into view if it runs below the screen
  function revealCard() {
    const c = st.root.querySelector('.tl-card');
    if (!c) return;
    requestAnimationFrame(() => {
      const r = c.getBoundingClientRect();
      if (r.bottom > innerHeight) window.scrollBy({ top: Math.min(r.bottom - innerHeight + 16, r.top - 72), behavior: ctx.reducedMotion ? 'auto' : 'smooth' });
    });
  }

  // ---------------------------------------------------------------- input
  function act(kind, el) {
    hint = false;
    if (kind === 'open') { const id = el.dataset.id || el.dataset.rep; openCard(id, { focus: kbd && !el.dataset.rep ? `m-${id}` : null }); return; }
    if (kind === 'row') { const id = el.dataset.id; if (openId === id) closeCard({ refocus: kbd }); else openCard(id, { focus: kbd ? `row-${id}` : null }); return; }
    if (kind === 'close') { closeCard({ refocus: kbd }); return; }
    if (kind === 'next' || kind === 'prev') {
      const { prev, next } = neighbours(BY[openId]);
      const t = kind === 'next' ? next : prev;
      if (t) openCard(t.id, { focus: kbd ? `btn-${kind}` : null });
    }
  }
  function onClick(e) {
    const a = e.target.closest?.('[data-act]');
    if (!a || !st.root.contains(a)) return;
    e.stopPropagation();
    if (!ready) return;
    act(a.dataset.act, a);
  }
  function onKey(e) {
    const t = e.target;
    if (!(t instanceof Element) || !st.root.contains(t)) return;
    const a = t.closest('[data-act]');
    if ((e.key === 'Enter' || e.key === ' ') && a) { e.preventDefault(); e.stopPropagation(); act(a.dataset.act, a); return; }
    const mk = t.closest('.tl-marks .tl-m[data-id]');
    const row = t.closest('.tl-row');
    if (!mk && !row) return;
    const m = BY[(mk || row).dataset.id];
    const vis = visible();
    let target = null;
    if (mk) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const list = vis.includes(m) ? vis : MS;
        target = list[Math.max(0, Math.min(list.length - 1, list.indexOf(m) + (e.key === 'ArrowRight' ? 1 : -1)))];
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        const dir = e.key === 'ArrowDown' ? 1 : -1;
        for (let li = LANE[m.lane].index + dir; li >= 0 && li < LANES.length; li += dir) {
          const cand = vis.filter((x) => x.lane === LANES[li].id);
          if (cand.length) { target = cand.reduce((p, q) => (Math.abs(q.t - m.t) < Math.abs(p.t - m.t) ? q : p)); break; }
        }
      }
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const k = vis.indexOf(m), d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
      target = vis[Math.max(0, Math.min(vis.length - 1, (k < 0 ? MS.indexOf(m) : k) + d))];
    }
    if (e.key === 'Home') target = vis[0];
    if (e.key === 'End') target = vis[vis.length - 1];
    if (!target && !['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    hint = false;
    if (!target || target === m) { E.hint?.forEach((n) => n?.remove()); return; }
    const key = mk ? `m-${target.id}` : `row-${target.id}`;
    // an open card follows (in the lists it stays under its own row)
    if (openId && L.name === 'desktop') openCard(target.id, { focus: key });
    else {
      E.hint?.forEach((n) => n?.remove());
      st.root.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: L.name === 'desktop' });
    }
  }

  // ---------------------------------------------------------------- lifecycle
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    draw,
    onLayout: () => { fitList(); afterDraw(); },
    svg: { interactive: true, label: 'Time line of 28 milestones in cancer immunotherapy, 1891 to 2026, in five lanes. Tab to the marks; the arrow keys move between them, Enter opens the details.' },
  });
  afterDraw();
  st.root.setAttribute('tabindex', '-1');   // the focus rests on the stage after a click redraws what had it
  ready = true;
  ctlButtons.forEach((b) => { b.disabled = false; });

  ctx.on(st.root, 'click', onClick, { capture: true });
  ctx.on(st.root, 'keydown', onKey, { capture: true });
  ctx.on(document, 'keydown', () => { kbd = true; }, { capture: true });
  ctx.on(document, 'pointerdown', () => { kbd = false; }, { capture: true });
  ctx.on(fig, 'keydown', (e) => { if (e.key === 'Escape' && openId) { e.preventDefault(); closeCard({ refocus: true }); } });
  // the hint goes at the first touch of a mark, a row or a control
  ctx.on(fig, 'pointerdown', (e) => {
    if (hint && e.target.closest?.('.tl-m, .tl-rep, .chip, .segmented__opt')) { hint = false; E.hint?.forEach((n) => n?.remove()); }
  });

  return { destroy() { motion.stop(); iconWork?.cancel(); names.hide(); } };
}
