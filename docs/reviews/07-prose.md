# Chapter 7: Immune Surveillance and Tumor Escape — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The text below is the reviewer's, unedited. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

### Verdict

Chapter 7 is clear, restrained science writing built around a strong narrative spine: the kidney-transplant melanoma case frames a steady progression from immune-control evidence to selection, the seven-step cycle, escape routes, and tumor immune profiles. Most terms are glossed concisely on first use, and the tone respects an intelligent non-biologist without drifting into dryness or hype. Its main flaws are local breaks in self-containment: a premature Part III therapy preview that uses key terms undefined, a human-evidence argument leaning on a collapsed box, and scattered unglossed clinical terms and missing reminders.

### Scores

- **Clarity of language: 4/5** — Mostly crisp and concrete, though a misplaced opening caveat, an overloaded STING sentence, and shifting drug names occasionally force a reread.
- **Register: 4/5** — Calm, precise, and unhyped, marred only by scattered unglossed clinical phrases and one abrupt "shop windows" metaphor in a figure caption.
- **Introduction of terms: 3/5** — Most new concepts are introduced smoothly, but `checkpoint inhibitors`, `anti-CTLA-4`, and `Anti-PD-1` appear undefined, `lymphoma` goes unexplained, three abbreviations are never expanded, and a few earlier-chapter terms lack reminders.
- **Order and narrative flow: 4/5** — The overall arc holds together tightly, disrupted mainly by previewing Part III therapies before escape routes and keeping a key transplant-drug premise inside an optional box.

### Narrative

The chapter opens with a concrete clinical puzzle and moves logically through mouse knockouts, human transplant and HIV cohorts, immunoediting, the cancer-immunity cycle, six escape routes tied to cycle steps, and the three tumor profiles, closing neatly on the opening case. A first-time reader loses footing in three places: when the opening caveat on transplant rejection follows rapid tumor growth rather than the recipient's recovery; when the text credits transplant drugs for excess melanoma without stating (outside a collapsed box) that some drugs cause cancer directly; and when Section 4 previews seven therapy classes before Section 5 explains the escape mechanisms they address. The quiz tests reasoning cleanly from the main text, and the takeaways are sharp aside from one loose use of "lymphocytes" where "T and B cells" is meant.

### Most important to fix

1. Define `checkpoint inhibitors`, `anti-CTLA-4`, `Anti-PD-1`, and `immunotherapy` on first use (harmonizing their shifting labels), and move the detailed Part III therapy preview after `How tumors escape`.
2. State in the main text (and Figure 1) that some transplant drugs cause cancer directly so the melanoma comparison stands without the collapsed box.
3. Gloss `non-Hodgkin lymphomas`, spell out `RAG`, `CAR-T`, and `IDO`, and add brief reminders for `type I interferon`, `HLA`, and `M1`.

### Keep

Keep the kidney-transplant framing, the disciplined anti-teleology reminders, the six escape routes mapped onto cycle steps, the candid reporting of negative clinical trials alongside mouse results, and the scenario-based quiz.

## Findings

### C07-01 · high · term-not-introduced
**Where:** The cancer-immunity cycle
**Quote:** "Some repair a step: among the checkpoint inhibitors, anti-CTLA-4 acts mainly at priming. Anti-PD-1 acts mainly at the last step, freeing T cells in the tumor to kill"
**Problem:** A first-time reader has not reached Part III yet, so "checkpoint inhibitors," "anti-CTLA-4," and "Anti-PD-1" arrive undefined (as does "immunotherapy" in the preceding sentence). The chapter does not remind the reader what PD-1 is until 38 lines later (`Brake`), does not define "checkpoint inhibitors" until 126 lines later (`Inflamed, excluded and desert tumors`), does not define "immunotherapy" until the final section, and never reminds the reader of CTLA-4 or explains that the "anti-" prefix denotes a blocking antibody drug.
**Recommendation:** Define "immunotherapy" and "checkpoint inhibitors" briefly where they first appear, explain the "anti-" prefix as an antibody drug that blocks the named brake, and remind the reader that CTLA-4 and PD-1 are two of the T-cell brakes from Chapter 5.
**Suggested wording:** "Some repair a step: checkpoint inhibitors — antibody drugs that block the T-cell brakes from Chapter 5 — include anti-CTLA-4, which acts mainly at priming, and anti-PD-1, which frees T cells in the tumor to kill"

### C07-02 · high · narrative
**Where:** The evidence from people; Figure "Which cancers rise when immunity falls" (Caption 3)
**Quote:** "Melanoma, for example, roughly doubles in transplant recipients but not in people with HIV, so the drugs (and closer skin checks) may explain the rise."
**Quote:** "A few others rise too, probably partly because of the drugs, closer medical checks or the disease that led to the transplant."
**Problem:** All the main text has said about transplant drugs is that they suppress T cells — just as HIV depletes T-cell help. Saying melanoma rises in transplant recipients but not in people with HIV, "so the drugs ... may explain the rise," reads as a contradiction unless the reader opens the collapsed `GO DEEPER` box (`Reading the human evidence carefully`), which reveals that some transplant drugs are direct carcinogens.
**Recommendation:** Add a short clause in the main text (and in Figure 1 Caption 3) stating that some transplant drugs cause cancer directly, independent of suppressing immunity, so the argument does not rely on the optional box.
**Suggested wording:** "Melanoma, for example, roughly doubles in transplant recipients but not in people with HIV, suggesting that direct cancer-causing effects of some transplant drugs (along with closer skin checks), rather than weakened immunity alone, may explain the rise."

### C07-03 · medium · order
**Where:** The cancer-immunity cycle
**Quote:** "Each immunotherapy in Part III acts at one or more of these steps."
**Quote:** "The best-known engineered T cells, CAR-T cells, carry a synthetic receptor, and they and most engagers also replace step 6: they bind a surface protein on the cancer cell without needing MHC class I."
**Problem:** Immediately after introducing the seven-step cycle — and before `How tumors escape` has shown how tumors break it — these two dense paragraphs pack in seven Part III therapy concepts at once (immunotherapy, checkpoint inhibitors, anti-CTLA-4, anti-PD-1, vaccines, engineered T cells, T-cell engagers, and CAR-T cells). Readers are told that anti-PD-1 frees T cells in the tumor and that CAR-T cells bypass MHC class I before the chapter explains that tumors put up PD-L1 brakes or lose MHC class I.
**Recommendation:** Keep one short signposting sentence here noting that Part III therapies repair or bypass steps in the cycle, and move the concrete breakdown of individual therapies to after `How tumors escape` (or into `From escape routes to treatments`), matching where the cycle figure itself places "Where Part III treatments act."

### C07-04 · medium · term-not-introduced
**Where:** The evidence from people
**Quote:** "Kaposi sarcoma, a rare cancer driven by a herpesvirus, was about 60 times more common; non-Hodgkin lymphomas, often driven by the Epstein–Barr virus, about 7.5 times."
**Problem:** Although melanoma and Kaposi sarcoma are both glossed on first mention, "lymphoma" is never explained anywhere in the chapter, nor is "non-Hodgkin." A reader who does not know that lymphomas are cancers of lymphocytes misses both what the disease is and how it connects to the later note that Epstein–Barr virus hides inside resting B cells.
**Recommendation:** Gloss "lymphoma" in a few plain words on first mention (and either briefly identify "non-Hodgkin" as the main group of lymphomas or omit the qualifier if not needed).
**Suggested wording:** "Kaposi sarcoma, a rare cancer driven by a herpesvirus, was about 60 times more common; non-Hodgkin lymphomas — cancers of immune cells, often driven by the Epstein–Barr virus — about 7.5 times."

### C07-05 · medium · term-not-introduced
**Where:** The cancer-immunity cycle; How tumors escape (Hide; Recruit suppressor cells)
**Quote:** "the tumor DNA reaches a DNA-sensing pathway inside them (named after its key protein, STING), which triggers type I interferon and activates the dendritic cells so they can prime killer T cells"
**Quote:** "A tumor can lose one parent's copy of one or more HLA genes (HLA loss of heterozygosity), deleting those HLA types and, with them, every neoantigen that only they could display."
**Quote:** "They clear debris, promote blood-vessel growth and secrete anti-inflammatory cytokines, which help repair a wound but also help a tumor grow. (Real tumor macrophages usually mix M1 and M2 features.)"
**Problem:** Three terms last met three to five chapters earlier return here where the argument leans on them, without a brief reminder: "type I interferon" arrives after repeated discussion of IFN-γ with no clue that it is a different, antiviral interferon; "HLA genes" follows "MHC class I" without reminding the reader that HLA is the human MHC; and "M1" appears right after "M2" was reminded, leaving the reader to recall what M1 means from Chapter 2.
**Recommendation:** Add a short parenthetical reminder at each spot: "type I interferon (the antiviral interferon from Chapter 2, distinct from IFN-γ)," "HLA genes (which encode human MHC molecules)," and "mix inflammatory M1 and wound-healing M2 features."

### C07-06 · medium · sentence
**Where:** Opening (before A patrol for rogue cells)
**Quote:** "In bodies whose immune defenses were deliberately suppressed, they grew rapidly. (In the recipients the cells were foreign, so part of what happened there is ordinary transplant rejection; the sixteen years in the donor are what need explaining.)"
**Problem:** Because this parenthetical follows the sentence about rapid tumor growth under immunosuppression, "part of what happened there" appears to refer to that rapid growth, when ordinary transplant rejection actually explains the opposite event from the previous paragraph: why the surviving recipient cleared the melanoma once his drugs were stopped. A careful reader stalls sorting out what "there" points to.
**Recommendation:** Name the event explicitly so the caveat unambiguously points to the surviving man's tumor clearance once immune suppression ended.
**Suggested wording:** "(Because the donor's cells were foreign to the recipients, ordinary transplant rejection helped the surviving man clear his melanoma once his drugs were stopped; what needs explaining is the sixteen years in the donor.)"

### C07-07 · medium · term-not-introduced
**Where:** A patrol for rogue cells; The cancer-immunity cycle; How tumors escape (Release suppressive molecules)
**Quote:** "The decisive experiment, published in 2001 by Robert Schreiber's team, used mice lacking a RAG gene, which encodes one of the pair of enzymes that cut DNA to assemble receptor genes from segments"
**Quote:** "The best-known engineered T cells, CAR-T cells, carry a synthetic receptor, and they and most engagers also replace step 6"
**Quote:** "Tumors also produce adenosine, which binds receptors on T cells and suppresses them, and an enzyme called IDO, which breaks down tryptophan, an amino acid T cells need."
**Problem:** Although the prose explains what each does, none of these three abbreviations is ever spelled out in the main text. In addition, "IDO" is expanded only inside the collapsed `GO DEEPER` box (`Suppressive molecules in detail`), where it quietly becomes "IDO1," and "RAG" shifts to "RAG2" in the first `GO DEEPER` box without noting there are two RAG genes.
**Recommendation:** Spell out `RAG` ("recombination-activating gene") and `CAR` ("chimeric antigen receptor") on first use since both expansions clarify the concept; for `IDO`, either expand it once or keep the acronym while reconciling `IDO` with `IDO1` (and noting `RAG1`/`RAG2` in the box).

### C07-08 · medium · consistency
**Where:** The cancer-immunity cycle (`GO DEEPER: The cycle, revised`); How tumors escape (`Build barriers`); Inflamed, excluded and desert tumors (`GO DEEPER: Driver genes that shape the immune profile` and `Tertiary lymphoid structures`)
**Quote:** "When a drug that blocks both TGF-β and PD-L1 was compared with a standard PD-1 blocker in a large lung-cancer trial, it did no better."
**Quote:** "In lung adenocarcinomas driven by a mutated KRAS gene, a second mutation in STK11 marks tumors that rarely respond to PD-1 blockade"
**Quote:** "In mice, such vessels were the main route by which T cells entered tumors, with or without checkpoint therapy, and in 93 people with metastatic melanoma, tumors that had them responded better to anti-PD-1 plus anti-CTLA-4."
**Problem:** Across the main text and boxes, the chapter calls the same class of drugs by five different names — "checkpoint inhibitors," "anti-PD-1 / anti-CTLA-4," "PD-1 blocker / PD-L1-blocking drug," "checkpoint blockade / PD-1 blockade" (also in `The cycle, revised`), and "checkpoint therapy" — without stating that they are synonyms. A reader who has not yet reached Chapter 8 can easily wonder whether these are distinct treatments.
**Recommendation:** Introduce "checkpoint inhibitors" (and, if kept, the "anti-PD-1 / anti-CTLA-4" shorthand or "PD-1 blockers") once and stick to those terms consistently, replacing "checkpoint blockade," "PD-1 blockade," and "checkpoint therapy."

### C07-09 · medium · narrative
**Where:** How tumors escape (Recruit suppressor cells)
**Quote:** "Regulatory T cells (Tregs), whose normal job is to prevent autoimmunity (Chapter 5), are drawn into many tumors, where they inhibit killer T cells."
**Quote:** "Weakens step 7, killing, and step 3, priming."
**Problem:** Every bullet in `Recruit suppressor cells` describes suppressor cells acting inside the tumor on killer T cells or tumor growth; none mentions priming or lymph nodes. Reaching `*Weakens step 7, killing, and step 3, priming.*` at the end therefore leaves the reader wondering where step 3 came from (the priming link appears only later, in Figure 3's caption for Step 3).
**Recommendation:** Add a short phrase in the Treg bullet stating that regulatory T cells also dampen T-cell priming, so the summary line follows directly from the section.
**Suggested wording:** "Regulatory T cells (Tregs), whose normal job is to prevent autoimmunity (Chapter 5), dampen T-cell priming and are drawn into many tumors, where they inhibit killer T cells."

### C07-10 · medium · register-academic
**Where:** The evidence from people; How tumors escape (Hide; Build barriers)
**Quote:** "In 2006, a team in Paris counted immune cells in large series of colorectal cancers removed at surgery."
**Quote:** "A tumor can lose one parent's copy of one or more HLA genes (HLA loss of heterozygosity), deleting those HLA types"
**Quote:** "In a large study of advanced bladder (urothelial) cancer treated with a PD-L1-blocking drug, many non-responders had killer T cells trapped in the stroma"
**Problem:** Unlike the rest of the chapter, which glosses medical terms cleanly (such as "non-small-cell lung cancers, the most common type of lung cancer"), these phrases slip into unglossed clinical and genetics shorthand: "in large series" is medicalese, while "heterozygosity" and "urothelial" appear once in parentheses without explanation and are never used again (similarly, "lung adenocarcinomas" appears unglossed in the `Driver genes` box).
**Recommendation:** Replace "in large series of" with "in hundreds of" or "in large groups of," drop the unused parentheticals "(HLA loss of heterozygosity)" and "(urothelial)" — or explain them plainly if retained — and add a brief gloss for "lung adenocarcinomas" in the box.

### C07-11 · medium · density
**Where:** The cancer-immunity cycle
**Quote:** "In mice, when dendritic cells take up dying cancer cells, the tumor DNA reaches a DNA-sensing pathway inside them (named after its key protein, STING), which triggers type I interferon and activates the dendritic cells"
**Problem:** The full 66-word sentence packs uptake, DNA sensing, STING, type I interferon, dendritic-cell activation, T-cell priming, and the knockout outcome into one stretch, forcing a second reading. In addition, "inside them" immediately follows "dying cancer cells" even though the pathway sits inside the dendritic cells.
**Recommendation:** Split the sentence into two and replace "inside them" with "inside the dendritic cells."
**Suggested wording:** "In mice, when dendritic cells take up dying cancer cells, tumor DNA reaches a sensing pathway inside the dendritic cells (named after its key protein, STING). That triggers type I interferon and activates the dendritic cells to prime killer T cells; without this pathway, the T-cell responses that tumors often provoke on their own largely fail."

### C07-12 · medium · order
**Where:** Inflamed, excluded and desert tumors
**Quote:** "Tumors rich in B cells, especially when organized into miniature lymph nodes (see the box on tertiary lymphoid structures), also tend to respond better. Releasing the brakes does little for T cells held outside a barrier"
**Problem:** This sentence about B cells and miniature lymph nodes cuts straight between the explanation of why inflamed tumors respond to checkpoint inhibitors and the contrast with excluded and desert tumors ("Releasing the brakes does little..."). It also points to a collapsed box without explaining in even a few words *why* those structures help, leaving the point hanging for readers who skip the box.
**Recommendation:** Move the B-cell sentence to the end of the paragraph (after the contrast with excluded and desert tumors) and add a brief clause noting the likely mechanism — for example, that miniature lymph nodes may let antigen presentation and priming happen right next to the tumor.

### C07-13 · low · order
**Where:** The evidence from people; Selection under immune pressure
**Quote:** "whether immunosurveillance prevents many such cancers is still debated (see the box at the end of the next section)."
**Quote:** "Random mutation creates variants, the immune system removes some, and the survivors multiply. Immune cells can also end up helping the tumor (see "Recruit suppressor cells" below)."
**Problem:** Both parenthetical signposts pull the first-time reader ahead instead of letting the chapter unfold in order. The first refers vaguely to "the box at the end of the next section" even though that section ends with two collapsed boxes; the second bolts an unrelated remark about helpful immune cells onto a paragraph about unplanned natural selection, only to defer the explanation 100 lines forward (where the end of `How tumors escape` already pairs both points cleanly).
**Recommendation:** Name the box explicitly in the first passage — or let the debate arrive naturally in the next section — and cut the tacked-on final sentence from the second passage.

### C07-14 · low · metaphor
**Where:** How tumors escape, Figure "The cycle and where it breaks" (Caption 7)
**Quote:** "Step 6, Recognition. T cells check the cancer cells' shop windows. Cells that hide display little or nothing for them to find."
**Problem:** Everywhere else in Chapter 7, the prose refers directly to "MHC class I molecules" and never uses the "shop windows" metaphor. Dropping it alone into one figure caption without naming MHC class I jars against the chapter's register and will confuse any reader who does not recall the metaphor from Chapter 4.
**Recommendation:** Use the same concrete terminology as the main text.
**Suggested wording:** "Step 6, Recognition. T cells check the peptides displayed on cancer cells' MHC class I molecules. Cells that hide display little or nothing for them to find."

### C07-15 · low · sentence
**Where:** Inflamed, excluded and desert tumors, `GO DEEPER: Tertiary lymphoid structures: a lymph node inside the tumor`
**Quote:** "In mice, such vessels were the main route by which T cells entered tumors, with or without checkpoint therapy, and in 93 people with metastatic melanoma, tumors that had them responded better to anti-PD-1 plus anti-CTLA-4."
**Problem:** Because the box is about tertiary lymphoid structures (TLS), a reader expects "tumors that had them" to mean tumors with TLS, yet the grammatical subject of the preceding clause is "such vessels" (high endothelial venules). It is genuinely ambiguous which feature the melanoma study measured.
**Recommendation:** Replace "them" with whichever noun the study refers to ("these vessels" or "TLS").

### C07-16 · low · consistency
**Where:** A patrol for rogue cells (`GO DEEPER: Why the idea was abandoned, and revived`); Before You Go: Chapter Takeaways
**Quote:** "Burnet's idea centered on lymphocytes, but innate cells such as NK cells and adaptive cells such as T cells both contribute, linked by IFN-γ."
**Quote:** "Mice lacking lymphocytes or IFN-γ signaling develop more tumors, and people with weakened immunity develop more cancers, above all virus-driven ones."
**Problem:** Earlier, the main text carefully calls T and B cells "the lymphocytes of adaptive immunity," consistent with NK cells being innate lymphocytes (Chapter 1). These two passages then use "lymphocytes" as if it excluded NK cells — contrasting lymphocytes with NK cells in the box and using "lacking lymphocytes" in the takeaways for RAG-deficient mice, which still have NK cells.
**Recommendation:** Use "adaptive lymphocytes" or "T and B cells" in both places so the terminology stays consistent with the main text.
**Suggested wording:** "Mice lacking T and B cells or IFN-γ signaling develop more tumors, and people with weakened immunity develop more cancers, above all virus-driven ones."
