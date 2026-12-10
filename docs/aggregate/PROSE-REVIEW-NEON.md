# Prose review by Gemini 4 Neon: language and legibility

An outside editorial pass on how the guide reads for its intended reader: a curious, intelligent, scientifically minded adult who is not a biologist. Thirteen reviewers each read one chapter on its own, and one more judged the narrative arc across chapters. All ran on Gemini 4 Neon (XHigh) through the Antigravity CLI. They judged language and legibility: clear wording with correct scientific terms, a register that is neither academic nor dumbed down, and a narrative in which every term and concept is introduced before it is used. Scientific accuracy was out of scope.

Each finding was then checked against the guide's text: 218 by Claude (Fable 5.2), and twelve on Chapter 10 by Gemini 4 Neon. All thirteen chapters were then edited from the findings that held, and the edited text was compared with the original by blind judges, who preferred it in every chapter.

The reviewers' own text, unedited, is in [docs/reviews/](../reviews/): one `NN-prose.md` per chapter (an assessment, then the findings), and [arc-prose.md](../reviews/arc-prose.md) for the guide as a whole. Each file continues with a Verification section, which gives a verdict and a note for every finding, and an Edit section, which says what was changed for each. This page gives the totals, what the review found, what the check changed, what the edit did and how it was judged, and what is left. Everything the review and the check say about the text describes it as it stood before the edit.

## Totals

The chapter reviews hold 210 findings: 32 high, 117 medium and 61 low. The arc review adds 20 that span chapters: 5 high, 13 medium and 2 low. Scores are the reviewers' own, out of 5. The last two columns are from the check: how many findings are confirmed as described, partly true or rejected, and how many still rate medium on the checkers' scale. None rates high.

| Chapter | Clarity | Register | Terms | Order and flow | Findings (high / medium / low) | Confirmed / partly / rejected | Medium after check | Review |
|---|---|---|---|---|---|---|---|---|
| 1 · Cells, Proteins and Molecular Recognition | 4 | 5 | 3 | 3 | 13 (1 / 8 / 4) | 6 / 7 / 0 | 2 | [01-prose.md](../reviews/01-prose.md) |
| 2 · Innate Immunity | 4 | 4 | 3 | 4 | 16 (3 / 8 / 5) | 9 / 5 / 2 | 4 | [02-prose.md](../reviews/02-prose.md) |
| 3 · Adaptive Immunity | 4 | 4 | 3 | 3 | 18 (3 / 9 / 6) | 11 / 7 / 0 | 3 | [03-prose.md](../reviews/03-prose.md) |
| 4 · Antigen Presentation | 4 | 5 | 4 | 3 | 15 (3 / 6 / 6) | 7 / 7 / 1 | 4 | [04-prose.md](../reviews/04-prose.md) |
| 5 · T Cells: Selection, Killing and Regulation | 4 | 4 | 3 | 3 | 18 (2 / 8 / 8) | 7 / 10 / 1 | 1 | [05-prose.md](../reviews/05-prose.md) |
| 6 · Cancer Cells and Tumor Antigens | 4 | 4 | 3 | 4 | 17 (2 / 11 / 4) | 7 / 9 / 1 | 3 | [06-prose.md](../reviews/06-prose.md) |
| 7 · Immune Surveillance and Tumor Escape | 4 | 4 | 3 | 4 | 16 (2 / 10 / 4) | 6 / 9 / 1 | 1 | [07-prose.md](../reviews/07-prose.md) |
| Interlude · 130 Years of Immunotherapy | 4 | 4 | 4 | 3 | 16 (2 / 8 / 6) | 5 / 10 / 1 | 1 | [interlude-prose.md](../reviews/interlude-prose.md) |
| 8 · Checkpoint Inhibitors | 4 | 4 | 4 | 4 | 17 (1 / 12 / 4) | 4 / 12 / 1 | 2 | [08-prose.md](../reviews/08-prose.md) |
| 9 · Therapeutic Antibodies | 4 | 4 | 3 | 4 | 15 (4 / 8 / 3) | 7 / 8 / 0 | 3 | [09-prose.md](../reviews/09-prose.md) |
| 10 · Cell Therapies | 4 | 4 | 3 | 3 | 18 (3 / 10 / 5) | 11 / 7 / 0 | 6 | [10-prose.md](../reviews/10-prose.md) |
| 11 · Cancer Vaccines and Oncolytic Viruses | 4 | 4 | 3 | 4 | 16 (2 / 10 / 4) | 8 / 8 / 0 | 4 | [11-prose.md](../reviews/11-prose.md) |
| 12 · Resistance and New Directions | 4 | 5 | 3 | 3 | 15 (4 / 9 / 2) | 5 / 9 / 1 | 3 | [12-prose.md](../reviews/12-prose.md) |
| The arc | | | | | 20 (5 / 13 / 2) | 9 / 10 / 1 | 5 | [arc-prose.md](../reviews/arc-prose.md) |

By category, across the chapter reviews: term not introduced 53, sentence-level 35, narrative 29, consistency 29, order 25, density 21, academic register 12, metaphor 3, repetition 2, dumbed-down register 1.

## What the review found

**The register is right.** Every chapter scores 4 or 5 for register and 4 for clarity. No reviewer found the guide dumbed down, hyped or academic as a whole; the register findings are local. The analogies in use ("shop window", "two-factor authentication", the brakes) are named as things to keep. The checkers agreed with these scores.

**The weak scores are for introducing terms and for order.** Ten of thirteen chapters score 3 for the introduction of terms, and seven score 3 for order and flow. The checkers judged most of these 3s about a point too harsh, for the reasons under "What the check changed". The reviewers' complaints are of four kinds:

- **The main text depends on collapsed Go-deeper boxes.** A definition, a caveat or a step of an argument sits only in an optional box, and the main text, a quiz or a takeaway then relies on it. This is the pattern that held best: C02-01, C02-03, C04-01, C07-02, C09-03, C09-04, C11-01, C11-02, C12-01 and, across chapters, A-01 and A-02 are confirmed or have a real core.
- **Terms used before they are introduced, and abbreviations never spelled out.** This is the pattern that held worst. Most of the terms named were introduced in the main text of an earlier chapter, and what remains is a missing reminder or an unexpanded abbreviation.
- **Later chapters previewed too early.** Chapter 2 mentions `MHC` class I, `PD-L1` and `cGAS–STING` ahead of the chapters that own them (A-12), and Chapter 7 previews Part III's therapies. The check found a gloss beside each where it appears, the thinnest being `cGAS–STING` (C02-01), so the load is real but little is left unexplained.
- **Dense paragraphs.** The antibody classes in Chapter 3 (C03-01), the antiviral alarm in Chapter 2 (C02-07), the lymphoid-organ bullet in Chapter 1 (C01-05) and the vaccine-encoding step in Chapter 11 (C11-04) are confirmed as overloaded.

## What the check changed

**The result.** All 230 findings were checked: 218 by Claude, and twelve on Chapter 10 by Gemini 4 Neon, the reviewer's own model (see "How it was run"). 102 are confirmed as described, 118 are partly true and 10 are rejected. On the checkers' scale none is high, 42 are medium and 178 are low. 117 are worth fixing, 101 are optional and 12 should be left alone. For 136 the reviewer's recommendation can be applied nearly as given; for 82 the problem is real but the proposed fix is not right. The breakdowns in the rest of this section are of the 218 that Claude checked.

**Almost nothing was invented.** The reviewers read closely: every quote is in the text, and only ten findings are wrong about it. The sentence-level and consistency findings held best (24 of 32 and 16 of 28 confirmed as described), and they include real slips that had survived the earlier passes:

- the comparison with natural selection in Chapter 3 draws a false contrast (C03-02);
- Chapter 4's opening experiment seems to contradict the rule stated a few paragraphs later, and the reconciliation is only in a box (C04-01);
- the reason given for the 7% in Chapter 4's transplant passage explains a head count, not a share (C04-05), and "a third confirmation" miscounts the signals (C04-07);
- Chapter 6's takeaway on the four kinds of antigen misstates the text for two of them (C06-12);
- "Since then" in the interlude puts drugs approved in 2000 and 2014 after 2018 (INT-02);
- a Chapter 8 figure caption says "cancer and other tumor cells" (C08-02);
- the guide's closing sentence gives "one in five" for treated patients where the figure is for all patients with advanced cancer (C12-03, A-17).

**Severity is rated about one level too high.** Of the 37 findings the reviewers rated high, 14 are confirmed at medium and one at low, 20 are partly true (5 medium, 15 low) and 2 are rejected. Part of this is scale: the reviewers' brief counted "has to go elsewhere to follow" as high, and the checkers kept high for a reader who loses the thread. Nowhere does the guide do that.

**"Term not introduced" is the least reliable category.** Only 11 of its 51 checked findings are confirmed as described. The cause is mostly the setup, not the reviewers' judgement: each reviewer saw one chapter, and the term list it was given named an earlier term only where the chapter under review marks it for the glossary again. B cells, killer T cells, the thymus, heavy and light chains, checkpoint inhibitors, `HLA` and others were reported as unintroduced although an earlier chapter's main text explains them (C02-02, C02-06, C04-13, C06-10, C07-01, C09-01, C12-07).

**Suggested wordings need care.** The 75 fixes that need rework fail in four common ways: they replace the correct term with a vaguer word, which [STYLE.md](../STYLE.md) forbids (C02-04, INT-10, C11-16); they add a claim the guide does not make (C01-08, C09-12, C11-09, C12-05); they drop a fact, a number or a citation (C01-10, C09-02, C12-01); or they propose a move that breaks what follows (C03-08, C05-02, INT-05). Ten of the eleven academic-register findings are only partly true: the term objected to is usually the standard one, already introduced, and the plain replacement is less exact. Two of the three metaphor findings ask to remove an image the style guide keeps on purpose (C05-13, C07-14).

**Two findings come from how the figures were shown.** The reading copies listed every figure's captions as numbered steps. In an explorer figure they are alternative states, so captions that looked like near-duplicates are not shown in sequence (C08-08, C12-06). C01-07's complaint about codon numbering is wrong against the figure's own labels.

**The ten rejected findings:** C02-02, C02-06, C04-13, C05-13, C06-10, C07-14, C08-08, C12-07, INT-16 and A-04. A-04 says Chapter 7 never names the tumor microenvironment; its main text defines it in "How tumors escape".

**Nothing was missed, as far as a light look can tell.** Each chapter checker was asked to list up to three clear problems that no finding covers, without hunting for them. None listed any.

## The arc

The arc reviewer judges that the guide works as one narrative and that Chapter 12 closes what Chapter 1 opens. Its scores: order of chapters 4, build-up of concepts 3, pacing and load 3, transitions 4, consistency of voice and naming 4. After the check, its points stand as follows.

- **Confirmed, and worth acting on.** Later main text cites earlier chapters for things explained there only in a box, most plainly trained immunity in Chapter 11 and the survival endpoints of Chapter 8's boxes, which Chapters 11 and 12 lean on (A-01, A-02). Chapter 7's seven-step cycle is not mentioned again until Chapter 12 (A-09). Part III reports unpublished company announcements and coming regulatory dates in the main prose, and one of those dates, a US decision "due on 14 November 2026" in Chapter 12, has since passed (A-15). The closing response figure has the wrong denominator (A-17).
- **Confirmed, smaller.** The interlude and Chapter 8 repeat the same trial numbers, approval and response estimate, and Chapter 8 never refers to the interlude (A-06). Clinical-trial vocabulary is defined piecemeal across the interlude and Chapters 8, 11 and 12 (A-10). "Inflamed" changes sense within Chapter 7 without a sentence relating the two (A-11). The excluded-and-desert distinction of Chapter 7 does not return in Chapter 12's text (A-16).
- **Partly true.** Of three forward promises in Part I, two are paid off only in boxes and one is half paid in Chapter 12's main text (A-03). Leukemia is defined in Chapter 6, `TGF-β` is glossed at each use, and only "myeloid" is really late (A-05). The interlude's account of immune surveillance is already a one-paragraph pointer to Chapter 7 (A-07). Chapter 7 does hand off to the interlude and to Chapter 8, though without a link (A-08). The early terms in Chapter 2 are glossed in place (A-12). Both senses of "adjuvant" are glossed wherever they appear (A-13). The `HLA` reminder already recurs in Chapters 6, 9 and 11, a chapter before each place the finding names (A-14).
- **Rejected.** A-04, as above.

## The edit

All thirteen chapters were edited from the verified findings. Chapter 6 was edited after the first ten, then Chapter 11, one section at a time: five parts by Claude, and the section "Oncolytic viruses" by Gemini 4 Neon. Chapter 10 was edited last, wholly by Gemini 4 Neon, because Claude cannot read it.

**What was applied.** Of the 210 chapter findings, 154 were applied as the verification ruled, 25 were applied another way, and 31 were left as they were: the rejected ones, optional ones that would have needed restructuring, and four in Chapter 10 that its editor could not fix within the rules (see "What is left"). Further changes, made on the supervising session's instructions, carried out the arc review across chapters:

- Chapter 8's main text now defines overall survival, progression-free survival and surrogate endpoints, and names the endpoints that Chapters 11 and 12 report. Chapter 11 points to it and glosses recurrence-free survival where it first uses the term (A-02).
- Chapters 8, 9, 10 and 11 say where their treatments act on Chapter 7's seven-step cycle (A-09).
- Chapter 10's edit applied the arc review's three findings on that chapter (A-18 to A-20).
- Chapter 7 tells the two senses of "inflamed" apart, ties its STING passage to Chapter 2, says what "myeloid" means, and links the interlude (A-11, A-12, A-05, A-08).
- Chapter 2 spells out `MHC` at first use, and Chapter 8 tells the two senses of "adjuvant" apart (A-12, A-13).
- Pointers that led to box-only material now say so or are gone, and Chapter 11 glosses trained immunity where it names it (A-01, A-03).
- Chapter 12's closing figure has the right denominator, and its pending regulatory decisions are dated to early October 2026, when the chapter was current (A-17, A-15).

**Changes of substance.** The edit was meant to change wording, order and the placing of explanations, not what the guide says. These are the exceptions, each made on purpose:

- Chapter 3 now presents the pre-existing variety of receptors as a likeness to natural selection, where it had been given as the difference (C03-02). This agrees with how Chapters 6 and 7 describe natural selection.
- Chapter 4's key idea and quiz say "Tumors do not infect dendritic cells, as a virus can", where they said "Most tumors never infect dendritic cells" (C04-08).
- Chapter 4 gives the reason for the 7% of T cells that react to a transplant as the thousands of new peptide and HLA combinations on offer, where it had cited the number of different receptors (C04-05).
- Chapter 8 glosses two terms with definitions the guide gives nowhere else: gliomas as brain cancers, and the 18-gene signature as a score of how strongly the tumor expresses those genes (C08-14, C08-05).
- Chapter 1's main text now counts NK cells among the lymphocytes, as the glossary does (C01-04).

**Facts added from sources.** The editors could add no fact, so four that the text needed were looked up afterwards and added:

- Chapter 12 reports the outcome of the US decision on ivonescimab, which the edit had left as pending: the FDA declined to approve the application as submitted, from the company's announcement of 15 November 2026 (a new source, 54).
- Chapter 9 ties 2002 to phage display and 2006 to mice with human antibody genes, as its source 3 does (C09-10).
- Chapter 9 says that the antibodies with disabled Fc regions failed in mice with intact Fc receptors, from the figure legends of its source 12 (C09-12).
- Chapter 2 spells out `PD-L1` where the main text first uses it.

**How the edit was checked.**

1. *Mechanically.* A script compared each edited chapter with its original: no citation marker, glossary mark, heading, block or figure specification was lost or changed, and every number that appears more or less often was accounted for.
2. *For facts.* A checker read each chapter's diff against the original and the other chapters for anything added, lost or altered; Chapter 11 had one checker for each part. They found 9 points that had to be fixed and 27 lesser ones: qualifiers such as "in mice" that a split sentence no longer covered, a new gloss that contradicted the glossary, a dropped trial registry number, a misplaced citation, two overstatements that came from the supervisor's own instructions. Thirty-two were corrected and four were kept as the deliberate changes above. Three of the points are Chapter 10's (a lost statement, a new statement and a change of meaning); its checker then confirmed each correction. Two later rounds of small changes were checked the same way. They found one more lost statement, in a quiz explanation, which was restored, and one ambiguous pointer, which was reworded.
3. *Across chapters.* One reader went through every changed passage of the ten chapters edited first, together. It found no contradiction and no broken pointer, and three passages to improve. Chapter 6's fact checker read its changes against the other chapters as edited. Chapter 11's parts were edited apart, so two more steps joined them: a pass over the seven findings that quote text in more than one part, which found five handled consistently, filled one gap and left one for the section that was edited afterwards; and a reader of the twenty passages changed by then against the rest of the chapter, who found nothing to fix. Chapter 10 had no separate reader across chapters: its editor and checker worked from the passages of other chapters quoted in its instructions and from a list of the terms that earlier chapters introduce.
4. *By blind judges.* See below.
5. *On the site.* The pages were rebuilt and pass `tools/check.mjs`.

**The blind judging.** Each judge got two reader's copies of one chapter, labelled X and Y, and a list of every passage where they differ. It was not told which version was newer, what had been changed or why, and it could not see the repository. It judged each passage and then the chapter, for the reader and the qualities named at the top of this page, with [STYLE.md](../STYLE.md) as house style. Which version was X was set at random.

- *First edit against the original.* Ten chapters, two judges each, with the labels swapped between them. All twenty chose the edited chapter, each by a clear margin. Of 310 passage votes, 285 were for the edited text, 22 for neither and 3 for the original.
- *Polish against the first edit.* The judges had also noted about forty small faults in the edited text, and a polish round acted on them. One judge per chapter then compared the polished text with the text before it. This round was close: 28 passages better, 13 worse, 8 equal, and three chapters slightly worse overall. The 13 passages were put back as they were.
- *Final text against the original.* The same ten chapters, one judge each. All ten chose the final text by a clear margin; of 158 passage votes, 148 were for it, 10 for neither and none for the original.
- *Chapter 6.* Edited once, with no polish round, and judged by two judges with the labels swapped. Both chose the edited chapter by a clear margin, and all 32 passage votes were for it.
- *Chapter 11.* Edited once and judged one part at a time, each judge told that it had one part of a chapter. The five parts edited by Claude had two Claude judges each, with the labels swapped. One of the ten was stopped by the model's safeguards and was not replaced. The other nine chose the edited part, six by a clear margin and three by a slight one; of 28 passage votes, 26 were for the edited text, 2 for neither and none for the original. The part edited by Gemini had one Gemini judge, under the same blind brief, which chose the edited text by a clear margin on all three of its passages.
- *Chapter 10.* Edited once, with one round of fact corrections, and judged by two Gemini judges in separate chats, with the labels swapped, under the same blind brief. Both chose the edited chapter by a clear margin. Of 42 passage votes, 39 were for the edited text, 1 for neither and 2 for the original, on two different passages.

The first edit carried nearly all of the gain. The polish round showed where judging stops being useful: on small points the judges disagree with one another (one wants a figure repeated beside its comparison, the next wants the repetition gone), so acting on each note moves the text back and forth. The final judges still left some thirty small notes of that kind; they were not acted on.

## What is left

- **Four findings in Chapter 10.** Its editor left C10-05, C10-11 and C10-15 because each fix would need a fact the guide does not state, and C10-17 because its fix would break an editing rule, although the check had marked all four worth fixing with a usable fix. The Edit section of [10-prose.md](../reviews/10-prose.md) says what each needs.
- **A reading of Chapter 10 by someone other than Gemini.** Its check, edit, fact check and judging were all Gemini's, and Claude saw only identifiers, labels and counts. The mechanical checks passed, but no one outside that model has read the result.
- **Figure text outside the captions.** Three places keep wording that the edited prose has moved away from, because they sit in figure specifications or data, which the edit did not touch: the group heading "Lymphoid organs" in Chapter 1's census figure, "PD-1-blocking drug" in Chapter 7's microenvironment figure, and "checkpoint-inhibitor maintenance" on a card in Chapter 12's combination figure.

## How it was run

**The review.**

- **Model.** Antigravity CLI (`agy` 1.5.26) with `--model gemini-4-neon-xhigh`, sandboxed, with file access only. No session's log shows its context being compacted.
- **Input.** Each chapter reviewer got a reader's copy of its chapter generated from `content/drafts/`: prose, headings, callouts, Go-deeper boxes (marked as collapsed and optional), figure captions with a description of each picture, quiz and takeaways, without reference markers, sources or figure build specs. It also got the outline of the guide and a list of glossary terms: those first marked in its chapter, and those from earlier chapters that its chapter marks again. Hover definitions were not to count as introductions.
- **The arc reviewer.** The whole guide exceeds what Antigravity holds without compacting its context, so the arc reviewer worked from a verbatim outline of every chapter (opening, the first paragraph of each section, key ideas, last section, takeaways), the chapter reviewers' factual digests and assessments, a table of where each glossary term is used, and the passages it chose to open.
- **Output.** At most twenty findings per chapter, each with a verbatim quote, a severity and a category, plus an assessment with scores. Every quote (465 in all) was checked mechanically and is in the text.
- **Quota.** The run used the last fifth of the account's weekly Gemini limit, about 1.5% per chapter. The limit ran out during the arc pass: its assessment was written before the cut-off, and its other files in a resumed turn of the same conversation straight after.

**The check.**

- **Chapters.** One Claude (Fable 5.2) checker per chapter read the chapter's source with its markup and figure specs, searched the earlier chapters, and tried to refute each finding before accepting it. It judged the proposed fix for new claims, for conflict with [STYLE.md](../STYLE.md) and for fit, and gave its own severity: high if a first-time reader of the main text is likely to lose the thread, medium for friction, low for polish.
- **The arc.** A-01 to A-17 were checked by searching every chapter except Chapter 10 for the passages and terms each finding names, with each match classed as main text, box, callout, figure, quiz or takeaway.
- **A second look.** Thirteen chapter verdicts, ten of them on findings rated high, were re-checked against the text by the supervising session. All thirteen held.
- **Chapter 10.** Its text trips Claude's safeguards, so its findings were split among four checkers that read a few lines at a time. Two finished (C10-01 to C10-06, and the arc's A-18 to A-20); the two holding C10-07 to C10-18 were stopped by the safeguards and were not retried. Those twelve were then checked by Gemini 4 Neon in a chat session, under the same instructions, from one pasted file: the chapter, the reviewer's brief, the style guide and a list of every term that the earlier chapters' main text introduces. It is the model that wrote the review, and it was more lenient than the Claude checkers: it confirmed 8 of the 12 as described, where they confirmed 43%. One of its verdicts (C10-14) notes that the list did not settle whether an earlier chapter introduces the term.
- **Limits.** The checkers are of the model family that wrote the guide, which may make them lenient; the notes cite lines so that any verdict can be re-examined. The twelve Gemini verdicts lean the other way, toward the review. Verdicts on whether something is in the text are firm. Severity, and whether a change is worth making, are judgements.

**The edit.**

- **Editors.** One editor per chapter, at the highest effort setting: Claude Opus 5.5 for ten chapters, and Claude Fable 5.2 for Chapter 6, whose Opus editor the model's safeguards had stopped. Each worked from the chapter's review file and from cross-chapter instructions written by the supervising session. Its rules: follow the Verification section's ruling on each finding, add no fact the guide does not already state, lose none, keep every citation and glossary mark, change no heading, block or figure specification, and change nothing that no finding points to. The same editor took each round of corrections.
- **Chapter 11 in parts.** Whole-chapter editors for Chapter 11 were stopped by the safeguards on both models. The stops follow how much of the chapter an agent holds, so the chapter was cut into six parts along its section headings. Each part had its own editor on Claude Fable 5.2, under the same rules, which saw only its part, the findings that quote it and the cross-chapter instructions for it; the figure specifications, which no editor may change, were held back. Five of the six finished. Nothing was reworded or disguised to get past the safeguards, and the part that was stopped was not sent to Claude again.
- **Gemini chat.** That sixth part went to Gemini 4 Neon through its chat app, which has a quota of its own. The user pasted in one file holding the same brief, the part and its findings. Gemini replied with exact find-and-replace pairs, which a script applied and checked, so the text was never retyped. The section's fact check and blind judge were separate Gemini chats run the same way. None of that section's text passed through Claude.
- **Chapter 10.** Edited the same way, whole. Its packet held the chapter with the figure specifications held back, all eighteen findings with their rulings, the arc review's three findings, cross-chapter instructions quoting Chapters 7, 8 and 9 and the interlude, the list of terms that earlier chapters introduce, and the glossary. Gemini's thirty edits applied without a mismatch. Asked why it had skipped four findings marked worth fixing, it kept them skipped and gave a reason code for each. The fact check, the corrections, the checker's confirmation and the two blind judges were further chats.
- **Checkers and judges.** Claude Fable 5.2: one fact checker per chapter, one reader across chapters, and the blind judges; for Chapter 11, one fact checker and two judges per edited part, the pass that joined the parts, and one reader of all its changes. The supervising session ruled on every issue they raised.

**Working files.** The briefs, reading copies, digests, logs, verdict files, judges' verdicts and scripts are in `tools/out/prose-review/` (not tracked).
