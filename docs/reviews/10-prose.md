# Chapter 10: Cell Therapies — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

### Verdict

Chapter 10 is an engaging, well-calibrated piece of science writing that uses the "living drug" concept to explain both the power and the hazards of engineered T cells without hype or condescension. Its prose is generally crisp and concrete, and the clinical cases illuminate mechanism rather than decorate the page. Legibility falters in a few local spots where product names arrive out of order, optional boxes hold explanations the main text needs, or clinical and regulatory shorthand goes unexplained.

### Scores

- **Clarity of language: 4/5** — Sentences are mostly direct and concrete, slowed mainly by one crowded manufacturing paragraph and a few cryptic clinical one-liners.
- **Register: 4/5** — Respectful, sober, and free of hype or dumbing down, slipping only into regulatory and trial jargon in summaries and `GO DEEPER` boxes.
- **Introduction of terms: 3/5** — Core CAR-T terms are glossed cleanly inline, but `HLA` returns from Chapter 4 without an `MHC` bridge, drug nicknames appear prematurely (`liso-cel` is never defined in main text), and several regulatory terms go unexplained.
- **Order and narrative flow: 3/5** — The living-drug arc progresses logically, but hidden box dependencies, an orphaned safety-switch aside, and misplaced label updates break local flow.

### Narrative

The chapter opens with the 2011 Penn leukemia case and builds a clear causal spine: unlike molecules, infused cells divide, persist, and cannot be recalled. From there it moves logically through receptor design, manufacturing logistics, blood-cancer outcomes, mechanism-driven toxicities, solid-tumor barriers, TIL and TCR-T alternatives, and three future bets. The thread slips in four spots: an experimental safety switch appears in the opening and vanishes; approved drug nicknames precede the trials table; the secondary-cancer warning depends on a chromosomal-insertion mechanism confined to collapsed boxes; and the solid-tumor section ends on two-marker logic without stating its catch in running text. No plain factual slips stood out.

### Most important to fix

1. **Product-name order and missing `liso-cel` introduction.** Remove premature nicknames from `Three weeks at best` and define `liso-cel` before or inside the `IN THE CLINIC` callout.
2. **The `MHC`-to-`HLA` jump in TCR-T therapy.** Remind the reader that HLA is human MHC and varies across people, and replace `HLA restriction` in the table.
3. **Hidden box dependencies and clinical jargon.** Bring the secondary-cancer insertion mechanism and the two-marker trade-off into main text, and gloss or simplify `pivotal`, `single-arm study`, and `accelerated terms`.

### Keep

Keep the "living drug" framing and ten-year callback to the opening patient, the Chapter 4 two-factor authentication analogy for second-generation CARs, the Emily Whitehead and MAGE-A3/titin cases, the TIL contrast ("Checkpoint drugs free T cells that are held back; TIL therapy expands T cells that are outnumbered"), the sober caveats ("response is not cure"), the comparison table, and the strong quiz, takeaways, and closing handoff.

## Findings

### C10-01 · high · order
**Where:** An antibody's aim, a T cell's trigger (`GO DEEPER` box: "The generations, and why "more" stopped helping"); Three weeks at best; Toxicity (`IN THE CLINIC` callout)
**Quote:** "the CD28 products for B-cell cancers (axicabtagene ciloleucel, brexucabtagene autoleucel) tend to produce higher peaks and more early toxicity."
**Quote:** "with medians of 31 days for axi-cel, 36 for liso-cel and 48 for tisa-cel (the short names of three approved products)."
**Quote:** "Approved uses have also grown: liso-cel gained marginal zone lymphoma, a slow-growing lymphoma, in December 2025"
**Problem:** Approved CAR-T drug names arrive in the wrong order and inconsistently across the chapter. Four long nonproprietary names appear in the first `GO DEEPER` box without their short forms; three short names (`axi-cel`, `liso-cel`, `tisa-cel`) then appear in `Three weeks at best` before `What the trials show` introduces any approved product. Worse, the trials table introduces `tisa-cel`, `axi-cel`, and `cilta-cel` (while tucking an unused `idecabtagene vicleucel` into parentheses) and omits `liso-cel` entirely, leaving a reader who skipped the collapsed box with no idea what `liso-cel` targets or treats when it returns in the always-visible `IN THE CLINIC` callout.
**Recommendation:** In `Three weeks at best`, state the range ("medians of 31 to 48 days across three approved products") without premature nicknames; introduce `liso-cel` briefly where it first matters in the main text (or in the trials table, dropping the parenthetical `idecabtagene vicleucel`); and pair full and short names consistently inside `GO DEEPER` boxes.

### C10-02 · high · term-not-introduced
**Where:** Two other ways to arm a T cell
**Quote:** "Being a TCR, it recognizes peptides held in an MHC molecule, usually MHC class I, so it can see proteins *inside* the cell."
**Quote:** "That is its advantage, and it comes with two costs. The receptor works only in people with a matching HLA type."
**Quote:** "in patients carrying a particular HLA type (written HLA-A*02) whose tumor makes MAGE-A4."
**Problem:** The chapter uses `MHC` throughout — including the sentence immediately before — then switches abruptly to `HLA type`, `HLA-A*02`, and (in the comparison table) `HLA restriction`, while alternating between `HLA` and `MHC` across rows of that same table. Because the reader last met `HLA` six chapters ago in Chapter 4, omitting a one-clause bridge leaves them unable to see why recognizing a peptide on MHC restricts a TCR-T therapy to patients with a specific HLA type, or what `HLA restriction` means.
**Recommendation:** Add a brief reminder linking `HLA` back to `MHC` and noting that HLA molecules vary from person to person, and replace `HLA restriction` in the comparison table with `Requires a matching HLA type`.
**Suggested wording:** "That is its advantage, and it comes with two costs. First, because human MHC molecules (called HLA, from Chapter 4) vary from person to person, the receptor works only in people with a matching HLA type."

### C10-03 · high · narrative
**Where:** Toxicity
**Quote:** "a boxed warning about secondary T-cell cancers: 22 reported cases against more than 27,000 doses given, with the CAR gene inside the malignant cells in three."
**Problem:** A reader who leaves the collapsed `GO DEEPER` boxes closed is never told why a CAR-T infusion could cause a T-cell cancer or why finding the CAR gene inside three of the 22 tumors is significant. The causal explanation — that inserting a gene into a chromosome at a semi-random site can occasionally disrupt a growth-control gene — exists only inside the optional box below (`"The secondary cancer question"`), and `"boxed warning"` is also left unglossed for readers unfamiliar with US FDA terminology.
**Recommendation:** Add one plain sentence in the main text explaining the chromosomal-insertion risk so the `"three"` finding makes sense on its own, and briefly gloss `"boxed warning"` as the FDA's strongest safety warning.
**Suggested wording:** "Since April 2024 the FDA has required approved CAR-T products in the US to carry its strongest safety warning (a boxed warning) about secondary T-cell cancers, because inserting the CAR gene into a T cell's chromosomes can in theory disrupt a growth-control gene. Out of more than 27,000 doses given, 22 such cancers were reported, with the CAR gene found inside the malignant cells in three."

### C10-04 · medium · term-not-introduced
**Where:** Toxicity; Two other ways to arm a T cell
**Quote:** "Severe cases run from about 1% to 11% with the approved adult products, and were far more common in the pivotal pediatric trial"
**Quote:** "In February 2024 the FDA approved lifileucel, a commercial TIL product, for melanoma after anti-PD-1 failure, on accelerated terms, based on a single-arm study in which 31.5% of 73 patients responded."
**Quote:** "Approved on accelerated terms in August 2024 and confirmed in June 2026, with the indication extended to children as young as 12"
**Problem:** Several clinical-trial and regulatory terms appear without explanation: `"pivotal"` (also used in the first `GO DEEPER` box), `"single-arm study"` (contrast the plain `"no comparison groups"` in a later box), `"accelerated terms"`, `"confirmed"`, and `"indication"`. A scientifically minded non-biologist can often guess the rough drift, but these unglossed terms slow reading and leave unclear what provisional FDA approval and later confirmation entail.
**Recommendation:** Replace or briefly gloss each term in plain language: `"the main pediatric trial that supported approval"`, `"provisional ('accelerated') approval"` (and `"converted to full approval"`), `"a study with no comparison group"`, and `"approved use"`.
**Suggested wording:** "In February 2024 the FDA gave provisional (accelerated) approval to lifileucel, a commercial TIL product, for melanoma that had progressed after anti-PD-1 treatment, based on a study with no comparison group in which 31.5% of 73 patients responded."

### C10-05 · medium · narrative
**Where:** Three bets on the future; Two other ways to arm a T cell
**Quote:** "none met the trial's definition of a dose-limiting toxicity (a side effect severe enough to stop the dose being raised). Enrollment stopped after the fifth patient."
**Quote:** "It was the first T-cell therapy of any kind licensed in the US for a solid tumor. Its European application was withdrawn during review in July 2025."
**Problem:** Both short closing sentences drop bare facts without saying why they happened, leaving the reader puzzled. Immediately after reporting strong responses and no dose-limiting toxicities in the in vivo myeloma trial, `"Enrollment stopped after the fifth patient."` sounds ominous, yet the reader cannot tell whether enrollment ended as planned, was halted for safety, or paused for commercial reasons; similarly, the withdrawn European application for lifileucel gives no reason and leaves its takeaway unclear.
**Recommendation:** Add a short clause in each spot stating the reason for the stop or withdrawal (or cut the bare sentence if the reason is not worth the space).

### C10-06 · medium · narrative
**Where:** Chapter opening (before first section heading)
**Quote:** "To give doctors a way to stop them, some experimental products carry a **safety switch** (also called a suicide gene), an added gene that, once a second drug is given, drives the engineered cells into apoptosis"
**Problem:** The sentence just before this (`"Nearly every strength and danger of the approach follows from the fact that the cells multiply."`) gives the introduction a crisp, memorable landing. Tacking an experimental engineering fix onto the end blunts that thesis, introduces two bolded/parenthetical technical terms (`safety switch`, `suicide gene`), and opens a thread that the chapter never picks up again.
**Recommendation:** Remove this sentence from the opening so the introduction closes on the living-drug thesis; if the concept is worth keeping, place it in `Toxicity` or `Three bets on the future`.

### C10-07 · medium · density
**Where:** Three weeks at best
**Quote:** "At a manufacturing facility the T cells are activated, and a viral vector, a disabled virus that cannot replicate, carries the CAR gene into them and inserts it into their DNA (transduction)."
**Problem:** The 125-word opening paragraph of this section packs five new glossary terms into six sentences (`autologous`, `leukapheresis`, `viral vector`, `transduction`, `lymphodepleting chemotherapy`), with two competing inside the quoted sentence. It also states that `"the T cells are activated"` without explaining why — leaving that reason (resting T cells will not take up a new gene) exclusively in Caption 2 of the figure below — and `autologous` is never reused when `allogeneic` is introduced later.
**Recommendation:** Split the paragraph into two (collecting and engineering the cells, then lymphodepletion and infusion), add a few words explaining why the T cells are activated, and consider reserving `transduction` for the figure caption if it is not reused in the prose; reuse `autologous` when contrasting with `allogeneic` in `Three bets on the future`.
**Suggested wording:** "At a manufacturing facility the T cells are stimulated to divide so they will accept new DNA. A viral vector — a disabled virus that cannot replicate — then carries the CAR gene into them and inserts it into their chromosomes, a step called transduction."

### C10-08 · medium · narrative
**Where:** Why solid tumors have been so much harder
**Quote:** "One possible answer to the first obstacle is a cell that requires two markers, A *and* B, before it attacks. Such a cell could tell a tumor cell from a healthy cell that carries only one of them."
**Problem:** The main text of the solid-tumor section stops abruptly on these two optimistic sentences and the interactive figure, without stating the catch in running prose. The reader only discovers that two-marker logic remains unproven in people — and makes tumor escape easier by dropping either marker — if they play through the slider in the figure or open the collapsed `GO DEEPER` box below.
**Recommendation:** Add one or two concluding sentences after the figure noting that two-marker CARs work in mice but remain hard to translate to people, and that requiring both markers gives the tumor an easier escape route by losing either one.

### C10-09 · medium · order
**Where:** Toxicity (`IN THE CLINIC` callout)
**Quote:** "Approved uses have also grown: liso-cel gained marginal zone lymphoma, a slow-growing lymphoma, in December 2025, and in February 2026 a restriction on axi-cel's label that had excluded patients with lymphoma that starts in the brain"
**Problem:** The first paragraph of this `IN THE CLINIC` callout fits `Toxicity` cleanly, describing how growing clinical confidence led the FDA to relax post-infusion monitoring and driving restrictions. The second paragraph abruptly switches to new lymphoma approvals, breaking the section's focus; even the brain-lymphoma update is not connected back to neurotoxicity concerns.
**Recommendation:** Move the marginal zone lymphoma expansion to `What the trials show`, and keep the brain-lymphoma restriction removal here only if you add one clause explaining that it had been excluded over neurotoxicity fears (otherwise move both out of `Toxicity`).

### C10-10 · medium · sentence
**Where:** Three bets on the future
**Quote:** "Making a product from each patient is slow, costly and impossible for people too sick to wait, so one line of work is allogeneic products made in batches from donors, or from other cell types."
**Problem:** Pairing `"from donors"` with `"or from other cell types"` sets up a false contrast: alternative cell types such as natural killer cells (explained only inside the collapsed `GO DEEPER` box below) are still donor-derived and replace *T cells*, which this sentence never mentions. A reader who does not open the box is left asking "other than what?" and cannot see why switching cell types relates to the two-way immune conflict in the next sentence.
**Recommendation:** Name donor T cells explicitly and either briefly mention natural killer cells in the main text or drop `"or from other cell types"` here and leave it to the `GO DEEPER` box.
**Suggested wording:** "Making an autologous product from each patient is slow, costly and impossible for people too sick to wait, so one line of work is allogeneic products made in batches from healthy donors — either donor T cells or other immune cells, such as natural killer cells, that are less likely to attack the patient."

### C10-11 · medium · narrative
**Where:** Why solid tumors have been so much harder (`GO DEEPER` box: "What is being tried in solid tumors")
**Quote:** "a GD2-targeted CAR given intravenously and then into the brain produced major tumor shrinkage in four patients, neurological improvement in nine, and one complete response ongoing beyond thirty months."
**Problem:** Unlike the glioblastoma sentence immediately before (`"all three patients"`), this sentence omits the total number of patients treated. Without the denominator, a careful reader cannot judge whether four major tumor shrinkages and nine neurological improvements occurred among eleven patients or among a much larger cohort.
**Recommendation:** State the total number of treated patients right before the outcome counts.

### C10-12 · medium · order
**Where:** An antibody's aim, a T cell's trigger (`GO DEEPER` box: "The generations, and why "more" stopped helping"); Why solid tumors have been so much harder (`GO DEEPER` box: "What is being tried in solid tumors")
**Quote:** "Obecabtagene autoleucel, approved in the US in November 2024 for adults with relapsed or refractory B-cell acute lymphoblastic leukemia, was built on that premise"
**Quote:** "a CAR alone produced no objective responses; the same CAR co-expressing IL-15 expanded far better and produced responses in a third of patients"
**Problem:** Because `GO DEEPER` boxes are optional, each should stand cleanly on the main text read up to that point without depending on later sections or other collapsed boxes. In the first box, `refractory` appears before the main text defines it in `Three weeks at best` (and `"severe neurotoxicity"` appears before `Toxicity` explains it); in the third box, `IL-15` is used without explaining what it is, relying on the second collapsed box (`"Three things about the process that surprise people"`), alongside unexplained academic wording (`"objective responses"`, `"co-expressing"`).
**Recommendation:** Briefly gloss `refractory` (`"no longer responding to treatment"`) if kept in the first box, and in the third box identify `IL-15` inline (`"also secreting IL-15, a cytokine that helps T cells survive and expand"`) and replace `"objective responses"` with `"measurable responses"`.

### C10-13 · medium · sentence
**Where:** Why solid tumors have been so much harder
**Quote:** "For the common carcinomas no such protein exists: HER2, EGFR, mesothelin, GD2 and claudin-18.2 all appear somewhere in normal tissue."
**Quote:** "went into respiratory failure within fifteen minutes and died five days later; the investigators suspected that the cells had recognized low levels of HER2 on normal lung."
**Quote:** "The safety margin is far narrower for a cell that multiplies than for a molecule that is cleared."
**Problem:** Two friction points appear in this paragraph. First, five bare protein names arrive in one list, with `claudin-18.2` not glossed until four lines later and `mesothelin` and `GD2` unexplained. Second, jumping directly from respiratory failure `"within fifteen minutes"` to `"a cell that multiplies"` creates a logical bump: T cells do not multiply in fifteen minutes, so a careful reader pauses over why a 15-minute reaction illustrates cell division rather than an immediate attack by ten billion living cells that cannot be cleared or turned off.
**Recommendation:** Shorten the list to two or three examples (glossing `claudin-18.2` on first mention here if included), and broaden the closing contrast so it covers living cells that cannot be cleared as well as cells that expand.
**Suggested wording:** "The safety margin is far narrower for living cells that cannot be cleared and can keep expanding than for a molecule that washes out of the blood."

### C10-14 · low · term-not-introduced
**Where:** Toxicity; Two other ways to arm a T cell; Three weeks at best (`GO DEEPER` box: "Three things about the process that surprise people")
**Quote:** "Carl June, whose own daughter was being treated for juvenile arthritis, knew of an antibody in the hospital pharmacy for rheumatology patients"
**Quote:** "The one approved product is afamitresgene autoleucel, for synovial sarcoma, in patients carrying a particular HLA type (written HLA-A*02) whose tumor makes MAGE-A4."
**Quote:** "Most approved products use a lentiviral vector, built from a disabled HIV; axi-cel and brexucabtagene autoleucel use a gammaretroviral vector."
**Problem:** Unlike Zelig Eshhar and Steven Rosenberg (whose institutional roles are given) and marginal zone lymphoma or primary CNS lymphoma (which are briefly glossed), these three references arrive cold: a non-biologist does not know who Carl June is, what kind of cancer synovial sarcoma is, or what a gammaretroviral vector is compared with the lentiviral vector just explained (and the third quote mixes a short drug name with a full nonproprietary name).
**Recommendation:** Add a short identifying phrase to each (`"Carl June, who led the Penn team"`, `"synovial sarcoma, a rare soft-tissue cancer"`, and `"a gammaretroviral vector, another disabled integrating virus"`), and use consistent naming style for the two products in the third quote.

### C10-15 · low · sentence
**Where:** Three bets on the future (`GO DEEPER` box: "CAR-T against the immune system itself")
**Quote:** "all fifteen stopped their immunosuppressive drugs entirely; ten had only the mildest grade of cytokine release syndrome."
**Problem:** Placing `"only"` in `"ten had only the mildest grade"` makes the outcome of the remaining five patients ambiguous: a reader cannot tell whether the other five had *no* cytokine release syndrome or *more severe* cases.
**Recommendation:** State briefly what happened to the other five patients (for example, how many had none and how many had moderate cases), or report the highest grade seen across all fifteen.

### C10-16 · low · register-academic
**Where:** Why solid tumors have been so much harder; Two other ways to arm a T cell; Before you go: chapter takeaways
**Quote:** "It was a randomized benefit in a setting with almost nothing else to offer, at a substantial cost in side effects."
**Quote:** "every TIL-treated patient in that trial had a grade 3 or worse adverse event, mostly from the lymphodepletion and the IL-2."
**Quote:** "prolonged low blood counts with infection as the leading cause of non-relapse death, and the loss of healthy B cells."
**Problem:** The chapter usually translates clinical shorthand cleanly, so these compressed academic phrases stand out: a *trial* is randomized rather than a *benefit*; `"adverse event"` (also repeated in `Three bets on the future`) switches into trial jargon after `Why solid tumors have been so much harder` used plain `"side effect"` for the same grade 3+ scale; and `"non-relapse death"` replaces the much clearer `"deaths that were not from the cancer returning"` used in `Toxicity`.
**Recommendation:** Write `"a benefit shown in a randomized trial"`, use `"side effect"` consistently with the five-point scale, and keep the plain `"deaths not caused by the cancer returning"` in the takeaway.
**Suggested wording:** "It was a benefit shown in a randomized trial in a setting with almost nothing else to offer, at a substantial cost in side effects."

### C10-17 · low · consistency
**Where:** Two other ways to arm a T cell
**Quote:** "**Tumor-infiltrating lymphocyte (TIL) therapy** takes the opposite approach to engineering: instead of designing the targeting, it uses T cells that have already found the tumor."
**Problem:** The section heading (`"Two other ways to arm a T cell"`) does not accurately describe TIL therapy, whose defining feature — stated immediately below — is that no genes or receptors are added (`"takes the opposite approach to engineering"`).
**Recommendation:** Rename the heading so it accurately covers both TIL and TCR-T therapies, such as `"Two other T-cell therapies"` or `"Two other ways to send T cells against a tumor"`.

### C10-18 · low · term-not-introduced
**Where:** Three bets on the future
**Quote:** "Five patients with refractory lupus received a CD19 CAR as mRNA inside a lipid nanoparticle, the type of lipid carrier used in the mRNA COVID-19 vaccines"
**Problem:** `Lipid nanoparticle` is introduced for the first time in this chapter, and glossing it as `"the type of lipid carrier"` repeats the technical word `"lipid"` rather than translating it for a reader who only vaguely remembers school biology.
**Recommendation:** Replace `"lipid carrier"` with a plain phrase such as `"tiny fat-based carrier"` or `"microscopic fat droplet"` while keeping the helpful COVID-19 vaccine anchor.
**Suggested wording:** "Five patients with refractory lupus received a CD19 CAR as mRNA inside a lipid nanoparticle, the tiny fat-based carrier used in the mRNA COVID-19 vaccines"

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

C10-01 to C10-06 were checked by Claude a few lines at a time, because Chapter 10's text trips Claude's safeguards; the checkers holding C10-07 to C10-18 were stopped. Those twelve were checked by Gemini 4 Neon in a chat session, from the whole chapter and a list of the terms that earlier chapters introduce. Gemini 4 Neon is also the model that wrote the review, and it was more lenient: it confirmed 8 of the 12 as described, where the Claude checkers confirmed 43% of the findings they checked. Its notes name sections, not line numbers.

Of 18 findings checked, 11 are confirmed, 7 partly true and 0 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| C10-01 | partly | high → low | optional | needs rework |
| C10-02 | partly | high → low | optional | usable |
| C10-03 | confirmed | high → medium | yes | usable |
| C10-04 | partly | medium → low | yes | usable |
| C10-05 | confirmed | medium → medium | yes | usable |
| C10-06 | confirmed | medium → low | yes | usable |
| C10-07 | partly | medium → low | optional | needs rework |
| C10-08 | partly | medium → low | optional | needs rework |
| C10-09 | confirmed | medium → low | yes | needs rework |
| C10-10 | confirmed | medium → medium | yes | usable |
| C10-11 | confirmed | medium → medium | yes | usable |
| C10-12 | confirmed | medium → medium | yes | needs rework |
| C10-13 | confirmed | medium → medium | yes | needs rework |
| C10-14 | partly | low → low | yes | needs rework |
| C10-15 | confirmed | low → low | yes | usable |
| C10-16 | confirmed | low → low | yes | usable |
| C10-17 | confirmed | low → low | yes | usable |
| C10-18 | partly | low → low | optional | needs rework |

- **C10-01.** The facts hold: line 92 (box) gives four long names only, line 113 uses three short names before the table at 170-172, liso-cel is absent from the table and returns in the callout at 229, and box line 157 mixes forms. But line 113 glosses them as approved products, and nothing depends on liso-cel's target. The range rewrite drops names and a number; pair long and short names instead.
- **C10-02.** The premise is wrong. Chapter 9's main text (lines 268-270) explains the same restriction for tebentafusp, and Chapters 6, 7 and 8 use HLA; Chapter 4 introduces MHC restriction. What remains is polish: line 301 switches from MHC to HLA without a bridge, and the table (308-313) mixes HLA and MHC. The suggested clause adds no new claim; fit it to the following 'And'.
- **C10-03.** Line 224 gives the counts; the insertion-to-cancer link sits only in the boxes at 157 and 235. Main text line 111 says the vector inserts the gene into DNA, so the reader can partly infer it: friction only. 'Boxed warning' is unglossed. In the wording, 'strongest safety warning' is a new claim, and 'because' makes the mechanism the FDA's stated reason, which the guide does not say.
- **C10-04.** 'Single-arm' (297) and 'indication' (303) are new and unglossed; earlier chapters and this chapter's later box say 'no comparison group', and the callout at 229 says 'approved uses'. 'Pivotal' (184) was already used unglossed in Chapter 9. Accelerated approval is explained in the interlude's always-visible callout and used in Chapter 9, so it needs no gloss; write 'accelerated approval', not 'on accelerated terms' or 'provisional (accelerated)'.
- **C10-05.** Both sentences are in the main text (335 and 297) and give no reason. The first follows a report of grade 3 adverse events in every patient, so it reads as a safety halt without saying so; the second is the lesser case. The recommendation is sound, but each reason is a new fact that needs a source (references 27 and 34); cutting instead would drop a cited fact.
- **C10-06.** Line 17: the opening paragraph ends on this sentence, and neither bolded term appears again anywhere in the chapter body, quiz or takeaways. It does qualify 'cannot be recalled' just before it, so it is not a pure digression. Move it rather than delete it, keeping reference 22; Toxicity is the natural place. Nothing later depends on its current position.
- **C10-07.** `Three weeks at best` opens with five new glossary terms across seven sentences (127 words), all glossed inline; why T cells are activated sits right below in `ch10-journey` Step 2, and `autologous` is not reused. Splitting the paragraph and stating the activation reason helps, but keep `transduction` in running text rather than a caption, and retain 'activated' to match Step 2.
- **C10-08.** In `Why solid tumors have been so much harder`, the main prose stops before `ch10-logic-gates`, though the figure permanently labels two-marker CAR-T experimental and intentionally teaches antigen-loss escape through its slider. Only the mice-to-people caveat sits solely in the collapsed deep-dive. A brief wrap-up sentence after the figure is fine, provided you trim the duplicate line in the deep-dive right below.
- **C10-09.** Paragraph two of the `Toxicity` `IN THE CLINIC` callout shifts abruptly from toxicity management to recent lymphoma label updates (liso-cel in marginal zone lymphoma; axi-cel's primary CNS lymphoma update) without tying either to toxicity. Do not add that brain lymphoma was excluded over neurotoxicity fears—neither the chapter nor Source 33 states that. Move both updates to `What the trials show` instead.
- **C10-10.** In `Three bets on the future`, 'from donors, or from other cell types' sets up a false contrast: alternative cells (CAR-NK, named only in the collapsed deep-dive) are also donor-derived and replace T cells, which the sentence omits. The suggested wording fixes this cleanly and reuses `autologous`; just drop 'healthy' (the text says only 'donors') and keep the `{{allogeneic\|allogeneic}}` mark.
- **C10-11.** In `Why solid tumors have been so much harder` (deep-dive `What is being tried in solid tumors`), the GD2-CAR diffuse midline glioma sentence reports tumor shrinkage in four patients, neurological improvement in nine, and one complete response with no denominator—right after giving 'all three patients' for glioblastoma. Adding the total treated count from Source 21 before the outcomes fixes this cleanly.
- **C10-12.** `The generations` box uses `refractory` before `Three weeks at best` defines it and `severe neurotoxicity` before `Toxicity`; `What is being tried in solid tumors` uses `IL-15` (only in an earlier box) and `objective responses` (`co-expressing` is clear from Ch 1). Gloss `refractory` and `neurotoxicity`, use plain 'responses', and write 'co-expressing IL-15, a survival cytokine' instead of claiming 'secreting'.
- **C10-13.** In `Why solid tumors have been so much harder`, `mesothelin` and `GD2` go unglossed (`HER2` and `EGFR` are from Ch 6/9) and `claudin-18.2` waits two paragraphs; worse, 15-minute respiratory failure jars with 'a cell that multiplies'. Trim to `HER2, EGFR and claudin-18.2` (glossed here) and broaden the closing contrast to living cells that cannot be cleared and can expand, keeping 'is cleared' instead of 'washes out'.
- **C10-14.** `Carl June` arrives cold in `Toxicity` (EARLIER TERMS cannot settle if he was named unmarked earlier), and `Three things` mixes `axi-cel` with full `brexucabtagene autoleucel`. However, Ch 6 defines `sarcomas`, and the next sentence already explains that `gammaretroviral` vectors integrate. Identify June's Penn role (verify 'led'), align the drug names, skip the redundant vector gloss, and don't add 'rare' for synovial sarcoma.
- **C10-15.** In `Three bets on the future` (deep-dive `CAR-T against the immune system itself`), 'all fifteen stopped their immunosuppressive drugs entirely; ten had only the mildest grade of cytokine release syndrome' leaves the other five patients' status genuinely ambiguous—a reader cannot tell whether they had no syndrome or worse grades. Stating the breakdown for all fifteen (or the highest grade seen) from Source 29 resolves it.
- **C10-16.** All three shorthand slips hold: 'a randomized benefit' (`Why solid tumors`) compresses 'a benefit shown in a randomized trial'; `Two other ways` and `Three bets` switch to 'adverse event' after `Why solid tumors` introduced the grade 3+ scale as 'severe side effect'; and the takeaway uses 'non-relapse death' after `Toxicity` wrote 'deaths that were not from the cancer returning'. The proposed edits fit cleanly.
- **C10-17.** The heading `Two other ways to arm a T cell` inaccurately describes TIL therapy, which the section's opening paragraph and summary table explicitly state adds no genes or receptors ('Nothing — its own receptors'). Renaming the heading to `Two other T-cell therapies` fixes the mismatch cleanly; per the style guide, check for and update any cross-chapter links to the old heading anchor.
- **C10-18.** In `Three bets on the future`, `lipid nanoparticle` is new, but `lipid` was already defined in Ch 1 ('two layers of fatty molecules') and used in Ch 2, and the COVID-19 vaccine anchor helps. Still, 'type of lipid carrier' repeats 'lipid' and skips 'nano'. Replace it with 'the tiny fatty-molecule carrier' or 'the tiny carrier' rather than 'fat-based' to stay closer to the style guide.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 10 applied, 4 applied another way, 4 left as they were. The chapter was edited by Gemini 4 Neon in a chat session, because Claude's safeguards stop it from reading this chapter. Gemini worked from the same brief as the other chapters' editors and returned exact find-and-replace pairs, which a script applied and checked. The edit was then checked against the chapter's earlier text for added, lost or altered facts, and compared with the earlier text by two blind judges, all in separate Gemini chat sessions. No Claude model read the chapter or the edit. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| C10-01 | applied | Paired long and short drug names in `The generations` box, `Three weeks at best`, and `Three things` box. |
| C10-02 | applied | Bridged MHC to HLA in `Two other ways to arm a T cell` and aligned MHC/HLA wording in its comparison table. |
| C10-03 | applied another way | Added the chromosomal-insertion explanation in `Toxicity`; left `boxed warning` unglossed because no definition is given. |
| C10-04 | applied | Replaced `on accelerated terms`, `single-arm study`, and `indication` with plain terms and `accelerated approval` in `Two other ways`. |
| C10-05 | left as it was | Explaining the trial stop and European withdrawal needs Sources 27 and 34 (not provided); cutting drops cited facts. |
| C10-06 | applied | Moved the safety-switch sentence (with `{{apoptosis\|apoptosis}}` and `[^22]`) from the opening to the end of `Toxicity`. |
| C10-07 | applied | Split the opening paragraph of `Three weeks at best`, explained why T cells are activated, and reused `autologous` in `Three bets`. |
| C10-08 | applied another way | Added the mice-to-people caveat before `ch10-logic-gates` and trimmed the duplicate in `What is being tried`, avoiding `:::` edits. |
| C10-09 | applied | Moved the liso-cel and axi-cel lymphoma label updates from `Toxicity`'s clinic box into `What the trials show`. |
| C10-10 | applied | Rewrote the off-the-shelf opening in `Three bets on the future` to reuse `autologous` and contrast donor T cells with NK cells. |
| C10-11 | left as it was | Adding the total patient count for the GD2-CAR glioma study in `What is being tried` requires Source 21, not provided. |
| C10-12 | applied | Glossed `refractory` and `neurotoxicity` in `The generations` box, and glossed `IL-15` and used plain `responses` in `What is being tried`. |
| C10-13 | applied another way | Moved the `claudin-18.2` gloss up and broadened the closing contrast in `Why solid tumors`, keeping `mesothelin` and `GD2` to lose no facts. |
| C10-14 | applied another way | Identified Carl June as `of the Penn team` in `Toxicity` (without unverified `led`) and aligned drug names in `Three things` box. |
| C10-15 | left as it was | Giving the CRS breakdown for the other five autoimmune patients in `CAR-T against the immune system itself` requires Source 29. |
| C10-16 | applied | Replaced `randomized benefit`, `adverse event`, and `non-relapse death` with plain wording across `Why solid tumors`, `Two other ways`, `Three bets`, and takeaways. |
| C10-17 | left as it was | Brief forbids renaming headings or putting headings in `find`, and other files are unavailable to check cross-chapter anchors. |
| C10-18 | applied | Replaced `the type of lipid carrier` with `the type of tiny fatty-molecule carrier` in `Three bets on the future`. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **A-18** (applied). Updated the Chapter 4 time-based filtering link in `Two other ways to arm a T cell` to note it appears in a box.
- **A-19** (applied). Added the MHC-to-HLA reminder in `Two other ways to arm a T cell` and aligned MHC/HLA labels in the comparison table.
- **A-20** (applied). Added an Interlude pointer to Eshhar's 1989 receptor in `An antibody's aim` and added the Chapter 7 cycle sentence.
- **A-09** (applied). Added one cancer-immunity cycle sentence linking Chapter 7 in `Seeing without the shop window`, adjusting the next paragraph's opener.
- **A-02** (left as it was). Chapter 10 has no pointer to Chapter 8's endpoints box and already states trial outcomes in plain language.
- **A-15** (left as it was). All dated reports and company-announced datasets are preserved as written; no pending decision lacks a date.
