# Chapter 7: Immune Surveillance and Tumor Escape — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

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

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

Of 16 findings checked, 6 are confirmed, 9 partly true and 1 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| C07-01 | partly | high → low | optional | needs rework |
| C07-02 | confirmed | high → medium | yes | usable |
| C07-03 | partly | medium → low | optional | usable |
| C07-04 | partly | medium → low | optional | usable |
| C07-05 | partly | medium → low | yes | usable |
| C07-06 | partly | medium → low | yes | needs rework |
| C07-07 | partly | medium → low | optional | needs rework |
| C07-08 | partly | medium → low | yes | usable |
| C07-09 | confirmed | medium → low | yes | usable |
| C07-10 | partly | medium → low | optional | needs rework |
| C07-11 | confirmed | medium → low | yes | usable |
| C07-12 | confirmed | medium → low | yes | usable |
| C07-13 | confirmed | low → low | optional | usable |
| C07-14 | rejected | low → none | no | — |
| C07-15 | partly | low → low | optional | usable |
| C07-16 | confirmed | low → low | yes | usable |

- **C07-01.** Ch 5 explains CTLA-4 and PD-1 at length ('The brakes') and defines checkpoint inhibitors in an always-visible clinic callout (05 l.290, 'antibodies that block CTLA-4 or PD-1'); Ch 6 uses the term in main text (l.61, l.665). Only the 'anti-' shorthand is new at 07 l.365. The suggested wording drops 'mainly at the last step' and cuts the 'but it also replenishes' continuation; add a short clause instead.
- **C07-02.** Main text (l.47) says only that transplant drugs suppress T cells, so 'the drugs … may explain the rise' (l.55) and caption 3 (l.134) lack their premise. Direct carcinogenicity is stated only in the box (l.159) and in tap-to-open row cards. A local gap, not a lost thread. The wording adds no claim beyond the box, though the box names lymphoma and skin squamous-cell carcinoma, not melanoma, as drug-caused.
- **C07-03.** The two paragraphs (l.365–367) name about eight therapies, two newly glossed, so the density is real. The claimed dependency is not: PD-1 and PD-L1 in tissue are Ch 5 main text, and class I loss is in Ch 2, 4 and 6. EDITOR-REVIEW records this as a deliberate flagged preview. Moving the detail beside the cycle figure is sound if one sentence stays to support the key-idea box (l.382).
- **C07-04.** 'Lymphoma' is glossed in Ch 2 main text (l.259, 'a cancer of lymphocytes') and placed among cancers of 'blood-forming and immune cells' in Ch 6 (l.25), which also links Epstein–Barr virus to lymphomas (l.255). Only 'non-Hodgkin' is unexplained, and nothing in the argument depends on it. The suggested four-word gloss adds no new claim and fits the sentence.
- **C07-05.** Type I interferon was last in main text in Ch 2 (l.243–245, l.398) and M1 only in Ch 2 (l.343); neither is reminded at 07 l.359 or l.417, so those two hold, as polish. HLA does not: Ch 6 uses it throughout its main text and re-glosses it (l.253, l.374–387, l.671). Ch 2 calls the M1 end 'fight mode', so the reminder should match that wording.
- **C07-06.** The parenthetical (l.17) is vague: after a sentence about growth, 'part of what happened there' has no clear referent. But the caveat plausibly covers the growth under suppression as well as the clearance, so the reviewer's reading is too narrow. The suggested wording adds a claim the guide does not make, that rejection helped clear the melanoma; l.15 says only that the rejected kidney was removed with the tumor.
- **C07-07.** None is expanded in main text, but each is glossed by function, and the guide names genes and proteins by symbol throughout (Ch 3 l.51 introduces 'RAG1 and RAG2' unexpanded; STING, JAK and PTEN likewise). Main text l.29 already says 'one of the pair of enzymes'. Whether CAR is expanded later depends on Chapter 10, not checked. The one change worth making: reconcile IDO (l.435) with IDO1 (l.444).
- **C07-08.** The variants exist: 'PD-1 blocker' (l.427, quiz), 'PD-1-blocking drug' (l.461) and 'PD-L1-blocking drug' (l.427) in main text; 'checkpoint blockade', 'PD-1 blockade' and 'checkpoint therapy' in boxes. They are not five synonyms: class, members, and PD-1 versus PD-L1 drugs are distinct, and each form is self-explanatory. EDITOR-REVIEW §A prefers 'checkpoint inhibitor', 'anti-PD-1', 'anti-PD-L1', 'anti-CTLA-4', so harmonizing is right; keep the PD-L1 distinction.
- **C07-09.** The three bullets (l.415–417) describe suppression inside the tumor only, yet the summary line (l.421) names step 3. The priming link appears only afterwards, in figure caption 4 (l.591), and two chapters back (Ch 5 l.227). The suggested clause adds no new claim; it reads better after the tumor clause, for example 'in lymph nodes they also dampen priming'.
- **C07-10.** 'In large series of' (l.172) is clinical idiom and worth replacing, but 'hundreds of' is a number the guide does not give; use 'large sets of'. The two parentheticals (l.395, l.427) give the standard term after a plain description, which STYLE allows, and Chapter 12 reuses 'HLA loss of heterozygosity'; dropping them is a preference. 'Lung adenocarcinomas' (l.618) is inside a box.
- **C07-11.** The sentence at l.359 runs to about 66 words, and 'inside them' directly follows 'dying cancer cells' although it means the dendritic cells. Ch 2 (l.398) already taught the same finding, which lowers the cost. The split is sound and adds no claim; keep 'DNA-sensing', which the rewrite drops, and avoid 'dendritic cells' three times in two sentences.
- **C07-12.** At l.611 the B-cell sentence sits between 'responses occur most often in inflamed tumors' and 'Releasing the brakes does little…'. Moving it is sound, but it must go after the paragraph's last sentence, because 'That is why' refers to the brakes sentence. The mechanism clause exists in the box (l.654) only as 'might', with a caveat that the link may not be causal (l.656); keep that hedge.
- **C07-13.** Both pointers are as quoted (l.55, l.202). The first is unambiguous only if the reader counts boxes: the next section ends with two, and the one meant is the second (l.335). The second is a forward signpost whose point is made in full at l.465; STYLE principle 3 supports cutting it. Neither affects comprehension.
- **C07-14.** Conflicts with STYLE: 'shop window' is a kept nickname for the class I display, 'figures keep their existing labels', and this figure's own step-6 panel uses the phrase (l.562–563). One use in a chapter is not a refrain. The reader met it in Ch 2 and Ch 4 and in a Ch 6 section heading (l.368), so the claim that it will not be recalled does not hold.
- **C07-15.** Within the sentence (l.650) the only plural antecedent for 'them' is 'such vessels', and the cited source (49) is about high endothelial venules, so the meaning is recoverable; the box's topic makes TLS a possible misreading. 'Genuinely ambiguous' overstates it. Replacing 'them' with 'these vessels' is harmless and adds no claim.
- **C07-16.** Ch 2 (l.253) and Ch 3 (l.33) call NK cells lymphocytes, and 07 l.29 says 'the lymphocytes of adaptive immunity'. The box (l.42) then contrasts lymphocytes with NK cells, and the takeaway (l.696) says 'lacking lymphocytes' for mice that keep NK cells. The takeaway rewrite is fine. In the box, 'T and B cells' may be anachronistic for Burnet; 'the lymphocytes of adaptive immunity' is safer.

### On the assessment

Only the second of its three priorities is well supported: the melanoma argument does lean on a collapsed box, though as a local gap rather than a lost thread. The first rests on a wrong picture of what the reader knows, since Chapter 5 defines checkpoint inhibitors and both brakes and Chapter 6 uses the terms; the third is mostly small or wrong (lymphoma and HLA are covered in Chapters 2 and 6). The 3/5 for introduction of terms is too harsh, about 4; the other three scores are fair.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 12 applied, 2 applied another way, 2 left as they were. The edit was then checked against the chapter's earlier text for added, lost or altered facts, read against the other chapters, and compared with the earlier text by blind judges. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| C07-01 | applied | Cycle section: added a dashed clause saying checkpoint inhibitors are antibodies that each block one of Chapter 5's T-cell brakes; anti-PD-1 sentence kept whole. |
| C07-02 | applied | Evidence from people: added 'some transplant drugs also cause cancer directly' before the melanoma inference; evidence figure caption 3 now names drugs that themselves cause cancer. |
| C07-03 | left as it was | Optional; moving the therapy paragraphs is restructuring, and arc item 6 says leave them as they are. |
| C07-04 | applied | Gloss 'cancers of lymphocytes' added to non-Hodgkin lymphomas, parallel to the Kaposi sarcoma gloss; 'non-Hodgkin' left unexplained as the note allows. |
| C07-05 | applied | Reminders: type I interferon as 'the antiviral kind, distinct from IFN-γ'; M1 and M2 as Chapter 2's fight mode and repair mode. HLA left. |
| C07-06 | applied another way | Opening parenthetical now names its referent ('what happened in their bodies', the recipients) without the reviewer's added claim that rejection cleared the melanoma. |
| C07-07 | applied | Only the change the note endorses: main text IDO now IDO1 (as in Ch 8), box heading 'IDO1 and kynurenine'. RAG and CAR left unexpanded. |
| C07-08 | applied | Drug-class variants (PD-L1-blocking drug, PD-1 blocker, checkpoint blockade/therapy, PD-1 blockade) now anti-PD-1, anti-PD-L1 or checkpoint inhibitors; main text, boxes, quiz, tme figure alt. |
| C07-09 | applied | Treg bullet: added 'in lymph nodes they also dampen priming' after the tumor clause, so the step-3 line follows. |
| C07-10 | applied | 'large series of' changed to 'large sets of' as the note specifies; the two parenthetical terms and the box's 'lung adenocarcinomas' left. |
| C07-11 | applied | STING sentence split in two; 'In mouse experiments' stated once, past tense carries it into the second sentence; 'DNA-sensing' kept. |
| C07-12 | applied | B-cell sentence moved into its own paragraph after the brakes paragraph, 'also' dropped, with hedged mechanism 'perhaps because presentation and priming can then happen next to the tumor'. |
| C07-13 | applied | First pointer now names the box ('how much cancer immunosurveillance prevents'); forward-signpost sentence about immune cells helping the tumor cut (made in full later). |
| C07-14 | left as it was | Rejected; 'shop windows' is a kept nickname and matches the figure's own panel text. |
| C07-15 | applied | TLS box: 'tumors that had them' changed to 'tumors that had these vessels'. |
| C07-16 | applied another way | Takeaway now 'Mice lacking T and B cells or IFN-γ signaling'; box's 'centered on lymphocytes' kept, as the coordinator directed. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **A-08** (applied). Closing paragraph: 'the history that follows' links to interlude-history.html; Chapter 8 sentence kept.
- **A-11** (applied). Inflamed bullet: added 'The label refers to these T cells, not to the wound-healing inflammation described earlier.'
- **A-12** (applied). STING parenthesis replaced by 'cGAS–STING, the DNA-sensing pathway described in Chapter 2' (combined with C07-05 and C07-11).
- **A-05** (applied). MDSC bullet: clause saying they, like neutrophils and monocytes, are {{myeloid-cell\|myeloid}} cells, which make up the branch that also includes most dendritic cells.
- **5** (applied). No Go-deeper box renamed.
- **6** (applied). Seven-step list untouched; the therapy paragraphs changed only by the C07-01 clause, which leaves step numbers and names as they were.
