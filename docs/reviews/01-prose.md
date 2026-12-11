# Chapter 1: Cells, Proteins and Molecular Recognition — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

**Verdict:** Chapter 1 is written in clear, disciplined, engaging prose that respects an intelligent non-biologist without slipping into textbook stiffness or condescension. Its explanations of scale, cell chemistry, protein folding, and molecular binding are unusually legible. The main weaknesses are structural: key immune cell names appear throughout the chapter long before they are introduced, and a long sickle-cell and gene-therapy detour hides its connection to immunity and cancer until an isolated closing sentence.

**Scores:**
- **Clarity of language: 4/5** — Direct, concrete sentences carry complex mechanisms well, with only a few overloaded sentences and minor wording snags.
- **Register: 5/5** — Strikes the exact balance between scientific precision and plain speech, avoiding both academic stiffness and dumbed-down cheerfulness apart from one unnecessary clinical drug name.
- **Introduction of terms: 3/5** — Most molecular terms are cleanly glossed in place, but T cells, B cells, macrophages, blood-forming stem cells, and lymph nodes are used well before they are explained, and one quiz explanation relies on terms confined to a collapsed box.
- **Order and narrative flow: 3/5** — The broad arc from scale to molecules to immune cells works well, but the sickle-cell section loses the thread of why mutations matter here, and the immune-cell catalog bundles too many organs and cell types together.

**Narrative:** The chapter opens with a sharp question—how cells without eyes or a target list recognize anything—and builds methodically through scale, cell membranes, diffusion, DNA-to-protein expression, and 3D folding. The line of argument briefly loses its way in *One letter can change everything*, which spends paragraphs on sickle-cell disease, hemoglobin C crystals, and an always-visible CRISPR gene-therapy callout before revealing in one late sentence that mutations matter because they drive cancer. The thread snaps back cleanly through *Receptors*, *How molecules bind*, and *What "self" means to a molecule*, though those sections repeatedly lean on T cells and B cells that are only introduced afterward in *The cells of the immune system*. *The problem ahead* then pulls the cast together effectively through a flu timeline and cancer as *altered self*.

**Most important to fix:**
1. Introduce T cells, B cells, and macrophages briefly on first mention (or defer naming them until *The cells of the immune system*), and fix the circular definition of *lymphocyte* in Section 1.
2. Motivate *One letter can change everything* up front as the basis of cancer mutations, trim the clinical sickle-cell detour (especially the premature jargon in its callout), and align Figure 2's codons with the main text.
3. Unpack *The cells of the immune system* so *lymph nodes* and *lymphoid organs* are introduced cleanly before or outside the overloaded 93-word location bullet, and remove optional-box terms (*splicing*) from the quiz feedback.

**Keep:** Preserve the opening hook, the closing *altered self* framing, and the chapter's restraint in avoiding premature jargon (transcription, translation, MHC, CD4/CD8). Keep the lean *Inside a cell* and *Machines made of shape* sections, the everyday anchors (COVID-19 mRNA vaccines, insulin, caffeine), the lock-and-key correction, the quantitative *Affinity by the numbers* box, and the concise blood-test callout.

## Findings

### C01-01 · high · term-not-introduced
**Where:** Seven powers of ten (and Figure "Seven powers of ten"); Receptors: how a cell feels its world; How molecules bind (`GO DEEPER` box "Affinity by the numbers"); What "self" means to a molecule
**Quote:** "A resting lymphocyte, the family of immune cells that includes T cells and B cells, is about 7 µm across"
**Quote:** "two kinds of immune cell, a large macrophage and a small T cell, sit in the tissue."
**Quote:** "The immune system's most specific cells, T cells and B cells, are not born knowing which shapes are self."
**Problem:** T cells, B cells, and macrophages appear repeatedly across the first 70% of the chapter—including in Section 1 as the explanation of `lymphocyte` (alongside an unexplained "resting" and an awkward singular-to-family apposition), in Figure 1, in `Receptors`, in `Affinity by the numbers` (where a B cell judges antibodies before the reader knows B cells make them), and as the main actors in `What "self" means to a molecule`—yet none of them is introduced until `The cells of the immune system` near the end. A careful first-time reader keeps encountering unexplained cell names without knowing what they do.
**Recommendation:** Either avoid naming specific immune cell types until `The cells of the immune system` (e.g., speaking of "a typical small immune cell" in Section 1 and glossing `macrophage` and `T cell` briefly in Figure 1) or add a one-clause gloss when T cells, B cells, and macrophages first appear—such as identifying T and B cells as the specialized immune cells introduced later in the chapter, as the text already does gracefully for `Receptors, described below`. Drop "resting" in Section 1 unless explained, and fix the apposition ("Lymphocytes, a family of immune cells...").

### C01-02 · medium · narrative
**Where:** One letter can change everything
**Quote:** "a change in a single DNA base, one kind of mutation, can alter an amino acid, a protein's shape, a cell's behavior and sometimes a person's health."
**Quote:** "Cancer, as [Chapter 6](06-cancer.html) explains, is driven by mutations that accumulate in a cell's DNA, and some of them change proteins in ways the immune system can, in principle, detect."
**Problem:** The chapter's opening roadmap never mentions mutations, and this section spends three paragraphs on sickle-cell disease, a fourth on hemoglobin C crystals and inheritance, a six-step figure, a collapsed box, and an always-visible two-paragraph callout on sickle-cell gene therapy before revealing why any of this matters to the immune system or cancer in a single stranded sentence at the end. Along the way, the reader loses sight of the chapter's central question about molecular recognition and wonders why they are reading a clinical hematology digression.
**Recommendation:** Mention mutations in the opening roadmap and open `One letter can change everything` with the link to cancer and immune detection (presenting sickle-cell hemoglobin explicitly as the clearest single-base illustration of how a DNA change alters a protein). Trim the hemoglobin C clinical details and shorten or relocate the Casgevy callout so the section returns smoothly to molecular recognition.

### C01-03 · medium · term-not-introduced
**Where:** One letter can change everything (`IN THE CLINIC` callout); The cells of the immune system
**Quote:** "One of them, exagamglogene autotemcel (Casgevy), was the first medicine based on CRISPR gene editing to be approved in the US."
**Quote:** "Doctors collect the patient's own blood-forming stem cells, edit them in the lab, and return them after high-dose chemotherapy clears out the old ones."
**Quote:** "Almost all of them trace their ancestry to rare blood-forming stem cells in the bone marrow, the soft tissue inside bones"
**Problem:** Because `IN THE CLINIC` callouts are always visible, the reader encounters `blood-forming stem cells` here 83 lines before the main text introduces them, and neither passage actually defines what a stem cell is. The same two sentences also drop an unexplained acronym (`CRISPR`) and a dense nonproprietary drug name (`exagamglogene autotemcel`) that adds clinical clutter without helping the reader understand the concept.
**Recommendation:** Drop `exagamglogene autotemcel`, give `CRISPR` a brief plain gloss ("a tool for editing DNA"), and define `blood-forming stem cells` on whichever appearance comes first (as the rare self-renewing cells in bone marrow that produce all blood and immune cells).
**Suggested wording:** "One of them, Casgevy, was the first US-approved medicine built on CRISPR, a tool for editing DNA. Doctors collect the patient's own blood-forming stem cells—the self-renewing cells that produce blood and immune cells—edit them in the lab, and return them after chemotherapy clears out the old ones."

### C01-04 · medium · order
**Where:** The cells of the immune system
**Quote:** "Dendritic cells sample the tissue around them and carry what they collect to the lymph nodes, where they activate T cells."
**Quote:** "**About 39% are in the other lymphoid organs**, where lymphocytes form, mature or gather: the lymph nodes, spleen and thymus."
**Problem:** The dendritic-cell bullet relies on two terms not yet explained—`T cells` (introduced five lines later) and `lymph nodes` (explained eleven lines later). Then the location list refers to "the *other* lymphoid organs" even though `lymphoid organ` has not been defined and the previous bullet never called bone marrow one; it also invokes `lymphocytes`, a word unused since Section 1 and never connected to the T, B, and NK cells listed directly above.
**Recommendation:** State briefly in the bone-marrow sentence that bone marrow and the lymph nodes, spleen, and thymus are the body's lymphoid organs (where lymphocytes—T, B, and NK cells—develop or gather), and gloss `lymph nodes` on first mention in the dendritic-cell bullet (or introduce the lymphoid organs just before the cell list).

### C01-05 · medium · density
**Where:** The cells of the immune system
**Quote:** "Lymph nodes are bean-sized organs, hundreds of them, along the vessels that drain lymph (the clear fluid that seeps out of tissues) back toward the blood."
**Problem:** Within twenty lines, this section introduces roughly eighteen cell types, organs, and compartments, and the second bullet of the four-item location list balloons to 93 words beside three bullets of 12 to 15 words each. Stuffing definitions of lymphoid organs, lymph nodes, lymph, T- and B-cell trafficking, the spleen, the thymus, and the "T" etymology into one percentage bullet breaks the scan of the list and overloads a single stop.
**Recommendation:** Keep the four-bullet location breakdown short and parallel ("**About 39% are in the other lymphoid organs**—the lymph nodes, spleen and thymus"), and move the short plain-language descriptions of lymph nodes, lymph, spleen, and thymus into a dedicated paragraph right before or after the list.

### C01-06 · medium · term-not-introduced
**Where:** CHECK YOUR UNDERSTANDING: QUIZ
**Quote:** "a single-base swap usually changes at most one amino acid or ends the chain early; rarer changes to a start, stop or splicing signal can alter longer stretches."
**Problem:** A reader who skips the collapsed `GO DEEPER` box "Reading the genetic code" has never seen `splicing` (which appears only inside that optional box), and the main text never introduces a `start` signal either (it appears only in Figure 2 and that box). Running into unexplained terms in the quiz feedback undermines the check-your-understanding exercise and breaks the rule that the spine must not rely on collapsed boxes.
**Recommendation:** Rewrite the feedback so it stays accurate without relying on `splicing` or `start` signals from the collapsed box.
**Suggested wording:** "a single-base swap usually changes at most one amino acid or ends the chain early; only rare changes to the signals that control how a gene is read alter longer stretches."

### C01-07 · medium · consistency
**Where:** One letter can change everything (and Figure "From gene to protein")
**Quote:** "The cause is a change in a single DNA base that turns the codon GAG into GTG (GUG in the mRNA copy)."
**Quote:** "Each codon specifies one amino acid or a stop: AUG means "start" (methionine), GUG means valine, CAU means histidine, and so on."
**Problem:** Right after the text introduces `GUG` (valine) as the sickle-cell mutation at position 6, Figure 2 illustrates the *normal* beta-globin gene and reads out `GUG means valine` as the second codon—creating a momentary double take because normal beta-globin also begins with a valine. In addition, when a reader tries Step 6 looking for "position 6," `GAG` sits at the seventh codon because the initial methionine is trimmed off, a fact hidden inside the collapsed `GO DEEPER` box (and Caption 1 names `beta-globin` without explicitly equating it to `the beta chain` from two paragraphs earlier).
**Recommendation:** In Figure 2 Caption 1, connect `beta-globin` explicitly to `the beta chain of hemoglobin`; in Caption 4 or 6, note in one clause that the first methionine is later trimmed off (making codon 7 the sickle-cell "position 6") and clarify that the normal chain already begins with a harmless valine at its start.

### C01-08 · medium · narrative
**Where:** Machines made of shape; One letter can change everything
**Quote:** "its hydrophobic amino acids pack into the interior and the hydrophilic ones stay on the surface"
**Quote:** "That hydrophobic patch sits on the protein's surface. When oxygen runs low, it lets hemoglobin molecules bind to their neighbors and stack into long, stiff fibers"
**Problem:** Twenty lines after teaching that hydrophobic amino acids tuck into a protein's interior away from water, the chapter says the sickle-cell valine sits on hemoglobin's surface and "lets hemoglobin molecules bind to their neighbors" without bridging either step. A careful reader is left to wonder why this hydrophobic amino acid stays on the surface and why being hydrophobic makes hemoglobin molecules stick together.
**Recommendation:** Add a short clause tying the exposed valine directly back to the hydrophobicity principle just introduced: the rest of the chain still folds normally, leaving the hydrophobic patch exposed to water, so under low oxygen it sticks to neighboring hemoglobin molecules to escape the water.
**Suggested wording:** "Left exposed on the protein's surface, that hydrophobic patch avoids the surrounding water when oxygen runs low by sticking to neighboring hemoglobin molecules, stacking them into long, stiff fibers that bend the red blood cell into a rigid crescent, or sickle."

### C01-09 · medium · density
**Where:** Seven powers of ten; One letter can change everything
**Quote:** "It is a small amount of genetic material in a coat of protein (proteins are the molecules that do most of the work in cells), often wrapped in an envelope of membrane taken from the last cell it left"
**Quote:** "At the sickle position itself, a different typo, GAG to AAG, puts in lysine, which is charged (positively, where glutamic acid is negative) rather than hydrophobic."
**Problem:** Both sentences ask the reader to hold too many nested qualifications in mind at once. The virus sentence runs to 57 words, interrupting its definition of a virus with a parenthetical definition of protein and then chaining three more clauses; the lysine sentence packs five commas and a parenthetical contrast inside a paragraph that also introduces silent mutations, stop codons, hemoglobin C, solubility, crystal formation, and inheritance.
**Recommendation:** Split the virus sentence in two (defining `protein` in a short companion clause or its own sentence before describing replication) and break up or streamline the hemoglobin C sentence so each clause carries one idea.

### C01-10 · low · narrative
**Where:** The cells of the immune system
**Quote:** "B cells make antibodies. Once activated, some become plasma cells, which secrete antibodies in large quantities. About 70% of plasma cells live in the wall of the gut."
**Problem:** Two small snags sit in this bullet. First, the gut-wall statistic arrives without any explanation of why it matters—gut microbes and food proteins appeared only in collapsed `GO DEEPER` boxes, not in the main text—making it read like stray trivia in an already dense list. Second, lines 132, 180, and 215 all state that both T and B cells carry specific receptors, yet the B-cell bullet mentions only antibodies and omits receptors.
**Recommendation:** Note that B cells also carry specific receptors, and either cut the gut plasma-cell figure or add a few words explaining why so many sit there (guarding a lining constantly exposed to microbes and food).
**Suggested wording:** "B cells also carry specific receptors, and they make antibodies. Once activated, some become plasma cells, which secrete antibodies in large quantities."

### C01-11 · low · term-not-introduced
**Where:** Opening; How molecules bind
**Quote:** "That holds for a white blood cell (the general name for any immune cell) detecting a microbe, for an antibody binding a virus"
**Quote:** "This property, called cross-reactivity, is both useful (one receptor can cover several threats) and dangerous (a receptor can bind a self molecule that resembles its target)."
**Problem:** Two small premature term uses appear just before their definitions. In the opening, `white blood cell` is glossed inline while `antibody` right next to it waits eight lines to be explained; in `How molecules bind`, `a self molecule` uses `self` in its technical immunological sense right before the next section (`What "self" means to a molecule`) introduces the term.
**Recommendation:** Add a short appositive to `antibody` on line 8 (or let it refer to "an immune protein binding a virus" until Section 1 introduces antibodies), and write "one of your own molecules" instead of "a self molecule" in `How molecules bind` so the technical term `self` lands cleanly in the following section.

### C01-12 · low · consistency
**Where:** Seven powers of ten; The cells of the immune system (`IN THE CLINIC` callout); BEFORE YOU GO: CHAPTER TAKEAWAYS
**Quote:** "The coronavirus behind COVID-19 is roughly 90–100 nanometers (millionths of a millimeter) wide. An antibody, the Y-shaped protein your immune system makes to bind specific targets, spans about 10–15 nm"
**Quote:** "A routine blood test counts white blood cells per microliter of blood, typically several thousand."
**Quote:** "The immune system is about 1.8 trillion cells weighing about 1.2 kg. Most live in the bone marrow and the other lymphoid organs, and only about 2% are in the blood."
**Problem:** Unit introductions and population qualifiers are slightly inconsistent. Section 1 introduces `µm` after `micrometers` but uses `nm` without ever introducing `(nm)` after `nanometers`; the blood-test callout leaves `microliter` unglossed even though every other metric unit in the chapter is glossed; and the "in an adult man" qualifier carefully included at line 196 drops away in Figure 4 and Takeaway 5, making the 1.8 trillion / 1.2 kg figure sound universal (and using `kg` instead of `kilograms`).
**Recommendation:** Write `nanometers (nm, millionths of a millimeter)` in Section 1, briefly gloss `microliter` ("a tiny drop, one millionth of a liter") in the blood-test callout, and add "in an adult" or "roughly 1.5–2 trillion cells" (or keep "in an adult man") consistently in Figure 4 and Takeaway 5.

### C01-13 · low · sentence
**Where:** Seven powers of ten (Figure "Seven powers of ten"); Genes and how they are read; The problem ahead
**Quote:** "A virus is not a cell but genetic material packed with protein, here wrapped in a membrane envelope studded with spikes: an enveloped virus, drawn with a coronavirus's sizes."
**Quote:** "(Red blood cells, the most numerous cells of all, have no nucleus and carry none.) Stretched out, the DNA in one such cell would be about two meters long."
**Quote:** "Once the virus is gone, most of the expanded T and B cells die, and memory cells remain ([Chapter 3](03-adaptive.html))."
**Problem:** Three small sentence-level snags briefly trip the eye. "A coronavirus's sizes" is an awkward plural; "one such cell" has to jump backward over a full-sentence parenthetical about DNA-free red blood cells to find its antecedent; and "expanded T and B cells" slips into immunologist shorthand (from *clonal expansion*) that sounds as if the cells grew physically larger rather than multiplied in number.
**Recommendation:** Change "a coronavirus's sizes" to "a coronavirus's dimensions" (or "proportions"), replace "one such cell" with "one nucleated cell" (or "one of those cells" after moving the red-blood-cell note to the end of the paragraph), and replace "expanded T and B cells" with "newly multiplied T and B cells."

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

Of 13 findings checked, 6 are confirmed, 7 partly true and 0 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| C01-01 | partly | high → medium | yes | usable |
| C01-02 | partly | medium → low | yes | needs rework |
| C01-03 | partly | medium → low | optional | needs rework |
| C01-04 | confirmed | medium → medium | yes | usable |
| C01-05 | confirmed | medium → low | yes | usable |
| C01-06 | confirmed | medium → low | yes | usable |
| C01-07 | partly | medium → low | optional | needs rework |
| C01-08 | confirmed | medium → low | optional | needs rework |
| C01-09 | partly | medium → low | yes | usable |
| C01-10 | partly | low → low | optional | needs rework |
| C01-11 | confirmed | low → low | yes | usable |
| C01-12 | partly | low → low | optional | usable |
| C01-13 | confirmed | low → low | yes | usable |

- **C01-01.** Real at draft line 19: 'A resting lymphocyte, the family…' sets a singular against a family, defines lymphocyte by two unknown names and leaves 'resting' unexplained. Overstated elsewhere: Figure 1 says 'two kinds of immune cell', lines 304 and 425 present T and B cells as the most specific cells, and nothing needs their functions before line 454. Fix that sentence; gloss 'resting', do not drop it.
- **C01-02.** The roadmap (line 15) omits mutations, and the cancer sentence (line 292) is stranded after the figure, box and callout: both true. But line 143 states the section's purpose (sequence sets shape, so one base can change a protein), so the thread is not lost. Add mutations to the roadmap and move line 292 up; do not trim hemoglobin C, which feeds the figure's sandbox, or the callout.
- **C01-03.** The callout (line 287) does use 'blood-forming stem cells' before line 443, but 'blood-forming' and 'CRISPR gene editing' gloss themselves well enough for a clinic note. The wording drops the generic drug name (the guide pairs generic and brand, as in Chapter 8) and 'high-dose', adds the new claim 'self-renewing', and glosses CRISPR redundantly. At most add a short gloss of stem cells.
- **C01-04.** Line 449 uses 'lymph nodes' eleven lines before line 460 explains them, and 'the other lymphoid organs' (line 460) presupposes that bone marrow is one, which is never said. Two details are overstated: line 460's relative clause does define lymphoid organs, and line 19 tied lymphocytes to T and B cells. The fix is sound; calling NK cells lymphocytes is new to the main text but matches the glossary.
- **C01-05.** Line 460 runs to 92 words and holds four definitions (lymph nodes, lymph, spleen, thymus) against 13 to 17 words in the three sibling bullets. Nothing is hard to read, so this is list structure, not lost thread. Moving the organ descriptions into a paragraph after the list is sound, and would settle the lymph-node part of C01-04 if a clause is also added at line 449.
- **C01-06.** 'Splicing' occurs only in the box 'Reading the genetic code' (line 281) and in this quiz explanation (line 595); 'start' occurs only in Figure 2's caption 4 and the same box, while the main text names only the stop codon (line 119). It is one distractor's explanation, so the cost is small. The suggested wording adds no claim and fits.
- **C01-07.** The position-6 claim fails: the figure spec labels ATG 'START' and numbers the next codons 1 to 8, so the first GAG is shown as codon 6 and the methionine is drawn trimmed. 'GUG means valine' in caption 4 is simply the gene's second codon and consistent with line 145. Only the caption 1 point holds: 'beta-globin' is not tied to the 'beta chain' of line 145.
- **C01-08.** Lines 127 and 147 do leave the step unstated; 'That hydrophobic patch' also has no antecedent beyond 'valine, which is hydrophobic'. A reader can infer it from line 125 (hydrophobic groups cluster). The suggested sentence uses 'sticking' (STYLE: bind), is teleological, runs past 40 words, and adds the claim that binding happens to escape water. A plain clause saying exposed hydrophobic surfaces bind one another would do.
- **C01-09.** The virus sentence (line 21) is 57 words with a parenthetical definition of protein inside it: confirmed, and splitting it is sound. The lysine sentence (line 151) is 26 words and reads cleanly; the real overload is its paragraph, nine sentences and 143 words against STYLE's two to five. Break that paragraph at 'What a base changes to matters as much as where it falls.'
- **C01-10.** The B-cell bullet (line 455) omits receptors while lines 304, 425, 460 and 578 give B cells specific receptors: true, and worth a clause. The 70% gut figure matches the census numbers in the neutrophil and macrophage bullets and the figure's plasma-cell description. The suggested wording silently deletes that cited figure, and the proposed reason for it would be a new main-text claim.
- **C01-11.** Both uses are as described: 'antibody' at line 13 is glossed at line 21, and 'a self molecule' (line 317) precedes the definition of self at line 423. Only the second is worth changing; 'one of your own molecules' fits and adds nothing. Leave the opening alone: its sentence already carries one parenthetical gloss, and 'antibody' there is one example in a list.
- **C01-12.** 'nm' is used at line 21 without being attached to 'nanometers', unlike 'µm' at line 19: confirmed. Takeaway 5 (line 615) drops 'in an adult man' and writes 'kg' where the text writes 'kilograms'. Figure 4 needs nothing: its always-visible source line names a reference 73-kg adult man. Skip the microliter gloss; 'a tiny drop' talks down to this reader.
- **C01-13.** All three are as described: 'a coronavirus's sizes' (Figure 1, caption 6), 'one such cell' following the parenthesis about red cells with no DNA (line 113), and 'expanded T and B cells' (line 580), though line 578 has just said they multiply. Use 'dimensions' (not 'proportions'), move the red-cell parenthesis after the two-meter sentence instead of adding 'nucleated', and 'newly multiplied' adds no claim.

### On the assessment

Its three priorities are half supported: the long lymph-organ bullet, the late lymph-node gloss, the box-only terms in the quiz and the awkward lymphocyte sentence are real, but the T-cell and B-cell problem is overstated, the sickle-cell section does state its purpose, and the Figure 2 codon complaint is wrong against the figure's own numbering. Clarity 4 and register 5 are fair; 3 for terms and 3 for order are each about a point too harsh, since nearly every term is glossed at first use and no finding verified above medium.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 12 applied, 1 applied another way, 0 left as they were. The edit was then checked against the chapter's earlier text for added, lost or altered facts, read against the other chapters, and compared with the earlier text by blind judges. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| C01-01 | applied | Seven powers of ten: 'Lymphocytes, the family… are about 7 µm across when resting (not activated)'; fixed apposition, glossed 'resting'. Other T/B-cell uses left, per verification. |
| C01-02 | applied | Roadmap adds 'how a change in a gene can alter a protein'; cancer paragraph moved up, after the hemoglobin C paragraph, ending with the figure pointer; example reworded as 'the sickle-cell change in hemoglobin'. |
| C01-03 | applied | Clinic callout: short gloss '(the bone-marrow cells that produce every type of blood cell)'. Generic name, 'high-dose' and CRISPR wording kept. |
| C01-04 | applied another way | Dendritic-cell bullet glosses lymph nodes; NK bullet calls NK cells innate-branch lymphocytes; new paragraph after the location list names the bone marrow among the lymphoid organs. |
| C01-05 | applied | 39% bullet shortened to 'in the lymph nodes, spleen and thymus'; organ and lymph descriptions moved to a paragraph after the list, [^16] kept. |
| C01-06 | applied | Quiz explanation: 'start, stop or splicing signal' became 'an existing start or stop codon, or … another signal that controls how a gene is read'. |
| C01-07 | applied | Figure 2 caption 1: beta-globin is now 'the beta chain of hemoglobin'. Codon-numbering points left, as the verification found them wrong. |
| C01-08 | applied | Sickle paragraph: valine sits on the surface forming an exposed hydrophobic patch, and hydrophobic surfaces in water tend to bind one another; 'it' became 'the patch'. |
| C01-09 | applied | Virus sentence split into three, protein gloss as end clause; mutation-effects paragraph split at 'What a base changes to matters…'. Lysine sentence unchanged. |
| C01-10 | applied | B-cell bullet: 'Like T cells, B cells each carry a receptor tuned to one particular target'. 70% gut figure kept, no reason added. |
| C01-11 | applied | Cross-reactivity bullet: 'a self molecule' became 'one of your own molecules'. Opening 'antibody' left alone, per verification. |
| C01-12 | applied | 'nanometers (nm, …)' in Seven powers of ten; Takeaway 5 now 'An adult man's immune system… 1.2 kilograms'. Microliter gloss and Figure 4 skipped, per verification. |
| C01-13 | applied | Caption 6 'dimensions'; red-cell parenthesis moved after the two-meter sentence; 'expanded' became 'newly multiplied' in The problem ahead. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **Ch 6 frameshift pointer** (applied). No change here, as instructed.
- **Go-deeper box names** (applied). No box renamed.
- **Supervisor, after the final blind round** (applied). One letter can change everything: the pointer after the cancer sentence now reads 'each of the single-base changes described above', so it cannot be taken for cancer mutations.
