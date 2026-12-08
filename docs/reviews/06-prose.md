# Chapter 6: Cancer Cells and Tumor Antigens — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

### Verdict

Chapter 6 is disciplined, intelligent science writing that guides a non-biologist smoothly from somatic evolution to immune recognition. Its explanations rely on concrete cases and clear visual walkthroughs, with no hype or condescension. Legibility falters only in a few dense passages and in uneven follow-through on newly introduced terms.

### Scores

- **Clarity of language: 4/5** — Generally crisp prose, slowed by a few overloaded sentences (HLA-C*08:02, frameshifts, T-cell context) and minor precision or pronoun slips.
- **Register: 4/5** — Hits the right tone almost throughout, slipping only into bioinformatics jargon ("enriched," "whole-exome sequencing," "mutation calls") and one loose simplification ("tolerance weakens T cells").
- **Introduction of terms: 3/5** — Most terms are glossed inline, but `hits` leaks from a collapsed box with a shifted meaning, `frameshift` goes unexplained, `tumor antigen` and `engineered T cells` appear ahead of explanation, and `TMB` and `clonal` are dropped after definition.
- **Order and narrative flow: 4/5** — The two-part arc from evolution to immune visibility builds logically and converges at the end, with one snag where "the founding cell" clashes with the preceding colon-cancer sequence.

### Narrative

Opening with normal eyelid skin shows that mutant clones are common in healthy tissue. The first half builds cancer biology in sequence: broken cellular rules, mutation sources, passengers and drivers, oncogenes and tumor suppressors, and clonal evolution into a branching tree. A brief pivot through the hallmarks of cancer ("avoiding immune destruction") opens the second half: why altered self is partly visible, the four kinds of tumor antigen, neoantigen hurdles via Steven Rosenberg's KRAS G12D case, mutation burden and mismatch-repair deficiency, and clonal versus subclonal targets, ending with immune recognition as a selective force to set up Chapter 7. Readers stumble mainly at the shifted meaning of "hits," the ambiguous "founding cell," and the tangled frameshift paragraph. (Two small slips appear in the takeaways: Takeaway 4 trims the three-way target trade-off to two dimensions, and Takeaway 6 links MSI-high to "broken DNA repair" broadly rather than mismatch repair.)

### Most important to fix

1. **Replace "hits" with "drivers"** in `Evolution inside the body` and Figure 1 so Knudson's two-hit mechanism (in a collapsed box) is not conflated with two to eight drivers across genes.
2. **Rewrite the frameshift paragraph** in `How many mutations a tumor carries` to explain the reading-frame shift, separate altered proteins from neoantigens, and drop "enriched."
3. **Tighten term follow-through**: keep using `TMB`, `clonal`, and `checkpoint inhibitors` once introduced, separate `mismatch-repair deficient` from `MSI-high`, briefly gloss `engineered T cells`, and clarify "the founding cell."

### Keep

Keep the eyelid-skin opening, the Rosenberg KRAS G12D case, the explicit contrast between growth brakes and T-cell checkpoints, concrete comparisons (skin versus eye melanoma, Merkel-cell carcinoma), the Figure 1 and 3 walkthroughs, and the closing synthesis of immunity as a selective force.

## Findings

### C06-01 · high · consistency
**Where:** Evolution inside the body (and Figure "Evolution in a patch of tissue", caption 7)
**Quote:** "Accumulating two to eight such hits in one lineage typically takes 20 to 30 years, which is why most cancers occur late in life."
**Quote:** "Run it yourself: with normal DNA repair, most runs never produce a cancer, because several rare hits must land in the same lineage."
**Problem:** The noun "hits" appears earlier only inside the collapsed `GO DEEPER` box ("Two hits, and why inherited faults matter"), where it specifically refers to Knudson's two mutations breaking both copies of a single tumor-suppressor gene. A reader who skips the optional box meets "such hits" unintroduced (the paragraph has called them "drivers" and "steps"); a reader who opens the box is actively misled as "hits" silently shifts meaning from two breaks in one gene to two to eight separate drivers across different genes.
**Recommendation:** Replace "hits" with "drivers" or "driver mutations" in both the main text and Figure 1 caption 7, reserving "hits" strictly for Knudson's two-hit mechanism inside the optional box.
**Suggested wording:** "Accumulating two to eight such driver mutations in one lineage typically takes 20 to 30 years, which is why most cancers occur late in life."

### C06-02 · high · term-not-introduced
**Where:** How many mutations a tumor carries
**Quote:** "Many slips insert or delete a base, changing every amino acid from that point on ([Chapter 1](01-cells.html)) and producing long stretches of new protein: frameshift neoantigens, which look especially foreign."
**Quote:** "Such peptides are enriched among real neoantigens, though not every frameshift yields one: most also create a premature stop codon"
**Problem:** Four problems stack up in two sentences. "Frameshift" is never explained as a shift in the three-base reading frame, even though `frameshift mutation` first appears here; the first sentence equates whole stretches of new protein with "frameshift neoantigens," and the second contradicts that by jumping to "Such peptides" (peptides were not mentioned), using bioinformatics jargon ("enriched among real neoantigens"), and saying not every frameshift yields one.
**Recommendation:** Name and briefly explain a frameshift mutation as a shift in the three-base reading frame, distinguish the altered protein stretch from the peptides cut from it, and replace "enriched" with plain wording.
**Suggested wording:** "Many slips insert or delete a base, shifting the three-base reading frame ([Chapter 1](01-cells.html)) — a frameshift mutation — so every amino acid from that point on changes, producing long stretches of unfamiliar protein. Peptides cut from those stretches look especially foreign and turn up disproportionately often among real neoantigens, though not every frameshift yields one: most also create a premature stop codon, so the cell destroys the faulty mRNA and makes very little of the altered protein."

### C06-03 · medium · order
**Where:** Evolution inside the body
**Quote:** "Clonal evolution gives each tumor a family tree. Mutations from the founding cell form the **trunk**: every cancer cell carries them. Later mutations form **branches**, carried by only some cells."
**Problem:** The immediately preceding paragraphs explain that a tumor starts from one cell and accumulates drivers sequentially (*APC*, then *KRAS*, then *TP53*) before invading as a cancer. Calling trunk mutations "Mutations from the founding cell" and everything else "Later mutations" makes a careful reader wonder why *KRAS* and *TP53* count as trunk rather than branch mutations—especially when the next sentence states that the major drivers are almost always in the trunk.
**Recommendation:** Clarify that the trunk holds all mutations already present in the cell that founds the cancer itself (including the early drivers accumulated along the way), whereas mutations arising later as the cancer expands form the branches.
**Suggested wording:** "Clonal evolution gives each tumor a family tree. All the mutations already present in the cell that founds the cancer — including the early drivers accumulated along the way — form the **trunk**: every cancer cell inherits them. Mutations that arise later, as the cancer expands, form **branches**, carried by only some cells."

### C06-04 · medium · consistency
**Where:** How many mutations a tumor carries; Trunk and branches
**Quote:** "The count per million bases sequenced (a "megabase") is a tumor's tumor mutational burden, or TMB. Typical tumors of different kinds differ in it about 150-fold, as the chart below shows, and individual tumors by more than a thousandfold."
**Quote:** "That is why MSI-high status and a high count became biomarkers, measurable signs of who is likely to benefit ([Chapter 8](08-checkpoints.html))."
**Quote:** "A neoantigen from a **trunk** mutation, carried by every cancer cell, is called clonal; one from a **branch**, carried by only some cells, is subclonal."
**Problem:** Both `tumor mutational burden (TMB)` and `clonal`/`subclonal` are formally introduced and then never used again in the chapter. Worse, the TMB introduction stumbles through "a tumor's tumor mutational burden" and "differ in it," and the biomarker paragraph calls it "a high count" instead of "a high TMB," blurring the per-megabase rate back into the raw mutation count; likewise, the very next paragraph after defining `clonal` reverts to "trunk neoantigens" twice (and again in Takeaway 6).
**Recommendation:** Tighten the TMB sentence, use "a high TMB" in the biomarker paragraph, and reinforce `clonal` (or "clonal (trunk) neoantigens") in the McGranahan and Swanton paragraph so newly introduced terms earn their keep.
**Suggested wording:** "The count per million bases sequenced (a "megabase") is called tumor mutational burden, or TMB. Across cancer types, typical TMB varies about 150-fold, as the chart below shows, and individual tumors vary by more than a thousandfold."

### C06-05 · medium · term-not-introduced
**Where:** Altered self
**Quote:** "rarely produce the particular danger signals that mature a dendritic cell and permit an attack, and a naive T cell that meets tumor antigen without signal 2 is more likely to become anergic, lastingly unresponsive, than to be activated"
**Problem:** `tumor antigen` is used here four lines before `Four ways to look different` defines it. Meanwhile, this 58-word sentence joins two separate immune mechanisms and reminds the reader what `anergic` means (from Chapter 4) while leaving the numbered label `signal 2` (also from Chapter 4) unglossed right after "danger signals," inviting confusion between the two signals.
**Recommendation:** Split the sentence in two, refer to "a tumor peptide" here so `tumor antigen` appears first at its definition, and add a brief gloss recalling that signal 2 is the mature dendritic cell's confirming signal.
**Suggested wording:** "Tumors are often inflamed, in the wound-healing way described in [Chapter 2](02-innate.html), but they rarely produce the danger signals that mature a dendritic cell and permit an attack. Without that dendritic cell's confirming signal (signal 2), a naive T cell that meets a tumor peptide is more likely to become anergic, lastingly unresponsive, than to be activated (Chapter 4)."

### C06-06 · medium · term-not-introduced
**Where:** How many mutations a tumor carries; Before you go: chapter takeaways
**Quote:** "Such tumors are called mismatch-repair deficient (MSI-high), for the high "microsatellite instability" of their repeats, and in the chart below they carry roughly ten times as many mutations as tumors whose repair works."
**Quote:** "Mutation counts differ by more than a thousandfold: highest with sunlight, tobacco and broken DNA repair (MSI-high), lowest in childhood cancers."
**Problem:** Placing `(MSI-high)` directly in parentheses after `mismatch-repair deficient` mimics an acronym introduction (such as `human papillomavirus (HPV)`), making the reader stumble over mismatched letters before the next clause explains "microsatellite instability" and obscuring that one label names the defect while the other names its readout on repeats. In the final takeaway, attaching `(MSI-high)` to "broken DNA repair" broadly also conflates mismatch repair with other DNA-repair defects earlier in the chapter (*BRCA1*, *BRCA2*) that do not cause MSI-high.
**Recommendation:** Introduce `mismatch-repair deficient` and `MSI-high` as two linked terms rather than a term and its abbreviation, and change "broken DNA repair" to "broken mismatch repair" in Takeaway 6.
**Suggested wording:** "Such tumors are called mismatch-repair deficient — or MSI-high, for the high "microsatellite instability" of their repeats — and in the chart below they carry roughly ten times as many mutations as tumors whose repair works."

### C06-07 · medium · term-not-introduced
**Where:** Four ways to look different
**Quote:** "Because they are shared between patients, such cancer-testis antigens are attractive targets for engineered T cells, though engineered receptors aimed at them have recognized similar proteins in healthy organs, with fatal results in early trials ([Chapter 10](10-cell-therapy.html))."
**Problem:** The reader will not meet engineered T cells or engineered receptors until Chapter 10. Using both phrases here without a brief plain gloss leaves unclear what has been engineered and why an engineered receptor would dangerously cross-react with healthy organs when the previous sentences explained that natural T cells ignore healthy tissue.
**Recommendation:** Briefly explain that engineered T cells are T cells modified in the lab to carry a chosen receptor, so the off-target risk makes sense before Chapter 10.
**Suggested wording:** "Because they are shared between patients, cancer-testis antigens are attractive targets for T cells engineered in the lab to carry a chosen receptor, though some of those engineered receptors have recognized similar proteins in healthy organs, with fatal results in early trials ([Chapter 10](10-cell-therapy.html))."

### C06-08 · medium · density
**Where:** A typo in the shop window
**Quote:** "one particular allele, or version, of one class I gene: HLA-C, one of the three class I genes from [Chapter 4](04-presentation.html), in the version cataloged as HLA-C\*08:02, which roughly 8% of white and 11% of Black Americans carry."
**Problem:** This 49-word sentence stacks seven nested clauses and repeats both "class I gene(s)" and "version" ("one particular allele, or version, of one class I gene: HLA-C, one of the three class I genes..., in the version cataloged as..."), forcing a second read at a key point in the explanation.
**Recommendation:** Split the sentence in two and state each element—HLA-C, the meaning of allele, the catalog name, and its population frequency—once.
**Suggested wording:** "Her T cells could recognize the mutant peptide only when it was presented by HLA-C*08:02, one particular allele (or version) of HLA-C, one of the three class I genes from [Chapter 4](04-presentation.html). Roughly 8% of white and 11% of Black Americans carry it."

### C06-09 · medium · term-not-introduced
**Where:** A typo in the shop window; How many mutations a tumor carries
**Quote:** "Many mutations fall between genes, or are "silent" ([Chapter 1](01-cells.html))."
**Quote:** "The body's T-cell receptor repertoire ([Chapter 3](03-adaptive.html)) must include one that fits, and that T cell must be primed (Chapter 4)."
**Quote:** "A typical childhood leukemia carries a handful of protein-changing mutations in all its coding DNA, about 30 million bases"
**Problem:** While this chapter thoughtfully reminds readers of `apoptosis`, `proteasome`, and `anergic`, three other points lean on earlier-chapter knowledge without a brief cue: `"silent"` refers back five chapters to Chapter 1 with no gloss; `primed` is used without reminding the reader that it means initial activation by a dendritic cell (even though `Altered self` described that process without the label); and jumping from "six billion base pairs" (in `Where mutations come from`) to "all its coding DNA, about 30 million bases" leaves a careful reader wondering why the genome just shrank 200-fold.
**Recommendation:** Add three- to five-word reminders in each spot: `"silent" (leaving the amino acid unchanged)`, `primed — activated for the first time —`, and `its protein-coding DNA — roughly 1% of the genome, about 30 million bases`.

### C06-10 · medium · consistency
**Where:** A typo in the shop window (Go Deeper box "Why most mutations stay invisible"); How many mutations a tumor carries (main text and In the Clinic callout); Trunk and branches
**Quote:** "In one patient in a trial of PD-1 blockade, a mutation altered the last two amino acids of a peptide"
**Quote:** "a cancer's typical mutation count explained roughly half of the differences in how often it responded to PD-1-blocking drugs."
**Quote:** "The same test now also flags patients whose advanced cancers are likely to respond to checkpoint inhibitors (Chapter 8)."
**Problem:** The `KEY IDEA` box in `Oncogenes and tumor suppressors` describes drugs that block immune checkpoints ("when a drug blocks them") without naming the drug class. Later sections then refer to `PD-1 blockade`, `PD-1-blocking drugs`, and `checkpoint inhibitors` without ever stating that `checkpoint inhibitors` is the standard name for those checkpoint-blocking drugs, leaving a first-time reader to connect the labels on their own.
**Recommendation:** Name `checkpoint inhibitors` explicitly in the `KEY IDEA` callout (or on first use in `How many mutations a tumor carries`) and tie `PD-1-blocking drugs` and `PD-1 blockade` back to that term.
**Suggested wording:** "On a T cell, inhibitory receptors such as PD-1 and CTLA-4, the immune checkpoints, restrain the *attack*; when a drug — a checkpoint inhibitor — blocks them ([Chapter 8](08-checkpoints.html)), the attack strengthens."

### C06-11 · medium · register-academic
**Where:** How many mutations a tumor carries, Figure "How many mutations?" (caption under the figure)
**Quote:** "Adult cancers: 32 of the 33 studies in The Cancer Genome Atlas PanCancer Atlas (about 10,000 tumors, whole-exome sequencing), via cBioPortal"
**Quote:** "the 795 primary tumors with mutation calls in cBioPortal). Counts depend on method: the published median for this younger cohort is 0.13 mutations per megabase against 1.8 for TCGA adults"
**Problem:** Even as a source note under a chart, this text drops unexplained bioinformatics jargon (`whole-exome sequencing`, `mutation calls`, `cBioPortal`) and introduces the abbreviation `TCGA` without ever pairing it with `The Cancer Genome Atlas` two sentences earlier. A non-biologist who reads the note hits an abrupt shift in register.
**Recommendation:** Pair `(TCGA)` with `The Cancer Genome Atlas` on first mention, identify `cBioPortal` as a public cancer-genomics database, and render `whole-exome sequencing` and `mutation calls` in plain language ("sequencing of protein-coding DNA", "reported mutations").
**Suggested wording:** "Adult cancers: 32 of the 33 studies in The Cancer Genome Atlas (TCGA) PanCancer Atlas (about 10,000 tumors, sequenced across their protein-coding DNA), via the cBioPortal database"

### C06-12 · medium · consistency
**Where:** Before you go: chapter takeaways
**Quote:** "neoantigens, viral antigens, cancer-testis antigens and tumor-associated antigens (self proteins a tumor overproduces or inherits from its tissue of origin), each trading tumor-specificity against how many patients share it."
**Problem:** The main text (`Four ways to look different`) and Figure 2 explicitly establish a three-way trade-off—**specific**, **shared**, and **common**—and emphasize that viral and cancer-testis antigens are *both* specific and shared, falling short only because relatively few cancers carry them. Collapsing this to a two-way trade-off between specificity and sharing misstates the chapter's own framework.
**Recommendation:** Restore the third dimension ("how many cancers carry it") in Takeaway 4 so the summary matches the main text and target map.
**Suggested wording:** "neoantigens, viral antigens, cancer-testis antigens and tumor-associated antigens (self proteins a tumor overproduces or inherits from its tissue of origin), none of which is at once tumor-specific, shared across patients and common across cancers."

### C06-13 · medium · register-dumbed-down
**Where:** Four ways to look different (main text and Figure "The target map", caption 4)
**Quote:** "They are shared and easy to find, but healthy cells carry them too, so tolerance has weakened the T cells that might attack them, and an attack risks damaging healthy tissue."
**Quote:** "Tolerance weakens natural T cells, and therapies that bypass it still risk damaging healthy tissue."
**Problem:** One chapter after learning that negative selection eliminates the most strongly self-reactive T cells in the thymus (leaving only rare or weakly binding ones), being told that tolerance "has weakened the T cells" or "weakens natural T cells" reads as imprecise—as if tolerance enfeebled individual T cells rather than culling the strongest responders and restraining the rest.
**Recommendation:** Refer to tolerance culling or restraining self-reactive T cells, or weakening the natural T-cell *response*, to stay faithful to Chapter 5's mechanism.
**Suggested wording:** "They are shared and easy to find, but healthy cells carry them too, so tolerance has culled or restrained the T cells that might attack them, and an attack risks damaging healthy tissue."

### C06-14 · low · consistency
**Where:** The hallmarks of cancer; Before you go: chapter takeaways
**Quote:** "In 2011 they provisionally added two more: rewiring the cell's energy metabolism, and the one this guide is about, **avoiding immune destruction**."
**Quote:** ""Avoiding immune destruction" is one of the recognized hallmarks of cancer."
**Problem:** Calling immune evasion "provisionally added" in 2011 without ever noting that it became established leaves the reader wondering whether the centerpiece of the entire guide is still tentative—an impression that clashes with Takeaway 3 calling it "one of the recognized hallmarks of cancer."
**Recommendation:** Either drop "provisionally" in the main text or note in a phrase that the two 2011 additions were later accepted as core hallmarks.
**Suggested wording:** "In 2011 they added two more — initially as emerging hallmarks, now widely accepted — rewiring the cell's energy metabolism, and the one this guide is about, **avoiding immune destruction**."

### C06-15 · low · consistency
**Where:** A typo in the shop window; Check your understanding: quiz
**Quote:** "that binds the peptide-binding groove of one of the patient's six or so class I HLA molecules."
**Quote:** "Months later, one tumor grew back; its cells had lost the chromosome carrying the gene for the class I molecule those T cells depended on."
**Quote:** "T cells can only recognize mutations in passenger genes, never in drivers like KRAS — drivers can be recognized too, as this very mutation shows."
**Problem:** Three small precision mismatches jar against the chapter's otherwise careful wording. First, "six or so" class I HLA molecules sounds vaguely imprecise compared with the accurate "up to six" used in Figure 3 and the Go Deeper box just below. Second, "lost the chromosome" implies losing both copies rather than one copy (Figure 3 correctly says "missing the chromosome copy"). Third, the quiz distractor refers to "passenger genes," whereas the chapter defines passengers and drivers as *mutations*, not types of genes.
**Recommendation:** Change "six or so" to "up to six," "the chromosome" to "the chromosome copy," and "mutations in passenger genes, never in drivers" to "passenger mutations, never drivers."

### C06-16 · low · density
**Where:** A society of cells
**Quote:** "start in epithelial cells, which form the sheets lining organs and covering the skin; sarcomas start in bone, muscle, fat or other connective tissue; leukemias, lymphomas and myeloma start in blood-forming and immune cells."
**Problem:** This 53-word sentence packs six cancer families and their tissues of origin into one chain of em-dashes and semicolons, making the reader juggle too many new labels at once. It also introduces `epithelial cells` without naming the noun `epithelium`, which appears later in `Evolution inside the body` and Figure 1.
**Recommendation:** Break the sentence into two or three shorter sentences and name `epithelium` alongside `epithelial cells` so later references land cleanly.
**Suggested wording:** "Carcinomas — by far the most common, including most lung, breast, colon and prostate cancers — start in epithelial cells, which form the sheets (epithelia) lining organs and covering the skin. Sarcomas start in bone, muscle, fat or other connective tissue, while leukemias, lymphomas and myeloma start in blood-forming and immune cells."

### C06-17 · low · sentence
**Where:** A typo in the shop window
**Quote:** "The body's T-cell receptor repertoire ([Chapter 3](03-adaptive.html)) must include one that fits, and that T cell must be primed (Chapter 4)."
**Quote:** "Neoantigens from drivers like KRAS G12D are especially valuable: the cancer cannot easily lose a mutation it depends on, and it is usually present in every cancer cell."
**Problem:** Two nearby sentences contain awkward antecedent shifts. In Hurdle 5, "one" refers to a *T-cell receptor*, so "that T cell" jumps to a noun that only appeared as a modifier; two lines later, the first "it" refers to "the cancer" and the second "it" switches mid-sentence to "a mutation."
**Recommendation:** Give each pronoun a clear, single grammatical referent.
**Suggested wording:** "Neoantigens from drivers like KRAS G12D are especially valuable: the cancer cannot easily lose a mutation it depends on, and that mutation is usually present in every cancer cell."

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

Of 17 findings checked, 7 are confirmed, 9 partly true and 1 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| C06-01 | partly | high → low | yes | usable |
| C06-02 | confirmed | high → medium | yes | usable |
| C06-03 | confirmed | medium → low | yes | usable |
| C06-04 | partly | medium → low | yes | usable |
| C06-05 | partly | medium → low | optional | usable |
| C06-06 | partly | medium → low | yes | needs rework |
| C06-07 | partly | medium → low | optional | usable |
| C06-08 | confirmed | medium → medium | yes | usable |
| C06-09 | partly | medium → low | optional | needs rework |
| C06-10 | rejected | medium → none | no | — |
| C06-11 | partly | medium → low | optional | usable |
| C06-12 | confirmed | medium → medium | yes | usable |
| C06-13 | confirmed | medium → low | optional | usable |
| C06-14 | confirmed | low → low | optional | needs rework |
| C06-15 | partly | low → low | yes | usable |
| C06-16 | partly | low → low | optional | usable |
| C06-17 | confirmed | low → low | yes | usable |

- **C06-01.** Line 76 ('such hits') and figure step 7 (line 227) do use a noun that otherwise occurs only in the box (lines 64-69), where it means two mutations in one gene's two copies. But 'such hits' plainly points back to the three drivers just listed, and line 50 has 'Drivers hit two kinds of gene'; nobody is lost. 'Such drivers' is the cheap fix in both places.
- **C06-02.** Line 509 never ties 'frameshift' to the three-base reading frame; its Chapter 1 pointer leads to a box (Ch 1 line 283), and the only main-text account is Ch 3 line 61, without the name. 'Such peptides' has no antecedent and stretches of protein are called neoantigens. 'Contradicts' overstates a qualification. In the rewrite keep 'usually', 'degrades', [^24] and the glossary mark.
- **C06-03.** Line 78: after line 74 ('a tumor begins as one cell'), 'the founding cell' reads as the first mutant cell, which would make KRAS and TP53 'later' mutations. 'Every cancer cell carries them' and the figure (trunk drawn from the root to the founding cancer cell, step 6) resolve it: a wording ambiguity, not an order problem. The rewrite agrees with the lung-study sentence and adds no claim.
- **C06-04.** Neither term is wasted: TMB returns in Chapters 7, 8 and 12, 'clonal' in Chapter 11, and 'clonal neoantigen' is the binding form in EDITOR-REVIEW §A. What holds is line 503's clumsy 'a tumor's tumor mutational burden' and 'differ in it'; the rewrite fixes both and adds nothing. 'A high TMB' at line 511 and 'clonal' at line 665 would be sound but optional.
- **C06-05.** Line 247: the sentence runs to 58 words and joins two points, so the split is sound. 'Tumor antigen' does precede its definition (line 251) by one paragraph, but the compound is transparent. Signal 2 was glossed in the previous chapter's main text (Ch 5 lines 89 and 219), so a reminder is not needed. The rewrite adds no claim; its 'that dendritic cell's' has a slightly loose antecedent.
- **C06-06.** 'Mismatch-repair deficient (MSI-high)' at line 507 is the first-use form prescribed by EDITOR-REVIEW §A, which STYLE.md makes binding, and the next clause explains MSI; the suggested rewording departs from that form. The takeaway point holds: line 705's 'broken DNA repair (MSI-high)' is looser than the chapter, which ties MSI-high to mismatch repair alone. Change only the takeaway, to 'broken mismatch repair (MSI-high)'.
- **C06-07.** Line 257 is the first main-text mention: earlier ones sit in boxes (Ch 1 line 416, Ch 4 line 106, Ch 5 line 72). The forward reference is marked, 'engineered receptors aimed at them' says what is engineered, and 'recognized similar proteins' gives the reason for the harm. The clause follows EDITOR-REVIEW's fix (Ch 6 item 1). The gloss is harmless; its fit with Chapter 10 was not checked.
- **C06-08.** Line 374 is as described: 49 words, 'version' twice, 'class I gene(s)' twice, and the allele's name held back to the end. Re-glossing 'allele' (Ch 4 line 113) is fine. The two-sentence rewrite keeps every fact and adds none; carry over [^22], the allele glossary mark and the escaped asterisk.
- **C06-09.** One of three holds. 'Silent' was explained in Ch 1 main text (line 151), and the hurdle title, 'Change the protein', carries its meaning. 'Primed' runs through Ch 5 (lines 109, 225, key idea). 'Coding DNA' (line 503) is unexplained after line 29's six billion base pairs, but 'roughly 1% of the genome' is a new figure (Ch 1's box says 'a small fraction') and clashes with that total.
- **C06-10.** The class was named one chapter earlier: Ch 5 introduces immune checkpoints in main text (line 101) and its always-visible clinic callout says 'Checkpoint inhibitors for cancer... antibodies that block CTLA-4 or PD-1' (line 290). Ch 6's key idea (line 61) repeats 'immune checkpoints' and 'a drug blocks them'. 'PD-1-blocking drugs' is a plain description of a subset. The suggested insertion is harmless but not needed.
- **C06-11.** Line 518 is the chart's source-and-method note, where exact names (cBioPortal, whole-exome sequencing) belong, and no argument depends on it. 'TCGA' used without being paired with the full name is a real slip. The rewrite adds no claim (the data block gives the 30-megabase exome). The same sentence is repeated in the spec (lines 561-567) and would have to match.
- **C06-12.** Line 703 says each kind trades specificity against sharing. Line 261 and the figure (goal, steps 1 and 3) set out three properties and say viral and cancer-testis antigens are both specific and shared, limited only by how few cancers carry them. The takeaway is therefore wrong for two of the four kinds. The rewrite restates line 261 and adds nothing.
- **C06-13.** Lines 259 and 347 (caption 4). Ch 5 says the thymus 'only keeps or discards cells; it never improves a receptor' (line 59) and that self-reactive cells are 'deleted in the thymus or held in check outside it' (line 193), so 'weakened the T cells' is loose by the guide's own account. It is a loose verb, not a dumbed-down register. Use Ch 5's 'deleted or restrained', not 'culled'.
- **C06-14.** Line 233 says 'provisionally added', line 702 says 'recognized', and the box (line 240) covers only the 2022 proposals, so nothing reconciles them. The rewrite's 'now widely accepted' is a new claim, and dropping 'provisionally' removes a fact. To reconcile without adding anything, drop 'recognized' from the takeaway; otherwise the later status needs checking and a source.
- **C06-15.** Two of three hold: 'six or so' (line 380) against 'up to six' (lines 485, 492) and Ch 4's 'at most six'; and 'passenger genes' (line 685) against passengers defined as mutations (line 48). 'Lost the chromosome carrying the gene' (line 372) already picks out one copy and does not imply both, though matching the caption's 'chromosome copy' (line 487) costs nothing.
- **C06-16.** Line 25 is a parallel list of three families and their tissues, about 50 words, and reads without trouble; 'too many labels' overstates. The noun point holds: 'epithelium' appears at line 76 and in figure step 1 after only 'epithelial cells' here, and no earlier chapter uses the noun. Adding '(epithelia)' is enough; the split is optional. The rewrite also swaps 'among them' for 'including'.
- **C06-17.** Line 382: 'one' is a receptor and 'that T cell' the cell bearing it, clear in context but loose. Line 384: the first 'it' is the cancer, the second the mutation. The rewrite of line 384 fixes that and adds nothing. No wording is given for hurdle 5; 'must include a receptor that fits, and the T cell carrying it must be primed' would do.

### On the assessment

The three priorities are real in substance but overrated: 'hits' is a low-severity looseness, the frameshift paragraph is medium, and the third bundles mostly optional items, one of which (rewording the MSI-high introduction) conflicts with the binding first-use form. The fixes my check supports most are the HLA-C*08:02 sentence, the frameshift paragraph and Takeaway 4. Clarity, register and order at 4 are fair; 3 for introduction of terms is too harsh, since TMB and 'clonal' return in later chapters and signal 2, priming and checkpoint inhibitors were introduced in Chapters 4 and 5.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 14 applied, 2 applied another way, 1 left as they were. The edit was then checked against the chapter's earlier text for added, lost or altered facts, read against the other chapters, and compared with the earlier text by blind judges. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| C06-01 | applied | 'such hits' became 'such drivers' in Evolution inside the body; clonal-evolution caption 7 now 'several rare drivers must arise in the same lineage'. |
| C06-02 | applied | Frameshift paragraph rewritten: three-base reading frame explained, 'frameshift mutation' named and marked, protein stretch separated from peptides cut from it, 'enriched' replaced; 'usually', 'degrades', [^24] kept. |
| C06-03 | applied | Trunk now 'the mutations already present in the cell that founds the cancer, including the drivers accumulated on the way'; branches 'arise later, as the cancer grows'. |
| C06-04 | applied | TMB sentence: 'is called tumor mutational burden'; 'TMB differs about 150-fold between typical tumors of different kinds'. Optional parts too: 'a high TMB' as biomarker; 'clonal neoantigens' twice in the McGranahan paragraph. |
| C06-05 | applied | Altered self: split the 58-word sentence after 'permit an attack'. 'Tumor antigen' and 'signal 2' left as the note allows. |
| C06-06 | applied | Takeaway 6 only: 'broken DNA repair (MSI-high)' became 'broken mismatch repair (MSI-high)'. First-use form in the main text untouched. |
| C06-07 | applied | Cancer-testis paragraph: 'engineered T cells, which are given a chosen receptor'; 'aimed at them' became 'aimed at these antigens' to keep the antecedent clear. |
| C06-08 | applied | HLA-C*08:02 sentence split in two: allele named first, 'version' and 'class I gene' each once, frequency in its own sentence; [^22] on both. |
| C06-09 | applied another way | Only the confirmed part: 'coding DNA' became 'protein-coding DNA, which at about 30 million bases is a small fraction of the genome' (Ch 1 box's wording, not '1%'). 'Silent' and 'primed' left. |
| C06-10 | left as it was | Rejected in verification: checkpoint inhibitors were named in Chapter 5. |
| C06-11 | applied another way | TMB chart caption: '(TCGA)' paired with The Cancer Genome Atlas. Exact method names (whole-exome sequencing, cBioPortal, mutation calls) kept, as the note says they belong there. |
| C06-12 | applied | Takeaway 4 now ends 'No kind is at once tumor-specific, shared between patients and carried by most cancers', restoring the third property. |
| C06-13 | applied | 'Weakened' became 'deleted or restrained' (Ch 5's terms) in the tumor-associated antigens paragraph and in target-map caption 4. |
| C06-14 | applied | Per the note: dropped 'recognized' from takeaway 3; 'provisionally added' in the main text unchanged. No claim about later acceptance added. |
| C06-15 | applied | 'six or so' became 'up to six' (hurdle 3); 'lost the chromosome copy' (Rosenberg case); quiz distractor now 'passenger mutations, never drivers like KRAS G12D'. |
| C06-16 | applied | A society of cells: added '(epithelia)' after 'the sheets'. Sentence not split. |
| C06-17 | applied | Hurdle 5: 'a receptor that fits, and the T cell carrying it must be primed'. KRAS sentence: second 'it' became 'that mutation'. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **A-01** (applied). Frameshift tied to the three-base reading frame in the paragraph itself; the Chapter 1 pointer now sits on 'read three bases at a time, as codons' only.
- **2** (applied). No Go-deeper box renamed.
- **3** (applied). Chapter 10 not opened or searched; the engineered-T-cell gloss (C06-07) judged from Chapters 1 to 5, where the term appears only in boxes.
