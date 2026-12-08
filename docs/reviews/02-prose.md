# Chapter 2: Innate Immunity — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

### Verdict

Chapter 2 is strong, disciplined science writing: concrete, adult in tone, and clear about mechanism without collapsing into review-article prose or patronizing metaphor. Its legibility slips in a handful of specific places where technical terms or causal steps leak in without introduction—most notably when the main text relies on collapsed `GO DEEPER` boxes, jumps ahead to Chapter 3–12 concepts, or stacks too many ideas into a single passage.

### Scores

- **Clarity of language: 4/5** — Most sentences are vivid and readable on a single pass, slowed mainly by one overpacked paragraph in `The antiviral alarm` and dense acronym stretches inside the optional boxes.
- **Register: 4/5** — Consistently respectful of a non-biologist adult without hype or decorative metaphors, lapsing only into a few pockets of immunological shorthand ("matures dendritic cells", "were rejected", "a 2016 labeling study") and raw protein lists in `GO DEEPER` boxes.
- **Introduction of terms: 3/5** — The core innate vocabulary is generally glossed cleanly on first use, but several relied-on terms arrive unexplained or hidden in collapsed boxes (`cGAS–STING`, `B cells`, `PD-L1`, `killer T cells`, and the unexpanded `MHC`).
- **Order and narrative flow: 4/5** — The overarching arc from splinter to adaptive bridge is logical and well motivated, disrupted locally by a missing activation link in `Complement`, a doubled introduction of `MHC class I`, and premature teasers of later chapters.

### Narrative

The chapter opens with a concrete everyday problem—a thumb splinter and rapidly dividing bacteria—and poses two clear questions: how the body defends itself within minutes without identifying the microbe, and why inflamed tumors often escape attack. From there, the line of argument moves smoothly from barriers and resident sentinels to conserved molecular patterns (PAMPs and DAMPs), then through local inflammation, phagocytosis, complement, antiviral interferons, NK-cell missing-self sensing, macrophage fight-versus-repair modes, and finally dendritic cells as the gatekeepers of adaptive immunity. A first-time reader follows almost the entire arc effortlessly. The thread snags mainly in three spots: in `Complement`, where the main text omits how the cascade starts before introducing spontaneous C3 breakdown; in `The antiviral alarm`, where a crowded opening paragraph and a premature `PD-L1` detour disrupt the pace and create an unresolved puzzle about IFN-γ in tumors; and in `The bridge to adaptive immunity`, where `cGAS–STING` appears out of a collapsed box.

### Most important to fix

1. **Decouple the main text from collapsed `GO DEEPER` boxes:** introduce or replace `cGAS–STING` in `The bridge to adaptive immunity` and restore the missing complement-triggering link in `Complement: a cascade in the blood`.
2. **Close the unexplained-term gaps:** introduce `B cells` (or swap the quiz distractor), gloss `killer T cells` at first mention, spell out `MHC` once and consolidate its split introduction, and cut or simplify `PD-L1` in `The antiviral alarm`.
3. **De-clutter `The antiviral alarm` and the `GO DEEPER` boxes:** split the 165-word antiviral opening paragraph, explain the type I vs. IFN-γ naming shift, and prune unexplained protein lists and future therapy jargon (`NK-cell engagers`, `CAR-NK cells`) from optional boxes.

### Keep

Keep the splinter frame, the running tumor-inflammation puzzle, and the disciplined, functional analogies (especially the qualified "shop window" for MHC class I and the "fight mode / repair mode" spectrum). Keep the short historical anchors (Janeway, Metchnikoff, Kärre, Dvorak), the honest handling of clinical limits (NK cells in solid tumors, correlation vs. proof in the Japanese cohort), and the crisp step-by-step account of neutrophil rolling, sticking and squeezing.

## Findings

### C02-01 · high · term-not-introduced
**Where:** The bridge to adaptive immunity
**Quote:** "In mice, DNA from tumor cells can reach dendritic cells and trigger their misplaced-DNA sensor, cGAS–STING; the type I interferon it produces is needed to prime killer T cells against the tumor"
**Problem:** The main text depends here on material hidden outside the prose spine: `cGAS–STING` is explained only in the collapsed `GO DEEPER` box "A fly, a mouse and a prediction" 158 lines earlier (with neither acronym spelled out), and the label "misplaced-DNA sensor" appeared only in a figure caption, never in the running text. A first-time reader who skipped the optional box hits an opaque hyphenated name and cannot tell why it has two parts or whether it is one molecule or two.
**Recommendation:** Either drop the name `cGAS–STING` from the main text and refer back to the cytoplasmic DNA sensor introduced earlier (pointing forward to Chapter 12 for the drug target), or briefly gloss it in place as a two-part signaling pathway (the cytoplasmic DNA sensor cGAS and its partner protein STING).
**Suggested wording:** "In mice, DNA from tumor cells can reach dendritic cells and trigger their cytoplasmic DNA sensor (a two-part pathway called cGAS–STING); the type I interferon it produces is needed to prime killer T cells against the tumor"

### C02-02 · high · term-not-introduced
**Where:** Natural killers and the missing self; CHECK YOUR UNDERSTANDING: QUIZ
**Quote:** "Natural killer (NK) cells are lymphocytes, related to T and B cells, but they belong to the innate system: they kill without prior exposure to their target"
**Quote:** "A B cell — B cells recognize shapes with the antibodies on their surface and don't check for MHC class I."
**Problem:** Going by the terms file, the reader met T cells, antibodies and lymphocytes in Chapter 1, but has not met B cells yet, and Chapter 2 never explains what they are. Dropping "B cells" unexplained in the NK-cell opening and then using "A B cell" as a quiz distractor—whose feedback relies on Chapter 3 biology ("antibodies on their surface")—leaves a careful first-time reader facing an unfamiliar cell type in a comprehension check.
**Recommendation:** Gloss B cells briefly at first mention here (for example, "the antibody-making B cells of Chapter 3"), or defer mentioning them until Chapter 3 and replace the B-cell quiz option with a cell this chapter has taught, such as a macrophage or dendritic cell.

### C02-03 · high · order
**Where:** Complement: a cascade in the blood
**Quote:** "Once triggered on a microbe's surface, the first protein activates many copies of the next, and so on down the chain, so that within minutes a small trigger is greatly amplified."
**Quote:** "One of its proteins, C3, also breaks down slowly and spontaneously all the time, and its active fragment attaches to whatever surface is nearby, our own cells included."
**Problem:** The main text says "Once triggered on a microbe's surface" without saying what triggers complement (antibodies and blood-borne pattern-recognition proteins appear only in the collapsed `GO DEEPER` box), so "also" in the next paragraph refers to an activation route the reader has not been given. That paragraph then skips the crucial step that C3's attached fragment actually starts the cascade on a microbe lacking our surface off-switches, leaving a reader who skips the optional box to guess how the two paragraphs connect.
**Recommendation:** Add a short clause in the first paragraph stating what can trigger complement on a microbe (antibodies or pattern-recognition proteins in the blood), and state explicitly in the second paragraph that when C3's fragment sticks to a microbe, it launches the cascade.

### C02-04 · medium · term-not-introduced
**Where:** The antiviral alarm
**Quote:** "makes nearby cells display more MHC class I, but it also makes them display PD-L1, which binds a brake receptor on T cells and damps their response (Chapters 5 and 8)."
**Quote:** "Some tumors stop responding to IFN-γ altogether, so it can no longer make them display more MHC class I for killer T cells (Chapters 7 and 12)."
**Problem:** `PD-L1` is never spelled out or used again in this chapter, and it arrives three chapters before T-cell brakes are explained. Placing it right before the sentence on tumor IFN-γ resistance also creates an unresolved puzzle: if IFN-γ induces a T-cell brake that protects cells, a careful reader is left wondering why becoming deaf to IFN-γ helps a tumor escape.
**Recommendation:** Drop the unexpanded acronym `PD-L1` here (referring simply to a brake signal that keeps T cells from overshooting, if the point is needed at all), and either save tumor IFN-γ resistance for Chapter 7 or briefly clarify why losing MHC class I upregulation outweighs losing that brake signal.
**Suggested wording:** "makes nearby cells display more MHC class I, while also prompting them to display a brake signal that keeps T cells from overshooting (Chapters 5 and 8)."

### C02-05 · medium · term-not-introduced
**Where:** The antiviral alarm; Natural killers and the missing self
**Quote:** "They also display more MHC class I molecules, which present fragments of the proteins a cell is making, viral ones included, for killer T cells to inspect ([Chapter 4](04-presentation.html))."
**Quote:** "Almost every cell with a nucleus displays MHC class I molecules on its surface, and these continuously present fragments of the proteins the cell is making inside."
**Problem:** Neither `MHC` nor `class I` is ever explained anywhere in the chapter (even the later `GO DEEPER` box introduces `HLA` only as "the human version of MHC"), leaving an unexplained acronym that the second half of the chapter relies on heavily. In addition, the concept is introduced hastily inside a crowded paragraph in `The antiviral alarm`, used twice more in the next paragraph, and then defined a second time in nearly identical wording fourteen lines later in `Natural killers and the missing self`, where it finally receives its "shop window" label.
**Recommendation:** Briefly expand `MHC` once at first mention (or note that it is shorthand for a family of protein-displaying surface molecules, with class I carried by almost every nucleated cell), introduce the "shop window" label there, and let the NK-cell section build on that explanation instead of repeating it.

### C02-06 · medium · term-not-introduced
**Where:** The antiviral alarm; Natural killers and the missing self
**Quote:** "which present fragments of the proteins a cell is making, viral ones included, for killer T cells to inspect ([Chapter 4](04-presentation.html))."
**Quote:** "Killer T cells inspect *what* class I displays (Chapters 4 and 5); NK cells detect when the display is *missing*."
**Problem:** Chapter 1 introduced "T cells", not "killer T cells", yet this chapter switches to "killer T cells" in `The antiviral alarm` and uses the term eight times without ever explaining what sets killer T cells apart from other T cells. The reader gets only an indirect clue ten lines after first use ("Killer T cells use the same molecules") and has to infer the rest from the adjective.
**Recommendation:** Add a short appositive at first use in `The antiviral alarm` stating that killer T cells are the subset of T cells that destroy infected or abnormal body cells.
**Suggested wording:** "which present fragments of the proteins a cell is making, viral ones included, for killer T cells—the type that destroys infected or abnormal cells—to inspect ([Chapter 4](04-presentation.html))."

### C02-07 · medium · density
**Where:** The antiviral alarm
**Quote:** "The infected cell is the first to detect the virus. Its internal sensors find viral genetic material where none should be, and it releases *type I* interferons, named because they *interfere* with viruses."
**Quote:** "Type I interferons come mostly from *infected* cells and act on their neighbors. Interferon-gamma (IFN-γ) comes from *immune* cells, NK cells and T cells, once they are activated, and strengthens the immune attack instead."
**Problem:** The first paragraph runs 165 words and bundles six distinct topics—infected-cell sensing, plasmacytoid dendritic cells, neighboring cells slowing protein synthesis and degrading RNA, MHC class I display for killer T cells, NK-cell activation, and systemic viral-illness symptoms—into one dense block. The next paragraph then contrasts plural "type I interferons" with singular "interferon-gamma (IFN-γ)" without explaining why the naming jumps from a Roman numeral to a Greek letter (or that IFN-γ is the sole type II interferon).
**Recommendation:** Break the opening paragraph into two or three shorter paragraphs (interferon sources, effects on neighboring and immune cells, and systemic cost), and add a short parenthetical identifying IFN-γ as "the type II interferon" so the naming asymmetry makes sense.

### C02-08 · medium · sentence
**Where:** Anatomy of an inflammation
**Quote:** "The main ones are TNF (tumor necrosis factor) and two interleukins, IL-1 and IL-6; TNF and IL-1 make nearby vessel linings display adhesion molecules, surface proteins that bind passing white blood cells."
**Quote:** "Nearby mast cells release the histamine in their granules within minutes."
**Quote:** "**Redness and heat.** These signals widen the small blood vessels nearby. More warm blood from the body's core flows through, so the skin reddens and feels hot."
**Problem:** Three small gaps blur which signal does what: `IL-6` is named and then never given a job in the main text (its role in fever appears only in the collapsed `GO DEEPER` box); `histamine` is introduced without saying what it does; and "These signals" in the next paragraph ambiguously sweeps in chemokines (which attract cells, not widen vessels) and adhesion molecules, while omitting prostaglandins (which are not introduced until two paragraphs later, even though the figure credits both histamine and prostaglandins for redness and heat).
**Recommendation:** State briefly what histamine does when mast cells release it, either mention IL-6's role in triggering fever (linking ahead to the sepsis paragraph) or cut IL-6 from the main text, and replace "These signals" with the specific signals that widen small blood vessels.

### C02-09 · medium · register-academic
**Where:** Anatomy of an inflammation; Natural killers and the missing self; The bridge to adaptive immunity
**Quote:** "half of those in circulation are replaced in under a day (6 to 8 hours by classic estimates, about 19 hours in a 2016 labeling study)."
**Quote:** "In mice, lymphoma cells (a cancer of lymphocytes) that had lost their MHC molecules were rejected more readily than ordinary ones, by a defense that needed no prior immunization."
**Quote:** "What they tend to lack is the interferon-rich alarm that matures dendritic cells and permits an attack."
**Problem:** Amid otherwise plain, concrete prose, three pockets of insider phrasing momentarily slow a non-biologist: "a 2016 labeling study" inserts an unexplained method and textbook-update caveat into the splinter narrative; "lymphoma cells ... were rejected" uses transplant shorthand without saying the cells were injected into mice and destroyed; and "matures dendritic cells" uses biological jargon for the activation step described six lines earlier, making a reader wonder whether dendritic cells were somehow juvenile before.
**Recommendation:** Drop the parenthetical methodological caveat (or move it to a `GO DEEPER` box), specify that the lymphoma cells were injected into mice and cleared, and replace "matures" with plain language such as "activates" or "switches dendritic cells into alarm mode".

### C02-10 · medium · term-not-introduced
**Where:** Natural killers and the missing self, GO DEEPER box "The molecules of missing self"
**Quote:** "There is also CD16, which binds the Fc region (the stem of the Y; [Chapter 3](03-adaptive.html)) of antibodies coating a target cell and triggers *antibody-dependent cellular cytotoxicity* (ADCC)"
**Quote:** "Boosting NK cells, with cytokines, NK-cell engagers, antibodies that block NKG2A, or engineered CAR-NK cells, is an active research area with mixed results so far ([Chapter 12](12-frontier.html))."
**Problem:** Even inside an optional box, a Chapter 2 reader has not yet been told that antibodies are Y-shaped (Chapter 3), what an "engager" does (Chapter 9), or what "CAR" means (Chapter 10). Listing `NK-cell engagers` and `engineered CAR-NK cells` without any gloss drops unexplained late-guide jargon into Chapter 2.
**Recommendation:** Add brief plain-language glosses for both therapy types and mention that antibodies are Y-shaped before referring to "the stem of the Y".
**Suggested wording:** "Boosting NK cells—with cytokines, linker molecules that bridge NK cells to tumor cells, antibodies that block NKG2A, or NK cells engineered with synthetic targeting receptors—is an active research area with mixed results so far ([Chapter 12](12-frontier.html))."

### C02-11 · medium · density
**Where:** Recognizing microbes without identifying them, GO DEEPER box "A fly, a mouse and a prediction"; Anatomy of an inflammation, GO DEEPER box "The molecules behind the four signs"; Natural killers and the missing self, GO DEEPER box "The molecules of missing self"
**Quote:** "The others are NOD-like receptors, some of which assemble into multi-protein complexes called inflammasomes that activate the cytokine IL-1β; RIG-I-like receptors for viral RNA in the cytoplasm"
**Quote:** "Chemokines such as CXCL8 (also called IL-8), displayed on the vessel wall, shift the neutrophil's integrins, such as LFA-1 and Mac-1, into a high-affinity state."
**Quote:** "It binds stress-induced proteins called MICA, MICB and the ULBP family, which are scarce on healthy cells but appear after DNA damage, infection or cancerous transformation. Other activating receptors include NKp30, NKp46 and DNAM-1."
**Problem:** Across the optional boxes, several passages pile up unexpanded protein codes faster than a non-biologist can absorb them. `IL-1β` appears in the first box before interleukins (`IL-1`, `IL-6`) are introduced in the next section; `leukocyte` in the second box is never glossed as white blood cell; and the third box ends a protein list with `NKp30, NKp46 and DNAM-1` without saying what they bind or why the reader needs their names.
**Recommendation:** Break the 74-word receptor-family sentence in "A fly, a mouse and a prediction" into short bullet points, gloss `IL-1β` as an inflammatory cytokine and `leukocyte` as white blood cell, and cut pure name-lists that carry no mechanism (such as `NKp30, NKp46 and DNAM-1`).

### C02-12 · low · narrative
**Where:** The bridge to adaptive immunity
**Quote:** "What they tend to lack is the interferon-rich alarm that matures dendritic cells and permits an attack. Some of that alarm often gets through, and spontaneous T-cell responses against tumors are common."
**Problem:** Moving directly from what tumors lack ("the interferon-rich alarm") to "Some of that alarm often gets through, and spontaneous T-cell responses against tumors are common" feels like an abrupt reversal, momentarily leaving the reader unsure how "common" spontaneous responses fit with the chapter's opening puzzle that the immune system frequently fails to attack tumors.
**Recommendation:** Add a brief transitional cue ("Still,") and a short clause noting that those spontaneous responses are often too weak or suppressed to clear the tumor on their own, leading naturally into the link to Chapter 7.
**Suggested wording:** "What they tend to lack is the interferon-rich alarm that activates dendritic cells and permits an attack. Still, some alarm often gets through, triggering spontaneous T-cell responses—though rarely strong enough to clear the tumor."

### C02-13 · low · consistency
**Where:** Complement: a cascade in the blood; The antiviral alarm; Natural killers and the missing self
**Quote:** "Here the target is recognized by what it is *missing*, a principle that returns with NK cells below."
**Quote:** "Type I interferons also activate natural killer cells. The interferon response has a cost: some of the fever, aches and exhaustion of a viral illness come from it, not from the virus."
**Quote:** "Natural killer (NK) cells are lymphocytes, related to T and B cells, but they belong to the innate system"
**Problem:** Although natural killer cells appeared in Chapter 1, Chapter 2 uses the abbreviation `NK cells` first under Complement, switches to the full name `natural killer cells` without the abbreviation under `The antiviral alarm`, returns to `NK cells` two lines later, and finally introduces the abbreviation `Natural killer (NK) cells` as if for the first time at the start of the NK-cell section.
**Recommendation:** Write `natural killer (NK) cells` at the first mention in this chapter (under Complement) and use `NK cells` consistently thereafter.

### C02-14 · low · sentence
**Where:** Barriers and sentinel cells
**Quote:** "sticky mucus that traps microbes, stomach acid, and enzymes in tears and saliva that attack microbes (microscopic agents such as bacteria, viruses and fungi, most of them harmless)."
**Problem:** The new glossary term "microbes" appears twice in the same list, and its parenthetical definition is attached to the second occurrence rather than the first, producing a small stumble and an avoidable repetition.
**Recommendation:** Move the parenthetical definition to the first occurrence of "microbes" and replace the second occurrence with "them".
**Suggested wording:** "sticky mucus that traps microbes (microscopic agents such as bacteria, viruses and fungi, most of them harmless), stomach acid, and enzymes in tears and saliva that attack them."

### C02-15 · low · density
**Where:** Recognizing microbes without identifying them; The limits of innate immunity, GO DEEPER box "Trained immunity: a memory of sorts"
**Quote:** "the sensors for genetic material sit where ours should not be: inside endosomes, the membrane-enclosed compartments in which a cell breaks down material it has taken up from outside, or in the cytoplasm"
**Quote:** "yet after certain infections or vaccines, with the tuberculosis vaccine BCG as the best-studied example, monocytes and macrophages, and even their parent cells in the bone marrow, can be reprogrammed to respond more strongly to later challenges, including unrelated microbes."
**Problem:** Both full sentences (73 words and 58 words) stack nested definitions or examples into a single stretch that asks to be read twice; the first also repeats the phrase "membrane-enclosed compartments" twice in twelve words.
**Recommendation:** Split each sentence in two so that each definition or example finishes cleanly before the next idea begins, and avoid repeating "membrane-enclosed compartments" in the endosome/cytoplasm sentence.

### C02-16 · low · sentence
**Where:** Natural killers and the missing self, Figure "The missing-self balance"; Macrophages: fight mode and repair mode, Figure "Fight mode, repair mode"
**Quote:** "The two pale activating signals are everyday ones: any cell with a nucleus carries a few ligands for them."
**Quote:** "In real solid tumors, NK cells often fail to get in at all."
**Quote:** "The tumor is inflamed, but in the wrong way: it feeds the tumor's blood supply and quiets T cells, like a wound that never heals."
**Problem:** Three small slips appear in the interactive figure captions: in "The missing-self balance", "ligands for them" grammatically points to "activating signals" rather than activating receptors, and "solid tumors" is used four lines before the main text defines the term; in "Fight mode, repair mode", "it" ambiguously stands for either the inflammation or the macrophage, and "like a wound that never heals" attaches awkwardly to "quiets T cells" rather than to the tumor.
**Recommendation:** Change "ligands for them" to "ligands for those activating receptors", gloss "solid tumors" before or inside the caption ("tumors that grow as solid masses"), and make the subject of the final "Fight mode, repair mode" caption explicit.

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

Of 16 findings checked, 9 are confirmed, 5 partly true and 2 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| C02-01 | confirmed | high → medium | yes | usable |
| C02-02 | rejected | high → none | no | — |
| C02-03 | confirmed | high → medium | yes | usable |
| C02-04 | partly | medium → low | optional | needs rework |
| C02-05 | partly | medium → low | optional | needs rework |
| C02-06 | rejected | medium → none | no | — |
| C02-07 | confirmed | medium → medium | yes | usable |
| C02-08 | confirmed | medium → medium | yes | usable |
| C02-09 | partly | medium → low | optional | needs rework |
| C02-10 | partly | medium → low | optional | needs rework |
| C02-11 | partly | medium → low | optional | usable |
| C02-12 | confirmed | low → low | optional | needs rework |
| C02-13 | confirmed | low → low | optional | usable |
| C02-14 | confirmed | low → low | optional | usable |
| C02-15 | confirmed | low → low | yes | usable |
| C02-16 | confirmed | low → low | optional | usable |

- **C02-01.** Draft line 398 names cGAS–STING only by apposition to "misplaced-DNA sensor", a label that occurs only in figure captions; cGAS and STING are explained only in the box at line 90. The reader is slowed, not lost. Gloss in place, do not drop the name: Chapter 12 refers back to "the cGAS–STING pathway of Chapter 2". Keep "misplaced-DNA sensor" so the text matches the figure.
- **C02-02.** Chapter 1's main text introduces B cells in "The cells of the immune system" ("B cells make antibodies", draft line 455) and uses them at lines 304, 425, 460 and 578. The reviewer's term list missed this because Chapter 2 does not glossary-mark the term. The quiz feedback states for itself what a B cell recognizes with.
- **C02-03.** Line 223 says "Once triggered on a microbe's surface" and names no trigger; antibodies and blood-borne pattern recognition appear only in the box (lines 230–231). Line 225 never says C3's fragment starts the cascade on a microbe; that is implied by "inactivate it as soon as it starts". The thread survives, so medium. Both proposed additions restate claims the box already makes. A box dependency, not an order problem.
- **C02-04.** PD-L1 is glossed where it appears (line 245: "which binds a brake receptor on T cells and damps their response", with pointers), and Chapter 1 already mentions brakes. The IFN-γ "puzzle" is slight: the text states the consequence it means. The real residue is a sentence carrying four forward references. The suggested wording drops the standard term, against STYLE's rule to name things correctly.
- **C02-05.** MHC class I is glossed by function at first use (line 243) and again, almost word for word, at line 257; only the acronym is unexpanded, and Chapter 4, which owns the term, expands it. "Never explained" is wrong; the near-duplicate definition is real. Moving the definition and "shop window" into the 162-word paragraph that C02-07 wants split would worsen it; trim one gloss instead.
- **C02-06.** Chapter 1's main text defines the term: "Some, the killer T cells, destroy infected or cancerous cells" (draft line 454), and uses it again in its closing section (line 580). That is the previous chapter, so no reminder is needed. The suggested appositive repeats Chapter 1 and lengthens an already crowded sentence.
- **C02-07.** The paragraph at line 243 runs 162 words and nine sentences over six topics; STYLE asks for two to five sentences on one point. Splitting into sources, effects and cost breaks nothing that follows. The naming point is minor but real: "type I" is italicized and no type II is mentioned. "The type II interferon" would be a new claim; the guide uses that term nowhere.
- **C02-08.** Line 97 promises that each sign has a specific mechanism, yet line 101 credits redness and heat to "These signals", which takes in TNF, IL-1 and chemokines, given other jobs at line 99. Histamine's effect is stated only in figure step 3 and the box; IL-6 has no named job outside the box. Keep IL-6, which later chapters need, and name it at the fever sentence (line 195).
- **C02-09.** "Matures dendritic cells" (line 398) is unintroduced jargon; "activates" matches line 392 and is a sound fix. "Were rejected" (line 259) is mild shorthand; "injected" would add a detail the chapter does not state. The neutrophil half-life parenthesis is the calibrated numbers STYLE asks for and should stay. "Switches dendritic cells into alarm mode" breaks STYLE (switch on/off; an invented image).
- **C02-10.** Both quotes are inside the optional box (lines 332, 336). "NK-cell engagers" and "CAR-NK cells" are unglossed there. The Y point is weak: a Chapter 1 figure caption shows Y-shaped antibodies and the phrase is glossed with a pointer. The suggested wording removes the standard terms and reuses "linker", which STYLE reserves for antibody-drug conjugates; keep the names and add Chapter 12's gloss. CAR depends on Chapter 10 (unchecked).
- **C02-11.** All three quotes are in optional boxes. One sub-claim is wrong: IL-1β is glossed in place as "the cytokine IL-1β" (line 90), and cytokines are defined at line 41. The rest holds: a 58-word receptor-family sentence in a 99-word paragraph, "leukocyte" unglossed (lines 206, 208; Chapter 1 gives it only in its glossary), and a bare list of NKp30, NKp46 and DNAM-1. Bullets match the complement box.
- **C02-12.** Line 398 goes from "tend to lack" to "often gets through" and "are common" with no connective, and the resolution is left to Chapter 7. A connective is enough. The suggested wording drops "are common", which the quiz's correct answer repeats (line 440), and adds a claim the chapter does not make: that these responses are rarely strong enough to clear the tumor.
- **C02-13.** The sequence is as described: "NK cells" at line 225, "natural killer cells" at 243, "NK cells" at 245, "Natural killer (NK) cells" at 253. Chapter 1 already defined the abbreviation, so nothing is lost. If fixed, keep the full name at the section opening, because "hence 'natural'" depends on it; changing line 243 to "NK cells" is the smaller edit.
- **C02-14.** Line 21 uses "microbes" twice in one list, with the glossary mark and the definition on the second. The suggested wording adds no claim; the {{microbe}} mark must move with the parenthesis, which then sits mid-list and makes the list slightly harder to parse. Chapter 1 already uses "microbe" undefined, so the definition is late in either position.
- **C02-15.** The main-text sentence at line 37 is 70 words and nests two definitions (endosomes, cytoplasm); the box sentence at line 415 is 51 words. The reviewer's counts are slightly high, and the two uses of "membrane-enclosed compartments" are 25 words apart, not twelve, but the repetition is there (and "membrane-enclosed stores" at line 23). Splitting both is sound; the main-text one matters more.
- **C02-16.** All three hold in reader-facing figure text. Line 268: "ligands for them" refers to signals, not receptors, and "solid tumors" appears one paragraph before its definition at line 323 (Chapter 1 never uses it). Line 384: "it" has no noun to refer to (the inflammation is meant) and the wound simile trails after "quiets T cells". The proposed gloss matches the main-text definition.

### On the assessment

The first priority (free the main text from the boxes: cGAS–STING and the complement trigger) is supported, as is splitting the antiviral-alarm paragraph. The second is largely wrong: B cells and killer T cells are both introduced in Chapter 1's main text, and PD-L1 and MHC class I are glossed where they appear, so 3/5 for introduction of terms is too harsh (4 is fairer). The other three scores are fair.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 10 applied, 3 applied another way, 3 left as they were. The edit was then checked against the chapter's earlier text for added, lost or altered facts, read against the other chapters, and compared with the earlier text by blind judges. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| C02-01 | applied | Bridge section: name and "misplaced-DNA sensor" kept; "the cGAS–STING pathway: cGAS detects stray DNA in the cytoplasm and signals through a partner protein, STING" with [^6][^7]. |
| C02-02 | left as it was | Rejected: Chapter 1's main text introduces B cells; the quiz feedback explains itself. |
| C02-03 | applied | Complement: first paragraph names the triggers (bound antibodies, sugar-recognizing blood proteins); second says C3's fragment starts the cascade on a microbe. Both from the box. |
| C02-04 | left as it was | Optional, needs rework; arc item 4 keeps PD-L1, glossed where it stands. The four pointers each lead somewhere distinct; left alone. |
| C02-05 | applied | Via arc item 1: MHC expanded at first use; NK-section restatement trimmed, fuller antiviral gloss kept with "continuously" moved into it. |
| C02-06 | left as it was | Rejected: Chapter 1's main text defines killer T cells. |
| C02-07 | applied another way | Split the antiviral paragraph into sources and effects-plus-cost; for the naming shift, IFN-γ is called "a different member of the interferon family" (chapter glossary), not "type II". |
| C02-08 | applied | "These signals" now "Histamine, followed by prostaglandins (lipid signaling molecules made at the site)"; prostaglandin mark moved there; fever sentence names IL-1, IL-6 and TNF. |
| C02-09 | applied | "matures dendritic cells" changed to "activates dendritic cells"; "were rejected" and the neutrophil half-life parenthesis kept, as the note says. |
| C02-10 | applied | Missing-self box, Limits: two sentences; NKG2A antibodies listed first, "cytokines that expand NK cells" (Ch 12 wording); engagers and CAR-NK glossed from Ch 12. |
| C02-11 | applied another way | Receptor-family sentence split into short sentences, not bullets (keeps file layout); leukocyte glossed. NKp30/NKp46/DNAM-1 kept (brief: lose no names); IL-1β sub-claim rejected. |
| C02-12 | applied | Added "Still," before "some of that alarm often gets through"; no new claim about response strength. |
| C02-13 | applied | First use (complement section) now "natural killer (NK) cells", glossary mark moved there; later uses "NK cells"; section opening keeps the full name. |
| C02-14 | applied another way | Microbe definition moved to first use by placing "against microbes (…)" before the colon, so it does not sit mid-list; later uses become "them". |
| C02-15 | applied | Endosome/cytoplasm sentence split in three, second "membrane-enclosed" dropped; trained-immunity box sentence split, BCG example moved to the end. |
| C02-16 | applied | NK caption: "ligands for the receptors that send them", "solid tumors (cancers that grow as a mass)", "The model shows only…"; macrophage step 4 subject made explicit. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **1 (A-12, C02-05)** (applied). First main-text use reads "MHC (major histocompatibility complex) class I"; the near-duplicate gloss in the NK section trimmed, the fuller antiviral one kept.
- **2 (A-03)** (applied). Gut-homing pointer now reads "see Chapter 4's box on where a T cell can leave the blood" (linked); fact and [^36] kept.
- **3** (applied). Name cGAS–STING kept in the bridge section and glossed in place (C02-01).
- **4 (A-12)** (applied). PD-L1 mention left unchanged.
- **5** (applied). No Go-deeper box renamed.
