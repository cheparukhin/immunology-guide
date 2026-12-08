# Chapter 4: Antigen Presentation — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The text below is the reviewer's, unedited. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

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
