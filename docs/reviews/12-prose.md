# Chapter 12: Resistance and New Directions — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

**Verdict:** Chapter 12 is disciplined, lucid science writing that treats the reader as a serious thinker and closes the guide on an earned, unhyped note. Its legibility problems are structural rather than stylistic: key caveats and mechanisms sit inside collapsed `Go deeper` boxes while the main text, quiz or takeaways rely on them, a few new or distant terms go unexplained, and the closing line misstates the opening response statistic.

### Scores

- **Clarity of language: 4/5** — Clean, concrete sentences throughout, with only a few crowded passages (the NK-cell list, the AI paragraph) and a slipped denominator at the end.
- **Register: 5/5** — Hits the target throughout: scientifically precise, free of academic bloat, hype or decorative metaphors, and candid about what trials can and cannot prove.
- **Introduction of terms: 3/5** — Explains most new concepts cleanly inline, yet leaves `biosimilar` and `EGFR-mutant` undefined, `STING` unexpanded, and `HLA` and `type I interferon` unreminded.
- **Order and narrative flow: 3/5** — Strong first half built on the seven-link cycle, but unbridged topic jumps in the second half and repeated leaks from collapsed boxes.

### Narrative

The chapter opens by contrasting 12 of 12 complete responses in rare rectal cancer with roughly one in five across advanced cancers, then uses Chapter 7's seven-step cycle to organize resistance, cold tumors, combinations and non-T-cell targets. Through five sections, the argument moves smoothly. From `Treat first, operate later` onward, it fragments into four unbridged topics (surgery timing, gut bacteria, biomarkers, global access), leaving a long gap between the first mention of gut bacteria and its section. Verbatim duplication between Figure 3's caption and the next paragraph disrupts reading, and the quiz and final takeaway test a lesson on company announcements never taught in the prose.

### Most important to fix

1. **Make the main text self-contained:** move the global-trial caveat on ivonescimab, the type I interferon mechanism for the COVID-19 vaccine, and a brief explanation of sponsor announcements ("met its main goal") out of collapsed boxes or missing gaps into visible prose.
2. **Fix the closing slip and duplicated caption:** match the closing denominator to the opening ("all people with advanced cancer," not "treated with checkpoint drugs") and trim Figure 3's repeated rectal-cancer caption.
3. **Explain missing terms:** define `biosimilar` and `EGFR-mutant`, expand `STING`, and link `HLA` back to `MHC`.

### Keep

Keep the opening-to-closing numerical frame and the final paragraph tying immunotherapy back to the guide's title ("telling self from other"). Keep the crisp methodological honesty—explaining confounding via antibiotics, isolating timing in SWOG S1801 versus NADINA, and separating association from proof throughout.

## Findings

### C12-01 · high · narrative
**Where:** Beyond killer T cells (and Before you go: Chapter takeaways)
**Quote:** "has been approved in China since May 2024 and outperformed pembrolizumab in a head-to-head lung cancer trial there. A US decision on its use in EGFR-mutant lung cancer is due on 14 November 2026."
**Quote:** "while PD-1 × VEGF antibodies show promise, so far mostly in Chinese trials."
**Problem:** A reader who leaves the `Go deeper` box closed is left both puzzled and misled. `EGFR-mutant` is dropped in with no explanation of what EGFR is, and placing the US decision right after the Chinese head-to-head win over pembrolizumab implies the FDA is reviewing that trial; in fact, the collapsed box reveals that the FDA review covers a different global trial in EGFR-mutant lung cancer where survival did not clearly improve. The chapter takeaway ("so far mostly in Chinese trials") relies on that hidden caveat—and uses the `PD-1 × VEGF` notation introduced only in the box—while "is due on 14 November 2026" lacks the October 2026 date anchor used later in the chapter.
**Recommendation:** Briefly gloss `EGFR-mutant`, separate the Chinese head-to-head trial from the global EGFR-mutant trial under US review, and state directly in the main text that results outside China remain less clear so far. Anchor the November 2026 date to October 2026 as the later `In the clinic` callout does.
**Suggested wording:** "Ivonescimab, a bispecific antibody that blocks PD-1 and VEGF at once, outperformed pembrolizumab in a Chinese lung cancer trial, though results outside China have been less clear so far. As of October 2026, US regulators are deciding whether to approve it for lung cancers driven by mutations in EGFR (a cell-growth receptor), the use first approved in China in May 2024."

### C12-02 · high · term-not-introduced
**Where:** Turning cold tumors hot
**Quote:** "STING relays the signal in the cGAS–STING pathway of [Chapter 2](02-innate.html), which detects DNA free in the cytoplasm (the cell's interior outside the nucleus), a sign of infection or damage."
**Quote:** "An mRNA COVID-19 vaccine, given into the arm rather than the tumor, has also been proposed as a danger signal: in mice it triggered a burst of type I interferon"
**Problem:** Two gaps in the same paragraph leave a careful reader hanging. `STING` (first introduced as a standalone term here) is never spelled out and the text never says what its relayed signal actually triggers to heat up a cold tumor. Right afterward, `type I interferon`—last met in Chapter 2 and easily confused with the `interferon-gamma (IFN-γ)` just discussed in `How tumors resist`—appears with no reminder of what it is and no explanation of how a COVID vaccine injected into the arm could rally T cells against a distant tumor; both the Chapter 2 link and the dendritic-cell mechanism sit inside the collapsed `Go deeper` box below.
**Recommendation:** Spell out `STING` (or state that it triggers an inflammatory interferon response), briefly remind the reader that `type I interferon` is Chapter 2's innate antiviral alarm, and bring one clause of the vaccine mechanism from the `Go deeper` box into the main text.
**Suggested wording:** "STING (stimulator of interferon genes) relays the alarm in the cGAS–STING pathway of [Chapter 2](02-innate.html), which detects DNA free in the cytoplasm (the cell's interior outside the nucleus) — a sign of infection or damage — and triggers an inflammatory interferon response. Drugs that activate it (STING agonists), injected into tumors, worked well in mice; among 106 patients given one with an anti-PD-1 antibody, about one in ten responded. An mRNA COVID-19 vaccine, given into the arm rather than the tumor, has also been proposed as a danger signal: in mice it triggered a burst of type I interferon (the innate antiviral alarm of [Chapter 2](02-innate.html)) that activated dendritic cells to prime anti-tumor T cells, and in patient records, vaccination near the start of a checkpoint inhibitor was linked to longer survival, though vaccinated patients may have been healthier to begin with."

### C12-03 · high · consistency
**Where:** Where immunotherapy stands (and opening)
**Quote:** "only about 20% of all patients with advanced cancer, roughly a third of those eligible, were expected to respond, meaning that their tumors shrank substantially."
**Quote:** "For now, the response figures are still the ones this chapter opened with: twelve out of twelve in one rare rectal cancer, and about one in five across advanced cancers treated with checkpoint drugs."
**Problem:** The opening carefully distinguishes 20% (one in five) of *all* patients with advanced cancer from roughly a third of those eligible for a checkpoint inhibitor. The closing sentence accidentally shifts "about one in five" onto "advanced cancers treated with checkpoint drugs," contradicting the opening figure and understating the response rate among treated patients.
**Recommendation:** Restore the opening denominator in the closing sentence so the bookend figures agree.
**Suggested wording:** "For now, the response figures are still the ones this chapter opened with: twelve out of twelve in one rare rectal cancer, and about one in five of all people with advanced cancer."

### C12-04 · high · narrative
**Where:** Check your understanding: Quiz (Question 4) and Before you go: Chapter takeaways
**Quote:** "A company announces that its new drug "met its main goal" in a phase 3 trial, but has released no numbers. What is the most careful reading?"
**Quote:** "A plausible mechanism is a reason to test a drug, not evidence that it works, and company announcements are provisional until the data are published."
**Problem:** The chapter never actually teaches how to read sponsor trial announcements or explains what "met its main goal" means. The phrase appears only once in passing inside the `In the clinic` callout (for AZUR-1, a single-arm trial), and a sponsor-reported phase 3 vaccine result is mentioned briefly inside a collapsed `Go deeper` box, with no commentary in either place. A careful reader hitting Quiz Question 4 and the final takeaway is tested on a lesson the chapter never delivered.
**Recommendation:** Add two or three sentences in visible prose—either in `Why combinations are so hard` or right after the AZUR-1 sentence in `In the clinic`—explaining that "met its main goal" signals statistical significance, not cure, and that sponsor press releases remain provisional until full effect sizes and side effects are published. Alternatively, replace Question 4 with a question on material the chapter explicitly teaches, such as ctDNA testing.

### C12-05 · medium · term-not-introduced
**Where:** Who gets these medicines
**Quote:** "Pembrolizumab's key patents expire in the United States and China in 2028 (later in Europe and Japan), which will allow cheaper biosimilars."
**Problem:** `Biosimilar` appears here for the first time in the guide with no explanation in the running text. A non-biologist reader can guess from context that it means a cheaper copy, but is left wondering why it is not called a generic—and why patent expiry does not automatically make antibody drugs as inexpensive as small-molecule pills.
**Recommendation:** Add a short plain explanation of `biosimilars` at the point of use.
**Suggested wording:** "Pembrolizumab's key patents expire in the United States and China in 2028 (later in Europe and Japan), which will allow cheaper biosimilars — closely matched, separately tested versions of a complex antibody drug, the biologic equivalent of generics."

### C12-06 · medium · repetition
**Where:** Treat first, operate later (Figure "Before or after surgery?" caption and following paragraph)
**Quote:** "Sometimes there is no surgery at all. Twelve people with a rare type of rectal cancer — mismatch-repair deficient (MSI-high) — received six months of dostarlimab, an antibody that blocks the PD-1 brake."
**Quote:** "Sometimes there is no surgery at all. In 2025, the Memorial Sloan Kettering team, having expanded its dostarlimab trial, reported 117 patients with early-stage mismatch-repair-deficient tumors, in the rectum and elsewhere."
**Quote:** "Such tumors are a small minority of rectal cancers; most rectal tumors do not respond to PD-1 blockade alone."
**Problem:** The caption beneath Figure "Before or after surgery?" repeats the chapter's opening paragraph almost word-for-word—including re-explaining dostarlimab as "an antibody that blocks the PD-1 brake"—and shares an identical opening sentence and an identical closing sentence with the very next visible paragraph of main text (separated only by a collapsed `Go deeper` box). A reader scrolling past the box hits the same framing twice in immediate succession.
**Recommendation:** Replace the duplicated block under the figure with a single sentence explaining what the figure's final option illustrates and pointing briefly back to the chapter's opening case.
**Suggested wording:** "In the final option, some tumors disappear so completely that surgery is skipped altogether — as in the 12-patient mismatch-repair-deficient rectal cancer study that opened this chapter."

### C12-07 · medium · term-not-introduced
**Where:** How tumors resist
**Quote:** "People inherit two versions, or alleles, of each HLA gene, one from each parent, and these determine which peptides their cells can present."
**Quote:** "those whose two alleles differed at every HLA class I gene survived longer than those with an identical pair at one or more"
**Problem:** The two preceding paragraphs discuss `MHC class I` repeatedly, and this section thoughtfully reminds the reader of other Chapter 4 concepts (`γδ T cells`, `alleles`). Switching abruptly to `HLA gene` and `HLA class I gene`—last introduced eight chapters earlier in Chapter 4—without a brief reminder that HLA is the human name for MHC leaves a careful reader unsure whether HLA class I is the same system under another name or a new molecule.
**Recommendation:** Insert a three- or four-word reminder connecting `HLA` to `MHC` where it first appears in this paragraph.
**Suggested wording:** "People inherit two versions, or alleles, of each HLA gene (the human MHC genes), one from each parent, and these determine which peptides their cells can present."

### C12-08 · medium · density
**Where:** Beyond killer T cells
**Quote:** "Approaches under test include NK-cell engagers (antibodies that physically bridge an NK cell to a cancer cell), cytokines that expand NK cells, and CAR-NK cells, NK cells fitted with the engineered receptors used in CAR-T therapy."
**Quote:** "Other antibodies block NKG2A, an inhibitory receptor on NK cells; it binds HLA-E, a molecule whose surface level reflects how much MHC class I a cell is making (Chapter 2)."
**Problem:** First, the list sentence forces a second reading because its last item embeds a comma-set appositive inside a comma-separated list ("and CAR-NK cells, NK cells fitted with...") and repeats "NK cells" three times in fourteen words. Second, after opening the paragraph by explaining that NK cells kill cells that have *lost* MHC class I, introducing antibodies that block NKG2A (which senses HLA-E, a proxy for MHC class I levels) creates an apparent puzzle: if a tumor has lost MHC class I, why block an HLA-E sensor? The text never explains that blocking NKG2A releases a brake against cancer cells that still display HLA-E.
**Recommendation:** Put the CAR-NK gloss in parentheses to match `NK-cell engagers`, and add a short clause stating what blocking NKG2A accomplishes.
**Suggested wording:** "Approaches under test include NK-cell engagers (antibodies that physically bridge an NK cell to a cancer cell), cytokines that expand NK cells, and CAR-NK cells (fitted with the engineered receptors used in CAR-T therapy). Other antibodies block NKG2A, an inhibitory receptor on NK cells that binds HLA-E — a molecule whose surface level reflects how much MHC class I a cell makes (Chapter 2) — releasing a brake against cancer cells that still display it."

### C12-09 · medium · consistency
**Where:** Treat first, operate later (final paragraph and In the clinic callout)
**Quote:** "In 2025, the Memorial Sloan Kettering team, having expanded its dostarlimab trial, reported 117 patients with early-stage mismatch-repair-deficient tumors, in the rectum and elsewhere."
**Quote:** "US treatment guidelines already list checkpoint immunotherapy as the preferred first treatment for locally advanced mismatch-repair-deficient rectal cancer."
**Problem:** Earlier in the chapter, "advanced cancer" means late-stage disease (the ~20% response group). Here, the same non-metastatic rectal-cancer patients are called "early-stage" in the main text and "locally advanced" three lines later in the callout. To a reader unfamiliar with oncology staging, those two labels sound contradictory.
**Recommendation:** Briefly gloss "locally advanced" so the reader sees immediately that it refers to non-metastatic tumors grown locally, matching the "early-stage" description above.
**Suggested wording:** "US treatment guidelines already list checkpoint immunotherapy as the preferred first treatment for locally advanced (not yet distantly spread) mismatch-repair-deficient rectal cancer."

### C12-10 · medium · sentence
**Where:** New biomarkers (and Before you go: Chapter takeaways)
**Quote:** "look promising at predicting response in past patients, but few have been validated in prospective trials, and most neoantigens predicted by computer turn out not to be recognized by T cells ([Chapter 11](11-vaccines.html))."
**Quote:** "AI and neoantigen prediction are promising but not yet validated."
**Problem:** This single sentence carries two small snags: `prospective trials` is clinical jargon dropped in without a brief gloss (contrasted only implicitly with "past patients"), and tacking computer-predicted neoantigens onto the end shifts abruptly from response-prediction biomarkers to vaccine-target prediction in the same breath. Worse, the chapter takeaway then flattens that sentence into "AI and neoantigen prediction are promising but not yet validated," which contradicts the main text's point that most computer-predicted neoantigens fail.
**Recommendation:** Gloss `prospective trials` in a few words, split the neoantigen point into a separate clause or sentence that frames it as a parallel caution about computational predictions, and align the takeaway with what the text actually says.
**Suggested wording:** "Algorithms that analyze pathology slides, scans and sequencing data look promising at predicting response in past patients, but few have been tested prospectively — in trials following new patients forward. A similar gap holds for neoantigens: most targets predicted by computer turn out not to be recognized by T cells ([Chapter 11](11-vaccines.html))."

### C12-11 · medium · narrative
**Where:** Treat first, operate later; Gut bacteria; Who gets these medicines
**Quote:** "Traditionally, surgery comes first and drugs second, as adjuvant therapy to kill any cancer cells left behind. In neoadjuvant therapy, the drug comes first."
**Quote:** "The trillions of bacteria in the gut, the gut microbiome, influence how the immune system develops from birth. In 2018, studies suggested they also affect the response to immunotherapy."
**Quote:** "At US list prices in early 2025, a standard dose of pembrolizumab cost roughly $12,000, about five times as much per milligram as in Australia."
**Problem:** Through the first five sections, the seven-link cycle holds the narrative together tightly. From `Treat first, operate later` onward, the chapter shifts into four standalone topics—surgery timing, gut bacteria, biomarkers, and global cost—each beginning cold with no transition showing how it fits the argument. In particular, `Treat first, operate later` misses the natural contrast with the previous section (reordering *existing* drugs rather than inventing new ones), and `Gut bacteria` starts from scratch without nodding back to the gut-bacteria hint planted 135 lines earlier in `How tumors resist`.
**Recommendation:** Add a one-sentence bridge at the start of `Treat first, operate later` (pivoting from new targets to better timing of existing drugs) and a brief callback at the start of `Gut bacteria` connecting it to the patient-level resistance factor introduced earlier.

### C12-12 · medium · consistency
**Where:** Why combinations are so hard (Go deeper box "Why good ideas fail in the clinic")
**Quote:** "The IDO1 episode ([Chapter 8](08-checkpoints.html)) has a second lesson. On the strength of single-arm results, several phase 3 trials were launched at once, and most were stopped or scaled back after the first one failed."
**Problem:** Two small discontinuities slow the reader opening this box. First, the main text above named the failed drug `epacadostat` without mentioning `IDO1`, so opening with "The IDO1 episode (Chapter 8) has a second lesson" expects the reader to remember both that epacadostat targeted IDO1 and what the "first lesson" was. Second, `single-arm` introduces unexplained trial jargon for the exact design the main text just called "with no comparison group" and "uncontrolled trials."
**Recommendation:** Name epacadostat alongside IDO1 when opening the box (or mention IDO1 in the main text), and replace `single-arm` with "uncontrolled" or "no-comparison-group" (or gloss it briefly on first use).
**Suggested wording:** "The epacadostat (IDO1) episode ([Chapter 8](08-checkpoints.html)) has a second lesson. On the strength of those uncontrolled, single-arm results, several phase 3 trials were launched at once, and most were stopped or scaled back after the first one failed."

### C12-13 · medium · consistency
**Where:** Treat first, operate later; Beyond killer T cells (Go deeper box "Where the newer targets stand")
**Quote:** "a 20-patient pilot in Amsterdam found that ipilimumab (Yervoy) plus nivolumab given before surgery expanded more of the tumor's T-cell clones than the same drugs given afterward."
**Quote:** "A phase 3 trial adding monalizumab to durvalumab after chemoradiation for stage III lung cancer (PACIFIC-9, NCT05221840) has finished enrolling."
**Quote:** "539 patients with higher-risk myelodysplastic syndrome, a bone-marrow cancer, received azacitidine with magrolimab or a placebo."
**Problem:** Drug naming slips across collapsed-box boundaries and within the target scorecard. In the main text, `ipilimumab (Yervoy) plus nivolumab` omits `(Opdivo)` because `nivolumab (Opdivo)` was introduced only inside the collapsed `Go deeper` box "Why good ideas fail in the clinic." Meanwhile, in `Where the newer targets stand`, `cetuximab`, `durvalumab`, and `azacitidine` appear without brief class labels (unlike `atezolizumab (Tecentriq), an anti-PD-L1 antibody` later in the chapter), and `NCT05221840` drops an unexplained trial-registry code that no other trial in the chapter carries.
**Recommendation:** Add `(Opdivo)` on nivolumab's first main-text appearance in `Treat first, operate later`, add two- or three-word drug-class labels for `cetuximab`, `durvalumab`, and `azacitidine` in the `Go deeper` box (e.g., "the anti-PD-L1 antibody durvalumab," "the chemotherapy drug azacitidine"), and drop the stray `NCT05221840` identifier.

### C12-14 · low · order
**Where:** Before you go: Chapter takeaways (and Gut bacteria, Go deeper box "Microbes: what is solid and what isn't")
**Quote:** "Gut bacteria influence response, and fecal microbiota transplants show early promise, but much of the evidence is association; probiotics and do-it-yourself approaches are unproven and can be risky."
**Quote:** "Commercial probiotics contain a few chosen strains, not the communities studied. Home-made transplants skip the donor screening that trials use."
**Problem:** The fifth chapter takeaway warns against "do-it-yourself approaches" to modifying gut bacteria, but home-made fecal transplants are mentioned only inside the collapsed `Go deeper` box, never in the main text of `Gut bacteria`. A reader who skipped the optional box hits an unfamiliar reference in the summary.
**Recommendation:** Add a short clause to the FMT risk sentence in the main text (noting that do-it-yourself transplants skip donor screening) so the takeaway summarizes visible main text.
**Suggested wording:** "FMT carries real risk: even screened donor stool has transmitted drug-resistant bacteria, in one case fatally — which makes unscreened, do-it-yourself transplants especially risky."

### C12-15 · low · sentence
**Where:** Treat first, operate later
**Quote:** "(Event-free survival is a surrogate for survival; see [Chapter 8](08-checkpoints.html).)"
**Problem:** Calling "event-free survival" a "surrogate for survival" makes a careful reader pause over the repeated word, because it sounds briefly circular. What it means is a surrogate for *overall survival* (living longer).
**Recommendation:** Write "overall survival" or "living longer" so the distinction is immediate.
**Suggested wording:** "(Event-free survival is a surrogate for overall survival; see [Chapter 8](08-checkpoints.html).)"

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

Of 15 findings checked, 5 are confirmed, 9 partly true and 1 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| C12-01 | partly | high → medium | yes | needs rework |
| C12-02 | partly | high → medium | yes | needs rework |
| C12-03 | confirmed | high → medium | yes | usable |
| C12-04 | partly | high → low | optional | usable |
| C12-05 | confirmed | medium → low | yes | needs rework |
| C12-06 | partly | medium → low | optional | needs rework |
| C12-07 | rejected | medium → none | no | — |
| C12-08 | partly | medium → low | optional | usable |
| C12-09 | confirmed | medium → low | yes | usable |
| C12-10 | partly | medium → low | yes | usable |
| C12-11 | partly | medium → low | optional | usable |
| C12-12 | partly | medium → low | optional | usable |
| C12-13 | confirmed | medium → low | yes | usable |
| C12-14 | partly | low → low | optional | needs rework |
| C12-15 | confirmed | low → low | yes | usable |

- **C12-01.** EGFR is introduced in Chapter 9's main text (line 89), but 'EGFR-mutant' as a tumor type is unglossed at draft line 275. The 'less clear outside China' caveat and the '×' notation are box-only (line 288), yet the takeaway (line 551) uses both. The decision date is absolute and needs no anchor. The wording drops the 14 November 2026 date and 'head-to-head'; restore them.
- **C12-02.** STING is not new: main text introduces cGAS–STING in Chapter 2 (line 398) and Chapter 7 (line 359), both saying it triggers type I interferon, which lets dendritic cells prime T cells. Line 105 here omits that outcome, and the vaccine's dendritic-cell step is box-only (line 110); one clause is worth adding. The wording's 'inflammatory interferon response' is vaguer than the guide's term, and its vaccine sentence is overlong.
- **C12-03.** Line 14 gives about 20% of all patients with advanced cancer, roughly a third of those eligible; line 524 says 'one in five across advanced cancers treated with checkpoint drugs', which reads as a share of treated patients. The front-matter coda already has the correct form. The wording adds no claim. The reader is not lost, so medium rather than high.
- **C12-04.** The previous chapter's main text teaches this (Chapter 11 lines 344 and 366: company-reported, numbers not released). Chapter 12 uses 'met its main goal according to its sponsor' in the callout (line 384) and, overlooked by the finding, 'narrowly missed its main goal … could still be chance' in main text (line 395), but never states the caution. One sentence in the callout would cover the quiz and takeaway.
- **C12-05.** 'Biosimilars' at line 502 has only the hover definition; no earlier chapter I could check uses the word, and the terms list places its first use here. Context lets the reader guess, so low. The wording adds claims the guide does not make ('separately tested', 'the biologic equivalent of generics') and the unintroduced word 'biologic'; the chapter's glossary line ('near-identical copy of an antibody') is a safer gloss.
- **C12-06.** The caption is not a static block: the figure module (assets/js/figures/ch12-neoadjuvant.js, lines 907–937) removes it and shows it only when the reader picks 'No surgery' at the last step. For those readers it does share its first and last sentences with line 381 and restates the opening case. Trimming is reasonable, but the replacement must say what that state shows and should not begin 'In the final option'.
- **C12-07.** HLA is not eight chapters stale. Main text re-glosses it in Chapter 6 (line 253, 'HLA molecules, the human MHC molecules'), uses it in Chapter 9 (lines 268–270) and glosses it again in the previous chapter (Chapter 11 line 237, 'HLA molecules (the human MHC)'). Line 36 itself says the alleles determine which peptides cells present. The four-word reminder would be harmless but is not needed.
- **C12-08.** The list at line 271 parses on first reading; parenthesizing the CAR-NK gloss to match the engager gloss is a fair tidy. The 'puzzle' is overstated: the text calls NKG2A an inhibitory receptor, and the reader knows from Chapter 8 what blocking one does. The added clause only states that inference. Keep the car-nk mark and [^33]. CAR-NK's Chapter 10 introduction could not be checked; it is glossed here.
- **C12-09.** Lines 14 and 16 use 'advanced cancer' for late-stage disease, line 301 has 'operable advanced melanoma', line 381 'early-stage' tumors and line 384 'locally advanced' rectal cancer; no earlier chapter I could check defines 'locally advanced'. The labels do sound contradictory to a non-oncologist. The gloss agrees with line 16 ('had not spread to distant organs') and adds no claim. It sits in a callout, so low.
- **C12-10.** 'Prospective trials' (line 417) is new and unglossed, though 'in past patients' supplies the contrast. The neoantigen clause does shift from response prediction to vaccine targets. The takeaway (line 554) flattens rather than contradicts: it calls neoantigen prediction 'promising' where the text says most predictions fail; reword it. The wording is usable, but 'A similar gap holds' asserts a parallel the text does not make; 'Likewise,' is safer.
- **C12-11.** Accurate as described: lines 295, 389, 411 and 498 each open without a link back, and the gut-bacteria hint at line 36 is not picked up at line 389. But this half is a survey under clear headings, and STYLE principle 3 cuts signposting unless truly needed. A clause at line 389 recalling the patient-level factor, and one at line 295 contrasting timing with new targets, would suffice.
- **C12-12.** Main text (line 121) names epacadostat without IDO1 and the box (line 260) says 'the IDO1 episode'; Chapter 8's main text (line 487) pairs them, four chapters back, so naming both is fair. 'Single-arm' was glossed in the previous chapter's main text (Chapter 11 line 336), so that half is weak, though this chapter does use three names for one design. The wording adds no claim. Box only.
- **C12-13.** Nivolumab's first main-text use (line 299) lacks the brand name beside 'ipilimumab (Yervoy)', because '(Opdivo)' sits in the box at line 262; NCT05221840 (line 282) is the only registry number in the chapter's reading text. Cetuximab was introduced in Chapter 9 (line 89), durvalumab only in boxes, azacitidine nowhere I could check. Class labels inside a box are optional, and 'the chemotherapy drug azacitidine' would be a new claim.
- **C12-14.** Home-made transplants appear only in the box (line 406). But 'do-it-yourself approaches' in the takeaway (line 553) is plain English that main text largely supports: over-the-counter probiotics showed no clear benefit and blunted the response in mice (line 397), and donor stool has transmitted resistant bacteria (line 393). No reader is confused. The wording adds a claim the guide does not make ('even screened donor stool').
- **C12-15.** Line 301 reads 'Event-free survival is a surrogate for survival'. Chapter 11's main text (line 344) uses 'overall survival' and glosses 'surrogate endpoint', so 'overall survival' is an established term and removes the echo. The wording adds no claim. Separately, the Chapter 8 explanation this sentence points to sits in a box (Chapter 8 lines 476–484).

### On the assessment

The priorities hold only in part: the ivonescimab caveat, one clause of interferon mechanism, the closing denominator and the biosimilar gloss are real, but the announcement lesson was taught in Chapter 11's main text, the 'duplicated caption' shows only in an optional figure state, and STING and HLA were introduced in earlier main text. No finding rates high on verification. Clarity and register scores are fair; 3/5 for terms and for flow is too harsh, and 4/5 fits both.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 11 applied, 2 applied another way, 2 left as they were. The edit was then checked against the chapter's earlier text for added, lost or altered facts, read against the other chapters, and compared with the earlier text by blind judges. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| C12-01 | applied | Blood vessels: added the global EGFR-mutant trial caveat ([^41]), glossed EGFR with Ch 9 link and mark; takeaway drops the × notation. |
| C12-02 | applied | Cold tumors: new sentence says cGAS–STING triggers type I interferon (glossed, set apart from IFN-γ), which in mice activates dendritic cells to prime killer T cells. |
| C12-03 | applied | Closing sentence now reads 'about one in five of all people with advanced cancer', matching the opening. |
| C12-04 | applied | Clinic callout: one sentence after AZUR-1 says sponsor announcements are provisional until full results, benefit size and side effects are published. |
| C12-05 | applied | Glossed biosimilars as 'near-identical copies of the antibody', from the chapter's glossary entry. |
| C12-06 | applied | No-surgery caption rewritten: names the different cancer and drug-only course, drops the opening sentence shared with the next paragraph; keeps the PD-1 caveat. |
| C12-07 | left as it was | Rejected on verification; HLA is re-glossed in Chapters 6 and 11. |
| C12-08 | applied | Put the CAR-NK gloss in parentheses; did not add the NKG2A inference clause the note calls unnecessary. |
| C12-09 | applied | Clinic callout: rectal cancer 'that is locally advanced but has not spread to distant organs'. |
| C12-10 | applied | Glossed prospective trials; neoantigen point split off with 'Likewise'; takeaway now says few AI tools validated and most predicted neoantigens unrecognized. |
| C12-11 | applied another way | Gut bacteria opening now says they are among the sources of resistance lying with the patient; timing section's opening left alone, its heading frames it. |
| C12-12 | applied | Box opens 'The failure of the IDO1 blocker epacadostat'; 'single-arm results' now glossed 'with no comparison group'. |
| C12-13 | applied another way | Added (Opdivo) at nivolumab's first main-text use; labeled cetuximab and durvalumab; kept NCT05221840, PACIFIC-9's only reference, per fact check. |
| C12-14 | left as it was | Optional, wording adds an unsupported claim, and the note finds the takeaway supported by main text. |
| C12-15 | applied | 'a surrogate endpoint, a faster stand-in for overall survival', agreeing with Chapter 8; pointer kept. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **1 (A-17, C12-03)** (applied). Closing sentence gives one in five for all people with advanced cancer.
- **2 (A-15, C12-01)** (applied). 'In early October 2026 a US decision on that use was still pending; it was due on 14 November 2026'; dostarlimab callout lead-in 'Where things stood in early October 2026', verbs in past tense.
- **3 (A-01)** (applied). Pointers now 'see the box on driver genes in Chapter 7' and 'see the box on missing self in Chapter 2', both linked.
- **4 (A-02, C12-15)** (applied). 'a surrogate endpoint, a faster stand-in for overall survival'; Chapter 8 pointer kept.
- **5 (A-16, optional)** (applied). Cold tumors: '(Chapter 7's deserts, and often its excluded tumors too)', Chapter 7 linked; one parenthesis, no new sentence.
- **6 (Chapter 10)** (applied). CAR-NK gloss kept in this chapter; nothing about Chapter 10 opened.
- **A-15, box 'Where the newer targets stand'** (applied). 'this is the use the FDA is now reviewing' became 'was reviewing in early October 2026', dated like the main-text sentence.
