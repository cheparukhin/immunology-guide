# Chapter 5: T Cells: Selection, Killing and Regulation — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The text below is the reviewer's, unedited. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

**Verdict:** This is strong, confident science writing—concrete, mechanistically clear, and nearly free of hype or academic stiffness. Its main problems are structural rather than stylistic: T-cell regulation is split awkwardly across the middle of the chapter, and several important terms appear before they are introduced, without expansion, or only inside collapsed boxes.

### Scores

- **Clarity of language: 4/5** — Direct, concrete prose that explains subtle mechanisms cleanly, aside from a few crowded sentences and minor phrasing slips.
- **Register: 4/5** — Respects an adult non-biologist throughout, slipping only on a few unexpanded acronyms, lab phrasing ("rounding up"), and an unmotivated mention of the Fc region.
- **Introduction of terms: 3/5** — Most new terms get crisp glosses, but several key ones (`PD-1`, `PD-L1`, `primed`, `terminally exhausted`, `TCF1+`) appear prematurely, undefined, or only in optional boxes.
- **Order and narrative flow: 3/5** — Individual sections flow well, yet placing `Tolerance outside the thymus` before `The kill` and `The helpers` splits regulation in two and leaves checkpoints dangling.

### Narrative

The chapter opens vividly with Jacques Miller's mouse experiments and builds a clear explanation of positive selection, negative selection, and AIRE. The thread frays at the end of `Tolerance outside the thymus`: after explaining ignorance, anergy, and Tregs, the fourth layer—immune checkpoints, or brakes—gets one bare sentence and disappears without a signpost as the chapter shifts to `The kill` and `The helpers`. That split causes downstream snags: `The kill` drops `PD-L1` and `PD-1` cold before `The brakes` introduces them, and `primed` appears in `The kill` fifty lines before `The helpers` defines it. From `The brakes` onward, momentum returns, carrying the reader smoothly through CTLA-4, PD-1, chronic exhaustion, the stem-like reserve, and a well-paced Part I capstone.

### Most important to fix

1. **Resolve the premature `PD-1` and `PD-L1` mention** at the end of `The kill` and spell out `PD-L1` on first proper use.
2. **Repair the split around the brakes:** add a clear bridge at the end of `Tolerance outside the thymus` explaining why checkpoints wait until after killing and helping, or move peripheral tolerance after `The helpers` to match the chapter's title and opening question.
3. **Fix term and context leaks:** add the missing checkpoint-drug context to the melanoma study, define `terminally exhausted` in the main text, drop unexplained `TCF1+` notation from the quiz and takeaways, move the `primed` gloss to first use, and expand `TGF-β` and `CAR`.

### Keep

Keep the opening with Miller's mice, the clear explanation of why weak binding to self-MHC enables foreign recognition, the time-stamped account of perforin and granzymes at the immunological synapse, the framing of exhaustion as an adaptation rather than fatigue, and the Part I timeline figure and handoff to cancer.

## Findings

### C05-01 · high · term-not-introduced
**Where:** The kill (and Figure "How a killer T cell kills", caption 8); The brakes
**Quote:** "It also makes nearby cells display PD-L1, which engages PD-1, one of the T cell's brakes."
**Quote:** "B7 sits mainly on dendritic cells, but PD-1's main ligand, PD-L1, can be expressed by many kinds of cells, from organ linings to tumor cells, whenever they sense IFN-γ."
**Problem:** At the close of `The kill`, the first-time reader encounters two brand-new acronyms (`PD-L1` and `PD-1`) with no explanation of what `PD-L1` is (even calling it a ligand appears only in the figure caption), no introduction of `PD-1` until eighty lines later in `The brakes`, and no explanation yet of why an attacking T cell's IFN-γ would trigger a brake. Even when `The brakes` finally introduces `PD-1` as "programmed death-1," `PD-L1` is never spelled out anywhere in the chapter.
**Recommendation:** Either remove the PD-L1 sentence from `The kill` (since `The brakes` teaches the full IFN-γ–PD-L1–PD-1 feedback loop) or briefly explain what PD-L1 is and point forward to `The brakes`. When `PD-1` and `PD-L1` are properly introduced in `The brakes`, spell out `PD-L1` ("programmed death-ligand 1").
**Suggested wording:** "It also prompts nearby cells to display a surface protein called PD-L1, which engages one of the T cell's brakes, PD-1—a self-limiting feedback loop we return to in The brakes."

### C05-02 · high · order
**Where:** Tolerance outside the thymus; The brakes
**Quote:** "and they use CTLA-4, one of the T cell's brakes, to make dendritic cells less able to activate other T cells."
**Quote:** "The last layer is built into every T cell: inhibitory receptors called immune checkpoints, or brakes."
**Quote:** "In the car analogy that gives the brakes their name, CD28 is the accelerator."
**Problem:** After explaining the first three layers of peripheral tolerance in detail, `Tolerance outside the thymus` introduces the fourth layer in a single bare sentence and abruptly ends, switching to `The kill` and `The helpers` without telling the reader why checkpoints were left unexplained. Meanwhile, "one of the T cell's brakes" is used earlier for CTLA-4 before "brakes" is defined or the car analogy is introduced in `The brakes`, and splitting regulation around killing and helping conflicts with the chapter's own title ("Selection, Killing and Regulation") and opening question ("how the survivors kill, help and are held in check").
**Recommendation:** If `Tolerance outside the thymus` stays immediately after `Positive and negative selection`, add a transition at the end explaining that checkpoints act during an active response and are covered after killing and helping, and replace "one of the T cell's brakes" in the Treg paragraph with "an inhibitory receptor." Alternatively, moving `Tolerance outside the thymus` after `The helpers` would match the chapter's opening roadmap and let all four layers of tolerance flow directly into `The brakes` and exhaustion.
**Suggested wording:** "The last layer is built into every T cell: inhibitory receptors called immune checkpoints, or brakes. Because they operate during an active attack, we return to them after seeing how killer and helper T cells do their jobs."

### C05-03 · medium · order
**Where:** The kill; The helpers
**Quote:** "A CD8 T cell that leaves the thymus, is primed in a lymph node by a dendritic cell displaying its peptide ([Chapter 4](04-presentation.html))"
**Quote:** "The "licensed" dendritic cell raises its costimulatory molecules and cytokine output, and primes (first activates) killer T cells far more strongly."
**Problem:** `The kill` uses "primed" without defining it, and the parenthetical gloss `(first activates)` does not arrive until fifty lines later in `The helpers`. Because "primed" and "priming" carry heavy weight across `The helpers` and `The brakes`, the reader needs the plain meaning on first use.
**Recommendation:** Move the parenthetical gloss to the first appearance in `The kill` and remove `(first activates)` from `The helpers`.
**Suggested wording:** "A CD8 T cell that leaves the thymus, is primed (first activated) in a lymph node by a dendritic cell displaying its peptide ([Chapter 4](04-presentation.html))"

### C05-04 · medium · narrative
**Where:** When antigen never goes away
**Quote:** "In mouse tumors, too, only these stem-like (or "progenitor") cells responded; the terminally exhausted cells could not."
**Quote:** "And in a small study of patients with melanoma, responders whose tumors held more progenitor cells had longer-lasting responses; [Chapter 8](08-checkpoints.html) returns to this in patients."
**Problem:** A reader who skips the collapsed Go Deeper box is never told that the melanoma patients received checkpoint-blocking drugs, so "responders" hangs without a treatment and the word "respond" shifts confusingly from T cells expanding to patients benefiting from therapy. The passage also introduces `melanoma` for the first time in the guide without noting it is a skin cancer, and switches from `stem-like` to an extra synonym (`progenitor`) for a single sentence before returning to `stem-like` everywhere else.
**Recommendation:** State explicitly that the melanoma patients were treated with checkpoint-blocking drugs, add a two-word gloss for melanoma, and stay with `stem-like` in the main text (leaving "progenitor" to the naming note in the Go Deeper box).
**Suggested wording:** "In mouse tumors, too, only these stem-like cells expanded; the terminally exhausted cells could not. And in a small study of patients given checkpoint-blocking drugs for melanoma, a skin cancer, responders whose tumors held more stem-like cells kept their responses longer; [Chapter 8](08-checkpoints.html) returns to this in patients."

### C05-05 · medium · term-not-introduced
**Where:** When antigen never goes away (GO DEEPER: "The reserve that checkpoint drugs tap"); Quiz; Chapter Takeaways
**Quote:** "Names vary between papers (stem-like, progenitor exhausted, TCF1+ PD-1+, or "Tpex"), but they describe the same family of cells."
**Quote:** "A stem-like reserve responds with a burst of new cells — The burst comes almost entirely from these TCF1+ cells."
**Quote:** "A small stem-like (TCF1+) reserve within the exhausted family keeps the response going and is what releasing the PD-1 brake mainly mobilizes."
**Problem:** In the main text and figure, these cells are described simply as "marked by the transcription factor TCF1." The immunologist's `+` shorthand (`TCF1+`, meaning cells that express TCF1) appears only inside the collapsed Go Deeper box—unexplained even there—and then surfaces without explanation in the quiz feedback and chapter takeaways, where a non-biologist can easily misread the plus sign.
**Recommendation:** Replace `TCF1+` in the quiz and takeaways with plain wording ("TCF1-expressing" or "marked by TCF1"), or introduce the `+` convention briefly in the main text when TCF1 is first mentioned.
**Suggested wording:** "A small stem-like reserve marked by TCF1 within the exhausted family keeps the response going and is what releasing the PD-1 brake mainly mobilizes."

### C05-06 · medium · term-not-introduced
**Where:** When antigen never goes away; Figure "Exhaustion and the stem-like reserve", caption 3
**Quote:** "A small reserve of stem-like T cells, marked by the transcription factor TCF1, keeps renewing itself and producing new cells, which then lose TCF1 and differentiate into terminally exhausted cells."
**Quote:** "The most exhausted cells lose another transcription factor, TCF1, and become terminally exhausted."
**Problem:** The main text never explains what makes "terminally exhausted" cells terminal—that they are short-lived, end-stage cells that can still kill to some extent but can no longer divide or be revived (a detail left to the collapsed Go Deeper box). In addition, caption 3 describes them as "the most exhausted cells" before they lose TCF1 and become terminally exhausted, tangling the sequence of events.
**Recommendation:** Add a short defining phrase in the main text so the contrast with the stem-like reserve is explicit, and revise caption 3 so losing TCF1 produces the terminally exhausted state rather than following it.
**Suggested wording:** "A small reserve of stem-like T cells, marked by the transcription factor TCF1, keeps renewing itself and producing new cells, which then lose TCF1 and become short-lived, non-dividing terminally exhausted cells."

### C05-07 · medium · term-not-introduced
**Where:** Tolerance outside the thymus; Positive and negative selection (GO DEEPER: "Inside thymic selection")
**Quote:** "There, local signals such as the cytokine TGF-β, and in mice butyrate, a fatty acid that gut bacteria make from fiber, induce newly activated helper T cells to differentiate into Tregs."
**Quote:** "Boys born with a faulty human FOXP3 gene develop the corresponding rare disease, IPEX, with severe autoimmunity in infancy."
**Quote:** "A CAR, the engineered receptor of CAR-T cell therapy ([Chapter 10](10-cell-therapy.html)), binds an intact surface protein: it is, in effect, the kind of receptor positive selection would have screened out."
**Problem:** Unlike `IL-2 (interleukin-2)`, `AIRE (autoimmune regulator)`, `IFN-γ`, `TNF`, and `ALPS`, which the chapter carefully expands on first use, `TGF-β`, `IPEX`, and `CAR` are dropped in without spelling out what the letters stand for. `TGF-β` and `CAR` have transparent full names that help a non-biologist remember them, while `IPEX` is an opaque clinical acronym that never recurs in the chapter.
**Recommendation:** Spell out `TGF-β (transforming growth factor beta)` and `CAR (chimeric antigen receptor)` on first use. For `IPEX`, either omit the acronym and keep the plain description ("a rare, severe autoimmune disease in infancy") or briefly gloss the name if it is needed later.

### C05-08 · medium · sentence
**Where:** Positive and negative selection
**Quote:** "When a foreign peptide later sits in the same kind of MHC molecule, the receptor can bind that complex with high enough affinity to count as a match."
**Problem:** Four paragraphs earlier the chapter established that each T-cell receptor has a single specificity, yet "When a foreign peptide later sits..." reads as if any foreign peptide loaded into that MHC molecule will produce a high-affinity match. A careful reader following the mechanism step by step can easily be misled into thinking positive selection grants generic recognition of all foreign peptides rather than MHC compatibility for whichever specific foreign peptide fits.
**Recommendation:** Add a qualifier ("a matching foreign peptide" or "the right foreign peptide") so receptor specificity stays unambiguous.
**Suggested wording:** "When a matching foreign peptide later sits in the same kind of MHC molecule, the receptor can bind that complex with high enough affinity to count as a match."

### C05-09 · medium · density
**Where:** The kill
**Quote:** "In virus-infected mice, single killer T cells eliminated roughly 2 to 16 infected cells per day, slower than in a dish and often in brief contacts while moving"
**Quote:** "and cells hit by more than two T cells were more likely to die, which suggests that damage adds up across hits from different cells."
**Problem:** This single 53-word sentence packs four distinct experimental observations together and reuses the bare word "cells" four times to alternate between killer T cells and infected targets. A first-time reader has to re-read the second half to track which cells are hitting which.
**Recommendation:** Split the sentence in two and distinguish "killer T cells" from "targets" or "infected cells" consistently.
**Suggested wording:** "In virus-infected mice, single killer T cells eliminated roughly 2 to 16 infected cells per day—slower than in a dish, and often in brief contacts while moving. Targets hit by more than two killer T cells were more likely to die, suggesting that damage adds up across separate hits."

### C05-10 · medium · term-not-introduced
**Where:** The helpers; The brakes; The brakes (IN THE CLINIC: "Brakes as medicine, in both directions")
**Quote:** "When a helper finds its match on such a cell, CD40 ligand on the helper binds CD40 on the dendritic cell."
**Quote:** "B7 sits mainly on dendritic cells, but PD-1's main ligand, PD-L1, can be expressed by many kinds of cells, from organ linings to tumor cells, whenever they sense IFN-γ."
**Quote:** "It binds B7 on antigen-presenting cells, depriving CD28 of its ligand, and is used to treat rheumatoid arthritis, an autoimmune disease of the joints, at the cost of a higher risk of infections."
**Problem:** Unlike almost every other Chapter 1–2 term reused here (affinity, tolerance, apoptosis, cytokines, chemokines), `ligand`—last introduced four chapters earlier in Chapter 1—never gets a brief reminder ("binding partner"), even though Chapter 5 leans on it repeatedly. Likewise, when `CD40` and `CD40 ligand` are introduced in `The helpers`, the text never states explicitly that they are matching surface proteins (unlike its careful introduction of Fas ligand and Fas in `The kill`).
**Recommendation:** Introduce `CD40 ligand` and `CD40` explicitly as surface proteins, and include a two-word reminder of `ligand` ("binding partner") on one of its prominent uses, such as when introducing PD-L1.
**Suggested wording:** "When a helper finds its match on such a cell, a surface protein called CD40 ligand on the helper binds its partner protein, CD40, on the dendritic cell."

### C05-11 · low · register-academic
**Where:** The brakes (IN THE CLINIC: "Brakes as medicine, in both directions")
**Quote:** "A drug called abatacept (Orencia) is the B7-binding part of CTLA-4 fused to the Fc region of an antibody."
**Problem:** Although `Fc region` appeared in Chapter 3, earlier in this chapter the text referred to "the antibody's constant region" instead, and this always-visible clinical callout gives neither a quick reminder of what the Fc region is nor any hint of why CTLA-4 is fused to it. Without that motivation, the phrase reads like unmotivated molecular-engineering jargon.
**Recommendation:** Either remind the reader briefly what the Fc region is and why it is attached to the drug, or omit the Fc detail and describe abatacept simply as an engineered, soluble version of the B7-binding part of CTLA-4.

### C05-12 · low · sentence
**Where:** The brakes
**Quote:** "Mice without PD-1 develop autoimmunity too, but milder; in one strain, an autoimmune disease of the heart muscle can kill them through heart failure."
**Problem:** Calling the autoimmunity "milder" immediately before saying it "can kill them through heart failure" creates a jarring contradiction. The real contrast with CTLA-4-deficient mice (which die uniformly within weeks of widespread organ invasion) is that PD-1-deficient autoimmunity develops more slowly and varies by genetic background—not that it is harmless.
**Recommendation:** Frame the contrast in terms of speed and scope rather than calling it "milder" without qualification, and add a clear transition into the fatal strain.
**Suggested wording:** "Mice without PD-1 develop autoimmunity too, though more slowly and less uniformly; even so, in one strain an autoimmune attack on the heart muscle can cause fatal heart failure."

### C05-13 · low · metaphor
**Where:** The brakes
**Quote:** "Unlike a car on an empty road, which could do without brakes, a T-cell response always runs in or near healthy tissue, so its brakes are never optional."
**Problem:** A car on an empty road can coast to a stop once you lift off the accelerator—which maps neatly onto passive contraction when antigen runs out—but claiming flatly that it "could do without brakes" sounds implausible and briefly distracts the reader from a strong biological point.
**Recommendation:** Either spell out the "coasting to a stop" parallel so the analogy lands accurately, or cut the empty-road comparison and state the biological point directly.
**Suggested wording:** "A car on an empty road can coast to a stop once you lift off the accelerator; a T-cell response cannot, because it always runs in or near healthy tissue, so active brakes are never optional."

### C05-14 · low · consistency
**Where:** Tolerance outside the thymus; The kill (GO DEEPER: "Inside the lethal hit")
**Quote:** "Their identity is set by FOXP3, a transcription factor: a protein that binds DNA and controls which genes a cell expresses."
**Quote:** "In 2001, Mary Brunkow, Fred Ramsdell and colleagues traced the cause to a broken gene on the X chromosome, which they named Foxp3."
**Quote:** "Children born with faulty *FAS* genes accumulate huge numbers of lymphocytes, their lymph nodes swell, and they develop autoimmunity"
**Problem:** Biology distinguishes mouse genes (*Foxp3*), human genes (*FOXP3*, *FAS*), and proteins (FOXP3) by capitalization and italics, but a general reader does not know this convention—and the chapter applies it inconsistently anyway (`Foxp3` and `FOXP3 gene` are roman, while `*FAS*` is italicized). Seeing `FOXP3` shift to `Foxp3` and back within three paragraphs looks like a typo or a different molecule.
**Recommendation:** Adopt one consistent style across the guide—for example, keep protein and gene symbols uniformly capitalized without italics and simply write "the FOXP3 gene" or "the FAS gene" when referring to a gene.

### C05-15 · low · register-academic
**Where:** The kill (and Figure "How a killer T cell kills", caption 6)
**Quote:** "The targets repaired the pores within about 80 seconds, but by then enough granzymes were inside, and the targets began rounding up within two minutes of the pores opening."
**Quote:** "It rounds up within minutes, then breaks into membrane-wrapped fragments that macrophages clear without inflammation."
**Problem:** "Rounding up" is standard cell-culture lab jargon for a flat cell detaching and curling into a sphere as it dies, but in everyday English "rounding up" means gathering together or raising a number. A non-biologist can briefly stumble over "the targets began rounding up."
**Recommendation:** Replace "rounding up" / "rounds up" with plain physical wording such as "curling into a ball" or "drawing into a sphere."
**Suggested wording:** "The targets repaired the pores within about 80 seconds, but by then enough granzymes were inside, and the targets began curling into spheres within two minutes of the pores opening."

### C05-16 · low · sentence
**Where:** Tolerance outside the thymus
**Quote:** "There, local signals such as the cytokine TGF-β, and in mice butyrate, a fatty acid that gut bacteria make from fiber,"
**Quote:** "induce newly activated helper T cells to differentiate into Tregs. Chapters 8 and 12 return to this balance."
**Problem:** The first sentence piles up six commas to insert the mouse-only butyrate clause between the subject and verb, and the short follow-up ("Chapters 8 and 12 return to this balance") points to a "balance" the paragraph never actually named.
**Recommendation:** Split or smooth the comma-heavy list, and state explicitly what balance Chapters 8 and 12 revisit (for instance, the truce between the immune system and gut bacteria).
**Suggested wording:** "There, local signals such as the cytokine TGF-β (transforming growth factor beta)—and, in mice, butyrate, a fatty acid gut bacteria make from fiber—steer newly activated helper T cells to become Tregs. Chapters 8 and 12 return to this gut truce."

### C05-17 · low · consistency
**Where:** Part I in one infection (Figure "One infection, start to finish", captions 2 and 3)
**Quote:** "Infected cells release interferons, the antiviral alarm, and macrophages and dendritic cells in the tissue sense the virus's molecular signatures (PAMPs)."
**Quote:** "NK cells kill infected cells that display less MHC class I or stress signals."
**Problem:** After ten mentions in this chapter of `interferon-gamma (IFN-γ)` secreted by T cells, caption 2 refers simply to infected cells releasing `"interferons, the antiviral alarm"` (Chapter 2's type I interferons) without distinguishing them from IFN-γ. Similarly, caption 3 switches to the abbreviation `"NK cells"` even though the chapter earlier wrote `"natural killer cells"` without ever giving the `(NK)` shorthand.
**Recommendation:** Clarify caption 2 as `"antiviral interferons"` (or `"type I interferons, the antiviral alarm"`) so readers do not conflate them with T-cell IFN-γ, and spell out `"Natural killer (NK) cells"` in caption 3 or introduce `(NK)` at first mention in `The kill`.

### C05-18 · low · density
**Where:** Positive and negative selection (GO DEEPER: "Inside thymic selection"); The kill (GO DEEPER: "Inside the lethal hit")
**Quote:** "More thymocytes reacted strongly to MHC than weakly, which the authors argued is inconsistent with purely random recognition: T-cell receptors seem inherently biased toward MHC."
**Quote:** "needed about ten to form a mature synapse with a full calcium signal (a rise of calcium inside the T cell that relays the receptor's signal and drives granule release), but only about three to kill."
**Problem:** Both Go Deeper sentences make an attentive reader pause and re-read. The first skips the statistical step explaining *why* more strong than weak binders contradict pure randomness (under random binding, tight fits should be much rarer than loose ones); the second drops a seventeen-word parenthetical right between `"needed about ten"` and `"but only about three"`, breaking the crisp numerical contrast.
**Recommendation:** Add one short clause explaining why random shapes should yield fewer tight fits than weak ones, and move the explanation of the calcium signal into its own sentence after `"only about three to kill."`
