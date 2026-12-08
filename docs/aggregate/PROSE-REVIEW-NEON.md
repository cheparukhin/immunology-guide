# Prose review by Gemini 4 Neon: language and legibility

An outside editorial pass on how the guide reads for its intended reader: a curious, intelligent, scientifically minded adult who is not a biologist. Thirteen reviewers each read one chapter on its own, and one more judged the narrative arc across chapters. All ran on Gemini 4 Neon (XHigh) through the Antigravity CLI. They judged language and legibility: clear wording with correct scientific terms, a register that is neither academic nor dumbed down, and a narrative in which every term and concept is introduced before it is used. Scientific accuracy was out of scope. Nothing in the guide has been changed.

The reviewers' own text, unedited, is in [docs/reviews/](../reviews/): one `NN-prose.md` per chapter (an assessment, then the findings), and [arc-prose.md](../reviews/arc-prose.md) for the guide as a whole. This page gives the totals, the patterns that recur, and what to keep in mind when applying the findings.

## Totals

The chapter reviews hold 210 findings: 32 high, 117 medium and 61 low. The arc review adds 20 that span chapters: 5 high, 13 medium and 2 low. Scores are the reviewers' own, out of 5.

| Chapter | Clarity | Register | Terms | Order and flow | Findings (high / medium / low) | Review |
|---|---|---|---|---|---|---|
| 1 · Cells, Proteins and Molecular Recognition | 4 | 5 | 3 | 3 | 13 (1 / 8 / 4) | [01-prose.md](../reviews/01-prose.md) |
| 2 · Innate Immunity | 4 | 4 | 3 | 4 | 16 (3 / 8 / 5) | [02-prose.md](../reviews/02-prose.md) |
| 3 · Adaptive Immunity | 4 | 4 | 3 | 3 | 18 (3 / 9 / 6) | [03-prose.md](../reviews/03-prose.md) |
| 4 · Antigen Presentation | 4 | 5 | 4 | 3 | 15 (3 / 6 / 6) | [04-prose.md](../reviews/04-prose.md) |
| 5 · T Cells: Selection, Killing and Regulation | 4 | 4 | 3 | 3 | 18 (2 / 8 / 8) | [05-prose.md](../reviews/05-prose.md) |
| 6 · Cancer Cells and Tumor Antigens | 4 | 4 | 3 | 4 | 17 (2 / 11 / 4) | [06-prose.md](../reviews/06-prose.md) |
| 7 · Immune Surveillance and Tumor Escape | 4 | 4 | 3 | 4 | 16 (2 / 10 / 4) | [07-prose.md](../reviews/07-prose.md) |
| Interlude · 130 Years of Immunotherapy | 4 | 4 | 4 | 3 | 16 (2 / 8 / 6) | [interlude-prose.md](../reviews/interlude-prose.md) |
| 8 · Checkpoint Inhibitors | 4 | 4 | 4 | 4 | 17 (1 / 12 / 4) | [08-prose.md](../reviews/08-prose.md) |
| 9 · Therapeutic Antibodies | 4 | 4 | 3 | 4 | 15 (4 / 8 / 3) | [09-prose.md](../reviews/09-prose.md) |
| 10 · Cell Therapies | 4 | 4 | 3 | 3 | 18 (3 / 10 / 5) | [10-prose.md](../reviews/10-prose.md) |
| 11 · Cancer Vaccines and Oncolytic Viruses | 4 | 4 | 3 | 4 | 16 (2 / 10 / 4) | [11-prose.md](../reviews/11-prose.md) |
| 12 · Resistance and New Directions | 4 | 5 | 3 | 3 | 15 (4 / 9 / 2) | [12-prose.md](../reviews/12-prose.md) |

By category, across the chapter reviews: term not introduced 53, sentence-level 35, narrative 29, consistency 29, order 25, density 21, academic register 12, metaphor 3, repetition 2, dumbed-down register 1.

## What the reviewers agree on

**The register is right.** Every chapter scores 4 or 5 for register and 4 for clarity. No reviewer found the guide dumbed down, hyped or academic as a whole; the register findings are local (clinical-trial shorthand, a few sentences in review-article style). The analogies in use ("shop window", "two-factor authentication", the brakes) are named as things to keep.

**The weak scores are for introducing terms and for order.** Ten of thirteen chapters score 3 for the introduction of terms, and seven score 3 for order and flow. The problems are of a few recurring kinds:

- **The main text depends on collapsed Go-deeper boxes.** This is the most common high-severity finding, and the arc review's first. A definition, a caveat or a step of an argument sits only in an optional box, and the main text, a quiz or a takeaway then relies on it (C02-01, C02-03, C04-01 to C04-03, C07-02, C09-03, C09-04, C11-01, C11-02, C12-01, C12-02, C12-04). The same happens across chapters: later chapters point back to earlier ones for things explained there only in a box (A-01, A-02, A-04), and three forward promises in Part I are paid off only inside boxes (A-03).
- **Terms used before they are introduced, and abbreviations never spelled out.** Cell names in Chapter 1 before the section that introduces them (C01-01); `MHC`, killer T cells, `PD-L1` and `cGAS–STING` in Chapter 2 (C02-02, C02-04 to C02-06); `PD-1` and `PD-L1` in Chapter 5 before the section on brakes (C05-01); checkpoint inhibitors in Chapter 7 (C07-01); heavy and light chains in Chapter 9 (C09-01). Across chapters, `leukemia`, `chemotherapy`, `TGF-β`, `myeloid` and `tumor microenvironment` are never defined where first needed (A-04, A-05).
- **Later chapters previewed too early.** Chapter 2 pulls forward concepts that belong to Chapters 4, 5 and 7, and Chapters 1 and 2 together carry more than a quarter of the guide's glossary terms (A-12). Chapter 7 previews Part III's therapies before explaining the escape routes they address.
- **Dense paragraphs.** A few passages introduce too much at once: the antibody classes in Chapter 3 (C03-01), the immune-cell census in Chapter 1 (C01-05), the antiviral alarm in Chapter 2 (C02-07), the engager trials in Chapter 9 (C09-02), "Many roads at once" in the interlude.

## The arc

The arc reviewer judges that the guide works as one narrative and that Chapter 12 closes what Chapter 1 opens. Its scores: order of chapters 4, build-up of concepts 3, pacing and load 3, transitions 4, consistency of voice and naming 4. Beyond the box dependencies above, its main points are:

- **The interlude is not stitched in.** It repeats Chapter 7's 1974 experiment just after Chapter 7, and Chapter 8's survival-curve definitions, ipilimumab numbers and response estimate just before Chapter 8; it retells the hybridoma story that Chapter 9 tells again; it ends without handing off to Chapter 8, which never refers to it (A-06 to A-08).
- **Clinical-trial vocabulary is scattered.** Trial phases, randomization, blinding and surrogate endpoints are defined piecemeal across the interlude and Chapters 8, 9 and 11, with the endpoint definitions inside Chapter 8's boxes. It recommends one short primer at the start of Part III (A-02, A-10).
- **Chapter 7's seven-step cycle is dropped until Chapter 12.** Chapters 8 to 11 never say where their treatment acts on it (A-09).
- **Naming drifts.** "Inflamed" means wound-healing inflammation in Chapters 2 to 7 and then T-cell-rich tumors (A-11); "adjuvant" has two senses that are told apart only in Chapter 11 (A-13); `HLA` returns without the reminder that it is human `MHC` (A-14).
- **Part III slips into dated news.** Unpublished company announcements and coming regulatory dates change the voice (A-15).

## Before applying

- **Quotes locate the passages.** Every quote in the chapter and arc findings (465 in all) was checked mechanically and is in the text verbatim. Line numbers that the reviewers mention refer to their reading copies, not to the drafts, so search by the quote.
- **Suggested wordings are indications.** About 130 findings carry one. They were not checked against [STYLE.md](../STYLE.md) or against the sources, and some add a mechanistic clause that would need a fact check (for example C01-08, C04-03).
- **Slips noted in passing.** Accuracy was out of scope, but the reviewers flagged a few places where the text seems to contradict itself or misstate a comparison: the natural-selection comparison in Chapter 3 (C03-02), the transplant-rejection arithmetic in Chapter 4, takeaways 4 and 6 in Chapter 6, and the closing response figure in Chapter 12, whose denominator differs from the opening's (C12-03, A-17). These have not been verified.
- **The reviewers did not see the figures.** They read captions and a description of each picture, so findings about figures concern the captions.
- **What the arc reviewer read.** The whole guide exceeds what Antigravity holds without compacting its context, so the arc reviewer worked from a verbatim outline of every chapter (opening, the first paragraph of each section, key ideas, last section, takeaways), the chapter reviewers' factual digests and assessments, a table of where each glossary term is used, and the passages it chose to open. Its quotes are verified; its claims that something is absent from a chapter are worth a search before acting.

## How it was run

- **Model.** Antigravity CLI (`agy` 1.5.26) with `--model gemini-4-neon-xhigh`, sandboxed, with file access only. No session's log shows its context being compacted.
- **Input.** Each chapter reviewer got a reader's copy of its chapter generated from `content/drafts/`: prose, headings, callouts, Go-deeper boxes (marked as collapsed and optional), figure captions with a description of each picture, quiz and takeaways, without reference markers, sources or figure build specs. It also got the list of glossary terms that first appear in its chapter and those met in earlier chapters, and the outline of the guide. Hover definitions were not to count as introductions.
- **Output.** At most twenty findings per chapter, each with a verbatim quote, a severity and a category, plus an assessment with scores.
- **Quota.** The run used the last fifth of the account's weekly Gemini limit, about 1.5% per chapter. The limit ran out during the arc pass: its assessment was written before the cut-off, and its other files in a resumed turn of the same conversation straight after.
- **Working files.** The briefs, reading copies, digests, logs and scripts are in `tools/out/prose-review/` (not tracked).
