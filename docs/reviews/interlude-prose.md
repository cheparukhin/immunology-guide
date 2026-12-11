# Interlude: 130 Years of Immunotherapy — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

**Verdict:** This is crisp, disciplined science writing: sentences are clean, patient stories are restrained, and the accelerator-versus-brake framework turns a messy century into a clear argument. Legibility falters in a few local spots—chiefly the overcrowded survey in "Many roads at once", several awkward transitions and placements, and retrospective claims that outrun what the chapter set up.

### Scores

- **Clarity of language: 4/5** — Almost every paragraph reads cleanly on the first pass, apart from one dense catalog, one jargon phrase in a box, and minor sentence snags.
- **Register: 4/5** — Sober, accurate, and respectful of an adult non-biologist throughout, marred only by a few clinical phrases ("superficial", "the payload") and "costimulatory signaling domains" in "Portraits".
- **Introduction of terms: 4/5** — Most new and revisited terms are explained well at first use, but TCR-T is never distinguished from CAR-T, therapeutic cancer vaccines go unexplained, and BCG is never spelled out.
- **Order and narrative flow: 3/5** — The broad thematic arc works well, yet a misleading transition, a misplaced callout, a timeline contradiction, and ungrounded retrospective claims interrupt it.

### Narrative

The chapter opens vividly with Coley and Bessie Dashiell and moves smoothly through Coley's toxins and Ehrlich to monoclonal antibodies. The thread snags at the end of "Magic bullets", which teases a T-cell-engaging antibody right before an entire section ("Pressing the accelerator") on non-antibody therapies. Momentum returns through CTLA-4, PD-1, ipilimumab, and CAR-T, slowed only by an "In the clinic" callout stranded before "Results at last" and an unexplained "comparison vaccine alone". "Many roads at once" then packs six therapies into one paragraph and places antibody–drug conjugates after 2018 right above a box dating the first approval to 2000. "The lessons of history" synthesizes the arc effectively except for Lesson 2, which cites an unexplained 1974 mouse experiment and unmentioned LAK mouse data, before a resonant return to Coley closes the chapter.

### Most important to fix

1. **Unpack "Many roads at once" and fix its timeline:** Distinguish TCR-T from CAR-T, split the six-therapy paragraph, and reword "Since then" so it does not contradict the 2000 Mylotarg approval below.
2. **Mend the narrative stitches:** Fix the transition out of "Magic bullets", move the "In the clinic" box into "Results at last", explain therapeutic cancer vaccines and "comparison vaccine alone", and ground Lesson 2's mouse examples earlier.
3. **Align end-of-chapter material with the main text:** Narrow takeaway 4 so it does not misstate BCG or vaccines, and free quiz Q2's rationale from the collapsed tremelimumab box.

### Keep

Keep the Coley–Bessie Dashiell bookend linking 1890 bone cancer to the 2024 sarcoma TCR-T approval; the accelerator-versus-brake structure; the restrained patient stories and candid accounting of failures and low response rates; and the concise inline reminders of earlier terms (cytokines, apoptosis, mismatch-repair deficient).

## Findings

### INT-01 · high · term-not-introduced
**Where:** Many roads at once
**Quote:** "In 2024 the US approved the first TIL therapy, for melanoma, and the first TCR-T therapy, whose T cells carry an engineered T-cell receptor, for synovial sarcoma ([Chapter 10](10-cell-therapy.html))."
**Problem:** Just a few paragraphs earlier, "Results at last" described CAR-T cells as engineered T cells with a receptor built partly from the T-cell receptor. Describing TCR-T merely as a therapy "whose T cells carry an engineered T-cell receptor" neither spells out the abbreviation `TCR` nor explains how TCR-T differs from CAR-T, so a careful reader cannot tell why these are distinct therapies without jumping ahead to Chapter 10—even though TCR-T is the chapter's closing example. "synovial" also adds an unexplained anatomical term where the final paragraph simply writes "sarcoma".
**Recommendation:** Explicitly pair `T-cell receptor (TCR)` and add a short clause distinguishing TCR-T from CAR-T—drawing on Chapter 4's antigen presentation, note that it uses a natural-style T-cell receptor to detect targets from inside the cell rather than only on its surface. Drop "synovial" or gloss it as a rare soft-tissue sarcoma.
**Suggested wording:** "In 2024 the US approved the first TIL therapy, for melanoma, and the first engineered T-cell receptor (TCR-T) therapy—which, unlike CAR-T, uses a natural-style receptor to detect targets from inside the cell—for a rare soft-tissue sarcoma ([Chapter 10](10-cell-therapy.html))."

### INT-02 · high · consistency
**Where:** Many roads at once, and the "In the clinic" callout after the timeline
**Quote:** "Since then the field has branched out, often building on Köhler and Milstein's monoclonal antibodies. Antibody–drug conjugates use an antibody to deliver a cytotoxic drug, the payload, to cancer cells ([Chapter 9](09-antibodies.html))."
**Quote:** "The first antibody–drug conjugate approved in the US, gemtuzumab ozogamicin (Mylotarg, 2000), was withdrawn in 2010 when a follow-up trial failed to confirm its benefit and showed more early deaths."
**Problem:** "Since then" refers back to the 2018 Nobel Prize at the end of "Results at last", giving the impression that antibody–drug conjugates emerged after 2018. Immediately below the timeline, the always-visible "In the clinic" callout contradicts that chronology by reporting that the first US-approved antibody–drug conjugate arrived in 2000 and was withdrawn in 2010.
**Recommendation:** Reword the opening of "Many roads at once" so it frames these approaches as parallel branches of the modern field rather than strictly post-2018 developments.
**Suggested wording:** "Alongside checkpoint inhibitors and CAR-T cells, the field has branched out in several directions, often building on Köhler and Milstein's monoclonal antibodies."

### INT-03 · medium · narrative
**Where:** Magic bullets, transitioning to Pressing the accelerator
**Quote:** "Engaging T cells took a different idea, though it too would arrive as a monoclonal antibody."
**Quote:** "Others tried to stimulate the immune system directly. In 1976 Alvaro Morales and colleagues reported that washing the bladder with BCG, a weakened bacterium used as a tuberculosis vaccine, reduced the recurrence of superficial bladder tumors."
**Problem:** Ending "Magic bullets" with a forward tease about a T-cell-engaging monoclonal antibody leads the first-time reader to expect that idea in the very next section. Instead, "Pressing the accelerator" spends six paragraphs on BCG, cytokines, TILs, LAK cells and cancer vaccines—none of which is a monoclonal antibody—while the promised antibody breakthrough does not arrive until "The brakes nobody was looking for", making "Others tried" feel jarring and out of sequence.
**Recommendation:** End "Magic bullets" by pivoting cleanly into the direct-stimulation efforts of "Pressing the accelerator", and save the return to monoclonal antibodies for "The brakes nobody was looking for".
**Suggested wording:** "Engaging T cells took a different path, and for decades most researchers tried to do it by stimulating the immune system directly."

### INT-04 · medium · density
**Where:** Many roads at once
**Quote:** "Antibody–drug conjugates use an antibody to deliver a cytotoxic drug, the payload, to cancer cells ([Chapter 9](09-antibodies.html))."
**Quote:** "T-cell engagers, mostly bispecific antibodies with one binding site for a T cell and another for a cancer cell, physically bridge the two so that the T cell kills the cancer cell (Chapter 9)."
**Quote:** "Checkpoint inhibitors have also moved earlier, to neoadjuvant treatment, given before surgery ([Chapter 12](12-frontier.html))."
**Problem:** One six-sentence paragraph packs six distinct approaches (antibody–drug conjugates, bispecific T-cell engagers, TIL therapy, TCR-T therapy, neoadjuvant checkpoint inhibitors and personalized mRNA vaccines), five new terms and four out-of-order chapter references (Chapters 9, 10, 12, 11). Inside this pile-up, "a cytotoxic drug, the payload" adds clinical wording and introduces a term ("payload") never used again in the chapter.
**Recommendation:** Split the paragraph into two—one for antibody-based treatments (Chapter 9) and one for engineered cells, vaccines and earlier-stage treatment (Chapters 10–12, in order)—and replace "a cytotoxic drug, the payload" with "a cell-killing drug".

### INT-05 · medium · order
**Where:** The brakes nobody was looking for, "In the clinic" callout (immediately before Results at last)
**Quote:** "A phase 3 trial is the large, decisive test of a treatment, usually comparing it with an existing one in hundreds of patients assigned to each group by chance."
**Quote:** "Median survival is the time by which half the patients in a group have died; it marks a midpoint and says nothing about the few who live far longer."
**Problem:** This callout sits at the end of "The brakes nobody was looking for", stacked directly beneath a "Key idea" box, even though "phase 3 trial" and "median survival" do not appear until the opening sentences of "Results at last". Two back-to-back callouts interrupt the narrative beat between tremelimumab's 2008 setback and ipilimumab's 2010 breakthrough, and force the reader to absorb clinical definitions before seeing why they matter.
**Recommendation:** Move the "In the clinic" callout into "Results at last"—right after the first paragraph that uses "phase 3 trial" and "median survival"—so the definitions appear where needed and the two callouts are separated.

### INT-06 · medium · narrative
**Where:** Pressing the accelerator, and Results at last
**Quote:** "Cancer vaccines fared worse: in Rosenberg's own trials of 440 patients, tumors shrank meaningfully in only 2.6%."
**Quote:** "Median survival was 10 months with ipilimumab, versus 6.4 months with a comparison vaccine alone."
**Problem:** Because Chapter 3 introduces vaccines as preventive shots against infections, dropping "Cancer vaccines" into "Pressing the accelerator"—judged by whether existing tumors shrink—without explaining what a therapeutic cancer vaccine tries to do leaves a gap. That gap compounds in "Results at last": "with a comparison vaccine alone" puzzles a careful reader twice, leaving unclear why an unsuccessful experimental vaccine served as the control arm and what "alone" implies when no combination arm was mentioned.
**Recommendation:** Add a short gloss in "Pressing the accelerator" explaining that cancer vaccines attempt to train the immune system against proteins on an existing tumor. In "Results at last", remove "alone" (or mention briefly that one trial arm combined ipilimumab with the vaccine) and note in a phrase why a vaccine served as the comparison treatment.

### INT-07 · medium · narrative
**Where:** Immune surveillance, The lessons of history, and Before you go: Chapter takeaways
**Quote:** "A 1974 mouse experiment seemed to refute it, and the resulting doubt persisted in tumor immunology for about 25 years, until the experiments described in [Chapter 7](07-escape.html) revived the idea."
**Quote:** "A flawed mouse experiment wrongly "disproved" immunosurveillance (Chapter 7), and LAK cells that looked promising in mice added nothing in people."
**Quote:** "After a misleading 1974 mouse experiment, doubt about whether the immune system detects cancer at all (immunosurveillance) persisted for about 25 years (Chapter 7)."
**Problem:** Lesson 2 ("Animal models misled") rests on two pieces of evidence the chapter never set up. "Immune surveillance" mentions "A 1974 mouse experiment" without saying what it tested or why it was flawed—and links Chapter 7 only to the reviving experiments—yet Lesson 2 and Takeaway 2 call it "flawed" and "misleading" and attribute it to Chapter 7. Similarly, "Pressing the accelerator" never mentions mice when introducing LAK cells, so "looked promising in mice" arrives out of nowhere in a summary list.
**Recommendation:** In "Immune surveillance"—currently a single short paragraph—add one clause explaining what the 1974 mouse experiment did and why it misled (or connect it clearly to Chapter 7). In "Pressing the accelerator", note briefly that LAK cells had looked promising in mice before failing to add benefit in people.

### INT-08 · medium · consistency
**Where:** Before you go: Chapter takeaways
**Quote:** "Attempts to stimulate T cells with microbes, cytokines or vaccines produced rare, sometimes lasting successes at a high cost in toxicity."
**Problem:** Grouping "microbes, cytokines or vaccines" under one sweeping claim contradicts the chapter's own text. Earlier, BCG (a microbe) is presented as local, reproducible and "still a mainstay of treatment" for bladder cancer rather than rare successes at high toxicity, and cancer vaccines are described only as shrinking tumors in 2.6% of patients, with no mention of severe toxicity.
**Recommendation:** Narrow the takeaway so "high cost in toxicity" applies to systemic bacterial toxins and high-dose cytokines, without mischaracterizing local BCG therapy or early vaccines.
**Suggested wording:** "Early attempts to stimulate T cells directly—with systemic bacterial toxins, high-dose cytokines or cancer vaccines—mostly failed or produced rare, sometimes lasting successes at a high cost in toxicity."

### INT-09 · medium · order
**Where:** Check your understanding: Quiz (second question, first option explanation)
**Quote:** "Tremelimumab looked like this in 2008, yet it was approved in combination in 2022, and the related drug ipilimumab changed melanoma treatment."
**Problem:** This quiz rationale relies on facts that appear only in the collapsed, optional "When a failed trial isn't the end" box—both tremelimumab's narrow median-survival margin in 2008 and its 2022 approval in combination. A reader who skips optional boxes knows from the main text only that tremelimumab's 2008 trial was stopped, and encounters an unexplained 2022 approval in the quiz feedback.
**Recommendation:** Keep the quiz rationale grounded in what the main text covers, or add a brief clause in the main text noting tremelimumab's later approval in a different setting.
**Suggested wording:** "Tremelimumab looked like a failure in 2008 despite long-lasting responses in some patients, and the related drug ipilimumab went on to change melanoma treatment."

### INT-10 · medium · register-academic
**Where:** Many roads at once, "Go deeper" box ("Portraits")
**Quote:** "turned them into a living drug by adding costimulatory signaling domains, choosing CD19 as the target and learning to manufacture the cells at scale."
**Problem:** "costimulatory signaling domains" is dense review-article jargon that is never explained in this chapter, jarring against the clean register maintained elsewhere. Earlier, the main text already conveyed the same engineering step plainly ("made such cells survive and multiply"), so the academic phrase slows a non-biologist down without adding clarity.
**Recommendation:** Replace "costimulatory signaling domains" with plain phrasing describing what those added parts do, echoing the main text.
**Suggested wording:** "turned them into a living drug by adding internal activation signals that helped the cells survive and multiply, choosing CD19 as the target and learning to manufacture the cells at scale."

### INT-11 · low · density
**Where:** Many roads at once, "Go deeper" box ("Portraits")
**Quote:** "On the brakes: Pierre Golstein, Jeffrey Bluestone, Craig Thompson, Arlene Sharpe, Tak Mak, Gordon Freeman, Clive Wood and Lieping Chen. In the clinic: Suzanne Topalian, Jedd Wolchok and Stephen Hodi."
**Quote:** "On engineered cells: Renier Brentjens, Malcolm Brenner, David Porter and Stephan Grupp. On immunosurveillance: Lloyd Old and Robert Schreiber."
**Problem:** Emphasizing that immunotherapy was a collective achievement is worthwhile, but rattling off seventeen names across four verbless lists—twelve of whom never appear earlier in the chapter and have no roles explained—turns the end of the box into an awards-ceremony roll call that a non-biologist cannot meaningfully absorb.
**Recommendation:** Keep the opening point about collective credit and the closing acknowledgment of trial volunteers, and replace the bare four-part roster with a brief prose sentence describing the parallel lab and clinical teams (naming only the few figures already tied to the chapter's story).

### INT-12 · low · term-not-introduced
**Where:** A surgeon's hunch ("Go deeper" box: "Why Coley's toxins sometimes worked"), and Pressing the accelerator
**Quote:** "Mice infected with BCG (a weakened bacterium used as a tuberculosis vaccine) and then given bacterial endotoxin (LPS, the outer-wall molecule of Chapter 2) produced a factor in their blood"
**Quote:** "In 1976 Alvaro Morales and colleagues reported that washing the bladder with BCG, a weakened bacterium used as a tuberculosis vaccine, reduced the recurrence of superficial bladder tumors."
**Problem:** Both passages explain what BCG is functionally, which is helpful, yet the abbreviation is never spelled out (`bacillus Calmette–Guérin`) anywhere in the chapter. Because every other newly introduced acronym (FDA, TNF, IL-2, TIL, LAK, PD-1, CAR) is expanded, the unexplained letters stand out to a careful reader.
**Recommendation:** Spell out `bacillus Calmette–Guérin (BCG)` on first use in the main text and in the earlier optional box, since a reader may open the box before reaching "Pressing the accelerator".
**Suggested wording:** "In 1976 Alvaro Morales and colleagues reported that washing the bladder with bacillus Calmette–Guérin (BCG), a weakened bacterium used as a tuberculosis vaccine, reduced the recurrence of superficial bladder tumors."

### INT-13 · low · register-academic
**Where:** Pressing the accelerator
**Quote:** "washing the bladder with BCG, a weakened bacterium used as a tuberculosis vaccine, reduced the recurrence of superficial bladder tumors."
**Problem:** "superficial" is a clinical false friend: in oncology it describes tumors confined to the inner lining of the bladder rather than invading deeper muscle, whereas an adult non-biologist can easily misread it as "minor" or "unimportant".
**Recommendation:** Replace "superficial" with plain wording that makes the anatomical location clear, which also reinforces why a local wash into the bladder works.
**Suggested wording:** "washing the bladder with BCG, a weakened bacterium used as a tuberculosis vaccine, reduced the recurrence of tumors on the bladder's inner lining."

### INT-14 · low · narrative
**Where:** Magic bullets, and The brakes nobody was looking for
**Quote:** "In 1997, after two decades of re-engineering ([Chapter 9](09-antibodies.html)), rituximab (Rituxan) became the first monoclonal antibody approved in the US to treat cancer, for lymphoma."
**Quote:** "In 1999 a small biotech company, Medarex, made a fully human antibody against human CTLA-4, later named ipilimumab."
**Problem:** Saying only "two decades of re-engineering" leaves the reader to infer from the previous sentence that scientists were making mouse antibodies look more human—and leaves Medarex's "fully human antibody" two sections later without a clear earlier anchor showing why "fully human" was a milestone.
**Recommendation:** Add a short phrase in "Magic bullets" stating what the re-engineering accomplished, which clarifies both passages at once.
**Suggested wording:** "In 1997, after two decades of re-engineering them to look more human ([Chapter 9](09-antibodies.html)), rituximab (Rituxan) became the first monoclonal antibody approved in the US to treat cancer, for lymphoma."

### INT-15 · low · sentence
**Where:** Many roads at once, figure caption ("Milestones in cancer immunotherapy, 1891–2026")
**Quote:** "Each milestone stands at its first report or at its US approval; BCG and IL-2 stand at their first results in patients, and their US approvals followed in 1990, and in 1992 and 1998."
**Problem:** The nested ending "in 1990, and in 1992 and 1998" forces the reader to backtrack and match 1990 to BCG and 1992 and 1998 to IL-2's two approvals mentioned earlier.
**Recommendation:** Pair each treatment name directly with its approval year(s) so the caption reads cleanly on the first pass.
**Suggested wording:** "Each milestone stands at its first report or at its US approval; BCG and IL-2 stand at their first results in patients, with US approvals following in 1990 for BCG and in 1992 and 1998 for IL-2."

### INT-16 · low · sentence
**Where:** Opening (before A surgeon's hunch)
**Quote:** "That reasoning is the starting point of immunotherapy: using the body's own defenses against cancer. It took about 120 years of failed treatments, abandoned theories and the persistence of a few researchers to become standard medicine."
**Problem:** The subject "It" in the second sentence is syntactically awkward: read as a pronoun, it points back to "That reasoning" (which did not become standard medicine); read as a dummy subject, it is missing "for immunotherapy" before "to become".
**Recommendation:** Supply "for immunotherapy" so the subject of "to become standard medicine" is explicit.
**Suggested wording:** "That reasoning is the starting point of immunotherapy: using the body's own defenses against cancer. It took about 120 years of failed treatments, abandoned theories and the persistence of a few researchers for immunotherapy to become standard medicine."

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

Of 16 findings checked, 5 are confirmed, 10 partly true and 1 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| INT-01 | partly | high → low | optional | needs rework |
| INT-02 | confirmed | high → medium | yes | usable |
| INT-03 | partly | medium → low | optional | needs rework |
| INT-04 | partly | medium → low | optional | needs rework |
| INT-05 | partly | medium → low | optional | needs rework |
| INT-06 | confirmed | medium → low | yes | usable |
| INT-07 | partly | medium → low | optional | needs rework |
| INT-08 | confirmed | medium → low | yes | usable |
| INT-09 | confirmed | medium → low | optional | usable |
| INT-10 | partly | medium → low | optional | needs rework |
| INT-11 | partly | low → low | no | — |
| INT-12 | partly | low → low | optional | usable |
| INT-13 | partly | low → low | optional | needs rework |
| INT-14 | partly | low → low | optional | needs rework |
| INT-15 | confirmed | low → low | yes | usable |
| INT-16 | rejected | low → none | no | — |

- **INT-01.** "TCR" is not spelled out, but the gloss beside it ("whose T cells carry an engineered T-cell receptor", draft line 105) makes it plain; the CAR contrast is left to Chapter 10 (not checked). "Synovial sarcomas (soft-tissue cancers)" is glossed in Chapter 6, Trunk and branches. The rewrite's "natural-style receptor" and "targets from inside the cell" are loose, "rare" is a new claim, and it drops "synovial".
- **INT-02.** "Since then" follows the 2018 Nobel sentence, yet the callout below dates the first antibody-drug conjugate to 2000 and the timeline data put the first T-cell engager at 2014. The reader gets a wrong order but does not lose the thread, so medium, not high. The suggested sentence adds no claim and fits the paragraph.
- **INT-03.** The forward pointer (line 45) is paid off two sections later (lines 65-71 and the key idea), and "Others tried" marks a parallel strand, so the thread holds; only "Others" is briefly unclear. The rewrite repeats the next section's first sentence, drops the link to monoclonal antibodies and adds "for decades most researchers". Changing "Others" in line 49 would be enough.
- **INT-04.** The paragraph (line 105) is a six-sentence catalog with five new terms, each glossed in place; splitting it after the two antibody sentences is sound and suits STYLE's 2-5 sentence paragraphs. Replacing "a cytotoxic drug, the payload" is not valid: STYLE names "cytotoxic drug, payload" as the terms to use, and Chapter 9 uses "payload" throughout.
- **INT-05.** The callout (lines 87-89) does sit directly under the key idea, and "phase 3" and "median survival" first appear in line 93. But it defines them immediately before use, as the brief requires; moving it below that paragraph would put definitions after use. "Response" was already used in lines 55 and 81. If moved at all, place it under the "Results at last" heading, before the first paragraph.
- **INT-06.** Earlier chapters mention only personalized cancer vaccines, in passing (Chapters 4 and 6), so line 59 has no gloss, though the reader can infer one. "Comparison vaccine alone" implies an unmentioned arm; Chapter 8 says "against a comparison vaccine". Drop "alone" (also in the timeline card and spec, lines 126 and 217) and add the gloss. Explaining why a vaccine was the comparison would be new content.
- **INT-07.** The 1974 half is wrong: the main text of Chapter 7 (A patrol for rogue cells) describes the experiment and says the mice were not free of T cells, so lesson 2 and the takeaway rest on known material. The LAK half holds: mice are not mentioned at line 59 or in the Portraits box, so "looked promising in mice" is new in the list. Add only that clause.
- **INT-08.** Takeaway 4 (line 355) covers "microbes", yet line 49 presents BCG as reproducible and still a mainstay, and line 59 reports no toxicity for vaccines. Lesson 3 makes the same point correctly for toxins, interferon and IL-2. The rewrite is usable and adds no claim, though it still loosely ties vaccines to toxicity; "systemic" could be "whole-body" to match the chapter.
- **INT-09.** The 2022 approval and the median-survival figures appear only in the deep-dive at lines 318-322 and in a tap-through timeline card; the main text (line 81) says only that the trial was stopped and that responses lasted longer. The quiz feedback states the fact plainly, so nobody is lost. The suggested wording matches line 81 and adds nothing new.
- **INT-10.** The phrase is in an optional box (line 303). Costimulation was introduced in Chapter 4 (Two-factor authentication, signal 2) and reused in Chapter 5, so only "signaling domains" is new; no earlier main text explains "domain". The rewrite swaps the correct term for a vague one ("internal activation signals"), against STYLE principle 1. Keep the term and add a short reminder, such as "the signal 2 of Chapter 4".
- **INT-11.** The count is right: seventeen names, twelve not met earlier in this chapter (Schreiber is in Chapter 7). But the list is a deliberate credit roll at the end of an optional box called "Portraits", and cutting names removes facts. The only real point is the four verbless colon fragments, which could be made full sentences without dropping anyone.
- **INT-12.** True that BCG is never expanded in running text, here or in Chapter 2's box; only the glossary has "bacillus Calmette-Guérin". But both uses carry a working gloss, the expansion is an eponym that explains nothing, and the claim that every other acronym is expanded is wrong (CTLA-4, HER2, CD19). The suggested wording is harmless and matches the glossary.
- **INT-13.** "Superficial" (line 49) is unglossed, but its ordinary sense, at the surface, is close to the clinical one, so the risk of misreading is small; Chapter 2 uses "superficial basal cell carcinoma" the same way. The rewrite adds a claim the guide does not make ("on the bladder's inner lining"). The guide's own wording elsewhere is "early bladder cancer" (glossary, timeline card, Chapter 11).
- **INT-14.** The sentence before (line 43) says the first antibodies were mouse proteins that human immune systems attacked, so the purpose of the re-engineering and the sense of "fully human" (line 75) are a short inference, as the finding admits. In the rewrite "them" has no antecedent in its sentence and "look more human" is loose; Chapter 9 says mouse protein was replaced with human sequence.
- **INT-15.** The figure caption (line 114) ends "followed in 1990, and in 1992 and 1998", leaving the reader to assign years to drugs; the BCG year appears nowhere in the main text. The suggested wording pairs each drug with its years, adds no claim and matches lines 55 and 167.
- **INT-16.** The finding offers two readings and misses the natural one: "It" refers to "immunotherapy", the nearest noun and the subject of the opening (line 15), and "It took about 120 years to become standard medicine" is then grammatical and correct. The rewrite is harmless but repeats "immunotherapy" for no gain.

### On the assessment

The first priority is half supported: the "Since then" chronology is a real fault and the catalog paragraph can be split, but the TCR-T complaint is overstated. The second rests largely on misjudgments: the 1974 experiment is in Chapter 7's main text, and moving the callout would put definitions after use. The third holds at low severity. The scores for language, register and terms are fair; 3 for order is too harsh, since no verified order problem rates above low to medium, and neither "high" finding is high.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 5 applied, 5 applied another way, 6 left as they were. The edit was then checked against the chapter's earlier text for added, lost or altered facts, read against the other chapters, and compared with the earlier text by blind judges. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| INT-01 | left as it was | Optional. Verification: TCR-T is glossed in place and synovial sarcoma in Chapter 6; nothing left that clearly helps. |
| INT-02 | applied | Many roads at once: 'Since then' became 'Alongside checkpoint inhibitors and CAR-T cells', so the ADC sentence no longer implies post-2018. |
| INT-03 | applied | Pressing the accelerator, first sentence: 'Others tried' became 'Over the same decades, other researchers tried', marking a parallel strand (verification's remedy). |
| INT-04 | applied another way | Split the catalog paragraph after the two antibody sentences; kept 'cytotoxic drug, the payload' (STYLE terms); no sentence reordering. |
| INT-05 | left as it was | Callout already defines terms just before first use; no section in the guide opens with a callout; arc says stay. |
| INT-06 | applied another way | Line 59: 'Therapeutic cancer vaccines' glossed as aiming at an existing tumor (Ch 11 wording); 'alone' kept per coordinator's fact check. |
| INT-07 | applied another way | Only the LAK half: added 'looked promising in mice but in people' to the LAK sentence; 1974 experiment left (Chapter 7 covers it). |
| INT-08 | applied | Takeaway 4 now limits toxicity to bacterial toxins and high-dose cytokines and says early cancer vaccines shrank tumors in very few patients. |
| INT-09 | applied | Quiz Q2 feedback now cites the longer tremelimumab responses (main text) instead of the 2022 approval from the box. |
| INT-10 | applied another way | Portraits: kept 'costimulatory signaling domains', added '(receptor parts that deliver signal 2, Chapter 4)' as the verification suggested. |
| INT-11 | left as it was | Fix it? no. |
| INT-12 | left as it was | Optional; verification: both uses carry a working gloss and the eponym expansion explains nothing; glossary already gives it. |
| INT-13 | left as it was | Optional; misreading risk small; 'superficial' is the cited study's correct term and 'early' would be vaguer. |
| INT-14 | applied another way | Magic bullets: 're-engineering' now 're-engineering that replaced mouse parts with human ones' (Chapter 9 takeaway wording), setting up 'fully human'. |
| INT-15 | applied | Timeline caption: approvals now paired with drugs: 'BCG was approved in the US in 1990, and IL-2 in 1992 and 1998.' |
| INT-16 | left as it was | Rejected; 'It' refers to immunotherapy and the sentence is grammatical. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **A-06** (applied). Kept the ipilimumab trial numbers, the 2017 approval and the 57-in-100 / 20-in-100 estimate unchanged.
- **A-07** (applied). Left the 'Immune surveillance' section untouched as the short pointer to Chapter 7.
- **A-08** (applied). Left the closing paragraph on Coley untouched.
- **A-13** (applied). Kept 'neoadjuvant treatment, given before surgery' as is.
- **callout (INT-05)** (applied). The phase 3 / median survival callout stays where it is; moving it under the heading was not clearly better.
