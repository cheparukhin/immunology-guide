---
id: 11-vaccines
title: Cancer Vaccines and Oncolytic Viruses
subtitle: The most successful cancer vaccines never show the immune system a cancer cell. The newest are made from the mutations in one patient's tumor.
part: III
reading_time: 27
hero: ch11-hero
hero_stage: focus
---

In 2024, public-health researchers in Scotland linked the screening, vaccination and cancer records of women born between 1988 and 1996, and looked for cervical cancer among those vaccinated against {{hpv|human papillomavirus (HPV)}} at school, at age 12 or 13.[^1] They found no cases at all, compared with a rate of 8.4 per 100,000 women per year among unvaccinated women born in the same years.

The result is not yet proof of lasting protection: the women vaccinated at 12 or 13 were only in their mid-twenties when the data were extracted in 2020, an age at which cervical cancer is still uncommon. The vaccine never shows the immune system a cancer cell. It teaches the body to recognize a virus, and the cancers that virus would have caused never begin.

A very different cancer vaccine is made one patient at a time, by sequencing a removed tumor's DNA and encoding dozens of its mutations in a strand of {{mrna|messenger RNA (mRNA)}}. In a phase 3 trial reported in October 2026, adding Moderna and Merck's version to the checkpoint inhibitor pembrolizumab after melanoma surgery left 82% of patients alive without a recurrence at two years, versus 70% with pembrolizumab alone; whether it lengthens life is not yet known, and it is not yet approved.[^49]

A third approach needs no predefined target: viruses that turn a tumor into its own vaccine.

## Two very different promises

A {{vaccine|vaccine}} shows the immune system a harmless version of a threat ([Chapter 3](03-adaptive.html)), so that the rare {{b-cell|B cells}} and {{t-cell|T cells}} whose receptors already bind it multiply ({{clonal-expansion|clonal expansion}}) and leave {{memory-cell|memory cells}} behind.

"Cancer vaccine" covers two different things. A {{preventive-vaccine|preventive vaccine}} is given to healthy people before they are exposed to one of the few viruses that cause cancer. Its target is foreign and known in advance, and {{antibody|antibodies}} are already circulating when the virus arrives.

A {{therapeutic-vaccine|therapeutic vaccine}} is given to someone who already has cancer. Its target is a tumor of possibly billions of cells, built from the body's own cells (so almost everything about it looks like self, unless a virus caused it) and already able to evade immune attack ([Chapter 7](07-escape.html)).

The two kinds also rely on different immune cells, which determines what each vaccine is made of. Blocking a virus before it enters cells is a job for antibodies, and a harmless protein is enough to induce them: B cells bind the intact protein, while {{dendritic-cell|dendritic cells}} take it up and present {{peptide|peptides}} from it on MHC class II to the helper T cells that B cells need ([Chapter 4](04-presentation.html)). Killing a cancerous cell is a job for {{cd8-t-cell|killer T cells}}, which recognize only peptides on MHC class I, drawn from proteins made inside the cell. An injected protein reaches class I only by {{cross-presentation|cross-presentation}}, in which a few kinds of dendritic cell route material taken up from outside onto class I (Chapter 4). Many newer therapeutic vaccines therefore have the body's own cells produce the target protein, from mRNA or an engineered virus.

:::key-idea
Preventive cancer vaccines block the viruses behind some cancers, and where they are widely used those cancers have fallen sharply. Therapeutic vaccines try to turn the immune system against a tumor that already exists, a much harder problem on which trials are only beginning to show benefit.
:::

## The cancer vaccines that already work

Infections cause roughly one in eight new cancers worldwide, about 2.2 million cases in 2018, including some 690,000 from HPV and 360,000 from hepatitis B virus.[^3] Vaccines prevent infection with both.

### HPV: a virus that disarms the cell's safeguards

HPV spreads through intimate skin contact and is very common. Most infections clear, but persistent infection with a "high-risk" type, above all HPV16 or HPV18, can over many years cause cancer of the cervix, anus, throat, penis, vulva or vagina. Two viral proteins, E6 and E7, cause the damage by disabling two of the cell's {{tumor-suppressor|tumor suppressors}}, p53 ([Chapter 6](06-cancer.html)) and RB, a protein that restrains cell division.

The vaccine contains no virus, only L1, the major protein of the viral capsid (the protein shell that encloses the virus's DNA). L1 self-assembles into empty capsids called {{virus-like-particle|virus-like particles}}.[^4] B cells respond with {{neutralization|neutralizing antibodies}}, antibodies that bind incoming virus and block it from entering cells.

This design has one big limitation. Antibodies cannot reach virus inside cells, and persistently infected cells, like the cancers they can become, make little or no L1, the capsid protein the vaccine targets. The vaccine therefore prevents infection but cannot cure it: in a trial of 2,189 young women in Costa Rica who already carried HPV, vaccination did not speed up clearance.[^5]

This is why the World Health Organization (WHO) advises vaccinating girls aged 9 to 14, before they become sexually active; by 2022, 47 countries vaccinated boys too.[^4] Age at vaccination makes a large difference, because older recipients are more likely to have been infected already:

- **Sweden** (1.7 million girls and women followed 2006–2017): compared with no vaccination, vaccination before age 17 was linked to an 88% lower rate of invasive cervical cancer, and vaccination at 17–30 to a 53% lower rate.[^6]
- **England**: compared with earlier, unvaccinated cohorts of women in their twenties, cervical cancer fell by 87% in those offered the vaccine at 12–13, by 62% at 14–16 and by 34% at 16–18.[^7]

:::figure ch11-hpv
title: Cervical cancer prevented, by age at vaccination
goal: After using this, the reader understands that HPV vaccination has sharply reduced cervical cancer in real populations, and that the benefit is greatest when the vaccine is given before any exposure to the virus (age 12–13), because it prevents infection rather than curing it.
kind: chart
stage: focus
spec: |
  PURPOSE. Real population data, made tangible. Three datasets, one per country; the reader switches between them and sees how much cervical cancer was prevented at each vaccination age. Keep it to one idea: earlier is better.

  STYLE. The Focus chart style (FIGURE-AUDIT §4, Charts) on the cream plate. The country's finding and its unit stand top left. Bars are horizontal, square and start at zero. The row being read is the subject: a blue bar, a bold label and a pale band behind the row; the other bars are grey-brown. Every value sits at the end of its mark. The scale runs along the top, with faint vertical hairlines at its ticks. Blue means only the row being read, plum only a cancer that still occurred. The three countries never share an axis.

  LAYOUT. Desktop: the plot on the left with its row names beside the bars; under it the whisker key, then "Why age matters" with its drawing, then the dataset note and the source line. To the right of a thin vertical rule, the readout of the row being read and, for England, the grid. Tablet: one column — plot, key, readout (England's grid at its right), dataset note, "Why age matters" in words only, source. Phone: the same order, with each row's name above its bar, fewer ticks, and the grid as 5 rows of 20. The plot box and the plate keep their size when the country changes. The country switch (England, Sweden, Scotland; England by default) sits under the plate.

  WHISKERS. Each 95% confidence interval is a thin line with end caps over the bar's end: pale where it crosses the bar, dark beyond it. Key (verbatim, beside a sample whisker): "Thin line = range of plausible values (95% confidence interval)."

  ENGLAND (default). Finding: "Offered at 12–13: 87% fewer cervical cancers; at 16–18: 34%". Unit: "% lower cervical-cancer rate than in earlier, unvaccinated cohorts of women in their twenties". Three bars, top to bottom: "Offered at 12–13" 87 (72–94), "Offered at 14–16" 62 (52–71), "Offered at 16–18" 34 (25–41); scale 0–100%. The readout gives the row's name, value, plausible range and short source ("Falcaro 2021"), then precancer: "Precancer (CIN3): 97% fewer (96–98)" / "75% fewer (72–77)" / "39% fewer (36–41)".
  Dataset note: "Bivalent vaccine, introduced in 2008. Women aged 20–29, data to mid-2019." Source: Falcaro et al., Lancet 2021.

  UNIT GRID (England only). 100 marks, 10 × 10 (20 × 5 on the phone), titled "Out of every 100 cervical cancers expected without vaccination…". It follows the row being read. A cancer that still occurred is a small solid plum cancer cell with a dark nucleus; a prevented one is a tick in a pale ring, so the two differ in shape as well as colour. Still occurring: 13 / 38 / 66 for the three bars, counted from the top left. Under the grid (beside it on the tablet), a key with the counts: "13 still occurred", "87 prevented". When the row changes, the marks change one after another (about 0.4 s of stagger).

  SWEDEN. Finding: "Vaccinated before 17: an 88% lower rate; at 17–30: 53%". Unit: "% lower rate of invasive cervical cancer than in unvaccinated girls and women". Two bars: "Vaccinated before age 17" 88 (66–100) and "Vaccinated at 17–30" 53 (25–73); scale 0–100%. No grid. Dataset note: "Quadrivalent vaccine. 1.7 million girls and women aged 10–30 followed 2006–2017; 19 cancers among vaccinated and 538 among unvaccinated women (rates, adjusted for age and family background, are compared)." Source: Lei et al., NEJM 2020.

  SCOTLAND. This study reports rates, not reductions, so the scale is 0–10 and the unit reads "A rate, not a reduction: cervical cancers per 100,000 women per year". Finding: "Vaccinated at 12–13: no cases recorded; unvaccinated: 8.4". Three rows: "Not vaccinated" 8.4 (7.2–9.6); "Vaccinated at 14–22, three doses" 3.2 (2.1–4.6); "Vaccinated at 12–13, any number of doses", the row read by default: a short upright tick at zero with a bold "No cases recorded" and no whisker (do not invent an interval). The readout always holds a large "0" with the text (verbatim): "cases recorded among women vaccinated at 12 or 13. With so few of them yet old enough for cervical cancer, zero is not the same as no risk."; when the zero row is read it adds "With no cases, no interval can be given." Dataset note: "Bivalent vaccine. Women born 1988–1996; data extracted July 2020, when those vaccinated at 12–13 were in their mid-twenties." Source: Palmer et al., JNCI 2024.

  WHY AGE MATTERS (all views). Heading "Why age matters"; text (verbatim): "The vaccine prevents infection but cannot clear an infection that is already there, so it protects best when given before any exposure to the virus." On the desktop two small drawings at one scale stand beside it, each a row of three pale lining cells on their basement membrane, with small ochre Y-shaped antibodies above. "Vaccine first — antibodies coat the virus": the vermilion papillomavirus, a ball of knobs, floats above the cells with antibodies bound all round it. "Virus first — inside a cell, out of reach": the same virus lies inside the middle cell, beside its nucleus, and the antibodies stay outside.

  INTERACTION. The country switch works with the arrow keys. Rows take the arrow keys and hover: hovering previews a row; a click, a tap or Enter pins it, and each country keeps its pinned row. The bar, the readout and the grid follow. Pinning a row and changing the country are announced in an ARIA live region (e.g., "Offered at 14–16: 62% fewer cervical cancers; 38 of 100 expected cancers still occurred"). At first view and at a change of country the bars grow from zero.

  ACCURACY NOTES FOR THE BUILDER. These are reductions in rates among young women, not lifetime risk; never label them "lifetime". The age groups are separate cohorts, so do not join bars with lines. The three countries used different vaccines, methods and metrics; do not place them on one shared axis.
data: |
  England — Falcaro M et al., Lancet 2021;398:2084-92 [^7]. Bivalent vaccine; women aged 20 to <30; registry data to 30 June 2019. Relative reduction vs unvaccinated reference cohort (95% CI):
    Offered at 12–13: cervical cancer 87% (72–94); CIN3 97% (96–98)
    Offered at 14–16: cervical cancer 62% (52–71); CIN3 75% (72–77)
    Offered at 16–18: cervical cancer 34% (25–41); CIN3 39% (36–41)
  Sweden — Lei J et al., NEJM 2020;383:1340-8 [^6]. Quadrivalent vaccine; fully adjusted incidence rate ratios (95% CI) converted to % reduction = (1 − IRR) × 100:
    Vaccinated before 17: IRR 0.12 (0.00–0.34) → 88% (66–100)
    Vaccinated at 17–30: IRR 0.47 (0.27–0.75) → 53% (25–73)
  Scotland — Palmer TJ et al., JNCI 2024;116:857-65 [^1]. Bivalent vaccine; invasive cervical cancer per 100,000 person-years (95% CI):
    Unvaccinated: 8.4 (7.2–9.6)
    Vaccinated at 14–22 with 3 doses: 3.2 (2.1–4.6)
    Vaccinated at 12–13 (any number of doses): no cases recorded
alt: Bar charts of HPV-vaccine effects in three countries, shown one at a time. In England, cervical cancer among women in their twenties fell by 87% for those offered the vaccine at 12–13, 62% at 14–16 and 34% at 16–18; a grid of 100 expected cancers marks those that still occurred: 13, 38 and 66. In Sweden, vaccination before 17 was linked to an 88% lower cancer rate and vaccination at 17–30 to a 53% lower rate; in Scotland, no cervical cancers were recorded among women vaccinated at 12 or 13, compared with 8.4 per 100,000 women per year among unvaccinated women. A note says why age matters — the vaccine prevents infection but cannot clear one that is already there — and on wide screens two small drawings show it: antibodies coating the virus above the cells, and the virus inside a cell, out of their reach.
:::

These are early results in young women; the lifetime effect, and the effect on other HPV-related cancers, will take decades to measure.

:::clinic
Vaccination does not replace screening: people vaccinated late or not at all still benefit from screening, and no vaccine covers every cancer-causing HPV type. The burden of HPV-related cancer is heaviest in low-income countries,[^3] one reason WHO endorsed a cheaper single-dose schedule in 2022.[^4] In long-term follow-up of the Costa Rica trial, women who happened to receive only one dose seemed about as well protected against HPV16 and HPV18 infection as women given three.[^35]
:::

:::deep-dive How a virus causes cancer, and how a virus-like particle prevents it
HPV is a small DNA virus that infects basal cells, the dividing cells at the base of skin and mucous membranes. To replicate its DNA it needs the host cell's DNA-replication enzymes to be active. Its protein E7 binds and inactivates RB, a tumor suppressor that normally keeps the cell from entering the cell cycle (the sequence of DNA copying and division); its protein E6 marks p53, the cell's damage sensor, for degradation. A cell that keeps dividing without working p53 accumulates further mutations. In many HPV-driven cancers, the viral DNA has been integrated into the cell's own chromosomes, and E6 and E7 are expressed continuously.

The preventive vaccines contain neither protein. They are made only of the capsid protein L1, produced by recombinant DNA technology. L1 self-assembles into empty, type-specific virus-like particles; vaccines differ in how many HPV types they cover, from two (bivalent: types 16 and 18) to nine (nonavalent).[^4] Neutralizing antibodies in the blood pass into the genital tract and block the virus before it can enter cells. In the Costa Rica trial, the control group received a hepatitis A vaccine, and the HPV vaccine made no difference to infections already under way.[^5]

The particle's structure explains why the vaccine works so well, often after a single dose. Each particle is built from 360 copies of L1, arranged as 72 pentamers (five-copy units) in a dense, regular lattice. A B cell whose {{bcr|B-cell receptors}} recognize L1 can bind many copies at once, and receptors clustered that densely send an unusually strong signal to activate and survive. Virus surfaces produce this clustering; most soluble proteins, which float free as separate molecules, don't. This produces a durable population of long-lived {{plasma-cell|plasma cells}}, the antibody-secreting cells that activated B cells become.[^34] In the Costa Rica trial's long-term follow-up, women who happened to receive only one dose still had stable antibody levels 11 years later, and seemed about as well protected against HPV16 and HPV18 infection as women given three.[^35]

A therapeutic HPV vaccine targets proteins made inside infected cells, such as E6 and E7, and aims to {{priming|prime}} T cells that kill cells already infected, rather than to induce neutralizing antibodies that block entry. Such vaccines are in clinical testing. In a small Dutch study, synthetic peptides from HPV16's E6 and E7 shrank precancerous lesions of the vulva in 15 of 19 women within a year, clearing 9 completely.[^32] No therapeutic vaccine is yet approved for an HPV-driven cancer. A phase 3 trial of one in HPV16-positive head and neck cancer was stopped in 2026 after enrolling a dozen patients; the sponsor's registry record gives financial constraints as the reason, not safety or any sign that the vaccine was failing.[^46] Smaller trials continue.

The first approval came for a benign HPV disease. In August 2025 the FDA approved zopapogene imadenovec (Papzimeos), a replication-deficient adenovirus (one that cannot copy itself) that expresses fragments of HPV6 and HPV11 proteins, for adults with recurrent respiratory papillomatosis. In this disease, the two low-risk types cause papillomas, wart-like growths in the airway that return however often surgeons remove them. In its single-arm trial (one with no comparison group), 18 of 35 patients needed no further surgery for a year.[^33]
:::

### Hepatitis B: preventing liver cancer from birth

Hepatitis B virus ({{hbv|HBV}}) infects the liver. Babies infected at birth, usually by their mothers, often become chronic carriers, infected for life, and decades of inflammation can lead to liver cancer. In a study that followed 22,707 Taiwanese men, chronic carriers developed liver cancer at roughly 200 times the rate of non-carriers.[^40]

In July 1984, Taiwan began vaccinating the newborns of infected mothers with hepatitis B surface antigen, a harmless protein from the virus's surface; from July 1986, every newborn was included.[^8] A 2016 analysis found liver cancer among Taiwanese aged 6 to 26 to be about three-quarters lower in vaccinated birth cohorts than in earlier ones (0.23 versus 0.92 cases per 100,000 people per year). The reduction was smallest, 58%, among those aged 20 to 26, who were born in the program's first years; later birth cohorts were better protected. The remaining cases clustered among children who had missed doses or whose mothers had very high viral loads.[^9] The hepatitis B vaccine is often called the first anticancer vaccine.

## Why vaccinating against a tumor is so much harder

On the seven-step {{cancer-immunity-cycle|cancer-immunity cycle}} of [Chapter 7](07-escape.html), a therapeutic vaccine boosts two steps, presentation by dendritic cells and priming of T cells. Researchers have tried for more than a century to vaccinate people who already have cancer against their own tumor (see the [Interlude](interlude-history.html)), mostly without success. In 2004, Steven Rosenberg's group at the US National Cancer Institute tallied its own vaccine trials: of 440 patients, mostly with advanced melanoma, only 2.6% had measurable tumor shrinkage.[^10] In hindsight, researchers attribute the failures to four weak links in those attempts: a useful framework, not a settled verdict.

**1. Targets the body tolerates.** Early vaccines mostly used {{tumor-associated-antigen|tumor-associated antigens}}, normal proteins that tumors often overproduce but healthy cells also make. {{negative-selection|Negative selection}} in the thymus, part of {{tolerance|central tolerance}} ([Chapter 5](05-t-cells.html)), deletes many of the T cells that recognize self peptides with high {{affinity|affinity}}; the survivors tend to bind them weakly.

**2. Alarms too weak.** A {{peptide|peptide}} injected without a strong {{adjuvant|adjuvant}} (an ingredient that triggers the innate danger signals of [Chapter 2](02-innate.html)) supplies a target without an alarm. Dendritic cells then present the target to naive T cells without {{costimulation|costimulation}} (signal 2, [Chapter 4](04-presentation.html)), and T cells that receive signal 1 alone tend to become {{anergy|anergic}}: alive but unresponsive. The signals that count are those that drive dendritic-cell maturation, not inflammation in general; tumors often carry plenty of wound-healing inflammation (Chapter 2).

**3. Too much tumor, too late.** Vaccines were mostly tested in people whose cancer had {{metastasis|metastasized}} (spread to distant sites), so newly activated T cells were outnumbered by billions of cancer cells in an immunosuppressive {{tumor-microenvironment|tumor microenvironment}}.

**4. The brakes are on.** T cells reaching the tumor often meet {{pd-l1|PD-L1}}, which binds {{pd-1|PD-1}}, an inhibitory receptor (a brake) on T cells. Persistent stimulation by antigen also drives them into {{exhaustion|exhaustion}}, a state in which they kill and multiply poorly. A vaccine can expand tumor-specific T cells, but it cannot release the brakes.

:::figure ch11-four-fixes
title: Four weak links
goal: After using this, the reader understands a useful framework (not a settled verdict) for why most early therapeutic vaccines failed: success seems to need four things at once (a target the immune system is not tolerant to, a strong enough alarm, a small enough tumor, and released brakes), and early vaccines often broke several of these links simultaneously.
kind: explorer
stage: focus
spec: |
  PURPOSE. A "switchboard" that makes the framework tangible: the reader flips four switches and watches two linked scenes change. The outcome is a cartoon of the logic, not a quantitative model, and not an explanation of any specific trial; say so on screen.

  LAYOUT (desktop). Two places side by side on one cream plate, joined by an arrow that carries the count ("1 T cell", "3 T cells", "3 killers", "8 killers"):
  - LEFT, "Lymph node: priming". A bean-shaped lymph node with its capsule. In it a green dendritic cell holds peptides on tan MHC class I molecules; matching naive CD8 T cells (blue) dock on it, and small unmatched naive T cells wait at the edge. Primed T cells leave through the opening on the right.
  - Below the node, what priming made: a round lens that magnifies one of the contacts (dashed ring), with "Affinity" and its value beside it, and the "T cells primed" tally.
  - RIGHT, "Tumor: the attack". Plum cancer cells in a sand-colored tissue with fibers, which runs off the plate. T cells stand at the tumor. No other cell types.
  - Below the tumor: "Vaccine effect (cartoon)".
  Under the plate: the switch's caption, the four two-position switches in a row, two preset buttons, the preset's caption, and the disclaimer.
  TABLET and PHONE: the lymph node stands above the tumor and the arrow runs down; the lens and readouts stand left of the node (tablet) or between the two places (phone); the vaccine effect is at the foot of the plate. The switches form a 2 × 2 grid.

  THE FOUR SWITCHES (labels verbatim; default state = left option, i.e., the "old vaccine" configuration):
  1. "Target": "Tumor-associated antigen" | "Tumor mutations (neoantigens)"
  2. "Alarm": "Weak" | "Strong"
  3. "Tumor at vaccination": "Large, spread" | "Microscopic, after surgery"
  4. "Brakes": "On" | "Released (anti-PD-1)"

  WHAT EACH SWITCH CHANGES (layers cross-fade; T cells shift a little toward their places; snap under reduced motion):
  1. Target. Tumor-associated antigen: the self peptide is grey all through; 2 T cells dock on the dendritic cell. Neoantigens: the peptide is grey with one raised vermilion bead (the changed residue); 4 T cells dock. The lens shows the fit, MHC class I above and the T-cell receptor below: on the self peptide the receptor leans and only one of its orange loops touches; on the neoantigen the loops close round the vermilion bead. A dark blue ring marks a firm contact, a pale one a weak contact or, in the node, one without signal 2; a contact that is halted or fails to grip has no ring.
  2. Alarm. Weak: the dendritic cell is immature, a compact body without long processes. Half of the docked T cells meet a little pale B7; the others get none, and an empty dashed "+" marks the missing signal 2 (anergy). No T cell divides. Strong: the dendritic cell is mature, with long processes; every docked T cell has B7 on its CD28 and a green "+" disc, and T cells divide.
  The number of primed T cells is set by switches 1 and 2 together: TAA + weak → 1; TAA + strong → 3; neo + weak → 3; neo + strong → 8. A dividing cell counts as two. After strong priming every T cell at the tumor carries green cytotoxic granules (in the node, all but those still dividing); after weak priming on a neoantigen two of the three do; on a self peptide the one does not.
  3. Tumor at vaccination. Large: one packed mass. Four darker cells along its left and lower edge show MHC class I and PD-L1; all the others, paler, have lost MHC class I. Microscopic: 6 scattered cells. The two on the left show MHC class I but no PD-L1; three show both; the one at the lower right has PD-L1 but no MHC class I, so no T cell ever stands on it.
  4. Brakes. On: where PD-1 on a T cell touches PD-L1 on its target, a carmine "−" disc stands in the T cell, which turns grey; its granules stay away from the contact. PD-1 that touches nothing brakes nothing. Released: an ochre anti-PD-1 antibody with a dark stem covers PD-1 on every T cell, and PD-L1 stands empty.

  READOUTS. Three qualitative indicators:
  - "T cells primed": a row of 8 dots, filled to the count above; pale blue for low affinity, dark blue for high.
  - "Affinity": "Low" or "High", beside the lens.
  - "Vaccine effect (cartoon)": one of three tiers, a disc with a sign and text (verbatim):
    Tier 0 (badge ✕): "Little or no effect"
    Tier 1 (badge ≈): "A response, no clear benefit"
    Tier 2 (badge ✓): "The combination now in trials: in a phase 3 melanoma trial it led to fewer relapses than anti-PD-1 alone. It is not yet approved."
  OUTCOME RULE (implement exactly; it encodes the framework):
    Priming score P: TAA + Weak = 0; TAA + Strong = 1; Neoantigens + Weak = 1; Neoantigens + Strong = 2.
    Killing score K: Large + Brakes on = 0; Large + Released = 1; Microscopic + Brakes on = 1; Microscopic + Released = 2.
    Tier = min(P, K).

  THE TUMOR SCENE BY STATE. It mirrors the tier.
  - Large, brakes on (tier 0): every T cell is halted, one or two to a cell that shows MHC class I. The tumor grows: a dashed line marks its old edge, with a new layer of cells outside it, some dividing.
  - Large, released, 1 T cell (tier 0): its grip is weak and it does not kill ("No kill"); the tumor grows.
  - Large, released, 3 T cells (tier 1): 2 cells on the edge die; the third T cell does not kill ("weak grip" on a self peptide, "poorly armed" after weak priming on a neoantigen). With 8 T cells: 2 die, 2 are under attack, and 4 T cells stand idle before cells without MHC class I.
  - Microscopic, 1 T cell (tier 0): with brakes on it is halted and two cancer cells divide; released, it still does not kill and all 6 stay intact.
  - Microscopic, tier 1: the 2 cells without PD-L1 die. With brakes on, the other T cells (1 or 6) are halted on cells with PD-L1; released after priming score 1, the third T cell does not kill.
  - Microscopic, tier 2: 8 T cells kill 5 of the 6; the survivor is the cell without MHC class I.

  MICRO-CAPTIONS (reader-facing, verbatim). When a switch changes, show its caption under the scenes for its new state:
  - Tumor-associated antigen: "T cells that recognize proteins the body already makes are rarer and usually bind with lower affinity; many of the highest-affinity ones were removed by negative selection in the thymus."
  - Tumor mutations (neoantigens): "The mutation is new to the body, so T cells that bind it with high affinity were never deleted."
  - Weak: "Without a strong danger signal, dendritic cells give T cells signal 1 but not signal 2. Few T cells multiply."
  - Strong: "A strong adjuvant fully activates the dendritic cells, and matching T cells multiply."
  - Large, spread: "Billions of cancer cells, many of them able to hide: the newly primed T cells are outnumbered."
  - Microscopic, after surgery: "After surgery, only scattered cancer cells remain, and the T cells can outnumber them."
  - Brakes on: "Cancer cells express PD-L1, which binds the PD-1 brake on T cells and inhibits them."
  - Released: "Anti-PD-1 antibodies block the brake, and the T cells keep killing."

  PRESETS (two buttons; each sets all four switches, then shows its caption verbatim in a caption box):
  A. "A typical 1990s vaccine" → TAA, Weak, Large, On (tier 0). Caption: "Peptides from normal proteins, a mild adjuvant, and patients with advanced disease. In one large tally of such trials, fewer than 3 in 100 patients saw their tumors shrink."
  B. "Personal mRNA vaccine + anti-PD-1 after surgery" → Neoantigens, Strong, Microscopic, Released (tier 2). Caption: "Neoantigens, mRNA, microscopic disease after surgery and released brakes. In a 157-patient melanoma trial, relapses were less common with the vaccine than with anti-PD-1 alone, a borderline result. A personalized mRNA vaccine added to pembrolizumab after surgery reduced recurrences in a phase 3 melanoma trial (2026): at two years 82% of patients were alive without a recurrence, versus 70% on pembrolizumab alone; not yet approved." (The last sentence is STATUS['mrna-vaccine'].text from shared/cycle-data.js; import it rather than retyping it.)

  DISCLAIMER (always visible, small, ink-3, verbatim): "A cartoon of a framework, not a simulation of any real trial. Anti-PD-1 after surgery lowers the risk of relapse on its own; trials measure what a vaccine adds. Real outcomes depend on many more factors."

  ACCESSIBILITY & MOTION. Switches are native toggle buttons (aria-pressed) with visible focus; captions and outcomes go to ARIA live regions; every entity on the stage, and both molecules in the lens, are named on hover, tap or keyboard. Under prefers-reduced-motion, jump directly to each end state. Pause all motion when the figure is off-screen.

  STAGE TAG. "Illustrative" (top right, small capitals), since the tiers and dot counts are a teaching model, not data.

  PARTS. From the Focus kit (assets/js/focus/): lymphNode, tissueGround, dendritic, tCell, dividingCell, cancerCell, tumourNest, the receptor pins, yPin (drug), dock, loupe with mhc1 and tcr, recognition, chip, tally, verdictDisc, namer.

  SCIENTIFIC GUARDRAILS. Dendritic cells present peptides on MHC; they do not kill. T cells recognize a peptide held in an MHC groove, never a free-floating protein. Anti-PD-1 antibodies bind PD-1 on the T cell; never draw them on cancer cells. Signal 2 matters only for naive T cells being primed in the lymph node; armed killers in the tumor need no "+" disc to kill. PD-1/PD-L1 inhibits TCR signaling only when the TCR engages peptide on MHC class I; before a cell without MHC class I a T cell stands idle, never braked.
alt: An interactive cartoon of two linked scenes: in a lymph node a dendritic cell primes T cells, and at a tumor those T cells attack cancer cells. Four switches set the vaccine's target (a tumor-associated antigen that normal cells also make, or neoantigens from tumor mutations), the strength of its alarm (the danger signal that activates the dendritic cell), the tumor's size at vaccination, and whether the PD-1 brakes are released; a magnified T-cell receptor, a count of primed T cells and a verdict show the result. With the settings of a typical 1990s vaccine, one weakly binding T cell reaches a large tumor, the PD-1/PD-L1 brake halts it, and the tumor keeps growing. With all four favorable, as in a personalized mRNA vaccine plus anti-PD-1 after surgery, eight tightly binding killer T cells kill five of six scattered cancer cells, and the survivor is one that has lost MHC class I. If any one of the four is unfavorable, no more than two cancer cells die.
:::

The framework doesn't explain everything. MAGRIT, one of the largest randomized trials, assigned 2,312 people whose lung cancers had been removed to placebo or to a vaccine of MAGE-A3 protein, given with a potent adjuvant. MAGE-A3 is a {{cancer-testis-antigen|cancer-testis antigen}}, a protein that normal adult tissues other than the testis barely make. The trial addressed links 2 and 3, and arguably link 1, yet the cancer came back equally often in both groups.[^11] The reason is still debated. Proposed explanations include patchy MAGE-A3 expression within tumors, the weakness of protein vaccines at priming killer T cells (which requires cross-presentation), and PD-1 brakes left on (link 4) in an era before checkpoint inhibitors.

### Two early wins

The first therapeutic cancer vaccine approved by the US Food and Drug Administration (FDA), in 2010, was **sipuleucel-T (Provenge)** for advanced prostate cancer. Strictly, it is a cell therapy: a patient's own blood immune cells, including {{antigen|antigen}}-presenting cells, are exposed in the lab to a prostate protein fused to an immune-stimulating {{cytokine|cytokine}} and then infused back. In the pivotal trial of 512 men, median survival rose from 21.7 to 25.8 months, but the time to progression (until scans showed the cancer growing) did not change.[^12]

For about half a century, doctors have also treated early bladder cancer by washing **{{bcg|BCG}}**, the weakened tuberculosis-vaccine bacterium, into the bladder (see the [Interlude](interlude-history.html)); it remains a standard treatment for higher-risk early disease.[^13] BCG has no tumor-specific target; it acts as a nonspecific immune stimulant, and the inflammation it causes recruits immune cells that attack the tumor by mechanisms not yet fully understood. One candidate is {{trained-immunity|trained immunity}}, in which certain infections or vaccines reprogram innate immune cells to respond more strongly, for a time, to later challenges, including unrelated ones (see the box on trained immunity in [Chapter 2](02-innate.html)): in one study, a gene variant that affects it was linked to how often bladder cancer progressed or returned after BCG.[^36][^37]

Neither success relied on a foreign target: sipuleucel-T's is a tumor-associated antigen that normal prostate cells also make, and BCG has none.

:::deep-dive Lessons from the early trials
In 2004, Rosenberg's team wrote that optimism about cancer vaccines rested more on surrogate measures, such as T cells counted in blood, than on tumors regressing.[^10] For two decades, many trials reported "immune responses" while patients' cancers grew.

MAGRIT shows how hard the problem was even when a trial was done well. To find 2,312 eligible patients, investigators screened 13,849 lung-cancer samples; only about a third expressed MAGE-A3. Of those randomized, 1,515 received the protein with a potent adjuvant (13 injections planned over 27 months), 757 received placebo, and 40 never started treatment. The hazard ratio for disease-free survival was 1.02 (1.0 means no effect), and development stopped.[^11]

Older vaccines relied on alum, aluminum salts that are good at inducing antibodies but weak at priming killer T cells.[^38] Many modern adjuvants are purified or synthetic copies of the microbial molecules that [Chapter 2](02-innate.html)'s {{toll-like-receptor|Toll-like receptors}} detect. MAGRIT's mixture contained two of them, a detoxified fragment of bacterial {{lps|LPS}} and a synthetic DNA strand that mimics bacterial DNA, plus a saponin (a soap-like molecule) from tree bark that activates dendritic cells by a different route.[^39] A neoantigen peptide vaccine tested in Boston in 2017 used a synthetic double-stranded RNA, which mimics viral RNA.[^16]

Cancer-testis antigens such as MAGE-A3 are made in healthy adults mainly in the testis, which is partly shielded from the immune system. Tolerance to such proteins was expected to be weaker than to ordinary self proteins, so MAGRIT's failure shows that tolerance is not the whole story.

Sipuleucel-T's pattern, longer survival without a delay in progression, is unusual and still prompts debate about how the treatment works.[^12]

Modern vaccine trials choose targets the immune system does not tolerate, use far stronger delivery platforms, treat earlier, pair vaccines with checkpoint inhibitors, and count recurrences and deaths rather than laboratory measures of immune response.
:::

## A vaccine written from one tumor

A tumor's own {{mutation|mutations}} are a source of foreign targets: some put a new fragment into the cell's {{mhc-class-i|MHC class I}} display ([Chapter 6](06-cancer.html)). These {{neoantigen|neoantigens}} are close to ideal targets, because healthy cells don't carry them and the thymus never displayed them during {{negative-selection|negative selection}}, so the T cells that bind them strongly were never deleted.

But most neoantigens are unique to one person's tumor, so each vaccine must be designed from scratch, and fast:

1. **Read.** Tumor tissue, usually from surgery, and blood, a source of the patient's normal, inherited (germline) DNA, are {{sequencing|sequenced}} and compared to find the mutations present only in the tumor.
2. **Predict.** {{hla|HLA}} typing identifies which HLA molecules (the human MHC) the patient carries: up to six main class I types per person. Software then estimates how tightly each mutant fragment will bind them, its binding {{affinity|affinity}}. Because HLA types differ between people, a good target in one patient may not be displayed in another.
3. **Choose.** The top candidates are kept: up to 34 in Moderna and Merck's vaccine (intismeran autogene) and up to 20 in BioNTech and Genentech's (autogene cevumeran).[^2][^14] Designers favor {{clonal-neoantigen|clonal}} mutations, present in every cancer cell, because a vaccine aimed at one branch of the tumor's family tree leaves the others free to grow.
4. **Encode.** The chosen stretches, each a short run of protein around one mutation, are encoded one after another in mRNA and packaged in lipids (fat-like molecules). Moderna and Merck's vaccine is injected into a muscle in {{lipid-nanoparticle|lipid nanoparticles}}, particles of lipid that enclose the mRNA and help it enter cells.[^15] BioNTech and Genentech's is an RNA–lipid complex (lipoplex) infused into a vein, a route designed to reach dendritic cells in the spleen and other lymphoid organs.[^14][^44]
5. **Give.** Doses follow over months, usually with a {{checkpoint-inhibitor|checkpoint inhibitor}}. In one study, manufacturing took about six weeks, and the first dose came a median of nine weeks after surgery.[^14]

Cells that take up the mRNA, including dendritic cells, translate it into the encoded protein stretches and present fragments of them on class I. The RNA and its lipid carrier also activate {{pattern-recognition-receptor|pattern-recognition receptors}}, the innate immune system's sensors for signs of infection, and so act as a built-in adjuvant.

:::deep-dive Tuning the alarm
Cells treat RNA arriving from outside as a sign of infection: pattern-recognition receptors such as TLR7 ([Chapter 2](02-innate.html)) respond by inducing type I {{interferon|interferons}}, the antiviral signaling proteins of the innate alarm. Interferon is a useful adjuvant, but it also makes cells slow protein synthesis, so an RNA vaccine risks suppressing production of the protein it encodes.

In 2005, Katalin Karikó and Drew Weissman showed that replacing uridine, one of RNA's four nucleosides (the base-and-sugar units behind its four "letters"), with a chemically modified version largely hides RNA from these receptors.[^41] The COVID-19 mRNA vaccines use one such modified nucleoside, N1-methylpseudouridine,[^42] and rely partly on their lipid nanoparticles, whose lipids are themselves adjuvants, for immune activation.[^43] Karikó and Weissman shared the 2023 Nobel Prize in Physiology or Medicine for the discovery.

Cancer vaccines can make the opposite choice. BioNTech and Genentech's autogene cevumeran uses unmodified RNA.[^14] In mice, lipoplexes of this kind given into a vein are taken up by dendritic cells in lymphoid organs throughout the body and, by design, set off a burst of interferon resembling the early phase of a viral infection.[^44] Which approach works better against cancer is not yet known.
:::

Neoantigen prediction is the weakest step: software can estimate which fragments *could* be displayed, but not reliably which ones T cells will respond to. In the pancreatic-cancer study described below, only 25 of the 230 neoantigens put into vaccines (11%) drew a T-cell response strong enough to detect directly in blood.[^14] In a Boston team's earlier melanoma study, published in 2017, which injected long synthetic peptides chosen for predicted binding to class I, 60% of the fragments drew a helper-T-cell response but only 16% a killer-T-cell response;[^16] injected peptides reach class I only by cross-presentation. Because so many chosen targets fail, each vaccine includes many.

Helper responses are not wasted: helper T cells sustain killer T cells and license dendritic cells, which then prime killer T cells far more strongly ([Chapter 5](05-t-cells.html)). Killers primed without help also form poorer memory, and memory is what a vaccine given after surgery must leave behind. Newer designs therefore deliberately include fragments chosen to bind class II as well as class I.

:::figure ch11-personal-vaccine
title: Design a personal vaccine
goal: After using this, the reader understands that choosing neoantigens means weighing how well a fragment is predicted to fit the patient's own HLA molecules and whether it stands out from normal, plus clonality; that the same mutation can be useful for one patient and useless for another; and that because predictions are imperfect, a vaccine needs several targets, ideally ones shared by every cancer cell.
kind: explorer
stage: focus
spec: |
  PURPOSE. A small design game in four steps. The reader picks up to four mutations from eight, makes the vaccine, sees which picks triggered T cells, and then sees which parts of the tumor were cleared and which grew back. All data are illustrative (fixed table below), not real predictions.

  SCENE. One plate. The tumor's family tree stands in the same place in every step; the tumor lies under it; the vaccine bench (HLA grooves, candidate table, mRNA) is on the right, or below on narrow stages. "Illustrative" in small capitals at the top right.

  PARTS AND SIGNS.
  - Family tree: from a sand-colored "Original cell" a thick plum trunk ("Trunk · every cell") with numbered discs 1–3 leads to the "First cancer cell", where it splits into Branch B (rose, discs 4–6, "B 55%") and Branch C (violet, discs 7–8, "C 45%"), each ending in one cell.
  - Tumor: 60 cancer cells packed edge to edge as tissue on a pale plum ground, 33 of Branch B on the left and 27 of Branch C on the right. B is rose with stripes, C violet with dots, each with a letter badge at the edge, so color never carries the branch alone. Small sand-colored pins on the cells are MHC class I.
  - HLA grooves: the patient's six class I grooves seen from above, each with two pockets whose shapes (round, square, wide, triangle) differ between the patients; the first is drawn strong, the others faint.
  - Peptide in a groove: a chain of grey beads with one vermilion bead, the changed letter; its two anchors (positions 2 and 9) are grey discs (Mutation 1: M, V) or grey triangles (Mutation 2: Y, F).
  - Candidate table: eight rows, ranked by predicted fit to the current patient. Each has a numbered disc, a small cell of its branch with "Trunk", "B" or "C" (the cell alone on the phone), the 9-letter peptide with the changed letter red, bold and underlined, a horizontal bar for predicted HLA fit (dark blue for a strong fit, pale for a weak one), and "Stands out?": a green check, or a dash with "No". The heading "Stands out?" opens a card (verbatim): "Yes = the tumor expresses this protein strongly, and the mutant peptide looks clearly different from the normal one."
  - Vermilion marks what is chosen for the vaccine; blue marks T cells and the targets they respond to.
  - Cells, grooves, lipid particle and tree cells give their names in cards on hover, tap or focus.

  DATA (fixed). "Stands out?" is a property of the mutation and does not change with the patient; fit scores and the hidden T-cell outcome do.
  | # | Location | Peptide (mutant letter in brackets) | Stands out? | Fit, Patient 1 | T cells respond, Patient 1 | Fit, Patient 2 | T cells respond, Patient 2 |
  | 1 | Trunk | K M F E [W] L G R V | Yes | 85 | YES | 20 | No |
  | 2 | Trunk | V Y R D [P] T Q L F | Yes | 30 | No | 86 | YES |
  | 3 | Trunk | A L S E [Y] K N I L | No | 88 | No | 70 | No |
  | 4 | Branch B | F L D [C] R V E T M | Yes | 82 | YES | 35 | No |
  | 5 | Branch B | Q T W P [H] L A K Y | Yes | 60 | No | 84 | YES |
  | 6 | Branch B | N V L K [F] S Y R L | Yes | 25 | No | 70 | No |
  | 7 | Branch C | G L [W] T E A F K V | Yes | 78 | No | 30 | No |
  | 8 | Branch C | R Y T [D] L V N Q I | Yes | 45 | YES | 88 | YES |
  Design intent (do not show): each patient has exactly three successes out of eight (about one in three) and exactly one successful trunk mutation (1 for Patient 1, 2 for Patient 2), so a reader who prioritizes trunk mutations with a good fit that stand out can cover every cancer cell. Row 3 fits well but fails because it does not stand out; row 7 (Patient 1) and row 6 (Patient 2) are honest prediction misses; row 8 (Patient 1) is a surprise success.

  STATES.
  Step 1 ("Read the tumor"): tree and tumor lead; the table is for inspection only. Tapping a row turns its disc on the tree vermilion, tints the row blue and fades the cells that do not carry the mutation. Desktop adds three bars, "Who carries each mutation": trunk 60 of 60, Branch B 33 of 60, Branch C 27 of 60.
  Step 2 ("Choose"): the tumor goes quiet and the bench leads. Under the six grooves, the first is drawn larger twice: one peptide seats in it, the other fits no groove (Patient 1: Mutation 1 seats, 2 does not; Patient 2: the reverse). Tapping a row adds it to the vaccine or removes it (at most four; a fifth tap shows "The vaccine is full. Remove one first."). A pick gets a vermilion disc in the table and on the tree, a tinted row, and a thick vermilion coding segment, labeled "M1" and so on, in the mRNA strand below; open places are dashed outlines. Switching patient changes the grooves, reorders the rows and clears the picks ("Same tumor, different HLA types: choose again."). Note below the stage (verbatim): "Same tumor, different HLA types: a thought experiment. Each person's HLA molecules bind different peptides, so the predictions change."
  Step 3 ("Make and test"): a lipid particle with the mRNA coiled inside, an arrow, and a green dendritic cell touched by one blue T cell for each pick that worked (none if none did), then "{k} of {n} picks triggered T cells". The table keeps its order; each pick gains a result: a green check, a blue T cell and "T cells responded" ("Unexpected response" where the predicted fit was low), or a grey cross and "No response". Discs on the tree turn blue with a check, or grey with a cross. At the foot, dots compare "This game · ~1 in 3" with "Real trial · ~1 in 9" (25 of 230 targets, Rojas 2023). If the reader chose nothing, the four with the best predicted fit are used, and the figure says so. Note (computed, then verbatim): "{k} of your {n} picks triggered a T-cell response." "This game is kinder than reality. Here about one mutation in three works; in one pancreatic-cancer vaccine study, about one target in nine drew a T-cell response strong enough to detect directly in blood. That is why real vaccines carry up to 20 or 34 targets, not four."
  Step 4 ("Months later"): on the tree a blue edge runs from each working target to the branches it reaches, whose end cells are ringed in blue. In the tumor, a cleared branch leaves faint outlines of its cells, a few shrunken dying cells, blue killer T cells, and one T cell pressed against a dying cell, "receptor meets target on class I". Bare survivors, intact cells without class I pins, remain: two in Branch B, one in Branch C. A branch without a recognized target stays packed, keeps its class I, and divides at its edge. If no pick worked, all 60 cells stay and divide at the rim, with no T cells. Beside the tumor: the picks with "Targets all cells", "Targets B", "Targets C" or "No response", the outcome in words, and on desktop bars of the "Cancer cells left" in each branch. Outcome note (verbatim templates):
    - All branches covered: "Every cancer cell carried at least one target the T cells recognized."
    - Some covered: "T cells attacked the branches they could see. Branch {X} carried none of your successful targets, and grew back."
    - None covered: "None of your picks triggered T cells. In real trials, too, some patients' vaccines produce no detectable response."
  Then always, verbatim: "Even cells with a recognized target are not all killed: some stop displaying it, and some sit where T cells cannot work. Covering every branch helps; it does not guarantee a cure." The clinical status line follows.

  CONTROLS, under the stage. "Whose tumor?" (Patient 1 | Patient 2), active in step 2 and repeated as tabs above the grooves except on the phone; "Make & test", enabled in step 2 once a row is chosen; in steps 3 and 4 "Choose again" (back to step 2 with the same patient and picks) and "Reset" (step 1, Patient 1, no picks).

  LAYOUT. Desktop: tree above tumor on the left, bench on the right, all four steps. Tablet and phone: the tree on top; under it the tumor and table in step 1, grooves, table and mRNA in step 2, the vaccine flow and tested table in step 3, a larger tumor with the picks and outcome in step 4. On the phone the grooves stand in two rows of three, Mutation 1 or 2 is drawn seated in the first of them, and a line of text replaces the enlarged pair; results are shortened to "Responded" or "Unexpected" without the T cell in step 3, and to a check or cross beside each pick in step 4.

  ACCESSIBILITY. Rows are buttons (aria-pressed) reachable by Tab; selection count and results are announced in an ARIA live region. Under prefers-reduced-motion, rows change places at once.

  SCIENTIFIC GUARDRAILS. Show peptides as short strings (usually 8–10 letters; here 9), never whole proteins. A mutant peptide differs from the normal one in one letter, so only that letter or bead is red. Do not imply that one mutation equals one "drug". The mRNA reads as one strand carrying several segments in a row. Do not show the vaccine acting directly on cancer cells: the effect in step 4 is due to T cells. Branches are nested: every cell has the trunk mutations plus the mutations of exactly one branch. The game's ratio (about 1 in 3) always appears beside the real one (about 1 in 9).
steps:
  1. Read the tumor. Sequencing of tumor and normal DNA has found eight mutations that change a protein. Every cancer cell carries the three "trunk" mutations; the others belong to only one branch of the tumor's family tree.
  2. Choose up to four. Each row shows a mutant fragment's predicted binding to this patient's HLA molecules and whether it stands out: abundant protein, clearly different from the normal version.
  3. Make and test. Your picks are encoded together in mRNA and given as a vaccine. Some trigger T cells and some don't, often contrary to the predictions. This exercise follows MHC class I targets for killer T cells; real mRNA vaccines — including the pancreatic-cancer study cited here — encode targets for both killer and helper T cells.
  4. Months later. T cells attack the cancer cells that carry a target they recognize. Any branch without a recognized target can grow back.
alt: An interactive design game. A tumor of 60 cells is drawn with its family tree: a trunk with mutations 1–3, carried by every cell, splits into Branch B (mutations 4–6; 33 pink, striped cells) and Branch C (mutations 7–8; 27 violet, dotted cells). The reader chooses up to four of the eight mutant peptides for an mRNA vaccine, each scored for predicted binding to the patient's HLA grooves and for whether it stands out from normal. After vaccination, only some picks trigger T cells. These clear the branches that carry a recognized target, except for a few cells that escape because they display no MHC class I; a branch without a recognized target grows back. Switching to a patient with different HLA types changes the grooves and reorders the predictions, showing why each vaccine must be personal.
:::

Proof of concept came in 2017, in two papers published side by side: the Boston study, which vaccinated six melanoma patients with up to 20 neoantigens as synthetic peptides, and one from a BioNTech team in Mainz, Germany, which vaccinated 13 using RNA.[^16][^17] The vaccines produced T cells that recognized the mutated fragments, and several patients stayed free of relapse, but with no comparison group the vaccine's contribution could not be measured. One Mainz patient's cancer returned having lost {{b2m|B2M}}, the small protein subunit every MHC class I molecule needs ([Chapter 7](07-escape.html)), and with it all class I display.[^17]

:::deep-dive How the targets are chosen
**Finding the mutations.** Tumor and normal (germline) DNA are sequenced, and software compares millions of short reads, the individual stretches of sequence the instrument produces, to find changes present only in the tumor. Single-base substitutions are the most common; small insertions or deletions that shift the reading frame, called {{frameshift|frameshift mutations}}, are especially valuable, because they produce long stretches of new protein. The fraction of reads carrying each mutation, corrected for the share of normal cells in the sample and for how many copies of that stretch of DNA the cancer cells carry, estimates whether a mutation is clonal or subclonal.

**HLA typing.** The patient's HLA types are read from the same sequencing data. Most people carry two {{allele|alleles}}, or inherited versions, each of the HLA-A, -B and -C genes, so up to six class I types, plus several class II types. Each type binds a different range of peptides.

**Predicting binding.** Tools such as NetMHCpan and MHCflurry are neural networks trained on measured peptide–HLA binding affinities and on peptides isolated from cells' HLA molecules and identified by mass spectrometry. They are good at class I peptides, which are usually 8 to 10 amino acids long, and less reliable for the longer, more variable peptides bound by class II.

**Predicting recognition.** A displayed fragment is not necessarily recognized, so pipelines also weigh how strongly the tumor expresses the mutant protein and how different the fragment is from the normal peptide. Even so, many chosen targets draw no detectable response.

**Helper responses.** Besides the route of entry, the 2017 Boston team pointed to two other reasons why helper responses dominated: class II peptide-binding grooves are open at both ends and bind a wider variety of peptides, and the dendritic cells that cross-present are scarce ([Chapter 4](04-presentation.html)).[^16] The pancreatic RNA vaccines encoded neoantigens for both classes and drew strong killer-T-cell responses too.[^14]

**Why many targets also make escape harder.** When the Omicron variant changed the coronavirus's spike protein in late 2021, vaccine-induced antibodies and memory B cells recognized it much less well (memory B-cell recognition of its receptor-binding domain fell to 42% of the level for the original strain), yet vaccine-induced T-cell responses kept about 85% of their strength against it.[^45] The T-cell response is spread across many {{epitope|epitopes}}, the short fragments that individual T-cell receptors recognize, and no single set of mutations changes them all. The same holds for tumors, which is one reason they tend to escape a broad attack wholesale, by shutting down class I display ([Chapter 7](07-escape.html)).

**Number of targets.** The caps of 20 and 34 are practical design choices. Even pancreatic tumors, with relatively few mutations, yielded enough candidates for a vaccine in all but one of 19 patients whose tumors were analyzed.[^14]
:::

## The evidence so far

{{clinical-trial|Clinical trials}} of personalized vaccines have moved from single-arm studies, with no comparison group, to randomized trials. Mid-sized phase 2 trials look for signs of benefit. Large phase 3 trials, often blinded so that nobody knows who got what, decide whether a treatment works.

### Melanoma: a vaccine plus a checkpoint inhibitor

After surgery for high-risk melanoma, patients often receive a year of the PD-1 blocker pembrolizumab (Keytruda) as {{adjuvant-therapy|adjuvant therapy}}, treatment to destroy undetectable leftover cancer cells (unrelated to a vaccine's adjuvant).

The phase 2 trial KEYNOTE-942 randomly assigned 157 people with completely removed high-risk melanoma (stage IIIB–IV), two to one, to Moderna and Merck's vaccine plus pembrolizumab or to pembrolizumab alone. The trial was open-label, meaning that everyone knew who got the vaccine. After about two years, 22% of the vaccine group and 40% of the comparison group had relapsed or died. With so few patients the result was statistically borderline, and severe side effects were somewhat more common with the combination (25% versus 18%).[^18] At five years the gap had held, though the trial was too small to show a survival benefit.[^15]

The confirmatory phase 3 trial, INTerpath-001, enrolled a broader group: 1,137 people with completely removed stage IIB–IV melanoma, randomly assigned two to one to the vaccine or a placebo, both alongside pembrolizumab.[^19] In August 2026, the companies announced that at a pre-planned interim analysis it had met its main goal, longer recurrence-free survival (the time until the cancer comes back or the patient dies), and a key secondary one, longer survival free of distant metastases.[^2] The numbers, first presented in October 2026 and since published, showed 82% of patients given the vaccine alive without a recurrence at two years, versus 70% with pembrolizumab alone.[^49] Recurrence-free survival is a surrogate endpoint, and a longer time to relapse does not automatically mean a longer life (see [Chapter 8](08-checkpoints.html)); overall survival is still being followed.

No personalized neoantigen vaccine has been approved by the FDA or the European Medicines Agency. In November 2025, Russia authorized one, NeoOncovac, for clinical use in advanced melanoma, without publishing efficacy data.[^20]

:::deep-dive Reading the melanoma results
KEYNOTE-942's main measure was {{recurrence-free-survival|recurrence-free survival}}, the time until the cancer returns or the patient dies, compared between groups as a {{hazard-ratio|hazard ratio}} (both explained in [Chapter 8](08-checkpoints.html), along with why such surrogates can mislead).

In the first report, the hazard ratio was 0.56, with a 95% confidence interval (the range of values reasonably compatible with the data) from 0.31 to 1.02.[^18] Because the upper end just crosses 1.0, the data could not firmly rule out "no effect" by the usual 5% threshold (p = 0.053). At five years, the hazard ratio was 0.51 (0.29 to 0.89), which excludes 1.0, but these later analyses were labeled descriptive rather than formal tests. For overall survival the interval ran from 0.17 to 1.35: a favorable trend, not evidence of longer survival.[^15]

A hazard ratio of 0.5 does not mean half the patients are cured. Design matters too: KEYNOTE-942 was open-label (everyone knew who got the vaccine), and its comparison group had only 50 patients, so both chance and bias could have shaped the result. That is why the larger, blinded phase 3 trial matters.
:::

### Pancreatic cancer: a hard test

Pancreatic cancer is among the deadliest cancers, carries relatively few mutations, and almost never responds to checkpoint inhibitors alone. At Memorial Sloan Kettering Cancer Center in New York, 16 patients received BioNTech and Genentech's vaccine after surgery, with the checkpoint inhibitor atezolizumab (Tecentriq), which blocks PD-L1, and then chemotherapy. Half made strong new T-cell responses; most of them had not relapsed at the time of analysis, while non-responders relapsed after a median of 13.4 months.[^14] At a median follow-up of about three years, the vaccine-induced T-cell clones had an estimated average lifespan of 7.7 years. In two responders whose returning tumors were sequenced, the cancer had lost cell lineages carrying the vaccine's targets, evidence of selection under immune pressure.[^21]

Comparing responders with non-responders is not the same as comparing vaccine with no vaccine. Responders might have had stronger immune systems, though both groups responded equally well to a COVID-19 mRNA vaccine, which argues against that.[^14] A randomized trial of 260 patients, IMCODE003, was under way as of early October 2026, but it tests the vaccine plus a checkpoint inhibitor and chemotherapy against chemotherapy alone,[^47] so a positive result would not separate the vaccine's effect from the checkpoint inhibitor's.

### Setbacks, and an off-the-shelf idea

In August 2026, BioNTech stopped a randomized trial comparing its vaccine alone, without a checkpoint inhibitor, with watchful waiting after colorectal-cancer surgery. By the company's account, the trial had crossed a futility boundary (a pre-set interim threshold showing it was unlikely to succeed), and its monitors noted a numerical difference in overall survival between the two groups without saying which way; no data have been published.[^22]

Some mutations recur across thousands of patients, notably a handful in the {{oncogene|oncogene}} KRAS in pancreatic and colorectal cancers, so a vaccine against them could be made in advance (though each mutant peptide binds only some HLA types). In June 2026, the company developing one such vaccine, ELI-002 7P, reported that a randomized trial in 144 people after pancreatic-cancer surgery had missed its main goal, without releasing the overall numbers; subgroups it highlighted were chosen after the fact, which makes chance differences easy to mistake for real ones.[^23]

## Oncolytic viruses

Every vaccine so far, BCG aside, requires knowing the target in advance. An {{oncolytic-virus|oncolytic virus}}, literally a cancer-dissolving virus, avoids that requirement by turning the tumor into its own vaccine.

Healthy cells resist viruses with a type I {{interferon|interferon}} response ([Chapter 2](02-innate.html)): an infected cell shuts down protein synthesis and releases interferon, which puts neighboring cells into an antiviral state. Many cancer cells carry defects in this pathway. Engineers therefore delete the viral genes that counter it, so the attenuated (weakened) virus is shut down in healthy cells but still replicates in cancer cells whose interferon response is defective.[^24]

An infected cancer cell fills with new virus and lyses (bursts), releasing more virus, the tumor's own proteins (neoantigens included) and danger signals. Because antigen and danger signals are released together, this is {{immunogenic-cell-death|immunogenic cell death}}, a form of cell death that provokes an immune response. Dendritic cells need both; they carry the tumor proteins to a lymph node and prime T cells, which then circulate through the body. The result is {{in-situ-vaccination|in situ vaccination}}: vaccination performed inside the tumor, using whatever antigens it contains.[^24]

The first oncolytic virus licensed by the FDA and the European Medicines Agency, in 2015, was **talimogene laherparepvec (T-VEC; Imlygic)**, a herpes simplex (cold-sore) virus engineered to replicate in tumors and make {{gm-csf|GM-CSF}}, a signaling protein that attracts dendritic cells.[^25][^26] It is injected directly into melanoma lesions (tumor deposits) in the skin and lymph nodes.

In its pivotal trial, 16% of patients had a durable response, meaning their tumors shrank substantially and stayed that way for at least six months, versus 2% with GM-CSF injections alone.[^26] Of the injected lesions, 64% shrank by at least half. Uninjected lesions, whose shrinkage points to a systemic immune response, did so less often: 34% of those in the skin and lymph nodes and 15% of those in internal organs, a real but modest effect.[^27] Adding T-VEC to pembrolizumab improved neither progression-free nor overall survival in a 692-patient trial.[^28]

In August 2026, the FDA granted {{accelerated-approval|accelerated approval}} (provisional, pending proof of benefit) to a newer herpes-based virus, vusolimogene oderparepvec (RP1; Tudriqev), given with the anti-PD-1 checkpoint inhibitor nivolumab (Opdivo) for melanoma that had stopped responding to anti-PD-1 drugs. The FDA's analysis of RP1's single-arm trial, IGNYTE, counted only the 91 patients with at least one uninjected lesion, in whom an effect beyond the injected tumors could show; their overall {{objective-response-rate|response rate}} was 24%.[^29] The investigators' published report, covering all 140 patients enrolled, gives 33%.[^48]

:::figure ch11-oncolytic
title: A virus that turns a tumor into a vaccine
goal: After using this, the reader understands that an oncolytic virus multiplies in cancer cells whose interferon response is broken, lyses them, and releases tumor proteins and danger signals that let dendritic cells prime T cells, which then attack cancer cells elsewhere too, including, less reliably, tumors the virus never reached.
kind: simulation
stage: focus
spec: |
  PURPOSE. Show the two-step logic of oncolytic therapy: (1) selective killing by the virus, (2) an immune response that outreaches the virus. A five-step interactive simulation driven by a stepper with a Broken/Working interferon-response toggle.

  LAYOUT (desktop 1152×720, tablet 600×640, compact 328×716 on the Focus plate). A quiet map of three places and one large round lens. The lens keeps its place through all five steps; a dashed ring on the map, joined to it by two lines, marks the spot it magnifies. On desktop the map runs round the lens; on tablet and phone it stands above it.
  - LEFT: "Injected tumor" — a packed nest of 25 cancer cells with 12 healthy cells round it, in a patch of connective tissue.
  - TOP RIGHT: "Lymph node" — a bean with its capsule, holding 6 resting T-cell clones with distinct receptor shapes.
  - BELOW THE NODE: "Distant tumor", not injected — 12 cancer cells with 6 healthy cells round them, in its own patch of tissue.
  - VESSELS: the lymph vessel runs over the top from the injected tumor to the node; a short efferent lymph vessel leaves the node's hilum and opens into the blood vessel, which runs down the right and along the bottom, with a capillary loop to each tumor.
  - WORDS: each place's caption holds its name and what happened there in the step; a tumor's caption also holds its live count ("n / 25 cancer cells left", "n / 12 cancer cells left"; phone: "n / 12 left"). The lens's labels stand at its corners; on the phone the distant tumor's result in Step 5 stands there too, at the upper right. Stamps, top right: "Not to scale", "Time compressed" (phone: "Not to scale" only). Note at the foot: "Illustrative. Real events take days to weeks."; in Step 4 "Illustrative. Real matches: ~1 in 100,000 naive T cells." (tablet: without "Illustrative.").
  - Controls below the stage: 5-step ctx.ui.stepper (Back, dots, Next, Play all/Pause/Replay) and segmented control "Cancer cells’ interferon response: Broken (common) | Working".

  PARTS AND SIGNS. Cancer cells are purple, healthy cells beige, dendritic cells green, T cells blue; finished killers are a deeper blue and carry green granules. Virus: red, with spikes outside cells, a bare capsid inside them. A virion halted inside a cell is pale, with ⊣ beside it in the lens. Antiviral state: a thick dark edge just inside the cell's membrane. Interferon: a small bundle of rods in the hue of the cell that sent it. Tumor protein: a folded red body with a narrow or two-lobed knob set in it, the peptide a clone reads. Danger signals: clusters of yellow grains. T-cell receptor: a blue cup lined in orange, its hollow cut to the clone's shape; a ring marks the contact where a peptide fits it. Lysed cells are torn open with their contents spilled; cells killed by a T cell are shrunken and scalloped, with a nucleus in pieces.

  SEQUENCE ("Broken" interferon response, default):
  Step 1 (Inject): A syringe at the upper right edge of the injected tumor (right edge on tablet and phone) releases 15 virions into this tumor only (25/25, 12/12). Lens: the needle's end, virions, the first cancer cells and two healthy cells.
  Step 2 (Interferon vs multiply): The virus enters healthy and cancer cells on the side of the injection (counts stay 25/25, 12/12; no lysis yet). 12 cancer cells fill with virus; 3 healthy cells hold one halted virion each, and 3 more are in the antiviral state. Lens: a cancer cell with broken interferon packed with virus, beside a healthy cell that halts its virion (⊣) and releases interferon, with an arrow to a neighbor in the antiviral state.
  Step 3 (Lysis): 16 of 25 cancer cells lyse, from the injected side inward; 9 of 25 stay unreached on the far side, and spread stalls. Healthy cells survive. 3 immature dendritic cells stand among the burst cells. Lens: a burst cancer cell spilling virus, tumor proteins and danger signals, and a dendritic cell with a tumor protein in a vacuole.
  Step 4 (Prime & expand): The 3 dendritic cells are mature: 1 is in the lymph vessel, 2 are in the node, each docked to a T cell of a matching clone. Each of the 2 clones divides into 4 killers, 8 in all; the 4 other clones stay resting. Lens: a dendritic cell cross-presents a tumor peptide on MHC class I to the receptor that fits it, B7 meets CD28 beside that contact, and a T cell with a round receptor hollow finds no fit.
  Step 5 (Patrol & kill): The 8 killers have left the node by efferent lymph and blood: 5 to the injected tumor (4 on dying cancer cells → 5/25 left; 1 squeezing out of the capillary) and 3 to the distant tumor (no virus; 3 kills → 9/12 left, modest effect). The 3 dendritic cells and 4 resting clones remain in the node. Lens: at the distant tumor, a killer whose receptor holds a tumor peptide on a dying cancer cell, and a healthy cell whose pale self peptides do not fit.

  SEQUENCE ("Working" interferon response): Step 1 is the same. Step 2: 8 cancer cells also halt the virus (⊣ in the lens), take on the thick edge and release interferon; only 2 fill with virus. Step 3: those 2 of 25 lyse (23/25 left) and 1 dendritic cell comes. Step 4: 1 clone is primed and divides into 3 killers; 5 clones stay resting. Step 5: 1 killer kills one cancer cell on the rim of the injected tumor (22/25 left; shown in the lens), 2 are still in the blood, and none reaches the distant tumor (12/12 untouched). Steps 2–5 show the Working caption: "If the cancer cells’ interferon response still works, they shut the virus down too: little lysis, few released proteins, and only a weak T-cell response."

  FINAL NOTE (shown under the stage once Step 5 is reached): "In the trial behind T-VEC’s approval, about two-thirds of injected lesions shrank by at least half, as did about a third of uninjected lesions in the skin and lymph nodes and about one in seven tumors in internal organs. Many patients do not respond at all. Source: OPTiM trial, Andtbacka et al. 2015, 2016."

  ACCESSIBILITY. Captions go to an ARIA live region. All controls keyboard-operable; entities named via namer(). Animation pauses off-screen and snaps to end states under reduced motion.

  SCIENTIFIC GUARDRAILS. Healthy cells are not invulnerable to entry; they are protected because they detect the virus and shut it down intracellularly. Dendritic cells do not kill; they carry and cross-present tumor peptides on MHC class I after sensing danger signals locally. T cells kill cancer cells displaying tumor peptides on MHC class I, not because they "see the virus". The distant tumor must contain no virus at any point. Do not show 100% clearance in either tumor.
steps:
  1. An engineered virus is injected into one tumor. Viruses are far smaller than cells and are drawn enlarged here.
  2. Healthy cells detect the virus, shut it down and release interferon, which puts their neighbors into an antiviral state. Many cancer cells have lost this interferon response, so the virus replicates inside them.
  3. Infected cancer cells lyse (burst), releasing new viruses along with the tumor's own proteins and danger signals. This immunogenic cell death lets the tumor act as its own vaccine.
  4. Dendritic cells take up the tumor proteins and carry them to a lymph node, where T cells that recognize them are primed and multiply.
  5. The new T cells patrol the body. They attack cancer cells in the injected tumor and, less often, in a distant tumor the virus never reached.
alt: A map of an injected tumor, a lymph node and a distant tumor, joined by lymph and blood vessels, with a round lens that magnifies one spot of it in each of five steps. Virus injected into the first tumor is halted inside healthy cells, which release interferon, but multiplies in cancer cells that lack this response; 16 of the 25 burst, spilling virus, tumor proteins and danger signals. Dendritic cells carry the proteins to the lymph node, where two T-cell clones whose receptors fit divide into eight killers; these travel in the blood and kill 4 of the 9 remaining cancer cells in the injected tumor and 3 of 12 in the distant tumor, which the virus never reached. If the cancer cells' interferon response works, only 2 cancer cells burst, three killers form, and they kill one cancer cell in the injected tumor and none in the distant one.
:::

:::deep-dive Building a better virus
T-VEC is herpes simplex virus type 1 with three changes.[^24][^26]

- **Delete ICP34.5.** This viral gene lets herpes override PKR, an interferon-induced sensor that halts protein synthesis when a cell detects a virus. Without it, the virus stalls in healthy cells but can still replicate in many cancer cells, where this defense is often weak or missing.
- **Delete ICP47.** Herpes normally makes ICP47 to block {{tap-transporter|TAP}}, the transporter that supplies peptides for loading onto MHC class I. Without it, infected cells keep presenting peptides on class I, so killer T cells can still recognize them.
- **Add GM-CSF.** Infected cells secrete this cytokine, which attracts dendritic cells and helps them mature; in situ vaccination depends on these cells.

Oncolytic viruses have also been built from adenoviruses, poxviruses and reoviruses, among others.[^24] By contrast, the enterovirus Rigvir was not genetically engineered; it was registered in Latvia in 2004[^30] and withdrawn from sale there in 2019 after tests found less virus in samples than its maker declared.[^31]

The main design problem is the immune response to the virus. Inflammation against the virus supplies the danger signals that alert the immune system to the dying tumor cells. But the same immunity clears the virus, sometimes before it has spread far, and antibodies against it, which many patients already carry from past cold sores and which each dose raises further, can neutralize it. An effective oncolytic virus must replicate fast enough to kill tumor cells and provoke just enough immune response to turn that killing into a vaccine.
:::

## Where things stand

So far, therapeutic vaccines seem to work best when the target is foreign, the adjuvant strong, the disease small and the brakes released, which is why they are paired with checkpoint inhibitors: the vaccine primes T cells, and the checkpoint inhibitor keeps PD-1 from inhibiting them. Status as of October 2026:

| Approach | Status |
|---|---|
| HPV and hepatitis B vaccines | Proven; standard |
| BCG (bladder) | Standard; not tumor-specific |
| Sipuleucel-T (prostate) | Approved 2010; modest gain |
| T-VEC, RP1 (melanoma) | Approved (RP1 provisionally); help a minority |
| Personal mRNA + anti-PD-1 (melanoma) | Promising: phase 2 borderline but durable; phase 3 positive, fewer recurrences; not approved in US or EU |
| Personal mRNA + anti-PD-L1 + chemo (pancreas) | Small, no comparison group; randomized trial under way |
| Personal mRNA alone (colorectal); KRAS vaccine | Setbacks in 2026 |

Tumors also evolve: the pancreatic tumors that came back had lost the targeted cell lineages, and a relapsed melanoma in the 2017 Mainz study had lost its MHC class I display. Every successful immunotherapy selects for the cancer cells that can escape it.

For more than a century, doctors tried to show the immune system what cancer looks like. The clearest successes, the HPV and hepatitis B vaccines, instead show it a foreign viral protein before infection. Newer therapeutic approaches show it mutant proteins to which it is not tolerant, or a tumor's proteins released with danger signals by a virus bursting its cells. Why tumors still escape, and how combined treatments might prevent it, is the subject of the final chapter.

:::quiz
Q: Why is the HPV vaccine given to 9- to 14-year-olds rather than to women who already carry the virus?
- [ ] Younger people's immune systems respond more strongly, and that alone explains the timing — Young adolescents do make strong antibody responses, but that is not why the vaccine fails in people already infected.
- [x] Its antibodies block virus before it enters cells, not virus already inside — A trial in women already carrying HPV found no faster clearance after vaccination, so the vaccine must come before exposure.
- [ ] Adult cervical cells cannot be infected by the types in the vaccine — Adults can be and often are infected by these types; persistent infection is what leads to cancer later in life.

Q: A personalized vaccine encodes up to 34 neoantigens rather than only the single best-scoring one. Why?
- [ ] Each neoantigen must be carried to a different lymph node to prime T cells — They are encoded one after another on one mRNA and travel together.
- [x] Predictions are unreliable and tumors are heterogeneous, so many targets raise the odds — In the pancreatic study, only about 1 in 9 chosen neoantigens drew a detectable T-cell response; several targets, ideally clonal ones present in every cancer cell, also make it harder for one branch of the tumor to escape.
- [ ] More neoantigens strengthen the vaccine's adjuvant effect on the innate immune system — That effect comes mainly from the mRNA and its lipid packaging, not from the number of targets.

Q: An oncolytic virus is injected into one melanoma deposit, and a distant tumor that was never injected shrinks. What is the most likely explanation?
- [ ] The virus spread through the bloodstream and infected the distant tumor directly — Possible in principle, but distant shrinkage is attributed mainly to the immune response; the virus is injected locally and largely cleared.
- [x] Dying infected cancer cells helped prime T cells that found the distant tumor — This is in situ vaccination: their proteins and danger signals let dendritic cells prime T cells, which patrol the whole body.
- [ ] Healthy cells near the injection were reprogrammed to attack the cancer — Healthy cells mostly shut the virus down.

Q: Which statement best describes personalized mRNA cancer vaccines as of 2026?
- [ ] Approved in the US and Europe after a successful phase 3 trial in melanoma — Neither the FDA nor the European Medicines Agency had approved one, although a phase 3 trial had shown fewer recurrences after melanoma surgery.
- [x] Promising in phase 2, positive in phase 3; not approved — The randomized phase 2 was borderline but held at five years; in phase 3, 82% of patients were alive without a recurrence at two years, versus 70% with pembrolizumab alone; whether the vaccine lengthens life is not yet known, and none is approved in the US or Europe.
- [ ] Abandoned in 2026 after the trial in colorectal cancer was stopped for futility — One trial of the vaccine given alone was stopped, but trials combining vaccines with checkpoint inhibitors continue.
:::

:::takeaways
- "Cancer vaccine" means two different things: **preventive** vaccines against cancer-causing viruses, proven at population scale, and **therapeutic** vaccines against an existing tumor, still mostly experimental.
- Offering HPV vaccination at 12–13 has cut cervical cancer among women in their twenties by 87% in England; Scotland recorded no cases in women vaccinated at that age, and in Sweden vaccination before 17 was linked to an 88% lower rate. It works best before exposure, because its antibodies block infection but cannot clear it. Vaccinating newborns against hepatitis B has cut liver cancer in Taiwan's young people by roughly 60–75%.
- Older therapeutic vaccines often failed on several counts at once: targets the immune system tolerates, weak adjuvants, large late-stage tumors and active brakes. Modern designs try to fix all four together; whether that is enough is still being tested.
- Personalized neoantigen vaccines start from a tumor's mutations, predict which will be displayed on the patient's own HLA molecules, and encode up to 34 of them (Moderna and Merck's vaccine) or 20 (BioNTech and Genentech's) in mRNA. Predictions are imperfect and many targets draw no detectable T-cell response, so vaccines carry many and favor clonal mutations, found in every cancer cell.
- In a small, open-label trial in high-risk melanoma, 22% of patients given a personalized mRNA vaccine plus pembrolizumab relapsed or died within about two years, versus 40% with pembrolizumab alone; the result was borderline but held at five years. In a 1,137-patient phase 3 trial reported in October 2026, 82% were alive without a recurrence at two years, versus 70% with pembrolizumab alone. Whether the vaccine lengthens life is not yet known, and no such vaccine is approved in the US or Europe.
- Oncolytic viruses replicate in cancer cells whose interferon defenses are defective, and turn the tumor into its own vaccine (in situ vaccination); T-VEC and the provisionally approved RP1 help a minority of patients.
:::

## Glossary
- hpv | HPV (human papillomavirus) | A very common virus spread by intimate skin contact. Most infections clear on their own, but persistent infection with high-risk types can cause cervical, anal, throat and other cancers.
- mrna | mRNA (messenger RNA) | A working copy of a gene that the cell's ribosomes translate into a protein. mRNA vaccines deliver such instructions so the body's own cells make the target protein.
- vaccine | Vaccine | A preparation that shows the immune system a target, activating and expanding the B and T cells whose receptors recognize it and leaving memory cells behind.
- b-cell | B cell | An immune cell whose receptor recognizes intact molecules; when activated, it can differentiate into a plasma cell that secretes antibodies.
- t-cell | T cell | An immune cell whose receptor recognizes peptides (protein fragments) presented on MHC molecules; killer T cells destroy infected or cancerous cells, helper T cells coordinate.
- clonal-expansion | Clonal expansion | The rapid multiplication of the few immune cells whose receptors recognize a target, producing a large clone of identical cells.
- memory-cell | Memory cell | A long-lived B or T cell left behind after an immune response, ready to respond faster and more strongly the next time.
- preventive-vaccine | Preventive vaccine | A vaccine given before exposure to stop an infection or disease from starting. Against cancer, these target cancer-causing viruses such as HPV and hepatitis B.
- antibody | Antibody | A Y-shaped protein secreted by B cells (plasma cells) that binds a specific target, for example neutralizing a virus by covering the parts it needs to enter cells.
- therapeutic-vaccine | Therapeutic vaccine | A vaccine given to someone who already has a disease, to strengthen the immune attack on it, for example on an existing tumor.
- tumor-suppressor | Tumor suppressor | A gene whose protein restrains cell division or triggers DNA repair or apoptosis (programmed cell death) when something goes wrong; losing it removes a safeguard against cancer.
- virus-like-particle | Virus-like particle (VLP) | An empty viral shell (capsid) assembled from a virus's coat protein. It looks like the virus to the immune system but contains no genetic material, so it cannot infect.
- hbv | Hepatitis B virus (HBV) | A virus that infects the liver. Lifelong infection, often acquired at birth, can lead to scarring (cirrhosis) and liver cancer.
- tolerance | Tolerance | The immune system's learned unresponsiveness to the body's own molecules, created largely by deleting or restraining self-reactive T and B cells.
- peptide | Peptide | A short chain of amino acids, such as the protein fragments presented on MHC molecules.
- adjuvant | Adjuvant | An ingredient added to a vaccine to trigger innate danger signals, so that antigen-presenting cells fully activate T and B cells.
- dendritic-cell | Dendritic cell | An immune cell that samples tissues and carries what it collects to a lymph node, where it presents peptides from that material to T cells.
- costimulation | Costimulation (signal 2) | A confirming signal, such as CD28 binding B7, that a T cell needs in addition to recognizing its target before it will activate.
- metastasis | Metastasis | The spread of cancer cells from the original tumor to other parts of the body, and the new tumors they form there.
- tumor-microenvironment | Tumor microenvironment | Everything surrounding the cancer cells inside a tumor: blood vessels, stromal (support) cells, immune cells and signaling molecules, often arranged in ways that suppress immunity.
- pd-l1 | PD-L1 | A protein on many tumor and immune cells that binds the PD-1 brake on T cells and inhibits them.
- pd-1 | PD-1 | An inhibitory ("brake") receptor on activated T cells; when bound by PD-L1 it dampens T-cell activity. Blocked by checkpoint-inhibitor drugs.
- exhaustion | T-cell exhaustion | A dysfunctional state that T cells enter after prolonged stimulation, in which they kill and multiply poorly.
- antigen | Antigen | Any molecule, or part of one, that the immune system can specifically recognize.
- cytokine | Cytokine | A small signaling protein that immune cells use to communicate, attract other cells and change each other's behavior.
- bcg | BCG (bacillus Calmette–Guérin) | A weakened relative of the tuberculosis bacterium, used as a TB vaccine and, instilled into the bladder, as a treatment for early bladder cancer.
- mutation | Mutation | A change in the DNA sequence; some alter the protein a gene encodes.
- mhc-class-i | MHC class I | The molecule on nearly every cell that presents peptides from proteins made inside the cell, for inspection by CD8 killer T cells; nicknamed the "shop window".
- neoantigen | Neoantigen | A new peptide created by a tumor mutation and presented on MHC, which the immune system can recognize as foreign.
- sequencing | Sequencing | Reading the order of nucleotides (the "letters", or bases) in DNA or RNA. Comparing a tumor's sequence with a normal sample reveals the tumor's mutations.
- hla | HLA (human leukocyte antigen) | The human versions of MHC molecules. People inherit different HLA types, which determine which peptides their cells can present.
- clonal-neoantigen | Clonal (vs subclonal) neoantigen | A clonal neoantigen comes from a mutation present in every cancer cell, the trunk of the tumor's family tree; a subclonal one is found only in some branches.
- lipid-nanoparticle | Lipid nanoparticle (LNP) | A tiny particle made of lipids that encloses and protects mRNA and helps it enter cells; it also triggers innate danger signals.
- checkpoint-inhibitor | Checkpoint inhibitor | A drug, usually an antibody, that blocks an inhibitory immune checkpoint (a "brake") such as PD-1, its ligand PD-L1, or CTLA-4, so that T cells stay active.
- cd8-t-cell | Killer T cell (CD8 T cell) | A T cell that recognizes peptides on MHC class I and kills infected or cancerous cells.
- b2m | Beta-2-microglobulin (B2M) | A small protein that forms an essential part of every MHC class I molecule. Cells that lose it cannot present peptides to killer T cells.
- clinical-trial | Clinical trial | A study that tests a treatment in people, usually in phases: small safety studies (phase 1), mid-sized studies looking for benefit (phase 2), and large, often randomized and placebo-controlled studies that decide whether it works (phase 3).
- adjuvant-therapy | Adjuvant therapy | In cancer medicine, treatment given after surgery to destroy undetectable leftover cancer cells and prevent relapse. Not the same as an immunological adjuvant.
- hazard-ratio | Hazard ratio | A comparison of how fast events such as relapse or death occur in two groups over time. 1.0 means no difference; 0.5 means events happen at half the rate.
- recurrence-free-survival | Recurrence-free survival | The time from the start of treatment until the cancer comes back or the patient dies, whichever comes first.
- oncogene | Oncogene | A mutated gene that keeps driving cell division; KRAS is a common example.
- oncolytic-virus | Oncolytic virus | A virus, often genetically engineered, that preferentially infects and kills cancer cells and, by doing so, stimulates an immune response against the tumor.
- interferon | Interferon | A family of signaling proteins that cells release when infected; they put neighboring cells into an antiviral state and activate immune cells.
- in-situ-vaccination | In situ vaccination | Turning a tumor into its own vaccine by killing cancer cells in place in an inflammatory way, so the immune system learns from whatever antigens the tumor contains.
- gm-csf | GM-CSF | Granulocyte-macrophage colony-stimulating factor, a cytokine that recruits and matures dendritic cells; some vaccines and oncolytic viruses carry its gene.
- accelerated-approval | Accelerated approval | An FDA pathway that approves a drug on early evidence, such as tumor shrinkage, on condition that later trials confirm a real clinical benefit.

## Sources
1. Palmer TJ, Kavanagh K, Cuschieri K, et al. Invasive cervical cancer incidence following bivalent human papillomavirus vaccination: a population-based observational study of age at immunization, dose, and deprivation. *J Natl Cancer Inst* 2024;116(6):857-865. doi:10.1093/jnci/djad263
2. Merck & Co., Inc. and Moderna, Inc. Merck and Moderna announce phase 3 INTerpath-001 trial of intismeran autogene plus KEYTRUDA met endpoints of recurrence-free survival (RFS) and distant metastasis-free survival (DMFS) in patients with completely resected stage IIB–IV melanoma. Press release, August 19, 2026. https://www.merck.com/news/merck-and-moderna-announce-phase-3-interpath-001-trial-of-intismeran-autogene-plus-keytruda-met-endpoints-of-recurrence-free-survival-rfs-and-distant-metastasis-free-survival-dmfs-in-patient/ ; and Moderna, Inc. Moderna announces late-breaking data to be presented at ESMO Congress 2026 (INTerpath-001, LBA1, October 24, 2026). Press release, September 21, 2026.
3. de Martel C, Georges D, Bray F, Ferlay J, Clifford GM. Global burden of cancer attributable to infections in 2018: a worldwide incidence analysis. *Lancet Glob Health* 2020;8(2):e180-e190. doi:10.1016/S2214-109X(19)30488-7
4. World Health Organization. Human papillomavirus vaccines: WHO position paper, December 2022. *Wkly Epidemiol Rec* 2022;97(50):645-672. https://www.who.int/publications/i/item/who-wer9750-645-672
5. Hildesheim A, Herrero R, Wacholder S, et al. Effect of human papillomavirus 16/18 L1 viruslike particle vaccine among young women with preexisting infection: a randomized trial. *JAMA* 2007;298(7):743-753. doi:10.1001/jama.298.7.743
6. Lei J, Ploner A, Elfström KM, et al. HPV vaccination and the risk of invasive cervical cancer. *N Engl J Med* 2020;383(14):1340-1348. doi:10.1056/NEJMoa1917338
7. Falcaro M, Castañon A, Ndlela B, et al. The effects of the national HPV vaccination programme in England, UK, on cervical cancer and grade 3 cervical intraepithelial neoplasia incidence: a register-based observational study. *Lancet* 2021;398(10316):2084-2092. doi:10.1016/S0140-6736(21)02178-4
8. Wang HH, Sun SL, Jau RC, et al. Risk of HBV infection among male and female first-time blood donors born before and after the July 1986 HBV vaccination program in Taiwan. *BMC Public Health* 2021;21:1831. doi:10.1186/s12889-021-11846-x
9. Chang MH, You SL, Chen CJ, et al. Long-term effects of hepatitis B immunization of infants in preventing liver cancer. *Gastroenterology* 2016;151(3):472-480.e1. doi:10.1053/j.gastro.2016.05.048
10. Rosenberg SA, Yang JC, Restifo NP. Cancer immunotherapy: moving beyond current vaccines. *Nat Med* 2004;10(9):909-915. doi:10.1038/nm1100
11. Vansteenkiste JF, Cho BC, Vanakesa T, et al. Efficacy of the MAGE-A3 cancer immunotherapeutic as adjuvant therapy in patients with resected MAGE-A3-positive non-small-cell lung cancer (MAGRIT): a randomised, double-blind, placebo-controlled, phase 3 trial. *Lancet Oncol* 2016;17(6):822-835. doi:10.1016/S1470-2045(16)00099-1
12. Kantoff PW, Higano CS, Shore ND, et al. Sipuleucel-T immunotherapy for castration-resistant prostate cancer. *N Engl J Med* 2010;363(5):411-422. doi:10.1056/NEJMoa1001294
13. Gontero P, Birtle A, Capoun O, et al. European Association of Urology guidelines on non-muscle-invasive bladder cancer (TaT1 and carcinoma in situ): a summary of the 2024 guidelines update. *Eur Urol* 2024;86(6):531-549. doi:10.1016/j.eururo.2024.07.027
14. Rojas LA, Sethna Z, Soares KC, et al. Personalized RNA neoantigen vaccines stimulate T cells in pancreatic cancer. *Nature* 2023;618(7963):144-150. doi:10.1038/s41586-023-06063-y
15. Khattak A, Carlino MS, Meniawy T, et al. Intismeran autogene plus pembrolizumab versus pembrolizumab alone in high-risk resected melanoma: 5-year update of the randomized phase IIb KEYNOTE-942 study. *J Clin Oncol* 2026;44(26):2482-2489. doi:10.1200/JCO-26-00835
16. Ott PA, Hu Z, Keskin DB, et al. An immunogenic personal neoantigen vaccine for patients with melanoma. *Nature* 2017;547(7662):217-221. doi:10.1038/nature22991
17. Sahin U, Derhovanessian E, Miller M, et al. Personalized RNA mutanome vaccines mobilize poly-specific therapeutic immunity against cancer. *Nature* 2017;547(7662):222-226. doi:10.1038/nature23003
18. Weber JS, Carlino MS, Khattak A, et al. Individualised neoantigen therapy mRNA-4157 (V940) plus pembrolizumab versus pembrolizumab monotherapy in resected melanoma (KEYNOTE-942): a randomised, phase 2b study. *Lancet* 2024;403(10427):632-644. doi:10.1016/S0140-6736(23)02268-7
19. ClinicalTrials.gov. A clinical study of intismeran autogene (V940) plus pembrolizumab in people with high-risk melanoma (INTerpath-001). NCT05933577. https://clinicaltrials.gov/study/NCT05933577
20. National Medical Research Radiological Centre, Ministry of Health of the Russian Federation. For the first time in the world, approval has been granted for the use of a personalized mRNA vaccine (NeoOncovac). News release, November 21, 2025. https://new.nmicr.ru/en/news/for-the-first-time-in-the-world-approval-has-been-granted-for-the-use-of-a-personalized-mrna-vaccine/
21. Sethna Z, Guasp P, Reiche C, et al. RNA neoantigen vaccines prime long-lived CD8+ T cells in pancreatic cancer. *Nature* 2025;639(8056):1042-1051. doi:10.1038/s41586-024-08508-4
22. BioNTech SE. BioNTech provides update on phase 2 clinical trial of autogene cevumeran in resected colorectal cancer (BNT122-01, NCT04486378). Company statement, August 28, 2026. https://www.biontech.com/int/en/home/mediaroom/news/statements/2026/08/BioNTech-Provides-Update-on-Phase-2-Clinical-Trial-of-Autogene-Cevumeran-in-Resected-Colorectal-Cancer.html
23. Elicio Therapeutics. Elicio Therapeutics reports results from phase 2 AMPLIFY-7P study and outlines refined phase 3 development strategy for ELI-002 7P in adjuvant pancreatic cancer. Press release, June 15, 2026. https://elicio.com/press_releases/elicio-therapeutics-reports-results-from-phase-2-amplify-7p-study-and-outlines-refined-phase-3-development-strategy-for-eli-002-7p-in-adjuvant-pancreatic-cancer/
24. Kaufman HL, Kohlhapp FJ, Zloza A. Oncolytic viruses: a new class of immunotherapy drugs. *Nat Rev Drug Discov* 2015;14(9):642-662. doi:10.1038/nrd4663
25. Imlygic (talimogene laherparepvec) regulatory records: US prescribing information (initial US approval 2015), https://www.fda.gov/media/94129/download ; and European Medicines Agency, Imlygic European public assessment report (EU authorization 16 December 2015), https://www.ema.europa.eu/en/medicines/human/EPAR/imlygic
26. Andtbacka RHI, Kaufman HL, Collichio F, et al. Talimogene laherparepvec improves durable response rate in patients with advanced melanoma. *J Clin Oncol* 2015;33(25):2780-2788. doi:10.1200/JCO.2014.58.3377
27. Andtbacka RHI, Ross M, Puzanov I, et al. Patterns of clinical response with talimogene laherparepvec (T-VEC) in patients with melanoma treated in the OPTiM phase III clinical trial. *Ann Surg Oncol* 2016;23(13):4169-4177. doi:10.1245/s10434-016-5286-0
28. Chesney JA, Ribas A, Long GV, et al. Randomized, double-blind, placebo-controlled, global phase III trial of talimogene laherparepvec combined with pembrolizumab for advanced melanoma. *J Clin Oncol* 2023;41(3):528-540. doi:10.1200/JCO.22.00343
29. US Food and Drug Administration. FDA grants accelerated approval to vusolimogene oderparepvec-wtpg in combination with nivolumab for melanoma. August 6, 2026. https://www.fda.gov/drugs/resources-information-approved-drugs/fda-grants-accelerated-approval-vusolimogene-oderparepvec-wtpg-combination-nivolumab-melanoma (brand name Tudriqev; objective response rate 24.2%, 95% CI 15.8–34.3, in the 91 of 140 enrolled patients with at least one noninjected lesion; median duration of response 14.1 months)
30. Piwoni K, Jaeckel G, Rasa A, Alberts P. 4-Week repeated dose rat GLP toxicity study of oncolytic ECHO-7 virus Rigvir administered intramuscularly with a 4-week recovery period. *Toxicol Rep* 2021;8:230-238. doi:10.1016/j.toxrep.2021.01.009
31. LSM (Latvian Public Broadcasting). Calls for official probe over Rigvir cancer treatment scandal. April 3, 2019. https://eng.lsm.lv/article/society/health/calls-for-official-probe-over-rigvir-cancer-treatment-scandal.a314845/
32. Kenter GG, Welters MJP, Valentijn ARPM, et al. Vaccination against HPV-16 oncoproteins for vulvar intraepithelial neoplasia. *N Engl J Med* 2009;361:1838–1847. doi:10.1056/NEJMoa0810097 (20 women vaccinated; at 12 months, clinical responses in 15 of 19 and complete regression in 9 of 19)
33. US Food and Drug Administration. PAPZIMEOS (zopapogene imadenovec-drba) prescribing information and approval record, approved 14 August 2025 for the treatment of adults with recurrent respiratory papillomatosis. https://www.fda.gov/vaccines-blood-biologics/papzimeos (non-replicating adenoviral vector expressing a fusion antigen from HPV types 6 and 11; in study PRGN-2012-201, NCT04724980, 18 of 35 patients at the pivotal dose needed no surgery in the 12 months after treatment, 51%, 95% CI 34–69%)
34. Schiller J, Lowy D. Explanations for the high potency of HPV prophylactic vaccines. *Vaccine* 2018;36:4768–4773. doi:10.1016/j.vaccine.2017.12.079 (the particles self-assemble from 360 copies of L1, arranged as 72 pentamers)
35. Kreimer AR, Sampson JN, Porras C, et al. Evaluation of durability of a single dose of the bivalent HPV vaccine: the CVT trial. *J Natl Cancer Inst* 2020;112:1038–1046. doi:10.1093/jnci/djaa011 (single-dose efficacy against HPV16/18 infection 82%, 95% CI 40–97%, about 11 years after vaccination; dose groups were not randomly assigned)
36. Buffen K, Oosting M, Quintin J, et al. Autophagy controls BCG-induced trained immunity and the response to intravesical BCG therapy for bladder cancer. *PLoS Pathog* 2014;10:e1004485. doi:10.1371/journal.ppat.1004485 (an association between an *ATG2B* variant and progression or recurrence after BCG, not proof of a causal mechanism)
37. van Puffelen JH, Keating ST, Oosterwijk E, et al. Trained immunity as a molecular mechanism for BCG immunotherapy in bladder cancer. *Nat Rev Urol* 2020;17:513–525. doi:10.1038/s41585-020-0346-4
38. Marrack P, McKee AS, Munks MW. Towards an understanding of the adjuvant action of aluminium. *Nat Rev Immunol* 2009;9:287–293. doi:10.1038/nri2510
39. Gérard C, Baudson N, Ory T, Louahed J. Tumor mouse model confirms MAGE-A3 cancer immunotherapeutic as an efficient inducer of long-lasting anti-tumoral responses. *PLoS One* 2014;9:e94883. doi:10.1371/journal.pone.0094883 (MAGRIT's AS15 immunostimulant contains monophosphoryl lipid A, the saponin QS-21, CpG 7909 and liposomes). On QS-21, a saponin from the bark of *Quillaja saponaria* that activates dendritic cells through lysosomal destabilization rather than a Toll-like receptor: Welsby I, Detienne S, N'Kuli F, et al. Lysosome-dependent activation of human dendritic cells by the vaccine adjuvant QS-21. *Front Immunol* 2017;7:663. doi:10.3389/fimmu.2016.00663
40. Beasley RP, Hwang LY, Lin CC, Chien CS. Hepatocellular carcinoma and hepatitis B virus: a prospective study of 22 707 men in Taiwan. *Lancet* 1981;2:1129–1133. doi:10.1016/s0140-6736(81)90585-7 (relative risk 223, 95% CI 28–1479; see also Koshiol J, Liu Z, O'Brien TR, Hildesheim A. Beasley's 1981 paper: the power of a well-designed cohort study to drive liver cancer research and prevention. *Cancer Epidemiol* 2018;53:195–199. doi:10.1016/j.canep.2018.01.007)
41. Karikó K, Buckstein M, Ni H, Weissman D. Suppression of RNA recognition by Toll-like receptors: the impact of nucleoside modification and the evolutionary origin of RNA. *Immunity* 2005;23:165–175. doi:10.1016/j.immuni.2005.06.008
42. Nance KD, Meier JL. Modifications in an emergency: the role of N1-methylpseudouridine in COVID-19 vaccines. *ACS Cent Sci* 2021;7:748–756. doi:10.1021/acscentsci.1c00197
43. Alameh MG, Tombácz I, Bettini E, et al. Lipid nanoparticles enhance the efficacy of mRNA and protein subunit vaccines by inducing robust T follicular helper cell and humoral responses. *Immunity* 2021;54:2877–2892.e7. doi:10.1016/j.immuni.2021.11.001
44. Kranz LM, Diken M, Haas H, et al. Systemic RNA delivery to dendritic cells exploits antiviral defence for cancer immunotherapy. *Nature* 2016;534:396–401. doi:10.1038/nature18300 (intravenous RNA–lipoplex particles are taken up and expressed by dendritic cells and macrophages in lymphoid compartments, including the spleen, and trigger interferon-α release)
45. Tarke A, Coelho CH, Zhang Z, et al. SARS-CoV-2 vaccination induces immunological T cell memory able to cross-recognize variants from Alpha to Omicron. *Cell* 2022;185:847–859.e11. doi:10.1016/j.cell.2022.01.015 (about six months after vaccination, memory CD4 and CD8 T-cell responses to Omicron spike kept on average 84% and 85% of their strength against the ancestral spike by AIM assay, while memory B-cell recognition of the Omicron receptor-binding domain fell to 0.42 of the ancestral level)
46. ClinicalTrials.gov. VERSATILE-003: phase 3 study of PDS0101 (Versamune HPV) and pembrolizumab in HPV16-positive recurrent or metastatic head and neck squamous cell carcinoma, NCT06790966; terminated, record updated 2 September 2026, 12 patients enrolled, reason given: "The study is being discontinued solely based on financial constraints and is not related to the safety of study participants, the investigational product, PDS0101, nor the conduct of the study." https://clinicaltrials.gov/study/NCT06790966 (sponsor-reported)
47. ClinicalTrials.gov. A study of the efficacy and safety of adjuvant autogene cevumeran plus atezolizumab and mFOLFIRINOX versus mFOLFIRINOX alone in participants with resected PDAC (IMCODE003). NCT05968326. https://clinicaltrials.gov/study/NCT05968326 (phase 2, open-label, randomized; 260 participants; active, not recruiting)
48. Wong MK, Milhem MM, Sacco JJ, et al. RP1 combined with nivolumab in advanced anti-PD-1-failed melanoma (IGNYTE). *J Clin Oncol* 2025;43(33):3589-3599. doi:10.1200/JCO-25-01346 (confirmed objective response rate 32.9%, 95% CI 25.2–41.3%, by independent central review in all 140 enrolled patients)
49. Long GV, Khattak MA, Gogas HJ, et al. Intismeran autogene plus pembrolizumab for resected stage IIB to IV melanoma. *N Engl J Med* 2026;395:2401–2411. doi:10.1056/NEJMoa2609762 (INTerpath-001; first presented at the ESMO Congress, October 2026)
