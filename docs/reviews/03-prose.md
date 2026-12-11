# Chapter 3: Adaptive Immunity — prose review

Gemini 4 Neon (XHigh), reviewing this chapter on its own for language and legibility. The assessment and findings are the reviewer's, unedited; the last section, Verification, is a separate check of each finding against the guide's text. How the review was run, and what to keep in mind when using it, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

## Assessment

**Verdict:** Chapter 3 is an unusually clear, engaging, and respectful explanation of a complex topic, guiding a non-biologist cleanly from Landsteiner's synthetic antigens through V(D)J recombination, clonal selection, immune memory, and antibody action. Its weaknesses are localized rather than systemic: one overloaded paragraph on antibody classes, a fragmented thread for somatic hypermutation and affinity maturation, several unexpanded or prematurely used terms, and a few sentences that trip the reader.

**Scores:**
- **Clarity of language: 4/5** — Most mechanisms are explained in crisp, concrete prose, marred by a few tangled sentences on antibody geometry, reading frames, and T-cell diversity estimates.
- **Register: 4/5** — Calm, intelligent, and free of hype or condescension, slipping into dense academic phrasing only in a few quantitative and antibody-class passages.
- **Introduction of terms: 3/5** — Core terms are usually well glossed, but `MHC`, `RAG1`/`RAG2`, and `AID` go unexpanded; `IgA`, `IgE`, `IgD`, and `subclass` go unexplained in the main text; and one `GO DEEPER` box uses `naive`, `clone`, and `α`/`β` chains before or without definition.
- **Order and narrative flow: 3/5** — The main arc is compelling, yet somatic hypermutation is scattered across three sections (leaving "higher-affinity antibodies" unexplained until a later collapsed box) and two transitions feel abrupt.

**Narrative:** For a first-time reader, the spine works well: Landsteiner and COVID-19 pose the puzzle, the 20,000-gene limit rules out one-gene-per-receptor, V(D)J recombination solves the numbers problem, finite sampling motivates Burnet's clonal selection and Panum's measles data, antibodies turn binding into clearance, and tolerance plus T-cell peptide surveillance set up Chapter 4. The thread frays where B-cell mutation is teased prematurely, sketched before clonal selection, and assumed without explanation in `Memory`, and where paragraph 3 of `Antibodies: one molecule, four jobs` piles up five isotypes, subclasses, IgM structure, and class switching without stating why switching happens. (One plain factual slip also needs fixing: `Clonal selection` says the process resembles natural selection "except that the starting variety exists before the pathogen appears," whereas variation precedes selection in Darwinian evolution too.)

**Most important to fix:**
1. Split and streamline the antibody-classes paragraph so `IgA`, `IgE`, `IgD`, and `subclass` are not left unexplained and `class switching` has a clear purpose.
2. Remove the misleading "except that" from the natural-selection comparison in `Clonal selection`.
3. Unify the somatic hypermutation / affinity maturation thread so secondary "higher-affinity antibodies" are explained in the main text, and expand `MHC` at first use.

**Keep:** The Landsteiner and Panum openings; concrete scale anchors (500 kg of T cells, 100–200 cells expanding to 10 million); the antibody "adapter" analogy and four-jobs layout; the supportive figures, quiz, and takeaways; and the tolerance-to-cancer ending.

## Findings

### C03-01 · high · density
**Where:** Antibodies: one molecule, four jobs
**Quote:** "Antibodies come in five classes, or isotypes (IgG, IgA, IgM, IgE and IgD; Ig stands for immunoglobulin, another name for antibody)"
**Quote:** "Within a class or subclass, the Fc region is essentially the same whatever the Fab arms bind."
**Quote:** "An activated B cell can change the class of antibody it makes, for example from IgM to IgG, while keeping the same variable regions, a process called class switching."
**Problem:** This single five-sentence paragraph piles up classes, isotypes, immunoglobulin, five abbreviations (`IgG`, `IgA`, `IgM`, `IgE`, `IgD`), `subclass`, pentameric `IgM`, avidity versus affinity, `class switching`, `IgG`'s four subclasses, and antibody drugs. For a reader who skips the collapsed `GO DEEPER` box below, `IgA`, `IgE`, `IgD`, and `subclass` are never explained at all, and `class switching` is introduced without ever saying why a B cell switches (a gap echoed in the takeaway "class switching changes their class").
**Recommendation:** Split this into two shorter paragraphs. Explain in plain terms why classes and class switching matter — swapping the Fc region lets the same antigen-binding arms recruit different defenses or work in different tissues (such as IgG in blood and tissues, IgM early in infection, IgA at mucosal linings, and IgE in allergies and worm defense) — and either briefly gloss "subclass" when introducing IgG's four versions or move subclass details to the box.

### C03-02 · high · metaphor
**Where:** Clonal selection
**Quote:** "The process resembles natural selection on a timescale of days, except that the starting variety exists before the pathogen appears."
**Problem:** In Darwinian natural selection, the starting variation also exists before the selective pressure arrives rather than being generated in response to it. Writing "except that" implies the opposite, misleading readers who remember school biology dimly and jarring scientifically minded readers who recognize the error.
**Recommendation:** Drop "except that" so the comparison maps accurately onto natural selection: both act on pre-existing random variation, while clonal selection differs in playing out over days using a library the body deliberately generates in advance.
**Suggested wording:** Like natural selection, the process acts on variation that already exists before the threat arrives, only on a timescale of days rather than generations.

### C03-03 · high · order
**Where:** A library with gaps; Memory: why the second time is different
**Quote:** "Activated B cells introduce small random mutations into the DNA encoding their variable regions, a process called somatic hypermutation, and the daughter cells whose antibodies bind more tightly are selected (T-cell receptors are fixed once made)."
**Quote:** "On a second exposure, memory B cells raise antibodies to protective levels within three to four days , usually to higher levels than before and with higher-affinity antibodies, often clearing the pathogen before you notice you were infected."
**Problem:** Somatic hypermutation and affinity maturation are introduced in `A library with gaps` before `Clonal selection` has explained activation, cell division, or selection, and without closing the logical link to the list's premise (that a finite library only needs a rough initial match because B cells can refine it). Sixty-five lines later, `Memory` states that a second exposure yields "higher-affinity antibodies" without explaining why; the causal link — that affinity-matured B cells become memory B cells — appears only 54 lines later inside a collapsed `GO DEEPER` box (`Affinity maturation and class switching`).
**Recommendation:** In `A library with gaps`, keep the bullet focused on why a rough first match is enough (or note briefly that B cells refine their fit once selected and dividing). Then in `Memory`, add one clause tying higher-affinity secondary antibodies back to the affinity maturation that already took place during the first infection.

### C03-04 · medium · term-not-introduced
**Where:** Two kinds of lymphocyte; Shuffling the deck; Antibodies: one molecule, four jobs, GO DEEPER box "Affinity maturation and class switching"
**Quote:** "a T-cell receptor recognizes short fragments of proteins, called peptides, that cells display on their surface in MHC molecules, such as the class I "shop window" of Chapter 2."
**Quote:** "In each young B cell, a pair of enzymes, RAG1 and RAG2, binds beside one D segment and one J segment and cuts the DNA at both"
**Quote:** "There, an enzyme called AID drives somatic hypermutation, introducing mutations into the DNA encoding the antibody's variable regions."
**Problem:** While the chapter carefully spells out `Fab`, `Fc`, `Ig`, `ADCC`, `CDR3`, and `TdT`, these three abbreviations are never expanded. `MHC` is the most conspicuous omission: per the terms list, it first appears in this chapter, recurs in `What T cells see` and the takeaways, and is central to the rest of the guide, yet the reader is never told what the letters stand for.
**Recommendation:** Spell out `MHC` (major histocompatibility complex) at first use in `Two kinds of lymphocyte`, and give brief expansions for `RAG` (recombination-activating) and `AID` (activation-induced deaminase) where each first appears.
**Suggested wording:** Unlike a B-cell receptor, a T-cell receptor recognizes short fragments of proteins, called peptides, that cells display on their surface in MHC (major histocompatibility complex) molecules, such as the class I "shop window" of Chapter 2.

### C03-05 · medium · term-not-introduced
**Where:** A library with gaps, and GO DEEPER box "Counting the library"
**Quote:** "In mice, only about 1 in 200,000 never-activated killer T cells recognized one particular viral fragment"
**Quote:** "Using these methods, Qi and colleagues estimated a minimum of about 100 million distinct T-cell receptor β chains in the naive T cells of young adults."
**Quote:** "Because every β chain can pair with different α chains, the number of complete receptors is higher still."
**Quote:** "Lythe and colleagues modeled how T-cell clones arise in the thymus and slowly die out."
**Problem:** A reader who opens `"Counting the library"` in reading order meets `naive T cells` and `T-cell clones` before either term is defined in the next section (`Clonal selection`), as well as `β chains` and `α chains`, which are never introduced anywhere in the chapter as the names of a T-cell receptor's two chains. Even the main text just above the box dodges "naive" with the awkward phrase "never-activated killer T cells."
**Recommendation:** Introduce `naive` ("cells that have never met their target") in the main text at "1 in 200,000" instead of "never-activated," explain in the box that a T-cell receptor's two chains are called `α` and `β`, and either briefly gloss `clone` in the box or point forward to the next section.

### C03-06 · medium · sentence
**Where:** Shuffling the deck
**Quote:** "each running from the base of the stem to the tip of one arm, and two identical short light chains, one alongside the heavy chain in each arm. Each chain begins with a **variable region**"
**Problem:** Tracing the heavy chain from the base of the stem to the tip of the arm and immediately saying "Each chain begins with a variable region" invites a non-biologist to picture the variable region at the base of the stem — the opposite end — until two sentences later places it at the tip of the arm, forcing a reread.
**Recommendation:** Trace the heavy chain from the tip of the arm to the base of the stem, or state explicitly that each chain begins with its variable region at the tip of the arm.
**Suggested wording:** each running from the tip of one arm to the base of the stem, and two identical short light chains, one alongside the heavy chain in each arm. At the tip of the arm, each chain begins with a **variable region**

### C03-07 · medium · sentence
**Where:** Shuffling the deck
**Quote:** "A gene is read in three-nucleotide codons, so its joins together must change its length by a multiple of three, or the reading frame shifts: every later nucleotide is grouped into the wrong codons."
**Problem:** The clause "its joins together must change its length by a multiple of three" is knotted and takes a second reading to parse, because there is no single pre-existing gene length to "change" before the segments are joined.
**Recommendation:** State directly that the nucleotides trimmed and added across the joins must keep the segments aligned in threes so the reading frame stays intact.
**Suggested wording:** A gene is read in three-nucleotide codons, so the nucleotides trimmed and added across its joins must keep the segments lined up in threes — a net change that is a multiple of three — or the reading frame shifts and every later nucleotide is grouped into the wrong codons.

### C03-08 · medium · density
**Where:** Shuffling the deck
**Quote:** "Antibodies can be more varied still, because B cells keep mutating their receptor genes after assembling them"
**Quote:** "one study sequenced antibody heavy-chain genes from the blood of ten people and, assuming each heavy chain pairs at random with a light chain, estimated the possible variety of their antibodies at 10¹⁶ to 10¹⁸ ."
**Problem:** Right in the middle of explaining V(D)J recombination, this paragraph jumps from antibodies to T-cell receptors, pivots back to antibodies with a premature mention of post-assembly mutation (making it sound like part of development rather than a response to infection), and embeds a dense sequencing-study caveat that is already covered in the `GO DEEPER` box `"Counting the library"`, before the next paragraph returns to V(D)J reading frames.
**Recommendation:** Move the T-cell-receptor comparison and antibody total to the end of the section (after reading-frame waste and repertoire), trim the ten-person sequencing methodology from the main spine (leaving it in `"Counting the library"`), and note simply that antibodies gain extra variety later during an infection.

### C03-09 · medium · sentence
**Where:** A library with gaps
**Quote:** "researchers put a young adult's T cells at no fewer than 100 million (10⁸) different versions of one of the receptor's two protein chains, a lower bound rather than a count ."
**Problem:** The wording stumbles grammatically ("put a young adult's T cells at ... different versions of one of the receptor's two protein chains"), repeats "lower bound" twice ("no fewer than" and "a lower bound rather than a count"), and includes "one of the receptor's two protein chains" without explaining why that implies even more complete receptors — while the figure below and the takeaways simply call the same number "at least 100 million different T-cell receptors."
**Recommendation:** Smooth the syntax, drop the redundancy, and either state the lower bound directly for T-cell receptors or explain in half a clause why counting one chain sets a floor on complete receptors.
**Suggested wording:** researchers estimate a young adult carries at least 100 million (10⁸) different versions of one T-cell receptor chain — setting a lower bound of at least that many distinct receptors.

### C03-10 · medium · narrative
**Where:** Memory: why the second time is different
**Quote:** "Protection lasts longer against some infections than others. Flu keeps changing its surface proteins, so last year's antibodies bind this year's virus less well ."
**Problem:** The first sentence promises an explanation of why immune protection varies in durability across infections, yet the second mentions only viral mutation in flu — already noted in `The impossible problem` — and stops abruptly. Readers who leave the collapsed `GO DEEPER` box closed miss the main immunological reason: antibody levels themselves fade over years for some targets (such as tetanus) and last a lifetime for others (such as measles).
**Recommendation:** Add one sentence stating that immune memory itself fades faster for some targets than others before giving the flu mutation contrast, so the section ends on a complete thought without relying on the collapsed box.
**Suggested wording:** Protection lasts longer against some infections than others. Sometimes antibody levels themselves wane faster — dropping over a decade or two for tetanus rather than lasting a lifetime as for measles — and sometimes the pathogen changes: flu keeps altering its surface proteins, so last year's antibodies bind this year's virus less well.

### C03-11 · medium · consistency
**Where:** Memory: why the second time is different, and GO DEEPER box "How long does memory last, and can you borrow it?"
**Quote:** "one study estimated that antibody levels against measles fall so slowly that their half-life, the time to drop by half, exceeds 200 years ."
**Quote:** "a mother's antibodies of one class, IgG (see the next section), cross the placenta and protect her newborn. Their half-life is about 30 to 40 days"
**Problem:** Within a few paragraphs, "half-life" shifts by three orders of magnitude — from over 200 years for measles antibodies to 30–40 days for a mother's IgG — without explaining why. The first measures the decline of an ongoing supply replenished by bone-marrow plasma cells, whereas the second measures the breakdown of individual borrowed antibody molecules with no plasma cells replacing them.
**Recommendation:** Add one brief clause in the borrowed-antibodies paragraph contrasting the weeks-long lifespan of individual antibody molecules with the decades-long replenishment provided by plasma cells.
**Suggested wording:** Individual antibody molecules break down in weeks; your own levels stay high for decades only because plasma cells keep replacing them. Without plasma cells to replenish them, a mother's transferred antibodies have a half-life of about 30 to 40 days, so the protection fades over the first two to three months.

### C03-12 · medium · density
**Where:** Shuffling the deck, GO DEEPER box "Inside the cut"
**Quote:** "In the heavy-chain locus, V and J segments both carry 23-nucleotide spacers while D segments carry 12-nucleotide ones, which is why a heavy chain cannot skip its D."
**Quote:** "The resulting junction encodes a loop called CDR3 (complementarity-determining region 3; CDR1 and CDR2 lie within the V segment itself), the most variable part of the receptor, which sits at the center of its antigen-binding site."
**Quote:** "Deliberately breaking chromosomes is risky. Mistakes in V(D)J recombination can place a cancer-promoting gene next to the strong DNA control regions that drive antibody production"
**Problem:** Even for a `GO DEEPER` box, paragraph 2 packs nine technical names and terms (`hairpin`, `Artemis`, `P nucleotides`/`palindromic`, `TdT`/`terminal deoxynucleotidyl transferase`, `N nucleotides`, `non-homologous end joining`, `CDR3`, `CDR1`, `CDR2`) into four sentences, while `locus` and `chromosomes` (the latter first appearing in this chapter per the terms list) are used without explanation.
**Recommendation:** Gloss `locus` (DNA region) and `chromosomes` (a cell's long DNA molecules), drop the aside about `CDR1 and CDR2`, and split paragraph 2 into two steps — one for opening and editing the cut ends, and one for the `CDR3` loop they encode.

### C03-13 · low · order
**Where:** Antibodies: one molecule, four jobs, GO DEEPER box "Affinity maturation and class switching"
**Quote:** "B cells whose receptors bind more tightly capture more antigen, display more fragments of it to helper T cells and receive more survival signals; the rest die."
**Problem:** Up to this point, the chapter has told the reader that B cells bind intact shapes while cells display fragments of *internal* proteins to T cells. A careful reader opening this box may pause at B cells suddenly "displaying fragments" of captured outside antigen to helper T cells — a mechanism not yet explained (it belongs to Chapter 4).
**Recommendation:** Add a short phrase noting that the B cell takes the captured antigen inside before displaying fragments of it on its surface, and link forward to Chapter 4.
**Suggested wording:** B cells whose receptors bind more tightly grab more antigen, take it inside, display more fragments of it on their surface to helper T cells ([Chapter 4](04-presentation.html)) and receive more survival signals; the rest die.

### C03-14 · low · sentence
**Where:** Shuffling the deck
**Quote:** "This junctional diversity falls at the center of the antigen-binding site, where it often makes the closest contact with the target."
**Problem:** "Diversity" is an abstract property rather than a physical surface of the protein, so it cannot literally "make the closest contact with the target." The sentence also jumps directly from DNA nucleotides in the previous sentence to the 3D protein binding site without noting that the junction encodes that piece of protein.
**Recommendation:** Make the piece of protein encoded by the junction the subject that sits at the center of the binding site and contacts the target.
**Suggested wording:** This extra variety — junctional diversity — shapes the center of the antigen-binding site, the part of the protein that often makes the closest contact with the target.

### C03-15 · low · consistency
**Where:** Clonal selection; Memory: why the second time is different
**Quote:** "Most of the new cells become effector cells. T cells kill infected cells or direct other immune cells (Chapter 5). B cells become plasma cells, which secrete large amounts of their antibody into the blood."
**Quote:** "These stay at rest until their target returns; then, if the standing antibody has not stopped it, they multiply into a fresh wave of plasma cells and effector cells."
**Problem:** In `Clonal selection`, "effector cells" is never explicitly defined (only illustrated) and plasma cells are grouped under it as the B-cell form. In `Memory`, "plasma cells and effector cells" treats the two as separate categories, leaving the reader briefly unsure whether plasma cells count as effector cells.
**Recommendation:** Add a brief gloss when first introducing effector cells ("the active cells that carry out the response") and specify "plasma cells and effector T cells" in `Memory`.
**Suggested wording:** These stay at rest until their target returns; then, if the standing antibody has not stopped it, they multiply into a fresh wave of plasma cells and effector T cells.

### C03-16 · low · order
**Where:** Memory: why the second time is different
**Quote:** "Some memory T cells stay in the tissue where the pathogen last entered, ready if it returns ."
**Quote:** "The strict checks on a naive cell guard against starting a response by mistake; a memory cell has already passed them once."
**Problem:** The paragraph is explaining why memory cells activate more easily and rely less on the confirming second signal, when the sentence about tissue-stationed memory T cells interrupts it, forcing the next sentence ("The strict checks on a naive cell...") to jump back to activation thresholds.
**Recommendation:** Move the sentence about memory T cells staying in the tissue to the end of the paragraph so the explanation of relaxed activation checks flows uninterrupted.

### C03-17 · low · narrative
**Where:** What T cells see
**Quote:** "T cells rearrange their receptor genes the same way and go through the same selection, expansion and memory, but their receptor recognizes a different kind of target."
**Problem:** Because the previous section (`The price of randomness`) focused on self-reactivity, tolerance, and cancer rather than B-cell mechanics, opening the closing section with "the same way" leaves the comparison dangling with no nearby antecedent and makes the transition feel abrupt.
**Recommendation:** Name B cells explicitly at the start of the sentence so the reader does not have to search two sections back for what "the same way" refers to.
**Suggested wording:** Like B cells, T cells rearrange their receptor genes by V(D)J recombination and go through clonal selection, expansion and memory, but their receptor recognizes a different kind of target.

### C03-18 · low · consistency
**Where:** A library with gaps, figure "How big is the library?" (Caption 3)
**Quote:** "Choosing one V, one D and one J for an antibody's heavy chain, and pairing it with a light chain built the same way, gives roughly 1.8 million combinations."
**Problem:** Saying "a light chain built the same way" immediately after "Choosing one V, one D and one J" lightly contradicts `Shuffling the deck`, which pointed out that light chains use V and J segments only (the reason the D in V(D)J is in parentheses).
**Recommendation:** Specify that the light chain is assembled from V and J segments so the caption stays consistent with the main text.
**Suggested wording:** Choosing one V, one D and one J for an antibody's heavy chain, and pairing it with a light chain built from V and J segments, gives roughly 1.8 million combinations.

## Verification

Each finding above was checked against the chapter's source by Claude (Fable 5.2), which also searched the earlier chapters and read the figure specifications that the reviewer could not see. A finding is **confirmed** when the problem exists as described, **partly** true when there is a real point that is overstated or misdescribed, and **rejected** when the claim is wrong about the text or conflicts with [STYLE.md](../STYLE.md). Severity is the checker's own: high means a first-time reader of the main text is likely to lose the thread, medium means friction, low means polish. "Fix it?" says whether the change is worth making; "Reviewer's fix" says whether the reviewer's recommendation or wording can be applied nearly as given. Line numbers are those of the draft. How the check was run, and the totals, are in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

Of 18 findings checked, 11 are confirmed, 7 partly true and 0 rejected.

| Finding | Verdict | Severity (Neon → checked) | Fix it? | Reviewer's fix |
|---|---|---|---|---|
| C03-01 | confirmed | high → medium | yes | usable |
| C03-02 | confirmed | high → medium | yes | usable |
| C03-03 | partly | high → low | yes | usable |
| C03-04 | partly | medium → low | yes | usable |
| C03-05 | partly | medium → low | yes | usable |
| C03-06 | confirmed | medium → medium | yes | usable |
| C03-07 | confirmed | medium → low | yes | usable |
| C03-08 | partly | medium → low | optional | needs rework |
| C03-09 | confirmed | medium → low | yes | usable |
| C03-10 | confirmed | medium → low | yes | usable |
| C03-11 | partly | medium → low | optional | needs rework |
| C03-12 | partly | medium → low | optional | usable |
| C03-13 | partly | low → low | optional | needs rework |
| C03-14 | confirmed | low → low | yes | usable |
| C03-15 | confirmed | low → low | yes | usable |
| C03-16 | confirmed | low → low | yes | usable |
| C03-17 | confirmed | low → low | optional | usable |
| C03-18 | confirmed | low → low | yes | usable |

- **C03-01.** Draft line 263 is as described: five sentences carry isotypes, the Ig expansion, 'subclass' (used in sentence 2, explained only by sentence 5), IgM and avidity, class switching and IgG's subclasses. IgA, IgE, IgD and the reason for switching appear only in the box (lines 281-285). The reader is slowed, not lost: line 261 says the Fc region sets the response. Split the paragraph; add a clause on why.
- **C03-02.** Line 177: 'except that' presents pre-existing variety as a difference from natural selection, where variation also precedes the selective pressure, so the contrast is false or at best unclear. It is one sentence and the thread survives. The rewrite fits before 'It has four stages.' New claims: natural selection acts on variation already present, and runs over generations.
- **C03-03.** The order complaint is overstated: the bullet at line 114 is headed 'The fit improves during an infection', which links it to the premise, and selection is already stated at line 29 and in the key idea. The Memory gap is real but small: 'higher-affinity antibodies' (line 233) is not tied to affinity maturation in the main text; only the box at line 287 links them. One clause suffices.
- **C03-04.** MHC is not new here: Chapter 2 introduces 'MHC class I molecules, which present fragments of the proteins a cell is making' (02-innate line 243). But no chapter searched spells MHC out (Chapter 10 not checked), so the parenthesis is worth adding, here or at Chapter 2's first use. RAG (line 51) and AID (box, line 277) are glossed as enzymes; expansions are optional. AID's full name includes 'cytidine'.
- **C03-05.** Box only: 'naive T cells' (line 121) and 'T-cell clones' (line 123) precede their definitions at lines 179 and 175, and α and β are never named as the receptor's two chains, though line 108 says it has two. 'Never-activated' at line 116 is a deliberate plain paraphrase, not a fault. Glossing naive and clone inside the box is the smaller fix; moving the definition leaves line 179 redundant.
- **C03-06.** Line 47 traces the heavy chain from the base of the stem to the tip of the arm, then says each chain 'begins' with its variable region. A reader places it at the stem until the sentence on the antigen-binding site corrects this. The later Fab and Fc passages build on this paragraph. The rewrite reverses the trace, adds no claim and fits.
- **C03-07.** Line 61: 'its joins together must change its length by a multiple of three' needs a second reading; 'together' means the joins taken as a whole, and no starting length has been given. Chapter 1 (01-cells line 283) already explained reading frames, so the idea is not lost. The rewrite is clear and adds no claim, but states the condition twice; once would do.
- **C03-08.** Line 59 is not a digression: it ends the counting sequence (segments, combinations, junctions, total) before 'The process is wasteful' turns to cost, and line 106 needs the 10¹⁵ figure. Moving it would separate the total from its derivation. What holds: one long sentence carries an early hint of somatic hypermutation and a study caveat that the box repeats. Shorten that sentence in place; keep reference 10.
- **C03-09.** Line 108: 'put a young adult's T cells at ... versions of one of the receptor's two protein chains' is clumsy, and 'no fewer than' duplicates 'a lower bound'. Caption 6 (line 161) and the takeaway (line 385) say 'T-cell receptors' where the text counts one chain, with no bridge. The rewrite supplies the bridge and adds no claim; trim its own doubling, 'a lower bound of at least'.
- **C03-10.** Line 237 is a two-sentence paragraph: a general claim, then only flu's changing surface, already given at line 23. The other cause, antibody levels that wane at different rates, is only in the box at line 240. Nothing later depends on it, so the cost is an abrupt stub. The rewrite uses the box's facts; replace 'dropping over a decade or two' with the box's eleven-year half-life.
- **C03-11.** Both figures are as quoted (lines 229, 246), yet the text holds both halves of the explanation: line 229 says plasma cells keep secreting antibody for decades, and the box says borrowed antibodies bypass the recipient's own lymphocytes. Only the explicit contrast is missing, inside a box. The rewrite adds a claim (antibody molecules break down in weeks) and ties the molecules' half-life to the absence of plasma cells.
- **C03-12.** Box only (lines 66-72). 'Locus' is unglossed and appears in no earlier chapter; 'chromosomes' is the guide's first use, with only a hover definition. Paragraph 2 is dense, but every name is glossed where it appears and the box is optional, so 'overloaded' is overstated. Glossing locus and splitting the paragraph are fine; dropping the CDR1/CDR2 aside removes a fact, which STYLE's editing rules discourage.
- **C03-13.** Box only (line 277). The step is new to the reader, but the sentence explains itself and line 179 has already said B cells get their second signal from helper T cells. A short clarification is harmless. The rewrite uses 'grab', which STYLE lists as a word to avoid (bind, capture), and the mechanism is explained in Chapter 5 (05-t-cells line 193), not Chapter 4.
- **C03-14.** Line 55: the abstract noun 'diversity' is made to sit at the center of the binding site and to contact the target, and the sentence passes from nucleotides to protein without a link. The rewrite keeps the term, names the protein and adds no claim. Polish.
- **C03-15.** Line 183 introduces effector cells under 'Action' by example only, with plasma cells as the B-cell case; line 229 then writes 'plasma cells and effector cells' as if the two were separate, against the chapter's own glossary entry. 'Effector T cells' at line 229 resolves it and adds no claim. The short gloss at line 183 is optional.
- **C03-16.** Line 231: the sentence on memory T cells that stay in tissue sits between the evidence for easier activation and the closing sentence about a naive cell's checks, which refers back across it. Moving it to the end of the paragraph breaks nothing and matches the takeaway's order (more cells, easier to activate, some stationed in tissue).
- **C03-17.** Line 353: 'the same way' has no antecedent in the preceding section, which is about tolerance; the reader must supply B cells. Minor, since line 59 already said T-cell receptors are built the same way and the next sentence names antibodies. The rewrite names B cells and the processes, adds no claim and fits.
- **C03-18.** Caption 3 of 'How big is the library?' (line 158) says the light chain is 'built the same way' straight after 'one V, one D and one J', which reads as if it had a D. The main text (line 53) and caption 6 of 'Shuffle the deck' (line 96) both add 'from V and J'. The rewrite matches them; step captions are reader-facing and may be edited.

### On the assessment

The first two priorities hold, though as medium rather than high: the antibody-class paragraph (line 263) is overloaded, and 'except that' at line 177 draws a false contrast. The third is half right: the Memory sentence needs one clause, but MHC was introduced in Chapter 2 and only its expansion is missing. Clarity 4 and register 4 are fair; 3 for terms and 3 for order are too harsh, since every term or order finding that survived checking is low severity and several are confined to boxes; 4 each fits.

## Edit

The chapter was edited from the findings above as the Verification section ruled on them: 14 applied, 2 applied another way, 2 left as they were. The edit was then checked against the chapter's earlier text for added, lost or altered facts, read against the other chapters, and compared with the earlier text by blind judges. How that was done, and the result, is in [PROSE-REVIEW-NEON.md](../aggregate/PROSE-REVIEW-NEON.md).

| Finding | Outcome | What changed |
|---|---|---|
| C03-01 | applied | Split the classes paragraph in two: class functions listed (IgG, IgA, IgE, IgD, from the box, [^33]); switching's purpose stated; subclass glossed before use. Takeaway adds 'and with it their functions'. |
| C03-02 | applied | Clonal selection: 'Like natural selection, the process acts on variety that already exists before the pathogen appears, but on a timescale of days.' |
| C03-03 | applied | Memory: higher affinity moved to its own sentence, tied to memory B cells selected during the first response's affinity maturation [^21] (box's claim). Bullet left. |
| C03-04 | left as it was | MHC expansion withheld per arc item 1. RAG and AID expansions are stated nowhere in the guide, so adding them would be new facts. |
| C03-05 | applied | Counting box: 'In most T cells, the receptor's two chains are called α and β'; glosses naive T cells and T-cell clones in place. Main-text 'never-activated' kept. |
| C03-06 | applied | Heavy chain now traced from arm tip to stem base; 'At the tip of the arm, each chain begins with a variable region'. |
| C03-07 | applied | Reading-frame sentence: 'across all its joins, the nucleotides added minus those trimmed must come to a multiple of three'; condition stated once. |
| C03-08 | applied another way | Shortened the hint in place: 'after assembling them' became 'once activated'. Random-pairing caveat kept in the main text (fact check), also added to the box. |
| C03-09 | applied | Library sentence: 'concluded that a young adult's T cells carry at least 10⁸ versions of one chain, and so at least as many receptors'; doubling removed. |
| C03-10 | applied | Durability paragraph adds the box's half-lives, hedged as one study's estimates: tetanus vaccine antibodies about 11 years vs over 200 for measles [^18]; flu then a second cause. |
| C03-11 | left as it was | The clause added a cause the guide never gives (fact check); reverted. The contrast can't be made without a new cause. |
| C03-12 | applied | Inside-the-cut box: glossed locus and chromosomes (from glossary), split paragraph 2 before CDR3; CDR1/CDR2 aside kept, per the note. |
| C03-13 | applied another way | Germinal-center box: 'capture more antigen, internalize it, display more fragments… ([Chapter 5])'; avoided 'grab'; pointer to Chapter 5, which explains it. |
| C03-14 | applied | Junctional diversity now 'shapes the stretch of protein that the junction encodes, which lies at the center of the antigen-binding site'. |
| C03-15 | applied | Memory: 'plasma cells and effector T cells'; Action stage glosses effector cells as 'the activated cells that carry out the response'. |
| C03-16 | applied | Moved the tissue-resident memory T-cell sentence to the end of its paragraph, after the naive-cell checks sentence. |
| C03-17 | applied | What T cells see opens 'Like B cells, T cells rearrange their receptor genes by V(D)J recombination and go through clonal selection, expansion and memory'. |
| C03-18 | applied | ch03-numbers caption 3: light chain 'built from one V and one J' instead of 'built the same way'. |

Changes that involve other chapters, from the arc review ([arc-prose.md](arc-prose.md)) and the supervisor's instructions:

- **1** (applied). MHC not spelled out in this chapter.
- **2** (applied). Subclass pointer now '(a box in [Chapter 8](08-checkpoints.html) gives examples)'; Chapter 9 dropped; the subclass fact kept.
