---
id: 01-cells
title: Cells, Proteins and Molecular Recognition
subtitle: Cells, genes, proteins and molecular binding: the basic biology behind every act of immune recognition.
part: I
reading_time: 23
hero: ch01-hero
hero_stage: focus
---

Somewhere between 1.5 and 2 trillion immune {{cell|cells}} are at work in your body.[^1] None of them has a brain or a list of targets, yet they leave alone the tens of trillions of cells that make up the rest of you and attack the few things that do not belong: a bacterium in a cut, a virus in your throat or, hardest to detect, one of your own cells that has turned cancerous.

Cells have no eyes; they recognize things by contact. Every act of recognition in the {{immune-system|immune system}} comes down to one molecule meeting another and either fitting it or not. That holds for a {{white-blood-cell|white blood cell}} (the general name for any immune cell) detecting a microbe, for an {{antibody|antibody}} binding a virus, and for a modern {{cancer|cancer}} drug binding its target.

The central question of this chapter is **how anything in your body can recognize anything else**. Answering it needs some background: the sizes of cells and molecules, how a cell builds proteins from its genes, how a change in a gene can alter a protein, what it means for two molecules to bind, and the main types of immune cell.

## Seven powers of ten

Cells are the smallest units of life: self-contained compartments of chemistry, each enclosed by a thin membrane. A typical human cell is 10 to 20 micrometers (µm, thousandths of a millimeter) across,[^2] and your body contains about 30 trillion of them, of many specialized kinds, organized into {{tissue|tissues}} such as muscle and skin.[^3] {{lymphocyte|Lymphocytes}}, the family of immune cells that includes {{t-cell|T cells}} and {{b-cell|B cells}}, are about 7 µm across when resting (not activated);[^4] a bacterium such as *E. coli*, a complete but far simpler cell, is a rod about 2 µm long.[^2]

A virus is not a cell. It is a small amount of genetic material in a coat of {{protein|protein}}, the kind of molecule that does most of the work in cells. Many viruses are also wrapped in an envelope of membrane taken from the last cell they left. A virus can copy itself only inside a living cell, which it uses to build new virus particles. The coronavirus behind COVID-19 is roughly 90–100 nanometers (nm, millionths of a millimeter) wide.[^5] An antibody, the Y-shaped protein your immune system makes to bind specific targets, spans about 15 nm,[^6] and each of its building blocks, small molecules called {{amino-acid|amino acids}}, is well under 1 nm.

:::figure ch01-scale
title: Seven powers of ten
goal: After using this, the reader has a felt sense of the size ladder (tissue → cell, ~10 µm → bacterium, ~1–2 µm → a typical virus, ~100 nm → antibody, ~15 nm → amino acid, under 1 nm) and understands that decisions made by whole immune cells rest on contacts between molecules a few nanometers across.
kind: explorer
stage: focus
spec: |
  Drawn on the kit. A "Powers of Ten" zoom: one zoom value z from 0 to 7, width of view
  10 cm × 10^(−z), eight stops at whole values (10 cm, 1 cm, 1 mm, 100 µm, 10 µm, 1 µm, 100 nm, 10 nm).
  Every stop is a drawing to scale on the cream plate, standing on one ruler of ten divisions under the
  view. A dashed frame, the next view in the plate's proportions, stands on exactly one division, which is
  bold and named under the ruler ("Next view: 1 µm"), with dotted drops from the frame to it; so the next
  picture is one division of this one. What the frame holds is drawn by both stops in one place (the
  fingertip, its ridges, a capillary loop's tip, the T cell, a virus particle, a spike's head). The camera
  scales each scene about the point that carries its frame onto the view; the next scene fades in over the
  last third of the approach (the fingertip-to-section step dissolves earlier: a change of viewpoint). The
  ruler and the readout run continuously: old divisions spread apart while tenths appear between them.

  STOPS. 1 · part of a hand, palm side: the index finger with its fingerprint, the thumb with its nail and
  the finger beside it (on phones the hand stands upright, with the palm); the frame on the index's tip.
  2 · that fingertip, its edge crossing the view: ridges 0.5 mm apart that fork and end, a row of sweat
  pores along each. 3 · the skin cut across: the dead outer layer, a sweat duct that winds through it to a
  pore on a ridge, a mosaic of living cells with a darker row at its base, and in each fold of the dermis a
  capillary loop, fed and drained by two vessels beneath. 4 · the top of one fold: the capillary loop with
  red cells in single file, dimpled discs at several angles, some bent by the tube; the basement membrane
  over it with skin cells packed edge to edge above (stop 3's mosaic, ten times larger); in the dermis an
  orange, ruffled macrophage and, in the frame, the blue T cell with a green bacterium. 5 · the T cell
  (7 divisions, mostly nucleus, with microvilli except under the frame) measured by a line outside it, whole
  on phones and cut by the plate elsewhere; a 2 µm bacterium with its loop of DNA and flagella; virus specks,
  pale red, in and beside the frame. 6 · four particles over the T cell's edge, a low horizon with short
  surface proteins, none touching it; each has an envelope, about ten tilted spikes and a thread of RNA and protein
  inside, no capsid; on the deep one two antibodies (one on phones) each hold a spike by one arm
  tip. 7 · the top of that particle: the envelope as a double layer of lipids, drawn one by one; the beaded RNA thread under it; three
  spikes (three-stranded stalks through both leaflets, lobed heads), the middle one deep with its antibody,
  one pale with an antibody, one bare (phones: the deep one and the bare one). Each antibody holds on by one
  arm tip, its stem away, its free tip's binding loops orange; its arm tips are 14 nm apart. 8 · the arm tip
  (two domains side by side, one from each chain, told apart by tone) on the spike's head, both as amino-acid
  beads about 0.6 nm across; six touching beads of each protein drawn deep. On tablets and phones the arm
  comes in from the upper right.

  CONTROLS. Play all / Pause (a tour to stop 8; any input stops it), zoom out / in one step, a slider that
  moves continuously and settles on the nearest stop on release, a button for each stop, a horizontal
  drag on the stage, arrows and Home / End on the slider. Readout top left: "Width of view", the value,
  and a plain equivalent at stops. The caption is the nearest stop's step; under it, "What if a T cell were
  your height?" (data). Hover, tap or keyboard names the parts. Reduced motion: stops only, with a short
  crossfade, and no tour. Source line under the controls.
steps:
  1. A hand. Each step magnifies ten times.
  2. A fingertip, showing the ridges of a fingerprint. Every part of it was built by cells.
  3. A speck of skin in cross-section: tightly packed layers of cells, with small blood vessels beneath.
  4. Individual cells, most of them 10–20 micrometers across. Red blood cells squeeze through a capillary, and two kinds of immune cell, a large macrophage and a small T cell, sit in the tissue.
  5. A T cell, about 7 micrometers wide, beside a bacterium about 2 micrometers long. Bacteria are complete living cells, far smaller and simpler than ours. The red specks are viruses.
  6. Viruses beside a T cell. Each is about 100 nanometers across, so some seventy would fit across a T cell. A virus is not a cell but genetic material packed with protein, here wrapped in a membrane envelope studded with spikes: an enveloped virus, drawn with a coronavirus's dimensions.
  7. Part of a single virus. Its spike proteins stand about 25 nanometers tall. Y-shaped antibodies, each about 15 nanometers across, bind spike heads with the binding sites at the tips of their two arms; here each holds on by one tip, and one spike is bare.
  8. The tip of one antibody arm bound to the head of one spike. Each bead is a single amino acid, less than a nanometer wide, and each protein's chain of amino acids is folded into a compact shape. Recognition happens in this contact patch, a few nanometers across, where some 15 to 20 amino acids on each side touch.
data: |
  Sizes used (all approximate; nature varies):
  - Typical human body cell: ~10–20 µm across [2]
  - Red blood cell: 7–8 µm diameter [2]
  - Resting lymphocyte (T cell): ~7 µm diameter [4]
  - Macrophage: ~15–20 µm; varies by tissue. Derived from [1]: ~600 g of macrophages / ~2×10^11 cells ≈ 3 ng per cell ≈ 2,800 µm³ ≈ 17–18 µm sphere.
  - E. coli: ~2 µm long × ~1 µm wide [2]
  - SARS-CoV-2 virion (enveloped, no capsid): ~90 nm average envelope diameter (89.8 ± 13.7 nm); spikes ~25 nm tall measured from the envelope (trimer head ~16 nm tall and ~13 nm wide, on a ~9 nm stalk); nearest-neighbor spike spacing ~24 nm; about 25–50 spikes per particle (studies differ) [5]. The scenes draw fewer spikes than this, for legibility, and leave out the ~66 sugar chains (glycans) that coat each spike.
  - The scene is a composite: a coronavirus's sizes and a bacterium beside a T cell in the skin, each drawn to scale.
  - IgG antibody: ~14.5 × 8.5 × 4 nm; antigen-binding tips ~13.7 nm apart [6]; ~1,300 amino acids folded into 12 domains of ~110 each [16]
  - Typical protein: 3–6 nm diameter [2]; one amino acid: well under 1 nm (~110 Da; drawn as a bead about 0.6 nm across)
  - Antibody–antigen contact: about 15–20 amino acids on each side touch, over a patch a few nm across
  "What if a T cell were your height?" (scale factor 1.7 m / 7 µm ≈ 240,000; arithmetic only):
  - stop 1–3: You would stand about 400 km tall, roughly the altitude at which the International Space Station orbits.
  - stop 4: A red blood cell would be about as wide as you are tall; a macrophage would be as tall as a giraffe (4–5 m).
  - stop 5: The bacterium would be the size of a house cat (~0.5 m).
  - stop 6: Each virus particle would be the size of a grape (~2.5 cm).
  - stop 7: Each antibody would be the size of a sesame seed (~3 mm).
  - stop 8: Each amino acid would be about the size of the finest grains of sand (~0.15 mm).
alt: An interactive zoom from a human hand down to single molecules, in eight views, each a tenth as wide as the one before. It passes through fingerprint ridges, a slice of skin, individual cells about 10–20 micrometers wide, a 7-micrometer T cell beside a 2-micrometer bacterium, enveloped viruses about 100 nanometers wide with sparse spikes, Y-shaped antibodies about 15 nanometers across, each holding a spike head by one arm tip, and finally the amino acids where an antibody's arm tip touches its target. A ruler of ten divisions under each view, a readout of the width of view and captions give the size at each step.
:::

So an immune cell hundreds of times wider than an antibody decides whether to kill or spare another cell on the basis of contacts between molecules a few nanometers across.

:::deep-dive How many cells are you?
For decades, textbooks claimed that the bacteria living in and on you outnumber your own cells ten to one. In 2016, Ron Sender, Shai Fuchs and Ron Milo re-estimated both for a "reference" 70-kilogram man. They found about 30 trillion human cells and about 38 trillion bacteria, mostly in the colon: roughly one to one, with the bacteria weighing only about 0.2 kilograms in total.[^3]

Most of the human cells, about 25 trillion or some 84% of the total, are red blood cells,[^3] which are among the smallest cells in the body and carry no nucleus. Dividing the same group's 2023 count of 1.8 trillion immune cells by the 30-trillion total puts immune cells at roughly 6% of all your cells, about one in seventeen.[^1][^3]

These are figures for a standard adult, and they scale with body size: the 2023 study estimates that a 60-kilogram reference woman carries about 1.5 trillion immune cells, and a 10-year-old child about 1 trillion.[^1] Every such number is an estimate with error bars, built by multiplying measured cell densities by organ sizes, and is more likely to be refined than overturned.
:::

## Inside a cell

A cell is enclosed by its {{cell-membrane|cell membrane}}, which separates two watery compartments: the cell's interior and the fluid outside it. The membrane is a {{lipid-bilayer|lipid bilayer}}: two layers of fatty molecules, mostly phospholipids. Each phospholipid has a hydrophilic (water-attracting) head and two {{hydrophobic|hydrophobic}} (water-repelling) tails. In water, these molecules line up in a double sheet, with the tails pointing inward toward each other, away from the water, and the heads facing the water on either side. Proteins embedded in the membrane serve as channels, sensors and identity markers, and this surface is where the immune system does its recognizing.

The {{nucleus|nucleus}} holds the cell's DNA, its genetic information, and {{ribosome|ribosomes}} outside the nucleus build proteins from copies of its genes. Proteins do nearly every job in the cell, and a typical human cell holds billions of them.[^2]

Most of the molecules in a cell are not steered anywhere. Cells do move some large cargo along internal tracks, but proteins and smaller molecules mostly move by diffusion, pushed about by the constant random motion of the surrounding water molecules. By diffusion alone, a typical protein crosses the width of a human cell in about ten seconds.[^2] Molecular recognition rests on these random encounters: molecules meet by chance and bind if they fit.

## Genes and how they are read

{{dna|DNA}} is a long molecule shaped like a twisted ladder, the double helix. Each side of the ladder is a strand built from units called {{nucleotide|nucleotides}}, and each nucleotide carries one of four bases: adenine, cytosine, guanine or thymine, written A, C, G and T. The bases of the two strands pair across the middle, A with T and C with G, to form the rungs. The order of the bases along a strand encodes information, as the order of letters does in a sentence.

Your full set of DNA, your {{genome|genome}}, runs to about 3 billion base pairs.[^7] Nearly every cell with a nucleus carries two copies, one from each parent. Stretched out, the DNA in one such cell would be about two meters long.[^2] (Red blood cells, the most numerous cells of all, have no nucleus and carry none.)

Along the DNA lie {{gene|genes}}, stretches whose sequence of bases specifies how to build a particular protein. Humans have just under 20,000 of them.[^8]

The DNA stays in the nucleus. To make a protein, the cell copies the relevant gene into {{rna|RNA}}, a closely related molecule that uses the base uracil (U) in place of thymine (T). This short-lived copy, called {{mrna|messenger RNA (mRNA)}}, leaves the nucleus and travels to a ribosome.

The ribosome reads the mRNA three bases at a time. Each group of three, called a {{codon|codon}}, specifies one of 20 kinds of amino acid. The ribosome links the amino acids into a chain in the order the codons dictate, until it reaches a codon that means "stop." The finished chain is a protein. This whole process is called {{gene-expression|gene expression}}, and a cell that makes a particular protein is said to express it.

COVID-19 mRNA vaccines rely on this process: they deliver mRNA for a viral protein, and your own ribosomes make the protein. [Chapter 11](11-vaccines.html) applies the idea to cancer.

## Machines made of shape

A newly made protein is a floppy chain. Its amino acids differ in size, from small to bulky, and in their chemistry. Some are hydrophobic, like the tails of membrane lipids. Others are hydrophilic: either polar, with slight positive and negative charges on different atoms, or fully charged, positive or negative. Water molecules are themselves polar, so they surround the charged and polar amino acids and leave the hydrophobic ones to cluster together.

As the chain moves about in the watery cell, its hydrophobic amino acids pack into the interior and the hydrophilic ones stay on the surface, and the chain folds into a precise three-dimensional shape. The order of the amino acids determines the shape,[^9] and the shape determines the job.

**Proteins are machines made of shape.** {{enzyme|Enzymes}} have pockets that bind particular molecules and cut or join them. {{hemoglobin|Hemoglobin}}, which fills red blood cells, is shaped to pick up oxygen in the lungs and release it in the tissues. Antibodies are shaped to bind one particular target. {{receptor|Receptors}}, described below, are shaped to detect what is happening outside the cell.

Proteins are not rigid. They flex, and many change shape when something binds to them, which is one way a signal can pass from the outside of a cell to the inside. When immunologists say a cell "senses" or "recognizes" something, they almost always mean that one of its proteins has bound it.

:::deep-dive How a chain finds its shape
In the late 1950s and early 1960s, the biochemist Christian Anfinsen unfolded a small enzyme, ribonuclease, with harsh chemicals, turning it into a limp, inactive chain. When he gently removed the chemicals, the chain refolded by itself and the enzyme worked again. The conclusion, that the information needed to fold a protein is contained in its amino-acid sequence, earned him a share of the 1972 Nobel Prize in Chemistry.[^9]

Cells do assist folding. Proteins called chaperones shelter some chains while they fold, and many proteins are trimmed, decorated with sugars or paired with partners after they are made. Misfolded proteins that clump together are a hallmark of several diseases, including Alzheimer's.

Knowing that sequence determines shape is not the same as predicting the shape from the sequence, and for half a century this "protein folding problem" defeated computers. In 2020–2021, the AI system AlphaFold began predicting many protein structures with accuracy close to that of laboratory methods.[^10] Such tools are now used across biology, including to model antibodies and immune receptors. Predicting exactly how two molecules will bind each other remains harder than predicting a single folded shape.
:::

## One letter can change everything

Because shape follows sequence, and sequence follows DNA, a change in a single DNA base, one kind of {{mutation|mutation}}, can alter an amino acid, a protein's shape, a cell's behavior and sometimes a person's health.

The classic example is the sickle-cell change in hemoglobin, which is built from four protein chains: two "alpha" and two "beta." In 1957, the biochemist Vernon Ingram showed that the hemoglobin of people with sickle-cell disease differs from normal hemoglobin by a single amino acid.[^11] The difference is at position 6 of each beta chain, where glutamic acid, which carries a negative charge, is replaced by valine, which is hydrophobic. The cause is a change in a single DNA base that turns the codon GAG into GTG (GUG in the mRNA copy).

The valine sits on the protein's surface, forming a hydrophobic patch exposed to water, and hydrophobic surfaces in water tend to bind one another. When oxygen runs low, hemoglobin gives up the oxygen it carries and changes shape, and in the new shape the valine fits a hydrophobic pocket on a neighboring molecule. The molecules stack into long, stiff fibers, which bend the red blood cell into a rigid crescent, or sickle. Hemoglobin with its oxygen still bound does not form these fibers.[^22]

The disease develops mainly in people who inherit the change from both parents. Their sickled cells break apart early and clog small blood vessels, causing anemia, severe pain and organ damage. Hundreds of thousands of babies are born with it each year, most of them in sub-Saharan Africa.[^12]

Most single-base changes have smaller effects. Some are silent, because several codons can specify the same amino acid, so the protein is unchanged. Others swap in a similar amino acid with little effect on the protein. At the other extreme, a change that turns an amino-acid codon into a stop codon ends the chain early.[^21]

What a base changes to matters as much as where it falls. At the sickle position itself, a different typo, GAG to AAG, puts in lysine, which is charged (positively, where glutamic acid is negative) rather than hydrophobic. The result, hemoglobin C, does not form sickle fibers, though it is less soluble than normal hemoglobin and can form crystals inside red cells. People with one copy have no symptoms, and those with two usually have only mild anemia.[^13]

Cancer, as [Chapter 6](06-cancer.html) explains, is driven by mutations that accumulate in a cell's DNA, and some of them change proteins in ways the immune system can, in principle, detect. The figure below lets you make each of the single-base changes described above.

:::figure ch01-gene-to-protein
title: From gene to protein
goal: After using this, the reader understands the flow DNA → mRNA → protein: the recipe is copied, read three letters at a time into amino acids, and folded into a working shape. They also see that a single-letter change can do nothing, swap one amino acid, or stop the protein short. The real sickle-cell change turns one charged amino acid into a hydrophobic one with dramatic consequences, while a different change at the same spot is far milder.
kind: stepper
stage: focus
spec: |
  REAL SEQUENCE. Use the true start of the human HBB gene (hemoglobin subunit beta; NCBI RefSeq
  NM_000518.5, coding sequence). Use the first 27 coding letters, i.e. 9 codons, on the DNA coding
  strand:
    ATG GTG CAT CTG ACT CCT GAG GAG AAG
    START Val His Leu Thr Pro Glu Glu Lys
  The mRNA reads identically with U for T: AUG GUG CAU CUG ACU CCU GAG GAG AAG.
  Numbering convention: label the ATG codon "START", not a number. Number the following codons 1–8
  (Val = 1 ... Lys = 8). This matches standard hemoglobin numbering, because the starting methionine
  is trimmed off as the chain is made. So the sickle position is codon "6", the first GAG.

  LAYOUT. Six steps (ctx.ui.stepper); the last is the sandbox. A small "Skip to the sandbox" text link sits
  above the stage and jumps to step 6. Tag "Not to scale". The stage is one magnified window across the edge
  of a developing red cell's nucleus (bone marrow): the nucleus above its envelope (one pore), the cytoplasm
  below. DNA (brown), the mRNA copy (violet) and the amino acids lie in rows on one column grid, so a column
  reads DNA base → mRNA base → amino acid; codon numbers stand over the columns. At both ends of the stretch
  the two DNA strands run on as the double helix (on phones they end in a break mark). A base is a
  letter tile rooted in its strand's backbone, its far end shaped (A a point and T/U its notch, G a knob and C its socket), in DNA, mRNA and tRNA
  anticodons alike, so a pair visibly fits. A band under the window holds the larger view: the pairing rule
  ("Only partners fit") and the developing red cell, a dashed ring on its nucleus marking the window
  (steps 1–4); the protein (step 5); what the change does (step 6).
  The row that works is deep, the rest pale. Each base carries its letter, never colour alone.
  Desktop shows all 27 letters. Tablets and phones show five or three codons, panned to what is working, in
  steps 1–4 only as much of the band as fits (step 2 the pairing rule alone, step 4 the cell alone),
  and under the band the SEQUENCE STRIP: all 27 letters with codon numbers and amino acids.
  AMINO-ACID BEADS. Three classes, carried by colour AND shape or sign, with a 3-item key on the stage from
  step 4:
    hydrophobic (G A V L I M F W P): round orange bead, no sign
    charged (K R positive; D E negative): round blue bead with a drawn "+" or "−" (one colour
      for the class; the sign tells the charge)
    other (S T C Y N Q H): green square. Histidine is mostly uncharged at body pH, so
      it is drawn as "other".

  STEP STATES (a cross-fade between layers, with the parts that carry the story moving):
  1. The DNA in the nucleus, both strands named, a bracket over the 27 letters: "HBB gene (beta-globin)". A
     ribosome waits in the cytoplasm.
  2. RNA polymerase, a large teal protein, holds four codons of DNA open; the DNA is closed on both sides of
     it. The newest eight mRNA bases are paired to the TEMPLATE strand, a ninth is arriving, and the finished
     part of the copy peels off and runs back in its own lane below. Pairing: mRNA A with DNA T, U with A, G
     with C, C with G, so the copy reads as the coding strand with U for T.
  3. The mRNA has threaded the pore, its first codons at the ribosome, its tail still in the nucleus ("the
     rest of the message follows"). The DNA is closed and stays. The small cell in the band shows the same
     path.
  4. The ribosome stands over codons 7 and 8, a tRNA fitted to each by its three bases and carrying its
     amino acid; the chain is about to pass from one to the other (dashed arrow). The amino acids made so far
     lie in their row, one under each codon, with their names. "+ 138 more": the finished beta chain has 146.
     The gene's own STOP codon (TAA) is not shown; only the caption mentions it.
  5. The start methionine is pale, "trimmed", from here on. In the band: the chain folded into one compact
     body, hydrophobic beads inside and charged ones at the surface → hemoglobin ("Four chains, two of them
     like this one": two dark, two light) → a mature red blood cell, a dimpled disc, "no nucleus".
  6. SANDBOX: "Change one letter." The PRIMARY path is four "Try this" chips under the stage
     (ctx.ui.chips), each applying one change in a tap: "A silent change" (codon 6 GAG→GAA),
     "The sickle-cell change" (codon 6 GAG→GTG), "Hemoglobin C" (codon 6 GAG→AAG) and "A stop"
     (codon 6 GAG→TAG). SECONDARY: the coding-strand letters (the window's tiles on desktop, the strip on
     tablets and phones) are buttons; tapping one shows its 3 alternative letters beside it, on phones in the
     info card under the stage. The START codon is locked; its note reads "Changing the start signal would
     stop the protein being made at all." Only ONE letter may differ from the original at a time: a new
     change reverts the previous one. "Reset" restores the original. On each change a light paper column marks
     the codon from DNA to amino acid: the changed base pair deep, the codon re-translated by the standard
     genetic code (table below), its tRNA under it, the bead swapped ("was Glu"), and a VERDICT CARD (text
     below, shown verbatim) under the stage. The band shows what the change does:
     · before any change, pale, and for the silent change at codon 6: two hemoglobin molecules, each with the
       charged bead of residue 6 standing out on one side and a hydrophobic pocket in the other ("Low oxygen:
       the molecules stay apart"), and a round red cell;
     · sickle: three molecules (two on phones) joined valine-in-pocket ("Both copies changed, low oxygen: the
       molecules chain into a fiber") and a crescent, the sickled red cell;
     · hemoglobin C: molecules apart ("Low oxygen: no fibers form"; they can still crystallize), "The red
       cell does not sickle";
     · a stop: a release factor (olive) sits on the stop codon in the ribosome where a tRNA would, the later
       codons are "not read", and the short released chain stands beside the full folded one, with the count
       ("5 of 146 amino acids");
     · a silent change elsewhere: step 5's row, "Same amino acid: the protein is unchanged"; any other swap:
       the old amino acid → the new, each with its class.

  VERDICT CARD TEXT (pick by rule; fill in amino-acid names):
  • Same amino acid (synonymous): "Silent. GAG→GAA still means glutamic acid: several codons can
    stand for the same amino acid. The protein is unchanged." (Substitute the actual codons and
    amino acid.)
  • Codon 6, GAG→GTG: "This is the sickle-cell mutation. Valine, a hydrophobic amino acid, replaces
    glutamic acid, a charged one, on the protein's surface. When oxygen is low, hemoglobin changes
    shape, and the valine fits a hydrophobic pocket on the next molecule; the molecules stack into long
    fibers that bend red blood cells into rigid sickles. The disease develops mainly when both copies
    of the gene, one from each parent, carry this change."
  • Codon 6, GAG→AAG: "Same position, another real variant: lysine instead of glutamic acid. This is
    hemoglobin C. Lysine is charged (positively, where glutamic acid is negative), not hydrophobic, so
    hemoglobin C does not form sickle fibers. It is less soluble than normal hemoglobin, though,
    and can form crystals inside red cells. One copy causes no symptoms; two usually cause only
    mild anemia. Inherited together with the sickle-cell change from the other parent, it causes a
    form of sickle-cell disease (HbSC)."
  • New codon is TAA, TAG or TGA (possible at codons 6, 7 and 8): "Stop codon. The ribosome halts here, so
    the chain ends after [n] amino acids instead of 146. No working beta-globin can be made from this
    copy of the gene." (n = codon number − 1.)
  • Any other amino-acid change: "One amino acid swapped: [Old] → [New]. Whether this matters depends
    on where it sits in the folded protein and how different the new amino acid is. Many swaps like
    this are harmless; some are not." (Do NOT invent clinical consequences for these.)

  STANDARD GENETIC CODE (DNA coding-strand codons):
    Phe TTT TTC | Leu TTA TTG CTT CTC CTA CTG | Ile ATT ATC ATA | Met ATG | Val GTT GTC GTA GTG
    Ser TCT TCC TCA TCG AGT AGC | Pro CCT CCC CCA CCG | Thr ACT ACC ACA ACG | Ala GCT GCC GCA GCG
    Tyr TAT TAC | STOP TAA TAG TGA | His CAT CAC | Gln CAA CAG | Asn AAT AAC | Lys AAA AAG
    Asp GAT GAC | Glu GAA GAG | Cys TGT TGC | Trp TGG | Arg CGT CGC CGA CGG AGA AGG
    Gly GGT GGC GGA GGG
  In captions and cards, use full amino-acid names (glutamic acid, valine ...) and 3-letter codes
  only in the strip.

  STRIP. Tablets: three rows of three codons, the amino-acid key on the heading's line. Phones: the START
  codon and the key in the first row, then two codons to a row, each letter a pad of about 44 × 40 px; the
  letter choices open in the info card under the stage (three large buttons), then the verdict card. The
  "Try this" chips wrap.
  ACCESSIBILITY. Every tile is a button with an aria-label ("codon 6, letter 2, A"). The verdict card
  is an aria-live polite region. Reduced motion: transitions become instant state swaps.
steps:
  1. A short stretch of DNA: the start of the protein-coding part of the gene for beta-globin, the beta chain of hemoglobin. Its bases are written as four letters, A, C, G and T.
  2. To use a gene, the cell first copies it. The two DNA strands part, a short stretch at a time, and a matching strand of messenger RNA is built base by base. The copy reads like the gene, except that RNA uses U (uracil) where DNA uses T (thymine).
  3. The mRNA copy leaves the nucleus through a pore and travels to a ribosome, the cell's protein-building machine. The DNA stays in the nucleus.
  4. The ribosome reads the mRNA three bases at a time. Each codon specifies one amino acid or a stop: AUG means "start" (methionine), GUG means valine, CAU means histidine, and so on. The chain grows one amino acid at a time until a "stop" codon ends it.
  5. As it grows, the chain folds into a compact shape: hydrophobic amino acids pack into the interior, and charged ones face the surrounding water. Four chains, two of them like this one, make a hemoglobin molecule, the oxygen carrier that fills red blood cells.
  6. Change one base: tap any letter after the start codon and pick a replacement, or start with one of the suggestions, and see what happens to the amino acid and the protein.
data: |
  Sequence: Homo sapiens HBB, NCBI RefSeq NM_000518.5, CDS positions 1–27 (ATG GTG CAT CTG ACT CCT GAG GAG AAG). Mature beta chain = 146 amino acids.
  Sickle mutation: codon 6 GAG→GTG, Glu→Val [11, 12].
  Hemoglobin C: codon 6 GAG→AAG, Glu→Lys; less soluble than normal hemoglobin; carriers (AC) asymptomatic, CC mild chronic hemolysis; SC is a sickle-cell disease genotype [12, 13].
alt: A step-by-step animation of how a cell makes a protein chain of hemoglobin, seen in a window across the edge of a developing red cell's nucleus. A stretch of the beta-globin gene, its bases drawn as lettered tiles that fit only their partners, is copied into messenger RNA; the copy leaves the nucleus through a pore, and a ribosome reads it three bases at a time, adding one amino acid per codon to a chain that folds into a compact shape. In the last step the reader can change any one DNA base after the start codon: some changes are silent, some swap one amino acid, and some stop the chain early. The real sickle-cell change (GAG to GTG) makes hemoglobin molecules join into a fiber when oxygen is low and bends the red blood cell into a crescent, while the hemoglobin C change at the same spot does neither.
:::

:::deep-dive Reading the genetic code
Four bases read three at a time give 4 × 4 × 4 = 64 possible codons, far more than 20 amino acids need. Three codons mean "stop." The other 61 are shared out, so most amino acids have several synonyms. GAA and GAG both mean glutamic acid, and leucine has six codons. That redundancy is why many single-base changes are "silent."

Almost every gene's protein-coding sequence begins with AUG (ATG in the DNA), which means "start" and also codes for the amino acid methionine. In the beta chain of hemoglobin, that first methionine is trimmed off as the chain is made, which is why the sickle-cell change is called "position 6" even though it sits in the seventh codon of the gene.

Most human genes are interrupted: protein-coding stretches (exons) alternate with non-coding stretches (introns). The cell cuts the introns out of the RNA copy and splices the exons together before the message leaves the nucleus. It can splice the same gene in different ways, making several related proteins from one gene. The protein-coding sequences of all our genes add up to only a small fraction of the genome. The rest includes those interruptions, regulatory sequences that control when genes are expressed, and much whose role is still unclear.

Single-base swaps are only one kind of mutation. Bases can also be inserted or deleted. Because the ribosome reads in fixed groups of three, adding or removing one base shifts the "reading frame" and scrambles every codon downstream. Such frameshifts usually destroy the protein's function. In cancer cells, they can also produce stretches of entirely new protein sequence that may be conspicuous to the immune system ([Chapter 6](06-cancer.html)).
:::

:::clinic
In December 2023, the US Food and Drug Administration approved the first gene therapies for sickle-cell disease.[^14] One of them, exagamglogene autotemcel (Casgevy), was the first medicine based on CRISPR gene editing to be approved in the US. Doctors collect the patient's own blood-forming stem cells (the bone-marrow cells that produce every type of blood cell), edit them in the lab, and return them after high-dose chemotherapy clears out the old ones.

The edit does not correct the mutation. It restores production of fetal hemoglobin, a form the body largely stops making in infancy, which counters sickling. [Chapter 10](10-cell-therapy.html) describes the same approach (remove a patient's cells, modify them, return them) applied to immune cells that attack cancer.
:::

## Receptors: how a cell feels its world

Because a cell is sealed inside its membrane, it detects what is outside (nutrients, a neighbor in trouble, an invader) through receptors: proteins that typically span the membrane, with one end outside the cell and one inside.

The outer end carries a binding site, a pocket or patch of surface shaped to fit one particular kind of molecule, called its {{ligand|ligand}} (from the Latin *ligare*, "to bind"). In some receptors, binding the ligand changes the receptor's shape slightly, and the change passes through the membrane to the inner end. In others, including most receptors for growth factors (proteins that tell cells to grow and divide), the ligand draws two or more receptor molecules together, and enzymes at their inner ends activate one another.[^23] Either way, the inner ends set off a cascade of chemical reactions inside the cell, called a signal. The insulin receptor works in the first way.[^23] When insulin binds it on muscle and fat cells, those cells take up sugar from the blood.

The ligand does not need to enter the cell; only the signal crosses the membrane. And sensing is not all-or-nothing. A cell carries many copies of each receptor, often thousands, and responds to how many are occupied, and for how long.

A molecule with nearly the right shape can occupy a receptor's binding site without activating it, blocking the natural ligand. Caffeine works largely this way: it occupies the brain's receptors for adenosine, a natural signal that dampens nerve activity.[^15] Several major cancer immunotherapies use the same blocking principle: they are antibodies that stop an immune receptor from binding its ligand ([Chapter 8](08-checkpoints.html)).

Immune cells carry many kinds of receptor. Some detect generic signs of trouble, such as molecules typical of bacteria; others, on T and B cells, are highly specific.

## How molecules bind

A ligand fits a receptor when two things match: shape and chemistry. The two surfaces must nestle closely together, *and* their chemical features must complement each other, with a positive charge opposite a negative one or a hydrophobic patch against a hydrophobic patch. Each contact is a weak, reversible attraction, not a permanent chemical bond, but dozens of them across a well-matched surface add up to tight binding.[^16]

The classic image for this is a lock and key, in which only a key of the right shape will turn. The image is too rigid: both partners often flex as they meet and mold to each other, a refinement called "induced fit."[^16]

Unlike a key in a lock, **molecules never stay bound for good.** Buffeted by the surrounding water, even a well-matched pair eventually comes apart, or dissociates, and then rebinds or binds something else. Binding and dissociation alternate continually. The strength with which two molecules bind, their {{affinity|affinity}}, sets the balance: the better the fit, the higher the affinity and the larger the share of time a pair spends bound. A better fit raises that share mainly by making each binding event last longer. The more contacts a pair shares, the less likely they are to all break at once; a poorly matched pair dissociates almost immediately.

Two consequences recur throughout this guide:

- **What a cell senses is usually a fraction.** At any moment, some receptors are occupied and some are empty. The fraction depends on affinity *and* on how many ligand molecules are around, so a weak binder at high concentration can match a strong binder at low concentration. The receptors of T cells are an exception: they signal well only when a single binding lasts long enough, so many brief bindings are a poor substitute for a few long ones ([Chapter 4](04-presentation.html)).[^24][^25]
- **Recognition is a matter of degree.** A receptor tuned to one target will usually also bind close look-alikes, just more weakly. This property, called {{cross-reactivity|cross-reactivity}}, is both useful (one receptor can cover several threats) and dangerous (a receptor can bind one of your own molecules that resembles its target).

:::figure ch01-binding
title: Fit, bind, release
goal: After using this, the reader understands that molecules recognize each other by shape and chemical fit; that bound partners constantly let go and rebind; that the snugger the fit (the higher the affinity), the longer partners tend to stay together; that the fraction of receptors occupied depends on both affinity and the number of ligand molecules; and that look-alikes bind, but more weakly.
kind: simulation
stage: focus
spec: |
  Drawn on the kit. A cell's membrane bows across the plate with receptors standing in it (12; 8 on phones),
  each with its own lean, height and spacing, at grabbing size, so the fit is read in the main view: each is
  the kit's receptor({ profile: 'notch' }), blue, a lobed head with a soft-cornered pocket in its top and one
  "−" charge under the pocket's right half (never MHC-like). Ligands (vermilion) above: Snug, the kit's notch
  ligand, its knob filling the pocket with its "+" over the "−"; Look-alike, half the knob, so a gap stays
  over the "−" and its "+" sits beside it; Wrong shape, a flat face with no charge, which can only rest on
  the rim. Charges are bare strokes on the molecules, never discs. Free ligands stand scattered and turned
  (seeded places, clear of the words, the bench and the lens, never over a receptor). Inside the cell each
  receptor's tail ends in the signal, a green bead while bound, an empty dashed ring when not; from the bead
  hangs a green thread as long as the present binding has lasted. The signals all sit on one level, so the threads start from one straight 0 s line and are read against faint level lines every 5 s, to 20 s (no still shows a longer binding), the scale between the middle threads.
  A small bead with its thread is the key to both: "Signal: on while bound", "Bound for: this binding, so
  far" (left of the lines; on tablets and phones below them). A round lens at the upper right shows one ringed
  pair at more than twice its size and says how it stands: seated ("knob fills the pocket; + meets −", "half
  the knob: a gap over the −, + beside it", "flat face cannot enter; no charge"), above the pocket, going in,
  being pulled free, let go, or the empty pocket. Below: "Receptors occupied: k of 12" and "Signal inside the
  cell", a green bar with None / Weak / Medium / Strong tiers broken between whole counts. Bound pairs are
  deep, the rest pale; the receptors, bench and readouts never move. Stage tags: "Illustrative", "Time
  compressed".

  STATES. Each step is a seeded still of the model; nothing moves on its own. Step 1: Snug at the set
  amount, threads of mixed length. Step 2: the same 5 s on: one ligand of the field, deep, is timed over its
  pocket ("This one: bound 5 s"; on phones under the lens); most threads have grown; some bindings have
  turned over and the pocket refilled; one neighbour, labelled "Let go", drifts off, its pocket empty; the
  other pairs at middle strength. Step 3: Look-alike, fewer pockets full and every thread a stub; at the top
  amount nearly (not quite) as many full as Snug at the default. Step 4: Wrong shape, one flat ligand (more
  at the top amount) touching a rim askew at a middle strength, every receptor pale, no signal ("None").
  Changes of state move only the ligands whose pocket changes; Fit morphs ligands in place.

  HANDS-ON. One deep ligand on a bench, top left, is the reader's own (named for the current fit);
  until the first try a dotted path leads from it to an empty pocket where there is room. Drag it (mouse,
  touch with the ligand riding above the finger, pen), tap or click it and then a pocket (the bench then
  reads "now tap a pocket"; a tap anywhere else puts it back), or press Enter, choose a pocket with Left
  and Right and press Enter again (the bench reads "Left and Right choose a pocket; Enter lets go"). Each
  input hears only its own instructions. The hand moves on springs. Receptor tops are a floor; near an
  empty pocket the snug knob is drawn down and in, the look-alike about half as strongly (it settles with
  its gap), the flat face not at all (it slides on the rims); the pocket in reach turns deep. A release
  seats the ligand in the nearest empty pocket within half a pitch sideways and 3.2 nm above; a miss says
  why on the bench ("no pocket in reach", "that pocket is taken") and the ligand goes home. The try is
  staged: while the reader's ligand holds a pocket the rest of the field stays still and pale (Play
  pauses), the bench reads "rest of the field paused", and the reader's pair is the one deep pair, its
  clock over its pocket ("Yours: bound … s"; on phones under the lens, which shows the reader's pair
  live), its thread growing, the count the still's plus its own. The hold is an exponential draw from the
  fit's dwell, redrawn until it falls within 0.3–2.5 τ. When it ends the field returns to full strength,
  the signal is painted from the count, and the reader's thread stays as a dashed ghost with its length until the
  next try or a control change. Wrong shape rests askew on the rims, pale receptor, and reports the time
  it rested ("Touched 0.6 s, not held"). The bench keeps one row per fit tried, each with its last hold
  and the tries ("each hold is random; fit sets the average"). A seated ligand that is pulled stretches
  away from its pocket before it comes free, the snug one over a longer pull; pulled out, the try is not
  recorded. A pointer left on a receptor raises no name card when the ligand leaves it. The reader's
  ligand is the stage's first keyboard stop. Every event is announced. Reduced motion: moves are cuts;
  holds run in real time; a drop sets nothing else moving.

  RULES (illustrative rates, per simulated second). Capture while a free ligand's seat lies in an EMPTY
  pocket's capture zone: Snug 30 s⁻¹, Look-alike 30 s⁻¹, Wrong shape 1.5 s⁻¹ (equal capture for Snug and
  Look-alike on purpose: affinity differences come mostly from how long a complex lasts). Dwell: exponential,
  mean 8, 0.8 and 0.08 s; nothing stays bound for good. A contact under 0.15 s is a touch: neither counted
  nor signalling. Play (or, with reduced motion, Run 10 seconds) runs the model in space: free ligands
  drift as a damped random walk; the capture zone's area and shape, per layout, are the tuned parameters.
  The stills are seeded draws of the same kinetics, with the zone reduced to its measured on-rate per
  free ligand.

  CONTROLS. Stepper (4 steps; steps set Fit, never the slider). Fit: Snug | Look-alike | Wrong shape, each
  with its shape icon; a change morphs every ligand, bound ones too. Ligand molecules: 4–80, default 20
  (phones 3–54, default 14). Play/Pause; Reset (default count, fresh ligands, Fit kept); Run 10 seconds
  under reduced motion. Hover, tap or keyboard names every part.

  TUNING TARGETS (checked headless, 60 s per setting). Snug at 20: 8 to 9 of 12 (≥ 70%). Look-alike at 20:
  about a quarter. Look-alike at 80: about 7 of 12. Wrong shape at 80: under 5%.
steps:
  1. Receptors sit in a cell's membrane while ligand molecules drift by at random. The better a ligand's shape and charges match the binding site, the more firmly it binds; while bound, the receptor's inner tail signals inside.
  2. Even a snug-fitting ligand eventually dissociates. Each receptor cycles between bound and free, and the snugger the fit (the higher the affinity), the longer each binding tends to last. Drag your own ligand into a pocket and time it.
  3. Switch to the look-alike: it binds with lower affinity, so fewer receptors are occupied at any moment. This is how one receptor can respond to several similar targets, sometimes including the wrong one. Adding more ligand molecules raises occupancy, so, for most receptors, many weak binders can do much of what a few strong ones do.
  4. Try the wrong shape: almost nothing binds, even at the highest amount shown.
data: |
  Simulation parameters are illustrative, chosen to make relative effects visible; time is compressed and not to scale. Real dwell times range from about a second (T-cell receptors) to hours (high-affinity antibodies) [17, 18]. Only a few ligand molecules are shown, so they can run out; the textbook occupancy formula in the Go-deeper box assumes ligand is in excess. Each step shows a still drawn from the same model; Play runs it. Here the signal tracks only how many receptors are occupied (averaged over the last second while the model runs); real cells amplify it and level off. Here every bound ligand signals; in real cells some near-fits occupy the site without activating it and block the natural ligand (the caffeine example).
alt: A row of receptors stands in a cell's membrane, each with a pocket in its top; ligand molecules drift above, and the reader can move one of them into a pocket. A snug ligand's knob fills the pocket, its plus charge on the pocket's minus, and stays for seconds, so most receptors are occupied, though each binding ends at a random moment. A look-alike with half the knob stays only briefly, so fewer are occupied unless many more ligand molecules are added, and a wrong-shaped ligand only rests on the rim and almost never binds. Inside the cell, each occupied receptor's tail carries a signal, a green bead, with a thread below it as long as the binding has lasted; a count and a signal bar show how many receptors are occupied.
:::

:::key-idea
Molecular recognition happens by contact and depends on shape plus chemistry. Affinity, the strength of a fit, is the balance between binding and dissociation; for most immune molecules it shows up mainly in how long partners stay bound. No binding lasts forever, so what most receptors report is the fraction of them occupied at any moment; the receptors of T cells also depend on how long each binding lasts.
:::

:::deep-dive Affinity by the numbers
Affinity is usually measured as a {{dissociation-constant|dissociation constant}}, K<sub>D</sub>: the concentration of ligand at which half the receptors are occupied at any moment. The smaller the K<sub>D</sub>, the tighter the binding, because less ligand is needed to fill half the receptors.[^16]

When ligand molecules far outnumber the receptors, so that binding barely depletes the ligand, the fraction of receptors occupied follows a simple rule: [L] / ([L] + K<sub>D</sub>), where [L] is the concentration of free ligand. Far below K<sub>D</sub>, doubling the ligand roughly doubles the occupancy. Far above it, the receptors are nearly full, and adding more changes little.[^16]

Affinity combines two rates: how quickly partners find each other and bind (the on-rate) and how quickly they dissociate (the off-rate). K<sub>D</sub> is the off-rate divided by the on-rate. How long a pair stays together depends on the off-rate alone. Usually a tighter pair also stays together longer, which is the intuition in the main text. But two pairs with the same affinity can still behave differently, one meeting and parting quickly, the other slowly. That distinction matters for T cells ([Chapter 4](04-presentation.html)).

Immune receptors span a wide range. Antibodies made late in a strong immune response typically bind with K<sub>D</sub> values in the nanomolar range or below. (A nanomolar is a billionth of a mole per liter, and a mole is a fixed, enormous count of molecules, about 6 × 10<sup>23</sup>.) Researchers have proposed a practical ceiling near 0.1 nanomolar for antibodies made in the body. Beyond that point, a B cell can no longer tell a very good antibody from an even better one.[^17]

The receptors of T cells are far weaker. Their K<sub>D</sub> is typically 1–100 micromolar (millionths of a mole per liter), roughly a thousand to a million times weaker than a mature antibody. A single contact lasts from about a second to about a minute.[^18] How T cells nonetheless make precise decisions with such brief contacts is taken up in Chapter 4.

Tighter binding is not always better. In the laboratory, engineers have evolved T-cell receptors that bind with picomolar affinity (K<sub>D</sub> in trillionths of a mole per liter), up to about a million times tighter than natural ones, but raising a receptor's affinity can also make it less selective.[^18] That trade-off matters for the engineered cell therapies of [Chapter 10](10-cell-therapy.html).

Several weak binding sites can also add up to strong binding. An antibody has two identical arms. When one arm dissociates, the other may still be bound, and the free arm can bind again before the molecule drifts away. This combined strength, called {{avidity|avidity}}, can far exceed the affinity of either arm alone; [Chapter 3](03-adaptive.html) returns to it.[^16]
:::

## What "self" means to a molecule

Your body is built from proteins encoded by your own genes. Bacteria, viruses and fungi carry proteins, sugars and lipids in many shapes your body never makes. To the immune system, {{self|self}} means the collection of molecular shapes your own body makes, and "non-self" is everything else. Anything the immune system can specifically recognize, whether foreign or self, is called an {{antigen|antigen}}. Usually that is a protein, or a fragment of one.

The immune system's most specific cells, T cells and B cells, are not born knowing which shapes are self. Their receptors are generated partly at random ([Chapter 3](03-adaptive.html)), so some of them inevitably fit your own molecules. The body has to *learn* to leave those shapes alone, mostly by eliminating or silencing self-reactive cells as they mature. This learned restraint is called {{tolerance|tolerance}} ([Chapter 5](05-t-cells.html)). When it fails, the immune system attacks the body's own tissues, a condition called {{autoimmunity|autoimmunity}}; type 1 diabetes and multiple sclerosis are examples.

Self also differs from person to person. Small differences in many proteins, especially in a family of "display" molecules described in [Chapter 4](04-presentation.html), make each person's self unique. That is why an organ transplanted from anyone but an identical twin is attacked unless drugs suppress the recipient's immune system.

For the immune system's most specific cells, then, self is not a list stored anywhere but whatever they have learned to ignore. Learning self in this way makes the system adaptable, but it also means that anything that looks enough like self, including a cancer cell, may be ignored.

:::deep-dive Self, non-self, or danger?
The idea that self must be learned rests largely on a 1953 experiment by Rupert Billingham, Leslie Brent and Peter Medawar. They injected unborn mice with cells from a different mouse strain. As adults, those mice accepted skin grafts from the donor strain that their immune systems would normally have rejected.[^19] Early exposure had taught their immune systems to treat foreign tissue as self. Medawar shared the 1960 Nobel Prize in Physiology or Medicine for this "acquired tolerance" with Macfarlane Burnet, who had predicted it.

The self/non-self rule has many exceptions. We tolerate trillions of foreign bacteria in our gut ([Chapter 5](05-t-cells.html) shows how) and many kilograms of foreign food protein every year, and a pregnant woman tolerates a fetus that carries the father's genes. Meanwhile, the immune system routinely clears away our own dying cells, and in autoimmune disease it attacks healthy self. In 1994, the immunologist Polly Matzinger proposed that what triggers an immune response is not foreignness but danger: alarm signals released by damaged or stressed tissue.[^20]

Most immunologists today hold a synthesis: whether the immune system attacks depends both on *what* it recognizes and on the *context*, such as infection, damage or inflammation. This requirement for two conditions returns in [Chapter 4](04-presentation.html) as the immune system's "two-factor authentication." It is also central to cancer, which is mostly self and often grows without producing the kind of alarm that triggers an attack ([Chapter 2](02-innate.html)).
:::

## The cells of the immune system

The immune system is a network of about 1.8 trillion cells, weighing about 1.2 kilograms (2.6 pounds) in an adult man.[^1]

Almost all of them trace their ancestry to rare {{hematopoietic-stem-cell|blood-forming stem cells}} in the {{bone-marrow|bone marrow}}, the soft tissue inside bones, though many mature or multiply elsewhere.[^16] Immunologists sort the cells into two branches.

The first branch, {{innate-immunity|innate immunity}}, acts within minutes to hours and recognizes broad categories of trouble rather than specific microbes.

- {{neutrophil|Neutrophils}} are the most numerous immune cells, more than a third of the total.[^1] Short-lived and fast, they pour into infected tissue and engulf bacteria.
- {{macrophage|Macrophages}} ("big eaters") live in nearly every tissue, clearing debris and microbes and raising the alarm. They are large: a tenth of immune cells by number, but nearly half by weight.[^1] Many renew themselves within their tissue, and some, such as the brain's, descend from cells that settled there before birth.[^16]
- {{dendritic-cell|Dendritic cells}} sample the tissue around them and carry what they collect to the {{lymph-node|lymph nodes}}, small organs where immune cells gather. There they activate T cells.
- {{nk-cell|Natural killer (NK) cells}}, lymphocytes that belong to the innate branch, kill body cells that are stressed, infected or abnormal.

The second branch, {{adaptive-immunity|adaptive immunity}}, is slower to start but highly specific, and it remembers targets it has met before.

- T cells, about a quarter of all immune cells,[^1] each carry a receptor tuned to one particular target. Some, the {{cd8-t-cell|killer T cells}}, destroy infected or cancerous cells; others, the {{cd4-t-cell|helper T cells}}, coordinate the response.
- Like T cells, B cells each carry a receptor tuned to one particular target, and they make antibodies. Once activated, some become {{plasma-cell|plasma cells}}, which secrete antibodies in large quantities. About 70% of plasma cells live in the wall of the gut.[^1]

Most immune cells live outside the blood:[^1]

- **About 40% are in the bone marrow**, mostly neutrophils held in reserve.
- **About 39% are in the lymph nodes, {{spleen|spleen}} and {{thymus|thymus}}**.
- **About 19% live in tissues** such as the skin, lungs, gut and liver.
- **Only about 2% are in the blood** at any moment, mostly in transit between these sites.

The bone marrow, lymph nodes, spleen and thymus are the lymphoid organs, where lymphocytes (T, B and NK cells) form, mature or gather. Lymph nodes are bean-sized organs, hundreds of them, along the vessels that drain {{lymph|lymph}} (the clear fluid that seeps out of tissues) back toward the blood. T and B cells pass through them, checking for the one shape their receptors fit, and move on. The spleen plays a similar role for the blood, which it filters. The thymus, behind the breastbone, is where T cells mature; the "T" stands for thymus.[^16]

:::figure ch01-census
title: Where your immune cells live
goal: After using this, the reader knows that the immune system is about 1.8 trillion cells and that most live in the bone marrow and the other lymphoid organs, with only ~2% in the blood. They also learn that neutrophils and T cells are the most numerous, while large macrophages dominate by weight.
kind: chart
stage: focus
spec: |
  FORM. A unit chart in the site's chart style (FIGURE-AUDIT §4, Charts). In COUNT modes, there are 184 small squares, each = 10 billion
  (10^10) immune cells. In WEIGHT mode, there are 122 squares, each = 10 grams of cells. The squares
  are set as bars that grow from one reference line, one bar per place or per cell group, filled
  column by column (2 squares across on desktop, 3 on tablets, 4 on phones), so a count is a length.
  Each square is colored by cell group (palette below). There are 9 groups: 8 named types plus "Other cells"
  (eosinophils, monocytes and basophils, which the text does not introduce).

  VIEWS (segmented control "By place | By type | By weight"; default "By place"). Squares ANIMATE
  between layouts (GSAP, ~900 ms, slight stagger, ease-in-out). Each square should be the same
  object moving, so the reader sees regrouping.
  1. By place (default): 10 location clusters, colored by cell group so composition is visible.
     Order: Bone marrow, Lymph nodes, Spleen, Thymus, Skin, Lungs, Gut, Liver, Elsewhere, Blood.
     Blood goes last and is set apart on a flat band, its value "only ~2%".
     Group heads "Other lymphoid organs · 39%" (Lymph nodes + Spleen + Thymus) and "Tissues · 19%";
     a bracket from Bone marrow to Thymus says "four in five".
     Each place is named left of its bar, its share at the bar's end ("Bone marrow … 40%").
  2. By type: the same 184 squares regroup into 9 bars, one per group, in descending order.
     Each is named left of its bar, with its count to two significant figures at its end ("≈ 660
     billion"), and a drawn cell of its type, all cells to one scale (diameter from mean mass).
  3. By weight: the squares re-flow into 122 weight squares in the rows and order of view 2, the same
     cells drawn beside them; surplus squares fade. Macrophages (60 squares) visibly dominate; NK cells are
     a part-filled square, "less than one square".

  INTERACTION. Hover or tap a square for its details: "T cells in lymph nodes", about 220 billion (count
  views), or "Macrophages", about 600 grams (weight view), each with "Sender et al. 2023". A cell type's name
  (the key of cell types in the place view, square and drawn cell together; the row names in the others) or
  any of its squares HIGHLIGHTS that group: its squares turn deep, the rest pale, and its details (a one-line
  description, below, its count and weight, where it lives) are set in the plate's right column on desktop,
  under the plot on narrower stages (the place view's in the card under the stage). In the place view a
  place's row highlights that place and gives its total, its share and its largest cell types. Under a finger
  and on phones the whole row is the target. This carries the information for colorblind readers. Keyboard
  focus (arrow keys) with Enter does the same. "Show numbers" reveals an accessible HTML table of the full
  11-type × 10-place data below (eosinophils, monocytes and basophils listed separately there).

  DESCRIPTIONS (verbatim):
    Neutrophils — short-lived, fast cells that engulf bacteria
    T cells — specific killers and coordinators (all kinds combined)
    B cells — antibody makers
    Macrophages — large, tissue-resident cells that clear debris and microbes and raise the alarm
    Mast cells — sentinels in skin, airways and gut; behind many allergy symptoms
    Dendritic cells — cells that sample tissue and carry what they collect to lymph nodes
    Plasma cells — cells that secrete antibodies in bulk, most of them in the gut wall
    NK cells — natural killers of stressed or infected cells
    Other cells — eosinophils, monocytes and basophils

  COLORS. Each group takes its entity's own tones from the kit (`tone()`, FIGURE-AUDIT §4 rule 20): a deep
  square in the cell's nucleus tone, outlined in its membrane line, or a pale one. Neutrophils plum-red, T
  cells blue, B cells gold, macrophages orange, dendritic cells green, NK cells brown. Plasma cells: the
  B-cell gold with a diagonal hatch. Mast cells: pale violet with indigo granules. Other cells: a neutral warm
  gray. With nothing selected, the place view shows every square deep; in the other views only the finding's
  rows are deep: neutrophils and T cells (type), macrophages (weight), with their details beside the chart.

  Each view states its finding top left. CAPTION under the chart: the caption for the active view (steps 1–3).
  Source line, always visible at the foot of the plate (12 px), including on phones: "Estimates for a
  reference 73-kg adult man (Sender et al., 2023). Each number has wide error bars. Blank
  combinations mean 'not estimated', not 'absent'. For example, dendritic cells also live in the
  gut and lungs."

  MOBILE. The bars are 4 squares across, the names and values left of them, the drawn cells at the right; the key of
  cell types (place view) and the details sit under the plot. The segmented control is full width.

  REDUCED MOTION. Views switch with an instant re-layout, with no flying squares.
steps:
  1. Each square is 10 billion immune cells, about 1.8 trillion in all, sorted by where they live. Four in five are in the bone marrow and the other lymphoid organs: lymph nodes, spleen and thymus. Only about 2% are in the blood at any moment.
  2. The same squares, sorted by cell type. Neutrophils and T cells are the most numerous. Tap a cell type's name or one of its squares to highlight it.
  3. Now each square is 10 grams of cells, about 1.2 kilograms in all. Macrophages are only a tenth of immune cells by number, but they are so large that they make up nearly half the weight.
data: |
  Source: Sender R, et al. PNAS 2023 [1]; type-by-location values from the authors' public dataset (gitlab.com/milo-lab-public/distribution-of-immune-cells, Data/Interim results/summary_immune_cells.csv and Data/Final results/total_w_unc.xlsx, sheet cell_type_densities, column tot_man). Reference 73-kg man. "Lymph nodes" here = lymph nodes + tonsils + lymph vessels; "Elsewhere" = muscle, brain, fat, kidneys, connective tissue and other organs.

  CELL COUNTS, billions, all 11 types (for the "Show numbers" table; columns = Bone marrow | Lymph nodes | Spleen | Thymus | Skin | Lungs | Gut | Liver | Elsewhere | Blood | TOTAL):
  Neutrophils     591.8 |   1.2 |  44.1 |  0.7 |  1.9 |  2.2 |  0.5 |  0.0 |  0.0 | 22.1 | 664.5
  T cells          21.5 | 219.9 | 113.6 | 29.5 | 26.5 | 12.7 | 17.6 |  7.9 | 10.8 |  7.9 | 467.8
  B cells          14.4 | 165.7 |  66.5 |  0.6 |  0.6 |  2.2 |  7.7 |  1.8 |  0.6 |  1.3 | 261.5
  Macrophages      48.6 |   8.5 |  17.0 |  0.2 | 12.0 | 28.6 |  4.6 | 36.0 | 47.5 |  0.0 | 203.0
  Mast cells        0.9 |   0.0 |   0.0 |  0.0 | 28.4 | 21.8 |  9.0 |  0.0 | 29.2 |  0.0 |  89.1
  Dendritic cells   0.0 |  15.1 |  22.7 |  0.1 |  9.6 |  0.0 |  0.0 |  0.0 |  0.0 |  0.1 |  47.5
  Eosinophils      29.0 |   0.0 |   2.3 |  0.1 |  0.0 |  1.3 |  0.6 |  0.0 |  0.0 |  1.0 |  34.3
  Monocytes        23.0 |   0.9 |   6.2 |  0.0 |  0.0 |  0.0 |  0.0 |  0.0 |  0.0 |  3.0 |  33.1
  Plasma cells      2.2 |   0.2 |   1.0 |  0.0 |  0.0 |  1.4 | 12.2 |  0.0 |  0.6 |  0.0 |  17.7
  NK cells          3.3 |   0.3 |   0.4 |  0.1 |  1.9 |  0.7 |  0.8 |  5.5 |  3.1 |  1.6 |  17.7
  Basophils         1.5 |   0.0 |   0.0 |  0.0 |  0.0 |  0.0 |  0.0 |  0.0 |  0.0 |  0.2 |   1.7
  TOTAL           736.2 | 411.8 | 273.8 | 31.3 | 81.0 | 70.9 | 52.9 | 51.2 | 91.8 | 37.1 | 1838.0
  Shares of total: bone marrow 40%, lymph nodes 22%, spleen 15%, thymus 2%, skin 4%, lungs 4%, gut 3%, liver 3%, elsewhere 5%, blood 2%.

  SQUARES FOR COUNT VIEWS (each = 10 billion; 9 groups, "Other" = eosinophils + monocytes + basophils = 69.1 billion; the group totals and the place totals are each the largest-remainder rounding of their values to 184, and every cell is its value rounded down or up, so a bar's length matches its label; same column order):
  Neutrophils      59 |  0 |  4 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 66
  T cells           2 | 22 | 12 | 3 | 3 | 1 | 1 | 1 | 1 | 1 | 47
  B cells           1 | 16 |  7 | 0 | 0 | 1 | 1 | 0 | 0 | 0 | 26
  Macrophages       5 |  1 |  2 | 0 | 1 | 3 | 0 | 3 | 5 | 0 | 20
  Mast cells        0 |  0 |  0 | 0 | 3 | 2 | 1 | 0 | 3 | 0 |  9
  Other             6 |  0 |  1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |  7
  Dendritic cells   0 |  2 |  2 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |  5
  Plasma cells      0 |  0 |  0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 |  2
  NK cells          1 |  0 |  0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |  2
  TOTAL            74 | 41 | 28 | 3 | 8 | 7 | 5 | 5 | 9 | 4 | 184

  WEIGHT BY GROUP, grams (authors' dataset, total_w_unc.xlsx, sheet mass_by_cell_type; Table 1 of [1] gives these rounded to one significant figure; total ≈ 1,224 g) → squares of 10 g (largest remainder, total 122):
  Macrophages 601 → 60 · Neutrophils 210 → 21 · Dendritic cells 106 → 11 · T cells 100 → 10 · Mast cells 96 → 10 · B cells 56 → 5 · Plasma cells 27 → 3 · Other 25 (eosinophils 11, monocytes 13, basophils 0.7) → 2 · NK cells 3.8 → 0 (show as a partial square, "~4 g").
  Headline values from the paper: total 1.8 × 10^12 cells (95% CI 1.5–2.3 × 10^12); 1.2 kg (95% CI 0.8–1.9 kg); lymphocytes ~40% of number and ~15% of mass; macrophages ~10% of number and ~49% of mass.
alt: A unit chart of the roughly 1.8 trillion immune cells in an adult man, each square representing 10 billion cells. Sorted by location, about 40% are in the bone marrow, 39% in the lymph nodes, spleen and thymus, 19% in tissues such as skin, lungs, gut and liver, and only about 2% in the blood. Sorted by type, neutrophils (about 660 billion) and T cells (about 470 billion) are the largest groups. Sorted by weight, with each square 10 grams, macrophages make up nearly half of the immune system's 1.2 kilograms; the cells drawn beside the bars, to one scale, show how much larger a macrophage is than a T cell.
:::

:::clinic
A routine blood test counts white blood cells per microliter of blood, typically several thousand. Because only about 2% of your immune cells, and fewer than 2% of your T cells, are in circulation at any moment,[^1] the count samples just the small fraction of the immune system that is in transit.
:::

## The problem ahead

Among some 30 trillion cells that sense one another only through molecular contact, the immune system's job is a problem of **recognition**: telling self from non-self quickly and reliably, among countless possible shapes.

The next four chapters explain how it does this, and a first flu infection shows the sequence. A flu virus infects the cells lining your airway. Within hours, infected cells release signaling proteins, and the fast, generic cells of the innate branch respond ([Chapter 2](02-innate.html)). Over the next day or two, dendritic cells carry pieces of the virus to the nearest lymph node, where the rare T and B cells whose receptors happen to fit are found among millions and multiply into thousands of copies (Chapters 3 and 4).

About a week in, killer T cells destroy infected cells, recognizing the virus fragments those cells display, while antibodies bind free virus; helper T cells coordinate both, and brakes keep the attack from overshooting ([Chapter 5](05-t-cells.html)). Once the virus is gone, most of the newly multiplied T and B cells die, and memory cells remain ([Chapter 3](03-adaptive.html)). In a first infection, the adaptive branch joins in only after the innate branch has raised the alarm. In a later one, memory T cells from earlier infections are already in place,[^26] along with any antibodies that still bind the virus. The end of Chapter 5 shows the whole sequence in one diagram.

Cancer is the hardest case. A cancer cell is not an invader but one of your own cells, built from your own genes, with a scattering of mutations. To the immune system it is *altered self*: almost entirely familiar, different only in small details that may or may not be visible. Whether the immune system can detect those details, and how medicine can help it, is the subject of this guide.

:::quiz
Q: What is messenger RNA?
- [ ] The cell's permanent store of genetic information, kept in the nucleus — that is DNA, which stays in the nucleus; mRNA is a short-lived copy that leaves it.
- [x] A short-lived copy of one gene, carried from the nucleus to a ribosome — ribosomes read mRNA three bases (one codon) at a time to build a protein.
- [ ] The finished chain of amino acids, folded into its working shape — that is the protein.
- [ ] The machine that reads the genetic code and links amino acids into a chain — that is the ribosome, which reads mRNA.

Q: A single DNA base in a gene changes. What happens to the protein?
- [ ] It always stops working, because every base in a gene counts — many changes are silent, and many amino-acid swaps barely matter.
- [ ] Nothing, because one base out of billions is too small to matter — the sickle-cell change is a single base.
- [x] It depends on which base changes and what it becomes — the protein may be unchanged, have one amino acid swapped, or be cut short.
- [ ] The whole protein is rebuilt with a new sequence — a single-base swap usually changes at most one amino acid or ends the chain early; rarer changes to an existing start or stop codon, or to another signal that controls how a gene is read, can alter longer stretches.

Q: A receptor's ligand fits only loosely (low affinity). How can the cell still get a strong signal?
- [ ] It can't: loose-fitting ligands never bind, however many there are — they do bind, just less firmly; recognition is a matter of degree.
- [x] More ligand molecules, so more receptors are occupied at any moment — for most receptors, what a cell senses is the fraction occupied, which depends on both affinity and concentration.
- [ ] Once a ligand binds it stays for good, so the receptors fill up — every binding is temporary, even for a snug fit.
- [ ] The receptor permanently reshapes itself to fit the ligand — proteins flex as they bind, but the change is not permanent, and the binding still comes undone.

Q: To the immune system's most specific cells, what is "self"?
- [ ] A list of approved molecules written into your DNA before birth — their receptors are generated partly at random, so they must learn what to ignore.
- [x] The shapes your body makes, which they have learned to tolerate — self is learned, which is why the learning can fail (autoimmunity) and why look-alikes such as cancer cells can slip through.
- [ ] Anything located inside the body, including whatever lives in your cells — a virus inside your cells is still non-self.
- [ ] Any molecule made of protein, since your own body is built from proteins — microbes are full of proteins too; what matters is whether the shape is your own.
:::

:::takeaways
- Immune decisions are made at the scale of molecules. An immune cell hundreds of times wider than an antibody acts on contacts a few nanometers across.
- Genes in DNA are copied into mRNA, which ribosomes read to build proteins. A protein's amino-acid sequence sets its shape, and its shape sets its job.
- A change in a single DNA base can transform a protein, as in sickle-cell disease, or do nothing at all. Cancer is driven by an accumulation of such changes.
- Cells sense their surroundings through receptors. Recognition is shape plus chemistry; affinity is the strength of binding, seen mostly in how long partners stay bound; and every binding is temporary.
- An adult man's immune system is about 1.8 trillion cells weighing about 1.2 kilograms. Most live in the bone marrow and the other lymphoid organs, and only about 2% are in the blood.
- The immune system's core problem is telling self from non-self, and its most specific cells must learn where that line falls. Cancer, as altered self, is the hardest case.
:::

## Glossary
- cell | Cell | The basic unit of life: a microscopic compartment wrapped in a membrane that uses energy, responds to its surroundings and, usually, can divide. An adult human has roughly 30 trillion.
- immune-system | Immune system | The body's network of cells, molecules and organs that detects and responds to infection, damage and abnormal cells. It comprises about 1.8 trillion cells in an adult man.
- white-blood-cell | White blood cell (leukocyte) | Any immune cell. The name comes from their pale color compared with red blood cells. Most white blood cells live outside the blood, in the bone marrow, the other lymphoid organs and the tissues.
- antibody | Antibody | A Y-shaped protein made by B cells that binds one specific target with the tips of its arms. It can block that target or mark it for destruction.
- cancer | Cancer | A disease in which the body's own cells, altered by accumulated mutations, multiply out of control and can invade other tissues.
- tissue | Tissue | A group of similar cells working together, such as muscle, skin or the lining of the gut.
- lymphocyte | Lymphocyte | The family of small, round immune cells that includes T cells, B cells and natural killer cells.
- t-cell | T cell | A lymphocyte that matures in the thymus and carries a receptor for one specific target. Some T cells kill infected or cancerous cells; others coordinate the immune response.
- b-cell | B cell | A lymphocyte that carries a unique antibody on its surface as a receptor and, when activated, produces antibodies.
- protein | Protein | A chain of amino acids folded into a specific three-dimensional shape. Proteins do most of the work in cells, and their shape determines what they do and what they bind.
- cell-membrane | Cell membrane | The lipid bilayer that surrounds every cell, separating inside from outside. Proteins embedded in it act as channels, sensors and identity markers.
- lipid-bilayer | Lipid bilayer | The double layer of fatty molecules, mostly phospholipids, that forms cell membranes. Each phospholipid has a hydrophilic head and two hydrophobic tails; in water they line up in two sheets with the tails facing inward and the heads facing the water on either side.
- hydrophobic | Hydrophobic and hydrophilic | Hydrophobic (water-repelling) molecules, or parts of molecules, mix poorly with water and cluster together in it. Hydrophilic (water-attracting) ones are charged or polar (carrying slight positive and negative charges) and mix readily with water. The difference shapes cell membranes and drives protein folding.
- nucleus | Nucleus | The compartment inside a cell that holds its DNA.
- ribosome | Ribosome | The cell's protein-building machine. It reads messenger RNA one codon (three bases) at a time and links the matching amino acids into a chain.
- dna | DNA | The long, double-stranded molecule that stores genetic information as a sequence of four bases, written A, C, G and T. Each strand is a chain of nucleotides, and the bases of the two strands pair up, A with T and C with G.
- nucleotide | Nucleotide | One of the units that link into chains to form DNA and RNA. Each carries one of four bases, written as letters: adenine (A), cytosine (C), guanine (G) and thymine (T) in DNA, with uracil (U) in place of thymine in RNA. The order of the bases encodes genetic information.
- genome | Genome | The complete set of an organism's DNA. In humans it is about 3 billion base pairs, present in two copies in nearly every cell that has a nucleus.
- gene | Gene | A stretch of DNA that contains the instructions for making a protein (or, for some genes, a working RNA molecule).
- gene-expression | Gene expression | The use of a gene to make its product: the gene is copied into RNA and, for a protein-coding gene, the RNA is read to build the protein. A cell is said to express the proteins it makes.
- rna | RNA | A single-stranded chemical cousin of DNA that uses the base uracil (U) in place of thymine (T). Cells use it mainly as working copies of genes and in building proteins, for example as part of ribosomes.
- mrna | Messenger RNA (mRNA) | A short-lived RNA copy of a single gene, carried from the nucleus to the ribosomes and read to build a protein. mRNA vaccines deliver such copies directly.
- codon | Codon | A group of three bases in DNA or RNA that specifies one amino acid, or the start or end of a protein.
- amino-acid | Amino acid | One of 20 small molecules that link into chains to make proteins. They differ in size, in charge and in how hydrophobic they are, which governs how a chain folds.
- enzyme | Enzyme | A protein that speeds up a specific chemical reaction, such as cutting or joining other molecules.
- mutation | Mutation | A change in the DNA sequence, from a single changed base to large rearrangements. Many have no effect; some alter a protein.
- hemoglobin | Hemoglobin | The oxygen-carrying protein that fills red blood cells. In adults, it is made of two alpha and two beta chains.
- receptor | Receptor | A protein, often spanning the cell membrane, that binds a specific molecule (its ligand) and relays a signal into the cell.
- ligand | Ligand | Any molecule that binds to a specific receptor.
- affinity | Affinity | The strength of binding between two molecules at a single binding site, usually measured as a dissociation constant (K<sub>D</sub>). It reflects the balance between binding and dissociation; for most immune molecules, mainly how long partners stay bound.
- dissociation-constant | Dissociation constant (K<sub>D</sub>) | The usual measure of affinity: the concentration of ligand at which half the receptors are occupied at any moment. The smaller the K<sub>D</sub>, the tighter the binding. It equals the off-rate (how quickly bound partners separate) divided by the on-rate (how quickly they bind).
- cross-reactivity | Cross-reactivity | The ability of a receptor or antibody to bind molecules that resemble its intended target, usually more weakly.
- avidity | Avidity | The overall binding strength of a molecule that binds its target at several sites at once, such as a two-armed antibody. It can be far greater than the affinity of any single site. See Chapter 3.
- self | Self | To the immune system, the molecules made by your own body that it has learned to tolerate. "Non-self" is everything else.
- antigen | Antigen | Anything the immune system's specific receptors (on T cells, B cells or antibodies) can recognize. Usually it is a protein or a fragment of one.
- tolerance | Tolerance | The immune system's learned restraint toward the body's own molecules, and toward some harmless foreign ones such as food.
- autoimmunity | Autoimmunity | An immune attack on the body's own healthy tissues, as in type 1 diabetes, multiple sclerosis or rheumatoid arthritis.
- hematopoietic-stem-cell | Hematopoietic (blood-forming) stem cell | A rare cell in the bone marrow that can produce every type of blood cell throughout life: red cells, platelets and the ancestors of almost all immune cells.
- bone-marrow | Bone marrow | The soft tissue inside bones where blood cells are made, including the ancestors of almost all immune cells. It holds about 40% of the body's immune cells.
- innate-immunity | Innate immunity | The fast, built-in branch of the immune system. It recognizes broad signs of danger, such as molecules common to bacteria, within minutes to hours.
- adaptive-immunity | Adaptive immunity | The slower, highly specific branch of the immune system (T cells, B cells and antibodies) that learns to recognize particular targets and remembers them.
- neutrophil | Neutrophil | The most abundant immune cell: a short-lived cell that is the first to arrive at an infection, where it engulfs bacteria.
- macrophage | Macrophage | A large immune cell found in nearly every tissue that engulfs microbes and debris and raises the alarm. The name means "big eater."
- dendritic-cell | Dendritic cell | A branching immune cell that samples its surroundings and carries what it finds to lymph nodes to activate T cells.
- lymph-node | Lymph node | A bean-sized organ, one of hundreds along the lymphatic vessels, where immune cells gather and T and B cells meet their targets.
- nk-cell | Natural killer (NK) cell | An innate lymphocyte that kills stressed, infected or abnormal cells without needing prior exposure to that target.
- plasma-cell | Plasma cell | A fully activated B cell that secretes large amounts of a single antibody.
- lymph | Lymph | The clear fluid that drains from tissues through lymphatic vessels and lymph nodes back into the blood.
- spleen | Spleen | An organ in the upper left abdomen that filters the blood and hosts large numbers of T and B cells.
- thymus | Thymus | An organ behind the breastbone where T cells mature and learn to ignore the body's own molecules.

## Sources
1. Sender R, Weiss Y, Navon Y, Milo I, Azulay N, Keren L, Fuchs S, Ben-Zvi D, Noor E, Milo R. The total mass, number, and distribution of immune cells in the human body. *Proc Natl Acad Sci U S A* 2023;120(44):e2308511120. doi:10.1073/pnas.2308511120. Data: gitlab.com/milo-lab-public/distribution-of-immune-cells
2. Milo R, Phillips R. *Cell Biology by the Numbers*. New York: Garland Science; 2015. Online at book.bionumbers.org
3. Sender R, Fuchs S, Milo R. Revised estimates for the number of human and bacteria cells in the body. *PLoS Biol* 2016;14(8):e1002533. doi:10.1371/journal.pbio.1002533
4. Reth M. Matching cellular dimensions with molecular sizes. *Nat Immunol* 2013;14(8):765–767. doi:10.1038/ni.2621
5. Klein S, Cortese M, Winter SL, Wachsmuth-Melm M, Neufeldt CJ, Cerikan B, et al. SARS-CoV-2 structure and replication characterized by in situ cryo-electron tomography. *Nat Commun* 2020;11:5885. doi:10.1038/s41467-020-19619-7
6. Tan YH, Liu M, Nolting B, Go JG, Gervay-Hague J, Liu GY. A nanoengineering approach for investigation and regulation of protein immobilization. *ACS Nano* 2008;2(11):2374–2384. doi:10.1021/nn800508f
7. Nurk S, Koren S, Rhie A, et al. The complete sequence of a human genome. *Science* 2022;376(6588):44–53. doi:10.1126/science.abj6987
8. Amaral P, Carbonell-Sala S, De La Vega FM, et al. The status of the human gene catalogue. *Nature* 2023;622(7981):41–47. doi:10.1038/s41586-023-06490-x
9. Anfinsen CB. Principles that govern the folding of protein chains. *Science* 1973;181(4096):223–230. doi:10.1126/science.181.4096.223
10. Jumper J, Evans R, Pritzel A, et al. Highly accurate protein structure prediction with AlphaFold. *Nature* 2021;596(7873):583–589. doi:10.1038/s41586-021-03819-2
11. Ingram VM. Gene mutations in human haemoglobin: the chemical difference between normal and sickle cell haemoglobin. *Nature* 1957;180(4581):326–328. doi:10.1038/180326a0
12. Kato GJ, Piel FB, Reid CD, et al. Sickle cell disease. *Nat Rev Dis Primers* 2018;4:18010. doi:10.1038/nrdp.2018.10
13. Karna B, Jha SK, Al Zaabi E. Hemoglobin C disease. In: *StatPearls*. Treasure Island (FL): StatPearls Publishing; updated 2023 May 29. PMID:32644469
14. US Food and Drug Administration. FDA approves first gene therapies to treat patients with sickle cell disease [press release]. December 8, 2023. https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease
15. Fredholm BB, Bättig K, Holmén J, Nehlig A, Zvartau EE. Actions of caffeine in the brain with special reference to factors that contribute to its widespread use. *Pharmacol Rev* 1999;51(1):83–133. PMID:10049999
16. Murphy K, Weaver C, Berg LJ. *Janeway's Immunobiology*. 10th ed. New York: W. W. Norton; 2022.
17. Foote J, Eisen HN. Kinetic and affinity limits on antibodies produced during immune responses. *Proc Natl Acad Sci U S A* 1995;92(5):1254–1256. doi:10.1073/pnas.92.5.1254
18. Stone JD, Chervin AS, Kranz DM. T-cell receptor binding affinities and kinetics: impact on T-cell activity and specificity. *Immunology* 2009;126(2):165–176. doi:10.1111/j.1365-2567.2008.03015.x
19. Billingham RE, Brent L, Medawar PB. 'Actively acquired tolerance' of foreign cells. *Nature* 1953;172(4379):603–606. doi:10.1038/172603a0
20. Matzinger P. Tolerance, danger, and the extended family. *Annu Rev Immunol* 1994;12:991–1045. doi:10.1146/annurev.iy.12.040194.005015
21. Mort M, Ivanov D, Cooper DN, Chuzhanova NA. A meta-analysis of nonsense mutations causing human genetic disease. *Hum Mutat* 2008;29(8):1037–1047. doi:10.1002/humu.20763
22. Ghatge MS, Ahmed MH, Omar ASM, et al. Crystal structure of carbonmonoxy sickle hemoglobin in R-state conformation. *J Struct Biol* 2016;194(3):446–450. doi:10.1016/j.jsb.2016.04.003
23. Lemmon MA, Schlessinger J. Cell signaling by receptor tyrosine kinases. *Cell* 2010;141(7):1117–1134. doi:10.1016/j.cell.2010.06.011
24. Yousefi OS, Günther M, Hörner M, et al. Optogenetic control shows that kinetic proofreading regulates the activity of the T cell receptor. *eLife* 2019;8:e42475. doi:10.7554/eLife.42475
25. Pettmann J, Huhn A, Abu Shah E, et al. The discriminatory power of the T cell receptor. *eLife* 2021;10:e67092. doi:10.7554/eLife.67092
26. Sridhar S, Begom S, Bermingham A, et al. Cellular immune correlates of protection against symptomatic pandemic influenza. *Nat Med* 2013;19(10):1305–1312. doi:10.1038/nm.3350
