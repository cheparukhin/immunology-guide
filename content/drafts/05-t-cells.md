---
id: 05-t-cells
title: T Cells: Selection, Killing and Regulation
subtitle: How the body builds T cells that can recognize almost anything, and keeps them from attacking its own tissues.
part: I
reading_time: 29
hero: ch05-hero
hero_stage: focus
---

Behind the breastbone, just in front of the heart, sits the {{thymus|thymus}}. For centuries its purpose was unknown: it was crowded with small white blood cells, many of them dying, and it shrank with age, so some suspected it was little more than a graveyard.

In 1961, a young researcher named Jacques Miller removed the thymus from newborn mice[^1]. They grew up with few white blood cells, wasted away, caught infections easily and even accepted skin grafted from other strains, which healthy mice reject. Without a thymus, they had lost much of the ability to recognize and reject what was foreign.

The thymus, it turned out, is where {{t-cell|T cells}} develop (the T stands for thymus), and the mass death inside it is part of how it works. The question behind this chapter is **how the thymus picks safe, working T cells out of a random pool, and how the survivors kill, help and are held in check.**

## Positive and negative selection

Each T cell carries a {{tcr|T-cell receptor}} of a single specificity, assembled by randomly shuffling gene segments ([Chapter 3](03-adaptive.html)). The randomness prepares the body for threats it has never met, but it also produces useless and dangerous receptors.

The thymus removes both. Its developing T cells, called {{thymocyte|thymocytes}}, descend from precursors that arrive from the {{bone-marrow|bone marrow}}. Each builds its receptor in the thymus and is then tested twice.

**The first test: positive selection.** T cells recognize short protein fragments, {{peptide|peptides}}, held by {{mhc|MHC molecules}} ([Chapter 4](04-presentation.html)). In the thymus's outer layer, the cortex, thymocytes contact the organ's supporting cells, called thymic epithelial cells, which display MHC loaded with the body's own peptides (self-peptides).

A receptor that binds these self-peptide–MHC complexes weakly gives its cell a survival signal; this is {{positive-selection|positive selection}}. A receptor that binds none of them gives no signal, and within a few days the cell dies by {{apoptosis|apoptosis}}, the orderly, programmed cell death described in [Chapter 2](02-innate.html). This death by neglect is the most common fate in the thymus.

Weak binding is the right result. A T-cell receptor contacts both the peptide and the walls of the MHC groove that holds it (Chapter 4), so a receptor that binds a harmless self-peptide–MHC complex with low {{affinity|affinity}}, a loose but real fit, has shown that it fits the body's own MHC molecules. When the right foreign peptide later sits in the same kind of MHC molecule, the receptor can bind that complex with high enough affinity to count as a match.

Positive selection also sets each cell's type. At this stage a thymocyte carries both {{co-receptor|co-receptors}}, CD4 and CD8, and keeps only the one that matches the MHC class its receptor binds[^36]. Binding {{mhc-class-i|MHC class I}}, the shop window, commits the cell to becoming a {{cd8-t-cell|CD8 killer T cell}}; binding {{mhc-class-ii|MHC class II}}, which displays fragments of what a cell has taken up from outside, makes a {{cd4-t-cell|CD4 helper T cell}}.

**The second test: negative selection.** A thymocyte whose receptor binds a self-peptide–MHC complex with high affinity could attack the body's own tissue, and the strong signal triggers its apoptosis. This removal, {{negative-selection|negative selection}} (also called clonal deletion), happens first in the cortex, against proteins every cell makes, and again in the thymus's core, the medulla. Together, the two tests keep receptors in the middle of the affinity range, between no binding and strong binding to self.

**Proteins from other organs.** Many proteins are made in only one place, such as insulin in the pancreas or light-sensing proteins in the eye. T cells are tested against these too, because of a protein called {{aire|AIRE}} (autoimmune regulator). In specialized epithelial cells of the medulla, AIRE activates genes that are otherwise expressed only in other organs, so these cells display fragments of insulin and many other organ-specific proteins[^2]. Together, the thymic epithelial cells of mice express about 19,000 protein-coding genes, the large majority of the mouse's total; AIRE alone raises the expression of about one in five of those genes, and several hundred of them are undetectable without it[^3].

Each cell displays only a small, random selection at a time, but thymocytes spend days moving from cell to cell, so together the displays cover proteins from across the body.

Without working AIRE, whole organs go untested: mice lacking it develop autoimmune attacks on tissues such as the eye and stomach, and people born with faulty AIRE develop autoimmunity against several organs at once[^2].

:::figure ch05-thymus
title: Selection in the thymus
goal: After using this, the reader understands that each new T cell's receptor is random; that the thymus keeps only receptors that grip the body's MHC weakly (no grip means death by neglect, a strong grip on self means deletion); that only a few percent pass; and that AIRE extends the safety test to proteins from organs all over the body.
kind: simulation
stage: focus
spec: |
  Each test is read where the thymocyte decides: the contact between its T-cell receptor and a self peptide on MHC, magnified in a loupe, the largest thing on the plate, with the thymocyte above and the presenting cell below. Fit is drawn as distance and contacts, each contact an open circle: none (a gap, "No contact"), loose (the two longest loops touch), tight (every loop in contact); a line under the loupe says which. Every peptide is the body's own, insulin's too, so all are grey; red is for deletion alone. Two numbered discs name the receptor and the peptide in a key; CD4 and CD8 are named in the loupe.
  Round the loupe: a small map of the lobule (cortex, medulla, the way in from the bone marrow and out to the blood, a blue dot where the test happens); the thymocyte docked on its presenting cell, a dashed circle marking what the loupe magnifies; a macrophage that clears dead cells; and a "Binding to self" dial, a half circle with a needle and three zones, None → neglect, Weak → sweet spot, Strong → deletion, each as wide as its share of candidates (79 · 3 · 18 %; the note "zone widths: share of candidates" goes with every dial). One verdict line (✓ or ✕ and the outcome) marks the fate. Stage tag "Illustrative".
  STEPS 1–5 (stepper; one candidate per step). Precursors arrive from the bone marrow with no receptor yet, entering at the cortex–medulla junction and moving out into the cortex. Test 1 is read on a cortical epithelial cell (steps 1–3). In step 4 the cortex's round of Test 2 is read on a dendritic cell: in the cortex, bone-marrow-derived cells do most of the deleting; epithelial cells delete poorly. Step 5, the medulla: a medullary epithelial cell with AIRE (violet bodies in its nucleus) shows organ proteins (eye, salivary gland, stomach, insulin); a CD4 cell binds an insulin peptide on MHC class II strongly and is deleted. CD4 binds MHC class II at its side and never touches the peptide; class I has no site for CD4. The letters of the domains (CD4's D1 at class II's β2 domain, for one) are in the name cards and show on a molecule while its card is open.
  STEP 6, THE RUN (reader-started: Run the thymus, Pause, Replay; switch "AIRE on/off"). 1,000 candidates at every width, one dot each, start as empty rings and are sorted into fate bands, grey, red and blue: 790 die of neglect, 135 are deleted in the cortex and 27 in the medulla, 28 never bind self strongly and leave, and 20 are organ-reactive. With AIRE on, 18 of the 20 are deleted in the medulla and 2 escape; with AIRE off, 6 are deleted and 14 escape (most organ proteins vanish from the medulla, a few remain). Beside them stand the dial and the medullary epithelial cell, with or without AIRE and its organ proteins. Escapees are ringed in red, among the dots and as a slice inside Strong: binding to self is the receptor's, so the dial holds 79 · 3 · 18 in both AIRE states; only the strong binders' fate changes. Result line: "About 3 in 100 survive — close to the mouse estimate"; with AIRE off, "With AIRE off, 14 organ-reactive T cells escaped." Proportions are illustrative, from mouse studies (about 3 % mature; about six deleted per survivor; most deletion in the cortex).
  GUARDRAILS. The test selects and never reshapes a receptor. Thymocytes die by their own apoptosis (neglect: no survival signal; deletion: a strong signal); macrophages only clear the dead cells. No regulatory T cells or FOXP3 here. Hover, tap or keyboard names any part.
steps:
  1. A thymocyte has just built its random T-cell receptor in the thymus. The receptor may be useful, useless or dangerous; two tests decide which.
  2. Positive selection, in the cortex. This receptor can't bind the body's own peptide–MHC complexes at all, so the cell gets no survival signal and dies by apoptosis within days: death by neglect, the most common fate.
  3. This receptor binds a self-peptide on MHC class I weakly, the sweet spot. The cell passes positive selection and commits to becoming a CD8 killer T cell.
  4. Negative selection. This receptor binds a common self-peptide with high affinity, and the strong signal triggers the cell's apoptosis. Most deletions happen here, in the cortex.
  5. Negative selection continues in the medulla, where AIRE makes epithelial cells display proteins from other organs, such as insulin. This CD4 cell binds an insulin peptide strongly and is deleted.
  6. Run a thousand candidates: only about 3 in 100 survive. Then switch AIRE off to see which organ-reactive cells get through.
alt: An animation of T-cell selection in the thymus. A magnified view shows a developing T cell's random receptor meeting a self-peptide on MHC, and a dial of binding strength reads the result: no contact means death by neglect, a loose fit means survival as a CD4 or CD8 T cell, and a tight fit means deletion. In the medulla, the thymus's core, AIRE makes cells display proteins from other organs, so T cells that react to them are deleted. In a run of 1,000 candidates, one dot each, about 3 in 100 survive; with AIRE off, 14 organ-reactive T cells escape instead of 2.
:::

In a classic mouse study, mature T cells left the thymus at only about 3 percent of the rate at which new thymocytes were being made[^4]; roughly 97 percent die inside. A later count found about six thymocytes deleted for every one that survives[^5]; with so few survivors, the deleted cells are only about a fifth of all thymocytes, and most of the rest die of neglect. The thymus only keeps or discards cells; it never improves a receptor.

:::key-idea
A new T cell survives the thymus only if its receptor binds the body's own peptide–MHC complexes weakly. No binding means death by neglect (failed positive selection); strong binding to self means deletion (negative selection). Only a few percent pass.
:::

:::deep-dive Inside thymic selection
Death in the thymus is hard to measure, because macrophages clear dying thymocytes so efficiently that few remain to be counted.

In 1990, Egerton, Scollay and Shortman labeled dividing thymocytes in mice with a radioactive tracer and followed them as they matured. They compared how fast mature T cells appeared with how fast "double-positive" thymocytes (immature cells still carrying both CD4 and CD8) were made. The result, about 3 percent, matched the rate at which new T cells leave the thymus[^4].

In 2013, Kristin Hogquist's group bred mice lacking Bim, a protein that thymocytes need in order to undergo apoptosis after a strong signal, and added a fluorescent reporter that glows after strong receptor signaling, so that cells that would have been deleted survived and could be counted. About six cells were marked for deletion for every one that completed positive selection, and roughly three-quarters of deletions happened early, in the cortex[^5]. More thymocytes reacted strongly to MHC than weakly, which the authors argued is inconsistent with purely random recognition: T-cell receptors seem inherently biased toward MHC.

A randomly built receptor could just as well bind a whole protein drifting past, as an antibody does. Requiring MHC recognition focuses the entire T-cell population on MHC displays, and so on information antibodies never get: fragments of what is going on inside cells. The receptors' built-in bias is not enough; the thymus enforces the focus. In mice lacking both MHC and the CD4 and CD8 co-receptors, the thymus produced T cells that recognized their targets with no MHC involved, one of them an ordinary surface protein[^25][^26]. Normally, most of Lck, the enzyme that launches the receptor's signal, is bound to CD4 and CD8, which bring it to the receptor only when they too bind MHC; only MHC-focused receptors can then signal and pass. Without the co-receptors, Lck is free to serve a receptor that binds a target other than MHC[^26]. A CAR (chimeric antigen receptor), the engineered receptor of CAR-T cell therapy ([Chapter 10](10-cell-therapy.html)), binds an intact surface protein: it is, in effect, the kind of receptor positive selection would have screened out.

A thymocyte that fails positive selection can sometimes reshuffle one chain of its receptor and try again, which is a fresh random draw, not learning.

In the medulla, AIRE is only the best-understood of several gene regulators that let thymic epithelial cells display organ proteins; collectively, mouse thymic epithelial cells express more genes than any other cell type known[^3].

These numbers come from mice. Human thymic selection follows the same rules, but its proportions are much harder to measure. The human thymus is most active early in life and shrinks with age, though it keeps producing some new T cells in adults.
:::

## Tolerance outside the thymus

{{tolerance|Tolerance}} is the immune system's restraint toward the body's own molecules. The part established in the thymus, mainly by negative selection, is called central tolerance, and it is incomplete. In one study of healthy people's blood, T cells recognizing a protein made only by male cells (self for men, foreign for women) were only about three times rarer in men than in women[^6]. Deletion prunes self-reactive T cells without eliminating them. A receptor that recognizes a self-peptide often also recognizes similar microbial peptides, so eliminating every self-reactive T cell, the authors argue, would leave gaps that microbes could exploit[^6].

The body has further safeguards outside the thymus, together called peripheral tolerance, and they work in layers. The first is *ignorance*: many self-reactive T cells never meet their target. Naive T cells keep mostly to the blood, lymph and lymph nodes ([Chapter 4](04-presentation.html)), and a protein made only in, say, the pancreas reaches a node in tiny amounts, if at all, and without an alarm.

Ignorance can be broken. In mice engineered to make a viral protein in their insulin-making cells, T cells against that protein ignored those cells until infection with the virus activated the T cells, which then destroyed the insulin-making cells; the mice became diabetic[^27].

The second layer is {{anergy|anergy}}, the lasting unresponsive state described in Chapter 4: a T cell that recognizes its target without {{costimulation|costimulation}}, the confirming signal 2, stays alive but stops responding. The male-protein-specific T cells in men were largely anergic[^6].

The third layer is {{regulatory-t-cell|regulatory T cells}}, or Tregs: a small minority of CD4 T cells that suppress immune responses rather than drive them. Some come straight from the thymus, where a few CD4 cells whose affinity for self is high, but not quite high enough for deletion, are spared and take on this role[^5][^7]. Their identity is set by {{foxp3|FOXP3}}, a {{transcription-factor|transcription factor}}: a protein that binds DNA and controls which genes a cell expresses. Because of FOXP3, a Treg recognizing its self-target suppresses the response instead of joining the attack[^7].

Tregs work in three ways. They consume {{il-2|IL-2}} (interleukin-2), a growth signal other T cells need; they secrete suppressive {{cytokine|cytokines}}, the signaling proteins immune cells use to instruct each other; and they use {{ctla-4|CTLA-4}}, one of the T cell's brakes, to make {{dendritic-cell|dendritic cells}} less able to activate other T cells[^8][^9]. Tumors recruit Tregs too ([Chapter 7](07-escape.html)).

Other Tregs form outside the thymus, notably in the gut, where Tregs are especially active: a single layer of cells separates the body from tens of trillions of bacteria, and some bacteria always get across. There, local signals such as the cytokine {{tgf-beta|TGF-β}} (transforming growth factor beta) induce newly activated helper T cells to differentiate into Tregs, and in mice so does butyrate, a fatty acid that gut bacteria make from fiber[^28]. Releasing T-cell brakes to treat cancer can inflame the gut (Chapter 8), and gut bacteria appear to influence how well that treatment works (Chapter 12).

A mouse strain showed what happens without Tregs. In the late 1940s, a colony at Oak Ridge, Tennessee, produced scaly, stunted "scurfy" males that die 16 to 25 days after birth, their organs infiltrated by T cells. In 2001, Mary Brunkow, Fred Ramsdell and colleagues traced the cause to a broken gene on the X chromosome, which they named *Foxp3*[^10].

Boys born with a faulty human *FOXP3* gene develop the corresponding rare disease, IPEX, with severe {{autoimmunity|autoimmunity}} in infancy. Brunkow and Ramsdell shared the 2025 Nobel Prize in Physiology or Medicine with Shimon Sakaguchi, who had identified regulatory T cells in 1995 and later showed that FOXP3 controls them, for discoveries about peripheral immune tolerance[^7].

The last layer is built into every T cell: inhibitory receptors called {{checkpoint|immune checkpoints}}, or brakes. Because they act while a response is under way, they are described below, after the sections on killing and help.

:::key-idea
Self-tolerance is defense in depth: central tolerance in the thymus removes the most dangerous T cells; peripheral tolerance (ignorance, anergy, Tregs and the brakes) catches most of the rest. No layer is perfect, but together they usually hold.
:::

## The kill

A CD8 T cell that leaves the thymus, is primed (first activated) in a {{lymph-node|lymph node}} by a dendritic cell displaying its peptide ([Chapter 4](04-presentation.html)) and multiplies into thousands of copies becomes an {{effector-t-cell|effector T cell}} that patrols the tissues, checking the shop window of each cell it touches.

Unlike its first activation, a kill needs no costimulation from the target, only recognition, and very little of that: in lab experiments, as few as three matching peptides among many thousands of molecules on display triggered a kill[^11].

The T cell flattens against its target and surrounds the contact with a ring of {{adhesion-molecule|adhesion molecules}}, sealing off a narrow cleft. This organized contact zone is the {{immunological-synapse|immunological synapse}}, and the seal helps confine the toxic proteins the T cell then releases to this one cell. The T cell's centrosome, the hub of its internal protein filaments, then moves to face the target. It brings along the cytotoxic granules, vesicles packed with toxic proteins, which fuse with the T cell's membrane and empty into the cleft.

Two of those proteins do the damage, the same pair that natural killer cells use ([Chapter 2](02-innate.html)). {{perforin|Perforin}} binds the target's membrane, assembles into rings and forms pores through it, and {{granzyme|granzymes}}, a family of proteases (enzymes that cleave other proteins), pass through the pores. Filmed under a microscope, human killer cells made their targets' membranes leaky in as little as 30 seconds. The targets repaired the pores within about 80 seconds, but by then enough granzymes were inside, and the targets began rounding up (drawing into a sphere) within two minutes of the pores opening[^12].

Granzymes mostly do not destroy the cell directly; they activate its own apoptosis program, the same programmed death that failed thymocytes undergo. The target cleaves its DNA into fragments and dismantles its internal structures, which stops it making new virus, and packages itself, along with any finished virus still inside, into membrane-wrapped fragments that {{macrophage|macrophages}} engulf without triggering inflammation[^37]. Bursting would spill virus and debris; apoptosis usually does not. Some targets do burst: if a cell contains proteins called gasdermins, as some tumor cells do, granzymes can cut these into fragments that form pores in its membrane from within, and the cell ruptures and causes inflammation, a form of death called pyroptosis[^38].

Killer T cells have a second route: a surface protein called {{fas|Fas ligand}}, which binds a "death receptor" called Fas on the target and triggers the same apoptosis program.

The T cell then detaches, unharmed, and moves on. In virus-infected mice, single killer T cells eliminated roughly 2 to 16 infected cells per day, slower than in a dish and often in brief contacts while moving[^13]. Infected cells hit by more than two killer T cells were more likely to die, which suggests that damage adds up across hits from different T cells[^13]. When a virus made its host cells hide their MHC class I, the T cells failed[^13]; {{tumor|tumors}} use the same trick ([Chapter 7](07-escape.html)).

Killer T cells also secrete {{ifn-gamma|interferon-gamma}} (IFN-γ) and {{tnf|tumor necrosis factor}} (TNF), an inflammatory cytokine that can kill some tumor cells directly. Unlike perforin and granzymes, IFN-γ diffuses into the surrounding tissue, where it makes nearby cells display more MHC, activates macrophages to kill the microbes they engulf (Chapter 2) and slows the growth of some tumor cells. It also makes nearby cells display {{pd-l1|PD-L1}}, which engages {{pd-1|PD-1}}, one of the T cell's brakes, in a feedback loop described below.

:::figure ch05-kill
title: How a killer T cell kills
goal: After stepping through, the reader understands that a killer T cell kills by direct contact (recognize, seal and aim, perforate, deliver granzymes), that the target dies by its own tidy self-destruct program, and that the T cell survives and moves on.
kind: stepper
stage: focus
spec: |
  The canonical contact kill (FIGURE-AUDIT §2 E, §4 rule 6), drawn in Focus on the kit. One contact at two scales: a cell-scale scene (micrometers) and one loupe on the contact (nanometers), the only place perforin and granzymes appear.

  CAST. An activated killer (CD8) T cell; its target, about 1.8x its diameter, which the "Target" toggle makes a virus-infected body cell (sand, four red virions inside) or a cancer cell (plum, irregular, large dark nucleus); two to five body cells; a macrophage (step 6); a second target (pale in step 1, reached in step 7). Every cell shows MHC class I pins; the target adds three foreign or mutant peptides among self ones, and the stage states the real denominator (many thousands). Self peptides are grey, a viral one vermilion all through, a mutant one grey with one vermilion bead. The steps are identical in both modes; only the target's look and the peptide's name change.

  SCENE. The killer docks on top of its target, so the cell-scale contact and the loupe (T cell above the cleft, target below) face the same way. Cell steps (1, 3, 6, 7, 8) draw the scene large, with a column that names each part where it acts and counts the outcome. Loupe steps (2, 4, 5) shrink the killer and its target to a small, pale view beside the loupe, wholly inside the frame.

  LOUPE. Step 2: the TCR head to head on the foreign peptide in MHC class I, the recognition ring and "+", CD8 on α3 of the same MHC; beside it, two self-peptide MHCs face receptors that do not fit them and are passed over. Steps 4–5: the adhesion ring in section (LFA-1 gripping ICAM-1) at both edges of the cleft; a granule fused beside the receptor cluster, inside the ring; perforin in three beats (single molecules bind the target's membrane, gather into a ring, insert as a pore), plus the pore seen from above (~20–24 subunits; in step 4, and on tablets and phones in step 5 too, with a granzyme in it); granzymes, darker and two-lobed, in the cleft, then through the pore. Perforin is never a dart. LFA-1–ICAM-1 really spans a wider gap (~40 nm) than the TCR (~15 nm); both share the cleft here, covered by "Not to scale".

  STAGE TAGS. "Not to scale" always, and "Time compressed" from step 4 on (small capitals, top right). No micrometer scale bar. Invented counts (the 3-in-180 tally, the neighbour's 6 → 12 and 0 → 4) carry an "Illustrative" note.

  CLOCK. A HUD at the top left, "Time since pores opened", on steps 4–6: step 4 "0 s" with the note "Pores open as soon as ~30 s after the T cell's calcium signal" (Lopez reports 30 s as the fastest, not the typical time); step 5 "≤ 80 s: pores reseal" with "Repair begins within ~20 s"; step 6 "≤ 2 min: target rounds up", then "Later" when the fragments form. (Lopez et al. 2013, human killer lymphocytes in culture; each timing has its own reference point, hence "since pores opened".)

  CONTROLS. Back / Next, dots, Play all; Replay (re-runs the current step); the Target toggle. On tablets and phones numbered discs carry the loupe's names to a key below it. Phones: in the loupe steps the loupe replaces the cells, and a "Show the cells" button (a small picture of the two cells, marked "Cells") peeks back.

  STATES PER STEP:
  1. Patrol. The killer crawls past body cells along a dotted path and touches those on its way; self peptides only, so it moves on; it reaches the target. The column is a key to the two kinds of display, MHC I with a self and with a viral or mutant peptide.
  2. Match (loupe). As above; readout "Enough to kill: ~3 matches, among many thousands of MHC I on display", with an illustrative tally.
  3. Seal and aim. The killer spreads and flattens against the target over the three foreign peptides, which now sit in the cleft under the contact, between the adhesion ring's pairs of LFA-1 and ICAM-1. Its centrosome (a small star of microtubules) swings from behind the nucleus to the contact, and the granules follow it there. A face-on view of the contact: receptors in the centre, the adhesion ring (LFA-1 gripping ICAM-1) round them, and the release site beside the receptors. The ring need not be complete: ~3 matches can kill, ~10 build a full ring (Purbhoo et al. 2004).
  4. Fire (loupe). The granule fuses: the T cell's membrane bends up into the granule's wall, which opens to the cleft, and its contents leave through the opening. Perforin's three beats; clock "0 s".
  5. Enter (loupe). The gathering ring inserts as a second pore; granzymes pass through the pores into the target. The first pore (opened at 0 s) has resealed; the later one is still open, a granzyme in it; clock "≤ 80 s".
  6. Apoptosis. The target's own program: it rounds up, blebs, its nucleus breaks, and it ends as membrane-wrapped fragments; a finished virion can stay inside one (apoptosis stops new virus but does not dismantle finished virions). A macrophage has engulfed one fragment and holds the next. A small strip shows the order: program on, rounds up, fragments. Nothing spills; no sparks, no explosion. The killer, in full colour with its six remaining granules dispersed, stays in contact (no longer pressed flat) while the target rounds up, and lets go as it breaks into fragments: at the end of the step it stands a little way off ("unharmed, letting go").
  7. Release and repeat. The killer, intact, crawls to a second target, where it docks. On stage: "In living mice: roughly 2–16 kills per T cell per day, often in brief, moving contacts; tough targets often need several T cells" (Halle et al. 2016).
  8. Ripples. Docked on its second target, the killer secretes IFN-γ (the kit's dimer) during the contact: dimers crowd its edge and thin out with distance; it spreads widely. Neighbours gain MHC class I and PD-L1 over hours (unengaged: no PD-1, no "−"), named "the ligand of a T-cell brake", never "a brake". One neighbour, "Before" and "Hours later", with illustrative counts. This hands off to the brakes figure.

  ACCURACY GUARDRAILS: the T cell is not harmed and does not engulf the target; perforin makes pores, it does not blow the cell apart; the death is the target's own apoptosis program; granzymes are delivered into the target through the synapse, while IFN-γ diffuses widely. No flashes, no gore, no war imagery.
  REDUCED MOTION: each step's end state.
steps:
  1. A killer T cell crawls through the tissue, checking the peptides on each cell's MHC class I. Almost all are ordinary self-peptides, so it moves on.
  2. The T-cell receptor binds a foreign or mutant peptide in MHC class I, and CD8, the co-receptor, binds the side of the same MHC molecule and stabilizes the contact. A handful of matching peptides is enough.
  3. The T cell surrounds the contact with a ring of adhesion molecules, sealing a narrow cleft, the immunological synapse. It then moves its cytotoxic granules to the synapse.
  4. The granules fuse with the T cell's membrane and release their contents into the cleft. Perforin binds the target's membrane, assembles into rings and forms pores.
  5. Granzymes, proteases that cleave the target's proteins, pass through the pores. The target repairs the pores within about 80 seconds, but by then enough granzymes are inside.
  6. Granzymes activate the target's own apoptosis program. The target rounds up within minutes, then breaks into membrane-wrapped fragments that macrophages clear without inflammation.
  7. The T cell, unharmed, moves on to its next target. In living tissue, killing is slower than in a dish and often takes several T cells.
  8. The T cell also secretes interferon-gamma. Neighboring cells display more MHC and soon also PD-L1, the ligand of a brake receptor on T cells.
alt: A step-by-step animation of a killer T cell destroying an infected or cancerous cell. The T cell recognizes a foreign or mutant peptide on the target's MHC class I, seals a tight contact called the immunological synapse and moves its cytotoxic granules to it. Perforin forms pores and granzymes enter, activating the target's own apoptosis program; the target breaks into fragments that a macrophage engulfs, and the unharmed T cell moves on. Its interferon-gamma makes neighboring cells display more MHC and PD-L1, the ligand of a brake receptor.
:::

:::key-idea
A killer T cell kills by contact: it forms an immunological synapse with its target and delivers perforin and granzymes, which trigger the target's apoptosis. The T cell survives and moves on to the next.
:::

:::deep-dive Inside the lethal hit
Seen face-on, a mature immunological synapse looks like a bull's-eye. T-cell receptors bound to peptide–MHC cluster in the center, surrounded by a ring of adhesion molecules (the {{integrin|integrin}} LFA-1 on the T cell binding ICAM-1 on the target). The granules are modified {{lysosome|lysosomes}}, the digestive compartments described in [Chapter 2](02-innate.html), and the centrosome moves up against the synapse to deliver them along its microtubules, the filaments that radiate from it.

A perfect bull's-eye isn't required. Using single-molecule labeling, Purbhoo and colleagues found that killer T cells could detect even a single foreign peptide–MHC, needed about ten to form a mature synapse with a full calcium signal, but only about three to kill[^11]. The calcium signal, a rise of calcium inside the T cell, relays the receptor's signal and drives granule release.

Perforin leaves the granules as single molecules, which need the calcium in the cleft to bind the target's membrane and assemble into pores. In human cells, pores formed in as little as 30 seconds after the killer cell's calcium signal, and the target began repairing them within 20 seconds of their opening[^12]. Granzyme B, the best-studied granzyme, cleaves and activates the target's caspases (the proteases that carry out apoptosis) and also damages its mitochondria by a second route. That redundancy makes the death hard for viruses to block.

Experiments on mouse killer cells, published in 2019, suggest why perforin spares the killer itself, which lets one killer attack target after target. At the synapse, the killer's own membrane is packed with tightly ordered lipids that perforin has difficulty entering, and a lipid exposed on its surface there, phosphatidylserine, binds and inactivates stray perforin[^29].

The Fas route works differently: Fas ligand on the T cell engages Fas on the target, which directly activates the target's caspases. The Fas system also prunes T cells that are stimulated over and over. Children born with faulty *FAS* genes accumulate huge numbers of lymphocytes, their lymph nodes swell, and they develop autoimmunity, a condition called autoimmune lymphoproliferative syndrome (ALPS)[^30]. Fas is not what mainly ends the response to a short infection, however: in mice, the contraction (die-off) of an acute response needed only Bim, the internal trigger of apoptosis that deleted thymocytes also use; Fas joined in mainly during a chronic infection and in preventing autoimmunity[^31].
:::

## The helpers

Helper (CD4) T cells rarely kill. They recognize peptides on the MHC class II of {{antigen-presenting-cell|antigen-presenting cells}} and coordinate other immune cells through cytokines and direct contact.

AIDS shows what happens without them. HIV infects and destroys helper T cells. Before effective drugs, people whose helper cells had dwindled fell ill with infections that a healthy immune system easily controls[^14], even though their killer T cells had not disappeared.

Three of the helpers' jobs matter most here. **First, they license dendritic cells.** A dendritic cell can display peptides on class II, which helpers recognize, and, through {{cross-presentation|cross-presentation}} ([Chapter 4](04-presentation.html)), on class I, which killers recognize. When a helper finds its match on such a cell, CD40 ligand, a surface protein on the helper, binds its receptor, {{cd40|CD40}}, on the dendritic cell. The "licensed" dendritic cell raises its costimulatory molecules and cytokine output, and primes killer T cells far more strongly[^15].

**Second, helpers enable {{b-cell|B cells}}** to make strong, long-lasting {{antibody|antibodies}} ([Chapter 3](03-adaptive.html)). A B cell internalizes whatever its receptor binds and presents fragments of it on class II. A helper that recognizes one of those fragments binds the B cell through the same contact it uses for licensing, CD40 ligand to CD40. It adds cytokines that drive the B cell to multiply, to refine its antibody by {{somatic-hypermutation|somatic hypermutation}} and to change the antibody's constant region by {{class-switching|class switching}}. Two different cells must therefore recognize the same microbe: the B cell an {{epitope|epitope}} on the intact microbe, the helper a peptide fragment of it. Because self-reactive helpers are deleted in the thymus or held in check outside it, this also guards against self-reactive antibodies (Chapter 3).

**Third, they sustain killers**, in part through IL-2. Killer T cells primed without help respond more weakly and form poorer {{memory-cell|memory}}, so they protect less well when the same infection returns[^15].

Helpers differentiate into several types. Against viruses and tumors, the most important are {{th1|Th1 ("T helper 1") cells}}, which secrete IFN-γ, activate macrophages and support killer T cells. In mouse tumor models, increasing help markedly strengthens the killer response[^15].

:::deep-dive Helper types and how help is delivered
Which type a helper becomes depends mostly on the cytokines present when it is activated (signal 3 of [Chapter 4](04-presentation.html)), and these reflect what the dendritic cell's {{pattern-recognition-receptor|pattern-recognition receptors}} detected: IL-12, made after sensing many viruses and bacteria, steers new helpers toward Th1, while other mixtures favor other types. Once a type is established it tends to reinforce itself, because each type's cytokines favor its own kind and suppress the others: IFN-γ from Th1 cells dampens the Th2 program, and IL-4 from Th2 cells dampens the Th1 program[^32]. Because most cytokines act over short distances, this reinforcement is local, so different sites in the body can run different programs at the same time. The main types are:

- **Th1** cells make IFN-γ (their defining transcription factor is T-bet). They act against viruses and microbes that live inside cells, activate macrophages, support killer T cells, and are the helper type most associated with tumor control.
- **Th2** cells make IL-4, IL-5 and IL-13. They organize defenses against parasitic worms and drive allergies.
- **Th17** cells make IL-17 and defend barrier surfaces against fungi and some bacteria. When overactive, they contribute to autoimmune diseases such as psoriasis.
- **T follicular helper (Tfh)** cells work inside lymph nodes, selecting which B cells continue to refine their antibodies by somatic hypermutation. Most vaccines depend on them.
- **Regulatory T cells**, described above, restrain other immune cells.

These categories are useful, not rigid: cells can show mixed features and shift with circumstances. Some CD4 T cells can even kill directly, recognizing MHC class II on their targets.

In licensing, CD40 signaling makes the dendritic cell raise costimulatory molecules (CD80 and CD86, the two {{b7|B7}} molecules, and CD70) and secrete IL-12, which also drives killer T cells toward full effector function. In cancer, a dendritic-cell subset specialized in cross-presentation is thought to be the main platform where help reaches tumor-specific killers[^15].

Licensing once seemed to require an improbable meeting, since a matching helper, a matching killer and a dendritic cell carrying their target are all rare and all moving. Experiments in mice found two solutions. A helper can first condition a dendritic cell, which can then prime a killer on its own[^33]. And a helper and a dendritic cell that have found each other release {{chemokine|chemokines}}, attractant signals that draw passing killer T cells toward them[^34].

The same CD40 contact is essential for B cells. Boys born with a faulty gene for CD40 ligand, which sits on the X chromosome, make plenty of IgM, the early-response antibody of [Chapter 3](03-adaptive.html), but very little IgG, IgA or IgE: their B cells are normal but never get the signal for class switching. The condition is called hyper-IgM syndrome[^35].
:::

## The brakes

A naive T cell activates only when its receptor recognizes a peptide (signal 1) and {{cd28|CD28}} on the T cell binds {{b7|B7}} on the dendritic cell (signal 2, costimulation), the two-factor authentication of [Chapter 4](04-presentation.html). In the car analogy that gives the brakes their name, CD28 is the accelerator. The T cell then starts dividing ({{clonal-expansion|clonal expansion}}), and within about a week one cell can give rise to thousands.

Expansion this fast needs a way to stop, and mostly it stops itself. As the infection clears, fewer activated dendritic cells bring fresh antigen to the lymph nodes, and effector T cells, which are short-lived by design, die by apoptosis[^31]. About 95 percent of the expanded T cells die this way, in the phase called contraction ([Chapter 3](03-adaptive.html)). In mice, contraction kept to the same schedule however long the infection lasted and however much antigen was displayed, which suggests that much of it is programmed early in the response[^39].

The brakes are a second control, active while the response is under way: inhibitory receptors on the T cell that keep the response from overshooting and limit damage to the tissue. The two best-understood brakes, CTLA-4 and PD-1, act at different times and places[^16].

**CTLA-4: a brake on priming.** CTLA-4 appears on T cells after activation and builds up over the following days. It is a close relative of CD28 and binds the same B7 partners, but with much higher affinity[^16]. As it accumulates, it outcompetes CD28, which is still present but finds less B7 to bind.

CTLA-4 can also remove B7 molecules from the dendritic cell's surface and degrade them, leaving less B7 for every other T cell that later visits that dendritic cell[^9]. Because B7 sits mainly on dendritic cells in lymph nodes, CTLA-4 acts mainly during priming, capping how large a response grows[^16]. Regulatory T cells carry CTLA-4 permanently and restrain other T cells this way: mice whose Tregs alone lack CTLA-4 develop fatal autoimmunity, and their Tregs can no longer lower B7 on dendritic cells[^8].

Mice born without CTLA-4 show how much this brake matters: they develop massive T-cell proliferation, their heart, pancreas and other organs are invaded and destroyed, and they die by three to four weeks of age[^17]. That lethal result led many researchers to expect that blocking CTLA-4 in patients would be dangerously toxic[^16]. It does cause serious autoimmune side effects, but a drug blocks the brake only partly and for a while, and most of those side effects can be controlled ([Chapter 8](08-checkpoints.html)).

**PD-1: a brake in the tissues.** PD-1 was discovered in 1992 in Tasuku Honjo's laboratory in Kyoto, in cells undergoing programmed death, hence its name, "programmed death-1"[^18]. Despite the name, PD-1 does not kill T cells; it dampens their signaling. It appears on T cells after activation and stays high as long as they keep meeting their antigen[^16].

B7 sits mainly on dendritic cells, but PD-1's main {{ligand|ligand}}, PD-L1, can be expressed by many kinds of cells, from organ linings to tumor cells, whenever they sense IFN-γ[^16].

That creates a negative feedback loop. A T cell attacks and secretes IFN-γ, the surrounding tissue expresses more PD-L1, PD-1 on the T cell binds it, and the T cell's activity falls. Because the attack itself triggers the loop, PD-1 acts mainly in tissues, during the attack (the effector phase)[^16].

Mice without PD-1 develop autoimmunity too, but milder than without CTLA-4[^16]; even so, in one strain, an autoimmune disease of the heart muscle can kill them through heart failure[^19].

:::figure ch05-brakes
title: Accelerators and brakes
goal: After stepping through, the reader understands that a T cell's activity is a running balance of go and stop signals; that CTLA-4 brakes mainly during priming in the lymph node, by out-competing CD28 for B7 and stripping B7 off dendritic cells; that PD-1 brakes mainly in tissues, when IFN-γ released by the attack makes cells display PD-L1; and that removing either brake causes autoimmunity, catastrophically in the case of CTLA-4.
kind: stepper
stage: focus
spec: |
  STRUCTURE. Drawn in Focus on the kit. A six-step stepper with two phases, "Lymph node: priming" (steps 1–4) and "Tissue: the attack" (steps 5–6). Each step plays a short animation to its end state. No drugs or antibodies: this figure owns why brakes exist and how they work (Chapter 8's ch08-two-brakes adds the drugs).
  Every state is the same sheet: a cell-scale scene; one loupe into the contact where the brake acts, drawn at molecular scale (in step 4 a mouse takes its place); and a fixed ledger of the signals the T cell receives, with the outcome counted under it.
  Stage tags (top right, two at most): "Illustrative" and "Time compressed". Time HUD (top left), running forward: "Lymph node · Days 0–2", "Days 2–3", "Days 3–5", then "Tissue · Days 6–8". A knockout step is the same moment in a different mouse: its HUD reads "Lymph node · No CTLA-4" or "Tissue · No PD-1", and the weeks-long disease is written beside the mouse ("Organs invaded by self-reactive T cells, by 3–4 weeks of age") and in the fact chip.
  SIGNAL LEDGER ("Illustrative"): four rows, "TCR (signal 1)", "CD28 (signal 2)", "CTLA-4" and "PD-1", each with its chip, a status line and a push (right, "+") or pull (left, "−") bar from a centre axis; under them a net-activity bar in three word zones, "Resting · Active · Full throttle" (words, never numbers). The net is the sum of the rows' bars, so identical rows always give an identical net. A dashed ring means no signal (absent, or nothing bound). CTLA-4 sends no "−" of its own here: it works by taking B7 from CD28, so its row holds an unsigned solid disc in its own blue (engaged, sending neither "+" nor "−"); in place of a bar it shows a count, in eight small squares, of the cell's 8 B7 it holds ("held", 6) or has taken in ("taken in", 4), in the same ink; the centre axis skips its row; its effect on the signal shows as CD28's bar shrinking and CD28's "+" chips going out. A note under the ledger: "Simplified: each brake acts mostly where shown".
  MOLECULES (kit, FIGURE-AUDIT §4 rules 5, 7, 8): the TCR reads its peptide head to head with the recognition ring and "+"; `cd28` viridian with a "+" chip at its tail when bound, pale under a dashed ring when its B7 is taken; `ctla4` in the T cell's deep blue, no chip; `b7` pale mint, no sign; `pd1` on the killer only; `pdl1` light carmine on tissue cells; an engaged PD-1–PD-L1 pair has its faces in contact and one "−" chip on the T cell's side, with a ⊣ line from it to the receptor's tails. IFN-γ is the kit's dimer.

  KNOCKOUT TOGGLES. Step 4 shows a toggle "Normal mouse | No CTLA-4" (opens on "No CTLA-4", so the reader can flip back to compare). Step 6 shows a toggle "Normal mouse | No PD-1" (opens on "No PD-1"). After step 6, the stepper unlocks: both scenes become tabs and both toggles stay available (guided, then free).

  SCENE 1: LYMPH NODE. The node, a bean in its capsule with pale B-cell follicles ("LYMPH NODE"); a mature dendritic cell with MHC II (viral peptide) and B7 pins; a helper T cell docking on it; a regulatory T cell (violet), named from step 1, docked on another side. The loupe shows half the contact (a note under it: "Half the contact shown: 4 of its 8 B7"; in step 3, "2 of its 4 B7"): the TCR on MHC II in the middle, CD4 beside it, four B7 on the dendritic cell, CD28 over each and, from step 2, CTLA-4 beside three of them. The outcome: "B7 on the dendritic cell", "B7: 8" beside eight B7 on a strip of membrane; those taken stay as pale outlines.
  - Step 1: the naive helper docks and activates; recognition ring and "+"; CD28 binds all four B7 ("+" on each); ledger to "Full throttle", since no brake exists yet; it divides, 1 → 2 → 4 → 8 copies.
  - Step 2: CTLA-4 arrives at the membrane; three of the four B7 move from CD28 to CTLA-4 (6 of the cell's 8; a small arrow for each), and those CD28s' "+" goes out. Ledger: CD28 falls to "bound to 2 of 8 B7", CTLA-4 "holds 6 of 8 B7", the net falls into "Active".
  - Step 3: two CTLA-4–B7 pairs are pulled into the T cell, where the B7 is broken down in endosomes (trans-endocytosis); the dendritic cell's B7 pins and the count drop to "B7: 4" (the loupe's B7: "half are gone"); the regulatory T cell gets its gloss ("strips B7 too"); the copies stay at 8, "leveling off"; the net stays in "Active".
  - Step 4 ("No CTLA-4"): the loupe gives way to a mouse seen from the side, its organs laid open; helper clones without a cap fill the node (and, on desktop, spill out of it), a quarter of them self-reactive (deeper blue, dark outline); self-reactive T cells, drawn like those clones, sit in the lungs, heart, liver and pancreas ("Organs invaded by self-reactive T cells, by 3–4 weeks of age"); the regulatory T cell's gloss changes ("no CTLA-4 either: B7 not stripped"), since the disease comes largely from the missing Treg CTLA-4; B7 stays at 8; CTLA-4 "absent"; the net at "Full throttle", as in step 1. Chip: "In mice born without CTLA-4, many T cells, mostly helpers, activate against self and invade organs; death by 3–4 weeks. Losing CTLA-4 from Tregs alone is enough to cause fatal disease." "Normal mouse" is the step 3 end state.

  SCENE 2: TISSUE. A row of seven body cells on the tissue below them, two of them infected (red virions inside, viral peptides on MHC I pins); an activated killer T cell with PD-1 pins above them. The loupe shows the killer's contact with the second infected cell: the TCR on MHC I (ring and "+"), and PD-1 over PD-L1. The outcome: "Infected cells killed", "0 of 2" over the two cells, drawn small.
  - Step 5: the killer kills the first infected cell (it turns apoptotic; "1 of 2") and releases IFN-γ; every cell then shows PD-L1 and one more MHC I. The killer crawls to the second infected cell and stays in contact; PD-1 binds PD-L1 ("−" on; PD-1 is named on the T-cell side: "binds PD-L1: a “−” signal that slows the attack"), which damps the receptor's "+": the net falls within "Active", no granules cross and the count stays at "1 of 2" ("Spared, for now", with "signal too weak to kill" on wide and tablet layouts).
  - Step 6 ("No PD-1"): no PD-1 pins; PD-L1 is unbound ("nothing to bind"); a granule opens through the T cell's membrane ("Granule: releases perforin and granzymes") and its contents cross; the second infected cell dies ("2 of 2"); more IFN-γ; its healthy neighbours are stressed (yellow stress signals on their surface), never killed (killers kill only cells showing their peptide): "Neighbors stressed: self-reactive T cells go unchecked too", and their card adds that autoimmunity follows over months; the net returns to its level before PD-1 engaged, in "Active". Chip: "Mice without PD-1 develop autoimmunity too, but milder than without CTLA-4 (in one strain, a fatal disease of the heart muscle)." "Normal mouse" is the step 5 end state.

  CONTROLS. Back / Next, grouped dots, Play all. "CTLA-4: Normal mouse | No CTLA-4" at step 4 and "PD-1: Normal mouse | No PD-1" at step 6, each opening on the knockout, with the fact chip while a knockout is on. After step 6 a "Scene: Lymph node | Tissue" switch (steps 4 and 6) and both toggles stay (guided, then free).
  NAMES. Hover, tap or keyboard names every cell, molecule and organ in the stage. The B7 card carries the info chip "B7 = two proteins, CD80 and CD86. CD28 and CTLA-4 bind both; CTLA-4 binds much more tightly."; the ledger's note carries "Simplification: each brake mostly works where shown, but also acts in the other place to some extent."

  ACCURACY GUARDRAILS:
  - Brakes dampen signaling; they never kill the T cell.
  - CD28 is present on the naive T cell before activation; CTLA-4 appears only after activation (Tregs always carry it).
  - B7 sits on the dendritic cell, not on ordinary tissue cells. PD-L1 can appear on many cell types when they sense IFN-γ.
  - Do not show PD-1 changing contact time or motility in either direction: the evidence differs by setting (Fife et al. 2009; Zinselmeyer et al. 2013).
  LAYOUTS: desktop puts the scene and loupe left, the ledger right with the outcome count under it; tablet and phone stack scene, loupe and ledger (the phone's outcome count sits at the top), within about 1.3 phone screens; the toggles take full rows on phones.
  REDUCED MOTION: each step shows its end state; toggles swap end states without animation.
steps:
  1. In the lymph node, a dendritic cell presents a matching peptide. The receptor supplies signal 1; CD28, binding B7, supplies signal 2. The T cell activates and starts dividing.
  2. Over the next days, the T cell expresses CTLA-4. It binds the same B7 molecules as CD28, but with much higher affinity, outcompeting CD28.
  3. CTLA-4 can also remove B7 from the dendritic cell and degrade it; regulatory T cells, which always carry CTLA-4, do much of this. With less B7 available, the response levels off instead of growing without limit.
  4. Remove CTLA-4 and nothing caps the response. In mice born without it, many T cells, mostly helpers, attack the body's organs, and the animals die within three to four weeks.
  5. In the tissue, the attack sets off its own negative feedback. Interferon-gamma from killer T cells makes surrounding cells display PD-L1. When PD-1 binds PD-L1, the T-cell receptor's signal weakens and the T cell kills less.
  6. Remove PD-1 and the feedback loop is broken: T cells keep attacking. Mice without PD-1 also develop autoimmunity, though milder than without CTLA-4.
alt: A six-step animation of a T cell's activating and inhibitory signals, showing the cells, a magnified view of their contact and a running balance of the signals. In a lymph node, a T cell activated through its receptor and through CD28, which binds B7 on a dendritic cell, later expresses CTLA-4, which binds B7 with higher affinity than CD28 and even removes it from that cell, capping the response; in a mouse without CTLA-4, T cells crowd the node and self-reactive ones invade the lungs, heart, liver and pancreas. In an infected tissue, interferon-gamma from a killer T cell makes surrounding cells display PD-L1, which engages PD-1 and weakens the T cell's activating signal, so that a second infected cell is spared; without PD-1 that cell is killed too, and its healthy neighbors are stressed.
:::

Unlike a car on an empty road, which could do without brakes, a T-cell response always runs in or near healthy tissue, so its brakes are never optional. They keep your heart, gut, skin and glands intact every time your T cells respond. That is why releasing them as a cancer treatment (Chapter 8) can cause side effects that look like autoimmune disease, and why tumors that engage the brakes, for instance by displaying PD-L1, can survive ([Chapter 7](07-escape.html)).

:::key-idea
CTLA-4 and PD-1 are brakes that work at different times and places: CTLA-4 mainly during priming in the lymph node, by depriving CD28 of B7; PD-1 mainly in the tissues, when IFN-γ from the attack makes cells display PD-L1.
:::

:::clinic
**Brakes as medicine, in both directions.** A drug called abatacept (Orencia) is the B7-binding part of CTLA-4 fused to an antibody's {{fc-region|Fc region}}, its constant stem. It binds B7 on antigen-presenting cells, depriving CD28 of its ligand, and is used to treat rheumatoid arthritis, an autoimmune disease of the joints, at the cost of a higher risk of infections. Checkpoint inhibitors for cancer do the reverse: antibodies that block CTLA-4 or PD-1 release the brakes so T cells attack tumors harder (Chapter 8).
:::

:::deep-dive How the two brakes work
CTLA-4 spends most of its life inside the cell, cycling between the surface and {{endosome|endosomes}}, the internal vesicles that receive material taken in from the surface. It binds both B7 molecules, CD80 and CD86[^16]. Qureshi and colleagues showed how it removes them: CTLA-4 captures CD80 and CD86 from the opposing cell, internalizes them and degrades them, a process called trans-endocytosis[^9]. Whether CTLA-4 also sends a direct inhibitory signal into its own cell is still debated[^16].

PD-1 works by signaling. Its tail inside the cell recruits SHP2, a phosphatase: an enzyme that removes phosphate groups from proteins. Activating signals work largely by attaching such groups to signaling proteins (phosphorylation), so SHP2 damps the cascade launched by the T-cell receptor and its partners. PD-1 also changes how long T cells stay in contact with other cells, in a direction that depends on the setting. In mice, it kept T cells that had been made tolerant of a pancreatic antigen moving past the dendritic cells that displayed it[^40], but during a persistent viral infection it held killer T cells immobile, and blocking either PD-1 or PD-L1 set them moving again within 30 minutes[^41]. PD-1 has a second ligand, PD-L2, besides PD-L1, and PD-L1 can also bind CD80, adding another layer of cross-talk[^16].

The division of labor (CTLA-4 at priming, PD-1 in tissues) describes where each brake matters most, not the only place it works: PD-1 can also tilt early responses in lymph nodes toward tolerance, CTLA-4 is present on effector T cells too, and PD-1 appears on activated B cells and natural killer cells as well[^16].
:::

## When antigen never goes away

In chronic infections such as HIV or hepatitis B and C, and in many tumors, the antigen never goes away, so T cells keep receiving signal 1 week after week. The usual end of a response, with the antigen cleared and a small population of memory cells left, never comes, and restraint falls to the brakes and to a change in the T cells themselves.

The T cells gradually lose functions. Their capacity to proliferate and to secrete IL-2 fades early; other cytokines and killing decline too, though rarely to zero.[^43][^44] They also accumulate inhibitory receptors: PD-1, plus others such as TIM-3 and LAG-3. This state is called T-cell {{exhaustion|exhaustion}}.

Exhaustion is not fatigue that rest can reverse. Strong, persistent stimulation induces {{tox|TOX}}, a transcription factor that changes which of the cell's genes can be read. The change is {{epigenetic|epigenetic}}, written into the packaging of the DNA rather than its sequence, and it is stable[^20][^21][^22]. T cells lacking TOX at first respond more strongly and cause more tissue damage, then die out[^21].

For this reason many immunologists see exhaustion as an adaptation rather than a failure: it keeps T cells alive and still exerting some pressure, without destroying the surrounding tissue in a response that cannot clear the antigen. Against a chronic virus, that compromise may be the best available outcome; against a tumor, it is the stalemate that treatments try to break.

Exhausted T cells are not all alike. A small reserve of {{stem-like-t-cell|stem-like T cells}}, marked by the transcription factor TCF1, keeps renewing itself and producing new cells, which then lose TCF1 and differentiate into terminally exhausted cells that no longer divide. These stem-like cells express TOX too: they belong to the exhausted family, but they can still divide[^21]. The reserve sits mainly in lymphoid tissue, though in cancer it is also found inside the tumor itself[^23][^24]. PD-1 acts on it in the lymph nodes too: the stem-like cells carry PD-1, and in mice with tumors, dendritic cells in the nodes displayed PD-L1 right beside PD-1-bearing T cells[^23][^42].

In mice with chronic viral infections, when the PD-1 brake was blocked, the burst of new T cells came almost entirely from this reserve[^23]. In mouse tumors, too, only these stem-like (or "progenitor") cells responded; the terminally exhausted cells could not. And in a small study of patients treated with checkpoint inhibitors for {{melanoma|melanoma}}, a cancer of the skin's pigment cells, responders whose tumors held more stem-like cells had longer-lasting responses[^24]; [Chapter 8](08-checkpoints.html) returns to this.

:::figure ch05-exhaustion
title: Exhaustion and the stem-like reserve
goal: After using this, the reader leaves with two pictures. First, an acute response ends, while a chronic one never does and drives T cells into exhaustion, a stable state set up by TOX. Second, releasing the PD-1 brake makes a small stem-like reserve burst into new cells, while the most exhausted cells barely respond.
kind: simulation
stage: focus
caption: Simplified. In chronic viral infection in mice, stem-like cells sit mainly in lymphoid tissue; in tumors they are also found in niches inside the tumor. Curves are illustrative.
spec: |
  MODEL. Deterministic and keyframed, not a random simulation: each mode is a short list of keyframes (below), and every cell, mark, label, readout and chart line is a function of the mode and the day. The same input always gives the same picture. Stage tags (top right): "Illustrative" and "Time compressed". Time HUD (top left): "Day N". The tags and the HUD are drawn in the stage, so name cards can cover them.

  LAYOUT. Drawn in Focus on the kit. One map: the "LYMPH NODE" (the kit's `lymphNode`, with a dendritic cell in it) and an arrow from its hilum into the "Infected tissue / tumor" ("Infected tissue" in acute mode): pale body cells packed round five that can be infected (red virions inside, viral peptides on MHC I) and round the open lane the T cells come in by, the patch's edge following its cells. Side by side on desktop, the names of the lead cell and its marks in the right margin; stacked (node above tissue) on tablets and phones. The state's comparison (READOUTS) stands under the scene beside the chart on desktop, beside the node on tablets, directly under the tissue on phones. Below, on the same plate, the day 0–60 chart, drawn in the kit's grammar: y "Relative level" with no numbers, a playhead, and a legend in a row of its own. The scene leads; the chart is the timeline under it.

  CELLS. One CD8 clone. T cells differ a little in size, the lead cell (the one the margin names) the largest; populations as words ("T cells: none / few / some / many"), never a number. The word counts the T cells drawn in its place (few: 1–2, some: 3, many: 4 or more), so it changes only when the drawn number does. The tissue holds four worn T cells in steps 2–4; the release brings five new ones, so eight are there at day 45 (one worn cell has died) and, exhausted again, at day 60. In the tissue a T cell is docked on an infected cell: its receptor on a viral peptide and, in chronic mode, one PD-1 on the target's PD-L1. The look grades with exhaustion: an effector is deep blue and carries granules; a cell losing function is greyer and slack, with three PD-1; a terminally exhausted cell is the palest, with deeper hollows, five PD-1 and a small dark nucleus whose chromatin is closed in bands. The stem-like cell is a round, deep-blue resting killer with one PD-1 (moderate PD-1) and no granules (it kills poorly); new effector-like cells from the reserve crawl and kill but carry TOX and PD-1 (blocking PD-1 does not remove it); memory cells carry a soft ring in their own blue.
  VALUE RULE. One value order in every state: new effector-like cells and the stem-like reserve are the deepest; an exhausted cell that is not terminal is always darker than a terminal one; a terminally exhausted cell is always the palest, most drained T cell, in a full dark contour. A terminal cell is never darkened to make it a subject. A cell's tone shows its state, never whether it is the step's subject: the stem-like cells are one deep blue from the step where they exist. Two of the tissue's cells become terminal (the same ones from step 3 on) and the others stay exhausted; after a release, the new cells become terminal too.
  Marks (each appears with the step that introduces it), each named beside the mark itself in context ink ("PD-1 brake on" in the deep carmine of the brake), on one representative tissue cell (TCF1 on a node cell that is not dividing). The marks' names stay while a name card is open, and the card keeps off them. The gloss line under a name shows in the step that introduces the mark and in free play when the mark first appears; after that the name stands alone. TOX keeps its gloss wherever its name points at a terminal cell, so it never reads as "TOX means terminal":
  - Recognition: the lead cell's receptor on its peptide, in steps 2 and 3 ("Recognition", "T-cell receptor on a viral peptide").
  - The PD-1 brake: a "−" chip only where PD-1 touches PD-L1, on infected cells and, in the node, on the dendritic cell, from step 2 ("PD-1 brake on", with "PD-L1 holds PD-1: an inhibitory signal" while the named cell still loses function). While PD-1 is blocked, a small Y-shaped antibody covers every PD-1, PD-L1 stands free and no "−" is left ("PD-1 brake released", "a drug covers PD-1 until treatment stops, day 50").
  - TOX: a short row of four pale bars on the nucleus of EVERY cell of the exhausted family, stem-like cells included, from step 3 ("TOX", "every exhausted-family cell").
  - Terminal: the closed, banded chromatin, in terminally exhausted cells only, from step 3 ("terminally exhausted", "TCF1 lost, chromatin closed"). It means terminal differentiation, NOT "has TOX".
  - TCF1: a round pale green body in the nucleus of stem-like cells, from step 3 ("TCF1", "kept"); the cells are named "stem-like (progenitor)" at step 4 (in free play once TOX shows, about day 15, when their name card names them). The reserve itself is drawn in the node from step 2 (it forms in the first weeks).
  - Memory cells (acute mode): the soft ring is their mark, and the function table beside them shows the same ringed cell, "Memory". Their label: "Memory T cells", "fully functional".

  READOUTS. One comparison per state. While the clone expands (from about day 5 in both modes; to day 13 in chronic mode): the function table with one kind of cell, "Effector", four ✓. Step 1 (and acute free play, once memory cells form): one kind, "Memory", four ✓, the baseline for the later tables. Steps 2–4: the function table "Function per cell": four functions (Proliferate, IL-2, IFN-γ, Kill) for two kinds of cell, each a small glyph with its name (a row for each kind on desktop, a column on tablets and phones), marked with the kit's ✓ ≈ ✕ and one line "✓ yes · ≈ partly · ✕ no"; the values are the name cards'. Step 2 compares the same cells at Day 8 and Day 20, step 3 Exhausted with Terminal, step 4 Stem-like with Terminal. From the release (step 5 and free play): the tally "New T cells since release": a row of new-cell glyphs "from the reserve" (none / few / some / many) and a row "from terminal cells" (none, then one glyph: "barely any"); with the reserve removed the first row stays empty, "none". On the stage, the kinds' names: "Memory T cells", "fully functional"; "Losing function"; "terminally exhausted"; "stem-like (progenitor)", with "the reserve renews itself" in step 4 (and in free play when first named); "New effector-like cells", "from the reserve" (at every width); with the reserve removed "Reserve removed", "no stem-like cells left".

  TIME CHART (illustrative curves, not data): "Antigen" (vermilion, dashed), "Specific T cells" (the killer's blue, solid) and "Function per cell" (ink, dotted, from day 6, when the responding cells become effectors), told apart by line style as well as colour. During a release, a pale band "Released to day 50" and a thinner comparison curve, "T cells, no release"; with the reserve removed, the solid line's name is "T cells, no reserve" and the comparison is "T cells, with the reserve".

  KEYFRAMES (relative levels 0–1; illustrative).
  - Acute: day 0 (antigen 0.1, T cells 0.05); day 6 (antigen 1, T cells 0.5, function 1); day 10 (antigen 0.2, T cells 1, function 1); day 14 (antigen 0, T cells 0.8, function 1); day 30 (antigen 0, T cells 0.1, function 1; a few bright memory cells in both compartments); day 60 (same as day 30).
  - Chronic: day 0 and day 6 as acute; day 10 (antigen 0.9, T cells 0.9, function 0.8); day 20 (antigen 0.8, T cells 0.6, function 0.5; TOX on all; the first cells terminal soon after); day 35 (antigen 0.8, T cells 0.5, function 0.3; half the tissue's T cells terminal; a small stem-like group in the lymph node); day 60 (same as day 35).
  - Release (chronic, triggered from the day 35 state; PD-1 stays blocked until day 50, then the brake returns, as when treatment stops): +5 days (the reserve dividing, new effector-like cells on their way; an antibody on every PD-1); +10 days (T cells 0.9, function 0.6, antigen 0.4; a wave of new TOX-marked effector-like cells kills in the tissue; terminal cells unchanged); day 60, if antigen persists (T cells 0.6, function 0.35, antigen 0.6; the new wave has gained more PD-1 and closed chromatin: re-exhaustion).
  - Release with the reserve removed: the stem-like cells are removed at day 35 ("Reserve removed"); +10 days (T cells 0.55, function 0.35, antigen 0.75): only a small, brief effect.
  Self-renewal in the reserve: one stem-like cell divides; one daughter stays and keeps TCF1 (short loop arrow, "stays"), the other loses TCF1 and leaves for the tissue as an effector-like cell ("leaves"), where it wears out in its turn; during the release two divide at once.

  CONTROLS (few, revealed with the steps): segmented control "Acute infection | Chronic infection or tumor"; Play / Pause (plays through the keyframes); Replay (from day 0). At step 5, a button "Release the PD-1 brake" appears (chronic mode, from the day 35 state). After it has been used once, a second button appears: "Remove the stem-like reserve, then try again". No speed control, no drawer, no extra switches. After step 5 all controls stay unlocked (guided, then free).

  NAME CARDS (hover, tap or keyboard; the kit's namer): each cell's kind, one line on what it is, and its four functions in words (Proliferate · IL-2 · IFN-γ · Kill: yes, partly or no; abilities fade in the order of Wherry et al., J Virol 2003 [43]: IL-2 first, with killing, then TNF, which the table leaves out; IFN-γ last; the capacity to proliferate falls early too, but not to nothing at once [44]). Losing function (day 20): IL-2 no; Proliferate and Kill partly; IFN-γ yes. Exhausted (TOX+): Proliferate and IL-2 no; IFN-γ yes; Kill partly.
  - Naive killer T cell: has not met the virus yet; when a dendritic cell in the lymph node presents a viral peptide that fits its receptor, it divides.
  - Stem-like (progenitor) exhausted cell: TCF1 kept, TOX+, some PD-1; renews itself. Proliferate yes; IL-2 and IFN-γ partly; Kill no. Before step 4 names them, the same cells are "Killer T cell in the lymph node: some PD-1; still divides", with "TCF1 kept" and "TOX+" from step 3.
  - Dividing stem-like cell: one daughter stays in the reserve; the other loses TCF1 and leaves as an effector-like cell. (In acute mode, "Killer T cell dividing": clonal expansion.)
  - Terminally exhausted cell: TCF1 lost; PD-1, TIM-3, LAG-3 high. Proliferate and IL-2 no; IFN-γ and Kill partly.
  - New effector-like cell: from the reserve; TOX+, it wears out again.
  - Memory T cell: long-lived; few inhibitory receptors; all four yes.

  ACCURACY GUARDRAILS:
  - Exhaustion is a distinct, stable cell state, not a temporary lack of energy, and it arises from PERSISTENT antigen.
  - TOX marks the whole exhausted lineage, including the stem-like reserve and the new effector-like cells; closed, banded chromatin marks only terminal differentiation (loss of TCF1).
  - Stem-like cells are PD-1-positive (moderate), not PD-1-negative, and kill poorly (low granzyme B: Im et al. 2016; Miller et al. 2019).
  - Re-exhaustion after release follows Pauken et al., Science 2016: the brake returns when the release ends at day 50.
  - The caption under the figure (the `caption` field): "Simplified. In chronic viral infection in mice, stem-like cells sit mainly in lymphoid tissue; in tumors they are also found in niches inside the tumor. Curves are illustrative."
  - This figure shows the biology of releasing the PD-1 brake, not a specific drug: the antibody on PD-1 is drawn small and no product is named. (Chapter 8's ch08-two-brakes names the same cells "stem-like" and "terminal (TCF1 lost)"; it does not name TOX.)
  MOBILE (<600px): compartments stacked (lymph node above, tissue below, a short arrow between them), then the comparison and the chart; buttons full width.
  REDUCED MOTION: steps land on their end states; Play steps through the keyframes as still snapshots.
data: |
  Illustrative shapes only; no real data plotted. The keyframes in the spec define every curve.
steps:
  1. In an acute infection, the virus is cleared within days to weeks. Killer T cells expand, clear the infected cells, and most then die, leaving a small population of fully functional memory cells.
  2. In a chronic infection or a tumor, the antigen never goes away. Week by week, the T cells lose functions and accumulate inhibitory receptors such as PD-1.
  3. Persistent stimulation induces TOX, a transcription factor that commits the persisting cells to an exhausted state. Cells that then lose another transcription factor, TCF1, become terminally exhausted.
  4. The response does not collapse: a small reserve of stem-like T cells keeps TCF1 (and TOX), renews itself and goes on producing new cells.
  5. Release the PD-1 brake. The burst of new T cells comes almost entirely from the stem-like reserve; terminally exhausted cells barely respond. Then remove the reserve and try again: releasing the brake now has little effect.
alt: An animation of killer T cells in a lymph node and in an infected tissue or tumor, above a chart of 60 days. In an acute infection, they expand, clear the antigen and leave a few fully functional memory cells. When the antigen persists, they lose function and accumulate PD-1, a brake that PD-L1 on the infected cells engages; TOX commits them to exhaustion, while a small reserve of stem-like TCF1-positive cells in the lymph node keeps supplying new cells. When a drug antibody covers PD-1, a burst of new T cells comes almost entirely from this reserve; with the reserve removed, releasing the brake has little effect.
:::

:::key-idea
When antigen persists, T cells become exhausted: a stable, restrained state, not fatigue. Releasing the PD-1 brake works mainly by expanding a small stem-like reserve, not by reviving the most exhausted cells.
:::

:::deep-dive The reserve that checkpoint drugs tap
In 2016, Rafi Ahmed's group studied mice chronically infected with lymphocytic choriomeningitis virus (LCMV), the standard model of exhaustion. Among the virus-specific killer T cells, they found a subset that carried PD-1 but also costimulatory molecules such as CD28 and ICOS, depended on the transcription factor TCF1, and lived in the T-cell zones of lymphoid tissues. These cells renewed themselves and gave rise to the more exhausted cells found throughout the body[^23].

Miller and colleagues found the same split in mouse tumors. "Progenitor exhausted" cells kept several functions, persisted long-term and gave rise to "terminally exhausted" cells, which kill but are short-lived. In 25 melanoma patients treated with a combination of two checkpoint drugs, progenitor frequency did not separate responders from non-responders, but among responders, a higher share of progenitor cells went with longer-lasting responses[^24].

TOX is part of what keeps exhausted cells from returning to normal. It is needed both to form exhausted cells and to keep them alive, the stem-like reserve included[^21], and it commits the whole family to an {{epigenetic|epigenetic}} program of exhaustion[^20]. Once that program is in place, releasing a brake alone does not rewrite it. In mice, revived exhausted cells became exhausted again if antigen stayed high and did not turn into normal memory cells once it was cleared; their epigenetic landscape was barely remodeled[^22].

Three consequences matter for treatment. Checkpoint blockade works best when a reserve of stem-like, tumor-specific T cells already exists. Its effect relies largely on generating new cells rather than reviving old ones. And because those new cells face the same persistent antigen, lasting control may require clearing the antigen or combining approaches, questions taken up in [Chapter 8](08-checkpoints.html) and [Chapter 12](12-frontier.html).

Names vary between papers (stem-like, progenitor exhausted, TCF1+ PD-1+, or "Tpex"), but they describe the same family of cells.
:::

## Part I in one infection

The figure below follows one virus infection from its first hour to the years afterward, drawing on all of Part I: the innate alarm and the cells that respond within hours ([Chapter 2](02-innate.html)); dendritic cells carrying viral proteins to a lymph node, where the rare matching T and B cells are found and multiply (Chapters 3 and 4); killer T cells and antibodies about a week later; and the contraction that ends the response, leaving memory cells (Chapters 3 and 5). The adaptive response starts only after the innate alarm and takes about a week, so for the first days the innate defenses act alone.

:::figure ch05-whole-team
title: One infection, start to finish
goal: After stepping through, the reader can retell one immune response in order. They see that the fast innate branch both holds the line and gives the adaptive branch permission to start, that the adaptive branch needs about a week, and that the response ends mainly in die-off once the virus is gone, with memory left behind.
kind: stepper
stage: focus
spec: |
  CONCEPT. Part I's recap map, drawn in Focus on the kit: one airway virus infection, told in place and in time, one step at a time. Every element is a one-line recap that points to the chapter that owns it; nothing is re-taught. One route map in every state: the airway on the left (lumen, a row of ciliated lining cells, tissue), its lymph vessel drawn along its length from a blind start in the tissue, beside the dendritic cell, to the lymph node, and the node's efferent lymph joining the blood, which runs back under everything to the airway. Immune cells meet the lining from below, where its MHC class I stands. Each player enters at its step and stays, pale, where it last was when the action moves on (the value rule). Tablets and phones stack the map: the airway on top, the lymph down the right to the node, the blood up the left back to the airway.

  WHO'S WORKING. Under the map, a ribbon on a stretched time axis of five equal zones ("Hours", "Days", "About a week", "Weeks", "Months–years"; "Time, stretched", no numbers on the height) with three overlapping, illustrative bands, told apart by line style and named on the bands: Innate (a chart ink, solid) peaks over days 1–3; T cells (dashed) rise from about day 4, peak at about a week and contract by about 95% to a memory floor; Antibodies (dotted) rise within days 4–7, stay high through weeks 2–3 and settle to a raised floor. A playhead marks each step's time; the bands in play are deep, the others pale. A "Real sizes" strip gives the true sizes of an antibody, a virus, a red cell and a body cell, which the map draws out of proportion.

  STATES. 1: virions in the lumen; one lining cell infected (viral peptides on its MHC class I). 2: the infected cells release type I interferon (its own sign); a macrophage and a dendritic cell in the tissue sense the virus and release cytokines (small beads in each cell's own colour); neighbours infected; the tissue inflamed. 3: an NK cell (no T-cell receptor) docks on an infected cell with less MHC I and stress signals, beside one it has killed; the dendritic cell, mature, rides the lymph to the node; free virus drains to a B-cell follicle. 4: in the node, one helper and one killer docked on the dendritic cell, each with the recognition ring and "+"; the dendritic cell "licensed"; a second helper of the same clone gives the virus-bound B cell "help". 5: the clones divide ("thousands of copies"); plasma cells and the first antibodies; killers leave by the efferent lymph into the blood. 6: killers in the airway pass a healthy cell (its MHC I shows self) and dock on an infected one; antibodies coat free virus; a macrophage takes a coated virion by the antibodies' tails. 7: as the virus disappears, most expanded T cells die (apoptotic fragments; calm); a macrophage clears the dead; the airway nearly cleared (no free virus; fresh lining cells where the NK cell's targets died; the cell the killers destroyed dying); a killer docked on one of the last infected cells, named as such, its PD-1 bound by PD-L1, with the "−" chip on the T cell (brakes never kill, and they act only on a T cell whose receptor is signalling). 8: memory T cells (a soft ring round each) in the airway and the node and memory B cells in a follicle, more than each clone began with; a long-lived plasma cell in the bone marrow; steady antibodies in the blood.

  CONTACTS. "Show molecular contacts" (it persists across steps) adds one loupe at nm scale: step 4 the helper–dendritic-cell contact (TCR · MHC II with CD4, signal 1, and CD28 · B7, signal 2, their "+" chips inside the helper; CD40L · CD40, licensing, its "+" inside the dendritic cell; CTLA-4 stands free and dimmed beside CD28 · B7, and the line "Anti-CTLA-4 blocks CTLA-4, CD28's rival for B7 (Chapter 8)" points at it); step 6 the killer's TCR on viral peptide–MHC I with CD8, between two MHCs marked "self", and at cell scale, by the macrophage, "Fc · Fc receptor: the macrophage grips the antibodies' tails; some antibody drugs use it"; step 7 the killer on the last infected cell: its TCR on viral peptide–MHC I ("+") and PD-1 · PD-L1 with its "−" ("Anti-PD-1 / PD-L1 block this pair (Chapter 8)"). Drug close-ups stay in Chapter 8 (FIGURE-AUDIT §2 A).

  CONTROLS AND NAMES. Back / Next, dots, Play all; Replay; the contacts toggle. Hover, tap or keyboard names any cell. After step 8, a tapped cell also opens a "Who did what" card under the stage: what it did, and the chapter that introduced it, linked. Fact lines under the stage: step 1 "Inside cells: out of antibodies' reach"; step 7 "As the virus disappears, most expanded T cells die"; step 8 "Same virus again: a response within days", then the closing line "Swap the virus for a tumor…", linking Chapter 7. Tags, stacked at the top right: "Illustrative", "Timings vary by pathogen". HUD: each caption's opening time phrase.

  SCIENTIFIC GUARDRAILS (please keep):
  - Innate and adaptive activity overlap; there is no hard handover.
  - NK cells are innate: no T-cell receptor. They read less MHC class I or stress signals.
  - Antibodies never reach virus inside cells.
  - Helpers coordinate and never kill in this figure. Help strengthens killer priming; it is not a gate.
  - The die-off is mainly programmed death once the virus is gone; the brakes only keep the attack in proportion. Never show brakes killing cells.
  - Killer T cells leave the node in efferent lymph, then reach the blood. Long-lived plasma cells live mainly in the bone marrow.
  - Don't re-chart T-cell numbers (ch05-exhaustion's acute mode does) or the second-exposure curve (ch03-clonal-selection does).
  - Use only the site's canonical timings: innate within hours; dendritic-cell maturation a day or two; an army within about a week, full strength in one to two weeks; about 95% die-off; a second response within three to four days.
steps:
  1. Hour 0. A virus gets into cells lining the airway and starts copying itself inside them, where antibodies can't reach it.
  2. Hours. Infected cells release type I interferons, the antiviral alarm, and macrophages and dendritic cells in the tissue sense the virus's molecular signatures (PAMPs). The area becomes inflamed. (Chapter 2)
  3. Days 1–3. NK cells kill infected cells that display less MHC class I or stress signals. Dendritic cells, activated by the alarm, carry viral proteins through the lymph to the nearest node. (Chapters 2 and 4)
  4. Days 2–5. In the node, the rare helper and killer T cells whose receptors fit get both signals. Helpers license dendritic cells, which then prime killers more strongly, and help the B cells that bound the virus. (Chapters 3–5)
  5. Days 4–7. Each matching cell divides into thousands of copies. Killer T cells leave through the lymph and then the blood; B cells become plasma cells, and the first antibodies appear. (Chapter 3)
  6. About a week in. Killer T cells reach the airway, check the cells' MHC class I and destroy infected ones. Antibodies stop free virus from entering new cells. Until now, the innate defenses have done most of the work in the airway. (Chapters 3 and 5)
  7. Weeks 2–3. As the virus disappears, most of the expanded T cells die. The brakes help keep the attack from overshooting and limit damage to the tissue. (Chapters 3 and 5)
  8. Months to years. Memory cells and long-lived plasma cells remain. If the same virus returns, the response starts within days. A vaccine sets off this sequence without the illness. (Chapter 3)
alt: A map of one virus infection over time: the airway and a lymph node, joined by a lymph vessel and the blood. Within hours, infected cells raise an alarm and innate cells respond; over days, dendritic cells carry viral proteins to the lymph node, where rare matching T and B cells are activated and multiply. About a week in, killer T cells and antibodies clear the virus; then most of the expanded T cells die, leaving memory cells and long-lived plasma cells. A chart under the map shows innate activity peaking in the first days, T cells at about a week, and antibodies later, settling at a raised level.
:::

This system is good at detecting *foreign* things. Cancer is harder: a cancer cell is built almost entirely from your own genes, so most of what it displays is ordinary self, and most T cells that react strongly to ordinary self were removed or silenced long ago. A protein changed by a typo in its gene, however, was never part of that selection. [Chapter 6](06-cancer.html) covers what can make a cancer cell different enough to be recognized at all, and why, unlike a virus, it rarely triggers the right kind of alarm.

:::quiz
Q: A thymocyte's newly built receptor cannot bind any of the body's own peptide–MHC complexes. What happens to it?
- [ ] It is deleted for being too self-reactive — Deletion is for receptors that bind self too strongly; this one binds nothing at all.
- [ ] It leaves the thymus but stays inactive in the blood — Cells that fail positive selection never leave; they die inside the thymus.
- [x] It gets no survival signal and dies of neglect — Without even weak binding to self-MHC, it fails positive selection.
- [ ] It becomes a regulatory T cell — Tregs come from cells with fairly high affinity for self, not from cells that bind nothing.

Q: A killer T cell has recognized an infected cell. Which description of what happens next is right?
- [x] Granzymes enter through perforin pores and trigger the target's apoptosis — The target packages itself into fragments that macrophages clear, and the T cell moves on unharmed.
- [ ] Perforin pores make the target burst open and spill its contents — Perforin only forms small pores; bursting would spread virus and inflammation.
- [ ] The T cell engulfs the target whole and digests it inside — Killer T cells act by contact and cytotoxic granules; macrophages engulf the remains afterwards.

Q: Which statement about the two main T-cell brakes is correct?
- [ ] PD-1 works mainly in lymph nodes, by removing B7 from dendritic cells to deprive CD28 — That describes CTLA-4, not PD-1.
- [x] CTLA-4 works mainly during priming; PD-1 mainly in tissues showing PD-L1 — The two brakes act at different times and places.
- [ ] Both brakes work the same way: by killing overactive T cells outright — Brakes dampen signaling; despite its name, PD-1 doesn't kill T cells.

Q: Why can releasing the PD-1 brake revive a T-cell response against a chronic infection or tumor?
- [ ] Exhaustion is simple tiredness, and releasing the brake cures it — Exhaustion is a stable state set up by TOX, not fatigue.
- [ ] It returns the most exhausted cells to normal — Terminally exhausted cells barely respond; their program largely remains.
- [x] A stem-like reserve responds with a burst of new cells — The burst comes almost entirely from these TCF1-expressing cells.
:::

:::takeaways
- The thymus selects T cells without modifying their receptors: positive selection keeps cells whose receptors bind the body's own peptide–MHC weakly (no binding means death by neglect), and negative selection deletes those that bind self strongly. AIRE extends the test to proteins from organs all over the body. Only a few percent survive.
- Thymic selection (central tolerance) is incomplete, so peripheral tolerance backs it up outside the thymus: ignorance, anergy, regulatory T cells (defined by FOXP3; without them, fatal autoimmunity follows) and inhibitory checkpoints.
- Killer (CD8) T cells kill by contact: an immunological synapse, perforin pores and granzymes trigger the target's apoptosis, and the T cell moves on unharmed.
- Helper (CD4) T cells coordinate the response: they license dendritic cells, enable strong antibody responses and sustain killers. Th1 helpers are the type most associated with tumor control.
- CTLA-4 brakes mainly during priming in lymph nodes (mice without it die within weeks); PD-1 brakes mainly in tissues, triggered by PD-L1 that IFN-γ induces. Brakes protect organs, which is why releasing them causes autoimmune-like side effects.
- When antigen persists, chronic stimulation drives T cells into exhaustion, a stable state set up by TOX. Within the exhausted family, a small stem-like reserve marked by the transcription factor TCF1 keeps the response going and is what releasing the PD-1 brake mainly mobilizes.
:::

## Glossary
- thymus | Thymus | A small organ behind the breastbone, in front of the heart, where T cells develop and are selected. It is most active early in life and gradually shrinks with age.
- t-cell | T cell | A white blood cell that recognizes peptides displayed on MHC molecules using its T-cell receptor. Named after the thymus, where it develops.
- tcr | T-cell receptor (TCR) | The recognition molecule on a T cell, unique to each T cell and its copies, that binds a specific peptide held in an MHC molecule.
- thymocyte | Thymocyte | A developing T cell inside the thymus, before it has passed selection.
- bone-marrow | Bone marrow | The soft tissue inside bones where blood and immune cells, including the precursors of T cells, are made.
- peptide | Peptide | A short chain of amino acids: a fragment of a protein. T cells recognize peptides, not whole proteins.
- mhc | MHC (major histocompatibility complex) molecule | A cell-surface molecule that holds up peptides for T cells to inspect. In humans, MHC molecules are called HLA.
- positive-selection | Positive selection | The thymic test that keeps only thymocytes whose receptors can bind the body's own peptide–MHC complexes at least weakly; the rest get no survival signal and die of neglect.
- apoptosis | Apoptosis | Programmed cell death: an orderly process in which a cell dismantles itself into membrane-wrapped fragments that phagocytes engulf without triggering inflammation.
- mhc-class-i | MHC class I | The MHC molecule on nearly every cell that displays fragments of proteins made inside that cell (its "shop window"). Read by CD8 T cells.
- cd8-t-cell | Killer T cell (CD8 T cell) | A T cell that recognizes peptides on MHC class I and kills cells displaying foreign or abnormal peptides. Also called a cytotoxic T cell.
- mhc-class-ii | MHC class II | The MHC molecule on professional presenting cells such as dendritic cells, macrophages and B cells (and on thymic cells, where T cells are selected), displaying fragments of whatever reaches their endosomes and lysosomes, including material taken up from outside. Read by CD4 T cells.
- cd4-t-cell | Helper T cell (CD4 T cell) | A T cell that recognizes peptides on MHC class II and coordinates immune responses through cytokines and contact signals.
- negative-selection | Negative selection | The thymic test that deletes, by apoptosis, thymocytes whose receptors bind self-peptide–MHC complexes with high affinity. Also called clonal deletion.
- aire | AIRE (autoimmune regulator) | A protein in specialized epithelial cells of the thymic medulla that activates genes otherwise expressed only in other organs, so developing T cells can be tested against those proteins.
- tolerance | Tolerance | The immune system's non-response to the body's own molecules, maintained in the thymus (central tolerance) and throughout the body (peripheral tolerance).
- costimulation | Costimulation (signal 2) | The confirmation signal a T cell needs, in addition to recognizing its peptide, to become fully activated; classically delivered by CD28 binding B7.
- anergy | Anergy | A lasting unresponsive state a T cell enters when it recognizes its target without receiving the confirming costimulatory signal (signal 2). The cell stays alive but no longer responds.
- regulatory-t-cell | Regulatory T cell (Treg) | A type of CD4 T cell, defined by FOXP3, that suppresses other immune cells and prevents autoimmunity.
- foxp3 | FOXP3 | The transcription factor that gives regulatory T cells their identity. Mutations in its gene cause the scurfy disease in mice and IPEX in humans.
- transcription-factor | Transcription factor | A protein that binds DNA and controls which genes a cell expresses. Some set a cell's type and keep it stable, such as FOXP3 in regulatory T cells, T-bet in Th1 cells and TOX in exhausted T cells.
- il-2 | IL-2 (interleukin-2) | A cytokine that drives T cells to multiply. Regulatory T cells consume it, which restrains other T cells.
- cytokine | Cytokine | A small signaling protein that immune cells release to instruct other cells, for example to multiply, attack, move or suppress a response.
- ctla-4 | CTLA-4 | An inhibitory receptor that appears on activated T cells (and permanently on regulatory T cells). It outcompetes CD28 for B7 and can remove B7 from antigen-presenting cells, braking T-cell priming.
- dendritic-cell | Dendritic cell | An immune cell that samples tissues, carries antigens to lymph nodes and activates T cells there.
- autoimmunity | Autoimmunity | An immune attack on the body's own tissues.
- checkpoint | Immune checkpoint | An inhibitory pathway, such as CTLA-4 or PD-1, that limits T-cell activity to prevent autoimmunity and tissue damage.
- lymph-node | Lymph node | A small bean-shaped organ where dendritic cells present antigens to T cells and immune responses are launched.
- effector-t-cell | Effector T cell | An activated T cell ready to act, usually after leaving the lymph node; for a CD8 T cell, ready to kill.
- immunological-synapse | Immunological synapse | The tight, organized contact zone between a T cell and the cell it recognizes, through which signals pass and the contents of cytotoxic granules are released.
- perforin | Perforin | A protein released by killer T cells and natural killer cells that assembles into pores in the target cell's membrane, letting granzymes in.
- granzyme | Granzyme | A protease (an enzyme that cleaves proteins) that enters target cells through perforin pores and triggers apoptosis.
- macrophage | Macrophage | A large immune cell that engulfs microbes, debris and dying cells and can either promote or dampen inflammation.
- fas | Fas and Fas ligand | A "death receptor" (Fas) found on many cells and its ligand (Fas ligand) on killer T cells; their binding triggers apoptosis in the Fas-bearing cell.
- tumor | Tumor | An abnormal mass of cells. Malignant tumors (cancers) can invade surrounding tissue and spread.
- ifn-gamma | Interferon-gamma (IFN-γ) | A cytokine made by activated T cells and natural killer cells. It makes nearby cells display more MHC, activates macrophages, slows some tumor cells and induces PD-L1.
- tnf | Tumor necrosis factor (TNF) | An inflammatory cytokine released by T cells and macrophages that activates blood vessels and immune cells and can kill some tumor cells.
- cross-presentation | Cross-presentation | The ability of certain dendritic cells to display fragments of proteins they picked up from outside on MHC class I, so they can activate CD8 killer T cells.
- cd40 | CD40 and CD40 ligand | A receptor on dendritic cells, B cells and macrophages (CD40) and its partner on activated helper T cells (CD40 ligand). Their binding lets helpers "license" these cells.
- b-cell | B cell | A white blood cell that makes antibodies after recognizing its target with its B-cell receptor.
- antibody | Antibody | A Y-shaped protein made by B cells that binds a specific target, neutralizing it or marking it for destruction.
- memory-cell | Memory cell | A long-lived T or B cell left after an immune response that reacts faster and more strongly if the same threat returns.
- th1 | Th1 (T helper 1) cell | A type of helper T cell that makes IFN-γ, activates macrophages and supports killer T cells; important against viruses and tumors.
- cd28 | CD28 | The main costimulatory receptor on T cells (the "accelerator" opposed by the brakes): it delivers the confirmation signal (signal 2) when it binds B7 on a dendritic cell.
- b7 | B7 (CD80 and CD86) | Two related proteins on activated dendritic cells and other presenting cells that bind CD28 (activating) or CTLA-4 (inhibitory).
- clonal-expansion | Clonal expansion | The rapid division of a T or B cell that has found its target, producing many identical copies.
- pd-1 | PD-1 | An inhibitory receptor on activated T cells that dampens their signaling when it binds PD-L1 or PD-L2; acts mainly in tissues.
- pd-l1 | PD-L1 | The main partner of PD-1, displayed by many cell types, including tumor cells, especially in response to interferon-gamma.
- exhaustion | T-cell exhaustion | A stable state of reduced function and high inhibitory-receptor levels that T cells enter under chronic stimulation, as in chronic infection or cancer.
- tox | TOX | A transcription factor induced by strong, persistent T-cell receptor signaling that sets up the exhausted state and is needed for exhausted T cells, including the stem-like reserve, to persist.
- stem-like-t-cell | Stem-like T cell (progenitor exhausted T cell) | A TCF1-expressing T cell in chronic infections and tumors that also expresses TOX, renews itself and produces more exhausted descendants; the main source of new T cells after the PD-1 brake is released.
- melanoma | Melanoma | A cancer of melanocytes, the pigment-producing cells of the skin (and, more rarely, the eye and mucous membranes). It usually carries many mutations, often caused by sunlight.
- epigenetic | Epigenetic | Describes chemical and structural marks on DNA and its packaging that control which genes a cell can use, without changing the DNA sequence. They can make a cell's identity stable.
- tgf-beta | TGF-β (transforming growth factor beta) | A signaling protein that promotes scarring and tissue repair and suppresses immune responses; tumors use it to build barriers against T cells and to suppress them.
- chemokine | Chemokine | A type of cytokine that attracts cells, forming a chemical trail that immune cells follow toward its source.

## Sources
1. Miller JF. Immunological function of the thymus. *Lancet* 1961;2(7205):748–749. doi:10.1016/s0140-6736(61)90693-6
2. Anderson MS, Venanzi ES, Klein L, et al. Projection of an immunological self shadow within the thymus by the aire protein. *Science* 2002;298(5597):1395–1401. doi:10.1126/science.1075958
3. Sansom SN, Shikama-Dorn N, Zhanybekova S, et al. Population and single-cell genomics reveal the Aire dependency, relief from Polycomb silencing, and distribution of self-antigen expression in thymic epithelia. *Genome Res* 2014;24(12):1918–1931. doi:10.1101/gr.171645.113
4. Egerton M, Scollay R, Shortman K. Kinetics of mature T-cell development in the thymus. *Proc Natl Acad Sci USA* 1990;87(7):2579–2582. doi:10.1073/pnas.87.7.2579
5. Stritesky GL, Xing Y, Erickson JR, et al. Murine thymic selection quantified using a unique method to capture deleted T cells. *Proc Natl Acad Sci USA* 2013;110(12):4679–4684. doi:10.1073/pnas.1217532110
6. Yu W, Jiang N, Ebert PJR, et al. Clonal deletion prunes but does not eliminate self-specific αβ CD8+ T lymphocytes. *Immunity* 2015;42(5):929–941. doi:10.1016/j.immuni.2015.05.001
7. Liston A. An education in tolerance: the 2025 Nobel Prize in Physiology or Medicine. *Dis Model Mech* 2025;18(11):dmm052725. doi:10.1242/dmm.052725
8. Wing K, Onishi Y, Prieto-Martin P, et al. CTLA-4 control over Foxp3+ regulatory T cell function. *Science* 2008;322(5899):271–275. doi:10.1126/science.1160062
9. Qureshi OS, Zheng Y, Nakamura K, et al. Trans-endocytosis of CD80 and CD86: a molecular basis for the cell-extrinsic function of CTLA-4. *Science* 2011;332(6029):600–603. doi:10.1126/science.1202947
10. Brunkow ME, Jeffery EW, Hjerrild KA, et al. Disruption of a new forkhead/winged-helix protein, scurfin, results in the fatal lymphoproliferative disorder of the scurfy mouse. *Nat Genet* 2001;27(1):68–73. doi:10.1038/83784
11. Purbhoo MA, Irvine DJ, Huppa JB, Davis MM. T cell killing does not require the formation of a stable mature immunological synapse. *Nat Immunol* 2004;5(5):524–530. doi:10.1038/ni1058
12. Lopez JA, Susanto O, Jenkins MR, et al. Perforin forms transient pores on the target cell plasma membrane to facilitate rapid access of granzymes during killer cell attack. *Blood* 2013;121(14):2659–2668. doi:10.1182/blood-2012-07-446146
13. Halle S, Keyser KA, Stahl FR, et al. In vivo killing capacity of cytotoxic T cells is limited and involves dynamic interactions and T cell cooperativity. *Immunity* 2016;44(2):233–245. doi:10.1016/j.immuni.2016.01.010
14. Okoye AA, Picker LJ. CD4+ T-cell depletion in HIV infection: mechanisms of immunological failure. *Immunol Rev* 2013;254(1):54–64. doi:10.1111/imr.12066
15. Borst J, Ahrends T, Bąbała N, Melief CJM, Kastenmüller W. CD4+ T cell help in cancer immunology and immunotherapy. *Nat Rev Immunol* 2018;18(10):635–647. doi:10.1038/s41577-018-0044-0
16. Pardoll DM. The blockade of immune checkpoints in cancer immunotherapy. *Nat Rev Cancer* 2012;12(4):252–264. doi:10.1038/nrc3239
17. Tivol EA, Borriello F, Schweitzer AN, Lynch WP, Bluestone JA, Sharpe AH. Loss of CTLA-4 leads to massive lymphoproliferation and fatal multiorgan tissue destruction, revealing a critical negative regulatory role of CTLA-4. *Immunity* 1995;3(5):541–547. doi:10.1016/1074-7613(95)90125-6
18. Ishida Y, Agata Y, Shibahara K, Honjo T. Induced expression of PD-1, a novel member of the immunoglobulin gene superfamily, upon programmed cell death. *EMBO J* 1992;11(11):3887–3895. doi:10.1002/j.1460-2075.1992.tb05481.x
19. Nishimura H, Okazaki T, Tanaka Y, et al. Autoimmune dilated cardiomyopathy in PD-1 receptor-deficient mice. *Science* 2001;291(5502):319–322. doi:10.1126/science.291.5502.319
20. Khan O, Giles JR, McDonald S, et al. TOX transcriptionally and epigenetically programs CD8+ T cell exhaustion. *Nature* 2019;571(7764):211–218. doi:10.1038/s41586-019-1325-x
21. Alfei F, Kanev K, Hofmann M, et al. TOX reinforces the phenotype and longevity of exhausted T cells in chronic viral infection. *Nature* 2019;571(7764):265–269. doi:10.1038/s41586-019-1326-9
22. Pauken KE, Sammons MA, Odorizzi PM, et al. Epigenetic stability of exhausted T cells limits durability of reinvigoration by PD-1 blockade. *Science* 2016;354(6316):1160–1165. doi:10.1126/science.aaf2807
23. Im SJ, Hashimoto M, Gerner MY, et al. Defining CD8+ T cells that provide the proliferative burst after PD-1 therapy. *Nature* 2016;537(7620):417–421. doi:10.1038/nature19330
24. Miller BC, Sen DR, Al Abosy R, et al. Subsets of exhausted CD8+ T cells differentially mediate tumor control and respond to checkpoint blockade. *Nat Immunol* 2019;20(3):326–336. doi:10.1038/s41590-019-0312-6
25. Van Laethem F, Sarafova SD, Park JH, et al. Deletion of CD4 and CD8 coreceptors permits generation of αβT cells that recognize antigens independently of the MHC. *Immunity* 2007;27(5):735–750. doi:10.1016/j.immuni.2007.10.007
26. Van Laethem F, Tikhonova AN, Pobezinsky LA, et al. Lck availability during thymic selection determines the recognition specificity of the T cell repertoire. *Cell* 2013;154(6):1326–1341. doi:10.1016/j.cell.2013.08.009
27. Ohashi PS, Oehen S, Buerki K, et al. Ablation of "tolerance" and induction of diabetes by virus infection in viral antigen transgenic mice. *Cell* 1991;65(2):305–317. doi:10.1016/0092-8674(91)90164-t
28. Furusawa Y, Obata Y, Fukuda S, et al. Commensal microbe-derived butyrate induces the differentiation of colonic regulatory T cells. *Nature* 2013;504(7480):446–450. doi:10.1038/nature12721
29. Rudd-Schmidt JA, Hodel AW, Noori T, et al. Lipid order and charge protect killer T cells from accidental death. *Nat Commun* 2019;10(1):5396. doi:10.1038/s41467-019-13385-x
30. Fisher GH, Rosenberg FJ, Straus SE, et al. Dominant interfering Fas gene mutations impair apoptosis in a human autoimmune lymphoproliferative syndrome. *Cell* 1995;81(6):935–946. doi:10.1016/0092-8674(95)90013-6
31. Hughes PD, Belz GT, Fortner KA, Budd RC, Strasser A, Bouillet P. Apoptosis regulators Fas and Bim cooperate in shutdown of chronic immune responses and prevention of autoimmunity. *Immunity* 2008;28(2):197–205. doi:10.1016/j.immuni.2007.12.017
32. Zhu J, Yamane H, Paul WE. Differentiation of effector CD4 T cell populations. *Annu Rev Immunol* 2010;28:445–489. doi:10.1146/annurev-immunol-030409-101212
33. Ridge JP, Di Rosa F, Matzinger P. A conditioned dendritic cell can be a temporal bridge between a CD4+ T-helper and a T-killer cell. *Nature* 1998;393(6684):474–478. doi:10.1038/30989
34. Castellino F, Huang AY, Altan-Bonnet G, Stoll S, Scheinecker C, Germain RN. Chemokines enhance immunity by guiding naive CD8+ T cells to sites of CD4+ T cell–dendritic cell interaction. *Nature* 2006;440(7086):890–895. doi:10.1038/nature04651
35. Allen RC, Armitage RJ, Conley ME, et al. CD40 ligand gene defects responsible for X-linked hyper-IgM syndrome. *Science* 1993;259(5097):990–993. doi:10.1126/science.7679801
36. Singer A, Adoro S, Park JH. Lineage fate and intense debate: myths, models and mechanisms of CD4- versus CD8-lineage choice. *Nat Rev Immunol* 2008;8(10):788–801. doi:10.1038/nri2416
37. Fujimoto I, Pan J, Takizawa T, Nakanishi Y. Virus clearance through apoptosis-dependent phagocytosis of influenza A virus-infected cells by macrophages. *J Virol* 2000;74(7):3399–3403. doi:10.1128/jvi.74.7.3399-3403.2000
38. Zhang Z, Zhang Y, Xia S, et al. Gasdermin E suppresses tumour growth by activating anti-tumour immunity. *Nature* 2020;579(7799):415–420. doi:10.1038/s41586-020-2071-9
39. Badovinac VP, Porter BB, Harty JT. Programmed contraction of CD8+ T cells after infection. *Nat Immunol* 2002;3(7):619–626. doi:10.1038/ni804
40. Fife BT, Pauken KE, Eagar TN, et al. Interactions between PD-1 and PD-L1 promote tolerance by blocking the TCR-induced stop signal. *Nat Immunol* 2009;10(11):1185–1192. doi:10.1038/ni.1790
41. Zinselmeyer BH, Heydari S, Sacristán C, et al. PD-1 promotes immune exhaustion by inducing antiviral T cell motility paralysis. *J Exp Med* 2013;210(4):757–774. doi:10.1084/jem.20121416
42. Dammeijer F, van Gulijk M, Mulder EE, et al. The PD-1/PD-L1-checkpoint restrains T cell immunity in tumor-draining lymph nodes. *Cancer Cell* 2020;38(5):685–700.e8. doi:10.1016/j.ccell.2020.09.001
43. Wherry EJ, Blattman JN, Murali-Krishna K, van der Most R, Ahmed R. Viral persistence alters CD8 T-cell immunodominance and tissue distribution and results in distinct stages of functional impairment. *J Virol* 2003;77(8):4911–4927. doi:10.1128/jvi.77.8.4911-4927.2003
44. Wherry EJ, Kurachi M. Molecular and cellular insights into T cell exhaustion. *Nat Rev Immunol* 2015;15(8):486–499. doi:10.1038/nri3862
