# Chapter 11: Cancer Vaccines and Oncolytic Viruses — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The text below is the reviewer's, unedited. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

### Verdict

Chapter 11 is crisp, concrete, and refreshingly unhyped science writing. Its flaws are mostly structural rather than stylistic: visible text relies in three places on definitions or facts tucked inside collapsed `GO DEEPER` boxes, and the personalized-vaccine section cites two clinical studies well before introducing them.

### Scores

- **Clarity of language: 4/5** — Direct and economical overall, marred by a few overloaded sentences, ambiguous references, and stiff trial phrasing.
- **Register: 4/5** — Sober and well matched to a scientifically minded adult, slipping only occasionally into specialist shorthand or press-release jargon.
- **Introduction of terms: 3/5** — Most concepts are cleanly glossed inline, but `sequencing` goes unexplained, `open-label` and `recurrence-free survival` leak from optional boxes, and several oncology codes go unglossed.
- **Order and narrative flow: 4/5** — The chapter's arc is compelling and well motivated, weakened mainly by premature study citations and two off-topic box digressions.

### Narrative

The chapter opens by contrasting Scotland's zero-case HPV result with Moderna and Merck's 2026 melanoma announcement and oncolytic viruses, then anchors everything in preventive versus therapeutic vaccines and the antibody/MHC II versus killer-T-cell/MHC I divide. It moves logically through HPV and hepatitis B prevention, four weak links explaining historical therapeutic failures (tested immediately against MAGRIT, sipuleucel-T, and BCG), the five-step personalized mRNA pipeline, clinical trial evidence through October 2026, and oncolytic viruses as in situ vaccination. The thread snags where `A vaccine written from one tumor` pulls data from the pancreatic-cancer study and the 2017 Boston melanoma study before introducing either; where the HPV callout, melanoma text, and Takeaways depend on collapsed boxes; and where `Oncolytic viruses` opens by contradicting BCG.

### Most important to fix

1. **Remove box dependencies and missing glosses.** Define `open-label` and `recurrence-free survival` in the main melanoma text, note multi-dose HPV schedules inside the `IN THE CLINIC` callout, and gloss `sequencing`, `phase 2b`, and the melanoma stage codes on first use.
2. **Fix study order in `A vaccine written from one tumor`.** Introduce the 2017 Boston and Mainz papers before citing Boston's T-cell numbers, and stop leaning on the pancreatic-cancer trial fifty lines before explaining it.
3. **Repair localized prose snags.** Split the 65-word `Encode` sentence, fix the BCG contradiction opening `Oncolytic viruses`, tighten the RP1/IGNYTE paragraph, and clarify `"the relapsed melanoma"`.

### Keep

Keep the MHC II/antibody versus MHC I/killer-T-cell framework in `Two very different promises`, which underpins the whole chapter. Keep the disciplined, unhyped treatment of clinical evidence—the warning separating `adjuvant therapy` from a vaccine adjuvant, the scrutiny of responder comparisons and post-hoc subgroups, and the honest testing of the four-link model against MAGRIT, sipuleucel-T, and BCG. Keep the brief inline reminders of earlier concepts (`cross-presentation`, `B2M`, `TAP`, `trained immunity`) and the `Where things stand` table.

## Findings

### C11-01 · high · term-not-introduced
**Where:** BEFORE YOU GO: CHAPTER TAKEAWAYS (and The evidence so far → Melanoma: a vaccine plus a checkpoint inhibitor, GO DEEPER box "Reading the melanoma results")
**Quote:** "In a small, open-label trial in high-risk melanoma, 22% of patients given a personalized mRNA vaccine plus pembrolizumab relapsed or died within about two years, versus 40% with pembrolizumab alone"
**Quote:** "Design matters too: KEYNOTE-942 was open-label (everyone knew who got the vaccine), and its comparison group had only 50 patients, so both chance and bias could have shaped the result."
**Problem:** A reader who leaves the optional `GO DEEPER` box collapsed never sees either the term `open-label` or the fact that KEYNOTE-942 was unblinded, then encounters `"open-label"` unexplained in the visible Chapter Takeaways. That breaks the rule that visible text must not depend on collapsed boxes, and withholds a key caveat about KEYNOTE-942 from the main text.
**Recommendation:** State in the main KEYNOTE-942 paragraph (right after the section defines `blinded` trials) that KEYNOTE-942 was open-label—meaning both patients and doctors knew who received the vaccine—so the main text is complete and the takeaway refers back to a known term.
**Suggested wording:** "The open-label phase 2 trial KEYNOTE-942—in which everyone knew who got the vaccine—randomly assigned 157 people with completely removed high-risk melanoma, two to one, to Moderna and Merck's vaccine plus pembrolizumab or to pembrolizumab alone."

### C11-02 · high · term-not-introduced
**Where:** The evidence so far → Melanoma: a vaccine plus a checkpoint inhibitor (and GO DEEPER box "Reading the melanoma results")
**Quote:** "In August 2026, the companies announced that at a pre-planned interim analysis it had met its main goal, longer recurrence-free survival, and a key secondary one, longer survival free of distant metastases."
**Quote:** "KEYNOTE-942's main measure was recurrence-free survival, the time until the cancer returns or the patient dies, compared between groups as a hazard ratio (both explained in [Chapter 8](08-checkpoints.html), along with why such surrogates can mislead)."
**Problem:** `Recurrence-free survival` is first used in Chapter 11, yet the main text introduces it as INTerpath-001's main goal without defining it, and two sentences later paraphrases it only as `"a longer time to relapse"`, omitting death from any cause. Its actual definition sits inside the collapsed `GO DEEPER` box afterward, which also tells readers it was already explained in Chapter 8; meanwhile, `disease-free survival` and `progression-free survival` appear elsewhere in the chapter without explaining how these endpoints relate.
**Recommendation:** Define `recurrence-free survival` inline in the main text where KEYNOTE-942's `"relapsed or died"` outcome is reported (or at its first mention in the INTerpath-001 paragraph), and adjust the box's parenthetical so it credits Chapter 8 only for what Chapter 8 actually explained.
**Suggested wording:** "In August 2026, the companies announced that at a pre-planned interim analysis it had met its main goal, longer recurrence-free survival (the time until the cancer returns or the patient dies), and a key secondary one, longer survival free of distant metastases."

### C11-03 · medium · order
**Where:** A vaccine written from one tumor (also Figure "Design a personal vaccine" and GO DEEPER boxes "Lessons from the early trials" and "How the targets are chosen")
**Quote:** "In the pancreatic-cancer study described below, only 25 of the 230 neoantigens put into vaccines (11%) drew a T-cell response strong enough to detect directly in blood."
**Quote:** "In an earlier melanoma study, which injected long synthetic peptides chosen for predicted binding to class I, 60% of the fragments drew a helper-T-cell response but only 16% a killer-T-cell response"
**Quote:** "Proof of concept came in 2017, in two papers published side by side: a Boston team vaccinated six melanoma patients with up to 20 neoantigens as synthetic peptides"
**Problem:** Readers are handed results from two studies they have not met yet: the pancreatic-cancer study is cited here, again in the figure caption, and twice in the "How the targets are chosen" box (mentioning 19 patients before the main text introduces 16)—all fifty-plus lines before the study is described in `The evidence so far`. Likewise, the 2017 Boston melanoma study is cited anonymously as `"an earlier melanoma study"` (and prematurely in "Lessons from the early trials") before being introduced as if for the first time at the end of the section, with nothing linking the two mentions.
**Recommendation:** Introduce the 2017 Boston and Mainz proof-of-concept studies before citing Boston's helper-versus-killer numbers (or clearly identify the 2017 Boston study on first mention and refer back to it rather than reintroducing it). For the pancreatic-cancer data, either give a self-contained one-clause cue (`"In a small pancreatic-cancer mRNA vaccine study, detailed in the next section..."`) or move the study-specific figures into `The evidence so far`.

### C11-04 · medium · density
**Where:** A vaccine written from one tumor
**Quote:** "The chosen stretches, each a short run of protein around one mutation, are encoded one after another in mRNA and packaged in lipids (fat-like molecules): lipid nanoparticles injected into a muscle for Moderna and Merck's vaccine"
**Quote:** "an RNA–lipid complex (lipoplex) infused into a vein for BioNTech and Genentech's, a route designed to reach dendritic cells in the spleen and other lymphoid organs."
**Problem:** This single 65-word sentence packs five distinct ideas—stitching mutations onto one mRNA, lipid packaging, two delivery formats, two injection routes, and the lymphoid-organ target—with three comma-separated clauses after a colon that force a second reading to see what `"a route"` modifies. Setting `"an RNA–lipid complex (lipoplex)"` next to `"lipid nanoparticles"` without explaining how they differ also makes them read like two names for the same thing, and `lipoplex` never recurs in the main text.
**Recommendation:** Split the step into two or three short sentences—general encoding and lipid packaging first, then the two delivery routes—and drop the one-off term `lipoplex` from the main text (or briefly state how it differs from a lipid nanoparticle).
**Suggested wording:** "The chosen stretches, each a short run of protein around one mutation, are encoded one after another in mRNA and packaged in lipids (fat-like molecules). Moderna and Merck's vaccine uses lipid nanoparticles injected into a muscle. BioNTech and Genentech's uses a different RNA–lipid package infused into a vein, a route designed to reach dendritic cells in the spleen and other lymphoid organs."

### C11-05 · medium · term-not-introduced
**Where:** Opening (and A vaccine written from one tumor)
**Quote:** "A very different cancer vaccine is made one patient at a time, by sequencing a removed tumor's DNA and encoding dozens of its mutations in a strand of messenger RNA (mRNA)."
**Quote:** "Tumor tissue, usually from surgery, and blood, a source of the patient's normal, inherited (germline) DNA, are sequenced and compared to find the mutations present only in the tumor."
**Problem:** `Sequencing` appears for the first time in the guide in Chapter 11, yet neither the opening nor Step 1 (`**Read.**`) explains what DNA sequencing does; even the `GO DEEPER` box takes the concept for granted while glossing `"short reads"`. Most scientifically minded readers know the word loosely, but leaving a first-use technical term unglossed breaks the chapter's otherwise steady habit of giving a plain phrase on first appearance.
**Recommendation:** Add a brief plain-language gloss at first use in the opening (or directly inside Step 1, where the label `**Read.**` already suggests it).
**Suggested wording:** "A very different cancer vaccine is made one patient at a time, by sequencing (reading out the letters of) a removed tumor's DNA and encoding dozens of its mutations in a strand of messenger RNA (mRNA)."

### C11-06 · medium · consistency
**Where:** Oncolytic viruses (contrasting with Why vaccinating against a tumor is so much harder → Two early wins)
**Quote:** "Every approach so far requires knowing the target in advance. An oncolytic virus, literally a cancer-dissolving virus, avoids that requirement by turning the tumor into its own vaccine."
**Quote:** "BCG has no tumor-specific target; it acts as a nonspecific immune stimulant, and the inflammation it causes recruits immune cells that attack the tumor by mechanisms not yet fully understood."
**Problem:** Earlier in the chapter, the reader is told twice that BCG has no tumor target at all. Opening `Oncolytic viruses` with `"Every approach so far requires knowing the target in advance"` directly contradicts that claim and jars an attentive reader.
**Recommendation:** Narrow the opening sentence to targeted vaccines (or explicitly set BCG aside) so the transition does not contradict the earlier section.
**Suggested wording:** "Every targeted vaccine so far requires knowing the target in advance. An oncolytic virus, literally a cancer-dissolving virus, avoids that requirement by turning the tumor into its own vaccine."

### C11-07 · medium · term-not-introduced
**Where:** The evidence so far → Melanoma: a vaccine plus a checkpoint inhibitor
**Quote:** "The phase 2b trial KEYNOTE-942 randomly assigned 157 people with completely removed stage IIIB–IV melanoma, two to one, to Moderna and Merck's vaccine plus pembrolizumab or to pembrolizumab alone."
**Quote:** "The confirmatory phase 3 trial, INTerpath-001, enrolled a broader group: 1,137 people with completely removed stage IIB–IV melanoma, randomly assigned two to one to the vaccine or a placebo, both alongside pembrolizumab."
**Problem:** Six lines after defining `phase 2` and `phase 3` trials, the text uses `phase 2b` without explaining the `b` (then calls the same trial `phase 2` in the summary table and quiz). Likewise, `stage IIIB–IV` and `stage IIB–IV` are clinical staging codes whose lettered substages mean nothing to a non-biologist, and readers who associate stage IV with widespread inoperable cancer may pause over `"completely removed stage IIIB–IV melanoma"`.
**Recommendation:** Call KEYNOTE-942 a phase 2 trial (or briefly gloss `2b` as a later, larger phase 2 study) and translate the stage codes into plain terms—high-risk melanoma that had spread to lymph nodes or distant sites yet could still be surgically removed, broadened in phase 3 to include earlier deep primary tumors.

### C11-08 · medium · sentence
**Where:** Oncolytic viruses
**Quote:** "The FDA's analysis of its single-arm trial, IGNYTE, counted only the 91 patients with at least one uninjected lesion, in whom an effect beyond the injected tumors could show; their overall response rate was 24%."
**Quote:** "The investigators' published report, covering all 140 patients enrolled, gives 33%."
**Problem:** `"The FDA's analysis of its single-arm trial"` makes `"its"` point grammatically to the FDA rather than to RP1, and `"could show"` reads awkwardly. In addition, `"overall response rate"` appears right after `"durable response"` with no reminder of what counts as a response (last met in the Interlude), the paragraph stops abruptly on `"gives 33%."` without explaining why the narrower subset yields a lower figure, and pairing RP1 with nivolumab after anti-PD-1 failure never reminds the reader that nivolumab is itself an anti-PD-1 drug.
**Recommendation:** Replace `"its"` with `"RP1's"`, change `"could show"` to `"could be seen"`, briefly gloss `"overall response rate"`, and join the final sentence so the reader sees why the FDA's stricter subset reports a lower rate.
**Suggested wording:** "The FDA's analysis of RP1's single-arm trial, IGNYTE, counted only the 91 patients with at least one uninjected lesion, in whom an effect beyond the injected tumors could be seen; their overall response rate (the share whose tumors shrank substantially) was 24%, compared with 33% in the investigators' published report covering all 140 patients."

### C11-09 · medium · order
**Where:** The cancer vaccines that already work → HPV: a virus that disarms the cell's safeguards, IN THE CLINIC callout
**Quote:** "The burden of HPV-related cancer is heaviest in low-income countries, one reason WHO endorsed a cheaper single-dose schedule in 2022."
**Problem:** Nothing in the preceding main text mentions that HPV vaccination traditionally required two or three doses, or that a single dose provides durable protection. That context appears only inside the collapsed `GO DEEPER` box that follows, leaving a reader who skips the box wondering `"cheaper than what?"` and whether one dose actually works.
**Recommendation:** Add a short clause in the callout noting that the standard schedule was two or three doses and that follow-up studies showed lasting protection from one dose.
**Suggested wording:** "The burden of HPV-related cancer is heaviest in low-income countries, one reason WHO endorsed a cheaper single-dose schedule (instead of two or three doses) in 2022 after studies showed lasting protection."

### C11-10 · medium · narrative
**Where:** The cancer vaccines that already work → HPV: a virus that disarms the cell's safeguards, GO DEEPER box "How a virus causes cancer, and how a virus-like particle prevents it"
**Quote:** "A phase 3 trial of one in HPV16-positive head and neck cancer was stopped in 2026 after enrolling a dozen patients"
**Quote:** "In August 2025 the FDA approved zopapogene imadenovec (Papzimeos), a replication-deficient adenovirus (one that cannot copy itself) that expresses fragments of HPV6 and HPV11 proteins, for adults with recurrent respiratory papillomatosis."
**Problem:** The final two paragraphs drift away from the box's stated subject (how HPV causes cancer and how virus-like particles prevent it) into therapeutic HPV trials and an approved treatment for benign airway warts, introducing a heavy drug name and unglossed `adenovirus`. Placing this here discusses therapeutic-vaccine trials before the chapter explains why therapeutic vaccines are hard, uses `phase 3 trial` 106 lines before trial phases are defined, and uses `FDA` before it is spelled out in the main text.
**Recommendation:** Trim these two paragraphs to a single sentence noting that therapeutic vaccines targeting E6 and E7 are under study (moving any extended discussion into the therapeutic-vaccine sections), or retitle the box and gloss `phase 3` and `FDA` if the detail stays.

### C11-11 · medium · sentence
**Where:** Where things stand
**Quote:** "Tumors also evolve: the pancreatic tumors that came back had lost the targeted cell lineages, and the relapsed melanoma had lost its MHC class I display."
**Problem:** By the end of the chapter, the reader has encountered melanoma in five different studies (the 2017 Boston and Mainz papers, KEYNOTE-942, INTerpath-001, T-VEC, and RP1). Calling one patient from the 2017 Mainz paper—last mentioned more than a hundred lines earlier—`"the relapsed melanoma"` leaves the reader searching back to figure out which trial this refers to.
**Recommendation:** Identify the study explicitly so the callback lands immediately.
**Suggested wording:** "Tumors also evolve: the pancreatic tumors that came back had lost the targeted cell lineages, and a relapsed melanoma in the 2017 Mainz study had lost its MHC class I display."

### C11-12 · medium · register-academic
**Where:** A vaccine written from one tumor (and Why vaccinating against a tumor is so much harder)
**Quote:** "Helper responses are not wasted: helper T cells license dendritic cells and sustain killer T cells ([Chapter 5](05-t-cells.html))."
**Quote:** "The signals that count are those that drive dendritic-cell maturation, not inflammation in general; tumors often carry plenty of wound-healing inflammation (Chapter 2)."
**Problem:** Both phrases rely on specialist immunology shorthand from much earlier chapters without a brief reminder of the physical action involved. To a non-biologist, `"helper T cells license dendritic cells"` reads cryptically (`license` them to do what?), and `"drive dendritic-cell maturation"` introduces an abstract nominalization right after a concrete sentence about dendritic cells providing costimulation.
**Recommendation:** Add a few plain words showing what each process does—that helper T cells upgrade dendritic cells to prime killers effectively, and that the signals that count are those that mature dendritic cells so they supply costimulation.
**Suggested wording:** "Helper responses are not wasted: helper T cells license dendritic cells—upgrading them to prime killers effectively—and sustain killer T cells ([Chapter 5](05-t-cells.html))."

### C11-13 · low · register-academic
**Where:** The evidence so far → Setbacks, and an off-the-shelf idea (and CHECK YOUR UNDERSTANDING: QUIZ, BEFORE YOU GO: CHAPTER TAKEAWAYS)
**Quote:** "and monitors noted a numerical imbalance in overall survival without saying which way; no data have been published."
**Quote:** "In August 2026 the companies reported that a 1,137-patient phase 3 trial had met its main goal. Those topline results are not yet peer-reviewed, and no such vaccine is approved in the US or Europe."
**Problem:** `"Monitors"` appears without saying who is monitoring (the trial's independent safety monitors), and `"a numerical imbalance in overall survival"` reads like untranslated press-release or regulatory language rather than plain English (`a difference in survival` or `in deaths`). Likewise, `"topline results"` is pharma-industry jargon that surfaces only in the quiz and takeaways after the main text expressed the same idea more clearly (`"company-reported; full data were still to come"`).
**Recommendation:** Clarify `"the trial's independent monitors"` and replace `"a numerical imbalance in overall survival"` with plain wording; replace `"topline results"` in the quiz and takeaways with `"company-reported summary results"` or `"early headline results"`.
**Suggested wording:** "and the trial's independent monitors noted a difference in overall survival between the groups without saying which way; no data have been published."

### C11-14 · low · narrative
**Where:** Oncolytic viruses, GO DEEPER box "Building a better virus"
**Quote:** "Other oncolytic viruses have been built from adenoviruses, poxviruses, reoviruses and others."
**Quote:** "Rigvir, an enterovirus that had not been genetically engineered, was registered in Latvia in 2004 and withdrawn from sale there in 2019 after tests found less virus in samples than its maker declared."
**Problem:** Placed between T-VEC's three genetic edits and the central immunological design tradeoff, the Rigvir anecdote breaks the box's line of thought: nothing tells the reader why a Latvian quality-control withdrawal belongs in a box on engineering better viruses. The preceding sentence also repeats `"Other ... and others"` and stacks four unexplained virus-family names (`adenoviruses, poxviruses, reoviruses`, `enterovirus`).
**Recommendation:** Remove the Rigvir digression (or explain in one clause why it is cited—for example, as an earlier, unengineered virus that was later withdrawn), eliminate `"Other ... and others"`, and drop or briefly gloss the unfamiliar virus families.

### C11-15 · low · consistency
**Where:** A vaccine written from one tumor (GO DEEPER box "How the targets are chosen") and Where things stand
**Quote:** "The pancreatic RNA vaccines encoded neoantigens for both classes and drew strong CD8 responses too."
**Quote:** "| Personal mRNA + anti-PD-L1 + chemo (pancreas) | Small, uncontrolled; randomized trial under way |"
**Problem:** Everywhere else in Chapter 11 the text writes `killer T cells`, so switching once to `"CD8 responses"` forces readers to recall a Chapter 1 synonym. Similarly, the evidence section introduces pembrolizumab and atezolizumab only by drug name and as `"checkpoint inhibitor"`, whereas the summary table switches to `anti-PD-1` and `anti-PD-L1` (and `uncontrolled` instead of `single-arm` / `no comparison group`), requiring readers to recall each drug's target from Chapter 8.
**Recommendation:** Change `"CD8 responses"` to `"killer-T-cell responses"`, and briefly note in the evidence section that pembrolizumab targets PD-1 and atezolizumab targets PD-L1 (and use `single-arm` in the table) so the prose and table match directly.

### C11-16 · low · density
**Where:** The cancer vaccines that already work → Hepatitis B: preventing liver cancer from birth, A vaccine written from one tumor, and Oncolytic viruses
**Quote:** "In July 1984, Taiwan began vaccinating the newborns of infected mothers with hepatitis B surface antigen (HBsAg), a harmless protein from the virus's surface; from July 1986, every newborn was included."
**Quote:** "The top candidates are kept: up to 34 in Moderna and Merck's vaccine (intismeran autogene) and up to 20 in BioNTech and Genentech's (autogene cevumeran)."
**Quote:** "a herpes simplex (cold-sore) virus engineered to replicate in tumors and make GM-CSF, a signaling protein that attracts dendritic cells."
**Problem:** Several parenthetical abbreviations and labels—`(HBV)`, `(HBsAg)`, `(germline)` in Step 1 (which also adds comma clutter), `(intismeran autogene)`, and `attenuated`—are introduced once in the main text and never reused. Meanwhile, `GM-CSF` is used three times without ever being spelled out (though its role is explained cleanly), and `WHO` is never spelled out.
**Recommendation:** Drop abbreviations and specialist labels that the main text never reuses (`HBV`, `HBsAg`, `germline` in Step 1, `attenuated` where `"weakened"` suffices, and optionally the unused generic names in Step 3), spell out `World Health Organization (WHO)` on first use, and decide whether `GM-CSF` needs its name glossed or just its plain functional description.
