---
id: 06-cancer
title: Cancer Cells and Tumor Antigens
subtitle: Cancer is evolution within one body. A cancer cell is almost entirely self, so the immune system has to detect the few things about it that are new.
part: II
reading_time: 24
hero: ch06-hero
hero_stage: focus
---

In 2015, a team of geneticists near Cambridge, England, examined 234 small samples of normal eyelid skin, removed from four people aged 55 to 73 during routine surgery. They sequenced 74 {{gene|genes}} in which mutations are known to drive cancer. The skin was healthy.

Its DNA showed that it was a patchwork of thousands of small {{clone|clones}}, families of cells each descended from a single ancestor that had acquired a {{mutation|mutation}}, a change in the cell's DNA sequence. Roughly a quarter of the cells carried a mutation of a kind that helps a clone outgrow its neighbors, at a density of about 140 such mutations per square centimeter of skin, a figure that counts only those 74 genes.[^1]

Mutant cells are not rare; in aging tissue they can be everywhere. A cancer arises when one of these clones keeps out-competing its neighbors over many years.

What turns an ordinary cell into a cancer, and what then makes it look any different to a {{t-cell|T cell}} that tolerates the body's own proteins?

## A society of cells

The tens of trillions of {{cell|cells}} in your body live by a few rules: divide only when signaled to, stop when crowded, stay in place, and, if the DNA is badly damaged, die by {{apoptosis|apoptosis}}, programmed cell death.

Cancer is a population of cells that has stopped following those rules. A lump of surplus cells is a {{tumor|tumor}}; one that stays within its boundaries, as most moles do, is {{benign|benign}}, and one that invades neighboring tissue is {{malignant|malignant}}, a cancer. The deadliest step comes when cancer cells break away and form new tumors in distant organs: {{metastasis|metastasis}}, the most common cause of death from cancer.[^2]

"Cancer" is more than a hundred diseases, named for the tissue where each begins, and most fall into a few families. {{carcinoma|Carcinomas}} — by far the most common, among them most lung, breast, colon and prostate cancers — start in {{epithelium|epithelial}} cells, which form the sheets (epithelia) lining organs and covering the skin; {{sarcoma|sarcomas}} start in bone, muscle, fat or other connective tissue; leukemias, lymphomas and myeloma start in blood-forming and immune cells. Doctors often contrast {{solid-tumor|solid tumors}}, which grow as masses in organs and tissues, with {{blood-cancer|blood cancers}}, which grow mainly in the bone marrow, blood and lymph nodes. The distinction matters later: some immunotherapies have worked far better against blood cancers ([Chapter 10](10-cell-therapy.html)).

## Where mutations come from

Each time a cell divides, it copies its entire {{dna|DNA}}: both copies of the genome, one from each parent, about six billion base pairs in all. The copying is highly accurate but not perfect: a stem cell, one of the cells that replenish a tissue, acquires roughly three new mistakes every time it divides.[^3] Most fall where they make no difference; occasionally one falls in a gene that matters.

Copying errors are only one cause of the genetic changes behind cancer. Others come from spontaneous chemical damage, from the environment, from infections or from inheritance:

- **Spontaneous damage.** DNA reacts with water and with by-products of the cell's own metabolism, and imperfect repair leaves mutations whether or not the cell divides.[^31] Neurons, which no longer divide, gain mutations at a steady rate throughout life, about as fast as cells in tissues that keep dividing.[^32]
- **Sunlight.** Ultraviolet light damages DNA in skin cells, and imperfect repair leaves a characteristic pattern of base substitutions throughout the genomes of skin {{melanoma|melanomas}}, cancers of the skin's pigment cells.[^4]
- **Tobacco smoke.** Its chemicals damage DNA in the airways, with a pattern of their own.[^4] Lung cancers in smokers carry about ten times as many mutations as those in people who never smoked.[^5]
- **Infections.** Some viruses carry growth-promoting genes into human cells; other infections cause years of damaging inflammation ([Chapter 2](02-innate.html)). Together they caused about 2.2 million cancers worldwide in 2018 — about one in eight (13%) — led by the stomach bacterium *Helicobacter pylori*, human papillomavirus (HPV) and the hepatitis B and C viruses.[^6]
- **Inheritance.** Almost all the mutations in a cancer are acquired during life and never passed to children. But some people are born with a high-risk version of a gene in every cell. Inherited faults in *BRCA1* or *BRCA2* sharply raise the risk of breast and ovarian cancer; inherited faults in genes that correct DNA copying errors cause {{lynch-syndrome|Lynch syndrome}}, with high risks of colon and uterine cancer.

Each process that damages DNA or fails to repair it leaves its own {{mutational-signature|mutational signature}}, a characteristic pattern of changes from which geneticists can tell which processes caused most of a tumor's mutations.[^4]

:::deep-dive The "bad luck" debate
In 2015, Cristian Tomasetti and Bert Vogelstein compared the lifetime cancer risk of 31 tissues with the number of times the stem cells in each tissue divide over a lifetime. The two tracked each other closely (a correlation of 0.81), and the authors concluded that only about a third of the *variation in risk among tissues* came from environment or inheritance; the rest reflected random copying errors, or "bad luck".[^3] Headlines turned this into "most cancers are just bad luck," but the analysis explained why some tissues get cancer far more often than others, not why a particular person did. Critics, including Song Wu and colleagues, argued that the correlation cannot separate internal from external causes at all.[^7] Nor does all internal mutation depend on cell division, as the neurons above show.[^32]

In 2017 Tomasetti and Vogelstein added data from 69 countries and a different estimate: across 32 cancer types in the United Kingdom, 66% of the *driver* mutations, those that push a cell toward cancer, arose from copying errors, 29% from the environment and 5% from inheritance.[^3] But the share of mutations due to a cause is not the share of cancers that avoiding it would prevent. If a lung cancer needs three driver mutations and tobacco supplies just one, never smoking still prevents that cancer, even though the other two arose by chance. That is why these numbers are consistent with Cancer Research UK's estimate that about 4 in 10 UK cancers (38%) could be prevented.[^8]
:::

## Oncogenes and tumor suppressors

A mutation matters only if it falls in the right place. The great majority of mutations in a tumor are {{passenger-mutation|passengers}}: they are carried along without changing how the cell behaves. A few are {{driver-mutation|drivers}}, which give the cell an advantage over its neighbors; a typical tumor carries only about two to eight of them.[^5]

Drivers hit two kinds of gene, which biologists describe as a cell's gas pedals and brakes. These are not the T-cell accelerators and brakes of [Chapter 5](05-t-cells.html), which sit on immune cells; these act inside the would-be cancer cell.

{{oncogene|Oncogenes}} are the gas pedals, and cancer-causing mutations keep them permanently active. Normally the signaling proteins that drive division are activated only when an external growth signal reaches the cell. KRAS, for example, is a {{protein|protein}} that relays growth signals from receptors at the cell surface to the cell's interior. In many cancers a single-base change in its gene swaps one amino acid in the chain: the twelfth, where glycine (G) becomes aspartic acid (D), a change called **G12D**. The protein is then locked in its active ("on") state, and the cell receives a growth signal all the time. An oncogene can also be overactive through sheer quantity: in some breast cancers the gene for HER2, a growth-signal {{receptor|receptor}}, is {{amplification|amplified}}, present in many extra copies (more than twentyfold in some tumors), which fills the cell surface with receptors.[^9]

{{tumor-suppressor|Tumor suppressors}} restrain the cell, and cancer disables them. Most act as brakes, halting division or triggering apoptosis in a damaged cell. The best known, *TP53*, encodes a protein called p53, which is activated when other proteins detect DNA damage and determines, through the genes it activates in turn, whether the cell pauses for repair or undergoes apoptosis;[^31] *TP53* is mutated more often in human cancers than any other gene.[^5] Others work through DNA repair: *BRCA1*, *BRCA2* and the {{mismatch-repair|mismatch-repair}} genes, which correct copying errors, keep the genome intact, and when they fail, mutations accumulate faster throughout it.

A real cell has dozens of interacting pedals and brakes, and an overactive oncogene often triggers a safeguard, such as p53, that halts or kills the cell. That is why a single driver is rarely enough, as the healthy but driver-laden eyelid skin showed.

Every cell is protected by several layers of defense. DNA repair fixes almost all of the tens of thousands of DNA lesions a cell can suffer each day;[^31] safeguards such as p53 catch many cells whose damage slips through; and because several drivers must arise in one lineage, most mutant clones stall. A cancer has overcome every layer. [Chapter 7](07-escape.html) describes another, outside the cell.

:::key-idea
**Two kinds of brake.** Inside a cell, tumor suppressors such as p53 restrain *growth*; when a cancer disables them, the cancer gains. On a T cell, inhibitory receptors such as {{pd-1|PD-1}} and {{ctla-4|CTLA-4}}, the immune {{checkpoint|checkpoints}}, restrain the *attack*; when a drug blocks them ([Chapter 8](08-checkpoints.html)), the attack strengthens. Disabling the first kind helps the cancer; releasing the second works against it.
:::

:::deep-dive Two hits, and why inherited faults matter
You carry two copies of most genes, one from each parent, and a cell with one working copy of a tumor suppressor can usually still use it. So an oncogene can be activated through a single faulty copy, while a tumor suppressor usually fails only when *both* copies are broken.

Alfred Knudson deduced this in 1971 from 48 cases of retinoblastoma, a cancer of the developing eye. Some children had a single tumor; others, often from affected families, had several, sometimes in both eyes. He proposed that the cancer needs two mutational "hits": in the inherited form, the first is present from conception in every cell, so a single further hit in any eye cell suffices, and carriers develop about three tumors on average; in the non-inherited form, both hits must strike the same cell by chance.[^10] The gene turned out to be *RB1*, a tumor suppressor that restrains cell division, and the two hits were mutations in its two copies.

The same logic explains inherited cancer risk generally. A person born with one broken copy of *BRCA1*, *BRCA2* or a mismatch-repair gene starts life one hit closer to cancer in every cell of their body. Some viruses bypass the hits: the E6 and E7 proteins of high-risk human papillomaviruses inactivate two tumor suppressors, p53 and RB, directly.[^11]
:::

## Evolution inside the body

In 1976 the American pathologist Peter Nowell proposed that a tumor begins as one cell. Its descendants keep mutating, so they vary; whichever variants out-reproduce their neighbors take over; and the cycle of variation, selection and expansion repeats. This is Darwinian evolution within one person, and Nowell called it {{clonal-evolution|clonal evolution}}, because the tumor and each of its sub-populations are clones.[^12] No cell "wants" anything: mutations are random, and selection favors the cells that happen to divide more or die less.

In colon cancer, drivers usually accumulate in a typical order. A first driver, in the tumor suppressor *APC*, lets one cell's clone grow into a small, harmless lump, a polyp. A second, in *KRAS*, makes the lump grow faster. A third, in *TP53*, removes the p53 safeguard, and the descendants push through the basement membrane, the thin sheet of protein mesh beneath the gut's epithelium, at which point the growth is a cancer.[^5] Each step is one turn of Nowell's cycle, as the figure below simulates. Accumulating two to eight such drivers in one lineage typically takes 20 to 30 years, which is why most cancers occur late in life.[^5][^13]

Clonal evolution gives each tumor a family tree. The mutations already present in the cell that founds the cancer, including the drivers accumulated on the way, form the **trunk**: every cancer cell carries them. Mutations that arise later, as the cancer grows, form **branches**, carried by only some cells. The result is {{tumor-heterogeneity|tumor heterogeneity}}: one tumor, many slightly different subclones. In a UK study that sampled 327 regions from 100 early lung cancers, the major drivers were almost always in the trunk, while more than three-quarters of tumors also carried later drivers in only some branches.[^14] This tree matters for what the immune system can target.

:::figure ch06-clonal-evolution
title: Evolution in a patch of tissue
goal: After using this, the reader understands that cancer arises from random mutation plus selection — most mutations are harmless passengers, rare drivers let one family of cells out-compete its neighbors, several drivers must pile up in the same lineage — and that the result is a branching family tree in which trunk mutations are in every cancer cell and branch mutations in only some.
kind: simulation
stage: focus
spec: |
  WHAT IT IS. A simplified evolution simulator of a sheet of lining tissue (an epithelium), with a guided story of
  seven steps (seeded, its drivers scripted, so it always plays out the same way) and a free-play mode. Mutations
  appear at random, selection enlarges some families of cells, and a family tree grows beside the tissue.

  SCENE. One block of tissue in oblique view, the same in every state. Its top face is the sheet seen from above
  (the model's hex grid, 25 × 15 sites; 15 × 14 on phones). Its front face is the cut edge: the sheet's front row in
  profile, one cell thick, on the brown basement membrane, and under it the connective tissue, with fibers, a few
  spindle-shaped fibroblasts and a capillary. Invading cells fill the model's stroma rows there, under the front row.
  The right face shows the sheet's last column in shade. Named on the stage: "Lining cells, seen from above", "The
  cut edge, seen from the side", "Basement membrane", "Tissue beneath".

  LOOKS. The number of drivers in a cell's lineage is a look, in color and shape:
  - none: a sand-colored cell with a pale nucleus;
  - one: a plum nucleus in a cell of ordinary shape;
  - two: a narrower, crowded cell under a raised surface;
  - three: a rounded plum cell with a large, irregular dark nucleus. It is called a cancer cell only once its lineage
    is below the membrane.
  A dark outline on the top face marks the clone a step is about; an empty ring marks where a clone died out.
  Drivers are never named by gene, on the stage or in the cards: they are the 1st, 2nd and 3rd driver (APC loss alone
  makes a colon polyp, so naming APC on a flat patch would contradict the chapter).

  FAMILY TREE. Trunk down on desktop, left to right on tablets and phones. It starts at "Original cell"; each driver
  is a black diamond on a line and founds a node, a small cell whose area follows its clone's size. Other driver
  clones hang from a side comb, the extinct ones as empty rings, with the count beside them ("6 of 8 died out"). From
  step 5 the line from the original cell to the cancer's founder is a thick plum limb labeled "Trunk". From step 6
  passengers are ticks along the limbs (key: "driver", "passengers") and the cancer's subclones are branches, at most
  three, lettered A, B, C, each with a small turn of hue and a pattern of its own (hatched, dotted, barred) that its
  cells in the block carry too. A branch is drawn once it holds 5% of the cancer, may grow from another branch, and
  stays until it is in every cancer cell, when it joins the trunk. In free play the drivers the trunk gains this way are named ("4th, 5th drivers"), a driver shared by all the top branches is marked once before they part, and the count of driver clones in this tree ("80 driver clones in this tree, 75 died out") includes every driver marked on it; the run's other clones, most of which arise and die inside the cancer, are neither drawn nor counted. ch11-personal-vaccine uses the same tree.
  - The trunk and the branches are buttons. The trunk turns every cancer cell the same full plum; a branch keeps its
    own cells dark and fades the rest. The readout gives its mutations and its share of the cancer cells.

  READOUTS. The clock ("Year 62") at the top left; the stamps "Illustrative" and "Time compressed" at the top right.
  "Cells with a driver" is a word over a meter filled to the share it names, marked "in this model, not measured":
  none, hardly any, about one in twenty, one in ten, one in seven, one in six, a fifth (18.5–22%), a
  quarter (22–29%), a third, two in five, half, most, all. The measured range stands apart under it with its source:
  "Measured in another lining (normal eyelid skin): 18–32%", Martincorena et al., Science 2015. Free play adds a tally,
  "Cancer by year 80", a square per run for normal and for faulty repair, "in this model, not a lifetime risk".

  LAYOUT. Desktop: block at the left, tree in the middle, readouts at the right. Tablet: block on top, tree and
  readouts side by side under it. Phone: block, tree, readouts, one under another.

  CONTROLS. Stepper for the story; at step 7, Play / Pause, speed 1× / 4× / 16×, "Same run again", "New run", and DNA
  repair "Normal" / "Faulty (10× mutations)". Hover, tap or keyboard names cells, tree nodes and the block's parts; a
  cell's card gives its drivers, its passengers and the size of its clone.

  MODEL (agent-based Moran-style competition on the grid; 40 ticks a year).
  - Turnover: a dividing cell puts its daughter into a random neighboring site of the sheet, replacing the occupant,
    so the tissue stays full. About 2% of cells divide per tick, times 1.2 with one driver, 1.8 with two, 2.6 with
    three (exaggerated so that change shows within seconds).
  - Mutation: each division gives the daughter Poisson(3) passengers and, rarely, a driver: one somewhere in the
    sheet about every 4 to 6 years with normal repair. Faulty repair multiplies both rates by 10.
  - Invasion: only cells with three or more drivers may place daughters below the membrane.
  - One seed and grid always give the same run; Back, dot jumps and reduced motion land in the same states.
  - Targets: with normal repair a run of 80 years makes a cancer in about 1 run in 4, with faulty repair in every run;
    most single-driver clones stay small or die out.

  STORY (year at the end of each step).
  1. Year 18: normal turnover; the tree is the original cell alone.
  2. Year 36: the first driver, which arose in year 26 (hits take 20–30 years), has made a small patch, still one
     cell thick.
  3. Year 47: that clone covers about a fifth of the sheet, another small clone survives, and 6 of 8 driver clones have
     died out (5 of 7 on phones); one last cell is shown being shed. The meter reads "About a fifth" ("About a quarter"
     on phones), inside the measured range.
  4. Year 53: the second driver's cells crowd into a bulge; the membrane holds.
  5. Year 59: the third driver's cells have broken the membrane and fill a tongue of tissue beneath it.
  6. Year 62: the cancer has three branches. The prompt "Tap the trunk, then a branch" stands with the readouts.
  7. Free play from year 0.
  Steps 1–5 are about the tissue, so ticks and branches wait for step 6.

  SCIENTIFIC CARE.
  - Mutations are random and appear in normal and cancer cells alike; a driver does not come because the cell needs
    it. Selection shows only as different division rates.
  - No single mutation makes a cancer. Three drivers are a simplification (real cancers need two to eight), said in
    the step text.
  - Growth with two drivers never crosses the membrane; crossing it is what makes a growth malignant.
  - Passengers vastly outnumber drivers: many ticks, few diamonds.
  - No immune cells here (immunity enters in Chapter 7's simulation).
steps:
  1. A healthy epithelium renews itself constantly: cells divide just fast enough to replace those that are lost. Every division leaves a few copying errors, and almost all are passengers that change nothing. The block shows the sheet from above and, at its cut edge, from the side.
  2. By chance, one cell picks up a driver mutation. Its descendants divide a little more often than their neighbors, or are lost less often, so its clone slowly takes over a patch. The tissue still looks normal; the plum nuclei are this figure's mark for a driver.
  3. Most driver clones die out by chance while still small; a few grow into patches. Still, in an older body, normal-looking tissue becomes a patchwork of mutant clones, like the eyelid skin.
  4. A second driver arises inside the enlarged clone. The new subclone grows faster still and forms a small, benign bulge. (In the colon, the first driver alone can start a polyp; this model is generic.)
  5. A third driver arises in the same lineage. Its cells now cross the boundary layer, the basement membrane, into the tissue beneath, and a growth that invades is a cancer. (Real cancers usually need between two and eight drivers.)
  6. The cancer keeps mutating as it grows, so its family tree branches. Tap the trunk: its mutations are in every cancer cell. Tap a branch: its mutations are in only some.
  7. Run it yourself: with normal DNA repair, most runs never produce a cancer, because several rare drivers must arise in the same lineage. Switch repair to faulty and the simulation's mutation rate rises tenfold, so most runs end in cancer, and sooner.
alt: A simulation of a block of lining tissue, seen from above and, at its cut edge, from the side, in which cells divide and pick up random mutations. Most of these are harmless passengers and change nothing visible; the rare cells that gain a driver mutation have plum nuclei and divide slightly faster. Most of their clones still die out, but one spreads into a patch, a second driver crowds its cells into a bulge, and after a third they become rounded cancer cells that break through the basement membrane into the tissue beneath. A family tree next to the block shows a trunk, whose mutations are in every cancer cell, and three lettered branches, each found in only some of them. A meter gives the share of cells that carry a driver in the model; for comparison, a second bar shows the range measured in normal eyelid skin, 18–32%.
:::

## The hallmarks of cancer

In 2000, Douglas Hanahan and Robert Weinberg summarized what a cell lineage must acquire to become a dangerous cancer as six {{hallmarks-of-cancer|hallmarks of cancer}}: producing its own growth signals, ignoring signals to stop, resisting cell death, dividing without limit, recruiting a blood supply, and invading and spreading. In 2011 they provisionally added two more: rewiring the cell's energy metabolism, and the one this guide is about, **avoiding immune destruction**.[^15]

That raises a puzzle. A cancer is made of your own cells, so it is not obvious why it would need to evade the immune system; if it does, something about it must be visible.

:::deep-dive The hallmarks, version by version
The 2000 list described cancer cells; the 2011 revision added that a tumor is an ecosystem. Recruited, ostensibly normal cells (blood-vessel cells, immune cells and fibroblasts, the cells that make connective tissue) together form the {{tumor-microenvironment|tumor microenvironment}} and supply hallmark capabilities the cancer cells cannot supply themselves.[^15] [Chapter 7](07-escape.html) describes it in detail.

In 2022, Hanahan proposed further, provisional "new dimensions", among them escape from the fixed identity of a mature cell type and {{epigenetic|epigenetic}} changes, which alter which genes a cell expresses without changing its DNA sequence.[^16] The hallmarks are a list of capabilities, not a fixed sequence: different cancers acquire the same capability by different routes, and some capabilities come not from mutations but from the tumor's surrounding cells.
:::

## Altered self

To the immune system, almost everything about a cancer cell is *self*. Its proteins are your proteins, made from your genes. Its {{mhc-class-i|MHC class I}} molecules ([Chapter 4](04-presentation.html)) display thousands of {{peptide|peptides}}, nearly all of them the self peptides every healthy cell shows. T cells are tolerant of exactly these peptides: the T cells that reacted most strongly to them were removed long ago in the thymus by {{negative-selection|negative selection}} ([Chapter 5](05-t-cells.html)). Only a few of the cancer cell's peptides differ, coming from mutations, from viral genes or from genes the cell has abnormally reactivated. Immunologists sum up this status as **altered self**.

Such a cell poses two problems for the immune system. One is context: whether the tumor signals danger. Tumors are often inflamed, in the wound-healing way described in [Chapter 2](02-innate.html), but they rarely produce the particular danger signals that mature a {{dendritic-cell|dendritic cell}} and permit an attack. A naive T cell that meets tumor antigen without signal 2 is more likely to become {{anergy|anergic}}, lastingly unresponsive, than to be activated (Chapter 4). Enough of the right signal gets through often enough to matter, as [Chapter 7](07-escape.html) describes. The other problem is recognition, this chapter's subject: whether anything about a cancer cell looks new to a T cell.

## Four ways to look different

Any molecule that lets the immune system tell a tumor cell from a healthy one is a {{tumor-antigen|tumor antigen}}. There are four kinds.[^17]

**Neoantigens.** {{neoantigen|Neoantigens}} are mutated peptides displayed on class I: sequences this body has never shown before ([Chapter 4](04-presentation.html)). They exist only in the tumor, so T cells were never made tolerant of them, but most are unique to one patient. A few recurring mutations, such as the KRAS change G12D, are shared by many patients, though they are targets only in those whose {{hla|HLA}} molecules, the human MHC molecules, can display them.

**Viral antigens.** Some cancers are driven by viruses, and their cells keep making viral proteins. In cervical cancer and many throat cancers, two papillomavirus proteins, E6 and E7, inactivate tumor suppressors, including p53.[^11] The cancer depends on them, so it cannot easily stop making them, and they are entirely foreign: among the most attractive tumor targets known. Such cancers still arise in people with working immune systems; [Chapter 7](07-escape.html) explains how. Epstein–Barr virus drives some lymphomas and nasopharyngeal cancers (of the upper throat behind the nose) in a similar way,[^6] but when the immune system is intact, those tumors usually express only one to three of the virus's proteins, which T cells recognize weakly.[^18][^33] Lymphomas that arise when immunity is suppressed, as after a transplant, usually express many more,[^33] and infusions of T cells that recognize the virus have cleared them (Chapter 7).

**Cancer-testis antigens.** More than two hundred genes, including those for NY-ESO-1 and MAGE-A4, are expressed almost nowhere in a healthy adult except in developing sperm cells in the testis. Those cells carry no MHC class I, so killer T cells cannot recognize them, and because the proteins are scarce elsewhere, T cells tend to be less tolerant of them than of other self proteins.[^19] Many cancers reactivate these genes, and peptides from the proteins appear on class I. Because they are shared between patients, such {{cancer-testis-antigen|cancer-testis antigens}} are attractive targets for engineered T cells, which are given a chosen receptor, though engineered receptors aimed at these antigens have recognized similar proteins in healthy organs, with fatal results in early trials ([Chapter 10](10-cell-therapy.html)).

**Tumor-associated antigens.** {{tumor-associated-antigen|Tumor-associated antigens}} are ordinary self proteins a tumor makes in excess, like HER2 in some breast cancers, or inherits from its tissue of origin, like melanoma's pigment-making proteins (gp100, MART-1).[^17] They are shared and easy to find, but healthy cells carry them too, so tolerance has deleted or restrained the T cells that might attack them, and an attack risks damaging healthy tissue.

The ideal target would be **specific** (only on cancer cells), **shared** (the same antigen in many patients, so one therapy can serve them all) and **common** (most cancers carry a target of that kind). No kind of antigen is all three: viral and cancer-testis antigens come closest, but only some cancers carry them.

:::figure ch06-antigen-kinds
title: The target map
goal: After using this, the reader can name the kinds of tumor antigen, and understands the three-way trade-off between targets that are tumor-specific, targets shared between patients, and targets present in most cancers — and why nothing scores well on all three.
kind: explorer
stage: focus
spec: |
  PURPOSE. One idea, one picture: every tumor antigen is a compromise. The reader places five example antigens on a
  two-axis map and reads, for each, where it is found in healthy tissue and what the catch is.

  LAYOUT. Desktop: the map at the left; at the right the marker-size key and, under it, a framed panel that shows the
  chosen target on cells. Tablet and phone: panel below the map, the key above it on tablets, between them on phones. The
  state's finding stands at the top left as a
  headline, the stamp "Illustrative" at the top right, and the note "Positions are approximate and vary by tumor and
  patient." at the foot.

  MAP. A square plot with plain-language axes and no numbers.
  - x axis: "Where else is it found?", from "Also on healthy cells" (a cancer cell and a healthy cell) to "Only on
    cancer cells" (a cancer cell alone).
  - y axis: "How many patients share it?", from "One patient" to "Many patients".
  - The upper right quarter is washed in gold, deeper toward its corner, and labeled "Ideal targets" with a star. In
    step 1 a dashed circle with a question mark stands in it: "Any large marker here?"
  - Marker size is the third axis, how many cancers carry a target of that kind: large, "Most cancers carry this
    kind"; small, "Only some cancers". It keeps the gold quarter from looking like a solved problem.
  - A marker is a round window on its target. Peptide targets lie in the groove of an HLA molecule, seen from above;
    HER2, a surface receptor, stands on a cell's edge. Positions are (x, y) in 0–1 from the lower left corner.
      Personal neoantigen (Neoantigen): a grey peptide with one red bead. Large. (0.94, 0.12)
      KRAS G12D (Shared neoantigen): a grey peptide with a red triangle, since the change is an anchor. Small.
        (0.92, 0.41), below the gold quarter.
      HPV E6/E7 (Viral antigen): a peptide red all through. Small. (0.88, 0.80)
      NY-ESO-1, MAGE-A4 (Cancer-testis antigen): a peptide plum all through. Small. (0.74, 0.67)
      HER2 (Tumor-associated antigen): a lilac receptor on a short stalk. Large. (0.26, 0.82)
  - The chosen marker has a blue ring; on desktop a blue line ties it to the panel, except HER2's, whose line would
    cross the gold quarter.

  PANEL, by state.
  - No target chosen: "The specificity test". A cancer cell carries the target (red) on some of its MHC class I
    molecules; a healthy cell carries none and is spared.
  - Neoantigens: the KRAS G12D peptide on two HLA grooves. In the matching one its triangle and square anchors sit in
    pockets of their shapes; in the mismatched one the peptide lies askew, because the triangle overhangs a round
    pocket. For the personal neoantigen, one patient's tumor cell carries it and a healthy cell does not (in step 2 a
    small pair under the grooves on desktop, a sentence on tablets and phones).
  - Viral and cancer-testis: one cancer cell of five carries the target, four lack it; two round lenses show the red
    viral and the plum cancer-testis peptide, each on MHC class I.
  - HER2: crowded all round a cancer cell, two on a healthy cell ("low HER2 (lung, heart)").

  INTERACTION. Five chips under the stage place their targets. A chip or marker opens a card below with four fields:
  "What it is", "Found in healthy tissue", "The catch", "Used by" (their texts are in the module; vaccine status comes
  from shared/cycle-data.js). "Show all" places the rest, "Reset" clears the map. "Let me guess first" lets the reader
  drop a target by dragging, tapping or arrow keys: it then moves to its place, and if the drop was more than a quarter
  of the plot away an arrow runs there from "Your guess" and the headline says which way it was off. The stepper places
  the targets each step text describes.

  SCIENTIFIC CARE.
  - Do not imply that a neoantigen is automatically visible: its card says most never reach the cell surface.
  - Cancer-testis antigens are not perfectly tumor-specific and are often patchy.
  - Viral antigens are tumor-specific only in the sense that healthy, uninfected cells lack them.
  - HER2 needs no HLA for antibody drugs and CAR-T cells; the peptide targets all do.
  - Reduced motion: markers jump to their places.
steps:
  1. Every tumor target is a compromise. The horizontal axis shows how tumor-specific a target is, the vertical axis how many patients share the same target, and marker size how many cancers carry a target of that kind.
  2. Neoantigens sit far to the right, since only the tumor has them, but most are unique to one patient and sit near the bottom. A recurring mutation such as KRAS G12D sits higher, though only some cancers carry it and only matching HLA types can display it.
  3. Viral and cancer-testis antigens come closest to the ideal corner: foreign, or largely unseen by T cells, and shared by many patients. Their markers are small because only some cancers carry them.
  4. Tumor-associated antigens, self proteins such as HER2, are shared and easy to find, but healthy cells carry them too. Tolerance has deleted or restrained the natural T cells that recognize them, and therapies that bypass it still risk damaging healthy tissue.
data: |
  Sources for the card facts (the chapter's numbered list carries the main ones):
  - KRAS G12D in roughly 35–40% of pancreatic ductal adenocarcinomas in large sequencing cohorts (AACR Project GENIE / TCGA) and ~45% of pancreatic and ~13% of colorectal cancers cited in Tran E, et al. N Engl J Med 2016;375:2255–2262; HLA-C*08:02 in ~8% of white and ~11% of Black Americans; fragments GADGVGKSA / GADGVGKSAL displayed by HLA-C*08:02 (Tran 2016); overlapping KRAS G12D peptide displayed by HLA-A*11:01 (Wang QJ, et al. Cancer Immunol Res 2016;4:204–214).
  - ~99% of recognized gastrointestinal tumor neoantigens are unique to one patient: Parkhurst MR, et al. Cancer Discov 2019;9:1022–1035.
  - Male germ cells lack HLA class I; a minority of cancer-testis antigens are also expressed in brain or placenta, and some in thymic epithelium: Gjerstorff MF, et al. Oncotarget 2015;6:15772–15787.
  - HER2 (ERBB2) amplified in ~15–20% of breast cancers and expressed at low levels in normal tissues including heart muscle, the basis of trastuzumab's cardiac monitoring: Loibl S, Gianni L. Lancet 2017;389:2415–2429.
  - The 2010 death after HER2-directed engineered T cells, attributed to low ERBB2 on lung epithelial cells: Morgan RA, et al. Mol Ther 2010;18:843–851. doi:10.1038/mt.2010.24
  - Afamitresgene autoleucel (Tecelra), MAGE-A4-directed TCR T cells: FDA accelerated approval, August 2024, and full approval confirmed June 2026 (extended to patients aged 12+), for synovial sarcoma in patients with particular HLA-A*02 types (Chapter 10).
  - HPV E6/E7 disable p53 and RB: zur Hausen H. Nat Rev Cancer 2002;2:342–350. Preventive HPV vaccines are built from the virus's L1 shell protein, not E6/E7 (Chapter 11).
alt: A map of five example tumor antigens. The further right a marker stands, the more specific its target is to cancer cells; the higher it stands, the more patients share the target; and a large marker means that most cancers carry a target of that kind, a small one that only some do. Personal neoantigens (large) stand far right but at the bottom, unique to one patient, with the recurring mutation KRAS G12D (small) above them; viral antigens such as HPV E6/E7 and cancer-testis antigens such as NY-ESO-1 and MAGE-A4 (both small) stand in the ideal upper right quarter; HER2 (large) stands high, because many patients share it, but on the left, because healthy cells, including some in the lung and heart, carry it too. No large marker stands in the ideal quarter. A panel shows the chosen target on cells, for example the KRAS G12D peptide seated in one HLA groove but not in another, or HER2 crowded on a cancer cell and sparse on a healthy one.
:::

:::deep-dive Finding tumor antigens
For decades, many immunologists doubted that human tumors carried anything T cells could recognize. Thierry Boon's team in Brussels settled the question in 1991. They grew killer T cells from a melanoma patient who had done unusually well and identified the gene encoding the antigen those cells recognized on the patient's tumor. The gene, later named *MAGE-A1*, was silent in the normal tissues they examined but active in a range of tumors; it later turned out to be expressed in normal testis, which made it the first known cancer-testis antigen. In 1997, Lloyd Old's group found NY-ESO-1 by a different route, screening tumor proteins against a patient's own antibodies.[^17][^20]

Cancer-testis antigens are not entirely unseen by the immune system: some are made in small amounts in the thymus, where they can induce partial tolerance ([Chapter 5](05-t-cells.html)). Their expression also tends to increase as cancers advance: in melanoma, MAGE-A1 and MAGE-A4 appeared in 20% and 9% of primary tumors, but 51% and 44% of distant metastases.[^19]

Tissue-type proteins show both sides of targeting shared self antigens. Melanoma cells keep making the proteins of normal pigment cells, such as gp100 and MART-1, and T cells attacking them can also destroy pigment cells in the skin. In a meta-analysis of 5,737 melanoma patients given various immunotherapies, 3.4% developed patches of depigmented skin, {{vitiligo|vitiligo}}, and those who did were less likely to see their cancer progress or to die.[^21] In these patients, damage to healthy pigment cells marked an immune attack that was also reaching the tumor.
:::

## A typo in the shop window

In 2016, Steven Rosenberg's team at the US National Cancer Institute reported on a 50-year-old woman whose colorectal cancer had spread to her lungs. Her tumor carried the KRAS change G12D, and among the T cells inside it the team found several that recognized the mutant peptide and ignored the normal one. They grew about a hundred billion of those cells and infused them back, and all seven lung metastases shrank.[^22]

Months later, one tumor grew back; its cells had lost the chromosome copy carrying the gene for the class I molecule those T cells depended on.[^22]

That dependence makes neoantigens difficult targets. Her T cells could recognize the mutant peptide only when it was presented by HLA-C\*08:02, one particular {{allele|allele}}, or version, of HLA-C, which is one of the three class I genes from [Chapter 4](04-presentation.html).[^22] Roughly 8% of white and 11% of Black Americans carry this allele.[^22] In someone without it, the same mutation would most likely have been invisible. A neoantigen requires both a mutation and an HLA type that can display it.

Most mutations never become targets. To become one, a mutation must clear five hurdles:

1. **Change the protein.** Many mutations fall between genes, or are "silent" ([Chapter 1](01-cells.html)).
2. **Be made.** The mutated gene has to be expressed in the tumor.
3. **Be cut and presented.** The {{proteasome|proteasome}}, the protein complex that degrades proteins (Chapter 4), must cut out a peptide carrying the change, usually eight to ten amino acids long, that binds the {{peptide-binding-groove|peptide-binding groove}} of one of the patient's up to six class I HLA molecules.
4. **Look new.** The change usually has to alter the surface that the T-cell receptor contacts; a change buried in the groove generally leaves the peptide looking like self.
5. **Meet a matching T cell.** The body's T-cell receptor repertoire ([Chapter 3](03-adaptive.html)) must include a receptor that fits, and the T cell carrying it must be primed (Chapter 4).

When Rosenberg's group screened the T cells inside the tumors of 75 people with digestive-tract cancers, only 1.6% of the patients' protein-changing mutations were recognized, and 99% of those neoantigens were unique to one patient.[^23] Most neoantigens come from passengers, because there are so many more of them. Neoantigens from drivers like KRAS G12D are especially valuable: the cancer cannot easily lose a mutation it depends on, and that mutation is usually present in every cancer cell. But only a few driver mutations recur often, and only some HLA types can display them.

:::key-idea
Cancer cells are mostly, but not entirely, self. A small minority of their mutations produce neoantigens that T cells can recognize, and which ones depends on each patient's HLA types.
:::

:::figure ch06-typo-to-target
title: From typo to target
goal: After using this, the reader understands that a mutation becomes visible to a T cell only if it clears five hurdles in turn — and that the third hurdle, display by one of the patient's own HLA molecules, is decided by what that patient inherited, not by the tumor.
kind: stepper
stage: focus
spec: |
  ONE IDEA. Most typos never become targets. The figure follows one real mutation, KRAS G12D, past five hurdles, with a
  patient switch at hurdle 3 that makes it visible or invisible; afterwards the reader sends five other typos the same
  way and sees where each one stops.

  LAYOUT. Across the top, a rail with five numbered stations: 1 "Changes the protein?", 2 "Is it made?", 3 "Displayed by
  this person's HLA?", 4 "Looks new?", 5 "A matching T cell?". A red dot travels along it. The station in play is black;
  a passed one is green with a check; a failed one is crimson with a bar in front of it and a word under it; the rest
  are faint. Past all five the rail ends in "Target". On phones only the current station's question is written, under the
  rail. Below the rail, one scene at a time, large. Stamp: "Not to scale". The background says where a scene is: the
  nucleus, the cytoplasm, or outside the cell.

  ONE COLOR. Red marks what the mutation changed: the base, the amino acid, and, in the frameshift, everything after it.
  The rest of the DNA is sand; proteins and self peptides are grey. In a groove seen from above an anchor is a triangle,
  a square or a circle and fits only a pocket of its own shape.

  PART A, KRAS G12D (six steps).
  1. In the nucleus: the start of the KRAS gene as an opened double helix, codons 1–18 of 188 (1–12 on phones), and
     codon 12 enlarged, G replaced by A at base 35: "Codon 12: GGT → GAT". Coding sequence (NCBI NM_004985; the same in
     both transcript variants): ATG ACT GAA TAT AAA CTT GTG GTA GTT GGA GCT GGT GGC GTA GGC AAG AGT GCC.
  2. In the cytoplasm: the chain leaves a ribosome on its mRNA, residue 12 changed from G to D
     (MTEYKLVVVGADGVGKSA…), and folds into KRAS, whose switch arm is held open: "locked in its active ('on') state".
     Hurdle 1 passed.
  3. KRAS is drawn into the proteasome; peptidases break most of the peptides down; residues 10–18, GADGVGKSA, survive.
     Hurdle 2 passed.
  4. Inside the cancer cell: the person's six class I grooves, three from each parent, and the one being tried enlarged
     from above; over them, the cell surface with its MHC class I molecules. Switch "Patient A" / "Patient B". A: D at
     position 3 (triangle) and A at position 9 (square) sit in the pockets of HLA-C*08:02, which is carried to the
     surface. B: the triangle overhangs a round pocket, none of the six grooves holds the peptide, and the surface shows
     self peptides only. Hurdle 3 passed or failed.
  5. A killer T cell passes a healthy cell, then stops flat against the cancer cell. A lens shows the contact: the T-cell
     receptor on the mutant peptide in HLA-C*08:02, beside a self peptide, with a green plus for the activating signal.
     All five passed. A note says the matching T cell must also exist and be primed. No killing (that is Chapter 5).
  6. One patient, 2016: lungs with seven metastases, six shrunken and one regrown; a lens on the regrown cell; the three
     grooves of the chromosome copy it kept, none of which binds, and the three it lost as dashed outlines, HLA-C*08:02
     among them. The rail fails at hurdle 3. A link leads to Chapter 7. Below, 100 dots for "100 protein-changing
     mutations in a tumor", two of them red: "about 2 are recognized by the patient's own T cells" (1.6% in 75 patients
     with digestive-tract cancers, CD8 and CD4 combined; Parkhurst et al. 2019).

  PART B, THE OTHER TYPOS. Shown after step 6 or on "Skip to the other typos". Five chips; each sends its typo along the
  rail and opens a card with the reason (text in the module).
  - "A silent typo" stops at 1: codon 13, GGC → GGT, still means glycine.
  - "A typo in a gene this cell never uses" stops at 2: the gene in its nucleus, and dashed empty places for the mRNA and
    the protein.
  - "A typo no groove binds" stops at 3: another mutant peptide, askew on one of Patient A's grooves.
  - "A typo hidden in the groove" stops at 4: normal and mutant peptide look identical from above; cut from the side, the
    changed amino acid points down into a pocket.
  - "A frameshift" passes all five: one base deleted, 16 new amino acids in red up to an early stop, and three of the new
    peptides in grooves. "Example, not guaranteed."
  Where the 100 dots are not on the stage, a line under the chips gives the same figure.

  SCIENTIFIC CARE.
  - The losses at each hurdle are given in words, never as numbers: only the final share is measured.
  - Patients A and B are hypothetical, and only HLA-C*08:02 is labeled. Do not give Patient B any of HLA-A*02, A*03 or
    A*11: peptides spanning codon-12 mutant KRAS have published reports of binding all three (HLA-A*11:01 displays the
    longer, ten-amino-acid version). The step text says none of their grooves binds this peptide well enough to display
    it, not that no HLA type anywhere could.
  - Never show the mutant peptide displayed by Patient B: HLA type, not the mutation alone, decides display.
  - Peptides are 8–10 amino acids, drawn as short strings of beads, never as folded proteins.
  - G12D is itself an anchor and points down. It still looks new because the normal peptide barely binds HLA-C*08:02, so
    T cells are not tolerant of it; the healthy cell's card says so. "Hidden in the groove" is therefore the common case,
    not a rule, and its scene says that a new anchor can create a target.
  - CD4 T cells and MHC class II also see neoantigens; the figure shows only the class I route, and the source line under
    the 100 dots says the count includes both.
  - Reduced motion: scenes change without movement.
steps:
  1. In this tumor, one base of the KRAS gene has changed: its twelfth codon reads GAT instead of GGT.
  2. The cell's ribosomes read the changed codon and put aspartic acid (D) where glycine (G) belongs. The protein is locked in its active ("on") state and drives the cancer, so the cancer keeps making it.
  3. Like every protein, KRAS is eventually degraded by the proteasome. Most of the resulting peptides are broken down further, but one nine-amino-acid peptide, GADGVGKSA in the one-letter code, carries the change.
  4. Whether it is displayed depends on the patient's HLA molecules. Each person has up to six class I types; one of Patient A's, HLA-C*08:02, binds this peptide tightly and carries it to the surface. Switch to Patient B: none of their peptide-binding grooves binds this peptide well enough to display it, and the mutation stays invisible.
  5. In Patient A, a passing T cell ignores the normal self peptides on healthy cells and stops at the mutant peptide, which is now a target.
  6. In 2016, T cells like these shrank all seven lung metastases of a woman with colorectal cancer. One grew back, its cells missing the chromosome copy that carries HLA-C*08:02, so the peptide could no longer pass hurdle 3. Now send the other typos through the five hurdles and see where each one stops.
alt: One mutation, KRAS G12D, is followed past five numbered hurdles: changing the protein, being made, being displayed by the person's HLA, looking new, and meeting a matching T cell. One changed DNA base puts aspartic acid into the KRAS protein, the proteasome cuts out a nine-amino-acid peptide that carries it, and in Patient A the peptide fits the groove of HLA-C*08:02 and is recognized by a T cell at the cell surface; none of Patient B's grooves holds it, so there it stops at the third hurdle. The last step shows a real patient's seven lung metastases, which all shrank before one grew back without that HLA molecule, and 100 dots for the protein-changing mutations in a tumor, about two of them recognized by the patient's own T cells. The reader can then send five other typos along the same path: four stop at a hurdle, and a frameshift passes all five.
:::

:::deep-dive Why most mutations stay invisible
**The groove.** Each HLA class I molecule binds a peptide mainly through two or three {{anchor-residue|anchor residues}}, often the second amino acid and the last one. Prediction programs estimate a peptide's {{affinity|affinity}} for each of a patient's HLA molecules; peptides that bind only weakly are rarely displayed for long enough to provoke a response. Since each person has up to six class I types, each with its own binding preferences, the same tumor mutation yields a different set of candidates in every patient. (The route is the one described in [Chapter 4](04-presentation.html): cut by the proteasome, pumped by the transporter {{tap-transporter|TAP}} into the {{endoplasmic-reticulum|endoplasmic reticulum}}, where newly made class I molecules wait, loaded onto one and carried to the surface.)

**Anchor mutations.** If a mutation changes an anchor, the T-cell-facing surface of the peptide may look exactly like the normal, tolerated version. The opposite also happens: a mutation can *create* an anchor, so a peptide that never bound before is displayed. T cells have then never encountered its normal counterpart on class I, and it can look new even though the only change is an amino acid buried in the groove. In one patient in a trial of PD-1 blockade, a mutation altered the last two amino acids of a peptide, and the mutant version bound its HLA molecule more than 100 times more tightly than the normal one.[^24]

**Prediction is still poor.** Display also depends on how much of the protein is made, how the proteasome cleaves it, and how long the loaded HLA molecule survives at the surface. In a worldwide benchmark published in 2020, teams nominated candidate neoantigens from shared tumor data and 608 of them were tested against the patients' own T cells; just 37 were recognized. The features that best separated recognized from unrecognized candidates were how tightly and how stably a peptide binds, how abundant it is in the tumor, and how foreign it looks to the T-cell repertoire. Combining those four filtered out 98% of the unrecognized candidates, while also discarding more than half of the real neoantigens. Two further patterns appeared: recognized peptides were slightly *less* {{hydrophobic|hydrophobic}} (water-repelling), and the change tended to sit just off the anchor positions.[^25]

**Not only killer T cells.** Neoantigen peptides can also be displayed on {{mhc-class-ii|MHC class II}}, which presents fragments of what a cell has taken up from outside (Chapter 4), and recognized by CD4 helper T cells. In early personalized-vaccine trials, most neoantigen responses came from helpers rather than killers ([Chapter 11](11-vaccines.html)).
:::

## How many mutations a tumor carries

Each protein-changing mutation has a small chance of producing a visible neoantigen, so tumors with more mutations have more chances. A typical childhood leukemia carries a handful of protein-changing mutations in all its protein-coding DNA, which at about 30 million bases is a small fraction of the genome;[^26] a typical skin melanoma carries hundreds; the most extreme melanomas and lung cancers carry thousands. Only a handful of these are drivers. The count per million bases sequenced (a "megabase") is called {{tumor-mutational-burden|tumor mutational burden}}, or TMB. TMB differs about 150-fold between typical tumors of different kinds, as the chart below shows, and more than a thousandfold between individual tumors.[^26]

The ranking follows the causes described earlier: melanomas of sun-exposed skin and lung cancers of smokers are at the top,[^5] while melanoma of the eye, which arises from the same kind of cell shielded from sunlight, is near the bottom. Childhood cancers carry the fewest of all.[^27]

The outliers are tumors that have lost their {{mismatch-repair|mismatch-repair}} system, which corrects copying errors. DNA polymerase, the enzyme that copies DNA, slips most easily on {{microsatellite|microsatellites}}, short stretches where the same few bases repeat, such as CACACACA. When repair fails, through an inherited fault as in Lynch syndrome or because the tumor silenced a repair gene itself, those slips go uncorrected. Such tumors are called {{msi-high|mismatch-repair deficient (MSI-high)}}, for the high "microsatellite instability" of their repeats, and in the chart below they carry roughly ten times as many mutations as tumors whose repair works.

Many slips insert or delete a base. A gene is read three bases at a time, as codons ([Chapter 1](01-cells.html)), so an added or missing base shifts the reading frame: every later base is grouped into a different codon, and every amino acid from that point on changes. Such a {{frameshift|frameshift mutation}} produces a long stretch of new protein, and peptides cut from it look especially foreign.[^24] These peptides are disproportionately common among real neoantigens, though not every frameshift yields one: most also create a premature stop codon, and the cell usually detects the faulty mRNA and degrades it after only a little of the altered protein has been made.

Across 27 cancer types, a cancer's typical mutation count explained roughly half of the differences in how often it responded to PD-1-blocking drugs.[^28] That is why MSI-high status and a high TMB became {{biomarker|biomarkers}}, measurable signs of who is likely to benefit ([Chapter 8](08-checkpoints.html)). But a count is a crude measure: in some cancers it predicts response poorly or not at all, and it says nothing about which mutations are displayed. Some cancers respond more often than their counts predict: Merkel-cell carcinoma, a rare skin cancer often caused by a virus, also offers foreign viral proteins as targets.[^28]

:::figure ch06-tmb
title: How many mutations?
goal: After using this, the reader understands that the number of mutations varies more than a thousandfold between and within cancer types; that sunlight and tobacco drive the highest counts while childhood cancers have the lowest; and that broken mismatch repair multiplies the count about elevenfold (colorectal and endometrial cancers) — while knowing these are counts of mutations, not of visible neoantigens.
kind: chart
stage: focus
caption: Adult cancers: 32 of the 33 studies in The Cancer Genome Atlas (TCGA) PanCancer Atlas (about 10,000 tumors, whole-exome sequencing), via cBioPortal; its skin-melanoma samples are mostly metastases, which carry more mutations than primary tumors. Cancers of children and young adults: Gröbner et al., Nature 2018 (961 tumors of 24 types; the 795 primary tumors with mutation calls in cBioPortal). Counts depend on method: the published median for this younger cohort is 0.13 mutations per megabase against 1.8 for TCGA adults, and clinical tests report different absolute numbers again.
spec: |
  PURPOSE. A sourced quantile dot chart: one row per kind of cancer, 20 dots a row at the 2.5th, 7.5th, …, 97.5th
  percentiles of its tumors' mutation counts, so each dot stands for 5% of them. It shows the typical value and the
  spread without plotting thousands of points. Three guided steps, then free exploration.

  PLATE. Built on `shared/chart.js` in the Focus chart style.
  - Top left: the finding, which changes with each state; under it the unit ("Protein-changing mutations per million DNA
    bases (a megabase). Each dot = 5% of a row's tumors.") and the key: filled circle, adult cancer; open circle, cancer of
    children or young adults; diamond, mismatch-repair deficient (MSI-high); in words, "MSS: mismatch repair intact"; upright bar, median.
  - Rows sorted by median, highest at the top, each with its name and its median value. At first twelve rows: B-ALL,
    medulloblastoma, thyroid, uveal melanoma, pancreas, breast, colorectal MSS and MSI-high, bladder, lung adenocarcinoma,
    lung squamous-cell, skin melanoma. "Show all 29" lengthens the plate.
  - Log axis from ≤0.03 to 1,000, labels above the rows (below them too when all 29 show). Values below 0.03 are
    drawn at 0.03 (the smallest nonzero value in these data is 1 mutation per ~30 megabases).
  - The rows a step is about are blue, the rest grey-brown. Each comparison is a bracket between two medians, so a ratio is
    a length on the log axis.
  - One row is always read out: the step's own until the reader picks another. The readout gives the median, the number of
    tumors, the middle half and the 80% range (both also drawn under the row's dots), a note and the source, and on desktop
    and tablet ten lines of DNA, a million bases each, with a red mark per mutation. On desktop it stands in the right
    column, joined to its row by a line; on tablets and phones it opens as a drawer under the row.
  - The source line closes the plate; how the data were chosen and counted is in the caption. On tablets and phones the
    names stand above the dots.

  STEPS.
  1. B-ALL, medulloblastoma, lung squamous-cell and skin melanoma in blue. Two brackets: "about 150-fold" between the B-ALL
     and skin-melanoma medians, and, thinner, "more than 1,000-fold between individual tumors" from the lowest to the
     highest dot. Read out: B-ALL.
  2. Skin melanoma, both lung cancers and uveal melanoma in blue. Bracket between the two melanomas, "about 37-fold", "same
     cell type — sunlight makes the difference". A sun marks skin melanoma, a cigarette the lung rows ("tobacco smoke").
     Read out: uveal melanoma.
  3. The two colorectal rows in blue, bracket "about 11-fold"; with all 29 rows shown, a second bracket for the endometrial
     pair. Read out: colorectal MSI-high.
  From step 3 on: sort "By median" or "Children / adults", and a switch "Show MSI-high rows". Either changes the finding and
  the blue rows (the children's rows; the melanoma and lung rows).

  INTERACTION. Hover, tap or keyboard (arrow keys move, Enter reads out) picks a row.

  SCIENTIFIC CARE.
  - These are counts of protein-changing mutations, not neoantigens; step 3 and every readout's source say so.
  - Do not compare them with the FDA's "10 mutations per megabase" cut-off (Chapter 8), and do not draw that line here:
    clinical panels count differently.
  - No label for the broken proofreading enzyme (POLE) on the chart; the note in the endometrial MSS row's readout explains
    its two highest dots.
  - Childhood and adult data come from different studies processed by the same portal method (protein-changing mutations
    divided by ~30 megabases of exome).
steps:
  1. Each row is one kind of cancer, and each dot stands for 5% of its tumors. Typical tumors differ about 150-fold, from childhood leukemias, with almost no protein-changing mutations, to skin melanomas. Individual tumors differ more than a thousandfold.
  2. The causes show in the counts. Melanomas of sun-exposed skin carry dozens of times more mutations than melanomas of the eye, which sunlight barely reaches. Lung cancers, mostly in smokers, rank near the top.
  3. A broken mismatch-repair system multiplies the count about elevenfold in colorectal cancer, and by about as much in cancer of the uterus (under "Show all 29"). These are counts of mutations, not of visible neoantigens, and only a small minority of mutations ever become targets.
data: |
  Units: protein-changing (nonsynonymous) somatic mutations per megabase, as computed by cBioPortal
  (TMB_NONSYNONYMOUS = count of nonsynonymous mutations / ~30 Mb exome). Childhood rows: primary tumors only. TCGA
  rows: all samples in each PanCancer Atlas study, almost always one per patient (skin melanoma in TCGA is mostly
  metastatic samples). Tumors recorded with
  zero mutations were excluded (in TCGA these are mostly samples whose mutation calls were filtered out; ovary had
  114 such samples, breast 57, kidney 46; childhood 24 in total).
  MSI status for colorectal and endometrial rows: MANTIS score > 0.4 = MSI-high (threshold of Bonneville et al. 2017),
  scores from the same cBioPortal studies.
  Sources: TCGA PanCancer Atlas 2018 studies on cBioPortal (Hoadley et al. Cell 2018; mutation calls from the MC3
  project, Ellrott et al. Cell Syst 2018); childhood: study "pediatric_dkfz_2017" on cBioPortal (Gröbner et al.
  Nature 2018). Computed for this guide on 5 Oct 2026.
  Columns: group | label | n | p10 | p25 | median | p75 | p90 | 20 quantile dots (2.5th … 97.5th percentiles) | note
  child | Childhood B-cell leukemia (B-ALL) | 42 | 0.03 | 0.04 | 0.10 | 0.22 | 0.36 | 0.03 0.03 0.03 0.03 0.03 0.07 0.07 0.07 0.10 0.10 0.10 0.12 0.13 0.17 0.20 0.23 0.27 0.32 0.49 0.60 | Often driven by large chromosome changes rather than many small mutations.
  child | Retinoblastoma (eye, children) | 29 | 0.03 | 0.07 | 0.10 | 0.17 | 0.23 | 0.03 0.03 0.03 0.03 0.07 0.07 0.07 0.07 0.07 0.10 0.10 0.10 0.13 0.13 0.14 0.17 0.17 0.20 0.23 0.24 | Usually caused by the loss of both copies of a single brake gene, RB1.
  child | Wilms tumor (kidney, children) | 44 | 0.07 | 0.13 | 0.20 | 0.27 | 0.47 | 0.03 0.07 0.08 0.10 0.12 0.13 0.13 0.17 0.17 0.18 0.20 0.20 0.23 0.23 0.27 0.28 0.32 0.43 0.49 0.53 | —
  child | Neuroblastoma (children) | 46 | 0.03 | 0.07 | 0.25 | 0.49 | 0.60 | 0.03 0.03 0.03 0.03 0.07 0.07 0.10 0.13 0.20 0.21 0.27 0.30 0.37 0.43 0.47 0.50 0.54 0.57 0.72 1.51 | —
  child | Medulloblastoma (brain, children) | 215 | 0.07 | 0.20 | 0.33 | 0.60 | 0.93 | 0.03 0.07 0.07 0.13 0.17 0.20 0.23 0.27 0.30 0.30 0.33 0.40 0.43 0.48 0.57 0.63 0.70 0.84 1.16 2.09 | —
  child | Osteosarcoma (bone, children) | 32 | 0.03 | 0.06 | 0.15 | 0.48 | 0.60 | 0.03 0.03 0.03 0.03 0.03 0.07 0.07 0.07 0.07 0.11 0.18 0.23 0.37 0.43 0.47 0.50 0.55 0.57 0.62 1.50 | —
  adult | Thyroid | 484 | 0.17 | 0.23 | 0.33 | 0.53 | 0.82 | 0.10 0.13 0.17 0.20 0.23 0.23 0.27 0.30 0.30 0.33 0.37 0.40 0.40 0.47 0.50 0.53 0.60 0.70 0.97 2.19 | —
  adult | Testicular germ-cell | 143 | 0.23 | 0.30 | 0.40 | 0.63 | 0.83 | 0.15 0.20 0.26 0.27 0.30 0.30 0.33 0.37 0.40 0.40 0.43 0.50 0.53 0.57 0.60 0.67 0.70 0.77 0.93 1.31 | Mostly young men.
  adult | Uveal melanoma (eye) | 80 | 0.23 | 0.30 | 0.40 | 0.51 | 0.63 | 0.20 0.23 0.23 0.27 0.29 0.30 0.30 0.33 0.37 0.37 0.40 0.43 0.45 0.47 0.50 0.53 0.57 0.60 0.67 0.70 | Same cell type as skin melanoma, but shielded from sunlight.
  adult | Acute myeloid leukemia (adult) | 199 | 0.13 | 0.27 | 0.53 | 0.97 | 1.65 | 0.07 0.10 0.17 0.20 0.27 0.30 0.33 0.40 0.47 0.50 0.53 0.63 0.72 0.87 0.93 1.03 1.13 1.38 1.87 10.7 | —
  adult | Prostate | 491 | 0.47 | 0.70 | 0.90 | 1.20 | 1.77 | 0.17 0.40 0.50 0.60 0.67 0.70 0.74 0.80 0.83 0.87 0.93 0.97 1.03 1.07 1.13 1.26 1.40 1.60 2.00 3.10 | —
  adult | Pancreas | 174 | 0.31 | 0.90 | 1.20 | 1.60 | 2.27 | 0.04 0.23 0.40 0.58 0.76 0.92 1.00 1.06 1.10 1.17 1.20 1.27 1.37 1.46 1.53 1.67 1.90 2.07 2.47 3.02 | —
  adult | Breast | 1009 | 0.63 | 0.90 | 1.40 | 2.40 | 4.43 | 0.43 0.59 0.70 0.77 0.87 0.93 1.00 1.10 1.20 1.33 1.44 1.63 1.80 2.00 2.23 2.63 3.15 4.10 4.99 10.9 | —
  adult | Kidney (clear cell) | 356 | 0.97 | 1.30 | 1.80 | 2.30 | 2.95 | 0.56 0.85 1.05 1.17 1.27 1.37 1.43 1.53 1.63 1.73 1.87 1.90 2.00 2.12 2.23 2.40 2.50 2.75 3.13 3.66 | Responds to checkpoint inhibitors fairly often despite this modest count; one proposed reason is its unusually high share of frameshift mutations (Turajlic et al. Lancet Oncol 2017).
  adult | Glioblastoma (brain) | 394 | 1.07 | 1.37 | 1.72 | 2.23 | 3.21 | 0.67 0.97 1.13 1.23 1.33 1.40 1.47 1.53 1.60 1.70 1.77 1.83 1.90 2.07 2.17 2.30 2.53 2.86 3.94 10.5 | —
  adult | Ovary (high-grade serous) | 409 | 0.97 | 1.60 | 2.30 | 3.43 | 4.89 | 0.41 0.83 1.10 1.31 1.53 1.67 1.82 1.93 2.10 2.23 2.37 2.53 2.73 2.90 3.23 3.57 3.97 4.63 5.73 7.59 | —
  adult | Liver | 358 | 1.49 | 2.10 | 2.87 | 3.97 | 5.59 | 0.76 1.26 1.59 1.77 2.00 2.17 2.30 2.43 2.62 2.80 2.97 3.17 3.47 3.63 3.80 4.07 4.50 5.25 6.23 9.93 | —
  adult | Cervix | 281 | 1.37 | 1.90 | 2.97 | 5.13 | 10.33 | 0.73 1.23 1.40 1.57 1.77 1.97 2.07 2.13 2.40 2.80 3.10 3.47 3.70 4.13 4.93 5.30 6.37 8.67 12.0 37.3 | Almost always driven by HPV, whose proteins are foreign antigens.
  adult | Head and neck (squamous) | 502 | 1.28 | 2.20 | 3.62 | 6.12 | 11.13 | 0.77 1.17 1.60 1.87 2.13 2.36 2.76 3.03 3.20 3.50 3.80 4.17 4.50 5.04 5.73 6.65 8.23 10.4 13.1 18.7 | Includes tobacco-related and HPV-driven tumors.
  adult | Esophagus (adenocarcinoma) | 182 | 1.94 | 2.75 | 3.53 | 5.13 | 7.16 | 1.48 1.80 2.03 2.40 2.59 2.83 3.00 3.13 3.30 3.47 3.67 3.97 4.13 4.49 5.03 5.50 6.30 6.90 7.69 13.5 | —
  adult | Stomach | 435 | 1.51 | 2.43 | 3.90 | 8.52 | 39.59 | 0.69 1.30 1.63 1.97 2.29 2.54 2.80 3.13 3.41 3.77 4.23 4.69 5.20 6.37 7.67 10.3 21.3 32.5 43.4 72.1 | The long right tail is mostly MSI-high tumors (about one in five here).
  adult | Colorectal, MSS | 442 | 1.90 | 2.57 | 3.30 | 4.37 | 5.67 | 0.57 1.70 2.04 2.30 2.47 2.67 2.80 2.90 3.07 3.23 3.37 3.50 3.73 3.97 4.20 4.53 4.87 5.33 6.03 12.2 | Mismatch repair intact (microsatellite stable).
  msi | Colorectal, MSI-high | 84 | 4.09 | 25.91 | 36.65 | 54.46 | 75.01 | 2.08 3.24 4.49 7.29 21.2 27.2 30.3 32.6 35.2 36.3 37.1 39.3 40.6 47.3 52.0 58.2 64.1 66.8 79.4 115.3 | Mismatch-repair deficient; about 11x the MSS median.
  adult | Endometrium (uterus), MSS | 352 | 1.10 | 1.40 | 1.83 | 2.75 | 42.97 | 0.83 1.01 1.13 1.31 1.37 1.43 1.50 1.63 1.70 1.80 1.90 2.03 2.17 2.36 2.58 3.10 4.28 7.76 115.2 343.5 | The top dots are "ultramutated" tumors with a broken proofreading enzyme (POLE), not mismatch-repair defects.
  msi | Endometrium (uterus), MSI-high | 161 | 9.90 | 13.73 | 20.00 | 33.23 | 155.63 | 6.17 8.73 10.1 11.3 12.5 14.2 14.8 15.9 18.2 19.4 21.0 22.0 24.3 26.9 29.8 34.2 43.9 90.0 216.4 383.9 | Mismatch-repair deficient; about 11x the MSS median.
  adult | Bladder | 409 | 1.93 | 3.07 | 5.77 | 10.40 | 16.87 | 0.90 1.63 2.10 2.53 2.90 3.33 3.75 4.33 4.91 5.59 6.05 6.87 7.63 8.43 9.72 11.1 12.8 14.3 20.0 28.9 | —
  adult | Lung adenocarcinoma | 561 | 1.33 | 2.83 | 6.73 | 13.70 | 23.07 | 0.67 1.13 1.63 2.07 2.53 3.17 3.70 4.27 5.03 6.27 7.13 8.20 9.27 10.8 12.7 14.6 16.7 20.2 26.5 41.2 | Very wide spread: includes both smokers and never-smokers; smokers' lung cancers carry about 10x more mutations (Vogelstein et al. 2013).
  adult | Lung squamous-cell | 469 | 3.76 | 5.60 | 7.93 | 11.33 | 17.23 | 1.67 3.30 4.20 4.96 5.40 5.85 6.20 6.67 7.13 7.61 8.17 8.90 9.65 10.5 11.1 11.8 12.7 15.1 19.8 30.5 | Strongly tied to smoking.
  adult | Melanoma (skin) | 440 | 2.52 | 7.04 | 14.88 | 31.39 | 54.30 | 0.77 2.00 3.49 5.00 6.31 7.65 9.26 10.7 12.3 13.7 15.7 18.2 20.8 23.3 28.2 32.7 40.8 50.3 63.6 103.1 | Sunlight's signature dominates; the highest single tumor in these data lies above 1,000 per megabase, beyond the axis.
  Summary rows (optional, for a footnote): all 32 TCGA cancer types together (n = 10,105 after excluding zeros) median 2.0; all tumors of children and young adults in the study (n = 771) median 0.23 by this method, against the 0.13 per megabase published by Gröbner et al. for the same cohort.
  Method references for the builder: MSI calls use the MANTIS average-distance threshold of 0.4 from Bonneville R, et al. Landscape of microsatellite instability across 39 cancer types. *JCO Precis Oncol* 2017. doi:10.1200/PO.17.00073. Adult mutation calls come from Hoadley KA, et al. *Cell* 2018;173:291–304 and the MC3 project, Ellrott K, et al. *Cell Syst* 2018;6:271–281. The kidney row's note follows Turajlic S, et al. *Lancet Oncol* 2017;18:1009–1021, in which renal cell carcinoma had the highest share of insertion/deletion mutations and indel-derived neoantigens were nine times more enriched for mutant-specific HLA binding than those from single-letter swaps.
alt: A chart of how many protein-changing mutations tumors carry per million DNA bases, on a logarithmic scale. Each row is one kind of cancer, with 20 dots that each stand for 5% of its tumors and a bar at the median; twelve rows show at first and 29 on request, for 27 kinds of cancer (colorectal and endometrial cancers are each split by mismatch-repair status). Childhood cancers such as leukemia have the fewest, with medians from about 0.1; among tumors with working mismatch repair, skin melanoma, marked with sunlight, and lung cancers, marked with tobacco smoke, have the most, with medians around 7 to 15, and single tumors differ more than a thousandfold. Melanoma of the eye carries about 37 times fewer mutations than melanoma of the skin, and colorectal and endometrial tumors with broken mismatch repair carry about eleven times more than those whose repair is intact.
:::

:::clinic
In many hospitals, every newly diagnosed colorectal cancer is tested for mismatch-repair deficiency, as US pathology and oncology societies recommend. About 15% of them turn out to be deficient: roughly four-fifths of those because the tumor silenced a repair gene itself, and the remaining fifth because of an inherited fault — Lynch syndrome, which can then be tested for in the patient's relatives.[^29] (In cancers that have already spread, the share is smaller, about 4%.[^24]) The same test now also guides treatment, because deficient tumors often respond to checkpoint inhibitors (Chapter 8). In the US, these drugs were approved first for advanced cancers of this kind. Since October 2026, approvals also cover two that have not spread to distant organs: stage III colon cancer (which has reached nearby lymph nodes), where the drug is given with chemotherapy after surgery, and, provisionally, locally advanced rectal cancer.[^34]
:::

## Trunk and branches

Whether a neoantigen is a useful target also depends on where its mutation sits on the tumor's family tree. A neoantigen from a **trunk** mutation, carried by every cancer cell, is called {{clonal-neoantigen|clonal}}; one from a **branch**, carried by only some cells, is subclonal. T cells that destroy one branch leave the rest of the tumor to regrow.

In 2016, Nicholas McGranahan, Charles Swanton and colleagues in London found support for this in patients: people whose lung cancers carried many clonal neoantigens tended to live longer, and in advanced lung cancer and melanoma, tumors rich in clonal neoantigens responded better to checkpoint inhibitors.[^14]

Shared antigens can also be patchy: of 25 synovial sarcomas (soft-tissue cancers), 20 carried the cancer-testis antigen NY-ESO-1, and in 6 of those only some of the cells did.[^30] That is one reason therapies aimed at a single antigen often leave surviving cancer cells (Chapters 9 and 10), and why designers of personalized vaccines favor trunk mutations ([Chapter 11](11-vaccines.html)).

## The view from the T cell

To a T cell, a cancer cell's class I display consists almost entirely of familiar self peptides, with perhaps a handful of new ones from a mutated, viral or cancer-testis protein. Those few are displayed only if the patient's HLA types allow, and are most worth attacking if every cancer cell carries them. The display also changes as the tumor evolves. If T cells kill the cells displaying a conspicuous neoantigen, cells that happen not to display it take over, as in the woman whose regrown tumor had lost an HLA gene, and the immune system becomes one more selective force.

[Chapter 7](07-escape.html) asks why, if T cells can sometimes recognize cancer cells, anyone gets cancer at all.

:::quiz
Q: A drug that blocks PD-1 "releases a brake." Which statement about brakes is correct?
- [ ] It repairs the broken p53 brake inside cancer cells — p53 is a growth brake inside the cancer cell, and PD-1 blockers do not touch it.
- [x] It releases a brake on T cells — PD-1 sits on T cells, so blocking it frees them to attack. The tumor-suppressor brakes like p53 sit inside cancer cells, and breaking those helps the cancer.
- [ ] It unjams a stuck gas pedal such as mutant KRAS — KRAS is an oncogene inside the cancer cell, unrelated to PD-1.

Q: Two people have the same kind of cancer, and both tumors carry exactly the same KRAS mutation, G12D. T cells in one patient recognize it; in the other, the mutation seems invisible. What is the most likely reason?
- [ ] The second patient's tumor is not really driven by KRAS, despite carrying the mutation — the same driver mutation is present, and at work, in both tumors.
- [ ] The second patient's cells have stopped sending KRAS to their proteasomes — every cell degrades its own proteins; that is not the difference.
- [x] They inherited different HLA types, and only some can bind the mutant peptide — display depends on the grooves each person happens to have.
- [ ] T cells can only recognize passenger mutations, never drivers like KRAS G12D — drivers can be recognized too, as this very mutation shows.

Q: A colon cancer has lost its mismatch-repair system. Why does it carry roughly ten times more mutations than one whose repair is intact?
- [ ] Its cells divide about ten times faster, so they make ten times more copying errors — mismatch repair corrects copying slips; it does not set the pace of division.
- [x] Copying slips are no longer corrected, so they pile up everywhere — especially in the repeated stretches called microsatellites.
- [ ] It was exposed to more ultraviolet light, the main cause of high mutation counts — sunlight damages skin, not the lining of the colon.
- [ ] It carries more driver genes than an ordinary colon cancer does — every cell carries the same genes; what differs is which ones are mutated.

Q: Why are cancer-testis antigens such as NY-ESO-1 attractive targets, even though healthy sperm cells make them too?
- [x] Sperm cells lack MHC class I, so killer T cells cannot attack them, and tolerance to these proteins is usually incomplete — and because many patients' tumors express the same genes, one therapy can fit many people.
- [ ] They are made by every cell in a tumor that carries them, so no cancer cell can escape — they are often patchy, present in only some of a tumor's cells.
- [ ] They are viral proteins left behind by old infections, and therefore foreign — they are human proteins, just ones a healthy adult hardly ever displays.
:::

:::takeaways
- Cancer is evolution inside the body: random mutations create variation, and cells that happen to divide more or die less take over. Clones of mutant cells are common even in healthy aging tissue.
- Most mutations are passengers. A few drivers activate oncogenes such as KRAS (the cell's gas pedals) or disable tumor suppressors such as p53 (its growth brakes), which are not the immune brakes PD-1 and CTLA-4. Two to eight drivers, accumulated over decades, are typically needed.
- Tumors grow as branching family trees: trunk mutations are in every cancer cell, branch mutations in only some. "Avoiding immune destruction" is one of the hallmarks of cancer.
- A cancer cell is altered self. T cells can tell it apart only through tumor antigens, of four kinds: neoantigens, viral antigens, cancer-testis antigens and tumor-associated antigens (self proteins a tumor overproduces or inherits from its tissue of origin). No kind is at once tumor-specific, shared between patients and carried by most cancers.
- Only a small minority of mutations ever become visible neoantigens (1.6% in one large study), and which ones depends on each patient's HLA types.
- Mutation counts differ by more than a thousandfold: highest with sunlight, tobacco and broken mismatch repair (MSI-high), lowest in childhood cancers. More mutations, and more trunk neoantigens, tend to mean more targets, the basis for the biomarkers in [Chapter 8](08-checkpoints.html) and the vaccines in [Chapter 11](11-vaccines.html).
:::

## Glossary
- clone | Clone | A family of cells descended from a single ancestor cell.
- mutation | Mutation | A change in the sequence of a cell's DNA. Mutations can be inherited or acquired during life; most are harmless, but some change a protein.
- gene | Gene | A stretch of DNA that encodes a protein (or a few related versions of one).
- t-cell | T cell | A white blood cell that recognizes protein fragments displayed on MHC molecules, using its own unique receptor. Killer (CD8) T cells destroy infected or cancerous cells; helper (CD4) T cells coordinate the response.
- cell | Cell | The basic living unit of the body: a membrane-bound compartment containing, in most cases, a full copy of the body's DNA.
- apoptosis | Apoptosis | Programmed cell death, in which a cell dismantles itself into membrane-wrapped fragments that other cells engulf, without spilling its contents or causing inflammation.
- tumor | Tumor | A lump of cells growing beyond the body's normal controls. Tumors can be benign or malignant.
- benign | Benign | Describes a tumor that grows but stays within its boundaries, without invading nearby tissue or spreading.
- malignant | Malignant | Describes a tumor that invades neighboring tissue and can spread to other organs; another word for cancerous.
- metastasis | Metastasis | The spread of cancer cells from where they started to distant organs, where they form new tumors (metastases).
- carcinoma | Carcinoma | A cancer that starts in epithelial cells, which line the skin and the surfaces of organs. Most common cancers, such as lung, breast, colon and prostate cancer, are carcinomas.
- epithelium | Epithelium | A sheet of tightly joined cells that covers the skin and lines the surfaces of organs and body cavities. Carcinomas, the most common cancers, arise from epithelial cells.
- sarcoma | Sarcoma | A cancer that starts in connective tissue such as bone, muscle, fat or cartilage.
- solid-tumor | Solid tumor | A cancer that grows as a mass in an organ or tissue, such as most cancers of the lung, breast, colon or skin; contrasted with blood cancers.
- blood-cancer | Blood cancer | A cancer of blood-forming or immune cells (leukemia, lymphoma or myeloma), growing mainly in the bone marrow, blood and lymph nodes.
- dna | DNA | The long, double-stranded molecule that stores genetic information as a sequence of four bases, written A, C, G and T. Each strand is a chain of nucleotides, and the bases of the two strands pair up, A with T and C with G.
- lynch-syndrome | Lynch syndrome | An inherited condition caused by a faulty copy of a mismatch-repair gene. It sharply raises the risk of colorectal, endometrial and several other cancers.
- mutational-signature | Mutational signature | The characteristic pattern of DNA changes left by a particular cause of mutation, such as sunlight, tobacco smoke, aging or a broken repair system.
- passenger-mutation | Passenger mutation | A mutation that gives a cell no advantage and is simply carried along as its descendants multiply. Most mutations in a tumor are passengers.
- driver-mutation | Driver mutation | A mutation that gives a cell a growth or survival advantage, pushing it toward cancer. A typical tumor carries roughly two to eight.
- oncogene | Oncogene | A gene whose mutated or overactive form drives cancer by keeping the cell's growth signaling permanently active: a growth "gas pedal" held down. Examples include KRAS and HER2.
- protein | Protein | A chain of amino acids folded into a precise shape that does a job in the body, such as building, signaling, speeding up chemical reactions or recognizing other molecules.
- receptor | Receptor | A protein, often on the cell surface, that binds a specific signal molecule and relays the message into the cell.
- amplification | Gene amplification | The presence of extra copies of a gene, sometimes dozens, so that a cell makes far more of its protein than normal.
- tumor-suppressor | Tumor suppressor | A gene whose normal job is to restrain cell division, repair DNA or trigger apoptosis: a growth brake inside the cell. Examples include TP53 and RB1. Not to be confused with immune checkpoints, which are brakes on T cells.
- mismatch-repair | Mismatch repair | The cell's system for finding and fixing mismatched bases and small slips left behind when DNA is copied.
- checkpoint | Immune checkpoint | An inhibitory receptor (a "brake") on immune cells, such as PD-1 or CTLA-4, that prevents overreaction and autoimmunity; checkpoint inhibitors are drugs that block these brakes.
- ctla-4 | CTLA-4 | An inhibitory ("brake") receptor on T cells that acts mainly during activation in lymph nodes, by outcompeting the activating receptor CD28 for their shared ligands, the B7 molecules.
- pd-1 | PD-1 | An inhibitory ("brake") receptor on activated T cells. When it binds its ligands, PD-L1 or PD-L2, it dampens the T cell's activity.
- clonal-evolution | Clonal evolution | The process, set out for cancer by Peter Nowell in 1976, by which random mutation and selection let ever-fitter clones take over a tumor.
- tumor-heterogeneity | Tumor heterogeneity | Differences between the cells of one tumor, which arise as different branches of its family tree pick up different mutations.
- hallmarks-of-cancer | Hallmarks of cancer | A framework introduced by Douglas Hanahan and Robert Weinberg in 2000, and expanded in 2011 and 2022, listing the capabilities a cell lineage acquires on its way to becoming a dangerous cancer — including avoiding immune destruction.
- tumor-microenvironment | Tumor microenvironment | Everything in and around a tumor that is not a cancer cell: blood vessels, fibroblasts, immune cells, signaling molecules and the fibers between cells.
- epigenetic | Epigenetic | Describes chemical and structural marks on DNA and its packaging that control which genes a cell can use, without changing the DNA sequence. They can make a cell's identity stable.
- mhc-class-i | MHC class I | The display molecules on nearly every cell with a nucleus, showing 8–10-amino-acid samples of the proteins the cell is making inside: the cell's shop window. Read by killer T cells.
- peptide | Peptide | A short chain of amino acids — a fragment of a protein. MHC class I molecules usually display peptides 8 to 10 amino acids long.
- negative-selection | Negative selection | The test in the thymus that removes developing T cells whose receptors bind self-peptides too strongly.
- dendritic-cell | Dendritic cell | A star-shaped immune cell that samples tissues, picks up antigens, and carries them to lymph nodes to activate T cells.
- anergy | Anergy | A lasting unresponsive state that a T cell enters when it recognizes its target without receiving the confirming (costimulatory) signal. The cell stays alive but no longer responds; this protects against autoimmunity but can also silence T cells able to attack a tumor.
- tumor-antigen | Tumor antigen | Any molecule that lets the immune system tell a tumor cell from a healthy one, such as a neoantigen, a viral protein, a cancer-testis antigen or an overexpressed self protein.
- neoantigen | Neoantigen | A peptide produced by a mutated protein in a cancer cell, to which the immune system has never become tolerant. Displayed on MHC, it can mark the cell as abnormal.
- hla | HLA | The human version of MHC. HLA genes are extremely varied between people, and each person inherits two sets, one from each parent.
- cancer-testis-antigen | Cancer-testis antigen | A protein made almost nowhere in a healthy adult except in developing sperm cells — which carry no MHC class I and so never show it to T cells — but re-expressed in many cancers. Examples include NY-ESO-1 and MAGE-A4.
- tumor-associated-antigen | Tumor-associated antigen | A normal self protein that tumor cells make in excess, or that belongs to their tissue of origin, such as HER2 or pigment-cell proteins. Healthy cells carry it too.
- vitiligo | Vitiligo | Patchy loss of skin color, caused when the immune system destroys pigment-producing cells.
- allele | Allele | One of the different versions of a gene that exist across a population. More than 45,000 HLA alleles were known by mid-2026.
- proteasome | Proteasome | A barrel-shaped protein complex inside every cell that degrades unwanted proteins into short peptides, some of which are displayed on MHC class I.
- peptide-binding-groove | Peptide-binding groove | The cleft along the outer face of an MHC molecule in which a peptide is held for T cells to inspect. Pockets in its floor accept the peptide's anchor residues. The class I groove is closed at both ends and holds peptides of 8–10 amino acids; the class II groove is open at both ends and holds longer ones. Most of the variation between HLA types lies in and around the groove.
- anchor-residue | Anchor residue | One of the few amino acids in a peptide, often the second and the last for class I, that must fit pockets in the floor of the peptide-binding groove for the peptide to stay bound. Different HLA versions have differently shaped pockets.
- affinity | Affinity | The strength of binding between two molecules at a single binding site, usually measured as a dissociation constant (K<sub>D</sub>). It reflects the balance between binding and dissociation; for most immune molecules, mainly how long partners stay bound.
- tap-transporter | TAP (transporter associated with antigen processing) | A pump in the membrane of the endoplasmic reticulum that carries peptides produced by the proteasome into the ER, where they can be loaded onto MHC class I molecules.
- endoplasmic-reticulum | Endoplasmic reticulum (ER) | A folded internal compartment where a cell assembles proteins destined for its surface. MHC class I molecules are loaded with their peptides there.
- hydrophobic | Hydrophobic and hydrophilic | Hydrophobic (water-repelling) molecules, or parts of molecules, are not attracted by water and cluster together in it. Hydrophilic (water-attracting) ones are charged or polar (carrying slight positive and negative charges) and mix readily with water. The difference shapes cell membranes and drives protein folding.
- mhc-class-ii | MHC class II | The display molecules of professional antigen-presenting cells such as dendritic cells, macrophages and B cells. They show longer fragments (roughly 13–25 amino acids) of material the cell has taken up from outside, alongside much of the cell's own protein, and are read by helper (CD4) T cells.
- tumor-mutational-burden | Tumor mutational burden (TMB) | The number of mutations in a tumor's DNA, counted per million bases sequenced (a megabase) — normally in the protein-coding part. Numbers from different tests are not directly comparable. A high count often, but not always, means more neoantigens.
- microsatellite | Microsatellite | A short stretch of DNA in which a few bases repeat many times, such as CACACACA. DNA polymerase, the enzyme that copies DNA, slips easily on these repeats.
- msi-high | Mismatch-repair deficient (MSI-high) | The state of a tumor whose mismatch-repair system is broken, so uncorrected copying slips pile up in microsatellites and throughout its DNA. Such tumors carry many mutations, including many frameshifts. Also abbreviated dMMR.
- frameshift | Frameshift mutation | An insertion or deletion of DNA bases (not in a multiple of three) that shifts how the sequence is read in three-base codons, changing every amino acid after it.
- melanoma | Melanoma | A cancer of melanocytes, the pigment-producing cells of the skin (and, more rarely, the eye and mucous membranes). It usually carries many mutations, often caused by sunlight.
- biomarker | Biomarker | Something measurable in a patient or their tumor that predicts how the disease will behave or who is likely to benefit from a treatment.
- clonal-neoantigen | Clonal (vs subclonal) neoantigen | A clonal neoantigen comes from a mutation present in every cancer cell, the trunk of the tumor's family tree; a subclonal one is found only in some branches.

## Sources
1. Martincorena I, Roshan A, Gerstung M, et al. High burden and pervasive positive selection of somatic mutations in normal human skin. *Science* 2015;348:880–886. doi:10.1126/science.aaa6806
2. Dillekås H, Rogers MS, Straume O. Are 90% of deaths from cancer caused by metastases? *Cancer Med* 2019;8:5574–5576. doi:10.1002/cam4.2474
3. Tomasetti C, Vogelstein B. Variation in cancer risk among tissues can be explained by the number of stem cell divisions. *Science* 2015;347:78–81. doi:10.1126/science.1260825 — and: Tomasetti C, Li L, Vogelstein B. Stem cell divisions, somatic mutations, cancer etiology, and cancer prevention. *Science* 2017;355:1330–1334. doi:10.1126/science.aaf9011
4. Alexandrov LB, Nik-Zainal S, Wedge DC, et al. Signatures of mutational processes in human cancer. *Nature* 2013;500:415–421. doi:10.1038/nature12477
5. Vogelstein B, Papadopoulos N, Velculescu VE, Zhou S, Diaz LA Jr, Kinzler KW. Cancer genome landscapes. *Science* 2013;339:1546–1558. doi:10.1126/science.1235122
6. de Martel C, Georges D, Bray F, Ferlay J, Clifford GM. Global burden of cancer attributable to infections in 2018: a worldwide incidence analysis. *Lancet Glob Health* 2020;8:e180–e190. doi:10.1016/S2214-109X(19)30488-7
7. Wu S, Powers S, Zhu W, Hannun YA. Substantial contribution of extrinsic risk factors to cancer development. *Nature* 2016;529:43–47. doi:10.1038/nature16166
8. Brown KF, Rumgay H, Dunlop C, et al. The fraction of cancer attributable to modifiable risk factors in England, Wales, Scotland, Northern Ireland, and the United Kingdom in 2015. *Br J Cancer* 2018;118:1130–1141. doi:10.1038/s41416-018-0029-6
9. Slamon DJ, Clark GM, Wong SG, Levin WJ, Ullrich A, McGuire WL. Human breast cancer: correlation of relapse and survival with amplification of the HER-2/neu oncogene. *Science* 1987;235:177–182. doi:10.1126/science.3798106
10. Knudson AG Jr. Mutation and cancer: statistical study of retinoblastoma. *Proc Natl Acad Sci U S A* 1971;68:820–823. doi:10.1073/pnas.68.4.820
11. zur Hausen H. Papillomaviruses and cancer: from basic studies to clinical application. *Nat Rev Cancer* 2002;2:342–350. doi:10.1038/nrc798
12. Nowell PC. The clonal evolution of tumor cell populations. *Science* 1976;194:23–28. doi:10.1126/science.959840
13. Yachida S, Jones S, Bozic I, et al. Distant metastasis occurs late during the genetic evolution of pancreatic cancer. *Nature* 2010;467:1114–1117. doi:10.1038/nature09515
14. Jamal-Hanjani M, Wilson GA, McGranahan N, et al. Tracking the evolution of non-small-cell lung cancer. *N Engl J Med* 2017;376:2109–2121. doi:10.1056/NEJMoa1616288 — and: McGranahan N, Furness AJS, Rosenthal R, et al. Clonal neoantigens elicit T cell immunoreactivity and sensitivity to immune checkpoint blockade. *Science* 2016;351:1463–1469. doi:10.1126/science.aaf1490
15. Hanahan D, Weinberg RA. The hallmarks of cancer. *Cell* 2000;100:57–70. doi:10.1016/S0092-8674(00)81683-9 — and: Hanahan D, Weinberg RA. Hallmarks of cancer: the next generation. *Cell* 2011;144:646–674. doi:10.1016/j.cell.2011.02.013
16. Hanahan D. Hallmarks of cancer: new dimensions. *Cancer Discov* 2022;12:31–46. doi:10.1158/2159-8290.CD-21-1059
17. Coulie PG, Van den Eynde BJ, van der Bruggen P, Boon T. Tumour antigens recognized by T lymphocytes: at the core of cancer immunotherapy. *Nat Rev Cancer* 2014;14:135–146. doi:10.1038/nrc3670
18. Young LS, Rickinson AB. Epstein–Barr virus: 40 years on. *Nat Rev Cancer* 2004;4:757–768. doi:10.1038/nrc1452
19. Gjerstorff MF, Andersen MH, Ditzel HJ. Oncogenic cancer/testis antigens: prime candidates for immunotherapy. *Oncotarget* 2015;6:15772–15787. doi:10.18632/oncotarget.4694
20. Chen YT, Scanlan MJ, Sahin U, et al. A testicular antigen aberrantly expressed in human cancers detected by autologous antibody screening. *Proc Natl Acad Sci U S A* 1997;94:1914–1918. doi:10.1073/pnas.94.5.1914
21. Teulings HE, Limpens J, Jansen SN, et al. Vitiligo-like depigmentation in patients with stage III–IV melanoma receiving immunotherapy and its association with survival: a systematic review and meta-analysis. *J Clin Oncol* 2015;33:773–781. doi:10.1200/JCO.2014.57.4756
22. Tran E, Robbins PF, Lu YC, et al. T-cell transfer therapy targeting mutant KRAS in cancer. *N Engl J Med* 2016;375:2255–2262. doi:10.1056/NEJMoa1609279
23. Parkhurst MR, Robbins PF, Tran E, et al. Unique neoantigens arise from somatic mutations in patients with gastrointestinal cancers. *Cancer Discov* 2019;9:1022–1035. doi:10.1158/2159-8290.CD-18-1494
24. Le DT, Durham JN, Smith KN, et al. Mismatch repair deficiency predicts response of solid tumors to PD-1 blockade. *Science* 2017;357:409–413. doi:10.1126/science.aan6733
25. Wells DK, van Buuren MM, Dang KK, et al. Key parameters of tumor epitope immunogenicity revealed through a consortium approach improve neoantigen prediction. *Cell* 2020;183:818–834. doi:10.1016/j.cell.2020.09.015
26. Lawrence MS, Stojanov P, Polak P, et al. Mutational heterogeneity in cancer and the search for new cancer-associated genes. *Nature* 2013;499:214–218. doi:10.1038/nature12213
27. Gröbner SN, Worst BC, Weischenfeldt J, et al. The landscape of genomic alterations across childhood cancers. *Nature* 2018;555:321–327. doi:10.1038/nature25480
28. Yarchoan M, Hopkins A, Jaffee EM. Tumor mutational burden and response rate to PD-1 inhibition. *N Engl J Med* 2017;377:2500–2501. doi:10.1056/NEJMc1713444
29. Sepulveda AR, Hamilton SR, Allegra CJ, et al. Molecular biomarkers for the evaluation of colorectal cancer: guideline from the American Society for Clinical Pathology, College of American Pathologists, Association for Molecular Pathology, and American Society of Clinical Oncology. *J Mol Diagn* 2017;19:187–225. doi:10.1016/j.jmoldx.2016.11.001
30. Jungbluth AA, Antonescu CR, Busam KJ, et al. Monophasic and biphasic synovial sarcomas abundantly express cancer/testis antigen NY-ESO-1 but not MAGE-A1 or CT7. *Int J Cancer* 2001;94:252–256. doi:10.1002/ijc.1451
31. Hoeijmakers JHJ. DNA damage, aging, and cancer. *N Engl J Med* 2009;361:1475–1485. doi:10.1056/NEJMra0804615 — and: Ciccia A, Elledge SJ. The DNA damage response: making it safe to play with knives. *Mol Cell* 2010;40:179–204. doi:10.1016/j.molcel.2010.09.019 (estimate of up to 100,000 spontaneous DNA lesions per cell per day)
32. Abascal F, Harvey LMR, Mitchell E, et al. Somatic mutation landscapes at single-molecule resolution. *Nature* 2021;593:405–410. doi:10.1038/s41586-021-03477-4
33. Bollard CM, Rooney CM, Heslop HE. T-cell therapy in the treatment of post-transplant lymphoproliferative disease. *Nat Rev Clin Oncol* 2012;9:510–519. doi:10.1038/nrclinonc.2012.111 (viral proteins expressed by each type of EBV-driven tumor)
34. US Food and Drug Administration. FDA approves atezolizumab in combination with chemotherapy for stage III mismatch repair deficient colon cancer. October 8, 2026. https://www.fda.gov/drugs/cancer-approvals/fda-approves-atezolizumab-combination-chemotherapy-stage-iii-mismatch-repair-deficient-colon-cancer — and: FDA grants accelerated approval to dostarlimab for locally advanced rectal cancer. October 19, 2026. https://www.fda.gov/drugs/resources-information-approved-drugs/fda-grants-accelerated-approval-dostarlimab-locally-advanced-rectal-cancer
