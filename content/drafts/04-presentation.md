---
id: 04-presentation
title: Antigen Presentation
subtitle: Nearly every cell in your body displays a continuous sample of the proteins it is making inside, and this display is the main way T cells tell a healthy cell from an infected or mutated one.
description: Nearly every cell in your body displays samples of the proteins it makes inside. That is how T cells tell a healthy cell from an infected or mutated one.
part: I
reading_time: 26
hero: ch04-hero
hero_stage: focus
---

In the early 1980s, Alain Townsend and colleagues were working out what killer T cells recognize on cells infected with influenza. A major share of the T cells targeted the virus's nucleoprotein,[^42] which coats the viral genetic material inside the infected cell, where the {{antibody|antibodies}} of [Chapter 3](03-adaptive.html) cannot reach it. In 1986 the group showed that these T cells would attack uninfected cells that had only been bathed in a short synthetic fragment of the nucleoprotein.[^2]

The T cells were reading fragments of a protein made inside the cell. That was possible because **nearly every cell in your body continuously displays samples of its own interior** — fragments of the proteins it is making, held on the outside of the membrane, where T cells can detect them by contact. Viruses replicate inside cells, and cancer begins as a change in a protein *inside* a cell; without this display, both would be hidden from T cells.

## Fragments, not folded proteins

A {{protein|protein}} is a long chain of {{amino-acid|amino acids}} folded into a specific shape ([Chapter 1](01-cells.html)). Each short piece cut from the chain is a {{peptide|peptide}}: here, a fragment roughly 8 to 25 amino acids long, with no particular folded shape of its own.

Antibodies typically bind a folded surface patch, an {{epitope|epitope}} whose amino acids are often far apart along the chain and come together only when the protein folds. {{t-cell|T cells}} recognize a string of amino acids that sit next to each other in the chain, and only when that string is held on another cell's surface by a molecule called {{mhc|MHC}}, for *major histocompatibility complex*, a name from transplant biology that says nothing about what the molecule does.

Each MHC molecule sits on the cell surface with a cleft along its outer face, the {{peptide-binding-groove|peptide-binding groove}}. A peptide lies in the groove, partly exposed on top, where the receptor of a passing T cell can contact it. (In this guide's figures, an MHC molecule is drawn in a sandy tan, standing on the cell's surface with the groove across its top.)

Cutting proteins into peptides and displaying them this way is called **{{antigen-presentation|antigen presentation}}**. For most T cells it is the only way to detect what is inside another cell (the box "Limits of the two displays" below lists the exceptions).[^30]

:::key-idea
Antibodies bind surfaces. T cells recognize fragments of a cell's *contents*: short peptides held in the groove of MHC molecules on the outside of the membrane. This is how the immune system detects what is happening inside cells.
:::

## The shop window

MHC molecules come in two classes, which display peptides from different sources.

{{mhc-class-i|MHC class I}} sits on almost every cell with a nucleus. [Chapter 2](02-innate.html) introduced it as the cell's **shop window** and showed that NK cells notice when it is missing. Class I is a continuously refreshed display of samples of the proteins the cell is making, and it is read by {{cd8-t-cell|killer T cells}} (formally, CD8 T cells).

Every cell continuously feeds worn-out, surplus and faulty proteins into the {{proteasome|proteasome}}, a barrel-shaped enzyme complex that cleaves them into short fragments. Most of the fragments are then broken down into amino acids and recycled; by one estimate only about **1 in 5,000** survives to be displayed.[^6] Much of what is displayed seems to come from new protein that came out wrong — mistranslated, misfolded or cut short — and was degraded almost as soon as it was made.[^6]

The survivors are pumped by a transporter called {{tap-transporter|TAP}} (*transporter associated with antigen processing*) into the {{endoplasmic-reticulum|endoplasmic reticulum (ER)}}, an internal membrane compartment where proteins bound for the cell surface are assembled. Empty class I molecules wait there with their grooves open, binding peptide after peptide and releasing almost all of them.[^6]

A peptide stays only if it meets two conditions. The first is length: a class I groove is closed at both ends, so it holds a peptide of usually **8 to 10 amino acids**. The second is a pair of **{{anchor-residue|anchor residues}}**: the floor of the groove has small pockets, and two of the peptide's amino acids, often the second and the last, must fit into them.[^6] A fragment with the wrong anchors is released.

Loaded molecules then travel to the surface. A lymphocyte, for example, carries about **200,000** class I molecules displaying a few thousand different peptides.[^6] The display is a sample rather than an inventory, weighted toward proteins the cell makes in large amounts or degrades quickly.

A virus-infected cell makes plenty of viral protein, some of it faulty, so viral peptides appear on its class I soon after infection, without waiting for those proteins to wear out.[^6] If a {{mutation|mutation}} has changed one amino acid in one of the cell's own proteins, the altered peptide can appear too: a {{neoantigen|neoantigen}}, a peptide never before displayed in this body, which the immune system has therefore never learned to tolerate.

Some viruses counter this by blocking TAP or other steps of peptide loading, or by removing class I from the surface.[^9][^6] As Chapter 2 showed, missing class I is itself a signal: {{nk-cell|NK cells}} attack cells that lack it.

Unlike a shop window, the class I display is not curated: it is the automatic result of degradation, transport and binding, so a cell that makes viral protein displays fragments of it unless the virus blocks one of these steps. An uninfected cell is rarely implicated by mistake: viral debris on its outer surface does not normally enter its class I display, so killer T cells pass it by and attack the cells making the foreign protein. Certain dendritic cells are a natural exception (see "Cross-presentation" below). Townsend's synthetic fragments were a laboratory one: added to uninfected cells, they bound class I molecules already on the surface,[^2] whereas in the body class I almost always reaches the surface already loaded.[^6]

:::figure ch04-mhc1-pathway
title: The shop window
goal: After using this, the reader understands that every cell continuously shreds its own internal proteins and displays short samples on its surface, and that a virus or a single mutation changes what appears in that display — which is what a patrolling killer T cell reads.
kind: stepper
stage: focus
spec: |
  A fragment's way through a body cell. The cell is larger than the plate, and the view moves along the pathway with the fragments, so each step's event is drawn large. A strip along the top holds the readout "What's in the window" (12 slots) and the tally "Fragments in this picture" (10 dots; at the foot on tablets and phones). On stage: each part's name with a few words on what it does, the counts and the outcome; longer glosses on hover, tap or keyboard. An arrow marks the way only where something moves. Stage tags "Not to scale" and "Illustrative".
  PARTS. Proteins as folded chains of beads in a lump; the proteasome as a barrel of stacked rings; fragments as strings of beads, one bead per amino acid; peptidases and ERAP as slate-blue enzymes with a cleft; TAP as a blue channel in the ER's membrane; the ER as curved sacs of membrane with ribosomes on the outside; MHC class I in tan, its groove on top. Self peptides are grey, viral ones vermilion all through, a neoantigen grey with one raised vermilion bead. In the readout: self a dot, viral a spiked hexagon, mutated a star.
  STEPS. 1: proteins enter the proteasome, one half unfolded in its mouth; ten fragments of 8 to 14 residues leave it. 2: peptidases cut eight of them into amino acids; two survive, counted in the tally beside the real yield ("Real: about 1 in 5,000 survives to the display"). 3: the survivors pass through TAP into the ER, where empty class I waits with its groove open. 4: inside the ER, ERAP trims the one that is too long, and both try one empty groove. A round loupe shows the groove from above: the peptide with a square anchor does not fit the round pocket and is released; a nine-residue peptide has both circle anchors in the round pockets and stays. 5: loaded class I rides to the surface in a vesicle, by way of the Golgi, and faces outward (the vesicle in the still carries the next one, a self peptide); the twelve molecules stand in one row (a narrow stage draws six and says so), the readout and its key fill, and the tally ends at 1 of 10. 6: the view closes in on the surface; the killer T cell's membrane comes in from the top as a broad arc and its receptor meets one molecule, whose slot is ringed in the readout.
  SCENARIOS (always live; a change rebuilds the current step and adds a note under the caption). Healthy: twelve self peptides; the receptor does not fit and is held off, "Nothing to report." Virus-infected: virus particles and viral proteins in the cell; 2 of 12 slots viral; the receptor seats on one, with the recognition ring and "+"; the other is labelled "read by a different clone". Mutated (cancer): a cancer cell, tinted plum; one protein carries one changed residue; one slot holds the neoantigen, recognized the same way; the stage adds "In a real tumor cell, one neoantigen would be about one in several thousand different peptides — which is why it is so easy to miss." Window shuttered: an infected cell whose TAP a vermilion viral protein plugs (as herpes simplex virus's ICP47 does), with ⊣ beside it on a wide stage; the survivors wait outside TAP, empty class I stays in the ER, dashed outlines at the surface mark the missing molecules, and the readout stays empty. At step 6 the killer T cell finds nothing to recognize, and an NK cell, whose receptor gets no brake signal, detects the missing self (a callback to Chapter 2, no killing).
  HONESTY. The readout says "Nothing displayed yet" until step 5; beside it, always: "Illustrative: 12 slots stand in for a few thousand different peptides on ~200,000 molecules." Only fragments move through TAP; no peptide binds outside the ER; no class I reaches the surface empty. Simplifications: one proteasome; twelve molecules; the loading complex omitted; the Golgi named, not drawn.
steps:
  1. Proteins enter the proteasome, drawn as a barrel, and leave it as short fragments.
  2. Most fragments are broken down further into amino acids and recycled. Here 2 of 10 survive so you can follow them; in a real cell only about 1 fragment in 5,000 survives all the way to the display.
  3. TAP pumps the survivors into the ER.
  4. Empty class I molecules in the ER bind and release peptide after peptide until one of the right length, with anchors that fit the pockets, stays bound.
  5. Loaded molecules travel to the surface and face outward. A lymphocyte, for example, carries about 200,000 of them; the twelve slots in the readout stand in for the few thousand different peptides they display.
  6. An activated killer T cell patrolling the tissue inspects the display by contact. Switch between the four scenarios to see what the window shows in each case.
alt: A cross-section of a cell that follows fragments of its proteins to its surface: a barrel-shaped proteasome cuts proteins into ten short chains, enzymes break most of them down to amino acids, and the two survivors pass through the TAP channel into the endoplasmic reticulum. There an MHC class I molecule keeps the fragment whose two anchors fit the pockets in its groove and releases the one that does not fit, and loaded molecules ride in a vesicle to the surface, where twelve slots show what is on display. In a healthy cell all twelve hold self peptides and a killer T cell's receptor is held off; in a virus-infected cell two hold viral peptides, and in a cancer cell one holds a neoantigen, a peptide with one changed amino acid, and the receptor fits and holds. In the fourth scenario a viral protein plugs TAP, so almost no class I reaches the surface: the killer T cell finds nothing to recognize, but an NK cell detects the missing self.
:::

:::deep-dive How class I is loaded
**Loading from outside.** Laboratories routinely load cells with a chosen peptide by adding it to them, as Townsend did in 1986, but in the body the display remains almost entirely a sample of the cell's own interior.[^6]

**Ubiquitin.** Proteins bound for the proteasome are usually first marked by the attachment of a small protein called ubiquitin, which targets them for degradation.

**The loading complex.** Around TAP sits the peptide-loading complex. One of its proteins, tapasin, holds empty grooves open and favors peptides that bind tightly and dissociate slowly. It works with calreticulin and ERp57, two proteins that assist folding throughout the ER. An enzyme called ERAP1 trims peptides that arrive too long; it becomes active only when it binds a peptide longer than about eight or nine amino acids, so it tends to stop near the length class I prefers. Peptides that never find a groove are exported from the ER and degraded.[^6]

**The immunoproteasome.** Interferons ([Chapter 2](02-innate.html)), above all IFN-γ, make cells assemble an *immunoproteasome*, a variant that cleaves at somewhat different sites and so produces a partly different set of peptides. Inflammation changes what is displayed as well as how much.[^6]
:::

:::deep-dive How viruses block class I
The effort viruses spend disabling class I shows how much it matters. Herpes simplex virus, carried by most adults, makes a protein called ICP47 among its very first proteins, and ICP47 blocks TAP. Class I molecules then stay in the ER with empty grooves and never reach the surface, so the infected cell stops displaying new peptides on class I early in infection.[^9] Cytomegalovirus attacks the same pathway at other points, including by sending class I molecules to be degraded, and virologists have found one virus or another targeting nearly every step the cell can live without.[^6]

The cost, as described above, is that a cell without class I invites attack by NK cells. Tumors face the same trade-off, and their compromises — losing one class I gene, or a component every class I molecule needs — are a theme of [Chapter 7](07-escape.html).
:::

## Peptide plus groove

In 1974, Rolf Zinkernagel and Peter Doherty were studying killer T cells from mice infected with a virus. The T cells efficiently killed infected cells from their own inbred mouse line (animals bred to be genetically identical) but left alone infected cells from a different line, though these carried the same virus and made the same viral proteins.[^1]

The T cells were recognizing not the virus alone but the virus *together with the MHC molecule displaying it*. This is called **{{mhc-restriction|MHC restriction}}**, and it earned the two men the 1996 Nobel Prize in Physiology or Medicine.

Molecular structures later showed why. In 1987, Pamela Bjorkman and colleagues solved the first structure of a human class I molecule and found the groove, with something unidentified already lying in it.[^3] About a decade later, a structure of a {{tcr|T-cell receptor}} bound to its target showed it lying diagonally across the top, contacting the peptide in the middle and the walls of the groove on either side.[^5]

Each T cell's single receptor specificity ([Chapter 3](03-adaptive.html)) is not for a shape but for *this peptide, in this groove*, a combination called the peptide–MHC complex; change either part and the T cell usually does not respond, although one receptor can also fit a small fraction of the other possible combinations.[^44] The receptor makes this distinction despite a low-affinity bond that lasts from about a second to a minute (see the box below).

:::deep-dive How a weak bond makes a sharp decision
[Chapter 1](01-cells.html) left a puzzle. A T-cell receptor binds its peptide–MHC complex a thousand to a million times more weakly than a mature antibody binds its target, and each contact lasts from about a second to about a minute.[^15] Yet T cells distinguish a foreign peptide from thousands of near-identical self peptides with high precision. Three mechanisms seem to combine.

**Time as a filter.** Binding sets off a chain of biochemical steps inside the T cell, mostly phosphorylations (the attachment of phosphate groups to signaling proteins), and the signal goes through only if the receptor stays bound long enough for the chain to finish. A slightly wrong peptide that dissociates a little sooner rarely completes it, so a small difference in bond lifetime — set by the off-rate, how quickly the bound pair separates — becomes a large difference in signal. The idea is called kinetic proofreading.[^16]

**Many brief contacts.** Because each bond is short-lived, one peptide–MHC complex can engage receptor after receptor; in one experiment a single complex triggered up to about 200 of them.[^17] A handful of correct complexes among thousands of self ones can therefore add up. A killer T cell can detect a single one and kill with about three.[^18]

**A co-receptor.** CD8 on killer T cells binds the side of the same MHC molecule while the T-cell receptor binds its top, stabilizing the contact and bringing signaling enzymes close to the receptor complex.

The receptor's own antigen-binding chains have only very short tails inside the cell and cannot signal by themselves. The signal is relayed inward by {{cd3|CD3}}, a cluster of signaling chains bound to every T-cell receptor whatever its specificity; together they form the TCR–CD3 complex.[^29] Part III exploits this twice. The T-cell engagers of [Chapter 9](09-antibodies.html), antibody-based drugs that bridge a T cell to a cancer cell, bind CD3 to activate any T cell they attach to. The CARs of [Chapter 10](10-cell-therapy.html), laboratory-made receptors given to T cells, carry the signaling tail of one of CD3's chains, CD3ζ (zeta).

How the three mechanisms combine is still debated. One consequence matters later: a receptor engineered to bind far more tightly can lose its discrimination and react to the wrong targets (Chapter 10).[^15]
:::

## Your HLA type

The groove half of that combined target is encoded by highly variable genes. In humans, MHC molecules are called {{hla|HLA}}, for *human leukocyte antigen*, another name from transplant research. You inherit three main class I genes, HLA-A, HLA-B and HLA-C, one copy of each from each parent, so your cells use at most six different class I molecules, each with its own anchor preferences.

HLA genes are the most variable in the human genome, with a vast number of versions, called {{allele|alleles}}, across the population. The mid-2026 release of the reference database lists more than 45,000 HLA alleles, about 31,000 of them for class I genes, and the count keeps growing.[^10][^11] Most of the variation lies in and around the peptide-binding groove, where it changes which peptides can bind.[^4]

**Two people infected with the same virus display different fragments of it.** If a virus changes an anchor in one of its peptides, the peptide may disappear from one person's display and remain in another's.[^6] As a result, no single viral variant can escape everyone's T cells at once, even if it escapes some people's.

**HLA variation also makes transplantation difficult.** A donated organ carries its donor's HLA. Across their many copies, the donor's HLA molecules hold thousands of different ordinary donor peptides, forming thousands of combined targets the recipient's T cells have never encountered, and T-cell receptors bind these much as they bind a foreign peptide in a self groove.[^43] Any single T cell is unlikely to fit any particular one of them, but with thousands on offer, many T cells fit at least one: around 7% of all T cells reacted in one mouse study, against roughly one in a hundred thousand for a typical viral peptide.[^12] That is why transplant recipients take drugs that suppress T cells. A closer HLA match generally helps a graft survive, but close matches between unrelated people are rare: matching is one factor in allocating donated kidneys,[^45] while hearts are usually transplanted without it.[^46]

**The same variation is why personalized cancer vaccines must be matched to each patient's HLA.** Predicting which fragment of a patient's mutated protein will be displayed requires knowing their HLA type ([Chapter 11](11-vaccines.html)).

:::figure ch04-peptide-plus-groove
title: Peptide plus groove
goal: After using this, the reader understands that a T-cell receptor recognizes a peptide and the MHC groove holding it as one combined target — so the same virus looks different to different people's T cells.
kind: explorer
stage: focus
spec: |
  One view carries every state: one person's class I groove (the α1–α2 platform, tan) seen from above, large, as the T cell meets it. Its floor (a β-sheet) has two pockets under residues 2 and 9, shaped by that person's HLA type; its two walls (α helices) carry the person's ridge, two variable residues on top of each wall, each tall or short, that the receptor touches. A peptide is nine residues seen from above: anchors 2 and 9 as circle, square or triangle, the face (residues 4–6) as tall or short residues (larger from above is taller). Viral peptides are vermilion, self peptides grey.
  Display is a fit: both anchors sit down in pockets of their own shape, or the peptide is released inside the cell, floating above the groove with a dashed line and ✕ from each misfit anchor to the pocket it was tried in, and a self peptide with a flat face takes the groove; the groove that reaches the surface is never empty. Loading is tested in the ER: the stage reads "In the ER" for every release, and "At the cell surface" only once a displayed peptide meets its T cell.
  Recognition is a fit too. The receptor lies across the groove as one see-through blue outline, its two halves on a diagonal (Vα over the lower wall on the left, Vβ over the upper wall on the right). Its six loops are gold rings, two on each wall's ridge and two on the face (one of these closes on two residues), wide for a tall residue and close for a short one: three contacts in all.
  From the side, under the groove: before a receptor comes, the peptide lying in the groove, anchors down in the pockets and face up; with a receptor, the two walls cut across, the face between them, and the gold loops above, a deep notch for a tall residue and a shallow one for a short. All three contacts fit: it seats flush. A tall residue where it expects a short one holds it off the groove, and a contact that fits still reaches down, so 1 of 3 is one seated contact between two held off. The outcome stands on the right with the key or grid under it (on tablets and phones, top to bottom: outcome, groove, side view, key or grid). Stage tag "Illustrative".
  MODEL (shape carries the logic). Pockets: round takes a circle, square a square, triangle a triangle, wide (visibly larger) a circle or a square. Ana round/round; Ben wide/round; Chen square/triangle. Ridges (upper wall, lower wall; T tall, S short): Ana TS/ST, Ben TT/SS, Chen ST/TS. P1 circle/circle, face x (TST); P2 square/circle, y (STS); P3 square/triangle, z (TTS); P1* square/circle, x (only the anchor at residue 2 changed). T1, Ana's T cell, reads face x on Ana's ridges; T2, Chen's, reads z on Chen's. Displayed: P1 in Ana and Ben, P2 in Ben, P3 in Chen, P1* in Ben. T1 recognizes only P1 in Ana, T2 only P3 in Chen; every other displayed case is "Displayed, but this T cell can't read it".
  OUTCOMES. ✕ "Not displayed"; ≈ "Displayed, but this T cell can't read it" (the receptor is held off the groove); ✓ "Recognized" (it seats, with the recognition ring drawn round its outline and "+"). Step 1's "Displayed" carries a small peptide–MHC, not a verdict mark: ✓ is kept for recognition.
  STEPS (stepper, one new control each; all live after step 4). 1: Ana; peptide P1 / P2 / P3, tested in the ER; a key shows which anchor each pocket takes, and a square askew on a round pocket, not going in. 2: Ana's T cell arrives (a small killer T cell, named and marked "cell not to scale"; in another person's groove its label says where it is tried); "Swap to a different T cell" (T1 ↔ T2); the side view names its three contacts, each marked ✓ or ✕ beneath it; the key shows which loop fits which residue, and a close loop held off by a tall one. 3: the grid, P1–P3 × Ana, Ben, Chen for the current T cell; each cell is a button that opens its case, each column head shows that person's pockets, and the note under it reads "Each real person has up to six class I types, so real coverage is broader than this grid — but the differences between people are real." 4: "Change one anchor in P1": P1 becomes P1* and is released from Ana's groove; Ben's groove, drawn under hers, still holds P1* in its wide pocket.
  SIMPLIFICATIONS, stated on the stage: two of a groove's six pockets; three contacts for the receptor's six loops (CDRs); anchors at residues 2 and 9 (common, as in HLA-A2, but not universal); one class I type per person; binding drawn as fit or no fit, where real binding is graded. Hover, tap or keyboard names every part.
steps:
  1. This is one person's class I peptide-binding groove, seen from above while it is loaded in the ER, with two pockets in its floor. Pick a peptide from the virus. It is displayed only if its two anchor residues fit the pockets; otherwise it is released inside the cell, and an ordinary self peptide binds the groove instead.
  2. Now a T cell arrives. Its receptor lies diagonally across the groove and contacts the peptide and the groove walls at the same time. It responds only if both match — try swapping in a different T cell.
  3. The same virus in three people. Each person's grooves bind a different subset of its peptides, and the same peptide in a different person's groove can look unfamiliar to the same T cell. Each T cell here belongs to one person (T1 is Ana's, T2 is Chen's), so trying it in another person's groove is a thought experiment: some T cells do react to a foreign MHC type, around 7% in one mouse study, but these two do not.
  4. The virus changes one anchor residue in a peptide. Ana's grooves can no longer bind it, so it disappears from her display, but Ben's wider pocket still accepts it. One mutation can hide this piece of the virus from one person and not from another.
alt: An interactive view from above into one person's MHC class I groove, with two pockets in its floor and a ridge on each wall that differs between people. A viral peptide is displayed only if its two anchor residues fit the pockets; otherwise it is released inside the cell and a self peptide fills the groove. A T-cell receptor lies diagonally across the groove, its six loops touching the peptide and both walls, and a side view shows that it seats, and the T cell responds, only when the peptide and both walls all fit its loops. A grid of three people and three viral peptides shows that each person displays a different subset and that each of the two T cells recognizes only one peptide-and-groove combination; changing one anchor hides a peptide from one person's groove but not from another's wider pocket.
:::

:::deep-dive A drug that rewrote the display
Abacavir, an HIV medicine, used to cause a severe hypersensitivity reaction in a small fraction of patients — almost all of them carriers of one HLA variant, HLA-B*57:01. As researchers showed in 2012, abacavir, a small molecule rather than a protein, binds in the floor of the HLA-B*57:01 groove and stays there, changing the groove's shape. The altered groove binds a *different* set of the patient's own peptides, so the patient's cells suddenly display self peptides to which their T cells were never made tolerant, and the T cells react.[^13]

The case became a model for genetic testing. In a randomized trial of 1,956 patients, screening for HLA-B*57:01 and withholding the drug from carriers eliminated hypersensitivity confirmed by skin patch testing: 0% against 2.7%.[^14] Reactions diagnosed by doctors fell too (3.4% against 7.8%) without vanishing, since other things also cause rashes and fevers early in HIV treatment. The test is an excellent rule-out but a weak rule-in: only about half of carriers would have reacted. About 5.6% of that mostly white cohort carried the allele; carriage rates differ between populations.[^14] Testing before prescribing is now standard practice.
:::

## MHC class II

Class I reports what a cell makes inside. Much of what the immune system deals with, though, lies outside the body's cells: bacteria in a wound, debris from a dying tumor, pollen.

For these there is a second display, {{mhc-class-ii|MHC class II}}, which is not on every cell. It belongs to **{{antigen-presenting-cell|professional antigen-presenting cells}}** — {{dendritic-cell|dendritic cells}}, {{macrophage|macrophages}} and {{b-cell|B cells}} — "professional" because presenting is part of their job, and because they can provide the confirmation signals described later. Some other cells start to express class II during inflammation.[^6]

Professional presenters take up material from their surroundings and degrade it in {{endosome|endosomes}}, acidic membrane-bound compartments that receive what the cell has taken in and pass it on to the {{lysosome|lysosomes}} of [Chapter 2](02-innate.html). Engulfed particles first enter phagosomes, which fuse with these compartments. Class II therefore displays fragments of what the cell has taken up from outside, along with much of its own protein: its own membrane proteins, for example, reach the same compartments and are degraded there.[^7]

Class II grooves are open at both ends, so the peptides can extend past the edges and are longer, **roughly 13 to 25 amino acids, averaging around 15**.[^7] Class II is read by {{cd4-t-cell|helper T cells}} (formally, CD4 T cells).

| | Class I | Class II |
|---|---|---|
| Found on | Nearly every cell with a nucleus | Professional antigen-presenting cells |
| Shows | Fragments of what the cell makes | Fragments of what the cell took in (plus much of its own protein) |
| Loaded in | The ER | Endosomes |
| Peptide length | 8–10 amino acids | ~13–25 amino acids |
| Read by | CD8 killer T cells | CD4 helper T cells |

CD8 and CD4 are {{co-receptor|co-receptors}}: molecules on the T cell's surface that bind the MHC molecule alongside the T-cell receptor, at a site on its side away from the groove. CD8 binds class I and CD4 binds class II, which is what restricts each kind of T cell to one display.

:::deep-dive How class II is loaded
A class II molecule is assembled in the ER alongside class I and could bind the same peptides. A placeholder protein, the **invariant chain**, blocks its groove and carries a sorting signal that sends the whole complex to the endosomes instead of straight to the surface. There, the proteases (protein-cleaving enzymes) that degrade ingested material also cleave the invariant chain down to a fragment called **CLIP**, which still occupies the groove. A dedicated exchange protein, **HLA-DM**, opens the groove, releases weakly bound peptides, and keeps doing so until a tightly binding one is in place; another molecule, HLA-DO, inhibits DM and so regulates where loading happens.[^6]

Class II variants are among the strongest genetic risk factors for several autoimmune diseases, often because one groove can bind a particular peptide that others cannot. Celiac disease is the clearest case, although its peptide comes from food: HLA-DQ2, a class II variant, can display a chemically modified fragment of dietary gluten that activates helper T cells.[^6] Children born unable to make class II suffer overwhelming infections from infancy.[^6]
:::

:::deep-dive Limits of the two displays
**Class I is not a representative sample.** Abundant and fast-turnover proteins are over-represented, peptides that TAP won't carry are missing, and a peptide that fits none of your grooves is never displayed, however abundant its protein. Much of a cell's interior is never displayed, which makes it one of cancer's best hiding places. Cells also differ in how much class I they carry: neurons, for instance, display very little. And T cells read the display only by direct contact, never from a distance.

**Class II shows mostly self.** Most of what sits on class II at any moment comes from the presenter's own proteins.[^7] Some even comes from inside the cell, when the cell degrades parts of its own interior in lysosomes.[^8] Foreign peptides are a minority, which is one reason the confirmation signals described later in this chapter matter so much.

**Not every T cell recognizes peptides.** Small groups of T cells recognize other things: lipids presented by MHC-like molecules called CD1, by-products of bacterial vitamin synthesis presented by one called MR1, or signs of stress, recognized without MHC at all, as many {{gamma-delta-t-cell|γδ (gamma-delta) T cells}} do ([Chapter 12](12-frontier.html)).[^30] Their contribution against cancer is still being worked out; this guide follows the T cells that recognize peptides.
:::

## Dendritic cells: from tissue to lymph node

A display is useful only if the right T cell reads it, and the T cell with the right receptor for a given peptide is extremely rare and almost certainly not where the infection or tumor is. It is in the blood or in one of the hundreds of {{lymph-node|lymph nodes}} distributed through the body.

So dendritic cells bring the samples to the T cells. These star-shaped cells with long branching projections live in the skin, gut, lungs and most other tissues. They sample the tissue around them, taking up fluid and particles and displaying fragments on class II,[^19] and carry these samples to a lymph node.

Which node a dendritic cell goes to is set by anatomy. Each lymph node collects the lymph draining one region of the body, so it receives samples from that region first: the tender lumps under your jaw during a sore throat are nodes that drain the throat, swollen with cells that have arrived and begun to multiply. A tumor has draining lymph nodes too. They are probably the main place where T cells against it are first activated,[^23][^31] and, because tumor cells can travel along the same lymph vessels, often the first place it spreads.

A steady trickle of dendritic cells travels to the draining lymph node all the time, carrying harmless samples even from healthy tissue.[^20] Danger changes both how many travel and what they present. When its {{pattern-recognition-receptor|pattern-recognition receptors}}, the danger sensors of [Chapter 2](02-innate.html), detect bacterial cell-wall components, viral genetic material or the contents of cells that burst as they died, a dendritic cell **matures**, an irreversible change that takes a day or two:[^19]

- it **takes up much less of the fluid around it**, so its class II display is weighted toward samples from the time danger was detected, although mature mouse dendritic cells can still take up and present material that binds their receptors;[^47]
- it **moves its MHC molecules to the surface and keeps them there**: a mature dendritic cell can carry around two million class II molecules;[^6]
- it **raises its confirmation signals** for T cells (see "Two-factor authentication" below);
- and it **leaves the tissue**, crawling into the lymphatic vessels and traveling with the lymph to the node.

### Cross-presentation: how killer T cells are primed against tumors

Dendritic cells display what they *take up* on class II, which helper T cells read. A killer T cell must be primed (activated for the first time) before it can attack an infected or cancerous cell, and priming needs the confirmation signals that dendritic cells provide and tumor cells lack. The killer T cell, however, reads class I, which reports only on what a cell makes *inside itself*. That suffices when a virus infects the dendritic cell directly. A dendritic cell that has engulfed a dead tumor cell makes none of the tumor's proteins, so by the rules so far it cannot prime a killer T cell against the tumor.

In 1976, Michael Bevan injected mice with cells from a different mouse line and got a result the rules did not allow. The killer T cells that arose recognized the foreign proteins on the *host's* MHC molecules, which the injected cells did not carry, so host cells must have picked up the foreign material and displayed it on their own class I.[^21] This is **{{cross-presentation|cross-presentation}}**: certain dendritic cells route material they have taken up into the class I pathway, putting material from outside the cell in the shop window.[^6]

In mice, cross-presentation is done mainly by a rare, specialized kind of dendritic cell. Mice engineered to lack it fail to cross-present, fail to make killer T cells against some viruses, and fail to reject tumors that normal mice reject.[^22] The same cells carry tumor material from the tumor to the nearby lymph node and present it to T cells there.[^23] People have the same specialized cell, but in laboratory tests on cells from human tonsils, other dendritic cells cross-presented dissolved antigen about as well, so in people the division of labor is probably less strict.[^48]

:::figure ch04-cross-presentation
title: Cross-presentation
goal: After using this, the reader understands that a dendritic cell that merely ate tumor debris can prime a killer T cell only by cross-presentation — routing the eaten material onto its own class I molecules.
kind: stepper
stage: focus
spec: |
  The stage follows one specialist dendritic cell from the tumor to the lymph node, with a window on its contact with two T cells. Left to right on a wide stage, top to bottom on tablets and phones: tumor, lymphatic vessel, lymph node, window, outcomes. Stage tags "Not to scale" and "Time compressed".

  SCENE. "IN THE TUMOR": a piece of plum tissue with packed tumor cells at its edges; in it a tumor cell that has burst as it died, its membrane torn open, spilling debris and danger signals (small clusters of gold grains), and an immature dendritic cell (green) eating the debris: its membrane closing round one fragment, another already in a phagosome. Its label, "Specialist dendritic cell", carries an "i" chip: "Immunologists call this kind cDC1". A lymphatic vessel (a blind start in the tissue, valves pointing downstream) carries the same cell, drawn small in transit, to the lymph node that drains the tumor ("LYMPH NODE": a bean with its capsule, B-cell follicles and paler T-cell zone). There it is mature ("Same cell, now mature", matured by the danger signals), and a naive helper (CD4) and a naive killer (CD8) T cell dock on it. T cells appear in the node only; the tumor cell never meets one.

  CONTACT WINDOW. A rectangular magnifier on that contact (a dashed box in the node, joined to the window by lines at every width), at nm scale as in "Two-factor authentication": the T cells above (helper on the left, "reads class II"; killer on the right, "reads class I"), the dendritic cell below. On the dendritic cell: MHC class II (grey-tan, two stems, the open groove) holding a tumor peptide; three MHC class I (tan, one stem, the closed groove); and B7 (pale green), the mature cell's confirmation signal, under the killer, whose CD28 reads it. The co-receptors are named on the plate, "CD4" and "CD8", from step 2. Inside it, the phagosome of engulfed debris, and every route out of it ends in the groove it loads: route A to class II, always; route B, "Cross-presentation route", through the "Class I pathway" (drawn as the proteasome: the cytosolic route, the main known one) to two of the three class I, in step 3 with the switch on; otherwise the proteasome stands pale and unconnected. Route B starts in the phagosome, never at the nucleus: the cell makes no tumor protein. Tumor peptides are grey with one raised vermilion residue, the changed one, and self peptides are grey all through; a tumor peptide is not called a neoantigen.

  OUTCOMES, under the window, with drawn ✓ and ✕. The helper's TCR and CD4 seat on class II: the recognition ring and "+". Without route B the killer docks but no close contact forms: its membrane is held off, its receptor a visible gap above self class I and its CD28 above B7 (dashed "no signal" rings), while CD8 stays on class I's α3, which it binds whatever the peptide; the killer then moves on: "The killer T cell is not primed." With route B the killer comes back, the same receptor seats on a tumor peptide (the ring and "+") and CD28 binds B7 ("+").

  STEPS. 1: the tumor cell bursts, releasing debris and danger signals; the dendritic cell engulfs a fragment and travels along the vessel; in the node, mature, its class II shows tumor peptide and its class I only self (the window as context, "No T cell has met it yet"). 2: the helper recognizes class II; the killer finds only self and moves on. 3: route B; tumor peptide on 2 of the 3 class I drawn; the killer recognizes it. A "Cross-presentation" switch (step 3 only, on by default, kept across Back and return) shows the step-2 outcome when off; each change is announced. Every part is named on hover, tap or keyboard.

  Simplifications: one dendritic cell; route B as a single path through the proteasome (cells use more than one route); the trip compressed to seconds; the helper's licensing of the dendritic cell (CD40L on CD40) told in its name card, not drawn.
steps:
  1. In the tumor, a specialist dendritic cell engulfs debris from a dying tumor cell, then carries it to the lymph node that drains the tumor. It makes none of the tumor's proteins itself.
  2. By the ordinary rules, engulfed material goes onto class II. A helper T cell can recognize it there, but the killer T cell reads only class I, which shows nothing unusual, so the killer T cell is not primed.
  3. Cross-presentation routes some of the engulfed material into the class I pathway, so tumor peptides appear on class I too, and the killer T cell can recognize them. Use the switch to compare.
alt: A dendritic cell in a tumor engulfs debris from a tumor cell that burst as it died, then travels along a lymphatic vessel to the lymph node that drains the tumor, where it meets a helper and a killer T cell. A magnified view of the contact shows the engulfed debris in a phagosome and a tumor peptide from it on MHC class II, where the helper T cell recognizes it. Without cross-presentation all three MHC class I molecules shown hold self peptides, so the killer T cell's receptor does not fit and it moves on. With cross-presentation a second route runs from the phagosome through the class I pathway and puts tumor peptide on two of the three, and the killer T cell recognizes it and binds B7 with its CD28.
:::

:::key-idea
Tumors do not infect dendritic cells, as a virus can, so cross-presentation is the main known route by which killer T cells can be primed against a tumor at all. That makes it a foundation of most cancer immunotherapy.
:::

:::deep-dive The cells that cross-present
The specialist dendritic cells that cross-present best are called **cDC1s** (type 1 conventional dendritic cells). In mice they depend on a gene called *Batf3*, and deleting that gene is how the mice lacking them were made.[^22] Deleting a whole cell type also removes everything else it does, so a cleaner test came in 2018: mice whose cDC1s were present and still made the cytokine IL-12, but lacked WDFY4, a protein needed for cross-presentation, also failed to reject tumors.[^40] In mice there is a second route as well: dendritic cells can acquire peptide-loaded class I molecules from tumor cells and display them intact, a process called cross-dressing.[^41]
:::

## The search

[Chapter 3](03-adaptive.html) gave one example of how rare the matching T cell is: about 1 in 200,000. Across many peptides, the frequency runs from roughly **1 in 10,000 to 1 in a million** {{naive-t-cell|naive T cells}} (those that have never met their target), with most targets toward the rare end. In a mouse that can mean as few as 15 to about 1,100 matching cells in the entire animal, and frequencies measured in people are similar.[^24][^25] Some targets have a hundred times more matching T cells than others, which partly explains why some fragments of a virus provoke large responses and others are ignored.[^24][^25]

The lymph node solves this by brute force. Naive T cells enter from the blood through {{high-endothelial-venule|high endothelial venules}} (specialized small vessels in the node), wander through the node's dense mesh, and leave hours later for the next node, a circuit one cell can keep up for years without meeting its target.[^32] Dendritic cells stay in place and extend their branches among the passing T cells. Under the microscope, in mouse lymph nodes, contacts last about three minutes, and at this stage the T cells are not attracted to the dendritic cells: they approach no faster than they leave. Even so, one dendritic cell contacts a few thousand T cells an hour.[^26]

An infection also sends a stream of dendritic cells, all carrying fragments of the same invader, while new T cells keep arriving. Over hours and days, this random search finds the matching T cell. Then its behavior changes: in mice, the matching T cell slows, stays attached to dendritic cells for about half a day, and on the second day detaches and starts to divide.[^33]

:::figure ch04-lymph-node-search
title: Finding the matching T cell
goal: After using this, the reader understands how rare the matching T cell is, and how random, brief contacts at a high rate — shared among many dendritic cells — still find it.
kind: simulation
stage: focus
spec: |
  A seeded simulation of the search in one lymph node, laid out as scene, count and odds: the node on the left, a column of numbers on the right, a strip under the node (stacked on tablets and phones). The stage holds names, a few working words, counts and the three numbers the figure teaches (the contacts made, "roughly 1 in 100,000" and the waits from about 33 hours to about 20 minutes); longer glosses are name cards, and the odds' assumptions and closing remark are in the caption (step 3). Stage tags "Illustrative" and "Time compressed"; an in-stage clock calibrated by contacts (3,000 contacts = 1 hour for one dendritic cell, the odds' own assumption), named on tap: "Counted from contacts: 3,000 contacts = 1 hour for one dendritic cell, a rate based on imaging in mice. Walking and pauses run much faster than this clock."

  SCENE. The node as a bean with its capsule, B-cell follicles (yellow) and pale-blue T-cell zone; on tablets and phones it runs off both sides of the plate. A mature dendritic cell (green, star-shaped; MHC with foreign peptide, B7) waits in an afferent lymphatic, then settles in the T-cell zone. Naive T cells (400; 150 on phones), about 2 helpers (light blue) to 1 killer (darker blue), enter from the blood through a high endothelial venule inside the T-cell zone, drawn in cross-section, walk at random and, after a dwell, leave by the efferent lymphatic at the hilum. The venule and the efferent carry "T cells in" and "T cells out" (phones: names only); what each part does is its card. No label sits on a cell: the crowd keeps out of every label's box.

  SEARCH. No homing: a T cell that touches the dendritic cell pauses (a hairline brief-contact ring, no chip) and leaves at the speed it came. One T cell's path is drawn as its positions at equal time steps around such a contact, open dots coming in and filled dots going out: "One T cell's path · equal steps in and out: no pull toward the dendritic cell". A key under the node (Naive T cells · about 2 helpers to 1 killer; Brief contact · pauses, then moves on; Recognized · the receptor fits: it stays; each also named on tap). The column counts the outcome: Contacts made, a large readout, over "about 3,000 an hour per dendritic cell"; Match (not found yet · highlighted, fast-forwarding the search · found after N contacts); the real odds in large type ("roughly 1 in 100,000"; card: "Roughly 1 matching T cell in 100,000 (range about 1 in 10,000 to 1 in a million)") with the demo's under them ("1 in N"; card: "1 matching T cell among N. This demo is hundreds of times easier than reality."); and, except on phones, one dot per contact.

  MATCH. Exactly one killer T cell, unmarked until it touches. "Find the match" shows it, its receptors drawn round it ("The match · walks at random"; its card: its receptor fits one particular peptide), with its random-walk path so far as a dashed line, and fast-forwards the same walk. On contact it docks between two of the dendritic cell's processes and stays, its path still drawn: the recognition ring and "+". A contact window shows two contacts on the dendritic cell close up, at molecular scale and in the hand of ch04-mhc1-pathway: only the heads of the receptors and the groove of MHC I, cut off above by a strip in the T cell's blue and below by one in the dendritic cell's green, which hold the titles and the verdicts. Both peptides are the same row of vermilion beads with two residues standing up from it, one tall and one lower. The match's receptor closes its six orange loops round them with no gap, long loops down to the low beads and a short one over each raised residue ("receptor" and "peptide" named beside them; "receptor fits peptide"; "+" in the title strip). Another killer T cell's receptor has six loops too, the long ones where the raised residues are: one is stopped by the tall residue, the receptor tilts on it, and paper shows between the other loops and the beads ("Another killer · no match: it lets go"; its card adds that helper T cells read MHC class II, with CD4). In place of the key, "The match, later": the held cell, a broken arrow "1–2 days later", then 2, 4 and 8 cells, "8 shown · real: thousands within days" (in mice the match stays attached about half a day and divides on day 2).

  NOW THE REAL ODDS opens on reveal or match, closes, and reopens from a button; it takes the place of the contact dots in the column on wide layouts, and is a card under the stage on phones. A back-of-the-envelope calculation, not the simulation, with its own "Illustrative" tag; its fixed assumptions and the closing remark are in the caption (step 3). "Dendritic cells carrying this cargo: 1 · 10 · 100". The 100,000 contacts as 100 green tiles ("one tile = 1,000"), one dendritic cell's share deep; the dendritic cells themselves beside them; the expected waits, about 33 hours, about 3 hours and about 20 minutes, as bars on one linear scale: the comparison the panel is for. Once the match is found the crowd steps back to faint; while "Find the match" fast-forwards, the context names (the lymphatics, the venule, the T-cell zone) give way to the match, and they are back once it is found and in every still.

  CONTROLS. Play / Pause (nothing starts on its own: Play runs the arrival, then the search), Speed 1×–20× (in a disclosure on phones), Find the match, Reset (a new crowd and match; the dendritic cell stays). The captions follow the run's phases. Every part is named on hover, tap or keyboard. Reduced motion: no motion and no Play; the still is this crowd at the moment its match was found, with its own count and clock ("A still of that moment", under "found after N contacts"), the odds open.

  Simplifications: one dendritic cell on screen; hundreds of T cells for millions; time compressed (contacts are calibrated, walking is not); the match's eight cells for thousands.
steps:
  1. A dendritic cell carrying fragments from an infection arrives in a lymph node and settles, its branches reaching among the passing T cells.
  2. T cells arrive from the blood through a high endothelial venule, wander at random and leave with the lymph hours later. Each one that brushes the dendritic cell pauses for a few minutes, then moves on: until a response is under way, nothing draws them toward it. Somewhere in the crowd is a single T cell whose receptor binds one particular peptide the dendritic cell carries.
  3. In this demo the match is 1 T cell among a few hundred at most. In your body it is closer to 1 in 100,000. "Now the real odds" shows why the search still succeeds: a back-of-the-envelope calculation, not the simulation, with fixed assumptions (those odds; about 3,000 contacts per dendritic cell per hour, based on imaging in mice; every contact a different T cell). Real numbers vary, but many dendritic cells and a constant inflow of fresh T cells make the search routine despite the odds.
alt: A simulation of a lymph node: a crowd of small T cells enters from the blood through a high endothelial venule, wanders at random around one star-shaped dendritic cell and leaves by the efferent lymphatic. Each T cell that touches the dendritic cell pauses briefly and moves on at the same pace, except one, unmarked until it touches, whose receptor matches: it stays, a close-up shows its receptor fitted over the peptide held in MHC beside another killer T cell's receptor of the wrong shape, and a strip shows it dividing a day or two later. A readout counts the contacts and sets the demo's odds, one match among a few hundred T cells at most, beside the real odds of roughly 1 in 100,000. A calculator shows how sharing the 100,000 contacts among 100 dendritic cells turns an expected search of about 33 hours into one of about 20 minutes.
:::

:::deep-dive Where a T cell can leave the blood
A T cell in the blood cannot steer. It can leave only where it can adhere to the vessel wall, by the same sequence [Chapter 2](02-innate.html) described for neutrophils: rolling, firm arrest, then migration through the wall. Each step needs a ligand on the wall for one of the T cell's {{adhesion-molecule|adhesion molecules}} or chemokine receptors, so which walls carry which ligands determines where each kind of T cell can leave the blood. This targeting is called homing.

**Naive T cells** express L-selectin, an adhesion molecule of the {{selectin|selectin}} family, and CCR7, a receptor for chemokines made in lymph nodes and lymphatic vessels. Both find their ligands on high endothelial venules, named for their unusually tall lining cells. Binding by L-selectin makes the T cell roll. The chemokines displayed on the wall, acting through CCR7, then switch the T cell's {{integrin|integrins}} (the adhesion molecules for firm attachment) into a high-affinity state, so it arrests and migrates through the wall into the node.[^34] Vessels in healthy skin or muscle display neither ligand, so naive T cells seldom enter ordinary tissues, a safeguard in itself ([Chapter 5](05-t-cells.html)). Maturing dendritic cells start to express the same CCR7, which guides them into the lymphatic vessels and on to the same nodes,[^35][^20] so one chemokine receptor brings dendritic cells and naive T cells to the same place.

**Leaving the node** means following a lipid signaling molecule, sphingosine-1-phosphate (S1P), into the outgoing lymph and so back to the blood. A T cell that has found its match lowers the number of S1P receptors on its surface and stays to multiply; the multiple sclerosis drug fingolimod (Gilenya) does the same to most lymphocytes, retaining many of them in the nodes.[^36]

**Activated T cells** change their adhesion molecules. They lose most of those used for entering lymph nodes and gain ones that bind the walls of inflamed vessels, plus receptors for the chemokines inflamed tissue makes.[^37] On the vessel wall, those chemokines trigger the T cell's firm arrest; only after it has crossed the wall does it follow them along their concentration gradient. The site of priming can add a preference: dendritic cells from the gut make retinoic acid from vitamin A, which leads the T cells they prime to express the adhesion molecules and chemokine receptors for homing back to the gut.[^38] A tumor's vessels, too, must carry the right adhesion molecules and chemokines, or killer T cells pass it by ([Chapter 7](07-escape.html)).
:::

## Two-factor authentication

Finding its peptide is not enough to activate a naive T cell.

Recognition alone would be a dangerous trigger: your own peptides are displayed everywhere, and screening in the thymus ([Chapter 5](05-t-cells.html)) cannot have removed every T cell that reacts to some self peptide somewhere. A naive T cell's first activation therefore needs a second factor, on the same principle as two-factor authentication for a login.

**Signal 1 is recognition.** The T-cell receptor binds its peptide in the MHC groove, identifying *what* the target is.

**Signal 2 is confirmation**, called {{costimulation|costimulation}}. A receptor on the T cell called {{cd28|CD28}} must also bind its ligands on the dendritic cell, molecules called {{b7|B7}}. An unalarmed dendritic cell expresses only a little B7, and maturation raises it many times over, so signal 2 indicates that the presenting cell has detected danger.

Both signals must come from the same presenting cell. In experiments on mouse helper T cells, splitting them between two cells produced no significant multiplication,[^49] which helps explain why an alarmed dendritic cell does not turn T cells against the self peptides on ordinary cells around it. The T cell and the dendritic cell are also each checked in their own way. The T cell's receptor survived screening against self in the thymus; the dendritic cell's B7 rises mainly after its own pattern-recognition receptors have been triggered. Neither cell can start an adaptive response alone, which is a further benefit of T cells reading only what other cells present. For a killer T cell, a helper T cell often adds another check (Chapter 5).

Unlike a login, which checks each factor separately as pass or fail, the T cell combines the two signals, and signal 2 lowers the amount of signal 1 it needs: in lab-grown human T cells, costimulation cut the number of engaged receptors needed to respond from about 8,000 to about 1,500.[^39]

Signal 1 alone does more than fail to activate a T cell. In cell-culture experiments, T cells shown their peptide without a confirmation signal entered a lasting unresponsive state called **{{anergy|anergy}}**: they stayed alive but no longer responded, even to correct presentation later. Triggering CD28 artificially with an antibody, in place of signal 2, prevented anergy.[^27] In a living body the same encounter can also end with the T cell dividing briefly and then dying. Either way, recognition without confirmation removes a T cell from the response instead of activating it. This safeguard is a major part of *peripheral* {{tolerance|tolerance}}, which silences self-reactive T cells in the body as a backstop to the thymus.

This check governs only the *first* activation of a naive T cell, in a lymph node. Once activated and multiplied, killer T cells in the tissues act on recognition alone; the cell they kill needs no B7 (Chapter 5). Two-factor authentication controls the start of a response, not every action that follows.

In cancer, the requirement for signal 2 can work against the patient. Tumors are often inflamed, but mostly in a wound-healing way that does little to alarm dendritic cells ([Chapter 2](02-innate.html)). The steady trickle of unalarmed dendritic cells still carries cross-presented tumor fragments to the lymph node, offering signal 1 with little signal 2, so the T cells that recognize them can become anergic or die instead of being activated. Cross-presentation makes anti-tumor immunity possible, but the right kind of alarm decides whether it produces killer T cells. As [Chapter 7](07-escape.html) shows, enough alarm gets through that many tumors do provoke T-cell responses.

After activation, a T cell also starts expressing {{ctla-4|CTLA-4}}, a close relative of CD28 that binds the same B7 molecules more tightly and has the opposite effect: a brake competing with CD28 for the same ligands. Chapter 5 describes it in detail, and [Chapter 8](08-checkpoints.html) covers a drug that blocks it.

**Signal 3 is instruction.** Unlike the two factors, it is not a check but information about what kind of response to mount. It arrives as {{cytokine|cytokines}}, signaling proteins secreted by the dendritic cell and its neighbors, among them the type I {{interferon|interferons}} of Chapter 2. Without them, even killer T cells that have received signals 1 and 2 multiply poorly and can drift toward tolerance.[^28] Because those cytokines depend on what the pattern-recognition receptors detected, the original threat shapes the response.

:::figure ch04-three-signals
title: Two-factor authentication, plus signal 3
goal: After using this, the reader can predict a naive T cell's fate from the signals it receives — nothing, switched off, or activated — and understands that signal 1 without signal 2 is an active shutdown, not a neutral result.
kind: explorer
stage: focus
spec: |
  Read like an equation: the scene, the contact magnified into three channels, a verdict under each, and the outcome. Stage tags "Illustrative" and "Time compressed": division follows contact here in seconds, where the first division takes about a day, and the counts are stylized.

  SCENE. A lymph node at cell scale (on desktop the whole bean, "LYMPH NODE", with two follicles, one labelled "B cells"; on tablets and phones a stretch of its interior). Two dendritic cells (green) live in it throughout: a quiet one (rounded, with short processes; reached the node with no alarm, semi-mature, little B7) and an alarmed one (star-shaped; detected danger in the tissue before it left, much B7). Their MHC class I and B7 pins are drawn large enough to count. A naive killer (CD8) T cell docks on one of them, seated between its processes; two other naive T cells pass, faint. The cell that is not in use stands faint.

  CHANNELS. A rectangular magnifier on the contact (a dashed ring in the scene, joined to the window by two lines at every width), split into three titled channels at nm scale, T cell above, dendritic cell below; the T-cell side is named for its state (naive, anergic, activated; "T cell" on phones). Signal 1 (recognition): the TCR (α, β, CD3) head to head on MHC I (α3, β2-microglobulin) holding the peptide, CD8 on α3, the recognition ring and its "+". Signal 2 (confirmation): two CD28 ("+" chips inside the T cell) binding two B7; a quiet cell shows one pale B7, too little to engage CD28: a threshold, not absence. Signal 3 (instruction): IL-12 (a helix bundle on a longer, paler subunit) and type I interferon (a helix bundle alone), both green like the dendritic cell, crossing the cleft to two cytokine receptors on the T cell, whose paired chains close on them, at the contact, during priming; without them the chains stand apart, pale. An "i" chip names them: "Mainly IL-12 and type I interferons." Under each channel, ch05-brakes' ledger words: "TCR (signal 1)" / "receptor fits peptide" or "no match", "CD28 (signal 2)" / "CD28 binds B7" or "too little B7", "Cytokines (signal 3)" / "instructive cytokines" or "no cytokines". Signal 3 carries no ± chip (it is instruction, not a check): its mark is the cytokines in a ring, and when it is off, the dashed empty ring of "no signal", as for signals 1 and 2.

  OUTCOME (in the stage): kicker naming the signals received, ✓ or ✕ disc (none without signal 1), title, one line, and "The brake that follows → Chapter 5." (link). Beside it, the copies counted in eight places over "Divisions: N".
  · No signal 1 → "Walks on by": it touches, its receptor finds no fit, it moves on ("Keeps searching"), leaving a pale trace at the contact. "Without recognition the other signals count for nothing: the T cell leaves unchanged."
  · 1 alone (or 1 + 3) → ✕ "Unresponsive (anergic)": the T cell's colour drains to grey, in the scene and in the window; it keeps its receptors, the block is downstream: "no IL-2: no division". Line: "It will not respond for a long time, even to proper presentation later. Some such cells divide briefly and die instead." With 3: "Cytokines cannot replace the missing confirmation."
  · 1 + 2 → ✓ "Activated": it swells and divides twice; 4 of 8 places ("Activated T cells", "Divisions: 2"): without signal 3 the copies multiply poorly and can drift toward tolerance.
  · 1 + 2 + 3 → ✓ "Activated and instructed": the cytokines cross with signals 1 and 2, so every copy is armed with lytic granules (green dots) and there is one more division; 8 of 8 ("Effector killers", "Divisions: 3").

  STEPS. 1: a naive T cell docks on the quiet cell: anergy. 2: that anergic cell stays on stage, faint, "Anergic · from step 1"; a fresh naive T cell docks on the alarmed cell (another cell, not the quiet one maturing in place): activation, 4 copies. 3: the same encounter replayed with the alarmed cell's cytokines at the contact: armed copies, 8. Step 2's activated cell and its copies give way, the tally restarts at 0, and one fresh T cell ("Activated T cell · primed and instructed") gets all three signals on free play's 1 + 2 + 3 timeline.

  CONTROLS, live from the start. Three switches, "Signal 1 · recognition" (2 · confirmation, 3 · instruction), On or Off in text; with the note that the switches are a thought experiment, since one alarm raises B7 and the instructive cytokines together (on the wide stage too, whenever signal 3 is on without signal 2). Presets: "Alarmed dendritic cell / Danger detected" (1 + 2 + 3), "Quiet dendritic cell / Harmless self-protein" (1, a grey self peptide), "Quiet dendritic cell / Tumor debris" (1, a tumor neoantigen, grey with one vermilion bead; an endosome of debris in the cell). Each change replays one fresh encounter, at the alarmed cell when signal 2 is on, else at the quiet one; a "Scenario" or "Your switches" line replaces the step caption. A later switch clears the preset and keeps its peptide; with a self peptide and confirmation, the line explains that an alarmed dendritic cell showing self can activate a self-reactive T cell, one way autoimmunity can begin. Under the stage, the legend and two asides: "This check governs a naive T cell's first activation. Effector killer T cells act on signal 1 alone (Chapter 5)." and "Naive T cells meet presenters in lymph nodes; ordinary body cells carry essentially no B7." Every part is named on hover, tap or keyboard.

  No CTLA-4 (ch05-brakes owns the brake). Simplifications: three channels for dozens of molecular pairs; CD80 and CD86 merged as "B7"; two cytokines for the instructive set; a handful of divisions for the many.
steps:
  1. Signal 1 is recognition: the T cell's receptor binds its peptide in an MHC groove. On its own, it leaves a naive T cell unresponsive (anergic).
  2. Signal 2 is confirmation: CD28 on the T cell binds B7 on a dendritic cell that has detected danger. With both factors, the T cell activates and begins to divide.
  3. Signal 3 is instruction: cytokines tell the activated T cell what kind of response to mount, here turning its daughter cells into killer T cells that are ready to kill. Try the presets to see how a tumor that raises the wrong kind of alarm can silence the T cells that could attack it.
alt: A lymph node holds a quiet and an alarmed dendritic cell; the contact between one of them and a naive killer T cell is magnified into three signals that can be switched on and off: the T cell's receptor recognizing a peptide in an MHC groove, its CD28 binding B7, and instructive cytokines reaching its cytokine receptors. Recognition alone, on the quiet cell, turns the T cell grey and unresponsive (anergic), and it makes no copies. With confirmation, on the alarmed cell, it activates and makes four copies; with cytokines as well it makes eight, each a killer T cell armed with granules. Without recognition it moves on unchanged, whatever the other signals. Presets compare an alarmed dendritic cell with quiet ones that show a harmless self-protein or carry tumor debris.
:::

:::deep-dive The names behind the signals
**B7** is two related proteins, CD80 and CD86, and CD28 and CTLA-4 both bind each of them. The **signal 3** cytokines that matter most for killer T cells are IL-12 and the type I interferons.[^28] The steady trickle of unalarmed dendritic cells has been measured: in mouse skin-draining lymph nodes, a population of "semi-mature" dendritic cells with low CD80 and CD86 arrives even without inflammation and can start T-cell responses of the kind that end in tolerance.[^20]
:::

## What the T cell knows now

Every step in this chapter works by contact: cells display samples of their proteins, dendritic cells carry samples to a lymph node, a random search brings them to the rare T cell that can recognize them, and that cell activates only if recognition comes with confirmation.

Within days, that T cell becomes thousands through {{clonal-expansion|clonal expansion}}, all carrying the same receptor. Activation has changed their adhesion molecules, the surface proteins that bind a white blood cell to a vessel wall ([Chapter 2](02-innate.html)),[^37] so they leave the node able to stop at inflamed blood vessels and enter tissues, which naive T cells seldom do. How a killer T cell destroys one infected cell without harming its neighbors, and what keeps thousands of activated T cells from attacking the body's own tissues, is the subject of [Chapter 5](05-t-cells.html).

:::quiz
Q: A skin cell is infected by a virus, and nearby a dendritic cell has engulfed a bacterium. Which pairing is right?
- [x] Viral fragments on class I, read by killer T cells; bacterial fragments on class II, read by helper T cells — right: class I reports what a cell makes inside, class II what a presenter has taken in.
- [ ] Viral fragments on class II, read by helper T cells; bacterial fragments on class I, read by killer T cells — wrong: this swaps the displays; the infected cell makes viral protein inside, which feeds class I.
- [ ] Both kinds of fragment on class I, read by killer T cells, since class I is the display that nearly every cell carries — wrong: engulfed material goes mainly to class II; cross-presentation onto class I is a specialist exception.
- [ ] Neither cell shows anything until antibodies have marked the microbes for inspection — wrong: antigen presentation does not depend on antibodies at all.

Q: Two friends are infected with the same virus, and the infected cells of both make the same viral protein. A T cell that reads one peptide from that protein in friend A is copied, and a cell with the same receptor is placed in friend B, where it ignores the infected cells. Why?
- [ ] Friend B's proteasomes cleave the viral protein into completely different peptides — wrong: proteasomal cleavage is broadly similar; what differs is which peptides each person's grooves can bind.
- [ ] T-cell receptors work only inside the body in which they were made and selected — wrong: the receptor works anywhere; what differs is the display it has to read.
- [x] The receptor reads the peptide and its HLA groove together, and B's HLA differs — right: B's grooves either don't bind that peptide or present it in a groove the receptor doesn't fit.
- [ ] In friend B the peptide is displayed on class II rather than on class I — wrong: which class shows a fragment depends on where the protein came from, not on whose body it is in.

Q: Tumors do not infect dendritic cells, as a virus can. How can killer T cells still be primed against them?
- [x] Specialist dendritic cells route engulfed tumor material onto their own class I — right: this is cross-presentation, and mice lacking these cells fail to reject tumors that normal mice reject.
- [ ] Killer T cells are primed from MHC class II, which shows what the dendritic cell has engulfed — wrong: killer T cells read class I; class II is read by helper T cells.
- [ ] Tumor cells travel to the lymph node and prime the naive T cells there themselves — wrong: tumor cells lack the confirmation signals needed to activate a naive T cell.
- [ ] Naive killer T cells patrol the tissues and attack any cell with an unusual display — wrong: naive T cells circulate through lymph nodes and need both signals before they can act.

Q: In a lymph node, a naive T cell meets its exact peptide on a dendritic cell that arrived without any danger signal, so it offers almost no costimulation. What is the most likely outcome?
- [ ] Nothing happens: it detaches unchanged and keeps searching other dendritic cells — wrong, and this is the intuition the experiments overturned.
- [ ] It activates more slowly, but after a few days becomes a killer anyway — wrong: signal 1 alone does not lead to activation.
- [x] It is inactivated: anergy, or sometimes brief division followed by death — right: recognition without confirmation removes the T cell from the response.
- [ ] It turns on the dendritic cell and attacks it as a threat — wrong: without costimulation a naive T cell cannot become a killer at all.
:::

:::takeaways
- T cells do not recognize folded proteins. They read short peptides held in the peptide-binding groove of MHC molecules on other cells' surfaces, which is how the immune system monitors the inside of cells.
- MHC class I, nearly every cell's shop window, displays samples of what the cell makes: the proteasome degrades proteins into fragments, TAP carries them into the ER, and 8–10-amino-acid peptides that bind a class I groove there are displayed on the surface. Viral and mutated proteins appear automatically, and a cell that loses its class I invites attack by NK cells.
- A T-cell receptor reads the peptide and the groove together (MHC restriction), and does so precisely despite a weak, brief bond. HLA genes are the most variable in the human genome, so each person displays a different subset of any threat; this underlies transplant rejection and is the reason personalized cancer vaccines must be matched to each patient's HLA.
- MHC class II, on professional antigen-presenting cells, is loaded in endosomes and displays longer fragments (13–25 amino acids) of what the cell has taken up from outside, along with much of its own protein. CD8 killer T cells read class I; CD4 helper T cells read class II.
- Dendritic cells sample tissues and carry what they collect to lymph nodes, in a steady trickle or, after danger, in large numbers. There a random search finds the roughly 1-in-100,000 matching T cell. Cross-presentation, done in mice mainly by a specialized kind of dendritic cell, is how killer T cells are primed against tumors.
- A naive T cell's first activation requires two-factor authentication — recognition (signal 1) plus CD28–B7 confirmation (signal 2) — followed by instructions from cytokines (signal 3). Signal 1 alone inactivates it (anergy), which protects against autoimmunity but can silence T cells that could fight a tumor. Once activated, killer T cells act on recognition alone.
:::

## Glossary
- antigen-presentation | antigen presentation | The process by which a cell degrades proteins into short peptides and displays them on its surface in MHC molecules, so T cells can detect what is happening inside or around it.
- mhc-class-i | MHC class I | The display molecules on nearly every cell with a nucleus, showing 8–10-amino-acid samples of the proteins the cell is making inside: the cell's shop window. Read by CD8 killer T cells.
- mhc-class-ii | MHC class II | The display molecules of professional antigen-presenting cells, showing longer fragments (roughly 13–25 amino acids) of whatever reaches the cell's endosomes: material taken in from outside, alongside much of the cell's own protein. Read by CD4 helper T cells.
- endosome | Endosome | A membrane-bound compartment inside a cell that receives material taken up from outside. Endosomes become more acidic as they mature and pass their contents to lysosomes for degradation; MHC class II molecules are loaded with peptides in these compartments.
- hla | HLA (human leukocyte antigen) | The human name for MHC molecules and the genes that encode them. HLA genes are the most variable in the human genome, which is why transplants can be rejected and why each person displays a different subset of any threat.
- mhc-restriction | MHC restriction | The rule that a T cell recognizes its target fragment only when it is held by a particular MHC molecule, usually one of its owner's own HLA types.
- allele | allele | One of the different versions of a gene that exist across a population. More than 45,000 HLA alleles were known by mid-2026.
- endoplasmic-reticulum | endoplasmic reticulum (ER) | A folded internal membrane compartment where a cell assembles proteins destined for its surface; MHC class I molecules are loaded with peptides there.
- proteasome | proteasome | A barrel-shaped enzyme complex inside every cell that cleaves unwanted or faulty proteins into short fragments. Most fragments are broken down to amino acids and recycled; a few are carried into the ER by TAP and displayed on MHC class I.
- tap-transporter | TAP (transporter associated with antigen processing) | A pump in the membrane of the endoplasmic reticulum that carries peptides produced by the proteasome into the ER, where they can be loaded onto MHC class I molecules.
- anchor-residue | anchor residue | One of the few amino acids in a peptide, often the second and the last for class I, that must fit pockets in the floor of the peptide-binding groove for the peptide to stay bound. Different HLA versions have differently shaped pockets.
- peptide-binding-groove | Peptide-binding groove | The cleft along the outer face of an MHC molecule in which a peptide is held for T cells to inspect. Pockets in its floor accept the peptide's anchor residues. The class I groove is closed at both ends and holds peptides of 8–10 amino acids; the class II groove is open at both ends and holds longer ones. Most of the variation between HLA types lies in and around the groove.
- neoantigen | neoantigen | A peptide produced by a mutated protein in a cancer cell, which the immune system has never learned to tolerate: the result of a typo in a gene, displayed on the cell's MHC molecules.
- cd8-t-cell | killer T cell (CD8 T cell) | A T cell whose CD8 molecule binds MHC class I, so it can inspect the class I display of nearly any cell in the body and, once activated, kill cells displaying its target.
- cd4-t-cell | helper T cell (CD4 T cell) | A T cell whose CD4 molecule binds MHC class II, so it reads the class II display of professional antigen-presenting cells; it coordinates other parts of the response.
- co-receptor | Co-receptor | CD8 or CD4: a molecule on a T cell that binds the same MHC molecule as the T-cell receptor, at a site away from the peptide-binding groove, stabilizing the contact and helping to start signaling. CD8 binds MHC class I and CD4 binds class II, which ties killer T cells to class I and helper T cells to class II.
- antigen-presenting-cell | professional antigen-presenting cell | A cell equipped with MHC class II and costimulatory molecules. Dendritic cells, macrophages and B cells are the main ones, but in practice only dendritic cells reliably activate a naive T cell; macrophages and B cells mostly interact with T cells that are already activated.
- cross-presentation | cross-presentation | The ability of certain dendritic cells to route material they have taken up — for example from a dead tumor cell — onto their own MHC class I molecules, so that killer T cells can be primed against it.
- naive-t-cell | naive T cell | A mature T cell that has not yet met its target. Naive T cells circulate between blood and lymph nodes, sampling dendritic cells as they go.
- high-endothelial-venule | High endothelial venule | A specialized small blood vessel in lymph nodes (and some other lymphoid tissue) where naive lymphocytes leave the blood.
- cd3 | CD3 | The cluster of signaling chains bound to every T-cell receptor, together forming the TCR–CD3 complex. The receptor's antigen-binding chains cannot signal on their own; CD3 relays the activating signal into the cell.
- costimulation | costimulation | The confirming second signal a naive T cell needs for its first activation — chiefly CD28 on the T cell binding B7 molecules on a mature dendritic cell.
- cd28 | CD28 | The main costimulatory receptor on T cells. When it binds B7 alongside recognition, a naive T cell activates instead of becoming anergic.
- b7 | B7 (CD80 and CD86) | Two related molecules on antigen-presenting cells that rise sharply when danger signals mature them, providing the confirming signal to CD28 on T cells.
- anergy | anergy | A lasting unresponsive state induced in a T cell that recognizes its target without costimulation. The cell stays alive but stops responding — a safety mechanism that can also silence T cells able to fight a tumor.
- ctla-4 | CTLA-4 | A receptor that T cells make after activation. A close relative of CD28, it competes for the same B7 molecules but delivers an inhibitory signal: a brake. Covered in Chapter 5.

## Sources
1. Zinkernagel RM, Doherty PC. Restriction of in vitro T cell-mediated cytotoxicity in lymphocytic choriomeningitis within a syngeneic or semiallogeneic system. *Nature* 1974;248:701–702. doi:10.1038/248701a0
2. Townsend AR, Rothbard J, Gotch FM, Bahadur G, Wraith D, McMichael AJ. The epitopes of influenza nucleoprotein recognized by cytotoxic T lymphocytes can be defined with short synthetic peptides. *Cell* 1986;44:959–968. doi:10.1016/0092-8674(86)90019-x
3. Bjorkman PJ, Saper MA, Samraoui B, Bennett WS, Strominger JL, Wiley DC. Structure of the human class I histocompatibility antigen, HLA-A2. *Nature* 1987;329:506–512. doi:10.1038/329506a0
4. Bjorkman PJ, Saper MA, Samraoui B, Bennett WS, Strominger JL, Wiley DC. The foreign antigen binding site and T cell recognition regions of class I histocompatibility antigens. *Nature* 1987;329:512–518. doi:10.1038/329512a0
5. Garboczi DN, Ghosh P, Utz U, Fan QR, Biddison WE, Wiley DC. Structure of the complex between human T-cell receptor, viral peptide and HLA-A2. *Nature* 1996;384:134–141. doi:10.1038/384134a0
6. Rock KL, Reits E, Neefjes J. Present Yourself! By MHC Class I and MHC Class II Molecules. *Trends in Immunology* 2016;37:724–737. doi:10.1016/j.it.2016.08.010
7. Chicz RM, Urban RG, Lane WS, Gorga JC, Stern LJ, Vignali DA, Strominger JL. Predominant naturally processed peptides bound to HLA-DR1 are derived from MHC-related molecules and are heterogeneous in size. *Nature* 1992;358:764–768. doi:10.1038/358764a0
8. Dengjel J, Schoor O, Fischer R, et al. Autophagy promotes MHC class II presentation of peptides from intracellular source proteins. *Proceedings of the National Academy of Sciences USA* 2005;102:7922–7927. doi:10.1073/pnas.0501190102
9. Hill A, Jugovic P, York I, Russ G, Bennink J, Yewdell J, Ploegh H, Johnson D. Herpes simplex virus turns off the TAP to evade host immunity. *Nature* 1995;375:411–415. doi:10.1038/375411a0
10. Barker DJ, Natarajan RHL, Cooper MA, Hopper SJF, Yates AD, Parham P, Marsh SGE, Robinson J. The IPD-IMGT/HLA database: recent developments in sequence submission. *Nucleic Acids Research* 2026;54:D1152–D1158. doi:10.1093/nar/gkaf1218
11. IPD-IMGT/HLA Database. Allele statistics, release 3.65, July 2026 (45,421 HLA alleles; 30,894 class I). European Bioinformatics Institute; https://www.ebi.ac.uk/ipd/imgt/hla/about/statistics/ (accessed October 2026).
12. Suchin EJ, Langmuir PB, Palmer E, Sayegh MH, Wells AD, Turka LA. Quantifying the frequency of alloreactive T cells in vivo: new answers to an old question. *Journal of Immunology* 2001;166:973–981. doi:10.4049/jimmunol.166.2.973
13. Illing PT, Vivian JP, Dudek NL, et al. Immune self-reactivity triggered by drug-modified HLA-peptide repertoire. *Nature* 2012;486:554–558. doi:10.1038/nature11147
14. Mallal S, Phillips E, Carosi G, et al. HLA-B*5701 screening for hypersensitivity to abacavir. *New England Journal of Medicine* 2008;358:568–579. doi:10.1056/NEJMoa0706135
15. Stone JD, Chervin AS, Kranz DM. T-cell receptor binding affinities and kinetics: impact on T-cell activity and specificity. *Immunology* 2009;126:165–176. doi:10.1111/j.1365-2567.2008.03015.x
16. McKeithan TW. Kinetic proofreading in T-cell receptor signal transduction. *Proceedings of the National Academy of Sciences USA* 1995;92:5042–5046. doi:10.1073/pnas.92.11.5042
17. Valitutti S, Müller S, Cella M, Padovan E, Lanzavecchia A. Serial triggering of many T-cell receptors by a few peptide-MHC complexes. *Nature* 1995;375:148–151. doi:10.1038/375148a0
18. Purbhoo MA, Irvine DJ, Huppa JB, Davis MM. T cell killing does not require the formation of a stable mature immunological synapse. *Nature Immunology* 2004;5:524–530. doi:10.1038/ni1058
19. Sallusto F, Cella M, Danieli C, Lanzavecchia A. Dendritic cells use macropinocytosis and the mannose receptor to concentrate macromolecules in the major histocompatibility complex class II compartment: downregulation by cytokines and bacterial products. *Journal of Experimental Medicine* 1995;182:389–400. doi:10.1084/jem.182.2.389
20. Ohl L, Mohaupt M, Czeloth N, et al. CCR7 governs skin dendritic cell migration under inflammatory and steady-state conditions. *Immunity* 2004;21:279–288. doi:10.1016/j.immuni.2004.06.014
21. Bevan MJ. Cross-priming for a secondary cytotoxic response to minor H antigens with H-2 congenic cells which do not cross-react in the cytotoxic assay. *Journal of Experimental Medicine* 1976;143:1283–1288. doi:10.1084/jem.143.5.1283
22. Hildner K, Edelson BT, Purtha WE, et al. Batf3 deficiency reveals a critical role for CD8alpha+ dendritic cells in cytotoxic T cell immunity. *Science* 2008;322:1097–1100. doi:10.1126/science.1164206
23. Roberts EW, Broz ML, Binnewies M, et al. Critical role for CD103+/CD141+ dendritic cells bearing CCR7 for tumor antigen trafficking and priming of T cell immunity in melanoma. *Cancer Cell* 2016;30:324–336. doi:10.1016/j.ccell.2016.06.003
24. Jenkins MK, Moon JJ. The role of naive T cell precursor frequency and recruitment in dictating immune response magnitude. *Journal of Immunology* 2012;188:4135–4140. doi:10.4049/jimmunol.1102661
25. Alanio C, Lemaitre F, Law HKW, Hasan M, Albert ML. Enumeration of human antigen-specific naive CD8+ T cells reveals conserved precursor frequencies. *Blood* 2010;115:3718–3725. doi:10.1182/blood-2009-10-251124
26. Miller MJ, Hejazi AS, Wei SH, Cahalan MD, Parker I. T cell repertoire scanning is promoted by dynamic dendritic cell behavior and random T cell motility in the lymph node. *Proceedings of the National Academy of Sciences USA* 2004;101:998–1003. doi:10.1073/pnas.0306407101
27. Harding FA, McArthur JG, Gross JA, Raulet DH, Allison JP. CD28-mediated signalling co-stimulates murine T cells and prevents induction of anergy in T-cell clones. *Nature* 1992;356:607–609. doi:10.1038/356607a0
28. Curtsinger JM, Mescher MF. Inflammatory cytokines as a third signal for T cell activation. *Current Opinion in Immunology* 2010;22:333–340. doi:10.1016/j.coi.2010.02.013
29. Kuhns MS, Davis MM, Garcia KC. Deconstructing the form and function of the TCR/CD3 complex. *Immunity* 2006;24:133–139. doi:10.1016/j.immuni.2006.01.006
30. Godfrey DI, Uldrich AP, McCluskey J, Rossjohn J, Moody DB. The burgeoning family of unconventional T cells. *Nature Immunology* 2015;16:1114–1123. doi:10.1038/ni.3298
31. Fransen MF, Schoonderwoerd M, Knopf P, et al. Tumor-draining lymph nodes are pivotal in PD-1/PD-L1 checkpoint therapy. *JCI Insight* 2018;3:e124507. doi:10.1172/jci.insight.124507
32. Vrisekoop N, den Braber I, de Boer AB, et al. Sparse production but preferential incorporation of recently produced naive T cells in the human peripheral pool. *Proceedings of the National Academy of Sciences USA* 2008;105:6115–6120. doi:10.1073/pnas.0709713105
33. Mempel TR, Henrickson SE, von Andrian UH. T-cell priming by dendritic cells in lymph nodes occurs in three distinct phases. *Nature* 2004;427:154–159. doi:10.1038/nature02238
34. von Andrian UH, Mempel TR. Homing and cellular traffic in lymph nodes. *Nature Reviews Immunology* 2003;3:867–878. doi:10.1038/nri1222
35. Förster R, Schubel A, Breitfeld D, et al. CCR7 coordinates the primary immune response by establishing functional microenvironments in secondary lymphoid organs. *Cell* 1999;99:23–33. doi:10.1016/s0092-8674(00)80059-8
36. Matloubian M, Lo CG, Cinamon G, et al. Lymphocyte egress from thymus and peripheral lymphoid organs is dependent on S1P receptor 1. *Nature* 2004;427:355–360. doi:10.1038/nature02284
37. Fowell DJ, Kim M. The spatio-temporal control of effector T cell migration. *Nature Reviews Immunology* 2021;21:582–596. doi:10.1038/s41577-021-00507-0
38. Iwata M, Hirakiyama A, Eshima Y, et al. Retinoic acid imprints gut-homing specificity on T cells. *Immunity* 2004;21:527–538. doi:10.1016/j.immuni.2004.08.011
39. Viola A, Lanzavecchia A. T cell activation determined by T cell receptor number and tunable thresholds. *Science* 1996;273:104–106. doi:10.1126/science.273.5271.104
40. Theisen DJ, Davidson JT, Briseño CG, et al. WDFY4 is required for cross-presentation in response to viral and tumor antigens. *Science* 2018;362:694–699. doi:10.1126/science.aat5030
41. MacNabb BW, Tumuluru S, Chen X, et al. Dendritic cells can prime anti-tumor CD8+ T cell responses through major histocompatibility complex cross-dressing. *Immunity* 2022;55:982–997. doi:10.1016/j.immuni.2022.04.016
42. Townsend AR, Gotch FM, Davey J. Cytotoxic T cells recognize fragments of the influenza nucleoprotein. *Cell* 1985;42:457–467. doi:10.1016/0092-8674(85)90103-5
43. Felix NJ, Allen PM. Specificity of T-cell alloreactivity. *Nature Reviews Immunology* 2007;7:942–953. doi:10.1038/nri2200
44. Wooldridge L, Ekeruche-Makinde J, van den Berg HA, et al. A single autoimmune T cell receptor recognizes more than a million different peptides. *Journal of Biological Chemistry* 2012;287:1168–1177. doi:10.1074/jbc.M111.289488
45. Zachary AA, Leffell MS. HLA mismatching strategies for solid organ transplantation – a balancing act. *Frontiers in Immunology* 2016;7:575. doi:10.3389/fimmu.2016.00575
46. Stehlik J, Farr M, Lindblad K, et al. Utility of donor-recipient human leukocyte antigen matching in heart transplantation in the era of extended donor organ preservation: a multi-institutional analysis. *Journal of Heart and Lung Transplantation* 2026 (online ahead of print). doi:10.1016/j.healun.2026.10.026
47. Platt CD, Ma JK, Chalouni C, et al. Mature dendritic cells use endocytic receptors to capture and present antigens. *Proceedings of the National Academy of Sciences USA* 2010;107:4287–4292. doi:10.1073/pnas.0910609107
48. Segura E, Durand M, Amigorena S. Similar antigen cross-presentation capacity and phagocytic functions in all freshly isolated human lymphoid organ-resident dendritic cells. *Journal of Experimental Medicine* 2013;210:1035–1047. doi:10.1084/jem.20121103
49. Liu Y, Janeway CA. Cells that present both specific ligand and costimulatory activity are the most efficient inducers of clonal expansion of normal CD4 T cells. *Proceedings of the National Academy of Sciences USA* 1992;89:3845–3849. doi:10.1073/pnas.89.9.3845
