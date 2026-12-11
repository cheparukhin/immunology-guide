# Chapter 8: Checkpoint Inhibitors — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

**Verdict:** This is a strong, disciplined chapter whose calm voice and consistent grounding of clinical outcomes in mechanism suit an intelligent non-biologist well. Its weaknesses lie not in tone or core explanations, which work well, but in a few unrefreshed or unexplained terms, an awkwardly placed late section on how responses unfold, and isolated slips in figure captions, optional boxes and individual sentences.

**Scores**

- **Clarity of language:** 4/5 — Generally crisp and concrete, with friction limited to one misleading figure caption, a compressed CheckMate 067 caveat and two tangled sentences that require a second reading.
- **Register:** 4/5 — Measured, adult and free of hype throughout, slipping into academic review-article style only in one biomarker paragraph and one `GO DEEPER` box.
- **Introduction of terms:** 4/5 — Almost all new clinical and immunological terms are cleanly defined on first use, though a few unglossed or premature labels (`TCF1`, `LAG-3`, `gliomas`, `HLA`) and an unrefreshed Chapter 4 MHC class I/II contrast impede reading.
- **Order and narrative flow:** 4/5 — The main arc from mechanism to survival curves, biomarkers, side effects and trial lessons holds together well, dipping mainly around `How responses unfold` and optional boxes that lean on earlier collapsed boxes.

**Narrative:** The chapter opens with a restrained Jimmy Carter case study, refreshes CTLA-4 and PD-1, explains monoclonal-antibody blockade and the priming-versus-tumor split, then moves smoothly through survival curves, responding versus cold cancers, biomarkers, immune-mediated side effects, combination trials and earlier-stage use before handing off to Chapter 9. The thread slips mainly at `How responses unfold`: wedged between side effects and combinations, this short two-paragraph section repeats post-treatment durability from `The tail of the curve`, presents `"What treatment looks like"` after infusions have been assumed for 200 lines, and leaves the biological cause of pseudoprogression inside a collapsed box.

**Most important to fix:**

1. Refresh or gloss terms the text leans on without explanation—above all the Chapter 4 MHC class I/II pairing behind Hodgkin lymphoma's paradox, plus `TCF1`, `clone` and the premature `LAG-3` table entry.
2. Repair the handful of genuinely confusing passages: `"cancer and other tumor cells"` in Figure 2, the CheckMate 067 caveat in `The tail of the curve`, the `"18-gene 'T-cell-inflamed' signature"` phrasing, and the near-duplicate steps 4–5 of Figure 1.
3. Revisit the placement and framing of `How responses unfold` (and `"What treatment looks like"`), bringing a brief explanation of why pseudoprogression occurs into the main text.

**Keep:** The restrained, skeptical clinical voice—especially the Jimmy Carter bookends, the clear statistical literacy in `The tail of the curve` and `"How to read a survival curve"`, the mechanistic explanation of why side effects need corticosteroids, and the sharp lessons drawn from failed add-on trials.

## Findings

### C08-01 · high · term-not-introduced
**Where:** Who responds, and why
**Quote:** "Yet about four in five of these tumors express less MHC class I or none, and after nivolumab, complete remissions were associated with MHC class II instead. Helper T cells or other cells may do much of the work"
**Problem:** The reader last encountered the division between MHC class I (recognized by killer T cells) and MHC class II (recognized by helper T cells) in Chapter 4, four chapters and an interlude ago. Here, the whole "Yet" paradox—why losing MHC class I should block an attack, and why MHC class II points to helper T cells—depends on remembering that pairing. Without a brief reminder, a careful reader either stalls or must flip back to Chapter 4.
**Recommendation:** Add a short reminder linking MHC class I to killer T cells and MHC class II to helper T cells, or move this intriguing caveat into a brief `GO DEEPER` note so it does not interrupt the four response categories.
**Suggested wording:** "Yet about four in five of these tumors display little or no MHC class I — the molecule killer T cells need to recognize a target — and complete remissions after nivolumab were linked to MHC class II instead, suggesting that helper T cells or other cells do much of the work"

### C08-02 · medium · sentence
**Where:** Two brakes, two places, figure "Two brakes, two places" (caption 3)
**Quote:** "PD-L1 on cancer and other tumor cells keeps engaging their PD-1, holding them back, and the tumor keeps growing."
**Problem:** To a non-biologist (and in ordinary usage), "tumor cells" means cancer cells, so "cancer and other tumor cells" reads as self-contradictory or implies a second kind of malignant cell. Earlier the main text referred to "the tumor and the immune cells around it", and here the intended meaning is cancer cells plus non-cancer immune cells (such as macrophages) inside the tumor.
**Recommendation:** Name the non-cancer cells plainly as nearby immune cells or other cells inside the tumor.
**Suggested wording:** "PD-L1 on cancer cells and nearby immune cells inside the tumor keeps engaging their PD-1, holding them back, and the tumor keeps growing."

### C08-03 · medium · sentence
**Where:** The tail of the curve
**Quote:** "Even on the combination, only half of patients had confirmed tumor shrinkage (58% by a looser count), and nearly half died of melanoma within ten years."
**Quote:** "Nor was the trial designed to prove that the combination beats nivolumab alone; the difference favors it, but could be partly chance."
**Problem:** Three distinct snags sit in two consecutive sentences: "a looser count" never explains what distinguishes confirmed from unconfirmed tumor shrinkage; "Nor was the trial designed to prove" leaves a scientifically minded reader wondering why a 945-patient three-arm trial was not designed to compare two of its arms; and "favors it" attaches grammatically to the nearest noun ("nivolumab alone") rather than "the combination".
**Recommendation:** Drop the unexplained "looser count" parenthetical (or briefly explain it), state in a clause that each regimen was tested against ipilimumab rather than against each other, and replace "it" with "the combination".
**Suggested wording:** "Even on the combination, only about half of patients had confirmed tumor shrinkage, and nearly half died of melanoma within ten years. Nor was the trial designed to compare the combination directly against nivolumab alone (each was tested against ipilimumab); the difference favors the combination, but could be partly chance."

### C08-04 · medium · term-not-introduced
**Where:** Two brakes, two places (main text and `GO DEEPER` box "Where do the responding T cells come from?")
**Quote:** "As Chapter 5 described, blocking PD-1 mainly acts on a small reserve of stem-like T cells (marked by TCF1), which divide and differentiate into new killer cells; it does little to revive the most exhausted cells."
**Quote:** "the burst after PD-1 blockade comes mainly from the stem-like, TCF1-positive reserve, which sits largely in lymphoid tissue."
**Problem:** `TCF1` is never explained or spelled out anywhere in the chapter—the reader cannot tell whether it is a surface receptor, an internal protein or a gene—and the main text never uses it again. Dropping an unexplained acronym into parentheses adds jargon without clarifying how the reserve works.
**Recommendation:** Cut `(marked by TCF1)` from the main text, and add a brief gloss on first mention inside the optional `GO DEEPER` box (such as "a regulatory protein called TCF1").
**Suggested wording:** "As Chapter 5 described, blocking PD-1 mainly acts on a small reserve of stem-like T cells, which divide and differentiate into new killer cells; it does little to revive the most exhausted cells."

### C08-05 · medium · register-academic
**Where:** Predicting who will respond
**Quote:** "Research tests come closer: an 18-gene "T-cell-inflamed" signature, built from genes induced by interferon-gamma, predicted benefit from pembrolizumab across nine cancer types"
**Problem:** Coming directly after a paragraph about counting DNA mutations (`tumor mutational burden`), "an 18-gene 'T-cell-inflamed' signature, built from genes induced by interferon-gamma" invites a non-biologist to read this as 18 mutated genes rather than a measure of gene activity. "Signature" and "induced by" are academic shorthand that obscure what the test actually measures.
**Recommendation:** Say plainly that the test measures the activity of 18 genes switched on by interferon-gamma.
**Suggested wording:** "Research tests come closer: measuring the activity of 18 genes switched on by interferon-gamma — a "T-cell-inflamed" pattern — predicted benefit from pembrolizumab across nine cancer types"

### C08-06 · medium · order
**Where:** Blocking the binding site, `GO DEEPER` box "Anatomy of a checkpoint drug"
**Quote:** "| LAG-3 | relatlimab (sold with nivolumab as Opdualag) |"
**Quote:** "T cells carry other brakes, such as **LAG-3**. In a trial of 714 people with untreated advanced melanoma, adding the anti-LAG-3 antibody relatlimab to nivolumab"
**Problem:** Section 1 just told the reader that "Two brakes matter here" (CTLA-4 and PD-1), and `LAG-3` is not introduced until Section 9 (`More brakes, more partners, expensive lessons`). A reader who opens this box in Section 2 meets an unfamiliar third brake in the table with no explanation or indication that it will be covered later.
**Recommendation:** Add a brief parenthetical gloss in the table cell identifying LAG-3 as a third brake discussed later in the chapter.
**Suggested wording:** "| LAG-3 (a third brake on T cells, covered later) | relatlimab (sold with nivolumab as Opdualag) |"

### C08-07 · medium · narrative
**Where:** How responses unfold
**Quote:** "Occasionally a tumor looks bigger on a scan before it shrinks, a pattern called pseudoprogression. It is uncommon, but it is why doctors sometimes continue treatment through an ambiguous first scan."
**Problem:** The main text presents pseudoprogression only as an empirical scan oddity, keeping the intuitive physical reason—T cells and fluid swelling the tumor, or brief growth before the immune response catches up—hidden inside the collapsed `GO DEEPER` box below. Readers who skip the optional box miss the direct link back to immune mechanism.
**Recommendation:** Bring a short clause explaining why the tumor can look larger at first into the main text.
**Suggested wording:** "Occasionally a tumor looks bigger on a scan before it shrinks — because T cells and fluid swell it, or because it keeps growing until the immune response catches up — a pattern called pseudoprogression."

### C08-08 · medium · repetition
**Where:** Blocking the binding site, figure "Blocking PD-1 or PD-L1" (captions 4 and 5)
**Quote:** "With no neoantigen on display, blocking the brake changes nothing: releasing it cannot help a T cell that cannot recognize the cancer."
**Quote:** "This cancer cell has stopped displaying its neoantigen. The T cell has no reason to attack, brake or no brake."
**Problem:** Captions 4 and 5 state nearly the same takeaway—without a neoantigen, blocking the brake does nothing—and place the resulting state ("With no neoantigen on display") ahead of the event that causes it ("has stopped displaying its neoantigen"). A reader stepping from 4 to 5 is left wondering what changed between the two frames.
**Recommendation:** Either merge steps 4 and 5 into a single step, or separate them in clear causal order: step 4 shows the cancer cell stopping neoantigen display, and step 5 shows that adding checkpoint antibodies still produces no attack.

### C08-09 · medium · register-academic
**Where:** Two brakes, two places, `GO DEEPER` box "Where do the responding T cells come from?"
**Quote:** "The expanded clones with the hallmarks of tumor-reactive cells were mostly clones that had not been detected in the tumor beforehand."
**Quote:** "Third, a study of 47 biopsies from 36 patients with lung cancer found a mixture of both. In tumors that responded, a population of precursor exhausted cells (overlapping with, though not identical to, the TCF1-positive cells) accumulated"
**Problem:** This box slips into review-article prose. The Stanford paragraph echoes the main text above it almost word for word (preserving the stiff phrase "the hallmarks of tumor-reactive cells"), "a mixture of both" lacks a clear two-part antecedent after "First" and "Second", and the lung-cancer paragraph switches from the chapter's "stem-like" and "most exhausted" labels to "precursor exhausted cells", "TCF1-positive cells", "clonal revival" and "terminally exhausted cells".
**Recommendation:** Cut the near-verbatim repetition of the main text, state clearly what "both" refers to (local division and replenishment from the blood), and stay with the chapter's plain labels unless a new term carries real weight.

### C08-10 · medium · order
**Where:** How responses unfold (main text and `IN THE CLINIC` callout "What treatment looks like.")
**Quote:** "Treatment usually continues for up to about two years. Once a tumor responds, the response often lasts for years after the last infusion, probably because the drug leaves behind an expanded population of T cells, including long-lived memory cells."
**Quote:** "For most patients, checkpoint therapy is an infusion every few weeks or, increasingly, an injection under the skin that takes a few minutes, approved in the United States for nivolumab in December 2024 and for pembrolizumab in September 2025."
**Problem:** Wedged between side effects and combination trials, this two-paragraph section reads like leftover clinical miscellany. "What treatment looks like" introduces basic infusion scheduling after infusions have been mentioned three times (starting on page 1), and the second paragraph repeats the durability-after-stopping point already highlighted in `The tail of the curve`.
**Recommendation:** Move "What treatment looks like" earlier (near `Blocking the binding site`, where slow antibody clearance and multi-week spacing are explained) and focus `How responses unfold` tightly on response timing and scan ambiguity, explicitly bridging into the next section's discussion of early trial endpoints.

### C08-11 · medium · sentence
**Where:** The price of a released brake; From last resort to first move
**Quote:** "patients who needed immunosuppressive drugs in their first six months were no less likely to avoid death from melanoma over ten years than those who did not."
**Quote:** "For most patients, whose tumors T cells do not recognize or cannot reach, treatment has to direct the immune system at a target."
**Problem:** Both sentences require a second reading. "no less likely to avoid death" layers three negatives (`no`, `less`, `avoid death`) over a simple comparison, and "whose tumors T cells do not recognize" places two plural nouns side by side in a relative clause so the eye momentarily misparses "tumors" as the subject right at the handoff to Chapter 9.
**Recommendation:** Turn the triple negative into direct phrasing and break up the noun collision in the closing sentence.
**Suggested wording:** "patients who needed immunosuppressive drugs in their first six months were no more likely to die of melanoma over ten years than those who did not." / "For most patients, T cells do not recognize or cannot reach the tumor, so treatment has to direct the immune system at a target."

### C08-12 · medium · term-not-introduced
**Where:** Two brakes, two places, `GO DEEPER` box "Does anti-CTLA-4 also deplete regulatory T cells?"; More brakes, more partners, expensive lessons, `GO DEEPER` box "More add-ons that failed"
**Quote:** "melanoma patients who had inherited a variant of an Fc receptor that binds the Fc region of IgG with higher affinity were more likely to respond to ipilimumab"
**Quote:** "The medians were far apart, 11.5 vs 6.4 months, but the hazard ratio, which compares the whole curves rather than their midpoints, was 0.85 and not significant."
**Problem:** Both optional boxes rely on explanations that appear only inside earlier collapsed boxes. `IgG` was glossed only in "Anatomy of a checkpoint drug", and the hazard-ratio scale (that 1.0 means no difference and values below 1.0 favor the treatment) appeared only in "How to read a survival curve", leaving "0.85" hard to interpret on its own. (In the second box, the preceding sentence also duplicates itself with both "Regeneron reported" and "(company-reported)".)
**Recommendation:** Make each optional box self-contained by writing "the Fc region of these antibodies" (or "of IgG antibodies") and adding a four-word scale cue for the hazard ratio, while removing the redundant "(company-reported)" after "Regeneron reported".
**Suggested wording:** "The medians were far apart, 11.5 vs 6.4 months, but the hazard ratio — which compares the whole curves rather than their midpoints, with 1.0 meaning no difference — was 0.85 and not statistically significant."

### C08-13 · medium · consistency
**Where:** Two brakes, two places; The tail of the curve, `GO DEEPER` box "How to read a survival curve"
**Quote:** "Blocking CTLA-4 makes the response larger and broader: weaker matches join in, and T cells from more clones leave the node."
**Quote:** "Drugs that kill dividing cells, or block one growth signal, select for resistant clones ([Chapter 6](06-cancer.html)), so their survival curves tend to keep falling. An immune response can adapt: new clones join, and memory cells persist."
**Problem:** The main text relies repeatedly on `clone` ("each clone", "more clones", "expanded clones"), a term last met five chapters earlier in Chapter 3, while its brief reminder ("each clone's receptor sequence is unique") sits inside a collapsed `GO DEEPER` box. In the survival-curve box, the same unqualified word shifts silently from cancer-cell clones in one sentence to T-cell clones in the next.
**Recommendation:** Add a brief reminder on first use in `Two brakes, two places` (such as "clones — families of T cells sharing one receptor"), and qualify both occurrences in the survival-curve box as "resistant cancer clones" and "new T-cell clones".
**Suggested wording:** "Drugs that kill dividing cells, or block one growth signal, select for resistant cancer clones ([Chapter 6](06-cancer.html)), so their survival curves tend to keep falling. An immune response can adapt: new T-cell clones join, and memory cells persist."

### C08-14 · low · term-not-introduced
**Where:** Predicting who will respond; The price of a released brake (main text and `GO DEEPER` box "Who gets side effects, and why there?")
**Quote:** "In breast cancer, prostate cancer and gliomas, only about 15% did, somewhat fewer than low-TMB tumors of the same types."
**Quote:** "Ipilimumab is more likely to inflame the gut and the pituitary gland; PD-1 blockers more often affect the thyroid."
**Quote:** "The person's HLA molecules must present a peptide from one of the organ's own proteins, a T cell that recognizes it must have escaped negative selection in the thymus"
**Problem:** A few medical and biological terms are introduced slightly late or without a link to the chapter's own vocabulary: `gliomas` appears unglossed twelve lines after `glioblastoma` was explained as a brain cancer; `pituitary gland` is used bare and defined only six lines later ("the master gland at the base of the brain"); and the side-effects box switches from `MHC` (used earlier in the chapter) to `HLA molecules` without noting that HLA is the human name for MHC (and drops `colitis` unglossed below).
**Recommendation:** Gloss `gliomas` briefly as brain cancers, move the short description of the pituitary gland up to its first mention, and bridge `HLA` to `MHC` (and gloss `colitis` as colon inflammation) inside the `GO DEEPER` box.

### C08-15 · low · consistency
**Where:** CHECK YOUR UNDERSTANDING: QUIZ (question 4)
**Quote:** "Right: blocking a brake helps only if T cells are already engaged, so there is little attack to release."
**Problem:** Both the `KEY IDEA` callout in Section 2 ("including matching T cells not yet primed in a lymph node") and the closing section ("either active or still naive (not yet activated)") emphasize that checkpoint inhibitors can also help T cells not yet activated. Saying "only if T cells are already engaged" in the quiz explanation narrows and slightly contradicts the chapter's own careful claim.
**Recommendation:** Align the quiz explanation with the chapter's rule (and Takeaway 4): blocking a brake helps only if T cells can recognize and reach the tumor.
**Suggested wording:** "Right: blocking a brake helps only if T cells can recognize and reach the tumor, so in cold tumors there is little attack to release."

### C08-16 · low · narrative
**Where:** Brakes, briefly
**Quote:** "The brakes are essential: mice born without CTLA-4 die within weeks, their organs infiltrated by their own T cells. But they are not the main way a response ends."
**Problem:** The "But" creates a false contrast: fatal autoimmune organ infiltration in mice lacking CTLA-4 does not suggest that brakes are what shuts down an ordinary infection response, so a careful reader pauses at the pivot.
**Recommendation:** Frame the second sentence as a clarification about ordinary infections rather than a contradiction of the mouse result.
**Suggested wording:** "The brakes are essential: mice born without CTLA-4 die within weeks, their organs infiltrated by their own T cells. In an ordinary infection, though, brakes are not the main way a response ends."

### C08-17 · low · sentence
**Where:** The tail of the curve, `GO DEEPER` box "How to read a survival curve"
**Quote:** "Late relapses were rare: after year five, only eight patients in the whole trial saw their cancer start growing for the first time."
**Problem:** Everyone in CheckMate 067 entered with advanced melanoma, so saying their cancer started growing "for the first time" triggers a double-take; the sentence means growing again, or progressing for the first time since entering the trial.
**Recommendation:** State plainly that this was the first growth since treatment began.
**Suggested wording:** "Late relapses were rare: after year five, only eight patients in the whole trial saw their cancer start growing again for the first time since starting treatment."

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

Of 17 findings checked, 4 are confirmed, 12 partly true and 1 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| C08-01 | partly | high → low | yes | needs rework |
| C08-02 | confirmed | medium → medium | yes | usable |
| C08-03 | partly | medium → low | yes | needs rework |
| C08-04 | partly | medium → low | optional | needs rework |
| C08-05 | partly | medium → low | yes | needs rework |
| C08-06 | partly | medium → low | optional | usable |
| C08-07 | partly | medium → low | optional | usable |
| C08-08 | rejected | medium → none | no | — |
| C08-09 | partly | medium → low | optional | needs rework |
| C08-10 | partly | medium → low | optional | needs rework |
| C08-11 | confirmed | medium → medium | yes | usable |
| C08-12 | partly | medium → low | optional | usable |
| C08-13 | partly | medium → low | optional | usable |
| C08-14 | partly | low → low | yes | usable |
| C08-15 | confirmed | low → low | yes | usable |
| C08-16 | partly | low → low | optional | needs rework |
| C08-17 | confirmed | low → low | yes | needs rework |

- **C08-01.** Class I loss blinding killer T cells is fresh: Chapter 7's Hide route uses class I 22 times. Only the class II–helper pairing is stale (last in Chapter 5 main text), and the next sentence names helper T cells. The suggested wording glosses class I, not class II, hardens "may do" into "suggesting ... do" and changes "express less" to "little". Add a short class II reminder instead.
- **C08-02.** Draft line 165, caption 3 of ch08-two-brakes. Chapters 2, 4 and 5 use "tumor cells" to mean cancer cells, so "cancer and other tumor cells" contradicts the guide's own usage; the figure shows a macrophage carrying PD-L1. In the suggested wording, "their PD-1" could now attach to the immune cells: write "the T cells' PD-1".
- **C08-03.** Draft line 193. The pronoun in "favors it" is ambiguous and worth replacing with "the combination". The other two snags are overstated: "by a looser count" is plain enough as a calibration. The suggested wording deletes the 58% figure, against STYLE's rule to keep every number, and adds a claim the guide does not make ("each was tested against ipilimumab").
- **C08-04.** Chapter 5's main text (line 311) introduced the reserve as "marked by the transcription factor TCF1", and line 84 here says "As Chapter 5 described". That is three chapters back, so the bare name is thin. Cutting it would strand "TCF1-positive" in the box and the TCF1 labels in the figure. Restore Chapter 5's gloss instead: "(marked by the transcription factor TCF1)".
- **C08-05.** Draft line 324. "Signature" in the gene-expression sense is new (earlier chapters use it only for pathogen signatures), and the text never says the test measures expression. "Induced" is the guide's own verb; the mutation misreading is a stretch. The suggested "switched on" is on STYLE's avoid list and drops the standard term. Keep "signature" and gloss it: a score of how strongly the tumor expresses those 18 genes.
- **C08-06.** The order is as described: the table at draft line 69 precedes the LAG-3 paragraph at line 474. But the column heading is "Brake blocked", so the table itself identifies LAG-3 as a brake; Chapter 5's main text (line 305) named it among the inhibitory receptors; and the table sits in an optional box. A pointer to the later section is harmless.
- **C08-07.** The cause is given only in the box (draft line 461), as stated. But the main text defines the term fully, nothing later in the main text needs the cause, and the preceding sentence already says responses are slow because the T-cell population must expand. The suggested clause repeats the box and adds no claim; it makes one long interrupted sentence but is usable.
- **C08-08.** The figure is an explorer, not a stepper. Its spec (draft line 48) and code map one caption to each control state: caption 4 shows with a drug selected and the neoantigen off, caption 5 with no drug and the neoantigen off. The reader never steps from 4 to 5, so there is no sequence to reorder and each caption is right for its state.
- **C08-09.** Box only. Real: line 93 nearly repeats main-text line 86, and "a mixture of both" (line 95) has no clear antecedent until the next sentence. Not real: "terminally exhausted" is Chapter 5's main-text term, and "precursor exhausted cells" cannot become "stem-like" because the box says the two populations are not identical. Clarify "both"; keep the labels.
- **C08-10.** The clinic callout (line 467) does come after infusions are mentioned at lines 13, 31 and 336, and moving it to "Blocking the binding site" breaks nothing. The section is not miscellany: it sets up pseudoprogression, which the next section's box uses, and line 456 adds the two-year duration and the memory-cell reason. The proposed bridge to trial endpoints leads to a box, not main text.
- **C08-11.** Draft lines 338 and 505. Both sentences need a second reading as described. "No more likely to die of melanoma" is logically equivalent to the original and keeps the ten-year frame. The reworded handoff sentence adds no claim and fits the sentence that follows.
- **C08-12.** IgG was introduced in Chapter 3's main text (lines 263, 283), not only in the earlier box, so the first quote fails. The hazard-ratio scale does appear only in the survival-curve box (line 292), but this is one optional box leaning on another, not main text leaning on a box. The scale cue repeats the earlier box and adds no claim. "(company-reported)" after "Regeneron reported" is redundant.
- **C08-13.** T-cell "clone" was defined in Chapter 3 (line 175), but Chapter 6's main text uses "clone" for cancer lineages throughout, so the concept is fresh; a T-cell reminder at line 80 is optional. The shift in the box (line 298) from resistant cancer clones to new T-cell clones is real, and the suggested qualifiers add no claim.
- **C08-14.** Confirmed: "gliomas" (line 322) is unglossed and appears in no earlier chapter; "pituitary gland" is bare at line 334 and glossed at line 340; "colitis" in the box is glossed only in a figure card. Wrong on HLA: Chapter 4 introduces it as the human MHC, and the main text of Chapters 6 and 7 uses it repeatedly.
- **C08-15.** Quiz item 4, draft line 526. "Only if T cells are already engaged" is narrower than the key idea at line 36 (matching T cells not yet primed) and the closing section at line 503 (active or still naive). The suggested wording matches takeaway 4 and adds nothing new, though it nearly restates the answer option.
- **C08-16.** Draft line 25. The contrast is not false: it recaps Chapter 5 (lines 221, 303), where a response normally ends by contraction and the brakes take over only when antigen persists. The real wobble is the pronoun: "they" follows "mice" and "T cells". "But the brakes are not ..." fixes it. The suggested wording repeats "infection" from the next sentence.
- **C08-17.** Box, draft line 296. Every patient entered with advanced melanoma, so "start growing for the first time" does cause a double-take. The suggested "again for the first time since starting treatment" contradicts itself and repeats "start". Use something like "saw their cancer grow for the first time since entering the trial".

### On the assessment

The assessment's priorities are inflated. Of its named fixes, only the figure caption "cancer and other tumor cells" and the two tangled sentences stand as described; the MHC class I/II point is a low-severity reminder, TCF1, LAG-3 and HLA were all introduced in earlier chapters' main text, and the "near-duplicate" captions 4 and 5 rest on misreading an explorer figure as a sequence. The four scores of 4 are fair, if anything slightly harsh on introduction of terms.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 14 applied, 0 applied another way, 3 left as they were. The edit was then checked against the chapter's earlier text for added, lost or altered facts, read against the other chapters, and compared with the earlier text by blind judges. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| C08-01 | applied | Hodgkin bullet: added class II reminder, 'which presents peptides to helper T cells rather than killer T cells'; kept 'express less' and 'may do'. |
| C08-02 | applied | ch08-two-brakes caption 3: 'cancer cells and on immune cells around them … the T cells' PD-1' replaces 'cancer and other tumor cells … their PD-1'. |
| C08-03 | applied | Tail of the curve: 'favors it' became 'favors the combination'; 58% and 'looser count' kept, as the note says. |
| C08-04 | applied | Two brakes, two places: restored Chapter 5's gloss, '(marked by the transcription factor TCF1)'; box and figure labels untouched. |
| C08-05 | applied | Kept 'signature' and glossed it: 'a score of how strongly the tumor expresses 18 genes induced by interferon-gamma'. |
| C08-06 | left as it was | Optional. Column heading 'Brake blocked' already names LAG-3 a brake, Chapter 5 introduced it; a pointer would be signposting. |
| C08-07 | applied | Main text now gives the two causes, ending '…this pattern is called pseudoprogression'. The box's repeat of the causes was trimmed; its study and [^38] stay. |
| C08-08 | left as it was | Rejected: the figure is an explorer; captions 4 and 5 belong to different states. |
| C08-09 | applied | Box: 'a mixture of both' became 'a mixture of local expansion and clonal replacement'; labels kept. |
| C08-10 | left as it was | Optional. Moving the clinic callout would reorder ::: blocks (not allowed); the rest needs restructuring. |
| C08-11 | applied | 'no more likely to die of melanoma over ten years'; handoff now 'T cells do not recognize the tumor or cannot reach it, so…'. |
| C08-12 | applied | More add-ons box: hazard ratio gets '(1.0 means no difference)'; redundant '(company-reported)' after 'Regeneron reported' removed. IgG part left (note: fails). |
| C08-13 | applied | Survival-curve box: 'resistant cancer clones' and 'new T-cell clones'. Optional main-text reminder not added; 'clone' already carries its glossary mark. |
| C08-14 | applied | 'gliomas (brain cancers)'; pituitary gloss moved up to its first mention; colitis glossed in the box. HLA left (note: wrong). |
| C08-15 | applied | Quiz 4 explanation: 'helps only T cells that recognize the tumor and can reach it, so in cold tumors there is little attack…'. |
| C08-16 | applied | Brakes, briefly: 'But they are not' became 'But the brakes are not'; contrast kept. |
| C08-17 | applied | Long-tail box: 'saw their cancer grow for the first time since entering the trial'. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **A-02** (applied). Five-sentence endpoints paragraph opens 'More brakes, more partners…', before the surrogate box. The box intro is trimmed, and its RFS line adds 'or the patient dies'.
- **A-09** (applied). Brakes, briefly: 'On the seven-step cancer-immunity cycle of Chapter 7, CTLA-4 acts mainly at step 3, priming, and PD-1 mainly at step 7, killing.'
- **A-13** (applied). Last section: the sentence now ends at 'removed'; then one sentence on adjuvant use, with '(unrelated to the vaccine adjuvants of Chapter 2)', and one on neoadjuvant use.
- **A-06** (applied). Tail of the curve: '(see the Interlude)' after ipilimumab's first survival gain; numbers and definitions kept.
- **5** (applied). No Go-deeper box renamed.
