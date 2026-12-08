# Chapter 9: Therapeutic Antibodies — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The text below is the reviewer's, unedited. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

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
