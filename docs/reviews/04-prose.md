# Chapter 4: Antigen Presentation — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

### Verdict
Chapter 4 is unusually clean, disciplined science writing that explains a complex pathway without academic density or condescension. Its prose, numbers and analogies suit a curious non-biologist, and both the quiz and chapter takeaways reinforce the core mechanisms well. Its main legibility weakness is structural: several points that the main text presupposes or flags as takeaways live only inside collapsed optional boxes.

### Scores
- **Clarity of language: 4/5** — Direct, economical sentences make molecular mechanisms concrete, with only a few localized slips in logic or syntax.
- **Register: 5/5** — Sustains an authoritative, accessible voice throughout, pairing standard terminology with analogies whose limits are explicitly stated.
- **Introduction of terms: 4/5** — Nearly every new main-text term is cleanly glossed at first use, though a few terms appear early in optional boxes or stay trapped inside them alongside unexpanded abbreviations.
- **Order and narrative flow: 3/5** — The spine advances logically from peptide display to T-cell activation, but collapsed-box dependencies and one deferred premise create avoidable gaps for a reader following only the main text.

### Narrative
Opening with Townsend's 1986 influenza experiment, the chapter builds cleanly outward: peptides and the MHC groove, the class I "shop window," MHC restriction and HLA diversity, class II on professional presenters, dendritic-cell transport and cross-presentation, the lymph-node search, and two-factor activation plus signal 3. The argument falters at three junctions: an unresolved clash between Townsend's surface-loaded peptides and the later rule that external viral debris does not enter class I; a cross-presentation puzzle assuming tumor cells cannot prime killer T cells before confirmation signals are introduced; and a closing sentence ("now able to stop at inflamed blood vessels") relying on homing mechanics confined to a collapsed box.

### Most important to fix
1. **Seal the collapsed-box boundaries.** Reconcile Townsend's experiment with the class I rule in the main text, explain in one sentence how a weak TCR bond achieves precision (and decide whether CD3 belongs in the main text), and state briefly why activated T cells can enter inflamed tissues while naive ones cannot.
2. **Supply the missing premise in cross-presentation.** Note before posing the puzzle that tumor cells cannot prime killer T cells themselves because first activation requires a dendritic cell's confirmation signals.
3. **Fix two prominent logical and wording slips.** Correct the transplant-rejection math (the 7% rate reflects thousands of unfamiliar donor targets, not millions of receptors), and replace "Most tumors never infect dendritic cells" in the Key Idea callout and quiz.

### Keep
Keep the calibrated metaphors ("shop window," "two-factor authentication") and their explicit limits ("Unlike a shop window...", "Unlike a login..."). Keep the landmark experiments (Townsend, Zinkernagel–Doherty, Bevan), the concrete numbers (1 in 5,000 fragments; 200,000 class I molecules; 1 in 100,000 T cells), the Class I vs Class II table, and the conceptual quiz.

## Findings

### C04-01 · high · narrative
**Where:** Opening and The shop window (resolved only in GO DEEPER: "How class I is loaded")
**Quote:** "In 1986 the group showed that these T cells would attack uninfected cells that had only been bathed in a short synthetic fragment of the nucleoprotein."
**Quote:** "Nor can a healthy cell be implicated by mistake: viral debris on its outer surface does not enter its class I display, so killer T cells pass it by and attack the cells making the foreign protein."
**Problem:** A careful reader who leaves optional boxes collapsed meets a direct apparent contradiction between the chapter's opening proof and its central rule for class I: if bathing uninfected cells in a viral protein fragment made killer T cells attack them, why does viral debris on a healthy cell's outer surface not do the same? The resolution — that pre-cut synthetic peptides can load onto surface class I molecules in a lab dish, whereas intact debris in the body cannot because class I normally arrives already loaded — is hidden inside the collapsed GO DEEPER box "How class I is loaded."
**Recommendation:** Bridge the gap in the main text itself: either add a brief clause in the opening noting that bathing cells in pre-cut synthetic fragments was a laboratory shortcut for loading surface grooves, or add one sentence at the end of "The shop window" explaining why Townsend's pre-cut lab peptides worked while intact viral debris in the body does not.

### C04-02 · high · narrative
**Where:** What the T cell knows now (relying on GO DEEPER: "Where a T cell can leave the blood")
**Quote:** "Within days, that T cell becomes thousands through clonal expansion, all carrying the same receptor. They leave the node, now able to stop at inflamed blood vessels and enter tissues."
**Problem:** The phrase "now able to stop at inflamed blood vessels and enter tissues" presupposes two facts the main text never states: that naive T cells stay confined to the blood–lymph-node circuit and cannot enter ordinary tissues, and that activation changes their surface adhesion molecules so they can exit at inflamed vessels. Both facts appear only in the collapsed GO DEEPER box "Where a T cell can leave the blood," leaving a reader who follows only the main text wondering why the cells could not do this before.
**Recommendation:** Add one brief sentence in "The search" stating that naive T cells circulate only between blood and lymph nodes rather than entering ordinary tissues, and briefly explain here that activation equips them with surface molecules that let them stop at inflamed blood vessels.
**Suggested wording:** "Within days, that T cell becomes thousands through clonal expansion, all carrying the same receptor. Activation changes their surface adhesion molecules, so they leave the node able to stop at inflamed blood vessels and enter tissues — something naive T cells could not do."

### C04-03 · high · narrative
**Where:** Peptide plus groove, GO DEEPER: "How a weak bond makes a sharp decision," and Before you go: Chapter takeaways
**Quote:** "The receptor makes this distinction through a low-affinity bond that lasts from about a second to a minute (see the box below)."
**Quote:** "The signal is relayed inward by CD3, a cluster of signaling chains bound to every T-cell receptor whatever its specificity; together they form the TCR–CD3 complex."
**Quote:** "A T-cell receptor reads the peptide and the groove together (MHC restriction), and does so precisely despite a weak, brief bond."
**Problem:** The main text writes "through a low-affinity bond" (making weakness sound like the cause of precision rather than the paradox to overcome) and punts the entire explanation — including the answer to a puzzle left open in Chapter 1 — to a collapsed optional box, yet the chapter takeaways present that point as a core result. In addition, the same collapsed box is the chapter's sole introduction of CD3, a new glossary term that the box itself notes Part III exploits twice (Chapters 9 and 10).
**Recommendation:** Change "through" to "despite" in the main text and add one concise sentence explaining the gist of how a brief bond discriminates sharply (signaling requires the bond to hold long enough for an internal chain of steps to finish). Either introduce CD3 in one main-text sentence here or confirm that Chapters 9 and 10 introduce it from scratch without relying on this box.
**Suggested wording:** "The receptor achieves this precision despite a weak, brief bond that lasts from about a second to a minute, because internal signaling fires only if the contact holds long enough to complete a chain of steps (see the box below)."

### C04-04 · medium · order
**Where:** Dendritic cells: from tissue to lymph node — Cross-presentation: how killer T cells are primed against tumors
**Quote:** "A killer T cell must be primed (activated for the first time) before it can attack an infected or cancerous cell, but it reads class I, which reports only on what a cell makes *inside itself*."
**Quote:** "A dendritic cell that has engulfed a dead tumor cell makes none of the tumor's proteins, so by the rules so far it cannot prime a killer T cell against the tumor."
**Problem:** The puzzle only works if a tumor cell cannot prime a killer T cell itself, yet the reader has not yet reached "Two-factor authentication" to learn that first activation requires confirmation signals only professional antigen-presenting cells supply. Because earlier sections established that tumor cells display neoantigens on class I and often travel to draining lymph nodes themselves, a careful reader is left wondering why cross-presentation by dendritic cells is even necessary (the exact misconception Quiz Question 3 later corrects).
**Recommendation:** State the missing premise directly in one sentence before posing the cross-presentation puzzle: a tumor cell displays its mutations on class I, yet cannot prime a naive killer T cell on its own because first activation requires a dendritic cell's confirmation signals (explained in "Two-factor authentication").

### C04-05 · medium · sentence
**Where:** Your HLA type
**Quote:** "Any single T cell is unlikely to fit any of them, but across millions of different receptors many do: around 7% of all T cells reacted in one mouse study"
**Problem:** This confuses the size of the T-cell repertoire with the number of donor targets. Having millions of different receptors increases the absolute headcount of responding T cells, not the *percentage* (7% versus roughly 1 in 100,000 for a viral peptide); what drives the percentage up by orders of magnitude is that the donor organ presents thousands of unfamiliar peptide–HLA targets, giving each T cell thousands of chances to fit at least one (and a 7% chance per T cell also jars with saying a single T cell is "unlikely to fit any of them").
**Recommendation:** Explain the 7% rate by pointing to the thousands of unfamiliar donor peptide–HLA targets each T cell encounters, rather than to the millions of T-cell receptors.
**Suggested wording:** "Any single T cell is unlikely to fit any one of those targets, but with thousands of unfamiliar peptide–HLA combinations on offer, many fit at least one: around 7% of all T cells reacted in one mouse study"

### C04-06 · medium · term-not-introduced
**Where:** GO DEEPER: "How viruses block class I" (in The shop window) and GO DEEPER: "How a weak bond makes a sharp decision" (in Peptide plus groove)
**Quote:** "Tumors face the same trade-off, and their compromises — losing one HLA gene, or a component every class I molecule needs — are a theme of [Chapter 7](07-escape.html)."
**Quote:** "**A co-receptor.** CD8 on killer T cells binds the side of the same MHC molecule while the T-cell receptor binds its top, stabilizing the contact and bringing signaling enzymes close to the receptor complex."
**Problem:** Both boxes use key Chapter 4 terms before the main text introduces them. A reader who opens "How viruses block class I" meets "one HLA gene" thirty lines before "Your HLA type" explains that HLA is the human name for MHC, and "How a weak bond makes a sharp decision" uses "co-receptor" and treats CD8 as a surface binding molecule fifty lines before "MHC class II" defines co-receptors and explains what CD8 and CD4 actually are (until then, CD8 has appeared only as a parenthetical name for killer T cells).
**Recommendation:** In "How viruses block class I," replace "one HLA gene" with "one class I gene." In "How a weak bond makes a sharp decision," briefly gloss CD8 as a surface protein on killer T cells that binds alongside the T-cell receptor (and note that CD4 plays the matching role on helper T cells, covered below).

### C04-07 · medium · consistency
**Where:** Two-factor authentication
**Quote:** "For a killer T cell, a helper T cell often adds a third confirmation (Chapter 5)."
**Quote:** "**Signal 3 is instruction.** Unlike the two factors, it is not a check but information about what kind of response to mount."
**Problem:** After defining Signal 1 as recognition and Signal 2 as confirmation, calling a helper T cell's role "a third confirmation" makes the reader wonder where the second confirmation was, and then collides twelve lines later with "**Signal 3**," which the text explicitly says is *not* a check. A first-time reader can easily conflate helper-T-cell help with Signal 3.
**Recommendation:** Remove the ordinal "third" from the helper-T-cell sentence so that helper licensing stays clearly distinct from Signal 3.
**Suggested wording:** "For a killer T cell, a helper T cell often adds a further check (Chapter 5)."

### C04-08 · medium · sentence
**Where:** Dendritic cells: from tissue to lymph node (Key Idea callout) and Check your understanding: Quiz
**Quote:** "Most tumors never infect dendritic cells, so cross-presentation is the main known route by which killer T cells can be primed against a tumor at all."
**Quote:** "Q: Most tumors never infect a dendritic cell. How can killer T cells still be primed against them?"
**Problem:** Tumors do not infect cells — viruses do. Writing "Most tumors never infect dendritic cells" sounds as if cancer were infectious and implies that some tumors *do* infect dendritic cells, which is a jarring imprecision in two prominent places (an always-visible Key Idea callout and a quiz question).
**Recommendation:** State the contrast with viruses directly — unlike viruses, tumors do not infect dendritic cells (so dendritic cells make none of the tumor's proteins) — in both the Key Idea callout and Quiz Question 3.
**Suggested wording:** "Unlike viruses, tumors do not infect dendritic cells, so cross-presentation is the main known route by which killer T cells can be primed against a tumor at all."

### C04-09 · medium · term-not-introduced
**Where:** GO DEEPER boxes: "How class I is loaded," "How a weak bond makes a sharp decision," and "How class II is loaded"
**Quote:** "Interferons ([Chapter 2](02-innate.html)), above all IFN-γ, make cells assemble an *immunoproteasome*, a variant that cleaves at somewhat different sites and so produces a partly different set of peptides."
**Quote:** "Part III exploits this twice: the T-cell engagers of [Chapter 9](09-antibodies.html) bind CD3 to activate any T cell they attach to, and the CARs of [Chapter 10](10-cell-therapy.html) carry the signaling tail of one of its chains, CD3ζ."
**Quote:** "cleave the invariant chain down to a fragment called **CLIP**, which still occupies the groove. A dedicated exchange protein, **HLA-DM**, opens the groove, releases weakly bound peptides"
**Problem:** Several optional boxes drop unexpanded abbreviations, unspelled Greek letters, or unexplained names that break the chapter's otherwise careful glossing: `IFN-γ` and `CD3ζ` leave their abbreviations and Greek symbols unexplained (unlike `γδ (gamma-delta)` later), `T-cell engagers` and `CARs` are unglossed jargon from five to six chapters ahead, and `CLIP`, `HLA-DM`, `HLA-DO` and `HLA-DQ2` arrive even though the main text named only class I's `HLA-A, HLA-B and HLA-C` without explaining that class II has its own HLA letters (similarly, `IL-12` in later boxes is never spelled out).
**Recommendation:** Spell out `interferon-gamma (IFN-γ)` and `interleukin-12 (IL-12)` on first use, replace or briefly gloss forward jargon in the CD3 box ("engineered receptors called CARs," "one of its chains" without needing `CD3ζ` here), drop `CLIP` and `HLA-DO` if their names are not used again, and note that `HLA-DQ2` is a class II HLA variant.

### C04-10 · low · order
**Where:** Two-factor authentication
**Quote:** "After activation, a T cell also starts expressing CTLA-4, a close relative of CD28 that binds the same B7 molecules more tightly and has the opposite effect: a brake competing with CD28 for the same ligands."
**Problem:** Placing this brief forward teaser about a post-activation brake right between Signal 2's role in cancer and "**Signal 3 is instruction**" interrupts the Signal 1 → Signal 2 → Signal 3 sequence and jumps ahead to post-activation before the third activation signal has been explained.
**Recommendation:** Move the CTLA-4 paragraph to the end of "Two-factor authentication," after Signal 3, so all three activation signals stay contiguous and the post-activation brake bridges cleanly to Chapters 5 and 8.

### C04-11 · low · density
**Where:** GO DEEPER: "How class I is loaded" (in The shop window)
**Quote:** "One of its proteins, tapasin, working with calreticulin and ERp57, two proteins that assist folding throughout the ER, holds empty grooves open and favors peptides that bind tightly and dissociate slowly."
**Problem:** Three unfamiliar protein names (`tapasin`, `calreticulin`, `ERp57`) arrive in a single sentence with nested appositives that separate the subject ("One of its proteins") from its verb ("holds") by fourteen words, forcing a second reading.
**Recommendation:** Untangle the nested clauses so the subject stays close to its verb, or fold `calreticulin` and `ERp57` into a parenthetical after describing their general role.
**Suggested wording:** "One of its proteins, tapasin, works with two general folding assistants in the ER (calreticulin and ERp57) to hold empty grooves open and favor peptides that bind tightly and dissociate slowly."

### C04-12 · low · sentence
**Where:** MHC class II
**Quote:** "Much of what the immune system deals with, though, was never inside a cell: bacteria in a wound, debris from a dying tumor, pollen."
**Problem:** Debris from a dying tumor *was* inside a cell — the tumor cell. The real contrast with class I is material encountered outside cells (not made inside the presenting cell), so pairing "was never inside a cell" with "debris from a dying tumor" creates a noticeable logical slip.
**Recommendation:** Contrast class I with material encountered outside cells rather than material that was "never inside a cell."
**Suggested wording:** "Much of what the immune system deals with, though, sits outside cells: bacteria in a wound, debris from a dying tumor, pollen."

### C04-13 · low · term-not-introduced
**Where:** Two-factor authentication
**Quote:** "your own peptides are displayed everywhere, and screening in the thymus ([Chapter 5](05-t-cells.html)) cannot have removed every T cell that reacts to some self peptide somewhere."
**Quote:** "This safeguard is a major part of *peripheral* tolerance, which silences self-reactive T cells in the body as a backstop to the thymus."
**Problem:** The section relies on "the thymus" three times while linking forward to Chapter 5 (and it does not appear in the chapter's list of earlier glossary terms), without saying in a few words what the thymus is. A reader who vaguely remembers school biology can tell from context that screening occurs there, but adding what the organ does makes both "thymus" and the contrast with *peripheral* tolerance land immediately.
**Recommendation:** Add a short gloss on first mention identifying the thymus as the organ where T cells develop.
**Suggested wording:** "your own peptides are displayed everywhere, and screening in the thymus — the organ where T cells develop ([Chapter 5](05-t-cells.html)) — cannot have removed every T cell that reacts to some self peptide somewhere."

### C04-14 · low · sentence
**Where:** GO DEEPER: "How viruses block class I" (in The shop window)
**Quote:** "Cytomegalovirus attacks the same pathway at other points, including by sending class I molecules to be degraded, and virologists have found nearly every step the cell can live without targeted by one virus or another."
**Problem:** The final clause ("found nearly every step the cell can live without targeted by one virus or another") is a garden-path construction: the clash of "without targeted" forces a second reading to parse "the cell can live without" as modifying "step."
**Recommendation:** Put the viruses in the active slot so the clause reads smoothly on the first pass.
**Suggested wording:** "Cytomegalovirus attacks the same pathway at other points, including by sending class I molecules to be degraded, and virologists have found one virus or another targeting nearly every step the cell can live without."

### C04-15 · low · sentence
**Where:** What the T cell knows now
**Quote:** "Every step in this chapter works by contact: cells display samples of their proteins, dendritic cells carry samples to a lymph node, a random search brings them to the rare T cell that can recognize them"
**Problem:** Using "them" twice in quick succession is ambiguous — the first "them" can refer to either "dendritic cells" or "samples," while the second must refer to "samples." In addition, "Every step in this chapter works by contact" slightly overstates the case right after signal 3's secreted cytokines and dendritic-cell transport through lymph.
**Recommendation:** Qualify "Every step" to the recognition steps and replace the repeated "them" with explicit nouns.
**Suggested wording:** "Every recognition step here works by contact: cells display samples of their proteins, dendritic cells carry samples to a lymph node, and a random search brings each presenter to the rare T cell that recognizes its peptides"

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

Of 15 findings checked, 7 are confirmed, 7 partly true and 1 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| C04-01 | confirmed | high → medium | yes | usable |
| C04-02 | partly | high → low | yes | usable |
| C04-03 | partly | high → low | optional | needs rework |
| C04-04 | partly | medium → low | optional | usable |
| C04-05 | confirmed | medium → medium | yes | usable |
| C04-06 | partly | medium → low | yes | usable |
| C04-07 | confirmed | medium → medium | yes | usable |
| C04-08 | confirmed | medium → medium | yes | usable |
| C04-09 | partly | medium → low | optional | needs rework |
| C04-10 | partly | low → low | optional | usable |
| C04-11 | confirmed | low → low | yes | usable |
| C04-12 | confirmed | low → low | yes | usable |
| C04-13 | rejected | low → none | no | — |
| C04-14 | confirmed | low → low | yes | usable |
| C04-15 | partly | low → low | optional | needs rework |

- **C04-01.** The opening (draft l.11) has uninfected cells attacked after being bathed in peptide; 'The shop window' (l.47) says viral debris outside a cell never enters its class I display. The only reconciliation is 'Loading from outside' in the box 'How class I is loaded' (l.70). It is an apparent contradiction, not a lost thread, hence medium. Moving that box paragraph's point into the main text adds no new claim.
- **C04-02.** Overstated. The main text places naive T cells in blood and lymph nodes (draft l.182) and describes the node-to-node circuit (l.239); Chapter 3 ('Clonal selection') says the same. Only the mechanism of the change sits in the box (l.270-276), and 'adhesion molecules' is known from Chapter 2's main text. The suggested sentence works; soften 'could not do', since the box says naive T cells 'seldom' enter tissues.
- **C04-03.** 'Despite' for 'through' (draft l.93) is a fair small fix. The rest fails: the takeaway restates only what the main text says (weak, brief, precise); Chapter 1 posed the puzzle in a box too ('Affinity by the numbers'); CD3 is absent from this chapter's main text and Chapter 9 introduces it afresh (Chapter 10 not checked). The suggested sentence presents one of three debated mechanisms as the explanation.
- **C04-04.** The premise is not new: Chapter 2 ('The bridge to adaptive immunity') and Chapter 3 ('Clonal selection') both say in main text that a T cell's first activation needs a dendritic cell's confirmation signal, and this chapter mentions those signals at draft l.150 and l.192. It is not recalled at the puzzle (l.197), just after l.186 says tumor cells reach the node. A reminder clause is sound.
- **C04-05.** Draft l.117. The previous sentence supplies the thousands of donor targets, but the reason given for the 7% is 'millions of different receptors', which explains a head count, not a share of T cells; 'unlikely to fit any of them' also sits badly beside 7%. The suggested wording fits the paragraph and keeps both numbers; it states outright a cause the text only implies.
- **C04-06.** The HLA half holds: 'one HLA gene' (box, draft l.82) precedes the introduction at l.111, and earlier chapters name HLA only in a Chapter 2 box. 'One class I gene' fits there. The co-receptor half does not hold: the box item (l.102) names the co-receptor and says what CD8 binds and does in the same sentence, so it introduces itself.
- **C04-07.** Only signal 2 is called 'confirmation' (draft l.287), so 'a third confirmation' (l.289) miscounts, and five paragraphs later 'Signal 3' (l.301) is declared 'not a check'. A reader can take the helper T cell's contribution for signal 3. 'A further check' matches the section's own use of 'check' and adds no claim.
- **C04-08.** Draft l.228 (key idea) and l.356 (quiz). The main text speaks of a virus infecting the dendritic cell (l.197); applying 'infect' to tumors is wrong usage, and 'most ... never' implies that some do. The suggested callout wording fits but turns 'most' into a flat statement, which the editor should accept knowingly. The quiz question needs a matching rewrite, which is not supplied.
- **C04-09.** Mixed, and all inside boxes. Wrong on IFN-γ: Chapter 2's main text spells out 'Interferon-gamma (IFN-γ)' and the box points there. CLIP, HLA-DM and HLA-DO are each glossed where named; dropping them removes facts. IL-12 is called a cytokine at both uses. Fair: 'CARs' and 'T-cell engagers' are unglossed forward references (draft l.104), 'CD3ζ' has no spelled-out zeta, and HLA-DQ2 (l.169) is not marked as class II.
- **C04-10.** The order is as described, but the sequence is already interrupted: four paragraphs on signals 1 and 2 (login contrast, anergy, first activation only, cancer) separate signal 2 (draft l.287) from signal 3 (l.301), and the CTLA-4 paragraph (l.299) belongs with them because it concerns B7 and CD28. Moving it after signal 3 breaks nothing and reads slightly cleaner; its 'also' would need adjusting.
- **C04-11.** Draft l.74 (box): three new protein names in one sentence and fourteen words between subject and verb. The rewrite keeps every fact and reads in one pass; 'general folding assistants' paraphrases the original's 'proteins that assist folding throughout the ER' and adds no claim.
- **C04-12.** Draft l.148: debris from a dying tumor was inside a tumor cell, and bacteria are cells themselves, so 'never inside a cell' is literally false for two of the three examples. 'Sits outside cells' states the intended contrast, adds no claim and leads into 'For these there is a second display'.
- **C04-13.** The thymus is explained in main text twice before: in Chapter 1 ('The cells of the immune system': 'behind the breastbone, is where T cells mature') and in the previous chapter ('Two kinds of lymphocyte'), in nearly the same words. The reviewer's term list missed it because this chapter does not mark the word. No reminder is needed one chapter later.
- **C04-14.** Draft l.80 (box): 'the cell can live without targeted' misparses on first reading. The rewrite puts the viruses in the active position, keeps the content and the hedge 'nearly every step', and fits the sentence before it.
- **C04-15.** Both uses of 'them' at draft l.339 read naturally as the samples; the ambiguity does no harm. 'Every step ... works by contact' is loose, since transport and secreted cytokines are not contact, but the rewrite does not cure that: it still lists display and transport under 'recognition step', brings in 'presenter', and drops the sentence's final clause on confirmation.

### On the assessment

Its first priority is only partly supported: the Townsend contradiction is real (medium), but the weak-bond and homing points are small, and the cross-presentation premise it ranks second was already given in the main text of Chapters 2 and 3, which the reviewer could not see. The third priority (the 7% reasoning and 'tumors infect') holds. Clarity 4 and register 5 are fair and terms 4 is fair to slightly harsh; order and narrative at 3 is too harsh, and 4 fits better.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 11 applied, 1 applied another way, 3 left as they were. The edit was then checked against the chapter's earlier text for added, lost or altered facts, read against the other chapters, and compared with the earlier text by blind judges. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| C04-01 | applied | End of 'The shop window': Townsend's synthetic fragments were a laboratory exception, binding surface class I [^2]; the body's arrives loaded [^6]. Box trimmed to lab use. |
| C04-02 | applied | 'What the T cell knows now': activation changed their adhesion molecules (reminder gloss, Chapter 2 pointer) [^37], so they enter tissues, 'which naive T cells seldom do'. |
| C04-03 | applied | 'Peptide plus groove' l.93: 'through a low-affinity bond' -> 'despite'. Mechanism sentence and CD3 in main text not added, per verification. |
| C04-04 | applied | Cross-presentation l.197: reminder clause that priming needs confirmation signals dendritic cells provide and tumor cells lack; class I clause made its own sentence. |
| C04-05 | applied | 'Your HLA type' l.117: 7% now explained by thousands of donor targets ('unlikely to fit any particular one... many fit at least one'); 'millions of receptors' reasoning removed. |
| C04-06 | applied | Box 'How viruses block class I': 'one HLA gene' -> 'one class I gene'. Co-receptor half not changed (verification: the box item introduces itself). |
| C04-07 | applied | 'Two-factor authentication' l.289: 'a third confirmation' -> 'another check' (not 'a further', which the previous sentence already uses). |
| C04-08 | applied | Key-idea callout and quiz Q3: 'Most tumors never infect...' -> 'Tumors do not infect dendritic cells, as a virus can'. Flat statement accepted as the verification allows. |
| C04-09 | applied another way | Fair subset only: HLA-DQ2 marked 'a class II variant'; T-cell engagers and CARs glossed, sentence split in two; 'CD3ζ (zeta)'. IFN-γ, CLIP, HLA-DM/DO, IL-12 untouched. |
| C04-10 | left as it was | Optional, gain 'slightly cleaner'; moved after signal 3 the CTLA-4 paragraph would split signal 3 from the three-signals figure, which excludes CTLA-4. |
| C04-11 | applied | Box 'How class I is loaded': tapasin sentence split; 'It works with calreticulin and ERp57, two proteins that assist folding throughout the ER.' Wording kept. |
| C04-12 | applied | 'MHC class II' l.148: 'was never inside a cell' -> 'lies outside the body's cells' (bacteria are cells, so 'the body's' keeps it literally true). |
| C04-13 | left as it was | Rejected: the thymus is explained in the main text of Chapters 1 and 3. |
| C04-14 | applied | Box 'How viruses block class I': 'found one virus or another targeting nearly every step the cell can live without'. |
| C04-15 | left as it was | Optional, needs rework: the 'them' ambiguity is harmless and no small local edit fixes 'every step works by contact' without rewriting the recap. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **No Go-deeper box renamed** (applied). No box titles changed; 'Where a T cell can leave the blood' kept for Chapter 2's reference.
- **MHC name sentence** (applied). The 'major histocompatibility complex, a name from transplant biology' sentence left exactly as it was.
