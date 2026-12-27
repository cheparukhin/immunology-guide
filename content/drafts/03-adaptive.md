---
id: 03-adaptive
title: Adaptive Immunity
subtitle: Your genes cannot anticipate tomorrow's pathogens, so your body makes millions of random receptors in advance and multiplies the cells whose receptors fit.
part: I
reading_time: 27
hero: ch03-hero
hero_stage: focus
---

Through the 1910s and 1920s, first in Vienna and later at the Rockefeller Institute in New York, the physician Karl Landsteiner made small chemical groups in the laboratory, attached them to proteins and injected them into animals. No animal had ever encountered these molecules, so evolution could not have prepared the immune system for them.

The animals made {{antibody|antibodies}} against them anyway: Y-shaped proteins that bound the new chemicals and little else. In one 1928 experiment, the antibodies even distinguished the left- and right-handed forms of a molecule, two versions that are mirror images of each other [^1].

In 2020 a coronavirus new to every human immune system repeated the test worldwide. In one early study of 285 people hospitalized with COVID-19, everyone tested 17 to 19 days after falling ill had antibodies against the virus [^2].

**How can a body make a precise fit for a shape it has never seen, one that may not have existed when its genome evolved?** Its immune cells do it by cutting and rejoining pieces of their own DNA in random combinations.

## The impossible problem

{{innate-immunity|Innate immunity}} ([Chapter 2](02-innate.html)) relies on receptors encoded directly in your genes, which recognize broad molecular signatures that {{pathogen|pathogens}} find hard to change. These receptors cannot tell one strain of flu from another, and they do not learn.

Recognizing a *particular* virus takes a receptor that fits *its* surface, and that surface keeps changing: microbes can alter their coats within months, while the human genome changes only over many generations. Flu changes its surface so steadily that its vaccine is updated every year [^3].

There is also a numbers problem. With one gene per receptor, recognizing millions of shapes would take millions of genes, but the genome contains fewer than 20,000 protein-coding genes, which must cover everything from hemoglobin to hair [^4].

For decades the leading explanation was that the invader *shapes* the antibody. In 1940 the chemist Linus Pauling proposed that a newly made antibody folds around the foreign molecule and sets in the matching shape [^5]. The theory was wrong.

In fact the body makes an enormous collection of different receptors *in advance*, at random, and an arriving pathogen instructs nothing: it *selects* the few cells whose receptors happen to fit. This is {{adaptive-immunity|adaptive immunity}}: the branch of the immune system that answers each invader with receptors that match it, and remembers it afterward.

## Two kinds of lymphocyte

Adaptive immunity depends on two kinds of {{lymphocyte|lymphocytes}}, small white blood cells that travel in blood and lymph and gather in the {{lymph-node|lymph nodes}} and {{spleen|spleen}}. (The NK cells of [Chapter 2](02-innate.html) are innate lymphocytes.)

{{t-cell|T cells}} are named for the {{thymus|thymus}}, the small organ behind the breastbone where they mature. {{b-cell|B cells}} were named for the bursa of Fabricius, an organ in birds where they were first found; in people they mature in the {{bone-marrow|bone marrow}}, which happens to start with B as well.

Each B cell carries many copies of a {{bcr|B-cell receptor}}, which is an antibody anchored to the cell. B cells recognize intact shapes, such as a patch on a virus coat or one of Landsteiner's chemicals, and once activated they secrete free copies of that antibody in large quantities.

Each T cell carries many copies of a {{tcr|T-cell receptor}}, which never leaves the cell. Of the two main kinds from [Chapter 1](01-cells.html), {{cd8-t-cell|killer T cells}} destroy infected cells and {{cd4-t-cell|helper T cells}} coordinate other immune cells. Unlike a B-cell receptor, a T-cell receptor recognizes short fragments of proteins, called {{peptide|peptides}}, that cells display on their surface in {{mhc|MHC molecules}}, such as the class I "shop window" of Chapter 2.

Anything a B- or T-cell receptor can recognize is an {{antigen|antigen}}; the exact patch it binds (on a protein, often a dozen or so amino acids) is an {{epitope|epitope}}.

**As a rule, each lymphocyte carries just one kind of receptor**, so it recognizes a narrow range of epitopes and ignores nearly everything else.

## Shuffling the deck

An antibody is a Y-shaped protein made of four chains: two identical long {{heavy-chain|heavy chains}}, each running from the tip of one arm to the base of the stem, and two identical short {{light-chain|light chains}}, one alongside the heavy chain in each arm. At the tip of the arm, each chain begins with a **{{variable-region|variable region}}**, whose amino-acid sequence differs from one antibody to the next. The rest of the chain is its **{{constant-region|constant region}}**, which comes in only a few standard types. In each arm, the variable regions of one heavy and one light chain together form an antigen-binding site, the part that binds the target. Making a new antibody means making new variable regions.

In 1976 Nobumichi Hozumi and Susumu Tonegawa found that the DNA encoding the variable region of an antibody chain and the DNA encoding its constant region lie far apart in mouse embryo cells, but had been brought together in a tumor of antibody-secreting cells, where every cell makes the same antibody [^6]. Lymphocytes, it turned out, cut and rejoin their own DNA as they mature, a discovery that won Tonegawa the 1987 Nobel Prize.

For the variable region of the heavy chain, your DNA holds not one complete gene but rows of {{gene-segment|gene segments}}, alternative versions in three families: about 40 working **V** (variable) segments, 23 **D** (diversity) segments and 6 **J** (joining) segments [^7]. In each young B cell, a pair of enzymes, {{rag|RAG1 and RAG2}}, binds beside one D segment and one J segment and cuts the DNA at both; the stretch between them is removed, and the cell's DNA-repair enzymes join the cut ends. The same process then brings in one V, and the finished variable-region DNA ends up close to the constant-region DNA. This cutting and joining is called {{vdj-recombination|V(D)J recombination}}.

The choices alone give about 40 × 23 × 6 ≈ 5,500 different heavy chains. The light chain is assembled the same way from V and J segments only, which is why the D in V(D)J is in parentheses; with two types of light chain to draw on, that gives roughly 325 combinations. Pairing any heavy chain with any light chain gives nearly 2 million antibodies from fewer than 200 gene segments.

The joins are imprecise. At each junction between two segments, a few nucleotides (DNA letters) are trimmed from the cut ends, and an enzyme adds a few random nucleotides copied from no template, so the junction's sequence was not inherited [^8]. This {{junctional-diversity|junctional diversity}} shapes the stretch of protein that the junction encodes, which lies at the center of the antigen-binding site and often makes the closest contact with the target.

Each junction can come out in thousands of different ways, depending on how many nucleotides are trimmed and added, and which. A heavy chain has two junctions and a light chain one, so roughly a few thousand cubed, times 2 million segment combinations, gives a number with fifteen or more zeros.

A T-cell receptor has two protein chains, built the same way from their own segments, and the classic estimate is about 10¹⁵ possible T-cell receptors: a million billion [^9]. Antibodies can be more varied still, because B cells keep mutating their receptor genes once activated: one study sequenced antibody heavy-chain genes from the blood of ten people and, assuming each heavy chain pairs at random with a light chain, estimated the possible variety of their antibodies at 10¹⁶ to 10¹⁸ [^10].

The process is wasteful. A gene is read in three-nucleotide {{codon|codons}}, so after all the trimming and adding, the J segment must end up in step with the codons of the V segment, or the reading frame shifts: every later nucleotide is grouped into the wrong codons. Since trimming and adding are random, roughly two new genes in three end up shifted, and then encode no working protein. Each cell has two copies of these genes, one from each parent ([Chapter 1](01-cells.html)). A cell that fails on one copy tries again on the other; if it runs out of attempts, it dies.

Once a cell succeeds, it normally stops rearranging that chain, so every receptor it carries is identical. The change is permanent and passes to every descendant of the cell, which later allows a useful receptor to be multiplied. It never happens in eggs or sperm: you inherit the gene segments, not the finished receptors, so every person builds a personal set of receptors, a {{repertoire|repertoire}}, from scratch.

:::deep-dive Inside the cut
Each V, D and J segment is flanked by a short DNA signal called a recombination signal sequence: a 7-nucleotide motif and a 9-nucleotide motif separated by a spacer of either 12 or 23 nucleotides. RAG1 and RAG2 bring two signal sequences together and cut only a pair in which one has a 12-nucleotide spacer and the other a 23-nucleotide spacer, the "12/23 rule" [^8]. In the heavy-chain locus (the stretch of DNA that holds the heavy-chain gene segments), V and J segments both carry 23-nucleotide spacers while D segments carry 12-nucleotide ones, which is why a heavy chain cannot skip its D.

RAG cuts the DNA in a way that seals the cut end of each gene segment into a hairpin. Another enzyme, Artemis, then reopens the hairpin, often off-center, which can leave a few extra nucleotides that mirror the adjacent sequence (P nucleotides, for palindromic). The enzyme TdT (terminal deoxynucleotidyl transferase) adds nucleotides that are not copied from any template (N nucleotides), and non-homologous end joining, a general pathway that cells use to repair broken DNA, joins the pieces [^8].

The resulting junction encodes a loop called {{cdr3|CDR3}} (complementarity-determining region 3; CDR1 and CDR2 lie within the V segment itself), the most variable part of the receptor, which sits at the center of its antigen-binding site. The cut-out DNA between the segments, with its signal sequences joined neatly end to end, is usually lost from the cell.

The chemistry of the RAG cut resembles that of transposases, the enzymes that transposons ("jumping genes") use to move around genomes, and RAG proteins can move DNA in the same way in the test tube. Many researchers think the whole system began as a transposon that our distant ancestors domesticated [^8].

Deliberately breaking {{chromosome|chromosomes}}, the long DNA molecules into which a genome is divided, is risky. Mistakes in V(D)J recombination can place a cancer-promoting gene next to the strong DNA control regions that drive antibody production, and some lymphomas and leukemias carry chromosome rearrangements traced to such mistakes [^8].
:::

:::figure ch03-vdj
title: Shuffle the deck
goal: After using this, the reader understands that each developing B cell builds its receptor by picking one V, one D and one J segment at random and joining them with random edits at the seams; that this yields a practically unlimited variety from a few dozen pieces; that each cell ends up with one receptor, whose rearranged genes all its descendants inherit; and that many attempts fail.
kind: simulation
stage: focus
spec: |
  Drawn in Focus on the kit. Stage tags "Not to scale" and "Illustrative": the letters, the junctions and every count the simulation makes are invented by a simplified model. The figure owns the mechanism and the waste; ch03-numbers owns the magnitudes.

  THE DECK. One young B cell (pale: context) stays in view at every step, and its nucleus is magnified in a window holding one copy of its inherited heavy-chain DNA: one double helix, not to scale ("//" marks the long stretches not drawn), on which each of the 69 segments is one lens between two crossings of the strands, in its family's tone: V mauve, D olive, J indigo; C is a few turns of sand, plain DNA is stone. Letters added at a junction are orange, the colour of the receptor's binding sites. Segments a cell picks turn deep and are named ("D4 · J2", then "V7 · D4 · J2"); the rest stay pale. Each step magnifies a part of the strand in a window joined to it.

  STEPS. 1: the whole locus, groups counted ("≈40 V segments", "23 D", "6 J", "C"), and below it one segment of each family and C, each boxed on the strand and enlarged in a window of its own ("One heavy-chain gene takes one of each"). 2: D and J magnified. Before: the strand looped, its two cut points held side by side in the RAG enzyme (slate blue, two black cut marks). After: the loop closed into a circle of its own ("Cut out and lost", its segments counted) and D joined to J, repair enzymes (pale stone) round the join; the strand above closes the same gap. 3: the D–J junction letter by letter: the helix untwists into a ladder with a letter on every rung, the cut ends as inherited over the joined sequence; trimmed rungs fall out and pale, and orange ones with nothing above them fill the gap ("Added at random · copied from no template"); the junction's tally (trimmed, added, net). 4: V magnified, the same loop, cut and join bringing one V to D–J, with the V–D junction's letters and tally in a small ladder. 5: the joined gene as a ladder, read in threes from its start (thin brackets under it) against J's own frame (heavy indigo brackets over J). On the first copy the triplets miss J's frame by one letter (✕ "Out of frame · no working protein"); the cell moves to the copy from its other parent, whose D–J join was made already and whose V join is new, and its triplets fall on J's frame (✓ "In frame · the gene can be read"). Each copy's sum shows that frame depends on both junctions together. Note: "Simplified: in frame is needed but not always enough (a junction can also make a stop signal). Every segment drawn here has a length divisible by three; real D segments vary." A cell whose copies both fail dies (an apoptotic body: "The cell dies · both copies failed"). 6: the cell gains its receptor, many copies, each arm's orange tip hollowed to one shape ("B cell with its receptor"), one of them magnified (`bcr`: binding site, heavy chain, light chain, Igα / Igβ); the two new genes as stretches of helix, the light chain "one V, one J" and "≈325 choices" (note: "Simplified: here the light chain always works"); and its descendants: the cell dividing, then two daughters, then four, each with the same receptor.

  FREE PLAY. "Build a B cell" plays the steps; after step 6 it gives way to "Build another" (a fresh random cell, replayed in about 3 s), "Same segments, new junctions" (the last working cell's V, D and J with new junction letters: a different receptor, or, about 4 times in 9, both copies out of frame, said on stage), "Build 100" (after three builds) and "Reset". The end state of every build (step 6, or step 5 for a cell that died) shows "Cells built: n", "Different receptors: n" (whole sequences compared; a repeat could show, never forced), "Failed: n", "Heavy-chain choices: ≈40 × 23 × 6 = 5,520", the link "How big is the library? ↓" to ch03-numbers, and the library: a tray with a dot for every place and one mark per cell in build order, either a small B cell bearing its receptor's sign (a head whose hollow comes from the V segment, over five bars from the junction letters) or a small grey dying cell; the key above the tray explains both, and the last mark is ringed. Past the tray's capacity, "+n earlier not shown". The simulation is seeded, so the same clicks give the same cells; Reset restores the start. Every part is named on hover, tap or keyboard.

  LAYOUTS. Desktop: the cell on the left, the strand's window beside it, the step's window below; at step 6 the two genes take the strand's window, with receptor, descendants and library in a row under it. Phone: one column, the strand in rows tied end to start (its V segments named in steps 1 to 3), "before" over "after", each joined gene in two rows; for a cell that died, with the library below, the first copy shrinks to one line above the second.

  SIMPLIFICATIONS: segments are picked with equal chances (real use is uneven); 0–4 letters are trimmed from each cut end and 0–6 added; frame is judged only by the net change in length, which works because every drawn segment has a length divisible by three (real D segments run from 11 to 37 nucleotides, most of them not divisible by three); a junction can also make a stop signal, and some V segments are pseudogenes; the light chain always works here (a real one can fail too, and the cell then tries its other light-chain genes); the 4-in-9 failure rate is the model's, never shown as a measured rate.
steps:
  1. Every young B cell starts with the same inherited DNA: rows of alternative V, D and J gene segments, far more pieces than one receptor needs.
  2. The RAG enzymes pick one D and one J at random and cut out the DNA between them; DNA-repair enzymes join the ends. The removed DNA can never be put back; it is lost as the cell divides.
  3. At the junction, a few nucleotides (DNA letters) are trimmed away and a few random ones are added, copied from no template. The junction's sequence was not inherited.
  4. The same cut, trim and add brings in one V segment. The cell now has a heavy-chain gene that has probably never existed before.
  5. About two out of three new genes are thrown out of their three-nucleotide reading frame. The cell then tries again on the copy it inherited from its other parent; if that fails too, it dies.
  6. A successful cell builds its light chain the same way, from one V and one J, and displays many copies of a single receptor. Every cell it gives rise to inherits its two rearranged genes.
alt: An animated diagram of an antibody gene being assembled inside one young B cell. From rows of about 40 V, 23 D and 6 J gene segments, enzymes pick one of each and cut out the DNA in between, DNA-repair enzymes join the pieces, and at each junction a few nucleotides are trimmed and random ones added. Many new genes fail because they disrupt the reading frame, so the cell tries its other parental copy and dies if both fail. Each successful B cell ends up with one receptor, and a growing library of simulated cells shows that nearly every receptor comes out different, while a visible share of cells fail.
:::

:::key-idea
The immune system does not design receptors for the threats it meets. It generates a vast library of random receptors in advance, one kind per lymphocyte, and multiplies the cells whose receptors turn out to fit.
:::

## A library with gaps

The result is a library of receptors, each made at random and carried by its own lymphocyte, but it is far from infinite. An adult has a few hundred billion T cells, and one T cell for each of 10¹⁵ possible receptors would weigh hundreds of kilograms [^9].

So each person carries a random sample. By sequencing receptor genes from blood and estimating statistically how many versions went unseen, researchers concluded that a young adult's T cells carry at least 100 million (10⁸) different versions of one of the receptor's two protein chains, and so at least as many different receptors [^11]. One mathematical model puts the true number of distinct receptors nearer 10 billion (10¹⁰) [^9]. Either figure is a small fraction of what is possible, and no two people carry the same collection.

A sample can still cover the range of infections a person meets, for three reasons.

- **Each receptor fits many targets.** Recognition is a matter of degree, the {{cross-reactivity|cross-reactivity}} of [Chapter 1](01-cells.html). One T-cell receptor studied in detail was estimated to respond to more than a million different protein fragments, strongly to a few and weakly to most. Ten-amino-acid fragments built from 20 kinds of amino acid come in 20¹⁰ (about ten trillion) versions, though, so even this receptor responds to only about one in ten million of them [^12].
- **Each pathogen offers many targets.** A virus is coated in proteins, each with many patches, and the immune system needs to match only some of them.
- **The fit improves during an infection.** Activated B cells introduce small random mutations into the DNA encoding their variable regions, a process called {{somatic-hypermutation|somatic hypermutation}}, and the daughter cells whose antibodies bind more tightly are selected (T-cell receptors are fixed once made). The invader still instructs nothing; it only selects. The resulting rise in binding strength is called {{affinity-maturation|affinity maturation}}.

The cost of sampling is that the cells matching any one target are rare. In mice, only about 1 in 200,000 never-activated killer T cells recognized one particular viral fragment: roughly 100 to 200 cells in the whole animal, carrying a variety of different receptors that all fit [^13][^14].

:::deep-dive Counting the library
A person's receptor genes can be sequenced only from a blood sample, so researchers estimate how many receptors went unseen with "missing species" statistics borrowed from ecologists counting rare animals.

In most T cells, the receptor's two chains are called α and β. Using these methods, Qi and colleagues estimated a minimum of about 100 million distinct T-cell receptor β chains in young adults' naive T cells, those that have never met their target. Healthy elderly people had only two- to five-fold fewer, although the thymus shrinks with age [^11]. Because every β chain can pair with different α chains, the number of complete receptors is higher still.

Lythe and colleagues modeled how T-cell clones, families of cells that descend from one ancestor and share its receptor, arise in the thymus and slowly die out. They estimated that a human body may hold about one distinct receptor for every ten naive T cells, on the order of 10¹⁰, with an average clone of around ten cells over its lifetime [^9]. That is one model's result, higher than every sequencing-based estimate. The figures of 10⁷ to 10⁸ quoted in many textbooks are best read as sequencing-based minimums.

For antibodies, Briney and colleagues sequenced almost 3 billion antibody heavy-chain genes from ten people. Each person's repertoire was largely unique, yet a small set of near-identical heavy chains, with the same gene segments and junctions, turned up in everyone. Their 10¹⁶ to 10¹⁸ figure is an estimate of the possible variety across the whole group, including changes B cells make after selection; the light chains' contribution was estimated from a separate, smaller set of paired sequences, assuming each heavy chain pairs at random with a light chain [^10]. They also noted that the total information in all the rearranged receptor genes of one person exceeds the size of the human genome by more than four orders of magnitude [^10].

The receptor that recognized more than a million fragments, studied by Wooldridge and colleagues, came from a person with type 1 diabetes. One of the peptides it recognized, differing from the natural target at 7 of 10 positions, stimulated the cell more than 100 times more strongly than the natural target did [^12]. So the receptor that responds to an infection is probably the best fit available in your library, rarely the best possible one. The same flexibility helps explain how a receptor raised against a microbe can occasionally attack the body's own tissue.
:::

:::figure ch03-numbers
title: How big is the library?
goal: After using this, the reader grasps the orders of magnitude involved: a few dozen gene segments, about 2 million segment combinations, around 10¹⁵ possible receptors, far more than the body has cells, so each person carries a random sample of at least 10⁸ receptors.
kind: chart
stage: focus
spec: |
  Drawn in Focus as a chart on the plate. It owns the orders of magnitude.
  PURPOSE: make huge numbers intuitive with a single vertical logarithmic ladder revealed step by step.

  LAYOUT: the axis is drawn as a ladder on the left, two rails with a hairline rung at every power of ten, labeled from 10⁰ at the bottom to 10¹⁶ at the top (10³, 10⁶, 10⁹, 10¹², 10¹⁵ also in words: "thousand", "million", "billion", "trillion", "quadrillion"). The finding of each step stands top left, with the unit note under it: "Each rung is 10 times the one below." Each data point is a heavy bar across the ladder at its value, with a small drawing of what is counted and a line to the right; its value and label hang under that line. Unrevealed values are invisible. The current one is the subject (dark blue, heaviest); earlier ones recede to grey, except value 4, which steps 5 and 6 compare theirs with. The whole ladder fits at every width, phone included.
  The small drawings carry the switch from antibody numbers to T-cell numbers, with no legend: V, D and J segments as rods in ch03-vdj's tones; a stretch of DNA; an antibody; receptor heads of different shapes; T cells.

  VALUES (value · label · drawing · source):
  1. ~70 · "V, D and J segments for an antibody heavy chain (≈40 + 23 + 6)" · V, D and J rods · [IMGT]
  2. <20,000 (drawn at 2 × 10⁴ with a "<" mark) · "protein-coding genes in your whole genome" · a stretch of DNA · [Amaral 2023]
  3. ~1.8 × 10⁶ · "heavy × light chain combinations from segment choice alone (calculated)" · an antibody · [IMGT, calculation]
  4. ~10¹⁵ · "possible T-cell receptors (classic estimate)" · receptor heads · [Lythe 2016]. At step 4 an arrow climbs the ladder from value 3 and stops short of value 4: "random junctions multiply segment choice many times over" (it does not present 10¹⁵ as a product of value 3).
  5. ~4 × 10¹¹ · "T cells in an adult body" · three T cells · [Lythe 2016]; at step 5 a two-headed arrow from this value to value 4: "over 2,000 times more" and "One T cell for each possible receptor would weigh hundreds of kilograms."
  6. ≥10⁸ · "different T-cell receptor chains in a young adult (sequencing-based estimate; a minimum)" · one T cell with its receptors · [Qi 2014]. From this value a dashed line climbs to a dashed rung at 10¹⁰: "distinct receptors: one model's estimate" · [Lythe 2016].
  At step 6 a flat band fills the ladder and the ground beside it from value 6 (10⁸) to value 4 (10¹⁵), named "The gap: possible vs. present".

  CONTROLS: "Next" / "Back" buttons and a step-dot indicator (6 steps). Keyboard arrows also advance. Every revealed value is a row: a hover previews it, a tap, click or Enter pins it. Its details and full source citation stand in the plate's right column on desktop (the current step's value until one is chosen, its line running on to the column), with what it counts drawn large under them: the 69 segments in their three families, a stretch of DNA, an antibody with its chains' choices (5,520 and ≈325), fourteen possible receptors, killer and helper T cells, three T cells with three different receptors. On narrower layouts the details open in an info card (ctx.ui.infoCard) under the stage. The source line at the foot links each source: "Sources: IMGT; Amaral 2023; Qi 2014; Lythe 2016. Tap a bar to see where its number comes from."

  MOBILE: the whole ladder in portrait; labels follow their values and wrap; the info card appears under the stage.
  REDUCED MOTION: values simply appear.
steps:
  1. For an antibody's heavy chain, your genome holds about 40 V, 23 D and 6 J segments: around 70 pieces. On this scale, each step up is ten times the one below.
  2. Your whole genome has fewer than 20,000 protein-coding genes. Giving every possible receptor its own gene was never an option.
  3. Choosing one V, one D and one J for an antibody's heavy chain, and pairing it with a light chain built from one V and one J, gives roughly 1.8 million combinations.
  4. Nucleotides trimmed and added at random at the junctions multiply that many times over. T cells build their receptors the same way, and the classic estimate is about 10¹⁵ possible T-cell receptors: a million billion.
  5. No body could hold them all: an adult has a few hundred billion T cells; 10¹⁵ is over 2,000 times more, and that many T cells would weigh hundreds of kilograms.
  6. So each person carries a random sample: at least 100 million different T-cell receptors by sequencing-based estimates, which are minimums, and perhaps ten billion by one model. It works because each receptor can recognize many related targets.
data: |
  Heavy-chain segments, functional, human (per haploid genome): IGHV 38–46 (varies by person), IGHD 23, IGHJ 6 — IMGT Repertoire, human IGH locus description (imgt.org, accessed Oct 2026).
  Light-chain segments: IGKV 31–36, IGKJ 5; IGLV 29–33, IGLJ 4–5 — IMGT Repertoire, human IGK and IGL locus descriptions.
  Combinations (calculation): heavy 40 × 23 × 6 = 5,520; light κ ≈ 35 × 5 = 175 plus λ ≈ 30 × 5 = 150, total ≈ 325; 5,520 × 325 ≈ 1.8 × 10⁶.
  Protein-coding genes: "fewer than 20,000" — Amaral P et al., Nature 2023;622:41–47.
  Naive TCRβ diversity ≥1 × 10⁸ unique sequences in young adults (statistical lower bound from sequencing, not a count) — Qi Q et al., PNAS 2014;111:13139–13144.
  Total T cells ≈ 4 × 10¹¹; possible TCRs ≈ 10¹⁵; 10¹⁵ T cells ≈ 500 kg; model estimate of distinct clonotypes ≈ 10¹⁰ (≈9% of naive CD4 T cells, a model result above all sequencing-based estimates) — Lythe G et al., J Theor Biol 2016;389:214–224. (Chapter 1's census gives ≈4.7 × 10¹¹ T cells from Sender et al. 2023; both fit "a few hundred billion". It weighs them at ≈100 g, which makes 10¹⁵ T cells ≈ 200 kg; the figure and the text say "hundreds of kilograms", which fits both sources.)
  Ratio: 10¹⁵ / 4–4.7 × 10¹¹ ≈ 2,100–2,500 ("over 2,000 times").
alt: A vertical logarithmic ladder comparing numbers. About 70 gene segments for an antibody heavy chain and fewer than 20,000 genes in the genome sit at the bottom, followed by about 1.8 million segment combinations. Higher up, an adult's few hundred billion T cells sit far below the roughly 10¹⁵ possible T-cell receptors (one T cell for each would weigh hundreds of kilograms). Each person's actual library, at least 100 million different T-cell receptors by sequencing-based estimates and perhaps ten billion by one model, is a small sample of what is possible.
:::

## Clonal selection

In 1957 the Australian virologist Frank Macfarlane Burnet, building on an idea from the immunologist Niels Jerne, set out this selection theory in a short paper [^15]. If every lymphocyte carries a different, ready-made receptor, an invader need not teach the immune system anything; the cells that already fit it are selected and multiply. Burnet called this {{clonal-selection|clonal selection}}. A {{clone|clone}} here is a family of cells descended from one ancestor, all inheriting its receptor.

Like natural selection, the process acts on variety that already exists before the pathogen appears, but on a timescale of days. It has four stages.

**Selection.** {{naive-lymphocyte|Naive lymphocytes}}, which have never met their target, circulate constantly through the lymph nodes. During an infection, pieces of the microbe arrive there, carried in with the lymph or by {{dendritic-cell|dendritic cells}} ([Chapter 2](02-innate.html)). A lymphocyte whose receptor binds those pieces firmly enough, and which gets a second signal confirming that the threat is real, activates. For a T cell, the dendritic cell supplies that signal (the two-factor authentication of [Chapter 4](04-presentation.html)); most B cells get theirs from a helper T cell ([Chapter 5](05-t-cells.html)).

**Expansion.** The activated cell divides, and its daughters divide, many times over. This is {{clonal-expansion|clonal expansion}}. In mice infected with a virus, the 100 to 200 killer T cells that recognized one viral fragment divided more than 14 times in a week, together reaching about 10 million cells, or tens of thousands of descendants for every starting cell [^13].

**Action.** Most of the new cells become {{effector-cell|effector cells}}, the activated cells that carry out the response. T cells kill infected cells or direct other immune cells (Chapter 5). B cells become {{plasma-cell|plasma cells}}, which secrete large amounts of their antibody into the blood.

**Contraction and memory.** Once the infection is cleared, most of the expanded population, about 95% of it in the same mouse study, dies by programmed cell death, or {{apoptosis|apoptosis}}. The surviving 5% became {{memory-cell|memory cells}}, about 500,000 of them, more than 1,000 times as many as the matching cells the mouse started with [^13].

All this takes time: a first adaptive response needs one to two weeks to reach full strength [^13][^16], and in the meantime the innate immune system has to contain the infection.

:::figure ch03-clonal-selection
title: Select, copy, remember
goal: After using this, the reader understands that an antigen selects the rare lymphocytes whose pre-made receptors fit it; that those cells multiply enormously, then mostly die, leaving a much larger pool of memory cells; that a second exposure to the same germ produces a faster, bigger response; and that a different germ starts from scratch.
kind: stepper
stage: focus
spec: |
  Drawn in Focus on the kit: one lymph node seen whole, a magnifier joined to it that stages each step's mechanism, the pathogen's card and one chart. Stage tags "Illustrative" and "Time compressed"; an in-stage clock ("Before infection", "Day n", "Months later · Day n", "Pathogen B · Day n") that never runs back within an exposure.

  LAYOUTS. Desktop: the node large on the left; on the right the card, the magnifier and the chart, from the top. Tablet and phone: card, node, magnifier, chart. At the foot a "Real sizes" strip: antibody ~15 nm, virus ~100 nm, bacterium 1–2 µm, body cell 10–20 µm.

  FIELD. The node (capsule, five sand-coloured follicles, the pale blue T-cell zone with its mesh of fibres, the medulla by the hilum on the right; "Lymph node"), its naive B cells a crowd in the follicles (180; 120 on phones). A clone grows inside its own follicle, which swells round it and pushes the resting cells to its rim, then shrinks again. Nothing drifts. The selected cells with their receptors, helper T cells, a dendritic cell, the pathogens, plasma cells and memory cells are drawn over the crowd. No label sits on a cell or the capsule.

  CLONE SHAPES: each arm of a receptor ends in an orange tip whose hollow is cut to one shape; a pathogen's piece is a red knob of one shape on its own small head. The shapes are the kit's clone keys, uneven knobs and pockets. A piece enters only a hollow of its own shape, and a cell that does not fit always faces a piece its socket plainly cannot take. Virus A carries narrow, wide and round pieces (finger, slab, bulb); bacterium B (a green rod) two-lobed and pointed ones (twin, bell). Name cards call a clone by its socket ("The clone with the narrow socket").

  CARD. The pathogen with its pieces ("3 different pieces"), and how many drawn cells fit it, counted live ("N cells drawn fit it"), the demo beside the real: "at the start: 1 of 180 naive cells per piece · in a body: roughly 1 in 100,000 per piece" (both per piece, as the measured frequency is per fragment; 1 of 120 on phones); the second time "at the start: 18 memory cells · the first time: 3". Before infection there is no card.

  STEPS. 1 Before infection: in the magnifier, five naive B cells, each with a receptor of a different shape, round an empty centre ("One kind of receptor · per cell, made at random"; "no pathogen yet"; "Receptors drawn far larger than life"; "5 kinds drawn; a body has over 100 million"). 2 Days 0–3: virus A drifts in under the capsule and one particle rides a dendritic cell into the T-cell zone; three cells in three follicles fit, each a different piece, each with a helper T cell pressed against it, ligands across the contact (the second signal); in the magnifier the virus rises in, three cells hold on to it (✓) and two let go (✕) ("1 cell drawn per piece; in a body, many different cells fit each one"). 3 Days 3–8: the three divide into three clones of 120 drawn cells, each with its founder drawn large among its daughters, a few cells still dividing; in the magnifier a lineage tree, 1 → 32 (1 → 16 on phones), every daughter carrying the founder's receptor ("Every daughter inherits the founder’s receptor (fine-tuned later)"; "5 rounds drawn · in the mouse study, more than 14 in a week"; the tree's name card adds that B cells later fine-tune the fit by mutation (affinity maturation)). 4 Days 8–14: plasma cells gather in the medulla by the hilum and two leave through it ("some leave for the bone marrow"); the virus is cleared from the field; in the magnifier a plasma cell's antibodies, whose two tips have the same shape ("two arms, each the same socket, set free"), sit only on pieces of that shape. 5 Days 14–30: about 95% of each clone dies (each dying cell shrinks to a faint apoptotic body, which macrophages clear, so by day 30 the field shows none of the clone but its memory cells) and six memory cells per clone remain (a pale ring round each, one receptor of the clone on it); in the magnifier a dot tally counts 120 → 6 per clone, over the "18 memory cells" and the "3 at the start", drawn. 6 Months later, days 0–5: virus A again; antibody already in the blood binds its pieces at once and every memory cell shown fits; the clones regrow from the memory cells, sooner and faster, and by day 5 outnumber the first clones at day 8 ("Memory cells · 18 at the start; 27 after this response"). 7 Bacterium B, days 0–8: its pieces fit no memory cell (A's 27, pale: "no match: they stay at rest"); its two naive matches start two clones in the two other follicles, as slowly as the first time ("Two new clones · each from one matching naive cell"; the card: "at the start: 2 naive cells, 1 of 180 per piece").

  CHART. Steps 1–5: "Killer T cells in mice (measured)", headed by a blue T cell and a mouse, "every cell that fits one viral fragment · log scale": ≈150 → ≈10 million by day 8 → ≈500,000 memory by day 30, drawn only up to the day's playhead (before infection, the axes and the starting ≈150 alone). The time axis is 14 days long until the clock passes day 14, then ends at the clock's day. Steps 6–7: "Pathogen and antibody · Illustrative, not measured", a pathogen lane (dashed: red for virus A, green for bacterium B, each named in the key) and an antibody-in-the-blood lane in windows of days 0–30: "First time: A" (faint), "A again" and, at step 7, "New: B", with a red band "enough to make you ill" across the pathogen lane. The second time the antibody starts above zero and peaks higher, and the virus stays under the band; B repeats the slow first curve ("slow again").

  NOTES, each by its picture at every width. Field: "The field shows B cells, which make antibodies; its cell counts are illustrative." Chart, steps 1–5: "The measured count is of killer T cells in mice (Blattman et al. 2002), which expand similarly." Chart, steps 6–7: "The pathogen-and-antibody chart is stylized; antibody timing from human vaccine data (Pollard & Bijker 2021)."

  CONTROLS. ctx.ui.stepper, seven steps in three phases (First exposure 1–5 · Pathogen A again 6 · A new pathogen 7): Back / Next, dots, arrows, Play all. Every cell, piece, receptor, chart line and the band is named on hover, tap or keyboard. Reduced motion lands on each step's end state.

  Simplifications: five shapes for millions of receptors; one cell drawn per piece (the measured 150 are many clones); 120 drawn cells per clone; receptors and virions drawn far larger than life (a B cell is typically over 50 times as wide as a virus, said on the virus's name card).
steps:
  1. Before infection, every lymphocyte carries one kind of receptor, made at random. For any one pathogen, only a tiny handful fit, and they fit different parts of it.
  2. Pathogen A invades. Pieces of it reach the lymph node, some drifting in and some carried by dendritic cells. Only the cells whose receptors fit are selected; every other cell ignores it.
  3. The selected cells divide again and again, a process called clonal expansion. In mice, the hundred or so killer T cells that recognized one viral fragment became about ten million in a week; B cells multiply similarly.
  4. Many of the new B cells become plasma cells that secrete large amounts of antibody into the blood. Together with killer T cells, which kill infected cells, the antibodies clear the virus within about two weeks.
  5. With the threat gone, about 95% of the expanded cells die. The survivors become memory cells, still far more numerous than the handful that started.
  6. Months or years later, pathogen A returns. Memory cells respond within days, faster and stronger, and the pathogen is often cleared before it can make you feel ill. This is what a vaccine sets up.
  7. A different pathogen gets no head start: its own rare matching cells must be found and multiplied from scratch. Memory is specific.
alt: A lymph node, a magnified view and a chart, followed through seven steps. Before infection each naive B cell carries one kind of receptor, drawn with tips hollowed to one shape; virus A's pieces fit only three of the cells, each a different piece, and these three divide into three clones whose every cell inherits its founder's receptor. Some become plasma cells whose antibodies coat the virus, then about 95 percent of each clone dies, leaving 18 memory cells against the 3 that started, while the chart shows killer T cells measured in mice rising from about 150 to about ten million by day 8 and falling to about 500,000 by day 30. Months later the same virus meets memory cells that all fit and antibody already in the blood, and stays below the level that makes you ill; a different pathogen, a bacterium, fits no memory cell and starts a slow first response from scratch.
:::

## Memory: why the second time is different

In the spring of 1846, measles reached the remote Faroe Islands for the first time in 65 years. A young Danish physician, Peter Panum, went to help. Of the 7,782 islanders, about 6,000 caught it [^17].

Many elderly islanders had lived through the previous epidemic in 1781. As far as Panum could find, not one of those who had had measles then fell ill a second time; he saw 98 of them himself. Age alone gave no protection: elderly people who had escaped measles in 1781 caught it in 1846 [^17].

Clonal selection explains what Panum saw. An infection leaves two lasting layers of protection. Some plasma cells settle in the bone marrow, where they can keep secreting antibody for decades [^16]; one study estimated that antibody levels against measles fall so slowly that their half-life, the time to drop by half, exceeds 200 years [^18]. The body also keeps far more matching memory B and T cells than it started with. These stay at rest until their target returns; then, if the standing antibody has not stopped it, they multiply into a fresh wave of plasma cells and effector T cells.

Memory cells are also easier to activate than naive ones. In mouse studies, memory T cells responded to smaller amounts of their target, relied less on the confirming second signal, and acted within a day, without first going through many rounds of division [^22][^23]. The strict checks on a naive cell guard against starting a response by mistake; a memory cell has already passed them once. Some memory T cells stay in the tissue where the pathogen last entered, ready if it returns [^24].

More memory cells, each easier to activate, make the difference between a {{primary-response|primary response}} and a {{secondary-response|secondary response}}. On first exposure, antibody levels take about two weeks to rise [^16]. On a second exposure, memory B cells raise antibodies to protective levels within three to four days [^16], usually to higher levels than before, often clearing the pathogen before you notice you were infected. The antibodies also have higher affinity. Memory B cells vary: in one mouse study, most bound the target only weakly. The few that bind it tightly, some of them improved by affinity maturation in the first response, quickly become plasma cells when the target returns [^21][^36].

A {{vaccine|vaccine}} exposes the immune system to a harmless version or piece of a pathogen, so the slow primary response happens without the disease. When the real virus or bacterium arrives, it meets a secondary response.

Protection lasts longer against some infections than others. Antibody levels fade at different rates: one study estimated the half-life of vaccine-induced antibodies against tetanus toxin at about 11 years, compared with more than 200 years for measles [^18]. Flu shortens protection in another way: it keeps changing its surface proteins, so last year's antibodies bind this year's virus less well [^3].

:::deep-dive How long does memory last, and can you borrow it?
Memory varies widely by pathogen. Following 45 adults for up to 26 years, Amanna and colleagues estimated antibody half-lives of about 50 years for chickenpox virus and more than 200 years for measles and mumps, effectively lifelong. Antibodies against the toxins of tetanus and diphtheria, induced by vaccines made from inactivated toxins, waned faster, with half-lives of about 11 and 19 years [^18]. Some countries recommend adult tetanus boosters, while others consider five or six childhood doses enough for life [^16].

Vaccine studies give similar time scales. After smallpox vaccination, antibody levels held steady for up to 75 years, while T-cell memory faded slowly, losing half its strength every 8 to 15 years [^28]. Memory killer T cells made by the yellow fever vaccine divide less than once a year, yet a decade later they can still respond quickly [^29].

The three to four days that memory B cells need to raise antibodies to protective levels are enough against infections with a long incubation period. Against bacteria that can cause severe disease within hours or days, such as some causes of meningitis, people can fall ill despite having immune memory; against these, what counts is antibody already circulating in the blood [^16].

Antibodies can also be borrowed. During pregnancy, a mother's antibodies of one class, IgG (see the next section), cross the placenta and protect her newborn. Their half-life is about 30 to 40 days, so the protection fades over the first two to three months [^16]. Infusions of antibodies made outside the body can protect against some infections in the same way [^16]. Borrowed antibodies give immediate protection but no memory, because the recipient's own lymphocytes never went through selection. The same holds for antibody drugs, which usually have to be given repeatedly ([Chapter 9](09-antibodies.html)).
:::

:::deep-dive Where memory lives
**Two layers of antibody memory.** Long-lived plasma cells are a selected group: in one mouse study, only B cells whose receptors had come to bind the target more tightly went on to become plasma cells [^25]. Memory B cells are more varied. After mice recovered from West Nile virus, their plasma cells' antibodies were directed at one important epitope on the virus and barely blocked a variant mutated there, while many memory B cells recognized both versions [^26].

**Three kinds of T-cell memory.** Central memory T cells circulate through the lymph nodes and, when reactivated, multiply to rebuild a large population. Effector memory T cells travel in the blood, ready to enter inflamed tissue and act at once [^27]. Tissue-resident memory T cells settle where an infection once entered, in places such as the skin, lungs and gut, and stay there; taken together, they may be the most numerous memory T cells of all [^24].

**A cancer connection.** Killer T cells with tissue-resident features turn up inside many tumors. In lung cancer, and in early triple-negative breast cancer (an aggressive type), patients whose tumors were rich in them tended to live longer [^30][^31].
:::

## Antibodies: one molecule, four jobs

An antibody is a B-cell receptor that a plasma cell secretes into the blood and tissue fluid. The two identical arms of the Y are its {{fab|Fab arms}} (Fab stands for "fragment, antigen-binding"), and each carries an antigen-binding site for the epitope, so one antibody can bind two copies of its target at once. When one arm dissociates from the target, the other is still bound, so a two-armed antibody binds far more strongly than either arm alone. This combined strength is called {{avidity|avidity}} ([Chapter 1](01-cells.html)).

The stem of the Y, formed by the lower parts of the two heavy chains' constant regions, is the {{fc-region|Fc region}} (Fc stands for "fragment, crystallizable"). **The variable regions determine what the antibody binds; the Fc region determines what the rest of the immune system does about it.**

Antibodies come in five {{antibody-class|classes}}, or isotypes (IgG, IgA, IgM, IgE and IgD; Ig stands for immunoglobulin, another name for antibody), which share the same kind of variable regions but differ in the constant regions of their heavy chains, and so in their Fc regions. Each class therefore has its own functions [^33]. IgG, the most common in blood, recruits phagocytes and NK cells; IgA acts at the body's linings, such as the gut and airways; IgE serves in the defense against parasitic worms and is the antibody behind allergies; and what IgD does is still unclear. IgM, an early-response antibody built from five Ys with ten antigen-binding sites, depends on avidity most: each site binds with low affinity, but the ten together bind strongly.

An activated B cell can change the class of antibody it makes, for example from IgM to IgG, while keeping the same variable regions, a process called {{class-switching|class switching}}. The antibody keeps its target but takes on the functions of its new class. IgG is the basis of most antibody drugs. Its four subclasses are variants whose Fc regions recruit the rest of the immune system with different strength, which drug designers exploit (a box in [Chapter 8](08-checkpoints.html) gives examples). Within a class or subclass, the Fc region is nearly the same whatever the Fab arms bind.

Antibodies do four main jobs [^19]:

1. **{{neutralization|Neutralization}}.** By coating the proteins a virus uses to attach to cells, or the active part of a toxin, antibodies block them. This is the only one of the four jobs that antibodies do on their own.
2. **{{opsonization|Opsonization}}.** Phagocytes such as macrophages and neutrophils ([Chapter 2](02-innate.html)) carry {{fc-receptor|Fc receptors}} that bind the Fc region of antibodies. A microbe coated in antibodies, Fc regions pointing outward, becomes far easier for them to bind and engulf (phagocytosis).
3. **Complement activation.** Antibodies clustered on a surface trigger the {{complement|complement}} cascade from Chapter 2, whose first protein binds their Fc regions. These blood proteins coat the target, opsonizing it, and can form pores in bacterial membranes.
4. **Antibody-dependent cellular cytotoxicity ({{adcc|ADCC}}).** {{nk-cell|Natural killer (NK) cells}} also carry Fc receptors. When they bind the Fc regions of antibodies attached to viral proteins on an infected cell's surface, they kill the cell.

In the last three jobs, the antibody acts as an adapter, connecting a specific target to a general-purpose way of destroying it.

:::deep-dive Affinity maturation and class switching
Unlike T cells, B cells keep changing their receptors after selection. Activated B cells with help from a specialized kind of helper T cell gather in temporary structures inside lymph nodes and the spleen called {{germinal-center|germinal centers}} [^21].

There, an enzyme called AID drives somatic hypermutation, introducing mutations into the DNA encoding the antibody's variable regions. Most mutations lower the receptor's affinity or make no difference, and a few raise it. B cells whose receptors bind more tightly capture more antigen, internalize it, display more fragments of it to helper T cells ([Chapter 5](05-t-cells.html)) and receive more survival signals; the rest die. Repeated rounds of mutation and selection gradually raise the antibodies' affinity [^21]. This affinity maturation is Darwinian selection inside a single lymph node, over a period of weeks.

Dependence on help also helps stop this process from producing self-reactive B cells. A B cell whose mutated receptor now prefers one of the body's own proteins to the foreign antigen collects too little of that antigen to display to its helper, and loses its survival signal [^32].

AID also initiates class switching. The B cell cuts out the stretch of DNA holding its current heavy-chain constant-region gene, which brings a different constant-region gene next to its variable-region gene. The antibody changes class, for example from IgM to IgG, IgA or IgE.

The change of class trades one set of functions for another. IgM is good at triggering complement [^33]. IgA, made by most of the gut wall's plasma cells ([Chapter 1](01-cells.html)), is exported across the walls of the gut and airways and into breast milk, and works mainly by neutralizing rather than by triggering complement [^33][^34]. IgE binds to {{mast-cell|mast cells}}, preparing them to respond to parasitic worms.

Which class a B cell switches to is determined largely by {{cytokine|cytokines}}, signaling proteins released by its helper T cell and other nearby cells [^35]. The helper T cells that respond to worms ([Chapter 5](05-t-cells.html)) push B cells toward IgE, while signals common in the gut lining push them toward IgA. As a result, the antibody's class, and so its Fc region, tends to suit both the threat and the location.

The B cells that leave the germinal center become long-lived plasma cells, which tend to come from the tightest binders, or memory B cells, which vary more in affinity [^21][^25][^36]. Unlike a B cell's receptor, a T cell's never mutates after the cell leaves the thymus. That limitation matters in [Chapter 10](10-cell-therapy.html), where T-cell receptors are redesigned in the lab.
:::

:::figure ch03-antibody
title: One molecule, four jobs
goal: After using this, the reader can point to an antibody's variable tips and its constant Fc stem, explain that the tips bind a specific epitope while the stem recruits other immune players, and describe neutralization, opsonization, complement activation and ADCC.
kind: explorer
stage: focus
spec: |
  Drawn in Focus on the kit. Stage tag "Not to scale". One idea throughout: the tips hold the target, the stem is what the next player holds. Each job pairs the scene at cell scale with the same contact at nanometre scale in a rectangular contact window joined to it by two lines (Chapter 4's grammar), where the fit is drawn large; a count or a drawn ✓ / ✕ names the outcome where it happens, and a small picture shows what follows.

  ANATOMY: the kit IgG at full domain size (k = 1), its twelve domains named (VH, CH1, VL, CL; CH2, CH3), heavy chains ochre, light chains cream, orange CDR loops on both tips and one copy of the same lavender epitope against each, each heavy chain's own hinge strand, the two joined by disulfide bonds, green sugars between the CH2 domains; beside it the four chains pulled apart (two heavy chains bent at the hinge and running into the stem, a light chain outside each arm). A "Real sizes" strip: antibody ~15 nm, virus ~100 nm, bacterium 1–2 µm, body cell 10–20 µm. Hover, tap or keyboard names Variable regions, Hinge, Fc region and Heavy and light chains (each opening its text in the info card), the epitope, a Fab arm and the sizes strip. No hinge swivel.

  BLOCK: a body cell with blue entry receptors, each a head with a notched socket. Window: the virus envelope above with its red spike proteins (three copies about an axis on a stalk, one turned out with the knob that fits the receptor), the receptors below. Without antibodies the virus docks, each spike's knob seats in a receptor's socket ("4 of 4 spikes in a receptor's socket"), and a second virus is already inside. With them, both tips of each antibody sit on neighbouring spikes, covering the knob, so the virus can touch but no spike reaches a socket ("0 of 4 spikes can reach a receptor"); at cell scale the coated virus drifts off ("Moves on"; "Can't attach or get in").

  MARK FOR ENGULFMENT: an encapsulated bacterium (a slick capsule round the green rod) under an orange macrophage. Window: macrophage membrane above, capsule and bacterium below; the lavender ends of some of the capsule's own sugar chains stand just above its surface. Without antibodies the macrophage's Fc receptors hang over the capsule with nothing to grip ("Binds poorly"; "0 Fc regions to grip"). With them, the coat's tips hold those sugar ends, Fc regions facing out, the Fc receptors grip each Fc at the lower hinge and CH2 ("3 Fc regions gripped"), the macrophage reaches round the bacterium with two arms, and it is engulfed, coat and all, into a phagosome.

  COMPLEMENT: a rod bacterium. Window, left to right: one antibody, where C1q finds one head's hold and drifts on (✕); three close together, where C1q's heads bind their CH2 domains and hold (✓); then C3b coats the surface and a ring-shaped pore (the membrane attack complex, cut open) stands in the membrane, and the contents leak. At cell scale C3b, pores and leaking contents; then the bacterium leaks and collapses. Without antibodies complement proteins drift past, few bind, no pores form. Complement is slate grey. No claims about Gram type on stage.

  RECRUIT NK CELLS: the kill grammar of ch05-kill in the NK cell's brown. An infected body cell (virions inside, viral proteins and MHC class I on its surface) with the NK cell docked on it. Window: the NK cell above, viral proteins (the block mode's spike) on the target below, antibodies tip-down on them, the NK cell's Fc receptors gripping each Fc at the lower hinge and CH2 ("3 Fc regions gripped"), one green granule fused with the NK cell's membrane between two grips and open to the cleft, perforin and granzymes crossing it, a perforin pore in the target's membrane; then the target dies by apoptosis and the NK cell leaves intact. No recognition ring or "+" on the Fc receptor–Fc contact. Without antibodies the Fc receptors have nothing to grip, the target still shows its MHC class I, and the NK cell moves on.

  TARGET: CANCER CELL (engulfment, complement, NK): the same mechanics on a plum cancer cell carrying a lavender surface protein, with drug antibodies (their hinge drawn dark), named on the stage ("Drug antibody / marked by its dark hinge", its leader on a dark hinge); the macrophage engulfs the cell or nibbles pieces from it. The info card notes the drug antibody's look and Chapter 9.

  CONTROLS: mode chips above the stage: "Anatomy" | "Block" | "Mark for engulfment" | "Complement" | "Recruit NK cells" (scrollable on phones). In each job mode: the scene starts in the "Without antibodies" state and plays once; a prominent "Add antibodies" button replays it with antibodies, then a "Without / With antibodies" switch and a Replay button let the reader compare. A card per state under the stage says why the target escapes or falls.

  VISUAL RULES:
  - In the four jobs, at every width, the target (its cell, membrane band and antigens) is context; the antibodies and what holds their stems are subject; idle entry receptors (on the cell and in the window, once the spikes are covered) are context. Three exceptions: in Block the spikes stay subject; the antigens' heads stay a pale lavender, so they still read as the epitope of the Anatomy; the bacterium in Mark for engulfment without antibodies keeps its full colour (nothing coats it). In Anatomy, on desktop and tablet, the assembled antibody is drawn larger than its pulled-apart chains; the chains' name card opens clear of both headings.
  - Every antibody is the kit's `igg`: a natural antibody's hinge in the ochre of its heavy chains, a drug antibody's dark; `yPin` at cell scale, its hinge dark on a drug. In the windows a bound antibody stands on its two tips and its stem lies over to one side, leaving the lower hinge and CH2 free; in Block, where nothing grips it, the stem points straight away from the virus. Fc receptors and C1q both bind the Fc there.
  - Surface targets are the kit's `antigen()` on a stalk; in Mark for engulfment the bacterium's are its capsule's own sugars.
  - Relative sizes (not to scale, but keep the ORDER): antibody (≈15 nm) < virus (≈100 nm) < bacterium (≈1–2 µm) < human cells (≈10–20 µm). Antibodies small relative to cells.
  - Antibody tips always bind the target; the stem always points away from the target, toward the recruited cell or protein.

  SCIENTIFIC CONSTRAINTS:
  - Antibodies never cross into cells on their own (in mode 3 they are swallowed together with the bacterium).
  - Antibodies themselves do not kill in modes 3–5; they connect the target to the killer (macrophage, complement, NK cell).
  - Fc receptors bind the stem (Fc), never the tips.
  - Complement starts on clustered antibodies on a surface, not on free-floating single antibodies.
  - NK-cell killing is by released granules leading to the target's self-destruction, not by engulfing it.
  - Without antibodies, each target escapes or survives for a reason drawn on stage: the spike's knob seats in the receptor; the capsule leaves the Fc receptors empty; the surface stays whole; the NK cell has nothing to grip.
  LAYOUTS: desktop, the cell scene on the left and the window on the right, the outcome under the cell scene; tablet and phone, the cell scene on top, the window below it and the count under the window; the outcome stands under the window on the phone, and on the tablet beside the cell scene (complement's under the window). In Block the outcome, the virus moving on, is in the cell scene at every width. The phone's window holds fewer contacts (two spikes, two gripped Fc regions), and complement's pore has a second window of its own.
  REDUCED MOTION: each state lands on its end, which shows what happened (the drifting virus beside its faint contact, the outcome picture).
steps:
  1. Anatomy: the two identical Fab arms end in variable regions, shaped by gene rearrangement (and later mutation), that bind one specific epitope. The stem, the Fc region, is built from the heavy chains’ lower constant regions; Fc receptors and complement proteins bind it.
  2. Block (neutralization): antibodies coat the proteins a virus uses to attach to cells. A coated virus can bump into a cell but cannot get in.
  3. Mark for engulfment (opsonization): a microbe coated in antibodies, Fc regions facing out, is easy for a macrophage to bind with its Fc receptors and engulf.
  4. Complement: where antibodies cluster on a bacterium, complement proteins in the blood bind, coat the target and can form pores in its membrane.
  5. Recruit NK cells (ADCC): antibodies bound to a target cell, such as an infected cell, let an NK cell bind their Fc regions and trigger apoptosis in the target. Several antibody drugs against cancer rely partly on this route.
alt: An interactive antibody. In anatomy mode, a Y-shaped molecule of twelve domains shows two identical arms whose variable tips each bind one copy of the same epitope, and a stem called the Fc region; beside it, its two heavy and two light chains are pulled apart. Four scenes compare what happens without and with antibodies, each with the contact magnified to molecular scale: antibody tips cover a virus's spike proteins so none fits the cell's entry receptors; a macrophage's Fc receptors grip the stems of antibodies coating an encapsulated bacterium, and the macrophage engulfs it; a complement protein holds three clustered antibody stems but not a lone one, and a pore opens in the bacterium's membrane; and a natural killer cell grips the stems of antibodies on an infected or cancer cell and releases its granules, and the target dies.
:::

:::clinic
Most antibody drugs in Chapters 8 and 9 are built on this design. A {{monoclonal-antibody|monoclonal antibody}} is a single kind of antibody, mass-produced; the name comes from the first ones, which were made by a single clone of antibody-making cells, and it is why the generic names of most antibody drugs approved so far end in "-mab". The variable regions are chosen to bind one target, often a protein on a cancer cell. Some of these drugs use the Fc region to recruit NK cells, macrophages or complement; others work like neutralization, blocking a signal the cancer needs or a brake on T cells ([Chapter 8](08-checkpoints.html)).
:::

## The price of randomness

A process that can produce a receptor for almost any shape will also produce receptors for *your own* molecules — your insulin, the sheaths around your nerves, your DNA — and often does. When researchers isolated and tested antibodies from very young human B cells, still in the bone marrow, 55 to 75% of them reacted with the body's own molecules. Most of this self-reactivity was lost at two quality-control steps before the B cells matured [^20]. Some self-reactive cells die or are silenced; others rearrange their light-chain genes again and replace the receptor, a process called receptor editing, which in mice produces about a quarter of all antibody molecules [^37]. Even so, about one in five mature B cells still reacted [^20].

A second safeguard usually keeps those cells inactive. A B cell takes up whatever its receptor binds, degrades it and displays the resulting peptides in MHC molecules. To make strong, lasting antibodies, it needs signals from a helper T cell whose receptor fits one of those peptides [^21]. A B cell that binds one of the body's own proteins displays self peptides, and helpers that react to those are deleted in the thymus or held in check outside it ([Chapter 5](05-t-cells.html)) [^32][^38].

This restraint toward the body's own tissues is the {{tolerance|tolerance}} of [Chapter 1](01-cells.html). When it fails, the result is {{autoimmunity|autoimmune disease}}, such as type 1 diabetes or lupus.

For cancer, this safety system is a problem. A cancer cell is built from the body's own molecules, so the same rules that stop lymphocytes from attacking your organs also make cancer hard to recognize.

## What T cells see

Like B cells, T cells rearrange their receptor genes by V(D)J recombination and go through clonal selection, expansion and memory, but their receptor recognizes a different kind of target. Antibodies bind intact shapes, and only on the outside of things, such as a virus particle or the viral proteins on an infected cell's surface. A typical T-cell receptor cannot bind a free-floating virus, toxin or chemical at all; it binds only peptides held in MHC molecules on a cell's surface.

MHC molecules come in two classes [^39]. Class I displays pieces of the proteins a cell is making *inside*, including proteins that never reach its surface, so killer T cells can detect what is happening within a cell: whether it is infected, or turning cancerous. Class II, found mainly on specialized immune cells, displays pieces of what the cell has taken in, and helper T cells read it. [Chapter 4](04-presentation.html) explains how a cell puts samples of its contents on display, and how one rare T cell finds, among billions of cells, the display that matches its receptor.

:::quiz
Q: Where does the enormous variety of antibody and T-cell receptors come from?
- [ ] Each receptor has its own inherited gene, one for every possible threat — the genome has fewer than 20,000 protein-coding genes, far too few for millions of receptors.
- [ ] The invader molds each new receptor around itself, and the receptor sets in that shape — that was Pauling's 1940 template idea, and it turned out to be wrong.
- [x] Young lymphocytes join random gene segments and edit the junctions — segment choice times junctional edits gives 10¹⁵ or more possibilities.
- [ ] Mutations pile up in every body cell, lymphocytes included, over a lifetime — gene-segment rearrangement happens only in young lymphocytes, using the RAG enzymes.

Q: About 10¹⁵ T-cell receptors are possible, but one person holds far fewer. Why can that smaller library still catch a pathogen it has never met?
- [ ] The library is rebuilt around each new pathogen within the first few days — receptors are made in advance; the pathogen only selects among them.
- [x] Each receptor fits many related shapes, and each pathogen offers many patches — so some cell is likely to fit well enough.
- [ ] Every possible receptor is present somewhere, just in very small numbers — one T cell for each would weigh hundreds of kilograms.
- [ ] Innate immunity covers any microbe that the receptor library happens to miss — innate cells help, but they cannot supply pathogen-specific receptors.

Q: You were vaccinated against a virus years ago and now meet the real thing. Why do you usually stay well?
- [ ] The vaccine reshaped your lymphocytes' receptors to fit the virus exactly — vaccines select cells that already fit; they never reshape receptors.
- [x] It left a large pool of memory cells, so antibody levels rise within days — this secondary response often clears the virus before you feel ill.
- [ ] Antibodies made after the vaccine stay at their peak level for the rest of your life — levels fall after the first weeks; memory cells and long-lived plasma cells do the lasting work.
- [ ] Your innate immune system memorized the virus and attacks it on sight — innate immunity lacks this kind of virus-specific memory.

Q: An antibody drug's variable regions bind a protein on cancer cells, and it works mainly by recruiting NK cells. Which part of the antibody do the NK cells bind?
- [ ] The variable regions — they are already bound to the protein on the cancer cell.
- [x] The Fc region — NK cells' Fc receptors bind it and trigger killing (ADCC).
- [ ] The light chains — they lie in the Fab arms; the Fc region is built from heavy chains.
- [ ] The cancer protein itself — then the drug would add nothing; the NK cell needs the antibody's Fc region to bind.
:::

:::takeaways
- Your genome cannot hold a gene for every threat, so each young lymphocyte builds its receptor by randomly joining V, D and J gene segments and editing the junctions (V(D)J recombination).
- As a rule, each B or T cell carries one kind of receptor. Together they form a random sample: at least 100 million (10⁸) different T-cell receptors per person by sequencing-based estimates, perhaps 10¹⁰ by one model, out of 10¹⁵ or more possible. It works because each receptor fits many related shapes.
- A pathogen selects the rare cells that already fit it (clonal selection). Those cells multiply into millions of copies (clonal expansion); most die once the infection is cleared, leaving a larger pool of memory cells.
- Antibodies are secreted B-cell receptors. The variable regions at the ends of the two Fab arms bind a specific epitope, and the Fc region recruits the rest of the immune system. Their four jobs are neutralization, opsonization, complement activation and ADCC. During a response, somatic hypermutation followed by selection raises their affinity, while class switching changes their class and so their functions.
- Memory makes the second response faster and stronger: there are more matching cells, each easier to activate, and some are already stationed where the pathogen entered. Vaccines provide the first encounter without the disease.
- Randomness inevitably creates self-reactive receptors, so the body must enforce tolerance. T cells read protein fragments displayed on MHC rather than whole shapes, which lets killer T cells detect what is happening inside cells.
:::

## Glossary
- antibody | Antibody | A Y-shaped protein made by B cells; the secreted form of the B-cell receptor. Its two identical Fab arms bind a specific epitope with their variable regions, and its stem, the Fc region, is bound by Fc receptors and complement proteins.
- innate-immunity | Innate immunity | The fast, built-in branch of the immune system that recognizes broad danger patterns using receptors encoded directly in the genome; it does not learn or form specific memory.
- adaptive-immunity | Adaptive immunity | The branch of the immune system, run by B and T cells, that answers each invader with receptors that match it, multiplies the cells that fit, and remembers the invader afterward.
- lymphocyte | Lymphocyte | A small, round white blood cell. B cells and T cells are the lymphocytes of adaptive immunity; NK cells are innate lymphocytes.
- lymph-node | Lymph node | A bean-sized organ where immune cells gather and where pieces of microbes from nearby tissues are brought, so rare matching lymphocytes can find them.
- spleen | Spleen | An organ in the upper left abdomen that filters blood and hosts many lymphocytes; it plays for the blood the role lymph nodes play for tissues.
- t-cell | T cell | A lymphocyte that matures in the thymus and carries one kind of T-cell receptor; T cells kill infected or abnormal cells and coordinate other immune cells.
- thymus | Thymus | A small organ behind the breastbone where T cells develop and are tested before release.
- b-cell | B cell | A lymphocyte that carries one kind of antibody on its surface as a receptor and can become an antibody-secreting plasma cell. Named for the bursa of Fabricius, the bird organ where B cells were discovered; in humans they mature in the bone marrow.
- bone-marrow | Bone marrow | The soft tissue inside bones where blood cells, including B cells, are made; also home to long-lived plasma cells.
- bcr | B-cell receptor (BCR) | An antibody anchored in a B cell's membrane; each B cell carries many copies of one kind.
- tcr | T-cell receptor (TCR) | The receptor on a T cell, built by the same V(D)J recombination as antibodies; it recognizes protein fragments displayed on MHC molecules and is never released from the cell.
- antigen | Antigen | Anything that a B-cell or T-cell receptor can recognize, such as part of a virus, a toxin or a protein from a cancer cell.
- epitope | Epitope | The exact small patch on an antigen that a particular receptor or antibody binds.
- heavy-chain | Heavy chain | The longer of the two kinds of protein chain in an antibody. Each antibody has two identical heavy chains; their variable regions are assembled from V, D and J segments, and their constant regions set the antibody's class, with their lower parts forming the Fc region.
- light-chain | Light chain | The shorter of the two kinds of protein chain in an antibody. Each antibody has two identical light chains, whose variable regions are assembled from V and J segments.
- variable-region | Variable region | The part of an antibody or T-cell receptor chain whose amino-acid sequence differs from one receptor to the next, encoded by rearranged V, (D) and J gene segments. At the end of each antibody arm, the variable regions of one heavy and one light chain together form the antigen-binding site.
- constant-region | Constant region | The part of an antibody chain that comes in only a few standard versions and does not bind the target. The heavy chain's constant region sets the antibody's class (IgG, IgA and so on), and the lower parts of the two heavy chains' constant regions form the Fc region.
- gene-segment | Gene segment | One of many alternative pieces of DNA (V, D or J) that lymphocytes cut and join to build a complete receptor gene.
- rag | RAG1 and RAG2 | The pair of enzymes, active only in developing lymphocytes, that cut DNA so that V, D and J gene segments can be joined.
- vdj-recombination | V(D)J recombination | The process by which a developing lymphocyte cuts its DNA and joins one V, (one D) and one J gene segment, creating a new receptor gene.
- junctional-diversity | Junctional diversity | Extra variety created at the junctions of V(D)J recombination, where a few nucleotides are trimmed away and random nucleotides are added.
- repertoire | Repertoire | The full set of different receptors carried by one person's B cells or T cells.
- cross-reactivity | Cross-reactivity | The ability of a receptor or antibody to bind molecules that resemble its intended target, usually more weakly.
- avidity | Avidity | The overall binding strength of a molecule that binds its target at several sites at once, such as a two-armed antibody. It can be far greater than the affinity of any single site.
- dendritic-cell | Dendritic cell | A branching immune cell that samples the tissue around it and carries what it collects to a lymph node, where it presents fragments to T cells.
- cdr3 | CDR3 | The most variable loop of an antibody or T-cell receptor, created at the V(D)J junctions and sitting at the center of the antigen-binding site.
- clonal-selection | Clonal selection | The principle that an antigen activates only the pre-existing lymphocytes whose receptors already fit it, which then multiply.
- clone | Clone | A family of cells descended from a single ancestor cell; in immunology, all cells sharing the same receptor (B-cell clones later diversify slightly by mutation).
- naive-lymphocyte | Naive lymphocyte | A B or T cell that has never yet encountered the antigen its receptor fits.
- clonal-expansion | Clonal expansion | The rapid, repeated division of selected lymphocytes, producing thousands to millions of identical copies.
- effector-cell | Effector cell | An activated lymphocyte that does the immune work, such as a killer T cell or an antibody-secreting plasma cell.
- plasma-cell | Plasma cell | A B cell specialized to secrete large amounts of one antibody; some live for decades in the bone marrow.
- apoptosis | Apoptosis | Programmed cell death, an orderly process in which a cell dismantles itself without spilling its contents.
- memory-cell | Memory cell | A long-lived B or T cell left behind after an immune response, ready to respond faster and more strongly to the same antigen.
- primary-response | Primary response | The first adaptive response to an antigen; slow, because rare matching cells must be found and multiplied, typically taking one to two weeks.
- secondary-response | Secondary response | A repeat response to an antigen seen before; faster and larger, with higher-affinity antibodies, because memory cells give it a head start.
- vaccine | Vaccine | A harmless version or piece of a pathogen (or instructions to make one) that trains the adaptive immune system and leaves memory, without causing the disease.
- fab | Fab arm | Either of the two identical arms of an antibody's Y (Fab stands for "fragment, antigen-binding"). Each is made of one light chain and part of one heavy chain, and carries one antigen-binding site, formed by their variable regions, at its end.
- fc-region | Fc region | The stem of an antibody's Y, formed by the lower parts of its two heavy chains' constant regions (Fc stands for "fragment, crystallizable"). It does not bind the target; Fc receptors and complement proteins bind it, which determines how the immune system responds. It is essentially the same within each antibody class or subclass.
- antibody-class | Antibody class (isotype) | One of five antibody types (IgG, IgA, IgM, IgE, IgD), set by the heavy chain's constant region. Classes share the same kind of variable regions but have different Fc regions and therefore different jobs.
- neutralization | Neutralization | Blocking a pathogen or toxin directly, by covering the parts it needs to attach to or damage cells.
- opsonization | Opsonization | Coating a microbe with antibodies or complement proteins so that phagocytes can bind and engulf it more easily.
- fc-receptor | Fc receptor | A receptor on immune cells such as macrophages, neutrophils and NK cells that binds the Fc region of antibodies bound to a target.
- complement | Complement | A set of blood proteins that, once triggered, coat microbes so phagocytes engulf them (opsonization) and can form pores in their membranes.
- adcc | ADCC (antibody-dependent cellular cytotoxicity) | Killing of an antibody-coated cell by an immune cell, usually an NK cell, that binds the antibodies' Fc regions with its Fc receptors.
- nk-cell | NK (natural killer) cell | An innate lymphocyte that kills stressed, infected or cancerous cells; antibodies can also direct it to targets.
- monoclonal-antibody | Monoclonal antibody | Many identical copies of a single kind of antibody, made in the laboratory or at industrial scale; the basis of antibody drugs.
- tolerance | Tolerance | The immune system's learned restraint toward the body's own molecules, enforced by removing or silencing self-reactive lymphocytes.
- autoimmunity | Autoimmunity | An immune attack on the body's own tissues, caused by a failure of tolerance.
- peptide | Peptide | A short chain of amino acids, for example a fragment cut from a larger protein.
- mhc | MHC (major histocompatibility complex) molecule | A molecule on the surface of cells that displays protein fragments (peptides) for T cells to inspect.
- germinal-center | Germinal center | A temporary structure that forms in lymph nodes and the spleen during an immune response, where B cells mutate their antibody genes and compete to be selected.
- somatic-hypermutation | Somatic hypermutation | Targeted mutation of the DNA encoding antibody variable regions in activated B cells, creating variants that are then selected for higher affinity.
- affinity-maturation | Affinity maturation | The gradual improvement in how tightly antibodies bind their target during an immune response, through rounds of mutation and selection.
- class-switching | Class switching | A DNA change in an activated B cell that joins its variable-region gene to a different heavy-chain constant-region gene, changing the antibody's class (for example from IgM to IgG) and its Fc region without changing what it binds.
- chromosome | Chromosome | One of the long DNA molecules, wrapped around packaging proteins, into which a genome is divided. Most human cells carry 46, half from each parent.
- mast-cell | Mast cell | A tissue-resident immune cell packed with granules of histamine and other chemicals that it releases within minutes of injury or infection.
- cytokine | Cytokine | A small signaling protein that cells, especially immune cells, release to signal to one another: to call for help, multiply, attack, move or calm down. Interferons and interleukins are examples.

## Sources
1. Landsteiner K, van der Scheer J. Serological differentiation of steric isomers. *J Exp Med* 1928;48(3):315–320. doi:10.1084/jem.48.3.315
2. Long QX, Liu BZ, Deng HJ, et al. Antibody responses to SARS-CoV-2 in patients with COVID-19. *Nat Med* 2020;26(6):845–848. doi:10.1038/s41591-020-0897-1
3. Krammer F, Smith GJD, Fouchier RAM, et al. Influenza. *Nat Rev Dis Primers* 2018;4(1):3. doi:10.1038/s41572-018-0002-y
4. Amaral P, Carbonell-Sala S, De La Vega FM, et al. The status of the human gene catalogue. *Nature* 2023;622(7981):41–47. doi:10.1038/s41586-023-06490-x
5. Pauling L. A theory of the structure and process of formation of antibodies. *J Am Chem Soc* 1940;62(10):2643–2657. doi:10.1021/ja01867a018
6. Hozumi N, Tonegawa S. Evidence for somatic rearrangement of immunoglobulin genes coding for variable and constant regions. *Proc Natl Acad Sci USA* 1976;73(10):3628–3632. doi:10.1073/pnas.73.10.3628
7. IMGT, the international ImMunoGeneTics information system. IMGT Repertoire: locus descriptions for human IGH, IGK and IGL (functional V, D and J gene counts). https://www.imgt.org (accessed October 2026). See also: Lefranc MP. Immunoglobulin and T cell receptor genes: IMGT and the birth and rise of immunoinformatics. *Front Immunol* 2014;5:22. doi:10.3389/fimmu.2014.00022
8. Roth DB. V(D)J recombination: mechanism, errors, and fidelity. *Microbiol Spectr* 2014;2(6):MDNA3-0041-2014. doi:10.1128/microbiolspec.MDNA3-0041-2014
9. Lythe G, Callard RE, Hoare RL, Molina-París C. How many TCR clonotypes does a body maintain? *J Theor Biol* 2016;389:214–224. doi:10.1016/j.jtbi.2015.10.016
10. Briney B, Inderbitzin A, Joyce C, Burton DR. Commonality despite exceptional diversity in the baseline human antibody repertoire. *Nature* 2019;566(7744):393–397. doi:10.1038/s41586-019-0879-y
11. Qi Q, Liu Y, Cheng Y, et al. Diversity and clonal selection in the human T-cell repertoire. *Proc Natl Acad Sci USA* 2014;111(36):13139–13144. doi:10.1073/pnas.1409155111
12. Wooldridge L, Ekeruche-Makinde J, van den Berg HA, et al. A single autoimmune T cell receptor recognizes more than a million different peptides. *J Biol Chem* 2012;287(2):1168–1177. doi:10.1074/jbc.M111.289488
13. Blattman JN, Antia R, Sourdive DJD, et al. Estimating the precursor frequency of naive antigen-specific CD8 T cells. *J Exp Med* 2002;195(5):657–664. doi:10.1084/jem.20001021
14. Moon JJ, Chu HH, Pepper M, McSorley SJ, Jameson SC, Kedl RM, Jenkins MK. Naive CD4(+) T cell frequency varies for different epitopes and predicts repertoire diversity and response magnitude. *Immunity* 2007;27(2):203–213. doi:10.1016/j.immuni.2007.07.007
15. Burnet FM. A modification of Jerne's theory of antibody production using the concept of clonal selection. *Aust J Sci* 1957;20:67–69. Reprinted in *CA Cancer J Clin* 1976;26(2):119–121. doi:10.3322/canjclin.26.2.119
16. Pollard AJ, Bijker EM. A guide to vaccinology: from basic principles to new developments. *Nat Rev Immunol* 2021;21(2):83–100. doi:10.1038/s41577-020-00479-7
17. Panum PL. Iagttagelser, anstillede under Maeslinge-Epidemien paa Færøerne i Aaret 1846. *Bibliothek for Læger* (Copenhagen) 1847;3R(1):270–344. English translation: Observations made during the epidemic of measles on the Faroe Islands in the year 1846. New York: Delta Omega Society, distributed by the American Public Health Association; 1940.
18. Amanna IJ, Carlson NE, Slifka MK. Duration of humoral immunity to common viral and vaccine antigens. *N Engl J Med* 2007;357(19):1903–1915. doi:10.1056/NEJMoa066092
19. Lu LL, Suscovich TJ, Fortune SM, Alter G. Beyond binding: antibody effector functions in infectious diseases. *Nat Rev Immunol* 2018;18(1):46–61. doi:10.1038/nri.2017.106
20. Wardemann H, Yurasov S, Schaefer A, Young JW, Meffre E, Nussenzweig MC. Predominant autoantibody production by early human B cell precursors. *Science* 2003;301(5638):1374–1377. doi:10.1126/science.1086907
21. Victora GD, Nussenzweig MC. Germinal centers. *Annu Rev Immunol* 2022;40:413–442. doi:10.1146/annurev-immunol-120419-022408
22. London CA, Lodge MP, Abbas AK. Functional responses and costimulator dependence of memory CD4+ T cells. *J Immunol* 2000;164(1):265–272. doi:10.4049/jimmunol.164.1.265
23. Veiga-Fernandes H, Walter U, Bourgeois C, McLean A, Rocha B. Response of naïve and memory CD8+ T cells to antigen stimulation in vivo. *Nat Immunol* 2000;1(1):47–53. doi:10.1038/76907
24. Masopust D, Soerens AG. Tissue-resident T cells and other resident leukocytes. *Annu Rev Immunol* 2019;37:521–546. doi:10.1146/annurev-immunol-042617-053214
25. Phan TG, Paus D, Chan TD, et al. High affinity germinal center B cells are actively selected into the plasma cell compartment. *J Exp Med* 2006;203(11):2419–2424. doi:10.1084/jem.20061254
26. Purtha WE, Tedder TF, Johnson S, Bhattacharya D, Diamond MS. Memory B cells, but not long-lived plasma cells, possess antigen specificities for viral escape mutants. *J Exp Med* 2011;208(13):2599–2606. doi:10.1084/jem.20110740
27. Sallusto F, Lenig D, Förster R, Lipp M, Lanzavecchia A. Two subsets of memory T lymphocytes with distinct homing potentials and effector functions. *Nature* 1999;401(6754):708–712. doi:10.1038/44385
28. Hammarlund E, Lewis MW, Hansen SG, et al. Duration of antiviral immunity after smallpox vaccination. *Nat Med* 2003;9(9):1131–1137. doi:10.1038/nm917
29. Akondy RS, Fitch M, Edupuganti S, et al. Origin and differentiation of human memory CD8 T cells after vaccination. *Nature* 2017;552(7685):362–367. doi:10.1038/nature24633
30. Ganesan AP, Clarke J, Wood O, et al. Tissue-resident memory features are linked to the magnitude of cytotoxic T cell responses in human lung cancer. *Nat Immunol* 2017;18(8):940–950. doi:10.1038/ni.3775
31. Savas P, Virassamy B, Ye C, et al. Single-cell profiling of breast cancer T cells reveals a tissue-resident memory subset associated with improved prognosis. *Nat Med* 2018;24(7):986–993. doi:10.1038/s41591-018-0078-7
32. Brink R, Phan TG. Self-reactive B cells in the germinal center reaction. *Annu Rev Immunol* 2018;36:339–357. doi:10.1146/annurev-immunol-051116-052510
33. Schroeder HW Jr, Cavacini L. Structure and function of immunoglobulins. *J Allergy Clin Immunol* 2010;125(2 Suppl 2):S41–S52. doi:10.1016/j.jaci.2009.09.046
34. Macpherson AJ, McCoy KD, Johansen FE, Brandtzaeg P. The immune geography of IgA induction and function. *Mucosal Immunol* 2008;1(1):11–22. doi:10.1038/mi.2007.6
35. Stavnezer J, Guikema JEJ, Schrader CE. Mechanism and regulation of class switch recombination. *Annu Rev Immunol* 2008;26:261–292. doi:10.1146/annurev.immunol.26.021607.090248
36. Viant C, Weymar GHJ, Escolano A, et al. Antibody affinity shapes the choice between memory and germinal center B cell fates. *Cell* 2020;183(5):1298–1311.e11. doi:10.1016/j.cell.2020.09.063
37. Casellas R, Shih TA, Kleinewietfeld M, et al. Contribution of receptor editing to the antibody repertoire. *Science* 2001;291(5508):1541–1544. doi:10.1126/science.1056600
38. Legoux FP, Lim JB, Cauley AW, et al. CD4+ T cell tolerance to tissue-restricted self antigens is mediated by antigen-specific regulatory T cells rather than deletion. *Immunity* 2015;43(5):896–908. doi:10.1016/j.immuni.2015.10.011
39. Rock KL, Reits E, Neefjes J. Present yourself! By MHC class I and MHC class II molecules. *Trends Immunol* 2016;37(11):724–737. doi:10.1016/j.it.2016.08.010
