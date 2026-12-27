---
id: 10-cell-therapy
title: Cell Therapies
subtitle: Medicines that are cells rather than molecules: they multiply inside the patient, kill on contact, and can still be present a decade later.
part: III
reading_time: 24
hero: ch10-hero
hero_stage: focus
---

In August 2011, doctors at the University of Pennsylvania reported the case of a man with chronic lymphocytic leukemia who had run out of treatment options. They had infused about 14 million of his own {{t-cell|T cells}} that had been engineered in a laboratory.

Inside him, the cells multiplied more than a thousandfold and killed the leukemia in his blood and then his bone marrow. Within a month none was detectable, and six months later the engineered cells were still present, carrying their synthetic receptor.[^5]

Every therapy in this guide so far has been a molecule. A {{t-cell-engager|T-cell engager}} such as blinatumomab ([Chapter 9](09-antibodies.html)) works well, but it has to be given continuously: once the infusion stops, the drug is cleared from the blood within hours.

This chapter is about the alternative: instead of sending a molecule to direct the immune system, give the patient T cells rebuilt with a synthetic targeting receptor. Such a product is called a **living drug**, and the phrase is literal. A molecule is cleared at a predictable rate; a cell divides. The number of cells infused is only a starting point: the population keeps growing after the infusion ends, can persist for years, and cannot be recalled. Nearly every strength and danger of the approach follows from the fact that the cells multiply.

## Keep the T cell, change its target

A {{cd8-t-cell|killer T cell}} already does most of what a cancer therapy needs: it finds one abnormal cell among millions, kills it, detaches, kills the next, and divides into a large clone that leaves decades of memory behind. What it lacks, as Chapters 6 and 7 explained, is a reliable way to target a tumor. T cells that could recognize one are scarce and often ineffective: those aimed at unmutated self proteins are often deleted in the {{thymus|thymus}} for being too self-reactive, and those that survive are frequently suppressed. CAR-T therapy keeps the T cell and replaces its targeting.

## An antibody's aim, a T cell's trigger

A T cell's natural {{tcr|T-cell receptor}} recognizes a peptide held in the {{peptide-binding-groove|peptide-binding groove}} of {{mhc-class-i|MHC class I}}, the "shop window" of [Chapter 4](04-presentation.html). {{antibody|Antibodies}} work differently: their variable regions bind intact molecules on a cell's outer surface.

In 1989, as the Interlude noted, Zelig Eshhar's group at the Weizmann Institute fused the variable regions of an antibody onto the chains of a T-cell receptor, so that binding by the antibody part triggered the T cell's own signaling. T cells carrying the hybrid killed cells bearing the antibody's target, and needed no MHC to do it.[^1] The group called them T-bodies. Today the molecule is called a {{chimeric-antigen-receptor|chimeric antigen receptor}}, or CAR — chimeric because it joins parts of different proteins: an antibody's binding region and T-cell signaling chains. A T cell carrying one is a {{car-t|CAR-T cell}}.

A CAR is a single protein chain that spans the T cell's membrane, with three functional parts:

- **The binding domain, outside.** An antibody's two variable regions, from its heavy and light chains, joined by a short flexible linker into one protein chain called a {{scfv|single-chain variable fragment}} (scFv). It determines what the cell attacks.
- **The hinge and the transmembrane domain.** The hinge is a short stalk that sets how far the scFv reaches from the cell surface; the transmembrane domain crosses the membrane and anchors the receptor in it.
- **The signaling domains, inside.** They pass the signal into the cell. Getting this part right took a decade.

### The decade of failure, and the fix

The first CARs carried a single signaling domain: {{cd3-zeta|CD3ζ}} (CD3 zeta), a chain of the natural T-cell receptor's CD3 complex that signals that the receptor has bound its target. That is signal 1 from Chapter 4, and on its own it was not enough. The cells killed in a dish, but after being infused by the billion they faded: in an ovarian cancer trial of a single-signal CAR, reported in 2006, they were abundant in the blood for two days and barely detectable a month later, and no patient's tumor shrank.[^2] In the terms of Chapter 4's two-factor authentication, the cells had a password but no second factor.

In 2002 and 2004, two groups built the second factor into the receptor itself by adding a {{costimulation|costimulatory domain}}: one used the intracellular signaling domain of CD28, the classic costimulatory receptor, the other that of 4-1BB, another costimulatory receptor on T cells. Cells carrying these domains killed, and also multiplied and survived far better.[^3][^4] These are **second-generation** CARs: both signals in one molecule, from a single binding event. Every CAR-T product approved today is second generation.

In natural costimulation, signal 2 comes from a *different* cell that has independently judged the situation dangerous, and it governs a naive T cell's first activation in the lymph node (Chapter 4); an activated killer T cell needs no second signal to kill. A CAR carries both signals in one receptor, so the built-in signal 2 mainly buys survival and multiplication, and the cell expands against anything carrying its target with no independent check to restrain it.

:::key-idea
A chimeric antigen receptor joins an antibody's variable regions, as an scFv, to a T cell's activating signal (CD3ζ) and its costimulatory signal, all in one molecule. Building signal 2 into the receptor turned a laboratory curiosity into a medicine, at the cost of removing the independent check.
:::

:::figure ch10-build-a-car
title: One signal, or two
goal: After using this, the reader sees that a CAR whose tail carries only signal 1 kills on contact, does not divide, and fades, while a tail carrying signal 1 plus signal 2 kills and then divides and survives — the single change that made CAR-T therapy work in patients.
kind: explorer
stage: focus
spec: |
  ONE IDEA: what the signaling tail does. Two views of one encounter: one receptor in the membrane, and the whole cell that carries it. Stage tag "Illustrative" at the top right; "Time compressed" joins it when a run starts and leaves when the tail is changed.

  THE RECEPTOR, UP CLOSE (left). A framed window on the T cell's membrane, a plain three-band ribbon in the T cell's blue: outside the cell above, pale; inside the T cell below, pale blue. One chimeric antigen receptor crosses it, a single chain from top to bottom, its parts named beside the window:
    - scFv, "antibody binding domain": two antibody variable domains side by side, VL pale sand and VH ochre, joined by a flexible linker looped beneath them, with an orange binding pocket on top;
    - hinge: a bent slate-grey strand going on from VH;
    - transmembrane domain: one slate-grey helix through the membrane;
    - costimulatory domain, next to the membrane: CD28 as two teal lobes or 4-1BB as three. The shape says which domain it is; the teal says that both do the same job;
    - CD3ζ, "activating": a dark blue tail with three orange bands, its ITAMs (activating sites). Without a costimulatory domain it sits directly under the membrane.

  CONTROLS. A three-way choice, "Which signaling domains?": CD3ζ only · CD28 + CD3ζ (at the start) · 4-1BB + CD3ζ. The same choice by hand: under the window a bench, "Tail domains", holds CD28 and 4-1BB, to drag, click or move by keyboard into or out of the tail; a dashed outline marks the place of the one in use. A drag by touch opens a loupe, so the finger does not hide the tail. A domain dropped outside the cell is refused: "Signaling domains act inside the T cell, not outside". One button, "Meet a target cell".

  THE WHOLE CELL (right). At rest, one blue CAR-T cell with a dark nucleus, green granules and eight CARs round it, "armed with this CAR".

  THE RUN (about 4 s):
    1. the cancer cell's mauve membrane comes down into the window and its surface antigen, a lilac protein on a stalk, seats in the scFv's pocket, "direct, no MHC"; MHC class I hangs beside it, pale, "ignored". On the right the target docks on the CAR-T cell, whose granules move to the contact;
    2. two gold phosphates appear on each ITAM, and a bracket and arrow lead from CD3ζ to a plus disc, "Signal 1, activate"; an arrow leads from the costimulatory domain to a second plus disc, "Signal 2, divide, and survive". Without that domain an empty dashed ring reads "No signal 2";
    3. the target dies by apoptosis, "Target killed", and the CAR-T cell detaches intact;
    4. with signal 2 the cell divides, "Hours later", into two daughters that both carry the CAR: "Divides, keeps killing". Without it one cell stays, pale and without granules: "Kills, does not divide, fades".

  READOUTS, under the whole cell, from the first run on:
    - "Kills on first contact", a five-segment meter, full for all three tails;
    - "Number of CAR-T cells over weeks", a curve from "Contact" to "Weeks later", without numbers. CD3ζ only sinks from the start ("never divides"); CD28 "peaks early, falls sooner"; 4-1BB "rises later, lasts longer". All start at the same height.
  The last run with a different tail stays as a dashed curve, named at its end ("CD28, last run"). Changing the tail returns both views to rest and leaves the last run's meter and curve in dashes.
  A line of text under the controls after the first run: "First-generation CARs carried only signal 1 (such as CD3ζ alone), without signal 2."
  Hover, tap or keyboard names each part.

  WRONG to show: the CAR binding a peptide held by MHC; MHC as a requirement anywhere; the costimulatory domain outside the cell; a first-generation CAR containing CD28; signal 2 arriving from a second cell (here it comes from the CAR's own tail).
  SIMPLIFICATIONS: one receptor in the window instead of thousands; no ZAP-70/LAT cascade; no receptor clustering; killing compressed into one beat.
  LAYOUTS: desktop, the window on the left with its bench below, the whole cell on the right with the readouts below. Tablet, the window and bench above, the whole cell and the readouts side by side below. Phone, one column: window, bench, whole cell, meter, curve; the plus discs stand to the right of the window, one line each naming domain and signal ("CD28 · Signal 2"), and the controls take the full width. Tablet and phone shorten the words at the curve's end to "falls sooner" and "lasts longer".
  REDUCED MOTION: a run lands at once on its result.
alt: A chimeric antigen receptor stands in a T cell's membrane: an antibody-derived binding domain (scFv) outside, a hinge, a transmembrane domain, and signaling domains inside the cell. The reader chooses the signaling domains, then sends in a cancer cell, whose surface antigen binds the scFv directly, without MHC. Every version kills this first target. With CD3ζ alone (signal 1) the T cell does not divide and fades, and a curve of cell numbers only sinks over the following weeks; with a costimulatory domain added (signal 2) it divides into two cells that both carry the receptor and keep killing, and the curve peaks early and falls sooner with CD28, or rises later and lasts longer with 4-1BB.
:::

:::deep-dive The generations, and why "more" stopped helping
**First generation (from the early 1990s):** an scFv plus a single signaling domain, from CD3ζ or the closely related γ chain of an Fc receptor. Potent in a dish but clinically inert, because the cells did not persist.[^2]

**Second generation (2002–2004 onward):** one costimulatory domain plus CD3ζ.[^3][^4] The two domains in approved use behave differently. CD28 drives fast, steep expansion and strong early killing; the CD28 products for B-cell cancers (axicabtagene ciloleucel, or axi-cel, and brexucabtagene autoleucel) tend to produce higher peaks and more early toxicity. 4-1BB signaling is weaker but keeps cells alive: 4-1BB products such as tisagenlecleucel (tisa-cel) and lisocabtagene maraleucel (liso-cel) expand more slowly and persist longer, sometimes for years. Neither is globally better; the choice interacts with the disease, the dose, and how much target the tumor displays.

**Third generation:** two costimulatory domains plus CD3ζ. Adding more signaling has not reliably produced better outcomes, and no third-generation product is broadly approved.

**Fourth generation ("armored" CARs):** a second-generation CAR plus an extra gene, usually for a {{cytokine|cytokine}} that the cell secretes, in some designs only when it binds its target. These are promising but still unproven, and the secreted cytokine adds toxicity risk.

Two smaller design details also change outcomes. The **hinge and transmembrane domain** set the geometry of the contact between the two cells; swapping them changes how much target a CAR needs before it activates the cell. The **scFv's {{affinity|affinity}}** matters in a counterintuitive way: an scFv that binds too tightly can exhaust the cell and make it less able to detach and kill again. Obecabtagene autoleucel, approved in the US in November 2024 for adults with relapsed or refractory (no longer responding to treatment) B-cell acute lymphoblastic leukemia, was built on that premise, with a deliberately *intermediate*-affinity scFv and a fast dissociation rate (the off-rate of [Chapter 1](01-cells.html)), meant to let the cell disengage, rest and persist. In its pivotal trial 77% of patients went into remission, with severe cytokine release syndrome (a body-wide inflammatory reaction to cytokines released as the cells activate) in 2.4% and severe neurotoxicity (side effects affecting the brain, such as confusion or seizures) in 7.1%.[^20] These rates are low for this disease, though they come from a separate trial in different patients, not a head-to-head comparison.
:::

## Seeing without the shop window

A killer T cell's own receptor sees only peptides displayed on {{mhc|MHC}} class I molecules, so one of the commonest ways for a tumor to escape ([Chapter 7](07-escape.html)) is to stop displaying class I. **A CAR is unaffected by this.** It binds the outside of the target cell directly, as an antibody does. In the {{cancer-immunity-cycle|cancer-immunity cycle}} of [Chapter 7](07-escape.html), engineered T cells supply ready-made killers — making release, presentation and priming unnecessary — and CAR-T cells also replace class I recognition, though they must still reach the tumor, get in and kill.

Binding the cell surface directly also sets a hard limit. Most of a cell's proteins never reach its surface (a few thousand out of just under twenty thousand do), so mutated transcription factors, fusion proteins and most other proteins that drive cancer are invisible to a CAR. The target must also be *shared* across the tumor and *expendable* everywhere else, because the cell attacks it wherever it finds it.

For B-cell cancers, such a target already existed: **{{cd19|CD19}}**, a protein on nearly every B cell, healthy or malignant. Attacking it destroys the patient's entire B-cell population, a loss patients can survive (the antibodies those B cells would have made can be replaced with regular infusions of donor antibody; see "Toxicity"). The field therefore began with B-cell cancers.

## Three weeks at best

A CAR-T product is made from the patient's own cells, for that patient alone (an {{autologous|autologous}} therapy). Treatment starts with {{leukapheresis|leukapheresis}}: blood is run through a machine that keeps the white cells and returns the rest. At a manufacturing facility the T cells are activated so they begin dividing, because a resting T cell will not take up a new gene. A {{viral-vector|viral vector}}, a disabled virus that cannot replicate, then carries the CAR gene into them and inserts it into their DNA ({{transduction|transduction}}). The cells are grown to hundreds of millions, tested, frozen and flown back.

A few days before the infusion the patient receives {{lymphodepletion|lymphodepleting}} chemotherapy, which kills most of their existing lymphocytes to make room. The infusion itself takes minutes. For an adult it delivers tens of millions to a few hundred million CAR-carrying cells, depending on the product.[^45][^46]

The manufacturing time matters, because people with {{refractory|refractory}} leukemia (no longer responding to treatment) may not have long. Three weeks from blood draw to infusion is fast. Measured "vein-to-vein" times are longer and vary by product, with medians of 31 days for axi-cel (axicabtagene ciloleucel), 36 for liso-cel (lisocabtagene maraleucel) and 48 for tisa-cel (tisagenlecleucel), three approved products. Shipping and hospital scheduling add days, and so can a batch that has to be remade or bridging treatment, given to hold the cancer back during the wait.[^30] Made-to-order manufacturing is also expensive. In one 2026 analysis, US list prices at launch ranged from $373,000 to $475,000 and had risen to roughly $462,000–$594,000 by 2025, not counting the hospital care around the infusion.[^36]

:::figure ch10-journey
title: Vein to vein
goal: After using this, the reader understands that CAR-T is a manufacturing process wrapped around one person — as little as three weeks from blood draw to infusion, typically four to seven — and that the drug's real expansion happens inside the patient, not in the factory.
kind: stepper
stage: focus
spec: |
  ONE idea: the timeline, and where the expansion actually happens.

  SHARED CODE. `ctx.ui.stepper` drives the steps, in five phases (Collect, Manufacture, Prepare, Infuse, Inside the body); `shared/chart.js` supplies the chart of steps 8 and 9, `F.clock` the day counter. Stamps at top right: "Illustrative", joined by "Time compressed" when step 9 passes day 28.

  LAYOUT. A cream plate with a persistent header and one open scene below it, replaced at each step. The header holds the DAY COUNTER at top left and a rail with three lanes — Home, Hospital, Facility — over a day axis from −21 to 28. The route runs along the lanes: hospital, down to the facility, back up to the hospital by day −5, home from day 14, and one hospital visit on day 28 marked "Response check". A plane marks each shipping leg. The part already traveled is blue, the current stage solid blue under a black pointer, the rest outlined; the current lane's name is darker. A standing note under the title, outside the plate, reads: "This example is a fast one. Measured medians run from about a month to seven weeks, depending on the product." A source line beneath it credits the medians and says the day-by-day rail is an illustrative example, not measured data.

  PARTS, the same in every step. T cells blue: CD8 deeper, often with green granules, CD4 paler. CAR: a two-lobed orange head on a short slate stalk. CD19: a lavender knob, on normal B cells (ochre, with orange Y-shaped receptors) and on the cancer cell (violet). In steps 3 and 4, T cells without the CAR are drawn paler. The product is one kind of bag throughout: mixed colored grains when collected; blue, with a label, when it holds CAR-T cells; a snowflake when frozen. Chemotherapy is gold.

  1. Day −21, hospital — leukapheresis. A patient in profile in a reclining chair, joined by two tubes to the apheresis machine: whole blood out, red cells and plasma returned in the darker tube. White cells run to a hanging bag. A round enlargement shows the bag is a MIXTURE: CD8 and CD4 T cells, a B cell, an NK cell, a monocyte.
  2. Day −20, facility — the cold shipping box, cut open, with the bag between two ice packs. An arrow carries the T cells on; the other cells branch off, faded. The T cells, enlarged, are held by grey-brown beads studded with antibodies; one is dividing.
  3. Day −18, facility — gene transfer. One large T cell. The viral vector, a grey sphere with slate spikes ("disabled virus; carries the CAR gene, cannot copy itself"), sits at its surface; the capsid with the orange gene heads for the nucleus, where the gene lies spliced into the DNA between two pairs of strokes. CARs stand on the surface. At the side two neighbors, one with the CAR and one without: not every cell takes the gene in.
  4. Days −17 to −6, facility — a culture bag on a rocking tray, 6 of its 12 cells carrying the CAR (5 of 10 on the phone), one of them dividing. A log-scale bar fills from millions to hundreds of millions. The batch is frozen first; a dashed arrow marked "Sample" leads to four release tests, each with a green check: sterile, this patient's cells, enough carry the CAR, kills its target.
  5. Days −6 to −3, hospital — "1 · Stored first": the frozen bag in a cold-storage vessel, cut open, with a green check. "Only then" an arrow to "2 · Chemotherapy": bags of fludarabine and cyclophosphamide draining through one line into a vessel of the patient's bloodstream, where most white cells are dying and a few survive. (Centers generally confirm the product is on site before starting lymphodepletion, so a patient is not given this chemotherapy without cells to follow.)
  6. Days −2 to −1, hospital — the same scene, paused: the product still frozen, the two chemotherapy bags empty and their line capped, the dying cells gone, the last few drug particles fading from the blood.
  7. Day 0, hospital — the bag in a 37 °C water bath, then on a stand, running into the arm of the patient in the same chair: one small bag, 10–100 mL, over a few minutes. Quiet on purpose.
  8. Days 1 to 14 — the drug makes itself. This is the center of the story. At left (above on the phone), a patch of bone marrow edged with bone: a CAR-T cell grips a cancer cell, one CAR–CD19 contact ringed, with a green plus for the activating signal; the cancer cell's MHC (tan) stands by, unused; another CAR-T cell waits, one divides, and a killed cancer cell breaks up. At right (below), a log-scale chart against the day-0 level: CAR-T cells in blood (dark blue, dots) rise a hundredfold or more and peak between days 7 and 14, while the cancer (dark violet, squares) falls. A shaded band with a thermometer marks fever, days 1–7. The curves draw themselves only when the step is reached. The chart says it is illustrative, not patient data.
  9. Day 28 and beyond — the same marrow, months to years later: two pale, waning CAR-T cells among returning B cells. The chart's axis breaks just after the response check on day 28 and from there runs in compressed time to year 3. The CAR-T line is dashed from there and fades to a trace; the cancer line drops below detection; the B-cell line (ochre, triangles) lies below detection for months and then climbs back toward its baseline. The chart says that it shows a lasting remission, achieved by a minority.

  CONTROLS: Previous / Next / Play, keyboard arrows, swipe on touch screens, name cards on the main cells and objects, and one toggle, "What can go wrong", off by default. It acts on two steps, in amber. Step 4: only 1 cell of 12 (1 of 10 on the phone) carries the CAR, the count stops short of its target, the test "Enough carry the CAR" reads "too few", and two notes appear: "Manufacturing can fail, or fall short of the intended dose." and "Patients can deteriorate while they wait, so bridging treatment is often given." Step 5: "This chemotherapy itself causes low blood counts and infection risk."
  WRONG to show: the day counter moving backwards as the steps advance; the product arriving after lymphodepletion has begun; B cells permanently absent.
  MOBILE: the same header, with short lane names, and one scene per step stacked vertically; the chart takes the full width.
steps:
  1. Day −21. Blood is drawn from a vein and run through a machine that collects white cells and returns the rest. This is leukapheresis, and it usually takes three to four hours. The result is a bag of mixed white cells, the starting material.
  2. Day −20. The bag travels cold to a manufacturing facility that may be on another continent. T cells are separated out and activated with artificial stimulation, because resting T cells resist gene uptake, whereas activated ones take up a new gene.
  3. Day −18. Transduction: the viral vector delivers the CAR gene, which integrates permanently into the T cells' DNA, so every daughter cell inherits it.
  4. Days −17 to −6. The cells are expanded to hundreds of millions and frozen; before release, samples are tested for sterility, identity (that they are this patient's cells), the fraction carrying the CAR, and killing. A small percentage of batches never pass.
  5. Days −6 to −3. The frozen cells are flown back and stored at the hospital. Usually only after they arrive does the patient start lymphodepleting chemotherapy, typically fludarabine and cyclophosphamide.
  6. Days −2 to −1. A short pause lets the chemotherapy clear from the body, so it will not harm the cells about to be infused.
  7. Day 0. The bag is thawed at the bedside and infused over a few minutes, a brief and undramatic procedure.
  8. Days 1 to 14. Inside the patient, the CAR-T cells find their target and multiply a hundredfold or more, peaking around days 7 to 14 as the tumor shrinks. Most patients develop a fever in the first week. It shows the cells are active but does not measure how well the treatment will work.
  9. Day 28 and beyond. Response is assessed at about a month; lasting remission belongs to a minority of patients. In some patients the engineered cells stay detectable for years. In CD19-targeted therapy, normal B cells are usually gone for months while active CAR-T cells remain; in most patients they eventually grow back as activity fades, and remission can outlast their absence.
alt: A nine-step timeline of CAR-T treatment, with a day counter and a rail showing whether the story is at the hospital, the manufacturing facility or home. White cells are drawn from a patient's blood, as little as three weeks and typically four to seven weeks before treatment; at the facility the T cells are activated, given the CAR gene by a viral vector, multiplied, frozen and tested. Back at the hospital the frozen bag is stored first, then chemotherapy thins the patient's own white cells to make room, and the thawed cells are infused from one small bag. The last two steps look inside the bone marrow, beside a chart: the CAR-T cells kill cancer cells and multiply a hundredfold or more in the first two weeks. In the example shown, a lasting remission that only a minority of patients reach, the cancer falls below detection, and the CAR-T cells fade over months to years as normal B cells return.
:::

:::deep-dive Three things about the process that surprise people
**The gene transfer is permanent.** Most approved products use a {{lentiviral-vector|lentiviral vector}}, built from a disabled HIV; axicabtagene ciloleucel (axi-cel) and brexucabtagene autoleucel use a gammaretroviral vector.[^44] Both kinds integrate the CAR gene into the cell's chromosomes, so it becomes part of that T cell's genome and of every cell it produces, which is why the secondary-cancer question later in this chapter is taken seriously.

**The chemotherapy before the infusion is not there to treat the cancer.** Depleting lymphocytes helps because the body makes the lymphocyte survival cytokines IL-7 and IL-15 at a roughly fixed rate, so with far fewer lymphocytes competing, the infused cells get a much larger share; suppressive cells, including {{regulatory-t-cell|regulatory T cells}}, are temporarily depleted too. Without this step the engineered cells expand poorly. Lymphodepletion also causes much of the early toxicity, particularly the low blood counts.

**The dose does not fix the outcome.** The infused cells only set the starting size of a population that grows by two or three orders of magnitude, peaks in the second week, and may then persist for years.[^11] How far it grows depends on the patient, the tumor burden, the receptor's design and the fitness of the collected T cells, which partly reflects how much chemotherapy the patient has already had. Two people given identical products can have very different outcomes.
:::

## What the trials show

Three diseases account for most of the evidence, largely in patients for whom doctors had little left to offer.

| Disease | Target | What the trial showed |
|---|---|---|
| B-cell leukemia in children and young adults, relapsed or refractory — tisagenlecleucel, "tisa-cel" (Kymriah) | CD19 | About 8 in 10 in remission within three months, all of them with no leukemia detectable even by sensitive tests; 76% alive at one year.[^7] |
| Aggressive large B-cell lymphoma — axicabtagene ciloleucel, "axi-cel" (Yescarta) | CD19 | About 8 in 10 responded, nearly 6 in 10 completely; five years on, 31% still in response and 43% alive.[^8] Used after a failed first treatment, in place of the standard route of more chemotherapy and then a stem-cell transplant, it raised four-year survival to 54.6% from 46.0%.[^9] |
| Myeloma, resistant to standard drugs — ciltacabtagene autoleucel, "cilta-cel" (Carvykti; idecabtagene vicleucel is the other BCMA-targeted CAR-T product approved in the US) | {{bcma|BCMA}} (a surface protein on plasma cells and myeloma cells) | With cilta-cel, at one year, 76% alive with no sign of the cancer growing, against 49% on standard treatment.[^10] |

Approved uses have also grown: liso-cel gained marginal zone lymphoma, a slow-growing lymphoma, in December 2025,[^32] and in February 2026 a restriction on axi-cel's label that had excluded patients with lymphoma that starts in the brain (primary central nervous system lymphoma) was removed.[^33]

In 2022, Penn reported on two of its first leukemia patients, treated in 2010; one was the man whose case opens this chapter. Both were still in remission ten years later, with CAR-T cells still in their blood. By then these were mostly CD4 helper cells that had taken up killing, which helper cells rarely do ([Chapter 5](05-t-cells.html)).[^11]

:::key-idea
Response rates for CAR-T in refractory {{blood-cancer|blood cancers}} are among the highest in oncology, but response is not cure. In the trial with the longest follow-up, roughly 60% of the lymphoma patients who responded had relapsed or lost the response by five years,[^8] and most myeloma patients relapse. What the therapy offers is a long, treatment-free remission for a minority of patients who had no other route to one.
:::

## Toxicity

The main toxicities come from the same activity that makes the therapy work.

**{{crs|Cytokine release syndrome}}.** As the CAR-T cells find their targets and multiply, most patients develop a fever, usually in the first week; in worse cases blood pressure falls, oxygen drops and organs begin to fail. Severe cases run from about 1% to 11% with the approved adult products,[^8][^10][^20] and were far more common in the pivotal pediatric trial, whose patients carried far more disease and were graded on a stricter scale.[^7] The fever does not measure success: patients who never develop one can still have complete remissions, and in a lymphodepleted patient fever can also be the first sign of infection.

The central cytokine is **{{il-6|IL-6}}**, and most of it does not come from the engineered cells. In mice, the CAR-T cells trigger the reaction, and the host's own {{macrophage|macrophages}} secrete the IL-6 and other cytokines that cause the illness; human data are consistent with this.[^12]

The first evidence that this reaction could be interrupted came in 2012, with the first child to receive the Penn team's CAR-T cells. Emily Whitehead was six, her leukemia had relapsed twice, and days after her April 2012 infusion she was in intensive care with failing organs and an extremely high IL-6 level. Carl June of the Penn team, whose own daughter was being treated for juvenile arthritis, knew of an antibody in the hospital pharmacy for rheumatology patients: **tocilizumab**, which binds the IL-6 receptor and so blocks IL-6 signaling. The team gave it, along with a second cytokine blocker. Her fever broke within hours, and the drug did not stop the CAR-T cells working: she went into remission, and ten years later her doctors said publicly that they believed she was cured.[^6][^37] Blocking the IL-6 receptor is now the standard first treatment. (Tocilizumab was later used in COVID-19: in a randomized trial of more than 4,000 people hospitalized with the disease, short of oxygen and with signs of runaway inflammation, it cut deaths within four weeks from 35% to 31%.[^43])

:::figure ch10-crs
title: Blocking the fever, not the therapy
goal: After playing with this, the reader understands that the fever of cytokine release syndrome is made by the patient's own macrophages responding to CAR-T activity — which is why blocking the IL-6 receptor can break the fever without switching off the therapy.
kind: simulation
stage: focus
caption: Illustrative model, not to scale; molecules are enlarged for visibility. In mice, CAR-T cells trigger cytokine release syndrome (CRS) while the host's own macrophages and monocytes (circulating white blood cells that can become macrophages) supply most of the IL-6 (human data are consistent with this). CRS involves more than fever and can lower blood pressure and oxygen in severe cases. The IL-6 panel is normalized to the untreated high-burden peak. In patients, free IL-6 can surge orders of magnitude above a nonzero baseline and rises transiently — often several-fold — after tocilizumab blocks receptor-mediated clearance (removal of IL-6 through its receptor). Most body cells, including those lining blood vessels, lack membrane-bound IL-6Rα (the IL-6 receptor's binding subunit, found mainly on liver cells and some white blood cells). Instead, they respond through soluble (free-floating) IL-6R pairing with gp130, a membrane signaling subunit (*trans*-signaling). The figure draws the membrane-bound form on all five body cells: IL-6R in brown, gp130 in grey. Tocilizumab blocks both membrane-bound and soluble IL-6R, not gp130. In the clinic, fever first triggers testing for infection, mild (grade 1) CRS is often observed before dosing, and fever settles over hours to days (non-IL-6 cytokines can blunt the response). The 0.3-day drop to the 37.0 °C baseline and the absence of visible live cancer cells at day 14 are illustrative, and patients without a fever can still enter remission. Corticosteroids (steroid drugs that broadly suppress immune cells, including CAR-T cells) also settle CRS, so they are reserved for severe or refractory CRS. They are used first for neurotoxicity alone, which responds poorly to IL-6-receptor blockade (with tocilizumab added if CRS also occurs).
spec: |
  ONE idea: the fever comes from the host's macrophages, so it can be blocked without blocking the treatment.

  SCENE — one framed panel, three rooms, one signal handed from cell to cell:
    - Bone marrow (top). A CAR-T cell (blue, amber CARs) grips a cancer cell (violet, lilac antigens); a ring marks the contact, a plus disc the CAR's signal. Its cytokines drift to the patient's macrophage (orange, ruffled): IFN-γ as pale blue pairs, TNF as single darker blue grains. IFN-γ sits in the macrophage's own receptors, each with a plus disc under it, and the macrophage swells and deepens in color. Behind them, smaller and paler: cancer cells, CAR-T cells (one dividing), shrunken dying cancer cells, two more macrophages.
    - Blood (middle), under a vessel wall of flat cells with open gaps. IL-6 (orange-red four-helix bundles, the macrophage's hue) comes through the gaps and fills the room in proportion to the free IL-6 curve. A few faint red cells.
    - Body cells (bottom), a row side by side, one IL-6 receptor on each of five: IL-6R, the shorter brown chain, and gp130, the taller grey one. With IL-6 held between the chains the plus disc inside the cell is on; empty or blocked, it is a dashed circle.
  Tocilizumab: a gold antibody with a dark hinge, one arm on the brown chain of each receptor, the grey chain left free. A bent arrow shows IL-6 turned away.

  PLOTS — three on one axis, days 0–14: CAR-T in blood (log fold, blue, round marker), free IL-6 (relative; 1 = untreated high-burden peak; orange, square marker), temperature (°C, dark brown, diamond marker; dashed line at 38 °C, fever range shaded). CAR-T starts to rise at day 2 and IL-6 at day 3 ("1 day later"); IL-6 peaks alongside CAR-T, never after it. A gold vertical line marks the dose. Dashed grey curves give the comparison: high burden behind an untreated low run, no drug behind a treated run.

  LAYOUT. Desktop: panel left, plots right. Tablet and phone: panel above, plots below. On the phone the CAR-T and cancer cells stand above the macrophage, so the signal runs straight down, and a line under the panel gives the receptor count. Day and headline top left; stamps "Illustrative", "Not to scale", "Time compressed" top right. Tapping a part opens its name card.

  CONTROLS: Play/Pause; Replay from day 0; "Low | High tumor burden"; "Do nothing | Block the IL-6 receptor at fever (tocilizumab)". The dose goes in when temperature reaches 38 °C (day 4.5 high, day 6.8 low), or at once if fever has begun; chosen after the IL-6 peak, it restarts the run.

  STATES:
    - Opens on day 9, high burden, untreated: 4 of 5 receptors bound and signaling, 39.4 °C. The first Play starts from day 0.
    - Day 0: CAR-T cells patrol, macrophages are small and pale, no cytokines, receptors empty.
    - Low burden, day 9: fewer cancer and CAR-T cells, less IL-6, 1 of 5 receptors bound, 38.2 °C.
    - Blocked: 5 of 5 receptors capped, all signals off, temperature back to 37 °C within 0.3 day. The marrow and the CAR-T curve are the same as without the drug; free IL-6 stands a little higher.
    - Day 14: no live cancer cells, a few resting CAR-T cells, pale macrophages, a trace of IL-6, 37 °C.

  WRONG to show: CAR-T cells as the main source of IL-6; the fever beginning before the CAR-T cells expand; IL-6 peaking after the CAR-T peak; tocilizumab killing CAR-T cells, or binding gp130 or IL-6 itself (it blocks IL-6R); bigger fever implying better outcome.
alt: An interactive simulation of cytokine release syndrome from day 0 to day 14. In the bone marrow, CAR-T cells kill cancer cells and release the cytokines IFN-γ and TNF, which activate the patient's own macrophages; the macrophages release IL-6, which passes through gaps in the vessel wall into the blood below and binds IL-6 receptors on a row of five body cells, switching on a signal inside each cell whose receptor holds it. Three plots follow CAR-T cells in the blood, free IL-6 (which starts to rise one day after them) and temperature, which passes the 38 °C fever line. The reader can switch from a high to a low tumor burden, which gives less IL-6 and only a mild fever, and can block the receptors with the antibody tocilizumab: it caps them, the signals go off and temperature returns to 37 °C, while macrophages keep releasing IL-6 and CAR-T cells keep expanding and killing.
:::

**Neurotoxicity.** Days after the fever, some patients become confused, lose the ability to write or find words, and in severe cases have seizures or, rarely, fatal brain swelling. This is {{icans|immune effector cell-associated neurotoxicity syndrome}} (ICANS), and how often it happens depends strongly on the product: neurological events affected 64% of patients given axi-cel and 40% of the children given tisa-cel, and were severe in roughly 7% to 30% across the approved products.[^7][^8][^20] It is usually fully reversible, and unlike cytokine release syndrome it responds poorly to IL-6 blockade, so {{corticosteroid|corticosteroids}}, steroid drugs that broadly suppress inflammation and immune cells, are used instead.

**Low blood counts and infections.** The most *common* severe toxicity is prolonged low blood counts (cytopenias): neutrophils, red cells and platelets can stay low for months. The bone marrow has already been depleted by earlier treatment and by the lymphodepleting chemotherapy, and the inflammation that follows the infusion slows its recovery.[^47] Across nearly 8,000 treated patients, infection caused more than half of all deaths that were not from the cancer returning.[^13]

**Missing B cells.** CD19 is expressed on every B cell, so successful CD19 CAR-T therapy destroys the healthy ones along with the cancer: **{{on-target-off-tumor|on-target, off-tumor}}** toxicity, the drug working as designed on the wrong cell. Many patients then need regular infusions of donor antibodies, though not all do: the long-lived {{plasma-cell|plasma cells}} that secrete most of the body's circulating antibody stopped expressing CD19 long ago and survive.[^40] The B cells often return later, and the remission lasts anyway.[^8] Losing B cells is survivable because their main product, antibody, can be replaced by infusion; an on-target attack on a vital organ such as the heart or lung has no such remedy.

**A rare second cancer.** Since April 2024 the FDA has required the CAR-T products approved in the US to carry a boxed warning about secondary T-cell cancers: 22 reported cases against more than 27,000 doses given, with the CAR gene inside the malignant cells in three.[^14] Integrating a gene into a chromosome at a semi-random position carries a theoretical risk of disrupting a growth-control gene; in those three cases, the vector insertion plausibly contributed.[^14] The risk looks very small, and smaller than the diseases being treated, but it is why patients are monitored for life.

Because engineered cells cannot be recalled once infused, some experimental products carry a **safety switch** (also called a suicide gene), an added gene that, once a second drug is given, drives the engineered cells into {{apoptosis|apoptosis}} (programmed cell death) within hours.[^22]

:::clinic
For years, CAR-T came with heavy logistical restrictions in the US: certified centers only, a stocked supply of tocilizumab on site, and a requirement that patients stay within two hours of the hospital for four weeks and not drive for eight. In June 2025 the FDA removed the formal risk-management program for the approved CD19 and BCMA products and relaxed the guidance, cutting the proximity and driving restrictions to about two weeks, on the grounds that the field now knows how to manage these toxicities and that the restrictions were themselves a barrier to access.[^33] The toxicities have not changed; confidence in handling them has.


:::

:::deep-dive The secondary cancer question
The warning covers all approved CD19- and BCMA-directed CAR-T products. The 22 cases of T-cell malignancy were those reported to the FDA by the end of 2023, and the more than 27,000 doses were those given in the US since 2017. In the three cases where sequencing found the CAR gene inside the malignant cells, the vector insertion plausibly contributed. Of the cases with enough data to judge, all appeared within two years of treatment, about half within one.[^14]

A causal link in some cases is biologically plausible: integrating a gene into a chromosome at a semi-random position has always carried a theoretical risk of disrupting a growth-control gene, and these three cases are the first direct hint of it among the approved products.

The risk is also hard to attribute. Patients who receive CAR-T have typically had years of chemotherapy and radiation, both of which cause second cancers. A single-center review of 724 patients found one secondary T-cell lymphoma, and detailed molecular work found no evidence of vector involvement: the lymphoma carried Epstein–Barr virus and arose from a pre-existing abnormal clone in the patient's own blood.[^15] Disentangling these causes takes long registries, not single cases. The current approach, lifelong monitoring with no change to who is treated, is a reasonable reading of weak evidence, and it may change in either direction.
:::

## Why solid tumors have been so much harder

CD19 CAR-T cells were approved in 2017. The first CAR-T approval anywhere for a {{solid-tumor|solid tumor}} came nearly a decade later, in June 2026, in China.[^35] The gap is not for lack of effort, and the stakes are high: solid tumors cause about nine in ten cancer deaths.[^38] Two obstacles compound, and the first is decisive.

**1. Solid tumors have almost no equivalent of CD19.** The approach needs a surface protein on nearly every tumor cell and on no tissue the body cannot do without. For the common carcinomas no such protein exists: HER2, EGFR, mesothelin, GD2 and claudin-18.2 (a protein on stomach-lining cells and many stomach cancers) all appear somewhere in normal tissue. In a 2010 case report, a patient given ten billion HER2-targeted CAR-T cells went into respiratory failure within fifteen minutes and died five days later; the investigators suspected that the cells had recognized low levels of HER2 on normal lung.[^16] The safety margin is far narrower for living cells that cannot be recalled and can keep expanding than for a molecule that is cleared.

**2. Heterogeneity, escape and the tumor microenvironment.** Tumors are {{tumor-heterogeneity|heterogeneous}}, made of genetically different cells, so killing every cell that carries the target selects for the ones that lack it, a process called {{antigen-escape|antigen escape}}. Of the first two children the Penn team treated, the second relapsed about two months later with leukemia that no longer carried CD19.[^6] Solid tumors are more diverse and harder to reach. A pancreatic tumor, for example, is surrounded by dense fibrous tissue that keeps T cells out, and those that get in meet suppressive molecules and suppressor cells (the {{tumor-microenvironment|tumor microenvironment}} of [Chapter 7](07-escape.html)). Engineered cells become {{exhaustion|exhausted}} there faster than natural ones, because a CAR signals continuously whenever its target is present.

The June 2026 approval in China went to satricabtagene autoleucel, a single-target CAR-T product against claudin-18.2, for advanced gastric and gastroesophageal cancer after at least two previous treatments.[^35] The median time before the cancer grew again was 3.25 months against 1.77 months on standard treatment, a gain of about six weeks, and 22% of patients had a confirmed response against 4%. Among the 88 who received the cells, nearly all had cytokine release syndrome and 99% a severe side effect (grade 3 or worse on the standard five-point scale).[^17] It was a benefit shown in a randomized trial in a setting with almost nothing else to offer, at a substantial cost in side effects.

One possible answer to the first obstacle is a cell that requires two markers, A *and* B, before it attacks. Such a cell could tell a tumor cell from a healthy cell that carries only one of them. The approach works in mice, though it is harder in people.

:::figure ch10-logic-gates
title: Giving a CAR-T cell a safety check
goal: After playing with this, the reader understands why one surface marker is rarely safe enough in solid tumors, how requiring two markers at once could spare healthy tissue — and why the narrower rule makes it easier for the tumor to escape by dropping a marker.
kind: simulation
stage: focus
caption: Neither marker is unique to the tumor: healthy lung carries marker A at lower levels, and another vital organ carries marker B, so attacking B alone is unsafe. Under a synthetic Notch (synNotch) A AND B gate, a synNotch receptor binds A and induces expression of the CAR against B. A tumor cell that loses B escapes killing immediately, whereas losing A rescues tumor cells only if A disappears across the local priming niche (the surrounding tissue where CAR-T cells are primed). In cis AND gates, which require both markers on the same cell, losing either marker allows escape.
spec: |
  ONE idea: requiring two markers buys safety and costs escape resistance.

  SCENE. A patch of lung tissue holding a tumor nest, and one window that magnifies the contact ringed in the tissue; the tissue stands left of the window on desktop, above it on tablet and phone. Quieter, below them (beside the window on tablet): a curve of tumor cells over time and two bars. Tags: "Illustrative", "Time compressed".

  PARTS.
    - MARKER A: pale lilac, blunt head. MARKER B: darker violet, forked head. Both are named in a key over the tissue; a missing B is its dashed outline in the window.
    - TUMOR cells: plum, irregular outline, 4 A pins and 3 B pins; a cell that has lost B keeps its 4 A.
    - HEALTHY LUNG cells: sand, calm rounded polygon, 1 to 3 A pins, never B. Dead cells of either kind are pale and shrunken, with a broken-up nucleus.
    - CAR-T cells: blue, patrolling. Under "Attack A" they carry gold anti-A CARs. Under "A AND B" they start with blue anti-A sensors (synNotch) alone and add gold anti-B CARs once primed.
    - Cells drawn: 24 on desktop (14 lung, 10 tumor), 19 on tablet, 13 on phone.

  THE WINDOW. Target on the left, CAR-T cell on the right, molecules spanning the gap.
    - Attack A: the anti-A CAR holds marker A, with a plus sign at the contact and gold phosphates on its signaling tail; a granule stands open to the gap and its toxins reach the target's membrane. The target is a healthy lung cell at 0% loss, a tumor cell without B at higher loss; while the simulation runs it follows the kills.
    - A AND B: one CAR-T cell touches a tumor cell (above) and a healthy lung cell (below). In the two inner rows its sensors hold marker A on both; their cleaved tails go to the anti-B CAR gene in the nucleus (step 1), and a dashed arrow with a clock leads to the surface anti-B CAR (step 2). In the outer rows that CAR holds B on the tumor cell and signals, or faces B's empty place and stays off. The granule opens onto the tumor cell only; when the tumor cell lacks B, the granules stay whole inside.
    - Desktop labels stand beside the parts; tablet and phone use numbered discs with a key under the window. Molecules and cells open name cards.

  CONTROL 1 — "Targeting rule":
    1. "Attack A": CAR-T cells kill every tumor cell and every lung cell with 2 or 3 A pins; lung cells with 1 pin survive. Note under the bars: "How much healthy tissue is hit depends on how much antigen those cells carry." This is today's single-target CAR.
    2. "A AND B": a CAR-T cell meets enough A (2 pins or more), stops for about a second and a half while an arc fills round it (standing in for the hours that switching on a new gene takes), and only then can kill a cell carrying B. The anti-B CAR persists for a while, then decays unless the cell is primed again. Lung cells survive unharmed, though the CAR-T cells touch them and are primed on them. Note: "Another vital organ carries B — attacking B alone is unsafe."

  CONTROL 2 — "Antigen loss", 0% to 40%: that fraction of tumor cells is drawn WITHOUT B, keeping A. Under "A AND B" they survive, divide into the space the killed cells leave, and regrow the tumor; the curve dips ("cells with B killed") and climbs back. Under "Attack A" they die: the blunt rule has this one advantage, and the reader finds the trade-off by switching rules.
  PROGRESSIVE DISCLOSURE: the slider is disabled, with a hint beneath it, until both rules have been watched. Play/pause and Replay run the simulation (46 s).

  READOUTS: the tumor curve runs from "at start" to 0. Bars: "Tumor cells remaining" (plum) and "Healthy tissue damage" (crimson), always visible, marked "Illustrative bars, not data", never percentages.
  STILLS (reduced motion): a dot marked "shown" places the drawn moment on the curve, and the bars match it. At 0% loss under "A AND B" the still holds an unprimed CAR-T cell (not on phone), one priming on a lung cell, and one killing the last tumor cell.
  A permanent footer chip: "Experimental. Two-marker CAR-T cells are experimental. Every approved product today uses a single target."
  WRONG to show: two-marker logic as approved therapy; the second step as instantaneous; healthy cells spared because they are "healthy" rather than because of the specific markers they carry.
  MOBILE: one column — tissue, window, key, curve, bars side by side, notes; targeting rule as a full-width segmented control.
alt: Lung tissue holds a tumor whose cells carry markers A and B, among healthy lung cells that carry only A, and less of it; a magnified window shows an engineered T cell touching its target; a curve follows the number of tumor cells over time, and two bars show tumor cells remaining and healthy tissue damage. Under the rule "Attack A" the T cells kill the tumor but also every lung cell with more than a little A. Under "A AND B" a sensor that binds A first makes the T cell produce, over hours, a receptor against B; until that receptor decays, the T cell kills any cell carrying B, with or without A, and the lung cells, which lack B, are spared. A note warns that another vital organ carries B, so attacking B alone is unsafe. A slider removes B from up to 40% of tumor cells: under "A AND B" these survive and regrow the tumor, while "Attack A" still kills them.
:::

:::deep-dive What is being tried in solid tumors
**{{armored-car|Armored CARs}}** carry an extra gene, usually for a cytokine, that helps the cells survive and work inside the tumor. In a first-in-human study in liver and other cancers carrying the protein GPC3, a CAR alone produced no responses; the same CAR co-expressing IL-15, a survival cytokine, expanded far better and produced responses in a third of patients, along with more cytokine release syndrome.[^22]

**Two-marker logic.** The AND gate in the figure above is usually built with a {{synnotch|synthetic Notch receptor}}: binding the first antigen induces expression of the gene for a CAR against the second, so only cells carrying both are attacked.[^18] Requiring both narrows the target enough that losing one marker becomes an easy escape route.

**Regional delivery** sidesteps the problem of getting cells into the tumor. Cells carrying a CAR against a mutant form of EGFR *and* secreting a T-cell engager of the kind [Chapter 9](09-antibodies.html) described, infused into the fluid spaces of the brain, produced tumor regression within days in all three patients of a first-in-human glioblastoma study, though it lasted in only one.[^19] In children and young adults with diffuse midline glioma, otherwise uniformly fatal, a GD2-targeted CAR given intravenously and then into the brain produced major tumor shrinkage in four patients, neurological improvement in nine, and one complete response ongoing beyond thirty months.[^21] These are large effects in very few patients with diseases that are almost always fatal; they are not yet a treatment.
:::

## Two other ways to arm a T cell

CAR-T is not the only cell therapy, and the two alternatives can see targets that CARs cannot.

**{{til|Tumor-infiltrating lymphocyte (TIL)}} therapy** takes the opposite approach to engineering: instead of designing the targeting, it uses T cells that have already found the tumor. Steven Rosenberg's group at the NIH reasoned in the 1980s that a tumor may already hold T cells that recognize it, but too few to control it. (Not every T cell inside a tumor is one of them; many are bystanders, as [Chapter 8](08-checkpoints.html) explained.) Surgeons remove a piece of tumor; the TILs inside it are grown to tens of billions; the patient receives lymphodepletion, the cells, and {{il-2|IL-2}} (a cytokine that drives T cells to divide) to keep them alive. No genes are added, so the receptors are the patient's own, which means TILs can recognize anything a natural T cell can, including targets inside the cell, and possibly many at once.

In the NIH's early series of 93 people with heavily treated melanoma, 20 had every tumor disappear, and 19 of those were still in complete remission beyond three years.[^39] Checkpoint drugs free T cells that are held back; TIL therapy expands T cells that are outnumbered. A randomized phase 3 trial at Dutch and Danish centers, using a TIL product made in-house, later found responses in 49% of patients with advanced melanoma against 21% for ipilimumab.[^23] The treatment is demanding: every TIL-treated patient in that trial had a grade 3 or worse side effect, mostly from the lymphodepletion and the IL-2.

In February 2024 the FDA granted {{accelerated-approval|accelerated approval}} to lifileucel, a commercial TIL product, for melanoma after anti-PD-1 failure, based on a study with no comparison group in which 31.5% of 73 patients responded.[^32] It was the first T-cell therapy of any kind licensed in the US for a solid tumor. Its European application was withdrawn during review in July 2025.[^34]

**{{tcr-t|TCR-T}} therapy** sits between the two. The cell receives a T-cell receptor cloned from someone whose immune system recognized the target, usually with its affinity increased in the laboratory, because natural tumor-reactive receptors often bind too weakly to be useful. Being a TCR, it recognizes peptides held in an MHC molecule, usually {{mhc-class-i|MHC class I}}, so it can see proteins *inside* the cell.

That is its advantage, and it comes with two costs. Because human MHC molecules (called {{hla|HLA}}, [Chapter 4](04-presentation.html)) vary from person to person, the receptor works only in people with a matching HLA type. And raising its affinity removes two safeguards a natural receptor has. The modified receptor never passed negative selection in the thymus, the check that deletes T cells reacting strongly to the body's own proteins. It also defeats the time-based filtering described in a box in [Chapter 4](04-presentation.html): a T cell fires only if its receptor stays bound long enough, so a natural receptor usually lets go of a similar-looking self peptide too soon to fire, while a tighter-binding one can stay bound until it fires. An affinity-enhanced receptor against MAGE-A3, one of [Chapter 6](06-cancer.html)'s cancer-testis antigens, unexpectedly also recognized a fragment of titin, a muscle protein, and the first two patients treated died of heart failure within days.[^25] Engineered receptors are now screened against the human protein repertoire for exactly this.

The one approved product is afamitresgene autoleucel, for synovial sarcoma, in patients carrying a particular HLA type (written HLA-A*02) whose tumor makes MAGE-A4. Granted accelerated approval in August 2024 and confirmed in June 2026, with its approved use extended to children as young as 12, it was the first engineered-receptor T-cell therapy for a solid tumor. About four in ten patients respond.[^32][^24]

| | **CAR-T** | **TIL** | **TCR-T** |
|---|---|---|---|
| What the cell is given | A synthetic receptor: scFv plus signaling domains | Nothing — its own receptors | A cloned TCR, usually affinity-enhanced |
| What it can see | Surface proteins only | Anything a natural T cell can | Proteins inside the cell, as peptides on MHC |
| Needs a matching HLA type? | No | No (they are the patient's own) | Yes |
| Weakened by tumor MHC loss? | No | Yes | Yes |
| Number of targets | One | Probably many (not measured) | One |
| Approved for | B-cell cancers, myeloma; gastric cancer in China | Melanoma (US) | Synovial sarcoma (US) |
| Main limitation | No good surface targets in most solid tumors | Needs a removable tumor; demanding regimen | Requires a matching HLA type; off-target risk |

## Three bets on the future

**Autoimmune disease.** In cancer, destroying a patient's B cells is a side effect; in autoimmune diseases driven by B cells that make antibodies against the patient's own tissues, it is the aim. In the first small German studies every lupus patient went into remission, and when the B cells later returned, the disease did not. The returning B cells were naive, never yet activated by an antigen. The interpretation, still being tested, is that the treatment cleared the self-reactive memory B-cell clones and let the body rebuild its B-cell repertoire from scratch.

:::deep-dive CAR-T against the immune system itself
The B-cell-driven autoimmune diseases include systemic lupus erythematosus, some forms of muscle inflammation and systemic sclerosis. In lupus the targets sit in the cell nucleus: DNA and the proteins packed around it, which the antibodies bind, forming clumps called immune complexes that lodge in the kidneys, joints and skin. Drugs that deplete B cells, such as rituximab, help many patients, but they must be given repeatedly and they leave reservoirs of B cells untouched in lymph nodes and tissue.

A team in Erlangen gave a single infusion of CD19 CAR-T cells, at a dose like those used in cancer, to young patients with severe refractory lupus. By 2024 they had reported fifteen patients across three different diseases. Every lupus patient met formal remission criteria; every patient with muscle inflammation had a major clinical response; all fifteen stopped their immunosuppressive drugs entirely; ten had only the mildest grade of cytokine release syndrome.[^29] By 2025 the team had followed 11 lupus patients for a median of two and a half years: all remained in remission without immunosuppressive drugs, and only one had had a flare.[^41] The B cells came back after about three to four months, naive, with unmutated receptors.

The caveats are substantial: small numbers, selected young patients, short follow-up, and the unresolved question of whether exposing people with non-fatal diseases to lymphodepleting chemotherapy and a genetically modified cell product is an acceptable long-term trade. Larger trials are under way; in lupus they still have no comparison groups, but randomized trials have begun in other autoimmune diseases, such as myasthenia gravis and vasculitis.[^42] This is the first serious suggestion that some autoimmune diseases might be curable rather than only suppressible, and it came from cancer research.
:::

**Off-the-shelf cells.** Making an autologous product from each patient is slow, costly and impossible for people too sick to wait, so one line of work is {{allogeneic|allogeneic}} products made in batches from donors — either donor T cells or other immune cells, such as natural killer cells, that are less likely to attack the patient. The obstacle is an immune conflict in both directions: donor T cells can attack the patient's tissues, and the patient's immune system rejects the donor cells.

:::deep-dive Why someone else's cells are harder
Donor T cells attacking the patient's tissues cause {{gvhd|graft-versus-host disease}}, the classic hazard of bone-marrow transplantation. Rejection by the patient's immune system is why gene-edited {{allogeneic|allogeneic}} CAR-T cells have so far disappeared sooner than a patient's own. Editing out the donor cells' T-cell receptor addresses the first problem; hiding them from the patient's immune system is the harder one.

A different route changes the cell type. Natural killer cells carrying the same receptor ({{car-nk|CAR-NK}} cells) cause less cytokine release syndrome and little graft-versus-host disease, which makes them attractive for off-the-shelf use, but they persist for a shorter time.[^26] CAR-macrophages, which would engulf their targets ({{phagocytosis|phagocytosis}}) rather than kill them with cytotoxic granules, are at an earlier stage still.
:::

**{{in-vivo-car-t|In vivo CAR-T}}.** The most radical idea is to skip manufacturing: inject something that delivers the CAR gene to T cells inside the body, so that the patient's body makes the CAR-T cells. That would remove the need for leukapheresis and the three-week wait, and could cost a fraction as much. The first published data arrived in 2025. Five myeloma patients received one infusion of a T-cell-targeted viral vector, with no lymphodepletion at all: four responded, three completely, and all had a grade 3 or worse side effect, though none met the trial's definition of a dose-limiting toxicity (one severe enough to stop the dose being raised). Enrollment stopped after the fifth patient.[^27] Five patients with refractory lupus received a CD19 CAR as mRNA inside a {{lipid-nanoparticle|lipid nanoparticle}}, the type of tiny fatty-molecule carrier used in the mRNA COVID-19 vaccines, and their circulating B cells were depleted and disease activity fell.[^28] So far the approach rests on a few dozen patients, most of them in datasets that companies have announced but not published.[^31]

Chapters 8 to 10 have covered three ways to direct the immune system at a tumor: release its brakes, bridge T cells to the tumor with a molecule, or rebuild the T cell itself. [Chapter 11](11-vaccines.html) turns to an older and more ambitious approach: instead of engineering a cell to recognize a tumor, *teaching* the immune system to recognize it, as vaccines teach it to recognize a virus.

:::quiz
Q: Why can a CAR-T cell kill a tumor cell that has shut down its MHC class I molecules, when an ordinary killer T cell cannot?
- [ ] It carries a stronger version of the T-cell receptor that detects even very low levels of class I — Wrong: a CAR is not a T-cell receptor; it is built from an antibody and does not read MHC at all.
- [x] Its scFv binds a surface protein directly, as an antibody does — Right: MHC-independence is built into the design, which is why MHC loss does not hide a tumor from a CAR.
- [ ] Lymphodepleting chemotherapy restores MHC on the tumor cells — Wrong: that chemotherapy clears space for the infused cells and does nothing to tumor MHC.
- [ ] It kills by starving tumor cells rather than by contact — Wrong: it kills exactly as the killer T cell of Chapter 5 does, by forming a contact and delivering perforin and granzymes.

Q: Five days after a CD19 CAR-T infusion a patient has a high fever and falling blood pressure, and is given tocilizumab, which blocks the IL-6 receptor. What should happen to the engineered cells?
- [ ] They are inactivated along with the fever, so the cancer can return — Wrong: this is the key clinical finding from the first pediatric case; the cells kept working.
- [x] They keep expanding and killing, while the fever settles — Right: the fever is driven largely by host macrophages, so blocking the signal they send does not disable the therapy.
- [ ] They stop dividing but keep killing the cells they have already found — Wrong: blocking this receptor does not measurably restrain the engineered cells.
- [ ] Nothing: the fever is unrelated to the cells — Wrong: the fever is a downstream consequence of the cells doing their job.

Q: CD19 turned out to be an unusually good CAR-T target. Which description of an ideal target is correct?
- [ ] Hidden inside the cell, where only the tumor's own T cells can reach it — Wrong: a CAR can only ever see the outside of a cell.
- [x] On every tumor cell, and absent from tissues the body can't spare — Right: CD19 is on nearly all B cells, and B cells can be replaced with donor antibodies; a lung cannot.
- [ ] Displayed only in an MHC groove, so healthy cells stay hidden — Wrong: that describes a TCR's view, not a CAR's.
- [ ] On one tumor cell in ten, so that most healthy tissue is spared — Wrong: that guarantees escape by the nine cells that lack it.

Q: Early CARs carried only CD3ζ, the signaling domain that delivers signal 1. They killed in a dish but vanished within weeks in patients. What fixed it?
- [ ] Infusing far larger numbers of cells — Wrong: large doses were given, and the cells still disappeared.
- [ ] Swapping the scFv for a receptor that reads MHC — Wrong: that removes the design's main advantage.
- [x] Adding a costimulatory domain, so the receptor also delivers signal 2 — Right: one binding event now delivers both signals, and this second-generation design is why these cells persist and expand.
- [ ] Adding a second scFv, so the cell recognizes two targets — Wrong: useful against escape, but it does nothing about survival.
:::

:::takeaways
- CAR-T cells are a patient's own T cells given a synthetic targeting receptor, infused once, that multiply a hundredfold or more inside the body. The dose is only a starting point, and the cells cannot be withdrawn.
- The receptor is an antibody's variable regions (an scFv) outside the cell, joined through a hinge and transmembrane domain to T-cell signaling domains inside. The design worked only once a costimulatory domain (signal 2) was built into the same molecule as CD3ζ (signal 1), which also removed the independent check a natural T cell gets.
- Because it reads the cell surface directly, a CAR ignores MHC loss, one of the commonest escape routes. The same property makes every protein inside the cell invisible to it.
- Response rates in refractory blood cancers are among the highest in oncology, but response is not cure: most lymphoma patients who respond eventually relapse, and the lasting remissions belong to a minority.
- The toxicities come from the same activity that makes the therapy work: cytokine release syndrome, driven largely by IL-6 from the patient's own macrophages (treatable by blocking the IL-6 receptor), neurotoxicity (ICANS), prolonged low blood counts with infection as the leading cause of deaths not caused by the cancer returning, and the loss of healthy B cells.
- Blood cancers had an unusually clean target in CD19. Solid tumors have none, and they add heterogeneity, poor access and a suppressive microenvironment, which is why the first solid-tumor CAR-T approval came only in 2026 and buys weeks rather than years. TIL and TCR-T therapies attack the targeting problem from the other end.
:::

## Glossary
- car-t | CAR-T cell | A T cell taken from a patient and given a synthetic receptor that makes it attack a chosen target. Because the cell multiplies and can persist for years, it is called a "living drug".
- chimeric-antigen-receptor | Chimeric antigen receptor (CAR) | A laboratory-made receptor that joins an antibody's target-binding variable regions (an scFv) outside the cell, through a hinge and a transmembrane domain, to T-cell signaling domains inside it: CD3ζ plus, in approved products, one costimulatory domain. "Chimeric" because it is assembled from parts of different molecules, after the Chimera of Greek myth, a monster made from parts of different animals.
- scfv | scFv (single-chain variable fragment) | The target-binding part of an antibody: the variable regions of its heavy and light chains joined by a short flexible linker into one protein chain. It determines what a CAR binds.
- cd3-zeta | CD3ζ (CD3 zeta) | A signaling chain of the T-cell receptor's CD3 complex that carries signal 1 into the cell when the receptor binds its target. Its intracellular domain is the activating part of every approved chimeric antigen receptor.
- costimulation | Costimulation (signal 2) | A confirming signal a T cell needs, in addition to recognizing its target, before it will fully commit. In a CAR it is supplied by a costimulatory domain (from CD28 or 4-1BB) built into the receptor's intracellular part.
- cd19 | CD19 | A protein on the surface of nearly every B cell, healthy or cancerous. It was the first successful CAR-T target, because B cells can be destroyed and their antibodies replaced from donors.
- bcma | BCMA | A protein on mature antibody-producing plasma cells and on myeloma cells. It is the target of the approved CAR-T products for multiple myeloma.
- leukapheresis | Leukapheresis | A procedure lasting a few hours in which blood is drawn, passed through a machine that skims off white blood cells, and returned. It collects the starting material for a cell therapy.
- refractory | Refractory | Describes a cancer that does not respond to treatment, or has stopped responding. "Relapsed" means it came back after a response.
- autologous | Autologous | Coming from the patient's own body. Every approved CAR-T, TIL and TCR-T product is autologous.
- allogeneic | Allogeneic | Coming from a donor rather than the patient. Allogeneic ("off-the-shelf") products could be made in batches in advance, but risk attacking the recipient or being rejected by them.
- transduction | Transduction | Delivery of a gene into a cell by a viral vector. In CAR-T manufacturing, the CAR gene is transduced into the patient's T cells, where it integrates into their DNA.
- viral-vector | Viral vector | A virus stripped of the genes it needs to replicate and cause disease, used to carry a chosen gene into cells. Lentiviral and retroviral vectors integrate the gene permanently into the cell's chromosomes.
- gvhd | Graft-versus-host disease | The reaction in which transplanted donor immune cells attack the recipient's own tissues. It is the main danger of using someone else's T cells.
- lentiviral-vector | Lentiviral vector | A gene-delivery tool built from a disabled HIV that cannot copy itself or cause disease. It integrates a new gene permanently into a cell's chromosomes.
- lymphodepletion | Lymphodepletion | A short course of chemotherapy, usually fludarabine and cyclophosphamide, given before a cell infusion. It clears existing lymphocytes so the infused cells face less competition for space and survival signals.
- crs | Cytokine release syndrome | A systemic inflammatory reaction — fever, low blood pressure, breathlessness — set off when engineered cells engage their targets in large numbers. Much of the key cytokine, IL-6, comes from the patient's own macrophages rather than from the engineered cells. Popularly called a "cytokine storm".
- icans | ICANS (neurotoxicity) | Immune effector cell-associated neurotoxicity syndrome: confusion, difficulty speaking or writing, tremor and, rarely, seizures or brain swelling, appearing days after a cell infusion. Usually reversible.
- on-target-off-tumor | On-target, off-tumor toxicity | Damage caused by a therapy working exactly as designed, on healthy cells that happen to carry the same target as the tumor. The loss of normal B cells after CD19 CAR-T is the classic example.
- antigen-escape | Antigen escape | Relapse of a cancer in a form that no longer displays the target the therapy was aimed at, because treatment selected for cells that lacked it or could stop making it.
- til | Tumor-infiltrating lymphocytes (TIL) | T cells harvested from inside a patient's own tumor, grown to very large numbers in the laboratory, and given back. Their receptors are the patient's own and are not engineered.
- tcr-t | TCR-T cell | A T cell engineered with a T-cell receptor cloned from someone whose immune system recognized a particular tumor peptide, usually with its affinity increased in the laboratory. Unlike a CAR it can see proteins inside a cell — but only in people with a matching HLA type.
- armored-car | Armored CAR | A CAR-T cell carrying an extra gene, usually for a cytokine, that it releases on engaging its target, intended to help immune cells survive and work inside a suppressive tumor. Experimental.
- synnotch | Synthetic Notch receptor (synNotch) | A synthetic receptor that, on binding one antigen, induces expression of a gene — for example the gene for a CAR against a second antigen. It is how a two-marker "AND" rule is built into a cell.
- car-nk | CAR-NK cell | A natural killer cell given a chimeric antigen receptor. Early studies suggest less cytokine release syndrome and less risk from donor cells, at the cost of persisting for a shorter time.
- in-vivo-car-t | In vivo CAR-T | An experimental approach that delivers the CAR gene to a patient's T cells inside the body, using a targeted viral vector or a lipid nanoparticle, instead of manufacturing cells outside it.

## Sources
1. Gross G, Waks T, Eshhar Z. Expression of immunoglobulin-T-cell receptor chimeric molecules as functional receptors with antibody-type specificity. *Proc Natl Acad Sci U S A* 1989;86:10024–10028. doi:10.1073/pnas.86.24.10024
2. Kershaw MH, Westwood JA, Parker LL, et al. A phase I study on adoptive immunotherapy using gene-modified T cells for ovarian cancer. *Clin Cancer Res* 2006;12:6106–6115. doi:10.1158/1078-0432.CCR-06-1183
3. Maher J, Brentjens RJ, Gunset G, Rivière I, Sadelain M. Human T-lymphocyte cytotoxicity and proliferation directed by a single chimeric TCRζ/CD28 receptor. *Nat Biotechnol* 2002;20:70–75. doi:10.1038/nbt0102-70
4. Imai C, Mihara K, Andreansky M, et al. Chimeric receptors with 4-1BB signaling capacity provoke potent cytotoxicity against acute lymphoblastic leukemia. *Leukemia* 2004;18:676–684. doi:10.1038/sj.leu.2403302
5. Porter DL, Levine BL, Kalos M, Bagg A, June CH. Chimeric antigen receptor-modified T cells in chronic lymphoid leukemia. *N Engl J Med* 2011;365:725–733. doi:10.1056/NEJMoa1103849
6. Grupp SA, Kalos M, Barrett D, et al. Chimeric antigen receptor-modified T cells for acute lymphoid leukemia. *N Engl J Med* 2013;368:1509–1518. doi:10.1056/NEJMoa1215134
7. Maude SL, Laetsch TW, Buechner J, et al. Tisagenlecleucel in children and young adults with B-cell lymphoblastic leukemia (ELIANA). *N Engl J Med* 2018;378:439–448. doi:10.1056/NEJMoa1709866
8. Neelapu SS, Jacobson CA, Ghobadi A, et al. Five-year follow-up of ZUMA-1 supports the curative potential of axicabtagene ciloleucel in refractory large B-cell lymphoma. *Blood* 2023;141:2307–2315. doi:10.1182/blood.2022018893
9. Westin JR, Oluwole OO, Kersten MJ, et al. Survival with axicabtagene ciloleucel in large B-cell lymphoma (ZUMA-7). *N Engl J Med* 2023;389:148–157. doi:10.1056/NEJMoa2301665
10. San-Miguel J, Dhakal B, Yong K, et al. Cilta-cel or standard care in lenalidomide-refractory multiple myeloma (CARTITUDE-4). *N Engl J Med* 2023;389:335–347. doi:10.1056/NEJMoa2303379
11. Melenhorst JJ, Chen GM, Wang M, et al. Decade-long leukaemia remissions with persistence of CD4+ CAR T cells. *Nature* 2022;602:503–509. doi:10.1038/s41586-021-04390-6
12. Giavridis T, van der Stegen SJC, Eyquem J, Hamieh M, Piersigilli A, Sadelain M. CAR T cell-induced cytokine release syndrome is mediated by macrophages and abated by IL-1 blockade. *Nat Med* 2018;24:731–738. doi:10.1038/s41591-018-0041-7
13. Cordas Dos Santos DM, Tix T, Shouval R, et al. A systematic review and meta-analysis of nonrelapse mortality after CAR T cell therapy. *Nat Med* 2024;30:2667–2678. doi:10.1038/s41591-024-03084-6
14. Verdun N, Marks P. Secondary cancers after chimeric antigen receptor T-cell therapy. *N Engl J Med* 2024;390:584–586. doi:10.1056/NEJMp2400209
15. Hamilton MP, Sugio T, Noordenbos T, et al. Risk of second tumors and T-cell lymphoma after CAR T-cell therapy. *N Engl J Med* 2024;390:2047–2060. doi:10.1056/NEJMoa2401361
16. Morgan RA, Yang JC, Kitano M, Dudley ME, Laurencot CM, Rosenberg SA. Case report of a serious adverse event following the administration of T cells transduced with a chimeric antigen receptor recognizing ERBB2. *Mol Ther* 2010;18:843–851. doi:10.1038/mt.2010.24
17. Qi C, Liu C, Peng Z, et al. Claudin-18 isoform 2-specific CAR T-cell therapy (satri-cel) versus treatment of physician's choice for previously treated advanced gastric or gastro-oesophageal junction cancer (CT041-ST-01): a randomised, open-label, phase 2 trial. *Lancet* 2025;405:2049–2060. doi:10.1016/S0140-6736(25)00860-8
18. Roybal KT, Rupp LJ, Morsut L, et al. Precision tumor recognition by T cells with combinatorial antigen-sensing circuits. *Cell* 2016;164:770–779. doi:10.1016/j.cell.2016.01.011
19. Choi BD, Gerstner ER, Frigault MJ, et al. Intraventricular CARv3-TEAM-E T cells in recurrent glioblastoma. *N Engl J Med* 2024;390:1290–1298. doi:10.1056/NEJMoa2314390
20. Roddie C, Sandhu KS, Tholouli E, et al. Obecabtagene autoleucel in adults with B-cell acute lymphoblastic leukemia (FELIX). *N Engl J Med* 2024;391:2219–2230. doi:10.1056/NEJMoa2406526
21. Monje M, Mahdi J, Majzner R, et al. Intravenous and intracranial GD2-CAR T cells for H3K27M+ diffuse midline gliomas. *Nature* 2025;637:708–715. doi:10.1038/s41586-024-08171-9
22. Steffin D, Ghatwai N, Montalbano A, et al. Interleukin-15-armoured GPC3 CAR T cells for patients with solid cancers. *Nature* 2025;637:940–946. doi:10.1038/s41586-024-08261-8
23. Rohaan MW, Borch TH, van den Berg JH, et al. Tumor-infiltrating lymphocyte therapy or ipilimumab in advanced melanoma. *N Engl J Med* 2022;387:2113–2125. doi:10.1056/NEJMoa2210233
24. D'Angelo SP, Araujo DM, Abdul Razak AR, et al. Afamitresgene autoleucel for advanced synovial sarcoma and myxoid round cell liposarcoma (SPEARHEAD-1). *Lancet* 2024;403:1460–1471. doi:10.1016/S0140-6736(24)00319-2
25. Linette GP, Stadtmauer EA, Maus MV, et al. Cardiovascular toxicity and titin cross-reactivity of affinity-enhanced T cells in myeloma and melanoma. *Blood* 2013;122:863–871. doi:10.1182/blood-2013-03-490565
26. Liu E, Marin D, Banerjee P, et al. Use of CAR-transduced natural killer cells in CD19-positive lymphoid tumors. *N Engl J Med* 2020;382:545–553. doi:10.1056/NEJMoa1910607
27. An N, Wang D, Zhang P, et al. In vivo generation of anti-BCMA CAR-T cells in relapsed or refractory multiple myeloma: a phase 1 study. *Nat Med* 2026;32:1257–1266. doi:10.1038/s41591-026-04244-6
28. Wang Q, Xiao ZX, Zheng X, et al. In vivo CD19 CAR T-cell therapy for refractory systemic lupus erythematosus (correspondence). *N Engl J Med* 2025;393:1542–1544. doi:10.1056/NEJMc2509522
29. Müller F, Taubmann J, Bucci L, et al. CD19 CAR T-cell therapy in autoimmune disease — a case series with follow-up. *N Engl J Med* 2024;390:687–700. doi:10.1056/NEJMoa2308917
30. Locke FL, Siddiqi T, Jacobson CA, et al. Impact of vein-to-vein time in patients with relapsed/refractory large B-cell lymphoma treated with axicabtagene ciloleucel. *Blood Adv* 2025;9:2663–2676. doi:10.1182/bloodadvances.2024013656 (median vein-to-vein time 30.6 days for axi-cel, 35.9 for liso-cel, 48.4 for tisa-cel)
31. Company-reported, not peer-reviewed: Kelonia Therapeutics, in-vivo BCMA CAR (KLN-1010) phase 1 interim data, 18 patients dosed, announced 31 May 2026 (ASCO 2026 abstract 7509, *J Clin Oncol* 2026;44(16_suppl):7509).
32. US Food and Drug Administration, cell-therapy approvals. Amtagvi (lifileucel) for unresectable or metastatic melanoma, accelerated approval 16 Feb 2024, objective response rate 31.5% in 73 patients: https://www.fda.gov/news-events/press-announcements/fda-approves-first-cellular-therapy-treat-patients-unresectable-or-metastatic-melanoma · Tecelra (afamitresgene autoleucel) for synovial sarcoma, accelerated approval 2 Aug 2024: https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapy-treat-adults-metastatic-synovial-sarcoma — full approval with the indication extended to patients aged 12 and older announced by US WorldMeds on 22 Jun 2026 (137 patients, response rate 43.8%) · Aucatzyl (obecabtagene autoleucel) for adult B-cell acute lymphoblastic leukemia, 8 Nov 2024: https://www.fda.gov/vaccines-blood-biologics/aucatzyl · Breyanzi (lisocabtagene maraleucel) for relapsed or refractory marginal zone lymphoma, 4 Dec 2025, response in 95.5% of the 66 patients treated with complete responses in 62.1%: https://www.fda.gov/news-events/press-announcements/fda-approves-first-car-t-cell-therapy-marginal-zone-lymphoma-us
33. US Food and Drug Administration, safety and risk-management actions. Boxed warning for T-cell malignancies added to approved BCMA- and CD19-directed autologous CAR-T products, 18 Apr 2024; label expansions moving both BCMA products into earlier lines of myeloma treatment, April 2024; elimination of the risk evaluation and mitigation strategy (REMS) for the approved autologous CAR-T products, 26 Jun 2025, with the proximity recommendation reduced from four weeks to two and the driving restriction from eight weeks to two: https://www.fda.gov/vaccines-blood-biologics/safety-availability-biologics · removal of the Limitations of Use that had excluded primary central nervous system lymphoma from axicabtagene ciloleucel's label, 6 Feb 2026: https://www.gilead.com/news/news-details/2026/fda-approves-label-update-for-kites-yescarta-for-relapsedrefractory-primary-central-nervous-system-lymphoma
34. European Medicines Agency. Amtagvi (lifileucel): marketing-authorization application withdrawn during review, 22 July 2025. https://www.ema.europa.eu/en/medicines/human/EPAR/amtagvi
35. CARsgen Therapeutics. Approval of satricabtagene autoleucel by China's National Medical Products Administration for CLDN18.2-positive, HER2-negative advanced gastric or gastro-oesophageal junction adenocarcinoma after at least two prior lines of treatment; 22 June 2026. https://www.carsgen.com/en/news/20260622/
36. Pulice TD, Schulman KA. CAR-T therapy: escalating costs in an expanding market. *Health Management, Policy and Innovation* 2026;11(1). https://hmpi.org/2026/02/18/car-t-therapy-escalating-costs-in-an-expanding-market/
37. Children's Hospital of Philadelphia. Emily Whitehead, first pediatric patient to receive CAR T-cell therapy, celebrates cure 10 years later; 10 May 2022. https://www.chop.edu/news/emily-whitehead-first-pediatric-patient-receive-car-t-cell-therapy-celebrates-cure-10-years
38. Siegel RL, Kratzer TB, Wagle NS, Sung H, Jemal A. Cancer statistics, 2026. *CA Cancer J Clin* 2026;76(1):e70043. doi:10.3322/caac.70043 (projected US deaths in 2026: 626,140 from all cancers; leukemia 23,910, lymphoma 21,070, myeloma 10,850)
39. Rosenberg SA, Yang JC, Sherry RM, et al. Durable complete responses in heavily pretreated patients with metastatic melanoma using T-cell transfer immunotherapy. *Clin Cancer Res* 2011;17:4550–4557. doi:10.1158/1078-0432.CCR-11-0116
40. Bhoj VG, Arhontoulis D, Wertheim G, et al. Persistence of long-lived plasma cells and humoral immunity in individuals responding to CD19-directed CAR T-cell therapy. *Blood* 2016;128:360–370. doi:10.1182/blood-2016-01-694356
41. Taubmann J, Böltz S, Hagen M, et al. Langzeitverlauf von Effizienz und Sicherheit der CD19-CAR T-Zell-Therapie beim systemischen Lupus erythematodes [Long-term follow up of efficiency and safety of CD19-CAR T-cell treatment of systemic lupus erythematosus]. *Z Rheumatol* 2025;84:612–620. doi:10.1007/s00393-025-01705-0
42. ClinicalTrials.gov registry records, checked October 2026. Lupus, single-arm (no comparison group): rapcabtagene autoleucel, phase 2, NCT06581198 (https://clinicaltrials.gov/study/NCT06581198); zolacabtagene autoleucel (Breakfree-SLE), phase 2, NCT07015983 (https://clinicaltrials.gov/study/NCT07015983). Randomized: Descartes-08 versus placebo in myasthenia gravis, phase 3, NCT06799247 (https://clinicaltrials.gov/study/NCT06799247); KYV-101 versus standard care in myasthenia gravis, phase 2/3, NCT06193889 (https://clinicaltrials.gov/study/NCT06193889); rapcabtagene autoleucel versus an active comparator in ANCA-associated vasculitis, phase 2, NCT06868290 (https://clinicaltrials.gov/study/NCT06868290)
43. RECOVERY Collaborative Group. Tocilizumab in patients admitted to hospital with COVID-19 (RECOVERY): a randomised, controlled, open-label, platform trial. *Lancet* 2021;397:1637–1645. doi:10.1016/S0140-6736(21)00676-0 (28-day mortality 621/2,022 [31%] with tocilizumab vs 729/2,094 [35%] with usual care)
44. US Food and Drug Administration, prescribing information (gene-transfer vector). Retroviral: Yescarta (axicabtagene ciloleucel), https://www.fda.gov/vaccines-blood-biologics/cellular-gene-therapy-products/yescarta-axicabtagene-ciloleucel ; Tecartus (brexucabtagene autoleucel), https://www.fda.gov/vaccines-blood-biologics/cellular-gene-therapy-products/tecartus-brexucabtagene-autoleucel . Lentiviral: Kymriah (tisagenlecleucel), Breyanzi (lisocabtagene maraleucel), Abecma (idecabtagene vicleucel), Carvykti (ciltacabtagene autoleucel) and Aucatzyl (obecabtagene autoleucel), each described in section 11 of its label.
45. Berdeja JG, Madduri D, Usmani SZ, et al. Ciltacabtagene autoleucel, a B-cell maturation antigen-directed chimeric antigen receptor T-cell therapy in patients with relapsed or refractory multiple myeloma (CARTITUDE-1): a phase 1b/2 open-label study. *Lancet* 2021;398(10297):314–324. doi:10.1016/S0140-6736(21)00933-8
46. Munshi NC, Anderson LD, Shah N, et al. Idecabtagene vicleucel in relapsed and refractory multiple myeloma. *N Engl J Med* 2021;384(8):705–716. doi:10.1056/NEJMoa2024850
47. Rejeski K, Subklewe M, Aljurf M, et al. Immune effector cell-associated hematotoxicity: EHA/EBMT consensus grading and best practice recommendations. *Blood* 2023;142(10):865-877. doi:10.1182/blood.2023020578
