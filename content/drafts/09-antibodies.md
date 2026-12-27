---
id: 09-antibodies
title: Therapeutic Antibodies
subtitle: An antibody can only bind. Medicine has turned that one property into five ways to treat cancer.
part: III
reading_time: 24
hero: ch09-hero
hero_stage: focus
---

Many of the drugs on a modern cancer ward share an ending: trastuzumab, rituximab, pembrolizumab, tarlatamab. The suffix *-mab* stands for **m**onoclonal **a**nti**b**ody. In 2025 alone, 19 new antibody drugs, for cancer and many other diseases, won their first approval somewhere in the world.[^1]

An {{antibody|antibody}} ([Chapter 3](03-adaptive.html)) is a Y-shaped {{protein|protein}} whose two arms bind one particular molecular shape. It carries no toxin and does nothing to its target except *bind* it; even its stem, the {{fc-region|Fc region}}, acts only when receptors on immune cells or complement proteins bind it. **How does a molecule that can only bind become a medicine against cancer?**

The {{checkpoint-inhibitor|checkpoint inhibitors}} of [Chapter 8](08-checkpoints.html) are one answer: antibodies that do no damage themselves but bind the brakes on T cells — or the tumor's half of the brake, PD-L1 — and free T cells to act. This chapter covers antibodies that act on the cancer more directly. Depending on what they bind and what they carry, they block its growth signals, mark it for immune attack, cut off its blood supply, deliver a toxic drug into it, or bring a T cell into contact with it.

## Borrowing immortality from cancer

When your body meets a pathogen, hundreds of different {{b-cell|B cells}} respond, each making its own antibody against a different {{epitope|epitope}}, the small patch of a molecule that an antibody binds. That mixture is good for defense but useless as a drug, which must be one exact molecule, identical in every vial and made by the kilogram. A single B cell could supply such a molecule, but B cells taken out of the body die within days in a dish.

In 1975, Georges Köhler and César Milstein, working in Cambridge, England, found a way around this.[^2] They fused B cells from an immunized mouse with cells from a {{myeloma|myeloma}}, a cancer of antibody-secreting {{plasma-cell|plasma cells}} that can divide indefinitely in a dish. Some of the fused cells, called {{hybridoma|hybridomas}}, inherited one property from each parent: the B cell's chosen antibody and the cancer cell's immortality. The myeloma lines used today make no antibody of their own, so a hybridoma secretes only the B cell's.[^32]

Single hybridoma cells were grown into colonies, and the ones making the right antibody were kept. Each colony is a clone, descended from one cell, and makes a single antibody: a {{monoclonal-antibody|monoclonal antibody}}. The method won Köhler and Milstein a share of the 1984 Nobel Prize.

## The mouse problem

The first monoclonal antibody approved as a drug, in 1986, was pure mouse protein, used to stop the rejection of transplanted organs.[^3] To a human {{immune-system|immune system}}, a mouse antibody is foreign. Patients quickly made antibodies *against the drug*, called {{anti-drug-antibody|anti-drug antibodies}}, which cleared it from the blood and could trigger allergic reactions. Mouse antibodies were also poor at recruiting human immune cells, which respond weakly to a mouse Fc region.[^3]

The fix relies on antibody anatomy ([Chapter 3](03-adaptive.html)): two long {{heavy-chain|heavy chains}} run from the Fc region into the antibody's two arms (the {{fab|Fab arms}}), each paired in its arm with a short {{light-chain|light chain}}. Each arm ends in the {{variable-region|variable regions}} of one heavy and one light chain, the part that differs from one antibody to the next. Within them, the contact with the target is made by six short loops, three from each chain, called {{cdr|complementarity-determining regions}} (CDRs). The remainder of each variable region, its framework, holds the loops in place, and the {{constant-region|constant regions}} form the rest of the arms and the Fc region. Since only the loops contact the target, engineers replaced the mouse parts around them with human ones in stages:[^3]

- {{chimeric-antibody|**Chimeric**}} antibodies keep the mouse's entire variable regions on human constant regions, so their Fc region is human. They are roughly two-thirds human. Rituximab and cetuximab are chimeric.
- {{humanized-antibody|**Humanized**}} antibodies keep only the six mouse CDRs (plus, usually, a few mouse amino acids in the framework that hold them in shape), grafted onto a human antibody. Greg Winter's lab pioneered the method in 1986. They are about 90% human or more. Trastuzumab and pembrolizumab are humanized.
- **Fully human** antibodies contain no mouse protein at all. They are selected from vast libraries of human antibody fragments displayed on viruses that infect bacteria (phages), a method called {{phage-display|phage display}}, or made by mice whose own antibody genes have been replaced with human ones. The first antibody selected by phage display was approved in 2002, and the first made by such mice in 2006.

The names record this history. In the classic code, the letters just before *-mab* give the source: *-o-* for mouse, *-xi-* for chimeric, *-zu-* for humanized, *-u-* for human.[^4] Hence ritu**xi**mab, trastu**zu**mab and daratum**u**mab (a fully human myeloma drug). Names chosen since 2017 leave the source out, which is why tarlatamab's name says nothing about its origin. Antibodies named since late 2021 no longer end in *-mab* at all.[^4]

Humanization lowers the risk of an immune reaction without removing it: even a fully human antibody's variable regions are a shape the body has never made.

:::figure ch09-humanization
title: From mouse to human, one part at a time
goal: After using this, the reader understands that an antibody's grip lives in six small loops at each arm tip, so engineers could replace the rest with human parts without losing the target, and that the drug's name records how much was replaced.
kind: explorer
stage: focus
spec: |
  Stage tags "Illustrative" and "Not to scale". One idea: the binding site is six short loops at each arm's end, so everything else is a frame that engineers could swap for human parts without losing the target; fewer mouse parts leave fewer surfaces for the patient's antibodies, never none; the name records the stage. What the Fc recruits belongs to ch03-antibody.

  THE DRUG: one drug IgG at full domain size (12 domains: VH and CH1 beside VL and CL on each arm, CH2 and CH3 pairs in the Fc), ink outline, upright as a Y. Each heavy chain has its own hinge strand, the two joined by disulfide bonds and dark at every stop: the guide's sign for a drug antibody. The end of its right arm holds the target, a lilac protein with a rounded head that hangs on a stalk from the cancer cell's membrane at the upper right; it never moves. Mouse domains are slate blue and hatched, mouse loops a darker slate; human parts are ochre (light chains paler), human loops orange. Six short loops (three per chain) on each arm's end form the binding site, a cradle for the target's head.

  THE PATIENT'S ANTIBODIES: the same molecule at the same scale, pale, with a soft outline and a light hinge, each binding a part of the drug with the loops of one arm: five at mouse (the free arm's tip and side, both sides of the stem and its end), two at chimeric (the free arm's tip and side, its variable regions), one at humanized (the free arm's mouse loops), one paler at fully human (the free arm's loops, a shape new to the body). Never on the bound arm's end (an antibody there would block binding). An antibody whose footing turns human backs out along its arm.

  LOUPE: on the bound end (a dashed ring), the six loops round the target's head, the same in the first three stops; at humanized, five short slate bars at the loops' roots are the mouse amino acids kept in the framework; at fully human a new antibody's own loops, a different set, in orange.

  ON THE STAGE: what is still mouse ("Mouse protein", then "Still mouse") and what is human ("Human protein"), each with its share; "Anti-drug antibodies, the patient's own: they bind mouse protein and clear the drug", then what the last one binds; at the loupe "Six mouse loops form the binding site" (at fully human "Six human loops, selected to fit the target"), "Target" and, at humanized, "A few mouse amino acids hold the loops in shape"; "Example of this kind" over the drug's name (ibritum·o·mab, ritu·xi·mab, trastu·zu·mab, daratum·u·mab; the source letters heavy and underlined) and two word meters: "Binding to the target" Strong at every stop, "Typical immune reaction to this kind" High · Medium · Low · Low; "Illustrative, not measured". The name and the meters appear at the first change on desktop and stand from the start on tablet and phone.

  CONTROLS: a four-stop slider, also four buttons: Mouse 1986 · Chimeric 1994 (a fragment) · Humanized 1997 · Fully human 2002. Notes: "Year of the first US approval of this kind of antibody, for any disease. The example drugs bind different targets; the reaction is typical of the kind." and the source letters (-o- mouse, -xi- chimeric, -zu- humanized, -u- human), with "Names chosen since 2017 drop these letters". A change recolours the domains in place, stem first, arm ends last. Hover, tap or keyboard names each part.
  LAYOUTS: desktop, the drug near the middle, the loupe on open ground to its right, below the cell, the name bottom left and the meters bottom right; tablet, the loupe beside the bound arm, below the cell; phone, the loupe at the top, left of the cell; on both, the name and the meters below the drawing.
  REDUCED MOTION: each stop lands at once.
steps:
  1. Mouse (-o-, as in ibritumomab): every part is mouse protein. The tip binds the target well, but within weeks anti-drug antibodies bind all over the molecule.
  2. Chimeric (-xi-, as in rituximab): human constant regions replace the mouse's, leaving mouse protein only in the variable regions at the arm tips. Binding to the target is unchanged, and fewer anti-drug antibodies attach.
  3. Humanized (-zu-, as in trastuzumab): only the six loops at each arm's end (one set is magnified), plus a few supporting amino acids beside them, are still mouse. The supports keep the loops in shape, so binding holds.
  4. Fully human (-u-, as in daratumumab): a new antibody picked from human antibody genes, so it contains no mouse protein. Now and then an anti-drug antibody still attaches at the tips, whose shape is new to the body.
alt: A Y-shaped drug antibody holds a target on a cancer cell with the end of one arm; a magnifier shows the six short loops (CDRs) there that form the binding site. A slider replaces mouse-derived parts (slate blue, hatched) with human parts (ochre) in four stages: mouse, chimeric, humanized and fully human, with ibritumomab, rituximab, trastuzumab and daratumumab as the example drugs. Binding stays strong, while the patient's own antibodies attached to the drug fall from five to two and then to one. At first they bind mouse parts all over the molecule; the one left on the fully human antibody binds an arm tip, whose shape is new to the body.
:::

:::deep-dive Reading a -mab's name, and why new antibodies no longer end in -mab
Antibody drugs get their generic names (International Nonproprietary Names) from the World Health Organization. The first antibody scheme, adopted in 1991, built names from a random prefix, a target infix, a source infix and the stem *-mab*.[^4] So *ri·tu·xi·mab* is "tu" for tumor plus "xi" for chimeric.

**2016–17: the source letters were dropped.** WHO experts saw no scientific basis for ranking source infixes, worried that the more "human" ones had become a mark of prestige, and were running out of distinct names. The tumor infix also became *-ta-*,[^4] hence the many recent cancer drugs ending in *-tamab*, like teclistamab and tarlatamab.

**2021–22: the end of -mab.** With nearly 880 names already ending in *-mab*, distinctive new ones had become hard to find. In October 2021 the WHO retired the stem for new drugs and replaced it with four that describe the molecule's *structure*:[^4]

- **-tug**: an unmodified, full-length, single-target antibody.
- **-bart**: a full-length, single-target antibody with a deliberately engineered constant region, often in the Fc region ("artificial").
- **-mig**: a bispecific or multispecific antibody of any shape.
- **-ment**: a single-target fragment, such as Fab arms without a full Fc region.

The changes are not retroactive. Drugs named earlier keep their names, so most antibodies approved in 2025 and 2026, such as the myeloma engager linvoseltamab, still end in *-mab*;[^4][^1] the first drug with one of the new endings, narlumosbart (for a bone tumor), was approved in China in 2023.[^37] Tebentafusp ends in yet another stem, *-fusp*, for engineered fusion proteins;[^4] its targeting end is not an antibody at all.
:::

## Three jobs for a naked antibody

The simplest antibody drugs carry nothing extra: no attached drug and no second kind of arm. Doctors call them {{naked-antibody|"naked" antibodies}}. Depending on what they bind, they block a signal, mark a cell for destruction, or starve a tumor of blood.

### Block: jamming a growth signal

Cells decide whether to divide partly in response to outside signals, which they detect with {{receptor|receptors}}: proteins with a binding site outside the cell and a signaling part inside. In about 15–20% of breast cancers, the cells carry extra copies of the {{gene|gene}} for one such receptor, {{her2|HER2}} ([Chapter 6](06-cancer.html)), and express it densely on their surface,[^5] where HER2 molecules pair up and activate one another.[^31] The excess makes these tumors unusually aggressive.[^6] Trastuzumab (Herceptin), an antibody against HER2 approved in 1998,[^3] binds the receptor and damps some of that signaling.[^31] In the pivotal trial, led by the UCLA oncologist Dennis Slamon, adding it to {{chemotherapy|chemotherapy}} for {{metastasis|metastatic}} HER2-positive breast cancer extended median survival from about 20 to 25 months.[^6] Trastuzumab probably does more than block, though: through its Fc region it also marks HER2-rich cells for immune attack.

A related antibody, cetuximab (Erbitux), blocks {{egfr|EGFR}} (epidermal growth factor receptor), a receptor of the same family as HER2. An activated EGFR passes its signal inward along a chain of relay proteins. One of the first in the chain is {{kras|KRAS}}. In about 40% of colorectal cancers, a {{mutation|mutation}} locks KRAS in its active state, so it signals continuously whatever happens at the receptor.[^7] (Real cells have several parallel chains; this is the simplest version.)

In a 2008 analysis of a cetuximab trial, patients whose tumors had normal KRAS lived about twice as long with the drug as with supportive care alone (median 9.5 vs 4.8 months). Patients with mutant KRAS gained nothing.[^7] Colorectal tumors are now tested for mutations in KRAS and its close relatives (the RAS family) before these antibodies are considered. One KRAS mutation, G12C, found in about 3–4% of metastatic colorectal cancers, is an exception, because there are drugs that block the mutant protein itself.[^40] In colorectal tumors, signals from EGFR soon overcome that block, so the drugs are given with an antibody against EGFR; the FDA first approved such a pair in 2024.[^41][^17]

**Blocking a signal helps only if the cancer still depends on that signal at that point in the chain.**

:::figure ch09-wiring
title: When blocking the receptor stops working
goal: After using this, the reader understands that an antibody blocking a growth receptor silences the "divide" signal only if nothing further down the chain is stuck on, which is why cetuximab fails in tumors with mutant KRAS.
kind: explorer
stage: focus
spec: |
  One route, from the cell surface to the nucleus, in four states (2 × 2): cetuximab off/on × KRAS normal/mutant. Molecular scale, tagged "Illustrative" and "Not to scale"; the note "Simplified: real cells have several parallel chains" stays on the stage in every state.
  SCENE. A cancer cell's membrane across the stage, outside above, the edge of the nucleus at the bottom (lower right on desktop). Two EGFR receptors in plum, each with four outer domains (I and III hold the growth factor between them; II, a paler rod, carries the arm that pairs; IV is the stalk), one helix through the membrane and a two-lobed kinase inside. With a growth factor (a small protein such as EGF or TGF-α, often made by the tumor; teal, its own shape, not a cytokine's) bound, each receptor stands upright, the two pair by their second domains and their kinases touch and switch each other on; without one, each folds down on itself. A few unbound growth factors drift outside in every state. KRAS hangs from the membrane's inner face by its lipid anchor (the adaptors between it and the receptor are not drawn), drawn slightly over its neighbours' scale because it is the figure's subject: a body and a lever, shut against the body when off, swung out when on. The lever stands for KRAS's switch regions. Two relay proteins (in reality RAF, MEK and ERK; named "further links in the chain", never "two") carry the signal through a nuclear pore to a gene, a dark stretch of a DNA helix. Each link of the route is a viridian arrow when the signal passes and a thin grey one when it does not; each part of the route (the receptors' kinases, KRAS, the relays) is deep while it signals and pale while silent, and the "+" chip at the gene is filled (on) or a dashed ring (off).
  CONTROLS. Toggle "Add cetuximab" (off at load). Segmented "Tumor's KRAS: Normal | Mutant" appears once the drug has been switched on, with the prompt "Now try a tumor whose KRAS is mutated." (gone after KRAS is changed). The caption follows the state.
  STATES. a) Normal, no drug: growth factors bound, receptors paired, every link lit: "Signal to divide". b) Normal + cetuximab: one cetuximab per receptor, a chimeric IgG1 (mouse variable domains slate and hatched, the drug's dark hinge, its ordinary Fc pointing away and unlabelled), covers domain III with one arm tip; the growth factors wait outside behind a carmine ⊣ ("Blocked"), the receptors stand folded and apart, KRAS's lever shuts and every link is grey: "No signal to divide". c) Mutant, no drug: as a, the receptor end at full strength (it still signals; the mutation makes it redundant, not absent), but a vermilion residue is lodged in KRAS's hinge: the mutation, one changed amino acid (most often at codon 12 or 13), which keeps the lever from shutting: "stuck on". d) Mutant + cetuximab: the receptors are blocked and silent, yet the signal starts at KRAS and reaches the gene.
  This figure shows blocking only. Flagging belongs to ch03-antibody; cetuximab's Fc is ordinary and may also recruit NK cells. No numbers on the stage (the 40% and 9.5 vs 4.8 months stay in the text). No HER2.
  Hover, tap or keyboard names each part: growth factor, EGFR, its kinases, KRAS and its mutation, relay proteins, the gene, cetuximab and its mouse-derived tips. Captions are the steps below, one per state: a, b, c, d.
  LAYOUTS: desktop, the route runs left to right under the membrane; tablet and phone, from KRAS it turns down at the right to the nucleus.
steps:
  1. A growth factor binds EGFR, and a signal runs down the chain of relay proteins inside the cell. The cell gets the signal to divide.
  2. Cetuximab covers the site where the growth factor would bind. The growth factor cannot bind, so the receptors stay silent: no signal to divide.
  3. This tumor’s KRAS is mutated and stuck on. It sends the divide signal nonstop, whatever happens at the receptor.
  4. Cetuximab still blocks the receptor, but it no longer matters: the signal starts below the blockade. That is why colorectal tumors are tested for RAS mutations before this drug is used.
alt: A cancer cell's membrane with two EGFR receptors, and inside the cell a chain that runs from KRAS, anchored to the membrane, through relay proteins to a gene in the nucleus. With a growth factor bound to each receptor, the receptors stand upright and pair, and the signal runs down the chain to the gene: signal to divide. Cetuximab covers the site where the growth factor binds, so each receptor folds down, apart from the other, and the whole chain falls silent. In a tumor with mutant KRAS, one changed amino acid keeps KRAS stuck on: the signal reaches the gene whether or not cetuximab blocks the receptors. When they are blocked, it starts at KRAS.
:::

### Mark: coating a cell for attack

The second job uses the Fc region. Rituximab (Rituxan) binds {{cd20|CD20}}, a protein on nearly all B cells, including the cancerous B cells of most B-cell {{lymphoma|lymphomas}}. Approved in 1997, it was the first antibody approved in the United States to treat cancer.[^3] Once rituximab coats a lymphoma cell, its exposed Fc regions are bound by the immune components described in [Chapter 3](03-adaptive.html). {{nk-cell|NK cells}} bind them through their {{fc-receptor|Fc receptors}} and release cytotoxic granules, a process called {{adcc|antibody-dependent cellular cytotoxicity}} (ADCC). {{complement|Complement}} proteins, activated by the clustered Fc regions, form pores in the cell's membrane ({{cdc|complement-dependent cytotoxicity}}), and {{macrophage|macrophages}} engulf the coated cell ({{adcp|antibody-dependent cellular phagocytosis}}).[^8]

CD20 is missing from two cell types that matter here: the blood-forming cells in the {{bone-marrow|bone marrow}} that make new B cells, and plasma cells, which already secrete antibodies. So healthy B cells destroyed along with the cancer grow back, usually within 6 to 12 months, and much of the patient's existing antibody protection remains.[^9]

In a 2002 trial in older patients with diffuse large B-cell lymphoma, the most common aggressive lymphoma, adding rituximab to standard chemotherapy raised complete remissions (no detectable lymphoma after treatment) from 63% to 76% and cut the risk of death by about a third.[^10] That combination became the standard treatment worldwide.

### Starve: neutralizing a signal

In the third job, the antibody never binds a cancer cell; it neutralizes a signal the tumor depends on. A growing tumor needs a blood supply, and its cells secrete a signaling protein, {{vegf|VEGF}}, that makes nearby blood vessels sprout new branches toward them. Bevacizumab (Avastin) circulates in the blood, binds VEGF and neutralizes it before it reaches the vessels.

In 2004, adding bevacizumab to chemotherapy for metastatic colorectal cancer extended median survival from 15.6 to 20.3 months; because healthy vessels need VEGF too, it can raise blood pressure.[^11]

Neutralizing a signal the body also needs has the same drawback outside cancer. Infliximab (Remicade) binds and neutralizes {{tnf|TNF}}, an inflammatory signaling protein ([Chapter 2](02-innate.html)), to treat rheumatoid arthritis, but TNF also helps keep tuberculosis in check, and some patients developed tuberculosis within months of starting the drug.[^30]

:::deep-dive Does trastuzumab block HER2 or mark the cell?
HER2 is an unusual receptor: no {{ligand|ligand}} (signal molecule) is known to bind it, and besides pairing with other HER2 molecules it pairs with relatives such as EGFR.[^31] With no ligand to keep out, "blocker" is a loose label for trastuzumab, and its Fc region may matter as much.

In 2000, Jeffrey Ravetch's lab tested trastuzumab and rituximab in mice lacking the activating Fc receptors that immune cells use to bind antibody Fc regions. In these mice, the drugs could no longer stop tumor growth. Antibodies engineered so their Fc regions could not bind those receptors failed as well, even in mice with intact Fc receptors. Mice lacking an *inhibitory* Fc receptor, which normally damps the response, showed stronger antibody-driven killing.[^12] In mice, at least, recruiting immune cells through the Fc region was a dominant part of how these antibodies worked.

In patients the answer is probably "both, in proportions that vary by drug, tumor and person." The practical result was **Fc engineering**: altering the Fc region on purpose. Antibodies meant to recruit immune cells can be given Fc regions that bind activating Fc receptors with higher {{affinity|affinity}}. Antibodies that bind T cells, such as PD-1 blockers and T-cell engagers, could mark those T cells for destruction.[^33] Most PD-1 blockers therefore use IgG4, a natural antibody subclass whose Fc region binds most Fc receptors only weakly ([Chapter 8](08-checkpoints.html)),[^42] and most T-cell engagers get silenced Fc regions that barely bind them.[^18] Trastuzumab and cetuximab keep ordinary ones.
:::

## Armed antibodies: antibody–drug conjugates

Monoclonal antibodies brought medicine close to Paul Ehrlich's "magic bullet" (see the [Interlude](interlude-history.html)), a drug that reaches only the cells it is aimed at. An {{adc|antibody–drug conjugate}}, or ADC, attaches a cytotoxic (cell-killing) drug to the antibody, joining the antibody's selectivity to chemotherapy's power to kill. It has three parts:[^13]

- The **antibody** binds a protein abundant on cancer cells.
- The {{linker|linker}} is a chemical tether designed to stay intact in the blood and release the drug inside the target cell.
- The {{payload|payload}} is a chemotherapy drug far too toxic to be given on its own.

The ADC binds its target, and the cancer cell, which constantly draws parts of its surface membrane inward, takes in the ADC and its target together, a process called {{internalization|internalization}}. They arrive in an {{endosome|endosome}}, a membrane-bound vesicle that fuses with a {{lysosome|lysosome}}, the cell's acidic degradation compartment. There, proteases (protein-degrading enzymes) cleave the linker or digest the antibody, releasing the payload. The payload then disrupts the microtubules (protein fibers the cell needs to divide) or breaks its DNA, and the cell dies.

Nothing steers an ADC to its target. It circulates until it happens to bind, and only around 0.1% of an injected dose of a tumor-targeting antibody reaches the tumor at all.[^13] The payload therefore has to be lethal in tiny amounts, and some of it ends up in the wrong place: linkers can break early, and healthy cells carrying a little of the target take up the drug too. **Much of an ADC's toxicity comes from its payload, not its antibody.**

Two details decide how an ADC behaves: how many payload molecules each antibody carries on average (its {{drug-to-antibody-ratio|drug-to-antibody ratio}}, or DAR), and whether the released payload can cross cell membranes. If it can, some escapes the dying cell and kills its neighbors. This {{bystander-effect|bystander effect}} matters because tumors are {{tumor-heterogeneity|heterogeneous}} ([Chapter 6](06-cancer.html)): some cells carry plenty of the target, others little or none.

Two drugs built on trastuzumab show the difference. Trastuzumab emtansine (T-DM1, Kadcyla), approved in 2013, has a DAR of about 3.5. Its linker is non-cleavable: lysosomal proteases must digest the whole antibody, and the payload comes out with a charged fragment of linker attached that keeps it from crossing membranes, so it stays trapped in that cell. Trastuzumab deruxtecan (T-DXd, Enhertu) has a DAR of about 8 and a cleavable linker, and its payload crosses membranes.[^13][^14] In the lab, T-DXd killed HER2-negative cancer cells mixed among HER2-positive ones; T-DM1 did not.[^14] In a head-to-head trial in HER2-positive metastatic breast cancer, 76% of patients on T-DXd were alive without cancer growth after a year, versus 34% on T-DM1.[^15]

Many breast cancers labeled "HER2-negative" in fact carry *some* HER2, and existing HER2 drugs, including plain trastuzumab, had not helped them. In a trial in these "HER2-low" cancers, T-DXd extended median survival from 16.8 to 23.4 months compared with chemotherapy.[^16] The likely reason is the design just described: even a little HER2 gives an antibody carrying eight payload molecules a place to bind and be internalized, and a payload that crosses membranes reaches neighbors that have none. The FDA's 2022 approval for HER2-low breast cancer created a new treatment category.[^17]

The payloads have costs: in the HER2-low trial, 12% of patients on T-DXd developed {{interstitial-lung-disease|lung inflammation}} and 0.8% died of it, so patients are watched closely for cough or breathlessness.[^16] Other ADCs now treat bladder cancer and triple-negative breast cancer, which lacks HER2 and the hormone receptors that other breast-cancer drugs target.

:::key-idea
A blocking antibody works only if its target *matters* to the cancer. An antibody that recruits immune cells, or an ADC, needs its target only as an *address*: a surface protein that marks the cell and, for an ADC, is internalized so the payload can get in.
:::

:::figure ch09-adc
title: Anatomy of an antibody–drug conjugate
goal: After using this, the reader understands how an antibody–drug conjugate delivers its payload inside a cancer cell, and how a payload that can cross membranes also kills nearby cells with little or no target, while cells out of reach survive.
kind: stepper
stage: focus
spec: |
  A 5-STEP STEPPER (ctx.ui.stepper, guided then free). Steps 1–4 run with T-DXd only, in a window on
  the edge of one HER2-rich cancer cell. The whole cell stands beside the window (above it on tablet and
  phone), a dashed ring marking the magnified edge; it is the one that dies. The view goes down once with
  the drug, from the surface to the inside, where the edge of the nucleus stands in the corner. Step 5 is
  a patch of seven cells and only then reveals one extra control (a T-DXd / T-DM1 switch, with Play).
  Stage tags: "Not to scale" and "Illustrative".

  THE ADC: the kit's drug IgG (ochre, ink outline, dark hinge, orange binding loops) carrying payloads
  drawn as dark hexagons on thin slate linkers. Never stars and no radiation symbols. T-DXd: 8 hexagons,
  four on either side, fanning out from the hinge (the interchain cysteines), each linker with a small
  pale joint where it can be cut; key "≈8 payloads". T-DM1: 4 hexagons scattered over the constant domains
  on plain linkers (key "≈3.5 payloads on average"). Never at the binding tips. Note under the caption at
  every step: "A payload molecule is a few hundred times lighter than the antibody."

  TARGET: HER2 is two lilac lobes on a stalk, with a small deeper knob on the lobe nearer the membrane,
  where the drug binds; a simpler two-lobed pin at cell scale. One arm tip caps the knob, Fc pointing away.

  1 "Bind": the ADC binds one HER2 with one arm tip; its payload is still tied on. On wide stages another
    ADC, pale and unbound, drifts above; on tablet and phone the waiting lysosome is already in view.
  2 "Swallow": HER2 and the ADC, as one group, sit in an endosome, a closed ring of the cell's own
    membrane; on wide stages an empty HER2 sits in an open pocket (the membrane folding in); a lysosome
    waits, its proteases (notched plum shapes) inside.
  3 "Release": the lysosome has opened into the endosome; proteases cut the linkers, whose stubs stay on
    the antibody; eight hexagons lie loose, one passing through the wall, two already in the cytoplasm.
  4 "Kill": the hexagons reach the nucleus; the DNA is broken at three gaps, a hexagon wedged in a
    topoisomerase I clamp at each (the payload jams the enzyme; it is never drawn as a cutter); the
    antibody lies in three pale pieces in the lysosome; the whole cell turns apoptotic (pale, shrunken,
    blebs, nucleus in pieces). Nothing explodes or flashes.

  STEP 5 "Neighbors": 7 cancer cells. 3 HER2-rich (six HER2 each), 2 HER2-low (two each), one with no
  HER2 among the rich cells, and one with no HER2 two cell-widths from any loaded cell. Living cells are
  deep, dead ones pale and shrunken, their HER2 kept. A loupe at the membranes between a HER2-rich cell
  and its no-HER2 neighbor shows what the freed payload does there. The drug and its key stand top left.
  - T-DXd: bare hexagons in every cell of the cluster (four or five per rich cell, more than T-DM1
    leaves there; two in each low cell and in the no-HER2 neighbor), crossing membranes between them
    and thinning out short of the far cell. The rich and low cells die, and so does the no-HER2
    neighbor; the far cell survives.
  - T-DM1: each hexagon keeps a stub of linker and the antibody's lysine (an ochre bead, the charge),
    scattered through the cytoplasm of the cell that took it in, never touching a membrane: two or three
    per rich cell, one per low cell, none outside. Only the rich cells die; the low cells survive (too
    little drug gets in), and both no-HER2 cells survive.
  A second note under the caption at step 5: "Not shown: payload that leaks into the blood or is taken up by
  healthy organs, the main source of side effects such as lung inflammation."

  REDUCED MOTION: each step lands on its end state.
  DO NOT: put payloads on the arm tips; show the ADC killing distant cells; let every cell die; imply
  radioactivity; show any numbers of cells killed.
steps:
  1. An antibody–drug conjugate circulates in the blood, seeps into the tumor and binds HER2 on a cancer cell with one of its arms. The small hexagons attached to it by linkers are the payload, still joined to the antibody and harmless for now. Most of the dose never reaches the tumor at all.
  2. The cell keeps drawing patches of its surface membrane inside. HER2 goes in only slowly, but some is taken in with the drug still bound, enclosed in an endosome.
  3. The endosome fuses with a lysosome. Proteases there cleave the linker and release the payload.
  4. The released payload reaches the nucleus and jams an enzyme that cuts and reseals DNA, so breaks build up. The cell dies.
  5. T-DXd's payload crosses membranes, so some escapes into nearby cells and kills them too, even cancer cells with no HER2; a cell out of reach survives. This is the bystander effect. Switch to T-DM1: its linker cannot be cut, so the payload comes free only when proteases digest the antibody, and it keeps its linker and one amino acid, which is charged and traps it inside the first cell.
alt: A step-by-step figure of an antibody–drug conjugate, set in a magnified view of a cancer cell's edge beside the whole cell. An antibody carrying eight small payload hexagons on linkers binds HER2 with one arm and is taken inside in an endosome, which fuses with a lysosome, where proteases cut the linkers; the freed payload reaches the nucleus and jams an enzyme that cuts and reseals DNA, so breaks build up and the cell dies. The last step shows seven cancer cells with much, little or no HER2. Trastuzumab deruxtecan's payload crosses membranes and kills all six cells of the cluster, including one with no HER2, while a cell with no HER2 two cell-widths away survives; with trastuzumab emtansine the payload stays in the cell that took it in, and only the three HER2-rich cells die.
:::

:::deep-dive ADC design: linkers, payload counts and the bystander trade-off
**Linkers.** A linker has to survive days in the blood, then release its payload inside the target cell. *Cleavable* linkers exploit conditions inside the cell: acid-sensitive bonds (in gemtuzumab ozogamicin, the first ADC), disulfide bonds that break in the cell's chemically "reducing" interior, or short peptides cleaved by lysosomal proteases such as cathepsins. *Non-cleavable* linkers, as in T-DM1, release their payload only after the whole antibody is degraded.[^13]

**More is not always better.** The DAR of approved ADCs ranges from 2 to 8. Heavier loading makes an ADC more potent in a dish but can backfire in the body. In mice, a version of brentuximab vedotin with a DAR of 8 was cleared five times faster than one with a DAR of 2, and it was more toxic without working better. The {{hydrophobic|hydrophobic}} (water-repelling) payload–linker units seem to make the molecule easier for the liver to clear; more hydrophilic linker designs avoid this.[^13]

**The bystander trade-off.** In mice carrying a mix of HER2-positive and HER2-negative tumor cells, T-DXd suppressed the HER2-negative cells. It did *not* affect HER2-negative tumors implanted on the other side of the body, so the bystander effect is local.[^14] The same leakiness, though, puts more payload in places it was not aimed.

**A rocky history.** The first ADC, gemtuzumab ozogamicin (2000), was withdrawn and later re-approved (see the [Interlude](interlude-history.html)); brentuximab vedotin (2011) and T-DM1 (2013) restarted the field.[^13] Today ADCs are among the busiest areas of cancer drug development.[^1]
:::

## Bispecific antibodies: T-cell engagers

A {{t-cell|T cell}} reacts only if its {{tcr|T-cell receptor}} (TCR) matches a {{peptide|peptide}} displayed on another cell's {{mhc-class-i|MHC class I}} molecules, the "shop window" of [Chapter 4](04-presentation.html). Each T cell carries one receptor specificity, and for any given target only about one T cell in 10,000 to a million matches, usually toward the rare end. Tumors can also hide by losing class I ([Chapter 7](07-escape.html)).

A {{bispecific-antibody|bispecific antibody}} has two different binding sites. In a {{t-cell-engager|T-cell engager}}, one site binds a protein on the cancer cell's surface. The other binds {{cd3|CD3}}, the set of signaling chains attached to the T-cell receptor on *every* T cell, whatever its receptor specificity.[^18] The drug physically bridges the T cell to the cancer cell. Engagers bound only to a T cell barely activate it, but the many held on a cancer cell's surface gather T-cell receptors at the point of contact and trigger them, much as a matching peptide on class I does.[^38] In cell culture, two engagers did not detectably activate T cells, even at high concentrations, unless cells carrying their target were present.[^39] The activated T cell forms an {{immunological-synapse|immunological synapse}}, the tight contact of [Chapter 5](05-t-cells.html), and releases perforin and granzymes into it. Engagers bind and dissociate like any antibody rather than locking the cells together, so after one kill the T cell can detach and move to the next; in the lab, single T cells bridged this way killed several target cells in a row.[^34]

The two-factor authentication of Chapter 4 does not stand in the way. That check governs a naive T cell's *first* activation in a lymph node. Engagers mostly recruit antigen-experienced T cells, already activated by past infections, and these can kill without the second signal.[^19]

Bypassing the T cell's own recognition has three consequences:

1. **Almost any antigen-experienced T cell nearby can become a killer**, not just the rare one with a matching receptor.
2. **Losing class I does not protect the tumor**, because the engager never uses class I.
3. **Many T cells can be activated at once.** That can release a surge of {{cytokine|cytokines}}, the immune system's signaling proteins, causing {{crs|cytokine release syndrome}} (CRS): fever, falling blood pressure and, at worst, organ failure.

In the {{cancer-immunity-cycle|cancer-immunity cycle}} of [Chapter 7](07-escape.html), engagers make the first three steps (release, presentation and priming) unnecessary, and most also replace recognition, because they bind a surface protein on the cancer cell without needing MHC class I. The T cells must still reach the tumor, get in and kill.

The first T-cell engager approved in the US, blinatumomab (Blincyto), arrived in 2014.[^17] It links {{cd19|CD19}}, found on B cells and on B-cell {{leukemia|acute lymphoblastic leukemia}}, to CD3. In adults whose leukemia had relapsed or resisted treatment, it extended median survival from 4.0 to 7.7 months compared with chemotherapy.[^20]

Next came engagers that target CD20 on B-cell lymphomas, and engagers for myeloma.[^17] Teclistamab (Tecvayli) links {{bcma|BCMA}}, a protein on myeloma cells and healthy plasma cells, to CD3. In patients who had run out of the main drug classes, 63% responded.[^21] It then moved to earlier treatment: in myeloma that had come back after one to three treatments, teclistamab plus daratumumab (Darzalex), a naked antibody that binds CD38 and marks myeloma cells for immune attack, kept an estimated 83% of patients alive without cancer growth at three years, versus 30% on a standard combination. The cost was mainly infections: 7.1% of patients died of complications during treatment, versus 5.9% on the standard combination.[^22] Even so, more patients were alive overall with the combination, and the FDA approved it in March 2026.[^17]

Solid tumors were harder than these {{blood-cancer|blood cancers}}: few surface proteins sit on cancer cells but not on vital healthy tissue, and T cells must physically get into the tumor. The first US engager for a solid tumor, approved in 2022, was tebentafusp, a TCR-based engager (described below) that recognizes a peptide displayed on class I rather than a surface protein. The first for a more common cancer came in small-cell lung cancer, a fast-growing type with few options after first-line chemotherapy (the first treatment given) fails. These tumors often display very little class I,[^23] which hides them from ordinary T cells but not from an antibody-based engager. Tarlatamab (Imdelltra) links {{dll3|DLL3}} to CD3; DLL3 is a protein these tumors commonly carry on their surface but healthy adult tissues largely lack.[^35] In a randomized trial tarlatamab extended median survival from 8.3 to 13.6 months compared with chemotherapy, with fewer severe side effects (54% vs 80% of patients), though cytokine release still needs monitoring after the first doses.[^24] It won accelerated approval in 2024 and full approval in November 2025.[^17] In the interim analysis of a phase 3 trial, published in October 2026, adding tarlatamab to a checkpoint inhibitor given as maintenance (continuing treatment once first-line chemotherapy is over) extended median survival from 12.7 to 21.1 months, counted from the start of maintenance.[^25]

An engager cannot create T cells; it works only with the ones that reach the tumor, which is one reason it fails in many "cold" tumors, those with few T cells inside (Chapter 7). Even in small-cell lung cancer, tumors shrank in only about four in ten patients in an early tarlatamab trial.[^26]

:::deep-dive Why blinatumomab needs a pump
A normal antibody lasts in the blood for weeks because of its Fc region. Cells lining blood vessels constantly take up plasma and send its contents to lysosomes for degradation, but the Fc region binds a recycling receptor, FcRn (the neonatal Fc receptor), that returns the antibody to the blood. Small proteins without an Fc region are also quickly filtered out by the kidneys.

Blinatumomab is two {{scfv|single-chain variable fragments}} (scFvs) joined end to end, with no Fc region. Each scFv is the pair of variable regions from one antibody's heavy and light chains, linked into a single protein chain. The whole molecule is about a third the size of a normal antibody. Its {{half-life|half-life}} is about two hours. To keep a steady level in the blood, patients receive it as a continuous infusion through a small portable pump, typically for four weeks at a time, followed by a break.[^9] The break may help the T cells recover: in the lab, T cells exposed without pause to a similar engager became exhausted ([Chapter 5](05-t-cells.html)), and drug-free intervals restored their killing.[^43]

Most newer engagers carry an Fc region. Some, like teclistamab, are built on a full-size antibody; others, like tarlatamab, are blinatumomab-style molecules with an Fc region attached. Either way, they keep the part of the Fc region that binds FcRn, so they last long enough to be given weekly or less often. The rest of the Fc region is silenced so that it barely binds Fc receptors, and NK cells and macrophages do not attack the T cells the drug has bound.[^18] Designers also tune the affinity of the CD3-binding arm and how gradually doses ramp up, which shifts the balance between killing and cytokine release.
:::

:::key-idea
A T-cell engager ignores the T cell's own receptor specificity. It turns nearby T cells into potential killers of whatever its other arm binds, which is the source of both its effectiveness and its danger.
:::

### Tebentafusp: an engager that reads class I

Tebentafusp (Kimmtrak) is a TCR-based engager: it replaces the tumor-binding antibody arm with an engineered *T-cell receptor*, fused to an antibody fragment that binds CD3.[^27] A natural TCR binds its target too weakly to hold on as a free-floating drug, so tebentafusp's was engineered to bind as tightly as a strong antibody.[^36] Unlike an antibody, it reads the class I display: it recognizes a peptide from gp100, a protein made by pigment cells and melanomas, displayed in one particular human class I type, {{hla|HLA}}-A*02:01. Because peptides in class I come from *inside* the cell, this reaches targets that antibodies, which see only surface proteins, cannot.

The limits follow from Chapter 4. HLA types differ from person to person, so tebentafusp works only for patients who carry HLA-A*02:01, a type common in people of European ancestry but far from universal. Every patient is tested first, and a tumor that stops displaying class I is invisible to the drug.

It was tested in metastatic uveal melanoma, an eye cancer with few mutations (partly why checkpoint inhibitors do little against it), in which no drug had ever been shown to extend survival. Tebentafusp raised one-year survival from 59% to 73%.[^27] Its common side effects reflect its design: fever (in 76% of patients), a sign of cytokine release, and rash (83%), because healthy pigment cells in the skin carry gp100 too.

:::figure ch09-bridge
title: Bridging T cells to a tumor
goal: After using this, the reader understands that an antibody-based T-cell engager lets ordinary T cells kill a cancer cell without a matching receptor and even when the tumor hides its class I shop window, whereas a TCR-based engager (tebentafusp) needs that shop window and the right HLA type.
kind: simulation
stage: focus
spec: |
  ONE IDEA: who can recognize the tumor. No dosing control and no cytokine chart (Chapter 10 owns the CRS
  curve). Stage tags: "Not to scale" and "Illustrative" (the count is a teaching model).

  TWO LINKED VIEWS. A dashed ring in the field marks the contact that the close-up magnifies.
  - TISSUE FIELD: a cluster of 8 cancer cells (plum) on a tumor ground, among patrolling T cells: 42 on
    desktop, 34 on tablet, 22 on phone, about 85% killers (blue) and 15% helpers (paler blue), in their
    experienced form (naive T cells never patrol tissue). Each cancer cell carries surface proteins (lilac,
    round heads) and MHC class I (stone), one of which holds the tumor peptide (a plum knob). Exactly
    one killer T cell matches that peptide: it has an ochre ring. A T cell in contact is drawn larger, with
    its receptor and green granules. Destroyed cells stay as pale, shrunken, fragmenting ones. Under the
    field, "Cancer cells destroyed: x of 8" with eight marks.
  - CLOSE-UP (a lens; on the phone a rectangular window): the T cell's membrane above, the cancer cell's
    below. On the cancer cell, MHC class I stands left with its peptide and the surface protein right, in
    the same places in every state. The T cell's receptor (blue, orange loops) stands with its grey CD3
    chains between them, except the matching receptor, which stands over class I. The tumor or gp100
    peptide is a row of plum beads (a self protein's peptide that marks a tumor). While the signal is on, a
    green "+" sits at the receptor's tails and a granule lies open to the cleft, releasing perforin and
    granzymes; while it is off, a dashed ring stands in the plus's place. Lost class I leaves a dashed
    outline, never an empty cup. Another HLA type has a browner groove and a grey peptide.

  ENGAGERS (distinct from the natural TCR and from Chapter 10's CAR):
  - Antibody-based: two small ochre binding ends joined by a dark linker, no Fc drawn. One end holds the
    surface protein, the other CD3; the T cell's own receptor stays pale and binds nothing.
  - Tebentafusp: a blue TCR end with orange loops, joined by a dark linker to an ochre anti-CD3 end. It
    binds only the gp100 peptide in HLA-A*02:01.

  CONTROLS (HTML, under the stage): segmented "Engager": "None" | "Antibody-based (e.g., blinatumomab,
  tarlatamab)" | "TCR-based (tebentafusp)"; toggle "Tumor loses MHC class I"; "Replay". Only with
  tebentafusp, a text button: "What if the patient has a different HLA type?" / "Back to HLA-A*02:01".
  Footnote, always visible: one matching T cell in about 40 is shown so it can be found; in reality about
  one naive T cell in 10,000 to a million matches a given target.
  HANDS-ON: the engager in the close-up can be taken out and put back (drag, tap then tap, or keyboard).
  Its tray under the close-up shows its empty outline and says what to do. It is pulled into the site it
  fits and turned away from the one it does not. While it is out nothing is bridged: living cancer cells,
  no signal, 0 of 8, "No bridge yet".

  STATES (each opens on a still; a headline over the field says what happens):
  - None: the matching T cell binds a cancer cell by the tumor peptide; 2 of 8 destroyed.
  - None, class I lost: the matching receptor faces bare membrane; 0 of 8.
  - Antibody-based: ordinary T cells are bridged by the surface protein; 6 of 8, and the same with class I
    lost. The matching T cell stands aside, "not needed" or "nothing to bind".
  - TCR-based: ordinary T cells are bridged by gp100 in HLA-A*02:01; 4 of 8.
  - TCR-based with class I lost, or with another HLA type: tebentafusp floats loose; 0 of 8.
  Replay runs an 18 s simulation with random walks: a killer binds, its target shrinks and fragments, and
  the killer detaches intact and moves on.

  LAYOUTS: desktop, field left, close-up right, count and tray below; tablet and phone, field above,
  close-up below, its parts numbered and named in a key.
  REDUCED MOTION: no wandering; the still of the chosen settings with its count.
  ACCURACY NOTES: CD3 is on all T cells, helpers included; engagers do not need the T cell's own receptor
  to match; kills use the T cell's own granules; engagers bind and let go rather than locking; they bridge
  cells that touch and never drag T cells across distances. Captions are the steps below, one per state
  (the antibody-based engager has one for both).
steps:
  1. Without help, only a T cell whose receptor matches the tumor’s displayed peptide can recognize it. Here that is one cell in the crowd.
  2. The tumor has stopped displaying MHC class I. Even the one matching T cell now finds nothing to recognize.
  3. The engager binds a protein on the cancer cell’s surface and CD3 on any T cell it meets. Ordinary antigen-experienced T cells become killers, and losing class I does not help the tumor.
  4. Tebentafusp reads class I. It binds only the gp100 peptide presented on HLA-A*02:01, then binds CD3 on passing T cells.
  5. With no class I on the surface, tebentafusp has nothing to read, so a TCR-based engager cannot recognize this tumor.
  6. This patient’s HLA molecules display different peptides, or display them differently, so tebentafusp finds nothing it recognizes. That is why patients are tested for HLA-A*02:01 first.
alt: A tissue field of patrolling T cells around eight cancer cells, beside a molecular close-up of one contact between a T cell and a cancer cell. Without an engager, only the one killer T cell whose receptor matches the tumor peptide in MHC class I can kill, and two of the eight cancer cells are destroyed; if the tumor loses MHC class I, even that T cell finds nothing to bind and none is destroyed. An antibody-based engager bridges a surface protein on the cancer cell to CD3 on ordinary T cells, whose own receptors do not match, and works just as well when MHC class I is lost: six of the eight are destroyed either way. Tebentafusp, a TCR-based engager, bridges the gp100 peptide on HLA-A*02:01 to CD3 on ordinary T cells, and four of the eight are destroyed; if MHC class I is lost or the patient has another HLA type, it floats loose and no cancer cell is destroyed.
:::

:::deep-dive Field guide: the antibody drugs in this chapter, and some relatives
Brand names in parentheses. "×" joins the two targets of a bispecific engager.

| Drug | Kind | Binds | Used mainly for |
|---|---|---|---|
| Trastuzumab (Herceptin) | Naked: blocks and marks | HER2 | HER2-positive breast cancer |
| Cetuximab (Erbitux) | Naked: blocks | EGFR | Colorectal cancer with normal RAS, or with KRAS G12C alongside a KRAS inhibitor |
| Rituximab (Rituxan) | Naked: marks | CD20 | B-cell lymphomas |
| Daratumumab (Darzalex) | Naked: marks | CD38 | Multiple myeloma |
| Bevacizumab (Avastin) | Naked: neutralizes a signal | VEGF | Colorectal and other cancers, with chemotherapy |
| Trastuzumab emtansine (Kadcyla) | ADC | HER2 | HER2-positive breast cancer |
| Trastuzumab deruxtecan (Enhertu) | ADC | HER2 | HER2-positive, HER2-low and some HER2-ultralow breast cancers |
| Sacituzumab govitecan (Trodelvy) | ADC | TROP2 | Advanced triple-negative breast cancer; since 2026, also as the first treatment |
| Enfortumab vedotin (Padcev) | ADC | Nectin-4 | Bladder (urothelial) cancer |
| Blinatumomab (Blincyto) | Engager | CD19 × CD3 | B-cell acute lymphoblastic leukemia |
| Teclistamab (Tecvayli), elranatamab (Elrexfio), linvoseltamab (Lynozyfic) | Engagers | BCMA × CD3 | Multiple myeloma |
| Talquetamab (Talvey) | Engager | GPRC5D × CD3 | Multiple myeloma |
| Mosunetuzumab (Lunsumio), epcoritamab (Epkinly), glofitamab (Columvi) | Engagers | CD20 × CD3 | B-cell lymphomas |
| Tarlatamab (Imdelltra) | Engager | DLL3 × CD3 | Small-cell lung cancer |
| Tebentafusp (Kimmtrak) | TCR-based engager | gp100 peptide in HLA-A*02:01 × CD3 | Uveal melanoma |

Sources: US approvals[^17]; ADC targets and uses.[^13] "Triple-negative" breast cancer lacks the hormone receptors and HER2 that other drugs target.

One combination links this chapter to the previous one. In untreated advanced bladder cancer, enfortumab vedotin plus the checkpoint inhibitor pembrolizumab became the first treatment without platinum chemotherapy to beat it on survival. Median survival was 31.5 months, versus 16.1 with platinum chemotherapy.[^28]
:::

## The price of precision

Most survival gains in this chapter are measured in months, not cures; the largest, such as the myeloma combination above, have come as these drugs moved to earlier treatment. All of them have costs, and most of these arise because almost no target exists *only* on cancer.

The commonest problem is {{on-target-off-tumor|"on-target, off-tumor" toxicity}}: the right protein, hit in the wrong place. The heart uses HER2. In the pivotal trastuzumab trial, 27% of women who received it at the same time as an anthracycline, a heart-straining chemotherapy, developed heart dysfunction, and 16% developed serious heart failure.[^6] That is why the two are no longer given at the same time.[^5] Tebentafusp's rash is the same problem in the skin.

The same problem hits the immune system itself: drugs that deplete cancerous B cells or plasma cells also deplete healthy ones, leaving patients short of antibodies. Rituximab spares plasma cells, which lack CD20;[^9] drugs aimed at BCMA do not, and with teclistamab 76% of patients had infections and 45% had severe ones.[^21]

Cytokine release syndrome, the signature risk of engagers, comes instead from activating many T cells at once. It is reduced by {{step-up-dosing|step-up dosing}}: teclistamab starts with two small doses before the full one. In its first major trial, 72% of patients had CRS, but fewer than 1% had a severe case.[^21] Engagers can also cause neurological side effects such as confusion, so first doses are given under close observation.

Finally, tumors evolve under treatment ([Chapter 7](07-escape.html)): a therapy aimed at one protein selects for cancer cells that lack it. In myeloma that relapsed after treatment aimed at BCMA or at {{gprc5d|GPRC5D}}, another myeloma surface protein (the target of the engager talquetamab), some tumor cells had deleted the target gene. Others had mutated the drug's epitope, the precise site it binds, so the protein stayed on the surface but the drug could no longer bind it.[^29] This {{antigen-escape|antigen escape}} is pushing designers toward drugs that hit two different tumor proteins at once.

:::clinic
**Before the drug, the test.** Many antibody drugs come with a test that decides who gets them:

- Breast tumors are scored for HER2. The score now separates candidates for trastuzumab (HER2-positive) from candidates for trastuzumab deruxtecan (HER2-positive, HER2-low and, in some cancers that carry hormone receptors, even "HER2-ultralow", with barely detectable HER2).[^17]
- Colorectal tumors are tested for RAS mutations before cetuximab.
- Patients with uveal melanoma are tested for their HLA type before tebentafusp.
:::

## From borrowing to building

Naked antibodies borrow the immune system's existing ways of destroying cells. ADCs borrow chemotherapy and give it an address. T-cell engagers borrow the body's most effective killer cells and direct them at a chosen target. The borrowing lasts only as long as the drug: once an engager is cleared, nothing directs the T cells at the cancer any longer. The next step is to rebuild the T cell itself, giving it a permanent synthetic receptor made from an antibody's variable regions, so that it can multiply and keep attacking on its own. That is the idea behind {{car-t|CAR-T cells}}, the subject of [Chapter 10](10-cell-therapy.html).

:::quiz
Q: A patient's colorectal tumor has a KRAS mutation that locks KRAS in its active state. Why is cetuximab, which blocks EGFR, unlikely to help?
- [ ] Cetuximab cannot reach colorectal tumors through the blood. — It reaches them; patients with normal KRAS clearly benefit.
- [ ] The mutation removes EGFR from the cell surface. — EGFR is still there and still blocked; blocking it no longer matters.
- [x] The divide signal now starts below the receptor. — Mutant KRAS sends the signal on its own, so blocking the receptor changes nothing.
- [ ] The patient's immune system destroys cetuximab before it acts. — The reason is the tumor's signaling pathway, not anti-drug antibodies.

Q: Suppose you removed rituximab's Fc region but kept its Fab arms. It would still bind lymphoma cells. Why would it kill far fewer of them?
- [x] NK cells, complement and macrophages bind the Fc region. — For an antibody that recruits immune cells, the Fc region is the part the immune system recognizes.
- [ ] Without its Fc region the antibody can no longer find CD20 on the cell. — The variable regions bind CD20, so it still binds.
- [ ] The Fc region carries a built-in toxin that kills the cell. — Rituximab carries no toxin; its Fc region recruits the immune system.
- [ ] The Fc region is what blocks CD20's growth signal. — Blocking, where it happens, is done by the variable regions; the Fc region's job is to be bound.

Q: Plain trastuzumab does not help "HER2-low" breast cancers, but trastuzumab deruxtecan (T-DXd) can. What best explains the difference?
- [ ] HER2-low tumors secretly depend on HER2 signaling. — If they did, plain trastuzumab would help.
- [ ] T-DXd blocks HER2 signaling more strongly than trastuzumab does. — Its antibody part is trastuzumab; blocking is not the point.
- [ ] T-DXd works without binding HER2. — It still needs HER2 to get into the cells.
- [x] For an ADC, HER2 only has to be an address that lets the drug in. — A little HER2 is enough to deliver the payload, which can also spread to neighbors.

Q: A tumor has lost all MHC class I, so it no longer displays peptides to T cells. Which treatment could still direct T cells to kill it?
- [ ] Tebentafusp, the TCR-based engager approved for uveal melanoma. — It reads a peptide displayed in class I, so a tumor without class I is invisible to it.
- [x] An engager linking CD3 to a protein on the tumor's surface. — It never looks at class I, so T cells can be bridged to the tumor anyway.
- [ ] A checkpoint inhibitor that releases the brakes on the tumor's own T cells. — Freed T cells still need to see a peptide in class I.
- [ ] Waiting for the rare T cell whose receptor matches. — Without class I, that T cell has nothing to recognize.
:::

:::takeaways
- Monoclonal antibodies became possible in 1975, when B cells were fused with immortal myeloma cells to make hybridomas, cell lines that produce one antibody indefinitely.
- Mouse antibodies provoke immune reactions, so engineers replaced mouse parts step by step: chimeric (-xi-, mouse variable regions on human constant regions), humanized (-zu-, only the mouse CDR loops left), then fully human (-u-). Newer names drop the source letters, and antibodies named under the rules adopted in late 2021 no longer end in -mab at all.
- Naked antibodies block growth signals (trastuzumab, cetuximab), mark cells for destruction through their Fc regions (rituximab), or bind and neutralize signals that feed tumors (bevacizumab). Blocking works only if the cancer still depends on that signal, which is why cetuximab alone fails against KRAS-mutant colorectal cancer.
- Antibody–drug conjugates use the antibody as an address for a potent payload, held by a linker until the drug is inside the cell. A payload that crosses membranes reaches neighboring cells, which likely helps explain why trastuzumab deruxtecan works in "HER2-low" breast cancer.
- T-cell engagers bridge T cells to cancer cells through CD3, bypassing receptor matching and MHC class I. They have changed treatment for several blood cancers and, more recently, small-cell lung cancer, but can trigger cytokine release syndrome. Tebentafusp reads a peptide in HLA-A*02:01, so it works only for patients with that HLA type.
- Almost no target is unique to cancer. Side effects often come from hitting the right protein in the wrong place, tumors can escape by losing or mutating the target, and most gains are still measured in months.
:::

## Glossary
- antibody | Antibody | A Y-shaped protein made by B cells. The variable regions at the ends of its two Fab arms bind one specific molecular shape, and its stem, the Fc region, is bound by receptors on immune cells and by complement.
- protein | Protein | A molecular machine built from a chain of amino acids folded into a precise shape. Most of a cell's work, including recognition, is done by proteins.
- checkpoint | Immune checkpoint | A built-in "brake" on T cells, such as PD-1 or CTLA-4. Checkpoint inhibitors are antibodies that block these brakes or their partners, such as PD-L1.
- b-cell | B cell | An immune cell that carries antibody-like receptors on its surface and, when activated, produces antibodies.
- myeloma | Myeloma (multiple myeloma) | A cancer of plasma cells, the cells that secrete antibodies, that grows mainly in the bone marrow.
- plasma-cell | Plasma cell | A fully matured B cell that secretes large amounts of a single antibody.
- hybridoma | Hybridoma | A hybrid cell made by fusing an antibody-producing B cell with an immortal myeloma cell. It makes one antibody and keeps dividing indefinitely.
- monoclonal-antibody | Monoclonal antibody | An antibody made by a population of identical cells descended from a single cell, so every molecule is the same. Drug names have traditionally ended in -mab.
- immune-system | Immune system | The body's network of cells, tissues and molecules that detects and eliminates threats while sparing healthy tissue.
- anti-drug-antibody | Anti-drug antibodies | Antibodies a patient makes against a protein drug. They can neutralize the drug, speed its removal or cause allergic reactions.
- cdr | Complementarity-determining regions (CDRs) | The six short loops at the end of each antibody arm, three from the heavy chain's variable region and three from the light chain's, that contact the target. They differ most from one antibody to the next; a humanized antibody keeps only the mouse CDRs.
- chimeric-antibody | Chimeric antibody | An engineered antibody in which the mouse's entire variable regions are joined to human constant regions. Classic names contain -xi-, as in rituximab.
- humanized-antibody | Humanized antibody | An engineered antibody in which only the mouse's six target-contacting loops (the CDRs), plus a few supporting amino acids, are grafted onto a human antibody. Classic names contain -zu-, as in trastuzumab.
- phage-display | Phage display | A technique that displays huge libraries of antibody fragments on viruses that infect bacteria (phages), so binders to a target can be fished out and their genes recovered. Its pioneers, George Smith and Greg Winter, shared in the 2018 Nobel Prize in Chemistry.
- receptor | Receptor | A protein, often spanning the cell membrane, that recognizes a specific signal molecule and relays a message into the cell.
- gene | Gene | A stretch of DNA that holds the instructions for making a protein.
- her2 | HER2 | A growth-signal receptor on cell surfaces. Its gene is amplified in about 15–20% of breast cancers ("HER2-positive"); many more carry low levels ("HER2-low").
- chemotherapy | Chemotherapy | Drugs that kill rapidly dividing cells, cancerous or not, usually by damaging DNA or disrupting the process of cell division.
- metastasis | Metastasis | The spread of cancer cells from where the tumor began to distant organs, where they form new tumors. "Metastatic" cancer has spread this way.
- egfr | EGFR (epidermal growth factor receptor) | A growth-signal receptor related to HER2. It is the target of cetuximab and panitumumab.
- kras | KRAS | A relay protein just inside the cell membrane that passes growth signals from receptors like EGFR toward the nucleus. Mutations can lock it in its active state, so it signals without input from the receptor.
- mutation | Mutation | A change in the DNA sequence. In a gene, it can alter the protein that gene encodes.
- naked-antibody | Naked antibody | An antibody drug with nothing attached. It works by blocking its target, marking cells for immune attack through its Fc region, or binding and neutralizing a signaling molecule.
- fc-region | Fc region | The stem of the antibody's Y, formed by the lower parts of the two heavy chains' constant regions. Fc receptors on immune cells and complement proteins bind it, and its binding to the recycling receptor FcRn controls how long the antibody lasts in the blood.
- cd20 | CD20 | A protein on the surface of nearly all B cells, but not on the blood-forming cells that make them or on plasma cells. It is the target of rituximab and several engagers.
- lymphoma | Lymphoma | A cancer of lymphocytes (often B cells) that typically grows in lymph nodes and other lymphoid tissues.
- nk-cell | NK cell (natural killer cell) | An innate immune killer cell. It can recognize and destroy antibody-coated cells by binding the antibodies' Fc regions with its Fc receptors.
- adcc | ADCC (antibody-dependent cellular cytotoxicity) | Killing of an antibody-coated cell by an immune cell, usually an NK cell, that binds the antibodies' Fc regions with its Fc receptors.
- complement | Complement | A set of blood proteins that, once triggered (for example by antibody Fc regions clustered on a cell), set off a cascade that forms pores in the target's membrane and opsonizes it for phagocytes.
- cdc | CDC (complement-dependent cytotoxicity) | Killing of an antibody-coated cell by complement: proteins activated by the antibodies' clustered Fc regions assemble pores in the cell's membrane.
- macrophage | Macrophage | A large immune cell that engulfs (phagocytoses) microbes, debris and opsonized cells.
- adcp | ADCP (antibody-dependent cellular phagocytosis) | Engulfment of an antibody-coated cell by a macrophage or other phagocyte that binds the antibodies' Fc regions with its Fc receptors.
- bone-marrow | Bone marrow | The soft tissue inside bones where blood and immune cells, including B cells, are made.
- vegf | VEGF (vascular endothelial growth factor) | A signaling protein that makes blood vessels sprout new branches. Tumors release it to build their blood supply.
- tnf | Tumor necrosis factor (TNF) | An inflammatory cytokine released by T cells and macrophages that activates blood vessels and immune cells and can kill some tumor cells.
- adc | ADC (antibody–drug conjugate) | An antibody chemically linked to a potent drug (payload). The antibody delivers the drug to cells carrying its target.
- linker | Linker | The chemical tether that attaches an ADC's payload to its antibody. It is designed to hold in the blood and release the drug inside target cells.
- payload | Payload | The cytotoxic drug carried by an ADC, usually too potent to be given on its own.
- internalization | Internalization | A cell's uptake of part of its own surface membrane, along with anything bound to it, into a vesicle inside the cell.
- lysosome | Lysosome | A cell's acidic compartment filled with degrading enzymes, where material the cell has taken up is broken down.
- bystander-effect | Bystander effect | Killing of neighboring cells by an ADC payload that leaks out of the targeted cell, which can reach cancer cells lacking the target.
- interstitial-lung-disease | Interstitial lung disease (pneumonitis) | Inflammation and scarring of the lung tissue around the air sacs. It is a known, sometimes serious side effect of trastuzumab deruxtecan.
- drug-to-antibody-ratio | Drug-to-antibody ratio (DAR) | The average number of payload molecules attached to each antibody in an ADC.
- t-cell | T cell | An adaptive immune cell that recognizes peptide fragments displayed on MHC via its T-cell receptor. Killer (CD8) T cells destroy infected or cancerous cells.
- tcr | T-cell receptor (TCR) | The unique receptor on each T cell. It recognizes a specific peptide displayed in a specific MHC (HLA) molecule.
- peptide | Peptide | A short chain of amino acids, such as the protein fragments displayed in MHC molecules.
- mhc-class-i | MHC class I | A molecule on nearly every cell that displays peptide fragments of the proteins the cell is making inside (nicknamed the "shop window").
- bispecific-antibody | Bispecific antibody | An engineered antibody with two different binding specificities, for example one arm for a tumor protein and one for a T cell.
- t-cell-engager | T-cell engager | A bispecific molecule that binds CD3 on T cells and a target on another cell, bridging them so the T cell kills the target.
- cd3 | CD3 | The set of signaling chains attached to the T-cell receptor on every T cell. It transmits the activating signal into the cell when the receptor binds its target. Engagers bind it to activate T cells.
- cytokine | Cytokine | A small signaling protein that immune cells use to communicate with one another.
- crs | Cytokine release syndrome (CRS) | A body-wide reaction to the mass activation of immune cells, with fever, low blood pressure and sometimes low oxygen or organ damage.
- cd19 | CD19 | A protein on the surface of B cells and most B-cell leukemias and lymphomas. It is the target of blinatumomab and many CAR-T therapies.
- leukemia | Leukemia | A cancer of blood-forming cells that fills the bone marrow and blood. Acute lymphoblastic leukemia (ALL) arises from immature lymphocytes, often B-cell precursors.
- bcma | BCMA (B-cell maturation antigen) | A surface protein on plasma cells and myeloma cells. It is the target of several engagers and CAR-T therapies.
- dll3 | DLL3 | A protein displayed on the surface of many small-cell lung cancers. It is the target of tarlatamab.
- hla | HLA (human leukocyte antigen) | The human version of MHC. HLA types differ between people, and a TCR-based drug may work only with one specific type, such as HLA-A*02:01.
- half-life | Half-life | The time it takes for the amount of a drug in the body to fall by half.
- on-target-off-tumor | On-target, off-tumor toxicity | Side effects caused when a targeted drug hits its intended protein on healthy tissue.
- step-up-dosing | Step-up dosing | Starting a drug at small doses and increasing in steps, which reduces the risk of cytokine release syndrome.
- gprc5d | GPRC5D | A surface protein on myeloma cells that is also found in a few healthy tissues, such as hair follicles. It is the target of talquetamab.
- epitope | Epitope | The exact patch on a target molecule that an antibody's variable regions bind.
- antigen-escape | Antigen escape | Relapse driven by cancer cells that have lost, or changed, the target a therapy was aimed at.
- car-t | CAR-T cell | A T cell, usually the patient's own, engineered to carry a chimeric antigen receptor: a synthetic receptor built from an antibody's variable regions and T-cell signaling domains.

## Sources
1. Crescioli S, Kaplon H, Chenoweth A, et al. Antibodies to watch in 2026. *mAbs* 2026;18:2614669. doi:10.1080/19420862.2026.2614669
2. Köhler G, Milstein C. Continuous cultures of fused cells secreting antibody of predefined specificity. *Nature* 1975;256:495–497. doi:10.1038/256495a0
3. Lu RM, Hwang YC, Liu IJ, et al. Development of therapeutic antibodies for the treatment of diseases. *J Biomed Sci* 2020;27:1. doi:10.1186/s12929-019-0592-z
4. Guimaraes Koch SS, Thorpe R, Kawasaki N, et al. International nonproprietary names for monoclonal antibodies: an evolving nomenclature system. *mAbs* 2022;14:2075078. doi:10.1080/19420862.2022.2075078
5. Loibl S, Gianni L. HER2-positive breast cancer. *Lancet* 2017;389:2415–2429. doi:10.1016/S0140-6736(16)32417-5
6. Slamon DJ, Leyland-Jones B, Shak S, et al. Use of chemotherapy plus a monoclonal antibody against HER2 for metastatic breast cancer that overexpresses HER2. *N Engl J Med* 2001;344:783–792. doi:10.1056/NEJM200103153441101
7. Karapetis CS, Khambata-Ford S, Jonker DJ, et al. K-ras mutations and benefit from cetuximab in advanced colorectal cancer. *N Engl J Med* 2008;359:1757–1765. doi:10.1056/NEJMoa0804385
8. Weiner GJ. Rituximab: mechanism of action. *Semin Hematol* 2010;47:115–123. doi:10.1053/j.seminhematol.2010.01.011
9. US Food and Drug Administration. Prescribing information: RITUXAN (rituximab), BLA 103705 (CD20 distribution; B-cell recovery); BLINCYTO (blinatumomab), BLA 125557 (half-life; continuous infusion). Drugs@FDA, accessed October 2026.
10. Coiffier B, Lepage E, Briere J, et al. CHOP chemotherapy plus rituximab compared with CHOP alone in elderly patients with diffuse large-B-cell lymphoma. *N Engl J Med* 2002;346:235–242. doi:10.1056/NEJMoa011795
11. Hurwitz H, Fehrenbacher L, Novotny W, et al. Bevacizumab plus irinotecan, fluorouracil, and leucovorin for metastatic colorectal cancer. *N Engl J Med* 2004;350:2335–2342. doi:10.1056/NEJMoa032691
12. Clynes RA, Towers TL, Presta LG, Ravetch JV. Inhibitory Fc receptors modulate in vivo cytotoxicity against tumor targets. *Nat Med* 2000;6:443–446. doi:10.1038/74704
13. Drago JZ, Modi S, Chandarlapaty S. Unlocking the potential of antibody–drug conjugates for cancer therapy. *Nat Rev Clin Oncol* 2021;18:327–344. doi:10.1038/s41571-021-00470-8
14. Ogitani Y, Hagihara K, Oitate M, Naito H, Agatsuma T. Bystander killing effect of DS-8201a, a novel anti-human epidermal growth factor receptor 2 antibody–drug conjugate, in tumors with human epidermal growth factor receptor 2 heterogeneity. *Cancer Sci* 2016;107:1039–1046. doi:10.1111/cas.12966
15. Cortés J, Kim SB, Chung WP, et al. Trastuzumab deruxtecan versus trastuzumab emtansine for breast cancer. *N Engl J Med* 2022;386:1143–1154. doi:10.1056/NEJMoa2115022 [DESTINY-Breast03]
16. Modi S, Jacot W, Yamashita T, et al. Trastuzumab deruxtecan in previously treated HER2-low advanced breast cancer. *N Engl J Med* 2022;387:9–20. doi:10.1056/NEJMoa2203690 [DESTINY-Breast04]
17. US Food and Drug Administration. Oncology (cancer) and hematologic malignancies approval notifications and Drugs@FDA records for the drugs in this chapter, accessed October 2026. Dates cited in the text: blinatumomab (accelerated approval, December 2014); tebentafusp-tebn (January 2022); fam-trastuzumab deruxtecan for HER2-low breast cancer (August 2022) and for HR-positive HER2-low or HER2-ultralow breast cancer after endocrine therapy (January 2025); tarlatamab-dlle (accelerated approval, May 2024; traditional approval, November 2025); teclistamab with daratumumab and hyaluronidase-fihj (March 2026; overall survival HR 0.46); adagrasib with cetuximab (accelerated approval, June 2024) and sotorasib with panitumumab (January 2025), both for previously treated KRAS G12C-mutated colorectal cancer; sacituzumab govitecan-hziy, alone or with pembrolizumab, for first-line treatment of advanced triple-negative breast cancer (June 2026).
18. Goebeler ME, Bargou RC. T cell-engaging therapies — BiTEs and beyond. *Nat Rev Clin Oncol* 2020;17:418–434. doi:10.1038/s41571-020-0347-5
19. Dreier T, Lorenczewski G, Brandl C, et al. Extremely potent, rapid and costimulation-independent cytotoxic T-cell response against lymphoma cells catalyzed by a single-chain bispecific antibody. *Int J Cancer* 2002;100:690–697. doi:10.1002/ijc.10557
20. Kantarjian H, Stein A, Gökbuget N, et al. Blinatumomab versus chemotherapy for advanced acute lymphoblastic leukemia. *N Engl J Med* 2017;376:836–847. doi:10.1056/NEJMoa1609783 [TOWER]
21. Moreau P, Garfall AL, van de Donk NWCJ, et al. Teclistamab in relapsed or refractory multiple myeloma. *N Engl J Med* 2022;387:495–505. doi:10.1056/NEJMoa2203478 [MajesTEC-1]
22. Costa LJ, Bahlis NJ, Perrot A, et al. Teclistamab plus daratumumab in relapsed or refractory multiple myeloma. *N Engl J Med* 2026;394:739–752. doi:10.1056/NEJMoa2514663 [MajesTEC-3]
23. Burr ML, Sparbier CE, Chan KL, et al. An evolutionarily conserved function of polycomb silences the MHC class I antigen presentation pathway and enables immune evasion in cancer. *Cancer Cell* 2019;36:385–401.e8. doi:10.1016/j.ccell.2019.08.008
24. Mountzios G, Sun L, Cho BC, et al. Tarlatamab in small-cell lung cancer after platinum-based chemotherapy. *N Engl J Med* 2025;393:349–361. doi:10.1056/NEJMoa2502099 [DeLLphi-304]
25. Pérol M, Yoshida T, Ahn MJ, et al. Tarlatamab–durvalumab maintenance for extensive-stage small-cell lung cancer. *N Engl J Med* 2026 (published online 24 October 2026). doi:10.1056/NEJMoa2609482 [DeLLphi-305]
26. Ahn MJ, Cho BC, Felip E, et al. Tarlatamab for patients with previously treated small-cell lung cancer. *N Engl J Med* 2023;389:2063–2075. doi:10.1056/NEJMoa2307980 [DeLLphi-301]
27. Nathan P, Hassel JC, Rutkowski P, et al. Overall survival benefit with tebentafusp in metastatic uveal melanoma. *N Engl J Med* 2021;385:1196–1206. doi:10.1056/NEJMoa2103485 [IMCgp100-202]
28. Powles T, Valderrama BP, Gupta S, et al. Enfortumab vedotin and pembrolizumab in untreated advanced urothelial cancer. *N Engl J Med* 2024;390:875–888. doi:10.1056/NEJMoa2312117 [EV-302]
29. Lee H, Ahn S, Maity R, et al. Mechanisms of antigen escape from BCMA- or GPRC5D-targeted immunotherapies in multiple myeloma. *Nat Med* 2023;29:2295–2306. doi:10.1038/s41591-023-02491-5
30. Keane J, Gershon S, Wise RP, et al. Tuberculosis associated with infliximab, a tumor necrosis factor α-neutralizing agent. *N Engl J Med* 2001;345:1098–1104. doi:10.1056/NEJMoa011110
31. Hudis CA. Trastuzumab — mechanism of action and use in clinical practice. *N Engl J Med* 2007;357:39–51. doi:10.1056/NEJMra043186
32. Shulman M, Wilde CD, Köhler G. A better cell line for making hybridomas secreting specific antibodies. *Nature* 1978;276:269–270. doi:10.1038/276269a0
33. Dahan R, Sega E, Engelhardt J, et al. FcγRs modulate the anti-tumor activity of antibodies targeting the PD-1/PD-L1 axis. *Cancer Cell* 2015;28:285–295. doi:10.1016/j.ccell.2015.08.004
34. Hoffmann P, Hofmeister R, Brischwein K, et al. Serial killing of tumor cells by cytotoxic T cells redirected with a CD19-/CD3-bispecific single-chain antibody construct. *Int J Cancer* 2005;115:98–104. doi:10.1002/ijc.20908
35. Saunders LR, Bankovich AJ, Anderson WC, et al. A DLL3-targeted antibody-drug conjugate eradicates high-grade pulmonary neuroendocrine tumor-initiating cells in vivo. *Sci Transl Med* 2015;7:302ra136. doi:10.1126/scitranslmed.aac9459
36. Liddy N, Bossi G, Adams KJ, et al. Monoclonal TCR-redirected tumor cell killing. *Nat Med* 2012;18:980–987. doi:10.1038/nm.2764
37. Crescioli S, Kaplon H, Chenoweth A, et al. Antibodies to watch in 2024. *mAbs* 2024;16:2297450. doi:10.1080/19420862.2023.2297450
38. Li J, Stagg NJ, Johnston J, et al. Membrane-proximal epitope facilitates efficient T cell synapse formation by anti-FcRH5/CD3 and is a requirement for myeloma cell killing. *Cancer Cell* 2017;31:383–395. doi:10.1016/j.ccell.2017.02.001
39. Brischwein K, Parr L, Pflanz S, et al. Strictly target cell-dependent activation of T cells by bispecific single-chain antibody constructs of the BiTE class. *J Immunother* 2007;30:798–807. doi:10.1097/CJI.0b013e318156750c
40. Fakih MG, Salvatore L, Esaki T, et al. Sotorasib plus panitumumab in refractory colorectal cancer with mutated KRAS G12C. *N Engl J Med* 2023;389:2125–2139. doi:10.1056/NEJMoa2308795 [CodeBreaK 300]
41. Amodio V, Yaeger R, Arcella P, et al. EGFR blockade reverts resistance to KRAS G12C inhibition in colorectal cancer. *Cancer Discov* 2020;10:1129–1139. doi:10.1158/2159-8290.CD-20-0187
42. Bruhns P, Iannascoli B, England P, et al. Specificity and affinity of human Fcγ receptors and their polymorphic variants for human IgG subclasses. *Blood* 2009;113:3716–3725. doi:10.1182/blood-2008-09-179754
43. Philipp N, Kazerani M, Nicholls A, et al. T-cell exhaustion induced by continuous bispecific molecule exposure is ameliorated by treatment-free intervals. *Blood* 2022;140:1104–1118. doi:10.1182/blood.2022015956
