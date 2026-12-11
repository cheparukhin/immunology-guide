# Chapter 9: Therapeutic Antibodies — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

### Verdict

Chapter 9 is clear, well-paced science writing with a disciplined register: it explains complex mechanisms concretely without talking down to the reader or hyping results. Its legibility problems are localized rather than structural—unexplained clinical and anatomical terms, two places where main text or takeaways rely on collapsed boxes, and a crowded trial stretch in the T-cell engager section.

### Scores

- **Clarity of language:** 4/5 — Most sentences read cleanly on first pass, marred mainly by an inverted pronoun in the opening and a misstated experiment in a box.
- **Register:** 4/5 — Respects a non-biologist reader with mechanism and numbers rather than hype, slipping into clinical-oncology shorthand only in the engager trial summaries.
- **Introduction of terms:** 3/5 — Most biological concepts get inline glosses, but heavy/light chains, leukemia, phage display, clinical trial terms, and unexpanded abbreviations (EGFR, VEGF, BCMA) lack explanation, and triple-negative breast cancer is defined only in a collapsed box.
- **Order and narrative flow:** 4/5 — A strong arc from hybridomas to CAR-T cells, interrupted mainly by a premature tebentafusp preview, a split explanation of teclistamab's infections, and a takeaway drawn from an optional box.

### Narrative

The chapter opens with a clear puzzle—how a molecule that can only bind becomes a cancer drug—and resolves it in natural order: hybridomas, mouse-to-human engineering, three naked-antibody mechanisms (block, mark, starve), ADCs, T-cell engagers (including TCR-based tebentafusp), toxicities and antigen escape, and a handoff to CAR-T cells. The line holds cleanly until the engager trial paragraphs, which pack unexplained regulatory jargon, an unpublished press release, a premature tebentafusp detour, and infection deaths whose cause waits seventy lines and is never tied clearly to healthy plasma cells.

### Most important to fix

1. **Close term and collapsed-box gaps:** explain heavy and light chains before swapping antibody parts, define triple-negative breast cancer and B-cell acute lymphoblastic leukemia in the main text, gloss or trim clinical jargon around tarlatamab, and remove box-only facts from the takeaways.
2. **Untangle the engager clinical section:** cut the mid-paragraph tebentafusp teaser and unpublished 2026 press release, and note that BCMA sits on healthy plasma cells so teclistamab's infection risk links directly to the CD20 contrast.
3. **Fix two meaning-reversing sentences:** clarify "without doing damage themselves" in the opening and "In these mice" in the Fc-receptor box.

### Keep

Keep the "only bind" spine and closing "From borrowing to building" synthesis; the "matters" versus "address" Key Idea; the unsentimental realism (the 0.1% tumor-delivery figure and gains measured in months); the light inline reminders of earlier chapters; and the crisp interactive figure captions and mechanistic quiz.

## Findings

### C09-01 · high · term-not-introduced
**Where:** The mouse problem
**Quote:** "Each of the antibody's two arms (the Fab arms) ends in the variable regions of one heavy and one light chain, the part that differs from one antibody to the next."
**Quote:** "Within them, the contact with the target is made by six short loops, three from each chain, called complementarity-determining regions (CDRs)."
**Problem:** Heavy and light chains are never explained in this chapter and are absent from the earlier-chapters terms list, yet the reader needs to picture how they form the Y-shaped antibody to follow "three from each chain" and the chimeric/humanized swaps that immediately follow. Packing nine anatomical terms into one short paragraph—along with "Within them" reaching back past singular "the part"—forces a second reading right at the foundation of the section.
**Recommendation:** Add one brief sentence explaining that an antibody is built from two longer "heavy" protein chains (running from the stem into the arms) paired with two shorter "light" chains along each arm, and eliminate the ambiguous "Within them" reference.
**Suggested wording:** An antibody is built from four protein chains: two longer "heavy" chains running from the stem into the arms, paired with two shorter "light" chains along each arm. Each arm (a Fab arm) ends in the variable regions of one heavy and one light chain, where six short loops—three from each chain, called complementarity-determining regions (CDRs)—make contact with the target.

### C09-02 · high · term-not-introduced
**Where:** Bispecific antibodies: T-cell engagers
**Quote:** "kept an estimated 83% of patients alive without progression at three years, versus 30% on a standard combination."
**Quote:** "It won accelerated approval in 2024 and full approval in November 2025."
**Quote:** "In September 2026 its maker announced, without yet publishing numbers, that adding tarlatamab to checkpoint-inhibitor maintenance after first-line chemotherapy also lengthened survival in a phase 3 trial."
**Problem:** Six clinical-oncology and regulatory terms ("alive without progression", "first-line chemotherapy", "accelerated approval", "full approval", "checkpoint-inhibitor maintenance", "phase 3 trial") arrive unexplained in two dense paragraphs. Worse, ending the tarlatamab paragraph with an unpublished press release breaks the chapter's explanatory register and forces the next paragraph to double back chronologically to "an early tarlatamab trial."
**Recommendation:** Replace "alive without progression" with plain phrasing matching the ADC section ("alive without cancer growth"), gloss "first-line" as initial treatment, and cut the regulatory chronology and unpublished 2026 press release—or strip them down to one plain-language sentence without unexplained trial-design jargon.

### C09-03 · high · term-not-introduced
**Where:** Armed antibodies: antibody–drug conjugates; The price of precision (IN THE CLINIC callout)
**Quote:** "Other ADCs now treat triple-negative breast cancer and bladder cancer."
**Quote:** "The score now separates candidates for trastuzumab (HER2-positive) from candidates for trastuzumab deruxtecan (HER2-positive, HER2-low and, in some hormone-sensitive cancers, even "HER2-ultralow", with barely detectable HER2)."
**Problem:** Immediately after discussing "HER2-negative" and "HER2-low" breast cancer, the main text drops "triple-negative breast cancer" without explaining what the three negatives are. Its only definition sits a hundred lines later in a footnote inside a collapsed `GO DEEPER` box, leaving any reader who stays on the main spine to look it up; "hormone-sensitive cancers" in the later callout similarly assumes that missing background.
**Recommendation:** Define "triple-negative breast cancer" in a short inline clause at line 123 (explaining that it lacks both HER2 and the hormone receptors other breast-cancer drugs target), which also naturally grounds "hormone-sensitive cancers" in the callout.
**Suggested wording:** Other ADCs now treat bladder cancer and triple-negative breast cancer—tumors that lack HER2 and the hormone receptors other breast-cancer drugs target.

### C09-04 · high · order
**Where:** Before you go: chapter takeaways
**Quote:** "Newer names drop the source letters, and antibodies named under the rules adopted in late 2021 no longer end in -mab at all."
**Problem:** The main text mentions only that names chosen since 2017 drop the source letters; the late-2021 retirement of the `-mab` suffix appears solely inside the collapsed optional `GO DEEPER` box ("Reading a -mab's name, and why new antibodies no longer end in -mab"). A reader who did not expand that box meets an unfamiliar claim in the summary takeaways and wonders what they missed.
**Recommendation:** Either remove the post-2021 clause from the takeaways, or add a single sentence to the main text in "The mouse problem" noting that since late 2021 the WHO has retired `-mab` for newly named antibodies altogether.

### C09-05 · medium · term-not-introduced
**Where:** Bispecific antibodies: T-cell engagers
**Quote:** "It links CD19, found on B cells and on B-cell acute lymphoblastic leukemia, to CD3."
**Quote:** "Solid tumors were harder: few surface proteins sit on cancer cells but not on vital healthy tissue, and T cells must physically get into the tumor."
**Problem:** "Leukemia" appears here for the first time in the guide, yet the reader is given the four-word diagnosis "B-cell acute lymphoblastic leukemia" with no explanation of what leukemia is or how it differs from the lymphomas and myeloma already introduced. Two paragraphs later, "Solid tumors were harder" relies on an unstated grouping of the preceding three diseases as blood cancers—a term that never appears until the takeaways.
**Recommendation:** Briefly introduce leukemia as a fast-growing cancer of immature white blood cells (here, developing B cells) in blood and bone marrow, and explicitly frame leukemia, lymphoma, and myeloma as blood cancers before contrasting them with solid tumors.

### C09-06 · medium · narrative
**Where:** Bispecific antibodies: T-cell engagers; The price of precision
**Quote:** "Teclistamab (Tecvayli) links BCMA, a protein on myeloma cells, to CD3."
**Quote:** "The cost was mainly infections: 7.1% of patients died of complications during treatment, versus 5.9% on the standard combination."
**Quote:** "The same problem hits the immune system itself: drugs that deplete cancerous B cells or plasma cells also deplete healthy ones, leaving patients short of antibodies."
**Problem:** When teclistamab's infection deaths appear, the reader has no explanation for why a myeloma engager causes lethal infections, because BCMA was described only as "a protein on myeloma cells." Seventy lines later, "The price of precision" still never states that BCMA sits on healthy plasma cells, and lumping B-cell and plasma-cell depletion together blurs the distinction taught earlier for rituximab—that CD20 spares plasma cells and preserves most existing antibody protection.
**Recommendation:** Note when introducing BCMA that it is also present on healthy plasma cells, briefly link that to teclistamab's infection risk, and make the CD20-versus-BCMA contrast explicit in "The price of precision."

### C09-07 · medium · order
**Where:** Bispecific antibodies: T-cell engagers; The mouse problem (GO DEEPER box: "Reading a -mab's name, and why new antibodies no longer end in -mab")
**Quote:** "The first US engager for a solid tumor, approved in 2022, was tebentafusp, which recognizes a peptide displayed on class I rather than a surface protein."
**Quote:** "Tebentafusp ends in yet another stem, *-fusp*, for engineered fusion proteins; its targeting end is not an antibody at all."
**Problem:** Dropping tebentafusp mid-paragraph in the solid-tumor discussion interrupts the tarlatamab explanation with a puzzle—how can an antibody engager read class I?—and leaves it dangling across a box and a callout until tebentafusp's own subsection sixteen lines later. Similarly, the first `GO DEEPER` box references "the myeloma engager linvoseltamab" and tebentafusp more than a hundred lines before the chapter explains what an engager is.
**Recommendation:** Remove the stray tebentafusp sentence from the tarlatamab paragraph (or add a short parenthetical pointing to the subsection right below), and drop or briefly contextualize the premature engager and tebentafusp examples in the naming `GO DEEPER` box.

### C09-08 · medium · term-not-introduced
**Where:** Three jobs for a naked antibody (Block: jamming a growth signal; Figure: "When blocking the receptor stops working"; Starve: neutralizing a signal)
**Quote:** "A related antibody, cetuximab (Erbitux), blocks EGFR, a receptor of the same family as HER2."
**Quote:** "A growth factor binds EGFR, and a signal runs down the chain of relay proteins inside the cell."
**Quote:** "A growing tumor needs a blood supply, and its cells secrete a signaling protein, VEGF, that makes nearby blood vessels sprout new branches toward them."
**Problem:** Several meaningful abbreviations—`EGFR`, `VEGF`, and later `BCMA` (line 165)—are never spelled out in the chapter. For `EGFR` in particular, omitting "epidermal growth factor receptor" leaves the phrase "growth factor" in the immediately following figure unintroduced, since the text above referred only to "outside signals."
**Recommendation:** Spell out `EGFR` (epidermal growth factor receptor) at first use and connect it to "growth factor" in the running text; also expand `VEGF` (vascular endothelial growth factor) and `BCMA` (B-cell maturation antigen) where introduced, or note in plain words what each abbreviation stands for.

### C09-09 · medium · sentence
**Where:** Chapter opening
**Quote:** "antibodies that bind the brakes on T cells, or the tumor's half of the brake, PD-L1, and free T cells to act without doing damage themselves."
**Problem:** Because "without doing damage themselves" sits immediately after "free T cells to act", the natural first-pass reading attaches "themselves" to "T cells"—saying that T cells act without doing damage, the exact opposite of what checkpoint inhibitors do.
**Recommendation:** Move the "without doing damage" clause next to "antibodies" so its referent is unmistakable on first reading.
**Suggested wording:** antibodies that do no damage themselves, but bind the brakes on T cells—or the tumor's half of the brake, PD-L1—and free T cells to act.

### C09-10 · medium · term-not-introduced
**Where:** The mouse problem
**Quote:** "They are selected from vast libraries of human antibody fragments, a method called phage display, or made by mice whose own antibody genes have been replaced with human ones. The first approvals came in 2002 and 2006."
**Problem:** "Phage display" is first used here, yet the text never mentions bacteriophages (viruses that infect bacteria) or explains what is displayed on them, leaving the word "phage" opaque. Immediately afterward, "The first approvals came in 2002 and 2006" leaves the reader wondering why two separate years are cited rather than clarifying that they correspond to the two methods just described.
**Recommendation:** Add a short phrase explaining that the antibody fragments are displayed on the surface of bacteria-infecting viruses (phages), and tie 2002 and 2006 explicitly to the two methods.
**Suggested wording:** They are selected from vast libraries of human antibody fragments displayed on bacteria-infecting viruses (phage display), or made by mice whose own antibody genes have been replaced with human ones. The first drugs from these two methods were approved in 2002 and 2006, respectively.

### C09-11 · medium · density
**Where:** Armed antibodies: antibody–drug conjugates; Check your understanding: quiz
**Quote:** "Two details decide how an ADC behaves: how many payload molecules each antibody carries (its drug-to-antibody ratio, or DAR), and whether the released payload can cross cell membranes."
**Quote:** "Trastuzumab emtansine (T-DM1, Kadcyla), approved in 2013, has a DAR of about 3.5."
**Quote:** "the payload comes out with a charged fragment of linker attached that keeps it from crossing membranes, so it stays trapped in that cell."
**Problem:** The T-DM1/T-DXd comparison packs three names per drug (generic, research code, and brand name) into one dense paragraph and introduces two small conceptual stumbles: defining DAR without "on average" makes "about 3.5" payload molecules per antibody sound momentarily impossible, and "charged fragment" never notes why electrical charge blocks passage across the fatty cell membrane. Later, the third quiz question switches from "trastuzumab deruxtecan" in the prompt to "T-DXd" in the answer choices without a reminder.
**Recommendation:** Add "on average" to the DAR definition, add three words explaining that charged molecules cannot cross the fatty cell membrane, lighten the triple-name stack (brand names already appear in the Field Guide), and keep naming consistent between the quiz stem and its options.

### C09-12 · medium · sentence
**Where:** Three jobs for a naked antibody (GO DEEPER box: "Does trastuzumab block HER2 or mark the cell?")
**Quote:** "In these mice, the drugs could no longer stop tumor growth, and neither could antibodies engineered so their Fc regions could not bind those receptors."
**Problem:** Grammatically, "In these mice" governs both halves of the sentence, making it read as if Fc-disabled antibodies were tested inside mice that already lacked activating Fc receptors—an experiment that would prove nothing—rather than in normal mice.
**Recommendation:** Specify that the Fc-engineered antibodies failed in normal mice.
**Suggested wording:** In these mice, the drugs could no longer stop tumor growth; the same happened in normal mice given antibodies engineered so their Fc regions could not bind those receptors.

### C09-13 · low · consistency
**Where:** Subtitle; Chapter opening
**Quote:** "An antibody can only bind. Medicine has turned that one property into five ways to treat cancer."
**Quote:** "Depending on what they bind and what they carry, they block its growth signals, mark it for immune attack, cut off its blood supply, deliver a toxic drug into it, or bring a T cell into contact with it."
**Problem:** A careful reader who counts notices a discrepancy: the subtitle says medicine has turned binding into "five ways to treat cancer", but the third paragraph counts Chapter 8's checkpoint inhibitors as "one answer" and then enumerates five more mechanisms covered in this chapter—six ways in all.
**Recommendation:** Clarify in the subtitle that the five ways are this chapter's direct mechanisms (or update the count to match).
**Suggested wording:** An antibody can only bind. Beyond releasing T-cell brakes, medicine has turned that one property into five direct ways to treat cancer.

### C09-14 · low · term-not-introduced
**Where:** Three jobs for a naked antibody (Mark: coating a cell for attack); Armed antibodies: antibody–drug conjugates
**Quote:** "NK cells bind them through their Fc receptors and release cytotoxic granules, a process called antibody-dependent cellular cytotoxicity (ADCC)."
**Quote:** "An antibody–drug conjugate, or ADC, attaches a cytotoxic (cell-killing) drug to the antibody, joining the antibody's selectivity to chemotherapy's power to kill."
**Problem:** The parenthetical gloss "(cell-killing)" for "cytotoxic" appears twenty-four lines after the word has already been used in "cytotoxic granules."
**Recommendation:** Move the "(cell-killing)" gloss up to "cytotoxic granules" at first use (or drop the redundant parenthetical in the ADC paragraph if "cytotoxic" was already established in earlier chapters).

### C09-15 · low · sentence
**Where:** Bispecific antibodies: T-cell engagers (GO DEEPER box: "Field guide: the antibody drugs in this chapter, and some relatives")
**Quote:** "In untreated advanced bladder cancer, enfortumab vedotin plus the checkpoint inhibitor pembrolizumab became the first treatment without platinum chemotherapy to outlive it."
**Problem:** "Outlive it" literally says that the new treatment lived longer than platinum chemotherapy, rather than that patients lived longer on the new treatment.
**Recommendation:** Replace "outlive it" with phrasing about patient survival.
**Suggested wording:** In untreated advanced bladder cancer, enfortumab vedotin plus the checkpoint inhibitor pembrolizumab became the first regimen without platinum chemotherapy to beat it on survival.

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

Of 15 findings checked, 7 are confirmed, 8 partly true and 0 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| C09-01 | partly | high → low | optional | needs rework |
| C09-02 | partly | high → medium | yes | needs rework |
| C09-03 | confirmed | high → medium | yes | usable |
| C09-04 | confirmed | high → low | yes | usable |
| C09-05 | partly | medium → low | optional | needs rework |
| C09-06 | partly | medium → medium | yes | usable |
| C09-07 | partly | medium → low | optional | needs rework |
| C09-08 | partly | medium → low | optional | needs rework |
| C09-09 | confirmed | medium → low | yes | usable |
| C09-10 | confirmed | medium → low | optional | needs rework |
| C09-11 | partly | medium → low | optional | needs rework |
| C09-12 | confirmed | medium → low | yes | needs rework |
| C09-13 | partly | low → low | optional | needs rework |
| C09-14 | confirmed | low → low | optional | usable |
| C09-15 | confirmed | low → low | yes | usable |

- **C09-01.** Heavy and light chains are introduced in Chapter 3's main text (draft line 47, glossary-marked, with a figure) and used throughout it; the terms list missed them. Chapter 9 line 29 reuses them six chapters later without a reminder, in a paragraph of eight anatomical terms. A one-clause reminder is reasonable. The suggested wording drops the gloss 'the part that differs from one antibody to the next'; keep it.
- **C09-02.** Phase 3 trial and accelerated approval are defined in always-visible Interlude callouts (interlude lines 88, 291). Real gaps: 'alive without progression' (line 248) against 'alive without cancer growth' (line 153), with progression-free survival glossed only in a Chapter 8 box; 'first-line' and 'checkpoint-inhibitor maintenance' (line 250) unglossed. Align and gloss those. Cutting the approval dates and the company-reported result removes facts the guide reports on purpose.
- **C09-03.** Line 157 names triple-negative breast cancer; its only definition is the last line of the Field guide deep-dive (line 373). Earlier chapters mention it once, in a Chapter 3 box. Hormone receptors are never introduced, so 'hormone-sensitive' in the clinic callout (line 393) is also bare. It is a passing mention, so medium, not high. The suggested clause repeats the box's own claim and adds nothing new.
- **C09-04.** Main text line 35 says only that names chosen since 2017 leave the source out. The retirement of -mab in October 2021 is stated only in the deep-dive at lines 66-79, yet the takeaway at line 430 repeats it. The box's visible title announces the fact and the takeaway reads clearly alone, so low, not high. Either proposed fix works; the added sentence would restate the box's fact.
- **C09-05.** Leukemia is not new: Chapter 6 main text (line 25) groups leukemias, lymphomas and myeloma as blood cancers and contrasts them with solid tumors, and the Interlude (lines 97-99) pairs B-cell leukemia with CD19. That was three chapters back, so a few words calling the three diseases blood cancers before 'Solid tumors were harder' (line 250) would help. Defining leukemia is unnecessary, and 'fast-growing' would be a new claim.
- **C09-06.** Line 248 calls BCMA 'a protein on myeloma cells' and reports infection deaths without a cause. Line 384 does give the cause in general terms (drugs that deplete cancerous plasma cells deplete healthy ones, followed by teclistamab's infection rates), so 'never states' is overstated. It also sits loosely against line 119, where rituximab spares plasma cells. Adding 'and healthy plasma cells' at line 248 matches the chapter's glossary entry.
- **C09-07.** Tebentafusp does appear at line 250, before its subsection at line 266, and 'antibody-based engager' is used in between, before the TCR-based design is explained. Removing the sentence would strand 'the first for a more common cancer' and make tarlatamab look like the first solid-tumor engager; a short pointer is sounder. The naming-box point fails: engagers were introduced in Chapter 7 (line 367) and the Interlude (line 105).
- **C09-08.** EGFR (line 89), VEGF (line 125) and BCMA (line 248) are never expanded, but each has a functional gloss at first use, as do HER2, CD20 and DLL3; expanding VEGF and BCMA adds words without explaining anything. EGFR is the useful case: 'growth factor' first appears in the figure caption at line 108, while the main text says only 'outside signals'. Expand EGFR alone.
- **C09-09.** Line 15: 'themselves' follows 'free T cells to act', so the first reading attaches it to the T cells. The preceding paragraph and Chapter 8 let the reader recover at once, hence low. The suggested wording moves the clause to the antibodies, adds no claim and fits the sentence; its 'do no damage themselves, but bind' contrast is informative, not a mannerism.
- **C09-10.** Line 33 names phage display with only 'selected from vast libraries of human antibody fragments'; phages are explained only in the glossary entry, and no earlier chapter mentions them. It is not used again, so the cost is small. '2002 and 2006' is unattributed. The phage clause matches the glossary; 'respectively' asserts a method-to-year mapping the text does not state and needs checking against source 3.
- **C09-11.** Four small points; no density problem. Take two: 'on average' in the DAR definition at line 151 (the glossary already says average), and the quiz at lines 415-418, whose stem says trastuzumab deruxtecan and whose options say T-DXd. Brand names follow every drug's first mention in this chapter and the abbreviations are used afterwards, so thinning them is wrong. The charge explanation would add a general claim about membranes.
- **C09-12.** Line 134, inside a deep-dive: 'In these mice' grammatically covers both clauses, so the Fc-disabled antibodies seem to have been tested in the mice lacking the receptors. The ambiguity is real but confined to an optional box. The suggested wording says those antibodies were tested 'in normal mice', which the guide does not state; check that against source 12, or split the sentence without naming the mice.
- **C09-13.** The count is as stated: the subtitle (line 4) says five ways, and line 15 calls checkpoint inhibitors 'one answer' before listing this chapter's five. Only a reader counting across chapters notices; the chapter itself is consistent. The suggested subtitle is heavier, and 'direct' does not suit bevacizumab, which 'never binds a cancer cell' (line 125). Leave it, or find a lighter wording.
- **C09-14.** Line 117 uses 'cytotoxic granules' unglossed; '(cell-killing)' comes at line 141. The reader met cytotoxic granules in Chapter 5's main text (line 113, glossed as vesicles of toxic proteins) and 'cytotoxicity' in Chapter 3's ADCC, so nothing is lost. Moving the gloss to line 117 is harmless; leaving it at the ADC, where the word first describes a drug, is equally defensible.
- **C09-15.** Line 375, in the Field guide deep-dive: 'the first treatment without platinum chemotherapy to outlive it' makes the treatment, not the patients, outlive chemotherapy. The suggested wording fixes this with no new claim; the next sentence already gives the survival figures. 'Regimen' appears nowhere in the earlier chapters, so 'treatment' can stay.

### On the assessment

The priorities hold in part: triple-negative breast cancer, the box-only takeaway, the BCMA link and the two ambiguous sentences are real, but heavy and light chains (Chapter 3) and leukemia (Chapter 6) were introduced earlier, and cutting the tebentafusp sentence and the dated trial results is not supported. The 3/5 for introduction of terms is too harsh, since three of its listed gaps come from the incomplete terms list; 4/5 fits. The other three scores are fair.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 13 applied, 0 applied another way, 2 left as they were. The edit was then checked against the chapter's earlier text for added, lost or altered facts, read against the other chapters, and compared with the earlier text by blind judges. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| C09-01 | applied | Added a clause recalling the two long heavy and two short light chains, with a Chapter 3 link, before the Fab-arm sentence; kept the variable-region gloss. |
| C09-02 | applied | 'Alive without progression' now 'alive without cancer growth'; glossed first-line and maintenance in the tarlatamab paragraph; approval dates and company-reported result kept. |
| C09-03 | applied | Main text now says triple-negative breast cancer lacks HER2 and hormone receptors; clinic callout's 'hormone-sensitive cancers' now 'cancers that carry hormone receptors'. |
| C09-04 | applied | Added one main-text sentence in 'The mouse problem': antibodies named since late 2021 no longer end in -mab, cited [^4] as the box is. |
| C09-05 | applied | 'Solid tumors were harder than these blood cancers' (glossary-marked); leukemia not redefined, per the note and arc item. |
| C09-06 | applied | BCMA now 'a protein on myeloma cells and healthy plasma cells'; 'The price of precision' contrasts rituximab sparing plasma cells ([^9]) with BCMA-directed drugs. |
| C09-07 | applied | Kept the tebentafusp sentence, now 'a TCR-based engager (described below)'; naming box untouched, as the note rejects that part. |
| C09-08 | applied | Expanded EGFR to epidermal growth factor receptor at first use in the Block section; VEGF and BCMA left unexpanded, as the note advises. |
| C09-09 | applied | Opening: 'antibodies that do no damage themselves but bind the brakes', with the PD-L1 aside set off by dashes. |
| C09-10 | applied | Phage display now explained as fragments displayed on viruses that infect bacteria (phages); 2002 now tied to phage display and 2006 to the mice, as source 3 states (adalimumab, phage display, 2002; panitumumab, transgenic mice, 2006). |
| C09-11 | applied | Added 'on average' to the DAR definition; quiz stem now 'trastuzumab deruxtecan (T-DXd)'. Brand names and charge explanation untouched, per the note. |
| C09-12 | applied | Split the Ravetch sentence so 'In these mice' no longer governs the Fc-engineered antibodies, which are now said to have failed 'even in mice with intact Fc receptors': Figure 4d of source 12 tests the mutant in athymic BALB/c nu/nu mice, the strain Figure 2 labels wild-type, so 'normal mice' would have been wrong. |
| C09-13 | left as it was | Optional; no lighter subtitle keeps 'five' accurately, and the chapter itself is consistent. |
| C09-14 | left as it was | Optional; cytotoxic granules were glossed in Chapter 5, and the gloss at the ADC is equally defensible per the note. |
| C09-15 | applied | Field guide: 'to outlive it' now 'to beat it on survival'; 'treatment' kept. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **A-09** (applied). Two-sentence paragraph after the three-consequences list: engagers make the first three steps unnecessary, most replace recognition (no MHC class I needed); T cells must still reach, enter, kill.
- **A-15** (applied). Approval dates (2024, November 2025, March 2026) and the September 2026 company-reported tarlatamab result kept unchanged; only first-line and maintenance glossed.
- **A-05** (applied). Done through C09-05: a few words calling the three diseases blood cancers; leukemia not redefined.
