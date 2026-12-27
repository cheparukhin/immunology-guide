---
id: 02-innate
title: Innate Immunity
subtitle: Within minutes of a splinter, your body mounts a defense against bacteria it has never encountered and never needs to identify.
part: I
reading_time: 23
hero: ch02-hero
hero_stage: focus
---

A wooden splinter in the side of your thumb carries bacteria from the soil and from your skin into warm, wet, nutrient-rich tissue. Some bacteria can double their numbers every half hour when conditions are good, so left alone overnight, a few dozen could in principle become millions.

In practice, the skin around the splinter turns pink within minutes and is warm, puffy and tender within an hour. By the next day there may be a bead of yellowish pus, and usually no infection worth mentioning. The body does all of this without working out *which* bacteria it is dealing with.

The cells and molecules responsible belong to the {{innate-immunity|innate immune system}}: the defenses you are born with. Its {{receptor|receptors}} (the sensor proteins of [Chapter 1](01-cells.html)) are inherited ready-made in your genes and work from the first minute. The better-known parts of immunity, {{antibody|antibodies}} and {{t-cell|T cells}}, belong to {{adaptive-immunity|adaptive immunity}}, which assembles a new receptor in each of its developing cells, then multiplies the cells whose receptors fit an invader and keeps some of them as memory cells. But adaptive immunity needs days, often a week or more, to mount a first response (Chapters 3 to 5), far too long against bacteria that double every half hour.

The chapter's question is **how a body can recognize, within minutes, an intruder it has never encountered, without knowing what it is.** The answer also sets up a puzzle that runs through the rest of this guide: tumors are often full of inflammation, yet the immune system frequently fails to attack them.

## Barriers and sentinel cells

The first defense is a physical barrier. The skin's outer layer is made of flattened, dead cells and is dry, slightly acidic and constantly shedding. Wet surfaces such as the airways and gut are lined with living cells and add defenses of their own against {{microbe|microbes}} (microscopic agents such as bacteria, viruses and fungi, most of them harmless): sticky mucus that traps them, stomach acid, and enzymes in tears and saliva that attack them.

A splinter goes straight through these barriers, but the tissue beneath already contains immune cells. Almost every tissue is home to {{macrophage|macrophages}} (which engulf microbes and debris), {{dendritic-cell|dendritic cells}} (which sample the tissue and carry what they collect to lymph nodes) and {{mast-cell|mast cells}}, which are packed with granules, small membrane-enclosed stores of ready-made inflammatory chemicals. Because these sentinel cells live in the tissue, the first immune cell to meet the splinter's bacteria is usually already there.

## Recognizing microbes without identifying them

Microbes come in enormous variety and evolve quickly, so a macrophage can't carry a separate detector for each one, and whatever it detects must never be found on your own healthy cells.

In 1989, the immunologist Charles Janeway predicted how this works.[^1] Rather than telling each species apart, he suggested, innate sensors detect *signatures*: molecular features that whole classes of microbes share, that are so essential to the microbe it can't easily change them, and that our own cells lack.

Such signatures exist. Many bacteria, including *E. coli*, coat their outer wall with {{lps|lipopolysaccharide (LPS)}}, a molecule built from a lipid anchor and a chain of sugars. Human cells never make it. Swimming bacteria drive themselves with a flagellum, a whip-like tail built from a protein called flagellin. Viruses often make RNA in forms our own cells rarely produce, such as double strands. Immunologists call these signatures {{pamp|PAMPs}}, for *pathogen-associated molecular patterns* (a {{pathogen|pathogen}} is any disease-causing microbe).

The sensors that detect them are called {{pattern-recognition-receptor|pattern-recognition receptors}}. The best known are the {{toll-like-receptor|Toll-like receptors}} (TLRs). Humans have ten: one binds LPS, another flagellin, and several detect microbial RNA or DNA.[^2]

Most pattern-recognition receptors are not vague detectors: each binds one kind of molecule as precisely as any receptor in [Chapter 1](01-cells.html). What is broad is how widely the target is shared: the part of LPS that its receptor binds, the lipid anchor called lipid A, has much the same structure in many species of bacteria, *E. coli* and its relatives among them.

Location matters too. Our cells are full of our own DNA and RNA, so the sensors for genetic material sit where ours should not be. Some sit inside endosomes, the membrane-enclosed compartments in which a cell breaks down material it has taken up from outside. Others sit in the cytoplasm, the cell's interior outside the nucleus and the other compartments, where they detect viral RNA and stray DNA, such as DNA that has escaped the nucleus.

Location also explains why the harmless bacteria on your skin and in your gut, which carry the same kinds of signatures, do not keep you permanently inflamed: they normally stay outside the barrier. In the gut lining, the flagellin sensor sits on the side of the cells that faces the tissue, so it meets flagellin only when some gets across,[^43] and the macrophages just beneath engulf stray bacteria without releasing inflammatory cytokines.[^44] A splinter carries bacteria past the barrier, to sentinel cells that do respond.

Danger can also come from within. Crushed, burned or oxygen-starved cells burst and spill molecules that belong inside them: the energy molecule ATP, DNA, and uric acid, which forms tiny needle-like crystals once it is outside. Sensors for these {{damp|DAMPs}} (*damage-associated molecular patterns*) let the body respond to injury itself, which is why a sprained ankle swells with no microbe in sight. An intact cancer cell, by contrast, is built from the body's own molecules and spills nothing, so it triggers neither kind of sensor.

Within minutes of a sensor being triggered, the cell starts expressing the genes for {{cytokine|cytokines}}, small signaling proteins that cells secrete to communicate with one another. The sensors trigger two main groups: inflammatory cytokines, which recruit other immune cells, and {{interferon|interferons}}, which put neighboring cells into an antiviral state. The figure below shows which sensors respond to which signatures, and which kind of cytokine each one triggers.

:::figure ch02-pattern-recognition
title: Innate sensors and the cytokines they trigger
goal: After using this, the reader understands that innate sensors recognize broad molecular signatures shared by whole classes of microbes (or released by damaged cells), that different sensors sit in different places in the cell, that each kind of threat triggers a matching alarm (inflammatory cytokines or antiviral interferons), and that healthy cells, and most cancer cells, trigger nothing.
kind: explorer
stage: focus
spec: |
  Drawn in Focus on the kit (FIGURE-AUDIT §5: tap and keyboard only, sensor names as numbered badges with the names in a key; §4 rules 1, 10, 11, 12, 17, 22). Stage tags "Not to scale" and "Illustrative" (the counts are invented). One idea throughout: each sensor has a recess shaped to one molecular pattern and stands in one place, and it fires only when its pattern reaches that place.

  CONTEXT: a small macrophage (the kit's, pale) with a dashed ring on its edge, joined by two lines to a rectangular window that magnifies a strip of that edge. The window is the same in every state: outside, the plasma membrane, one endosome, the cytoplasm, the ER and the edge of the nucleus.

  SENSORS, each in its place with its numbered badge (1–8, and S for STING). 1, 2, 4 and 5 are horseshoes on a stalk, the recess in their mouth. On the surface, spanning the membrane: 1 bacterial-wall sensor (three slots for LPS's fatty tails), 2 flagellum sensor (a round cup for the end of a flagellin rod), 3 ATP-gated channel (two halves round a pore, an ATP pocket on each). In the endosome's membrane, heads facing in: 4 viral-RNA sensor (a row of dimples for a single strand's bases), 5 microbial-DNA sensor (a trough for a double strand). In the cytoplasm: 6 interior RNA sensor (a C-shaped clamp that closes round a double strand's triphosphate end), 7 misplaced-DNA sensor (an open cradle for a double strand), 8 damage sensor (seven loose wedges that close into a ring holding nothing); STING on the ER's outer face (a V-shaped pair that holds cGAMP). Idle sensors are pale blue with a grey badge; a firing sensor turns deep blue, badge included, and carries a "+" chip with its output beside it: a small round cytokine in the macrophage's orange, or the type I interferon sign (the kit's: a leaning bundle of rods, red-brown). The channel (3) and sensor 7 carry no chip: 3 leads to 8, and 7 to STING, which carries it.

  TOKENS, each its own shape: LPS (lipid A's tails under a sugar chain) and flagellin in the bacterium's tone; DNA a ladder (bacterial in the bacterium's tone, spilled in the danger signals' gold, the macrophage's own wound on nucleosomes in its nucleus); viral RNA in vermilion, a single strand with its bases bared, or a double strand with three phosphate beads at one end; ATP a base and a sugar with a tail of three phosphate beads, gold; uric acid a pair of crossed needles, gold, formed outside cells only. DAMPs keep these tokens (rule 11).

  STATES (each plays once when chosen; reduced motion lands on its end):
  - Swimming bacterium: LPS shed from its outer wall drops into 1's slots, a clear gap between it and the wall (lipid A is the anchor, so it cannot hang by its sugar end), and flagellin into 2's cup; a swallowed bacterium breaks open in the endosome and its DNA lies in 5's trough. Mainly cytokines, and two interferons in the count: TLR4 makes IFN-β only after it is taken into an endosome, so sensor 1's chip on the surface shows cytokines alone and its card names the endosomal interferons.
  - Virus: it hovers over 1 and 2, whose recesses stay empty; in the endosome an opened virus's single strand lies in 4's dimples; in the cytoplasm 6's clamp has closed round the end of a double strand. 6 sends interferons and 4 cytokines (in human macrophages TLR8 drives mainly inflammatory cytokines).
  - Crushed body cell: spilled ATP opens 3 and potassium leaks out; a swallowed crystal tears the endosome; arrows from both lead to 8, which assembles holding nothing; DNA escaping through the tear lies in 7, whose cGAMP reaches STING: a trace of interferon among the cytokines.
  - Healthy body cell: it touches and drifts back (an arrow beside it); every recess stays empty; the macrophage's own DNA stays in its nucleus.
  - Cancer cell: the same. "What if it dies messily?" then bursts it: its ATP opens 3 and 8 assembles; swallowed DNA escapes a leaky endosome to 7, whose cGAMP reaches STING, which sends interferons, about as few as the crushed cell's (3 against 2: the same route). The readout carries the Chapter 7 point; the counts must not make tumor DNA look like an especially strong alarm.
  Beside the window: "Sensors firing n of 8", a key naming the firing sensors by their badges (all nine names while nothing is chosen), and what was released, counted by kind.

  CONTROLS: the five suspects as chips above the stage (tap or keyboard), one at a time, repeatable; choosing another fades the scene back to idle and plays the new one. An info card under the stage gives the readout below, with the patterns detected; the cancer cell's card offers "What if it dies messily?". Then the legend: the sensors by place, the firing ones marked; "Show molecular names" adds the molecular names (to the name cards too) and the note; the two-sign output key. Hover, tap or keyboard names every sensor, token, compartment and output.

  SCIENCE: TLR4 and TLR5 sit on the surface; TLR8/7 and TLR9 in the endosome's membrane, never on the surface; RIG-I/MDA5, cGAS and NLRP3 in the cytoplasm; STING on the ER membrane, never free. NLRP3 binds neither ATP nor crystals: it responds to potassium leaving through P2X7 and to the torn endosome, and it switches on no genes: it activates caspase-1, which cuts pro-IL-1β, made earlier, into active IL-1β (sensor 8's card says so). cGAS senses DNA loose in the cytoplasm, not DNA kept in the nucleus or the mitochondria. Sensor 1's molecular name is "TLR4 with MD-2": MD-2 holds most of LPS's tails. Viral double strands are made where a virus that has entered the cytoplasm copies itself; some viral envelope proteins do engage surface TLRs, so the virus's label says only that nothing on it fits 1 or 2. Uric acid crystallizes only outside cells. Sensors recognize classes of molecules, not species, and the same suspect always gives the same response. The swallowed bacterium sits in a phagosome fused with endosomes (its name card says so). Left out: MD-2 as a drawn part, the signalling steps and the inflammasome's priming signal.
  LAYOUTS: desktop, the macrophage and the count in a column on the left, the window on the right; tablet and phone, the macrophage on top, the window under it, the count under the window.
steps:
  1. **Swimming bacterium** — **Detected:** LPS from the outer wall, flagellin from the tail, and bacterial DNA once the bacterium is digested. **Sensors:** 1, 2 and 5: bacterial-wall, flagellum and microbial-DNA sensors. **Where:** On the surface first, then inside an endosome. **Response:** Mainly inflammatory cytokines, which recruit more immune cells.
  2. **Virus** — **Detected:** Viral RNA: in the cytoplasm, forms our own cells rarely make (double strands, or strands with an unusual chemical group at one end); in an endosome, any viral RNA. **Sensors:** 4 and 6: viral-RNA sensor in the endosome; interior RNA sensor. **Where:** Inside the cell. From the outside, a virus offers few patterns for sensors to bind. **Response:** Interferons, which put neighboring cells into an antiviral state; some inflammatory cytokines too.
  3. **Crushed body cell** — **Detected:** Molecules that belong inside cells (ATP, DNA, uric acid) spilled outside, where uric acid forms crystals. **Sensors:** 3, 8 and 7: ATP-gated channel, damage sensor, misplaced-DNA sensor. **Where:** At the surface and inside the sentinel. The damage sensor reacts to the disturbance these spilled molecules cause, not to the molecules themselves. **Response:** Mostly inflammatory cytokines, with no microbe in sight. This is why injuries swell even without infection.
  4. **Healthy body cell** — **Detected:** Nothing. Every molecule here is ‘self’, and in its proper place. **Response:** None.
  5. **Cancer cell** — **Detected:** No microbial patterns. Cancer cells are built from the body’s own molecules. **Response:** None, so far.
  6. **Dies messily** — Dying cancer cells can spill DNA. Some of what the macrophage swallows escapes into its cytoplasm and trips the misplaced-DNA sensor, producing interferons; the spilled ATP sets off the damage sensor too. In nearby dendritic cells, this is one way the immune system first notices a tumor ([Chapter 7](07-escape.html)).
alt: A strip of a macrophage's edge, magnified, with eight numbered sensors in their places: three in its outer membrane, two in the membrane of an endosome inside it, three in the cytoplasm. Seven are each shaped to hold one kind of molecule; the eighth, the damage sensor, lies in loose pieces that join into a ring around nothing. A bacterium's LPS, flagellin and DNA settle into sensors 1, 2 and 5, and the macrophage releases mainly inflammatory cytokines; a virus fits nothing on the surface, but its RNA settles into sensors 4 and 6 inside the cell, and mainly interferons follow; a crushed cell's spilled ATP, uric-acid crystals and DNA set off sensors 3, 8 and 7, and mostly inflammatory cytokines follow. A healthy cell and an intact cancer cell fit no sensor and set off nothing, but a cancer cell that dies messily spills ATP and DNA, which set off the same three sensors and release a few inflammatory cytokines and a few interferons.
:::

:::key-idea
The innate immune system does not identify which microbe it faces, only *what kind of thing* it is and whether something is wrong. It detects molecular signatures that microbes can't easily change and that healthy cells don't display.
:::

:::deep-dive A fly, a mouse and a prediction
Janeway's 1989 essay argued that adaptive immunity could not be the whole explanation.[^1] He predicted that innate cells carry inherited receptors for conserved microbial patterns, and that these receptors give the adaptive system permission to respond.

The receptors were first found in fruit flies, where a gene called *Toll* (named, the story goes, after a German exclamation of amazement) was known for helping to set up the body plan of the embryo. In 1996, Jules Hoffmann's group in Strasbourg found that adult flies with a broken Toll pathway could not activate their antifungal defenses and died of fungal infections.[^3] A year later, Ruslan Medzhitov and Janeway described a human relative of Toll. When activated in cultured human cells, it triggered expression of genes for inflammatory cytokines and for B7.1, a molecule T cells need before they will respond.[^4] In 1998, Bruce Beutler's group solved an old mystery. Two mouse strains that tolerated huge doses of LPS, yet died easily of infections with LPS-coated bacteria, both had a broken *Tlr4* gene.[^5] TLR4 was the LPS sensor. Hoffmann and Beutler shared the 2011 Nobel Prize in Physiology or Medicine with Ralph Steinman, who discovered dendritic cells.

Humans have ten TLRs.[^2] Those on the cell surface (TLR1, 2, 4, 5 and 6) recognize microbial membranes and proteins; TLR10, also on the surface, still has an uncertain role. Those in endosomes (TLR3, 7, 8 and 9) recognize genetic material: double-stranded RNA (TLR3), single-stranded RNA (TLR7 and 8), and DNA rich in unmethylated CpG motifs (TLR9). A CpG motif is the base C followed by G; human cells attach a small chemical tag, a methyl group, to most of theirs, and the untagged form is far more common in the DNA of bacteria and viruses.[^38]

TLRs are one of several families of pattern-recognition receptors; the others are NOD-like receptors, RIG-I-like receptors and C-type lectin receptors.[^2] Some NOD-like receptors assemble into multi-protein complexes called inflammasomes, which activate the cytokine IL-1β. RIG-I-like receptors detect viral RNA in the cytoplasm: RIG-I favors short double strands with an unusual triphosphate group at one end, and MDA5 favors long double strands. C-type lectin receptors recognize microbial sugars, such as those in fungal walls. A cytoplasmic DNA sensor, cGAS, signals through STING, a partner protein anchored in the membrane of the endoplasmic reticulum, a network of internal membranes where the cell makes many of its proteins.[^6][^7]

Not every innate sensor binds its target directly. The NLRP3 inflammasome responds to the *consequences* of damage. Extracellular ATP opens a surface channel called P2X7, letting potassium leak out of the cell,[^8] and engulfed crystals rupture the membranes of the compartments that hold them.[^9] NLRP3 detects these disturbances and assembles into a ring-shaped complex that activates IL-1β.
:::

## Anatomy of an inflammation

{{inflammation|Inflammation}} is the body's emergency response to infection or injury: a coordinated set of changes that brings defensive cells and proteins to one spot. About two thousand years ago, the Roman writer Celsus listed its four signs: *rubor, calor, tumor, dolor*, or redness, heat, swelling and pain.[^10] (*Tumor* originally meant any swelling.) Each sign has a specific mechanism.

**The alarm.** The macrophage that has detected bacteria releases inflammatory cytokines. The main ones are {{tnf|TNF}} (tumor necrosis factor) and two interleukins, IL-1 and {{il-6|IL-6}}; TNF and IL-1 make nearby vessel linings display {{adhesion-molecule|adhesion molecules}}, surface proteins that bind passing white blood cells.[^12] Other cytokines, called {{chemokine|chemokines}}, attract cells: they form a concentration gradient that white blood cells follow to its source. Nearby mast cells release the {{histamine|histamine}} in their granules within minutes.

**Redness and heat.** Histamine, followed by {{prostaglandin|prostaglandins}} (lipid signaling molecules made at the site), widens the small blood vessels nearby. More warm blood from the body's core flows through, so the skin reddens and feels hot.

**Swelling.** The cells lining the vessels, the {{endothelium|endothelium}}, loosen the junctions between them, and fluid seeps out into the tissue. This leak, not the bacteria, makes the area puffy. It also carries defensive blood proteins, such as complement (below), straight to the site. The blood left behind slows down, so passing white blood cells drift close to the vessel wall, where they can be caught.

**Pain.** Prostaglandins and other chemicals made at the site make nerve endings fire more easily, and the swelling adds pressure. The pain makes you protect the injured part. Aspirin and ibuprofen dull it largely by blocking the enzymes that make prostaglandins.

Next, white blood cells arrive from the blood: first {{neutrophil|neutrophils}}, then {{monocyte|monocytes}}, which become new macrophages in the tissue. Neutrophils are the most abundant white blood cells and among the shortest-lived. The bone marrow makes roughly 50 to 100 billion a day, and half of those in circulation are replaced in under a day (6 to 8 hours by classic estimates, about 19 hours in a 2016 labeling study).[^11][^24] In the bloodstream they move too fast to stop at a small wound unless an inflamed vessel wall catches them.

The capture takes three steps.[^12] {{selectin|Selectins}}, adhesion molecules on the vessel lining, bind passing neutrophils and quickly let go again, so the cells slow down and *roll* along the wall. Chemokines on the wall then activate the neutrophil's own adhesion molecules, the {{integrin|integrins}}, which bind the lining much more strongly, and the neutrophil *sticks*. Finally it *squeezes* out between the lining cells and crawls up the chemokine gradient toward the bacteria. Within hours, neutrophils are pouring in.

The number that arrive depends on the threat. A larger invasion triggers more sensors and a stronger cytokine response, while a single cell that bursts from injury may attract none: in mice, a resident macrophage covers it before the damage signals it spills can spread.[^25] Because each step needs its own signal, neutrophils leave the blood only where the vessel lining and the chemokines agree, so one faulty patch of vessel can't easily release them into healthy tissue. T-cell activation relies on the same principle of several confirmations ([Chapter 4](04-presentation.html)).

Neutrophils engulf bacteria and die quickly; their remains, mixed with dead bacteria, form pus. Macrophages then engulf the dead neutrophils, the signals change, the vessels tighten and repair begins. Healthy inflammation is brief, and it is actively shut down.

:::figure ch02-inflammation
title: Anatomy of an inflammation
goal: After stepping through this, the reader can explain each of the four classic signs of inflammation (redness, heat, swelling, pain) by its mechanism, and describe how neutrophils leave the blood (roll, stick, squeeze through) to reach bacteria, in the right order and on roughly the right time scale.
kind: stepper
stage: focus
spec: |
  One side-on section through skin, on the Focus plate, that stays put for all nine steps (FIGURE-AUDIT §4).
  - The section: the epidermis in its layers (flattened dead cells, living cells, the basal row); loose
    connective tissue with collagen and fibroblasts; a resident macrophage and a mast cell; a free nerve
    ending; a lymph capillary, closed at its start (a rounded end), with flap junctions in its wall; and
    along the bottom the blood path in order: a small artery with a smooth-muscle wall,
    capillaries, then a postcapillary venule whose upper wall is a row of endothelial cells with real
    junctions. A splinter (millimetres long; only its tip is in view) pierces the skin from the upper left.
  - Each step makes one mechanism the subject and shows it, magnified, as parts that fit or fail: a window
    over the section's right side, below the skin, on desktop, and under the section on tablets and phones.
    A dashed ring marks its source. What is not the step's subject is drawn paler.
  - HUD: an in-stage clock with phrases only ("0 min", "First minutes", "First hour", "Hours", "First day",
    "Days"); stage tags "Not to scale" and "Time compressed". The four-signs strip (HTML, above the stage):
    Redness, Heat (steps 3–8), Swelling (4–8), Pain (5–8), icon plus word, lit (filled) or not (outline).
  - Stepper with four phases: The alarm (1–2), The four signs (3–5), Neutrophils arrive (6–8), Resolution (9).
  - Nothing moves on its own: blood does not flow. Its speed is shown by the red cells' number and packing
    and the length of the flow arrow. Step changes move on springs; reduced motion lands on end states.
  - Every entity is named on hover, tap or keyboard (a name and a gloss line).

  STEPS (what the picture shows).
  1. The splinter slides in; about ten bacteria at its tip. Window: bacteria, one pinched in two (dividing).
  2. The macrophage (subject) releases cytokines and a chemokine gradient, densest beside it on the side of
     the bacteria and thinner toward the vessel; the mast cell releases histamine. Window: a bacterium docked in three of the macrophage's sensors
     (pattern-recognition receptors), a "+" inside, cytokines and chemokines leaving (made from new
     transcripts, they begin to pour out within the hour).
  3. Histamine (from the mast cell) and prostaglandins (from the mast cell, and mainly the lining and
     macrophages) reach the small artery: its muscle thins and its lumen
     widens; the venule widens and fills with red cells, and the skin over the site flushes (steps 3–8). Window: the artery cut across, at rest and relaxed (1.4×
     wider), with a count of red cells per second (1 and 4, flow rising with the radius to the fourth
     power), marked "Illustrative".
  4. Two junctions in the venule's upper wall part. Fluid and blood proteins (antibodies) spread into the
     tissue, collagen spreads, the skin bulges; the blood left behind stacks into rouleaux and slows; the
     lymph capillary starts taking up fluid through the flaps in its wall. Window: a parted junction that
     proteins and fluid pass (✓) and a red cell cannot (✕): too big for this gap, and unable to pry
     junctions open as neutrophils do.
  5. Prostaglandins from the macrophage and bradykinin (cut from a leaked blood protein) reach the nerve
     ending (subject); arrows along its fibre carry the pain signal toward the spinal cord. Histamine is
     gone, and from here to step 9 the mast cell is drawn emptied (refilling takes days to weeks). Window: both messengers seated in receptors on the ending, a "+", pressure from the swelling,
     and a train of spikes along the fibre.
  6. Selectins on the inflamed lining catch four neutrophils, which roll along the upper wall. Window:
     selectin bonds to PSGL-1 form in front of the cell and break behind it (✕), so it turns.
  7. Chemokines line the inflamed wall. In order: one neutrophil rolling, one stopped and spread flat, one
     squeezing through a junction that opens around it (an hourglass), one crawling in the tissue. Window:
     a wall chemokine in its seven-helix receptor, a "+" with an arrow to the integrins; two open integrins
     reach and grip ICAM-1; one still bent, folded double at its knee and about two thirds as tall, stops
     well short of its ICAM-1.
  8. Neutrophils crawl up the gradient and engulf bacteria; they die among dead bacteria and fluid: pus.
     Most die by apoptosis (shrunk and broken up), and in pus many also burst. A monocyte arrives in the
     venule. Window: a neutrophil with a bacterium in a phagosome, its membrane
     arms closing round the next; beside it a dead neutrophil and broken bacteria.
  9. The splinter is out, its track in the epidermis closed under a small scab. No bacteria, no signals. Two
     macrophages (the resident one and one from the monocyte) each hold a dead neutrophil, others lying near; the lymph capillary, now the
     subject, drains the fluid; the artery's muscle is thick again, the venule narrow, its junctions
     closed, the skin flat. Window: a macrophage with an eaten neutrophil, turning to repair.

  SCIENCE: DO NOT CHANGE.
  - Neutrophils leave at small venules, never through an artery. Order is fixed: roll → stick → squeeze through.
  - Rolling uses weak, fast on/off bonds (selectins); firm sticking uses a different, stronger grip
    (integrins) that is switched on by chemokines. Both halves of each pair are drawn.
  - Neutrophils mostly squeeze BETWEEN endothelial cells. Red blood cells never leave the vessel.
  - Size ratios: neutrophil about 1.7× a red blood cell; macrophage about 1.5× a neutrophil; bacteria far
    smaller than a neutrophil. The vessel may be drawn wider than real for clarity.
  - Swelling is mainly fluid leaking out of vessels; heat and redness are mainly more blood flowing through.
  - Histamine is a small amine, not a cytokine; prostaglandins are lipids made at the site.
steps:
  1. A splinter breaks the skin and carries bacteria into the warm, nutrient-rich tissue below, where they begin to multiply.
  2. A resident macrophage detects the bacteria and releases inflammatory cytokines, along with chemokines that form a gradient leading to the site. A nearby mast cell releases histamine.
  3. Redness and heat: histamine and prostaglandins relax the small arteries upstream, so more warm blood from the body's core pours into vessels like this one.
  4. Swelling: the cells lining the vessel loosen their junctions, and fluid carrying defensive blood proteins leaks into the tissue.
  5. Pain: prostaglandins make nerve endings fire more easily, and the swelling adds pressure.
  6. Blood flow has slowed. Selectins on the vessel lining near the infection catch passing neutrophils, which bind, let go and bind again, rolling along the wall.
  7. Chemokines on the wall activate the neutrophil's integrins, which bind much more strongly. The neutrophil stops, flattens and squeezes out between the lining cells.
  8. Neutrophils follow the chemokine gradient to the bacteria and engulf them. Many neutrophils die; their remains, mixed with dead bacteria, are pus.
  9. Once the bacteria are gone, macrophages clear the dead neutrophils and shift toward repair. The vessels tighten, the swelling drains and the four signs fade.
alt: A cross-section of skin with a splinter, tissue and a blood vessel, with a magnified view of each step's mechanism. In nine steps grouped into four phases, bacteria enter; a macrophage and a mast cell release cytokines and histamine; a small artery relaxes and the venule fills (redness, heat); the venule leaks fluid (swelling); nerve endings are sensitized (pain); neutrophils roll along the vessel wall, stick, squeeze out, and engulf the bacteria, forming pus; finally macrophages clean up and the signs fade.
:::

Inflammatory cytokines also act at a distance. Those that reach the brain, such as IL-1, IL-6 and TNF, raise the body's temperature set point, causing fever. Sometimes the response to an infection runs out of control: vessels leak all over the body, blood pressure falls and organs fail. This is {{sepsis|sepsis}}. The danger comes from the body's own response, and the microbes need not be in the blood. Some cancer immunotherapies trigger a similar surge, {{crs|cytokine release syndrome}} (Chapters 9 and 10).

:::deep-dive The molecules behind the four signs
**Redness, heat, swelling and pain.** Nitric oxide joins histamine and prostaglandins in relaxing the muscle around small arteries. Bradykinin, a small peptide, joins histamine and cytokines in making the endothelial cells of small venules contract and loosen their junctions; plasma proteins leak out, and water follows them. With prostaglandin E2, bradykinin also lowers the firing threshold of pain-sensing nerve endings. The enzymes that aspirin, ibuprofen and related drugs block are the cyclooxygenases (COX).

**Fever.** The cytokines IL-1, IL-6 and TNF act on the brain and trigger prostaglandin E2 production in the hypothalamus, which raises the body's temperature set point. This is why the same drugs that dull inflammatory pain also bring down fever.

**The neutrophil's exit**, called {{extravasation|extravasation}}, follows a sequence known as the leukocyte (white blood cell) adhesion cascade.[^12] (1) Selectins on activated endothelium bind sugar structures on the neutrophil. These bonds form and break quickly, which produces rolling. (2) Chemokines such as CXCL8 (also called IL-8), displayed on the vessel wall, shift the neutrophil's integrins, such as LFA-1 and Mac-1, into a high-affinity state. (3) The integrins bind ligands such as ICAM-1 on the endothelium, causing firm arrest. (4) The neutrophil crawls to a junction and transmigrates, usually between endothelial cells and occasionally straight through one. The same routine, run with different adhesion molecules and chemokines, decides where other white blood cells, T cells among them, can leave the blood ([Chapter 4](04-presentation.html)).

The cascade's importance is clearest when it breaks. In leukocyte adhesion deficiency type 1, a rare inherited disease, the integrin chain CD18 is missing or defective. Patients' blood is crowded with neutrophils that cannot get out of it, so they suffer severe bacterial infections that form little or no pus.
:::

## Phagocytosis

The cells that respond deal with most microbes by engulfing and digesting them. In 1882, in Messina, Sicily, the zoologist Élie Metchnikoff pushed rose thorns into transparent starfish larvae. When he looked again, the thorns were surrounded by mobile cells that appeared to be trying to engulf the intruder. He went on to argue that such "eating cells", or phagocytes, are a central defense in animals, including us, and shared the 1908 Nobel Prize for the idea.[^13]

In {{phagocytosis|phagocytosis}}, a phagocyte (usually a neutrophil or a macrophage) binds a microbe with its surface receptors, extends its membrane around it and seals it inside an internal compartment, the {{phagosome|phagosome}}. The phagosome fuses with {{lysosome|lysosomes}}, compartments filled with acid and digestive enzymes, while the cell pumps in reactive oxygen species, unstable oxygen-containing molecules that act like bleach. Few bacteria survive this, though some, such as the tuberculosis bacterium, have evolved to live inside macrophages.

Phagocytes also clear away the body's own dead cells, some 330 billion a day, mostly worn-out blood cells.[^26] A cell dying by {{apoptosis|apoptosis}}, an orderly, programmed death, dismantles itself without spilling its contents, releases "find me" signals and displays "eat me" signals; healthy cells display "don't eat me" signals instead.[^27] One "don't eat me" protein, {{cd47|CD47}}, matters for cancer: some tumors make extra CD47 to escape phagocytosis by macrophages ([Chapter 12](12-frontier.html)).

Phagocytes engulf a microbe more readily once it is coated with blood proteins that their receptors bind. This coating is called {{opsonization|opsonization}}, from a Greek word for preparing food. The two main coatings are antibodies, which appear later in an infection ([Chapter 3](03-adaptive.html)), and {{complement|complement}}, which is present from the start.

## Complement: a cascade in the blood

Complement is a set of dozens of inactive proteins, made mostly by the liver, that circulate in your blood. It can be triggered on a microbe's surface by antibodies bound there or by blood proteins that recognize microbial sugar patterns. Once it is triggered, the first protein activates many copies of the next, and so on down the chain, so that within minutes a small trigger is greatly amplified. The cascade **opsonizes** the microbe for phagocytes, **attracts** neutrophils, and can **form ring-shaped pores** that burst some bacteria.[^14]

One of its proteins, C3, also breaks down slowly and spontaneously all the time, and its active fragment attaches to whatever surface is nearby, our own cells included. On a microbe, that fragment starts the cascade. Complement spares our cells because they carry surface proteins that inactivate it as soon as it starts, and most microbes lack them.[^14] Here the target is recognized by what it is *missing*, a principle that returns with {{nk-cell|natural killer (NK) cells}} below. Some pathogens evade complement by binding one of our own regulators from the blood to their surface; the meningococcus, a cause of meningitis, is one.[^48]

:::deep-dive Complement's three pathways
Complement can be activated in three ways, all converging on one central protein, C3.[^14]

- **Classical pathway.** A protein called C1q binds antibodies that are bound to a surface (it can also bind some microbes directly). This is how antibodies recruit complement, and one way some antibody drugs damage cancer cells ([Chapter 9](09-antibodies.html)).
- **Lectin pathway.** Mannose-binding lectin and ficolins recognize sugar patterns on microbes: pattern recognition again, this time floating in the blood.
- **Alternative pathway.** C3 breaks down spontaneously, and its active fragment attaches to any nearby surface. On a microbe, it amplifies; on our cells, regulators inactivate it.

All three routes build an enzyme, a C3 convertase, that cleaves C3 into C3b, which opsonizes the target, and C3a, a small fragment that promotes inflammation. C5 is cleaved next. C5a strongly attracts neutrophils, and C5b seeds the membrane attack complex, which is built from C5b, C6, C7, C8 and many copies of C9.

Human cells protect themselves with membrane regulators such as CD55, CD46 and CD59, and with factor H from the blood. The same regulators now protect transplanted organs: the pig whose heart was given to a man in 2022 had been gene-edited to carry human CD46 and CD55, to help shield it from human complement, and to lack three sugars that human antibodies attack.[^28] Many tumors that persist in the body carry high levels of these same regulators, which is one reason complement on its own rarely clears cancer.[^14] Complement can even help tumors: in some, fragments such as C5a appear to recruit immune-suppressing cells.[^14]
:::

## The antiviral alarm

Viruses are copied inside cells, out of reach of phagocytes and complement.

The infected cell is the first to detect the virus. Its internal sensors find viral genetic material where none should be, and it releases *type I* interferons, named because they *interfere* with viruses. A rare specialist, the plasmacytoid dendritic cell, also makes interferon without being infected: it takes up viral particles and debris and detects their RNA or DNA with sensors in its endosomes.[^2] It makes hundreds of times more interferon than other blood cells.[^29]

Neighboring cells that bind these interferons activate many defensive genes. They slow their protein synthesis, which the virus needs, and degrade RNA to stall the virus. They also display more {{mhc-class-i|MHC (major histocompatibility complex) class I}} molecules, which continuously present fragments of the proteins a cell is making, viral ones included, for killer T cells to inspect ([Chapter 4](04-presentation.html)). Type I interferons also activate NK cells. The interferon response has a cost: some of the fever, aches and exhaustion of a viral illness come from it, not from the virus.

**Two interferons, two jobs.** Type I interferons come mostly from *infected* cells and act on their neighbors. {{ifn-gamma|Interferon-gamma (IFN-γ)}}, a different member of the interferon family, comes from *immune* cells (NK cells and T cells) once they are activated, and strengthens the immune attack instead. It makes macrophages better at killing what they engulf and makes nearby cells display more MHC class I, but it also makes them display PD-L1 (programmed death-ligand 1), which binds a brake receptor on T cells and damps their response (Chapters 5 and 8). Some tumors stop responding to IFN-γ altogether, so it can no longer make them display more MHC class I for killer T cells (Chapters 7 and 12).

:::clinic
A cream that mimics a viral alarm can clear some skin cancers. Imiquimod activates TLR7, one of the sensors for viral RNA, mainly in plasmacytoid dendritic cells,[^30] and so triggers a local, interferon-rich inflammatory response that recruits other immune cells. In two randomized trials in superficial basal cell carcinoma, a slow-growing skin cancer, about three-quarters of tumors treated five times a week for six weeks were gone when checked clinically and under the microscope 12 weeks later.[^15] The cream has been approved for this use in the United States since 2004, mainly where surgery is a poor option. It is a small proof of principle that triggering innate sensors can turn the immune system against a tumor.
:::

## Natural killers and the missing self

Natural killer (NK) cells are {{lymphocyte|lymphocytes}}, related to T and B cells, but they belong to the innate system: they kill without prior exposure to their target, hence "natural". Their granules hold {{perforin|perforin}}, which forms pores in a target cell's membrane, and {{granzyme|granzymes}}, enzymes that enter through those pores and trigger apoptosis in the target cell. (Killer T cells use the same molecules; see [Chapter 5](05-t-cells.html).)

Unlike T and B cells, NK cells do not assemble a new receptor in each cell, and very few of their inherited receptors are specific to one virus or tumor. (The best-known exceptions, in mice and in people, detect cytomegalovirus, a common herpesvirus.[^39][^40]) In the 1980s, the Swedish immunologist Klas Kärre proposed that they look not for something foreign but for something *missing*.[^16]

Almost every cell with a nucleus displays MHC class I molecules on its surface. This guide calls the class I display the cell's **shop window**, though it shows short fragments of proteins, not whole ones ([Chapter 4](04-presentation.html)). Killer T cells inspect *what* class I displays (Chapters 4 and 5); NK cells detect when the display is *missing*.

Viruses and tumors both benefit from removing this display. Many viruses make infected cells remove MHC class I from their surface, so killer T cells can't detect the viral fragments. Many cancers end up the same way: T cells kill the tumor cells whose class I molecules display abnormal fragments, while cells that happen to have lost class I survive and multiply, so over time the tumor fills with cells T cells cannot detect.[^17] ([Chapter 7](07-escape.html) returns to this.) Kärre's team found that losing class I has a cost. In mice, lymphoma cells (a cancer of lymphocytes) that had lost their MHC molecules were rejected more readily than ordinary ones, by a defense that needed no prior immunization.[^16] Kärre called the principle {{missing-self|missing self}}.

An NK cell decides by adding up two kinds of signal. Its receptors for MHC class I send an **inhibitory** signal. Its receptors for {{stress-ligand|stress ligands}}, molecules that cells display when they are infected, damaged or turning cancerous, send an **activating** signal.[^18] Healthy cells with a nucleus provide strong inhibitory signals and only weak, constant activating ones, so they are spared. Remove the inhibitory signal and activation wins, by a wider margin if the cell is also stressed. Red blood cells, which have no nucleus and carry little or no MHC class I, are spared because they also carry almost no activating ligands.

:::figure ch02-nk-missing-self
title: The missing-self balance
goal: After playing with this, the reader understands that an NK cell weighs inhibitory signals (MHC class I in the shop window) against activating signals (stress ligands), kills when the activating signals outweigh the inhibitory ones, and that a cancer cell which empties its shop window to hide from killer T cells can thereby become visible to NK cells, if an NK cell reaches it.
kind: explorer
stage: focus
caption: A simplified model: three of an NK cell's many receptor types, ten contacts, invented weights. The two pale activating signals are everyday ones: any cell with a nucleus carries a few ligands for the receptors that send them. In real cells, very strong stress can override a full window. The model shows only how the decision works once an NK cell touches a cell. In real solid tumors (cancers that grow as a mass), NK cells often fail to get in at all.
spec: |
  Drawn in Focus on the kit (FIGURE-AUDIT §2 E–F, §4 A–F and rules 3, 6, 10, 17, 19, 22; §7.3). One stage tag, top right: "Illustrative" (`ctx.tag`). What the model simplifies and the strong-stress override are in the caption under the stage.

  THE IDEA: the balance is the contact. An NK cell (the kit's, as in ch04-mhc1-pathway) is docked, pressed flat, on a target below it: a healthy body cell, the same cell with virions inside, or a cancer cell. Its class I (`mhcPin`: self peptides; on infected and cancer cells about 1 in 4 viral or abnormal, vermilion), its stress ligands (`stressPin`, gold) and a few everyday ligands (grey) stand unevenly all round it, one or two pins per molecule at the contact; an emptier window is fewer pins, never empty ones. A window, with lines from a dashed ring on the contact, opens it at molecular scale, the NK cell above and the target below:
  - Eight stations, in two halves of four with a lane between them, each an inhibitory receptor (a KIR: two Ig domains) beside an activating one (NKG2D: two lectin heads). A KIR that meets MHC class I (the kit's `mhc1`, tan) lights a "−" chip above it; an NKG2D that meets a stress ligand (MICA: an α3 domain under a bare platform, no β2m, no peptide, gold, never drawn as class I) lights a "+"; a receptor with no partner shows the dashed "off" ring. Where a class I is missing, a dashed outline marks its place.
  - At the left end, two everyday contacts that no slider moves: another kind of activating receptor on an everyday ligand (grey), each under a pale "+". So the window holds exactly the signals that lie on the balance.
  The KIR's elbow sits on the end of the class I platform, clear of the peptide: NK cells sense mainly that class I is there, hardly what it shows. The peptide is grey, or, at about 1 station in 4, all vermilion (viral) or grey with one vermilion bead (a cancer cell's). The value rule, per receptor and live: a receptor that holds its partner is the subject (deep, its chip filled); one with nothing to read is faint; both membranes are context. Labels (KIR, NKG2D and MICA are on the name cards): "Inhibitory receptor · reads MHC class I", "Activating receptor · reads stress ligands", "Everyday ligands · on any cell with a nucleus", "MHC class I · the shop window", "Stress ligand", and "No MHC class I" on a dashed outline.

  THE BALANCE: the same chips are the weights. Left pan "INHIBITORY (−)": one "−" per class I held ("n brakes", "each outweighs one activating signal"). Right pan "ACTIVATING (+)": two pale "+" weights, "everyday activating signals" (the reason, any cell with a nucleus carries a few ligands for them, in the caption and on their name card), and one deep "+" per stress ligand held ("n activating signals", with the sum under it: "6 from stress + 2 everyday"). The beam tilts by the model's net, on a spring. The verdict, its mark drawn (✓ ≈ ✕): while the reader moves the sliders, a prediction, "Would be spared" / "A close call" / "Would be killed", with "The brakes outweigh the activating signals." / "The two sides nearly balance." / "The activating signals outweigh the brakes."; once the NK cell decides, the outcome, "Spared" / "Close call" / "Killed", with "The bonds release; the NK cell moves on." / "It stays docked: a real contact this close could end either way." / "Granules fire; the target dies by apoptosis and the NK cell leaves intact." The verdict sits beside the cells: between them and the balance on wide stages, over the balance on tablets, at the top left on phones, so the outcome is on the first screen. The T-cell note (below) sits under the verdict on wide stages, under the window on tablets and phones. Every part is named on hover, tap or keyboard. No faces or eyes on any cell.

  CONTROLS (HTML below the stage):
  - Slider "Shop window (MHC class I)", ends "empty" and "full"; slider "Stress ligands", ends "none" and "many". Values as words ("Full" … "Empty", "None" … "Many"), never numbers or percentages.
  - Presets (each sets the target type and both sliders, then the NK cell decides):
      "Healthy cell" → Healthy, window 1.00, stress 0.05
      "Virus-infected cell hiding from T cells" → Infected, window 0.15, stress 0.70
      "Cancer cell that kept its window" → Cancer, window 0.90, stress 0.55
      "Cancer cell that emptied its window" → Cancer, window 0 (emptied: no class I left), stress 0.65
  - "Let the NK cell decide" (for the current sliders); "Replay" after a kill or a spare runs it again.
  Moving a slider updates the pins, the window, the weights, the beam, the verdict's prediction and the T-cell note live, brings back the docked NK cell and its target, keeps the target type and releases the preset; off its preset the healthy target is named "Body cell", for a cell covered in stress ligands is not healthy.

  MODEL (a deliberate simplification, keyed to the molecules drawn): nM = round(window × 8) class I and nL = round(stress × 8) ligands at the contact.
    I (inhibitory) = nM / 8
    A (activating) = 0.2 + 0.8 × nL / 8 (0.2 = the everyday activating signals from the few ligands any cell with a nucleus carries)
    net = A − I; "Killed" if net ≥ 0.15, "Spared" if net ≤ −0.10, otherwise a close call
    Beam tilt = clamp(net, −1, 1) × 18°. Each brake weighs 1.25 activating signals, drawn as a larger chip.
  Check: Healthy → Spared; Infected hiding → Killed; Cancer kept window → Spared; Cancer emptied window →
  Killed; stress 1.00 with window 0.90 → Close call (strong stress nearly overrides the window).

  T-CELL NOTE (verbatim, live, keyed to the class I drawn):
    Any target, no class I: "With no window at all, a killer T cell cannot see this cell."
    Healthy target: "A killer T cell would see only normal fragments and move on."
    Infected/Cancer, 3 or more class I: "A killer T cell can read this window and may spot the abnormal fragments (Chapters 4–5)."
    Infected/Cancer, 1 or 2 class I: "With little left in the window, a killer T cell may miss this cell."
  When the preset "Cancer cell that emptied its window" is active and the NK cell has killed, a line under the T-cell note (under the verdict on tablets and phones), in the cancer cell's tone:
  "Hiding from T cells made it visible to this NK cell."

  THE DECISION, in the cell-scale view and the window (ch05-kill's grammar in the NK cell's tone; FIGURE-AUDIT §4 rule 6):
  - Killed: the picture holds the moment of firing. The NK cell stays docked, its granules massed at the contact and two docked there; in the window one granule fuses with the NK cell's membrane in the lane between the two halves, on every kill, whatever the stations hold (the NK cell sums its signals, then fires at one spot), perforin and granzymes cross the cleft and a perforin pore stands in the target's membrane. What comes of it is a small pair by the verdict: the NK cell intact, the target apoptotic (shrunken, blebbed, its nucleus broken up; an infected cell keeps its virions inside, trapped in the fragments that phagocytes clear).
  - Spared: the bonds release (the NK cell's side of the window lifts off its partners, the signals it summed still shown) and the NK cell, now round and pale, moves away; the ring stays where the contact was; the target is untouched.
  - Close call: the NK cell stays docked. Nothing pulses.

  SCIENCE: DO NOT CHANGE.
  - NK inhibitory receptors care mainly THAT MHC class I is present, not which fragment it holds. Do not
    show NK cells reading the bead in the window.
  - Killer T cells are extremely sensitive: a handful of displays can be enough. Never describe a T cell as
    blind unless the window is completely empty.
  - The NK cell needs no prior exposure to the target. Its tools are perforin and granzymes, causing
    apoptosis (an orderly shrink-and-fragment death), not an explosion.
  - Real NK cells integrate many receptor types; the two-slider balance is an acknowledged simplification.
  - Size ratio: NK cell about 1.5× a resting T cell (it is a large granular lymphocyte); body cells somewhat
    larger than the NK cell.
  - Viruses that strip class I often keep some of it (HLA-C, HLA-E) or hide stress ligands too (the infected cell's card says so); the preset shows only the principle.
  WIDE: the window across the top, the receptors' names above it; under it, left to right, the cells, the verdict and the balance. TABLET: the cells on the left, the verdict and the balance beside them, the window across the stage below with the receptors' names in its NK band. PHONES, top to bottom: the verdict beside the cells (the target's name under it), the window as one contact torn into two tiers before the lane (the everyday contacts and four stations; the lane and four stations) with the receptors' names in the first tier's NK band, the T-cell note, then the balance nearest the sliders. Sliders full-width; presets as a 2×2 grid of buttons.
  REDUCED MOTION: decisions land on their end state.
alt: An NK cell sits on a target cell, and a magnified view of the contact shows its receptors: inhibitory ones that bind MHC class I, the target's "shop window", and send brake signals, and activating ones that bind stress ligands and send activating signals; two everyday activating signals are always there. The same signals lie as weights on a balance, and two sliders set how full the window is and how many stress ligands the target displays. A healthy cell, or a cancer cell that has kept its window, is spared and the NK cell moves on; an infected or cancerous cell that has emptied, or nearly emptied, its window and displays stress ligands is killed: a granule in the NK cell releases perforin and granzymes, the target dies by apoptosis and the NK cell leaves intact. A note says what a killer T cell would make of the same cell: it cannot see a cancer cell with no window at all, but hiding that way has made the cancer cell visible to this NK cell.
:::

In people, the clearest evidence for a role against viruses comes from rare individuals born without working NK cells. The first described, a teenage girl, had severe chickenpox and other herpesvirus infections; others struggle to clear papillomavirus.[^31][^32] For cancer, the evidence is thinner. In an 11-year study of 3,625 residents in Japan, those whose blood cells showed medium or high natural killing activity had about a 40 percent lower risk of cancer than those with low activity.[^19] That is a correlation, not proof. How much NK cells control established {{solid-tumor|solid tumors}} (cancers that grow as a mass in an organ such as the lung or colon) in people is uncertain: NK cells often fail to get inside them, and tumors have other ways of evading them (Chapters 7 and 12).

:::key-idea
In principle, a cancer cell can't easily hide from both killer T cells and NK cells. If it keeps its MHC class I display, killer T cells may detect the abnormal fragments in it; if it loses class I, NK cells detect that something is missing. In practice, NK cells often never reach the cells of a solid tumor, so losing class I remains a common and often successful escape.
:::

:::deep-dive The molecules of missing self
**Inhibitory receptors.** In humans, the main inhibitory NK receptors for MHC class I are the killer-cell immunoglobulin-like receptors (KIRs), which bind particular groups of HLA-A, HLA-B and HLA-C molecules (HLA is the human version of MHC; see [Chapter 4](04-presentation.html)). The other main one is CD94/NKG2A, which binds a much less variable MHC-like molecule called HLA-E.[^18] HLA-E displays fragments cut from the starting segment of other HLA molecules, so its presence reports whether the cell is producing its other HLA molecules normally.

**Activating receptors.** The best-studied activating receptor is NKG2D. It binds stress-induced proteins called MICA, MICB and the ULBP family, which are scarce on healthy cells but appear after DNA damage, infection or cancerous transformation.[^18] Other activating receptors include NKp30, NKp46 and DNAM-1. There is also CD16, which binds the Fc region (the stem of the Y; [Chapter 3](03-adaptive.html)) of antibodies coating a target cell and triggers *antibody-dependent cellular cytotoxicity* (ADCC), a mechanism that some antibody drugs rely on ([Chapter 9](09-antibodies.html)).

**Calibration.** KIR genes vary enormously between people and are inherited separately from HLA genes, so each person's NK cells must be tuned to that person's own MHC molecules. During development, NK cells whose inhibitory receptors bind self MHC class I become fully responsive, a process called "education". Those that never bind a matching MHC class I molecule stay less responsive, which helps prevent NK cells from attacking healthy cells that happen to display little MHC class I.

**Limits.** NK cells clearly control some virus infections and can kill tumor cells efficiently in a dish and in mouse models. Their role against established solid tumors in people is less certain, partly because tumors can blunt them, for example by shedding stress ligands as decoys or by raising HLA-E. NK cells may matter most against cancer cells spreading through the blood, which NK cells patrol; in mice, removing NK cells lets injected cancer cells seed far more metastases, and in one model NK cells kept breast-cancer cells dormant in the liver until the NK cells dwindled.[^33][^34] Boosting NK cells is an active research area with mixed results so far ([Chapter 12](12-frontier.html)). Besides antibodies that block NKG2A and cytokines that expand NK cells, the approaches include NK-cell engagers, which are antibodies that physically bridge an NK cell to a cancer cell, and CAR-NK cells, which are NK cells fitted with engineered receptors.
:::

## Macrophages: fight mode and repair mode

The same macrophage runs different programs depending on the signals around it. Exposed to microbial molecules and IFN-γ, it goes into **fight mode**: it kills what it engulfs and releases cytokines that recruit other immune cells and help activate T cells. Exposed to anti-inflammatory signals once an infection has cleared, it shifts into **repair mode**: it clears debris, damps inflammation, promotes the growth of new blood vessels and helps lay down new tissue.

Immunologists label the two ends "M1" and "M2". The labels are a simplification: macrophages show a spectrum of mixed states, and one cell can shift between them as conditions change.[^20] In healthy inflammation, macrophages move from fighting to repair; problems arise when they get stuck in one mode.

In 1986, the pathologist Harold Dvorak pointed out that tumors closely resemble wounds, full of leaky, newly formed blood vessels, clotting proteins and scar-forming cells, and called them "wounds that do not heal".[^21] Tumors exploit the repair program. Many are packed with {{tumor-associated-macrophage|tumor-associated macrophages}} that sit toward the repair end of the spectrum, helping build the tumor's blood supply and suppressing the T cells that might attack it. A tumor can be heavily inflamed and still protected, because its inflammation is of the repair kind. [Chapter 7](07-escape.html) returns to these macrophages as one of the suppressor cell types that tumors recruit.

The reverse is also true: inflammation that never resolves can help *start* cancer. Many cancers arise at sites of long-term infection, irritation and inflammation.[^22] Chronic infection with the stomach bacterium *Helicobacter pylori* raises the risk of stomach cancer; years of hepatitis B or C raise the risk of liver cancer; long-standing inflammatory bowel disease raises the risk of colon cancer. Constant damage, repair and cell division create more opportunities for the {{mutation|mutations}} that drive cancer ([Chapter 6](06-cancer.html)).

:::figure ch02-macrophage-spectrum
title: Fight mode, repair mode
goal: After using this, the reader understands that a macrophage's behavior is set by the signals around it along a continuum from "fight" to "repair", that "M1" and "M2" are textbook labels for the two ends of that continuum, and that tumors push macrophages toward the repair end, so a tumor can be inflamed in a way that feeds it and quiets T cells.
kind: explorer
stage: focus
spec: |
  Drawn in Focus on the kit (FIGURE-AUDIT §4 A–F and rules 2, 5, 7, 10, 12, 17, 22). One stage tag, top right: "Illustrative" (`ctx.tag`).

  THE IDEA: one large macrophage at work in a piece of tissue that is always there: a venule along the foot of the plate, the tissue's own cells at its sides (none on phones), a fibroblast by torn collagen. Signals come in from the upper corners; fight is on the left, repair on the right, and one helper T cell is docked under the macrophage. The tissue and the six job names keep their places; only what the cell does changes. Let s be the slider value, 0 (fight end) to 1 (repair end), default 0.3. Everything drawn is a function of s on a spring, and each counted item fades in or out at its own slot over a short band of s. The macrophage is orange and ruffled at every s, the largest cell on the stage, with the heaviest outline and the deepest colour. What changes is what it reaches for (two arms toward the bacteria at the fight end, one long arm toward the new capillary at the repair end), what it holds (bacteria, or dead neutrophils) and what it sends out. Each run of marks is one stream, loosened by small seeded offsets so it reads as molecules, not a ruled row.
  - Danger signals (IFN-γ dimers, blue; bacteria, green) arrive over the upper-left rim; calm-down and repair signals over the upper right (IL-4/IL-13 as one mark, IL-10, TGF-β).
  - Kills microbes: a bacterium half-wrapped in a cup of membrane, up to two whole in phagosomes, one in pieces.
  - Recruits more cells: its cytokines (dots in its own colour) run down to the venule; up to two neutrophils (one squeezing out through the wall, one crawling up) come.
  - Helps activate T cells: up to three MHC class II–TCR contacts, the first ringed, "+" chip filled. One contact stays at every s, unringed from the repair side on ("+" off: an empty dashed ring, the one off mark of the figure, as for "−"); T-cell receptors without a partner stand pale beside it.
  - Quiets T cells: the macrophage's own IL-10 and TGF-β reaching the T cell, more as s rises ("−" chip filled). PD-L1 is not drawn along the slider (IFN-γ, a fight signal, is its strongest inducer).
  - Helps grow blood vessels: a capillary sprout (a tube of lining cells with an open lumen, closed by a round tip cell with fine filopodia) grows from the same venule, on the right, toward the macrophage along its signals. Helps rebuild tissue: up to eight collagen fibres under a fibroblast that its signals reach, laid where torn ones lay. The tip cell and the fibroblast do the building.
  - Clearing debris: past the middle of the slider dead neutrophils (shrunken, their nuclei in fragments) wait on the left, where the bacteria and live neutrophils were; from s ≈ 0.63 on, one is in a phagosome, "A dead neutrophil, eaten", and toward the repair end another is in the cup. Not with the tumor.
  A job's name has three strengths, set by its output, darkest to palest in greyscale too: pale grey and bare at zero; a tone halfway between its colour and that grey, bare and without a leader, when one item is left (in the tumor: "Recruits more cells" over a few cytokines with no neutrophil drawn; "Kills microbes" over one digesting phagosome; "Danger signals" over the lone IFN-γ); in the macrophage's colour with one short gloss and its leader when more (on phones most job glosses are on the name cards). The signal names follow the same rule. At the two ends the mode line under the cell's name reads "fight mode, the 'M1' end" and "repair mode, the 'M2' end"; never with the tumor on. Every mark answers a tap, hover or keyboard stop with its name, the unengaged T-cell receptors and the cancer cells' MHC class I included.

  CONTROLS (HTML under the stage). Slider "Signals in the neighborhood", readout Fight end / Mostly fight / Mixed / Mostly repair / Repair end (breaks 0.15, 0.33, 0.66, 0.85); ends "Danger: microbes, IFN-γ" ('M1') and "Calm-down and repair signals: IL-4, IL-13, IL-10, TGF-β" ('M2'), footnote "Textbook labels for the two ends of a spectrum." Arrow keys, Home and End move it. Toggle "Place it in a tumor": the body cells at the sides become cancer cells (on phones two cancer cells appear at the right), a few MHC class I on them, in a stippled patch that reaches from the nearest one to the macrophage's rim and is named "Low oxygen" on itself (its card: it too pushes macrophages toward repair). Their signals (CSF-1, IL-10, TGF-β, lactate), named "Signals in the tumor", cross that patch to the rim. The macrophage keeps its colour and is named "Tumor-associated macrophage" (never "M2"); the sprout turns from it to a cancer cell above and reaches it ("a branch reaches the tumor"); three PD-L1–PD-1 pairs meet at the T cell. The hint "tumor signals push this way →" appears over the slider, which glides once to 0.75 if it is below (toward, not at, the repair end: something of every fight output remains), then is the reader's. Off: the tumor goes, the slider stays.
  CAPTIONS are the steps below: s < 0.33, 0.33–0.66, s > 0.66 (toggle off), and the tumor (toggle on, any s).

  SCIENCE: DO NOT CHANGE.
  - The same macrophage can move in either direction; the slider must be fully reversible (plasticity).
  - Repair mode is not "bad": it is essential for healing. Only its hijacking by tumors is harmful.
  - IFN-γ plus microbial products push toward fight; IL-4/IL-13, IL-10 and TGF-β push toward repair.
  - Do not label the tumor-associated macrophage "M2"; it sits toward, not at, the repair end.
  - A helper T cell reads MHC class II. Macrophages restimulate T cells at the site; they prime naive T cells poorly ("Helps activate").
  - The macrophage signals; endothelial cells build the sprout and a fibroblast lays the collagen ("Helps grow", "Helps rebuild").
  - Scale: macrophage about 3 × a resting T cell, about 2 × a neutrophil; cancer cells about 1.5–2 × a resting T cell, smaller than the macrophage; a bacterium under 1/10 of the macrophage.
  LAYOUTS: one plan at three sizes: signals in from the upper corners, the macrophage in the middle with the T cell under it, fight on the left, repair on the right, the venule along the foot with the names of the jobs that start there set in it ("Recruits more cells" left, "Helps grow blood vessels" right; on phones "Helps rebuild tissue" between them). The macrophage's name is centred over it on wide stages, at the top left on tablets and phones.
  REDUCED MOTION: the springs land at once; the tumor toggle sets s = 0.75 at once.
steps:
  1. Fight mode. Surrounded by microbial signals and IFN-γ, the macrophage kills what it engulfs, recruits other immune cells and helps activate T cells.
  2. In between. Real macrophages often run parts of both programs at once; 'M1' and 'M2' are just labels for the two ends.
  3. Repair mode. As the danger passes, the macrophage clears debris, calms inflammation and helps grow blood vessels and rebuild tissue.
  4. Inside a tumor, local signals push the macrophage toward repair mode. The tumor is inflamed, but in the wrong way, like a wound that never heals: the inflammation feeds the tumor's blood supply and quiets T cells.
alt: A large orange macrophage in a piece of tissue, with a small blood vessel along the bottom and a helper T cell docked beneath it, changes what it does as a slider moves from danger signals to calm-down and repair signals. At the fight end it engulfs and breaks down bacteria, sends out cytokines that bring neutrophils out of the vessel, and helps activate the T cell; at the repair end it eats dead neutrophils, its signals make the vessel sprout a new capillary toward it and a fibroblast lay down collagen, and it quiets the T cell; in between, it does some of both. Placing it in a tumor pushes it toward the repair end: the cells around it become cancer cells in a low-oxygen patch, their signals reach it, the new capillary grows to one of them instead, and brake molecules (PD-L1 on the macrophage, PD-1 on the T cell) help quiet the T cell, so the tumor is inflamed in a way that helps it.
:::

## The bridge to adaptive immunity

The innate system has one more job, perhaps its most important: it decides whether the adaptive immune system responds at all.

Dendritic cells link the two systems. They carry samples of what they have collected through lymph vessels to the nearest {{lymph-node|lymph node}}, where T cells gather, and display fragments of those samples on their surface. A few make the trip all the time, even from healthy tissue.[^46] Many more do when their pattern-recognition receptors detect PAMPs or DAMPs, and these also display "confirmation" molecules. A T cell responding for the first time needs both: its target, displayed by the dendritic cell, and these confirmation molecules ([Chapter 4](04-presentation.html)).

This explains what Janeway called the immunologist's "dirty little secret".[^1] A purified protein injected on its own usually provokes little immune response; to make it work, researchers had to mix in something microbial, an {{adjuvant|adjuvant}}. The adaptive system, Janeway argued, waits for the innate system's permission. That is why many vaccines contain adjuvants.

The dendritic cell also carries information about the threat. Which of its sensors fired shapes the cytokines it releases in the lymph node, and those steer the response, for example toward killer T cells for a virus.[^35] Signals from neighboring cells count too: the cells lining the gut and airways respond to parasitic worms by releasing cytokines that push dendritic cells toward a different program, one that causes allergies when it misfires.[^47] Gut dendritic cells even program the T cells they activate to return to the gut (see [Chapter 4](04-presentation.html)'s box on where a T cell can leave the blood).[^36] So the innate system signals not only *whether* to respond but *what kind* of threat it is and *where*.

Many tumors are inflamed, but mostly in the wound-healing way that feeds them and calms T cells. What they tend to lack is the interferon-rich alarm that activates dendritic cells and permits an attack. Still, some of that alarm often gets through, and spontaneous T-cell responses against tumors are common.[^6] In mice, DNA from tumor cells can reach dendritic cells and trigger their misplaced-DNA sensor, the cGAS–STING pathway: cGAS detects stray DNA in the cytoplasm and signals through a partner protein, STING.[^6][^7] In these mice, the type I interferon this pathway produces is needed to {{priming|prime}} killer T cells against the tumor, that is, to activate them for the first time.[^6] [Chapter 7](07-escape.html) follows what happens next; drugs that trigger this sensor return in [Chapter 12](12-frontier.html).

:::key-idea
Without a danger signal, the adaptive system does not attack: T cells that meet their target anyway are usually silenced or lost, not activated ([Chapter 4](04-presentation.html)). Inflammation, though, comes in two kinds: the alarm that permits a T-cell attack, and the wound-healing kind that rebuilds tissue. Tumors usually have plenty of the second and little of the first.
:::

## The limits of innate immunity

**Innate immunity is generic.** A few dozen kinds of sensors can register "bacterium with LPS", but not "this strain of *Salmonella*", and they can't tell one flu virus from another.

**Microbes evolve ways around it**, such as polysaccharide capsules (sugar coats) that phagocytes struggle to bind and engulf, or proteins that block the interferon response. The plague bacterium, at body temperature, makes an altered lipid A that barely activates the LPS sensor.[^45]

**It has almost no lasting, specific memory.** If the same bacterium returns next year, the innate response unfolds much as before. Innate cells can be "trained" into a heightened state for a while, but the boost is general, not tailored to one invader.

**It often responds poorly to cancer**, which carries no microbial patterns and mostly provokes the repair kind of inflammation.

:::deep-dive Trained immunity: a memory of sorts
For decades, textbooks said flatly that innate immunity has no memory. Yet after certain infections or vaccines, monocytes and macrophages, and even their parent cells in the bone marrow, can be reprogrammed to respond more strongly to later challenges, including unrelated microbes; the tuberculosis vaccine BCG is the best-studied example.[^23] The reprogramming works through chemical marks on the cells' DNA packaging (epigenetic changes) and shifts in their metabolism, not through new receptors. Researchers call it {{trained-immunity|trained immunity}}.

It differs from adaptive memory in two ways. It is not specific to one invader, and it seems to last months, not decades. It may also have a downside: the same heightened state could contribute to some chronic inflammatory diseases.[^23] Whether trained immunity contributes to BCG's effect in bladder cancer ([Chapter 11](11-vaccines.html)), and whether it can be harnessed more widely, are open questions.

Some NK cells come closer to specific memory. In mice, NK cells whose receptor binds a cytomegalovirus protein multiply during the infection, persist for months and, transferred to other mice, multiply again and protect them against the virus.[^41] In people, cytomegalovirus infection is associated with a larger population of NK cells carrying the receptor NKG2C,[^42] which responds to fragments of a viral protein.[^40]
:::

To recognize targets it cannot predict, such as a new virus or a cell that differs from its neighbors by a single mutation, the body needs a different system: receptors for things it has never encountered, a way to multiply the rare cells that carry the right one, and memory. That system evolved late. Insects and worms manage without it, and the gene-shuffling mechanism that generates an almost limitless variety of receptors arose in early jawed fish, about 500 million years ago.[^37] [Chapter 3](03-adaptive.html) describes how it works.

:::quiz
Q: A macrophage meets a bacterium it has never encountered before, and raises the alarm within minutes. What is it recognizing?
- [ ] Which species it is, using a dedicated receptor for each kind of bacterium — a body can't carry a receptor per species; innate sensors are few and recognize broad patterns.
- [x] Molecular signatures, such as LPS, shared by whole classes of microbes — a small set of pattern-recognition receptors can cover thousands of species this way, because our own cells lack these signatures.
- [ ] A receptor custom-built for that bacterium in the first minutes of the infection — building custom receptors is how adaptive immunity works, and it takes days.

Q: Why does the skin around an infected splinter swell?
- [ ] The bacteria multiply so fast that they take up space in the tissue — there are far too few of them to cause visible swelling.
- [x] Vessel walls loosen and fluid leaks from the blood into the tissue — and the leak delivers defensive proteins to the site.
- [ ] More warm blood flows in because the small vessels nearby widen — that is what makes the area red and warm; the swelling is fluid leaking out of the vessels.

Q: To hide from killer T cells, a tumor cell stops displaying MHC class I, emptying its "shop window". Which cell is now more likely to notice it?
- [ ] A neutrophil — neutrophils hunt microbes and don't check for MHC class I.
- [x] An NK cell — with the inhibitory signal gone, activation wins, more easily if the cell shows stress ligands (though NK cells often fail to reach solid tumors).
- [ ] A B cell — B cells recognize shapes with the antibodies on their surface and don't check for MHC class I.

Q: Many tumors are full of inflammation. Why doesn't that reliably trigger a T-cell attack?
- [ ] Inflammation and T-cell attack are run by separate systems that never interact — they interact constantly: the innate alarm is exactly what permits T cells to respond.
- [x] It is mostly the wound-healing kind, not the alarm that permits an attack — wound-healing inflammation feeds the tumor and calms T cells, and the interferon-rich alarm is often faint; some still gets through, and spontaneous T-cell responses against tumors are common.
- [ ] Innate sensors work only in the bloodstream, not in solid tissues — they work in tissues too, where most tumors grow.
:::

:::takeaways
- Innate immunity acts within minutes, using inherited sensors that detect broad molecular signatures of microbes (PAMPs) and of damaged cells (DAMPs).
- Inflammation is a delivery system: wider, leakier blood vessels bring fluid, defensive proteins and neutrophils to the site, producing redness, heat, swelling and pain.
- Phagocytes engulf and digest microbes; complement opsonizes them, attracts neutrophils and forms pores in some. Type I interferons put neighboring cells on antiviral alert, while IFN-γ, from NK and T cells, activates macrophages and increases MHC display.
- NK cells kill stressed cells whose MHC class I "shop window" is missing. In principle this catches tumors that hide from T cells; in practice NK cells often fail to reach solid tumors.
- Macrophages slide along a spectrum from fighting to repairing. Tumors are often inflamed in the repair way, which feeds them, and chronic inflammation can help cancer start.
- The innate system decides whether the adaptive system responds, and steers what kind of response it mounts. Tumors usually provoke plenty of wound-healing inflammation but little of the alarm that permits a T-cell attack.
:::

## Glossary
- innate-immunity | Innate immunity | The defenses you are born with: barriers, sentinel cells, blood proteins and inherited receptors that respond within minutes to hours to broad signs of infection or damage. It doesn't adapt to a specific invader.
- adaptive-immunity | Adaptive immunity | The slower, learned arm of the immune system (T cells, B cells and antibodies). It builds receptors specific to one invader and remembers it for years.
- receptor | Receptor | A protein, usually on a cell's surface, whose shape lets it bind a particular molecule and pass a signal into the cell.
- antibody | Antibody | A Y-shaped protein made by B cells that binds one specific target shape, neutralizing it or marking it for destruction.
- t-cell | T cell | A lymphocyte of the adaptive immune system that recognizes protein fragments displayed by other cells. Killer T cells destroy infected or cancerous cells; helper T cells coordinate responses.
- microbe | Microbe | A microscopic agent of infection or a tiny organism, such as a bacterium, virus, fungus or single-celled parasite. Most are harmless; a few cause disease.
- macrophage | Macrophage | A large immune cell ("big eater") that lives in tissues, engulfs microbes and debris, releases cytokines that start inflammation, and later helps repair tissue.
- dendritic-cell | Dendritic cell | A star-shaped sentinel cell that samples tissues and, when it senses danger, carries what it found to a lymph node to activate T cells.
- mast-cell | Mast cell | A tissue-resident immune cell packed with granules of histamine and other chemicals that it releases within minutes of injury or infection.
- lps | LPS (lipopolysaccharide) | A molecule built from a lipid anchor and a chain of sugars that coats the outer wall of many bacteria, such as *E. coli*. Human cells never make it, so its conserved lipid anchor (lipid A) is a classic danger signature.
- pathogen | Pathogen | Any microbe (bacterium, virus, fungus or parasite) that can cause disease.
- pamp | PAMP (pathogen-associated molecular pattern) | A molecular feature shared by whole classes of microbes and absent from healthy human cells, such as LPS, flagellin or viral double-stranded RNA, that innate sensors recognize.
- damp | DAMP (damage-associated molecular pattern) | A molecule that normally stays inside cells, such as ATP, DNA or uric acid (which crystallizes once outside the cell), and signals danger when it spills out of damaged or dying cells.
- pattern-recognition-receptor | Pattern-recognition receptor | An inherited innate sensor that recognizes PAMPs or DAMPs and triggers an inflammatory or antiviral response. Toll-like receptors are the best-known family.
- toll-like-receptor | Toll-like receptor (TLR) | A family of ten pattern-recognition receptors in humans, located on the cell surface or inside endosomes. Each recognizes a different microbial signature, such as LPS (TLR4) or viral RNA (TLR7 and TLR8).
- cytokine | Cytokine | A small signaling protein that cells release to communicate with other cells. Inflammatory cytokines recruit immune cells; interferons are cytokines too.
- interferon | Interferon | A family of cytokines named for their ability to interfere with viruses. Type I interferons, released by infected cells (and some sentinel cells), put neighboring cells on antiviral alert. Interferon-gamma (IFN-γ) is a different member, made by T cells and NK cells.
- ifn-gamma | Interferon-gamma (IFN-γ) | A cytokine made by activated T cells and natural killer cells that strengthens immune attack rather than warning of a virus. It makes nearby cells display more MHC molecules, drives macrophages into fight mode, slows some tumor cells and induces PD-L1, which engages the PD-1 brake on T cells.
- inflammation | Inflammation | The body's coordinated emergency response to infection or injury: blood vessels widen and leak and white blood cells arrive, producing redness, heat, swelling and pain.
- chemokine | Chemokine | A type of cytokine that attracts cells, forming a concentration gradient that immune cells follow toward its source.
- histamine | Histamine | A small molecule released by mast cells that widens blood vessels and makes them leaky within minutes.
- endothelium | Endothelium | The single layer of cells lining the inside of every blood vessel.
- prostaglandin | Prostaglandin | A fat-derived signaling molecule that contributes to pain, fever and vessel widening; drugs such as aspirin and ibuprofen block its production.
- neutrophil | Neutrophil | The most abundant white blood cell: short-lived, fast-moving and the first to rush from the blood into infected tissue, where it engulfs bacteria.
- extravasation | Extravasation | The process by which a white blood cell leaves the bloodstream: it rolls along the vessel wall on selectins, sticks when its integrins bind, and squeezes out between the lining cells.
- adhesion-molecule | Adhesion molecule | A surface protein that binds a partner molecule on another cell or on surrounding tissue, holding cells together or in place. Selectins and integrins are the adhesion molecules that let white blood cells leave the blood.
- selectin | Selectin | An adhesion molecule that binds sugar structures on other cells, with bonds that form and break quickly. Selectins on inflamed vessel walls catch passing white blood cells and make them roll along the wall; L-selectin, on white blood cells themselves, does the same on lymph-node vessels (Chapter 4).
- integrin | Integrin | An adhesion molecule on white blood cells (and many other cells) that can be shifted into a high-affinity state. Activated by chemokines, integrins bind the vessel wall firmly and stop a rolling white blood cell; they also hold T cells against the cells they inspect.
- sepsis | Sepsis | A life-threatening condition in which the body's response to an infection runs out of control and damages its own organs, causing widespread vessel leakage and low blood pressure. The infection itself need not be in the blood.
- crs | Cytokine release syndrome (CRS) | A body-wide surge of inflammatory cytokines, causing fever and sometimes dangerous drops in blood pressure, that can follow therapies which strongly activate immune cells.
- phagocytosis | Phagocytosis | "Cell eating": a cell engulfs a microbe or other large particle, enclosing it in a compartment of its own membrane (a phagosome), which then fuses with lysosomes that digest the contents.
- phagosome | Phagosome | The membrane-enclosed compartment that forms around a microbe or particle when a cell engulfs it. It fuses with lysosomes, whose acid and enzymes degrade its contents.
- lysosome | Lysosome | A membrane-enclosed compartment inside a cell, filled with acid and digestive enzymes, where engulfed or internalized material is degraded.
- opsonization | Opsonization | Coating a microbe with proteins such as antibodies or complement fragments, which phagocytes' receptors bind, so that phagocytes engulf it more readily.
- complement | Complement | A set of dozens of blood proteins that, once triggered on a microbe's surface, set off a chain reaction that opsonizes the microbe, attracts immune cells and can form pores in its membrane.
- mhc-class-i | MHC class I | Molecules on nearly every cell with a nucleus that display fragments of the proteins the cell is making, including any viral or mutated ones: the cell's shop window. Explained fully in Chapter 4.
- nk-cell | NK (natural killer) cell | An innate lymphocyte that kills stressed cells, especially those missing MHC class I, without prior exposure to the target.
- lymphocyte | Lymphocyte | The family of small, round immune cells that includes T cells, B cells and natural killer cells.
- perforin | Perforin | A protein released by NK cells and killer T cells that forms pores in the target cell's membrane.
- granzyme | Granzyme | An enzyme that enters a target cell through perforin pores and triggers apoptosis.
- apoptosis | Apoptosis | Programmed, orderly cell death: the cell shrinks and breaks into membrane-wrapped fragments, without spilling its contents, and phagocytes engulf them without triggering inflammation.
- missing-self | Missing self | The principle, proposed by Klas Kärre, that NK cells attack cells lacking normal levels of MHC class I.
- stress-ligand | Stress ligand | A molecule, such as MICA or MICB, that cells display when infected, damaged or turning cancerous, and that activates NK cells.
- tumor-associated-macrophage | Tumor-associated macrophage (TAM) | A macrophage inside a tumor, often pushed toward a repair-like state in which it helps the tumor grow blood vessels and suppresses T cells.
- mutation | Mutation | A change in the DNA sequence. Some mutations alter proteins, and an accumulation of certain mutations can turn a normal cell cancerous.
- lymph-node | Lymph node | A small, bean-shaped organ where immune cells gather, and where dendritic cells present what they have found to T cells.
- adjuvant | Adjuvant | An ingredient added to a vaccine that triggers innate danger sensors, giving the adaptive immune system "permission" to respond strongly.
- trained-immunity | Trained immunity | A temporary, non-specific heightened state of innate immune cells after certain infections or vaccines, produced by epigenetic and metabolic reprogramming.
- tnf | Tumor necrosis factor (TNF) | An inflammatory cytokine released by T cells and macrophages that activates blood vessels and immune cells and can kill some tumor cells.
- il-6 | IL-6 (interleukin-6) | An inflammatory cytokine, made largely by macrophages, that drives fever and other body-wide signs of inflammation. It is the central cytokine in cytokine release syndrome (Chapter 10).
- monocyte | Monocyte | A white blood cell that circulates in the blood and can leave it to become a macrophage or dendritic cell.
- priming | Priming | The first activation of a naive T cell, usually in a lymph node, when a dendritic cell presents the T cell's target together with the confirming signals. Primed T cells multiply and become effector cells.
- solid-tumor | Solid tumor | A cancer that grows as a mass in an organ or tissue, such as most cancers of the lung, breast, colon or skin; contrasted with blood cancers.

## Sources
1. Janeway CA Jr. Approaching the asymptote? Evolution and revolution in immunology. *Cold Spring Harb Symp Quant Biol* 1989;54 Pt 1:1-13. doi:10.1101/sqb.1989.054.01.003 (PMID 2700931)
2. Takeuchi O, Akira S. Pattern recognition receptors and inflammation. *Cell* 2010;140(6):805-820. doi:10.1016/j.cell.2010.01.022 (PMID 20303872)
3. Lemaitre B, Nicolas E, Michaut L, Reichhart JM, Hoffmann JA. The dorsoventral regulatory gene cassette spätzle/Toll/cactus controls the potent antifungal response in Drosophila adults. *Cell* 1996;86(6):973-983. doi:10.1016/S0092-8674(00)80172-5 (PMID 8808632)
4. Medzhitov R, Preston-Hurlburt P, Janeway CA Jr. A human homologue of the Drosophila Toll protein signals activation of adaptive immunity. *Nature* 1997;388(6640):394-397. doi:10.1038/41131 (PMID 9237759)
5. Poltorak A, He X, Smirnova I, et al. Defective LPS signaling in C3H/HeJ and C57BL/10ScCr mice: mutations in Tlr4 gene. *Science* 1998;282(5396):2085-2088. doi:10.1126/science.282.5396.2085 (PMID 9851930)
6. Woo SR, Fuertes MB, Corrales L, et al. STING-dependent cytosolic DNA sensing mediates innate immune recognition of immunogenic tumors. *Immunity* 2014;41(5):830-842. doi:10.1016/j.immuni.2014.10.017 (PMID 25517615)
7. Ishikawa H, Barber GN. STING is an endoplasmic reticulum adaptor that facilitates innate immune signalling. *Nature* 2008;455(7213):674-678. doi:10.1038/nature07317 (PMID 18724357)
8. Mariathasan S, Weiss DS, Newton K, et al. Cryopyrin activates the inflammasome in response to toxins and ATP. *Nature* 2006;440(7081):228-232. doi:10.1038/nature04515 (PMID 16407890)
9. Hornung V, Bauernfeind F, Halle A, et al. Silica crystals and aluminum salts activate the NALP3 inflammasome through phagosomal destabilization. *Nat Immunol* 2008;9(8):847-856. doi:10.1038/ni.1631 (PMID 18604214)
10. Medzhitov R. Inflammation 2010: new adventures of an old flame. *Cell* 2010;140(6):771-776. doi:10.1016/j.cell.2010.03.006 (PMID 20303867)
11. Summers C, Rankin SM, Condliffe AM, Singh N, Peters AM, Chilvers ER. Neutrophil kinetics in health and disease. *Trends Immunol* 2010;31(8):318-324. doi:10.1016/j.it.2010.05.006 (PMID 20620114)
12. Ley K, Laudanna C, Cybulsky MI, Nourshargh S. Getting to the site of inflammation: the leukocyte adhesion cascade updated. *Nat Rev Immunol* 2007;7(9):678-689. doi:10.1038/nri2156 (PMID 17717539)
13. Gordon S. Elie Metchnikoff: father of natural immunity. *Eur J Immunol* 2008;38(12):3257-3264. doi:10.1002/eji.200838855 (PMID 19039772)
14. Ricklin D, Hajishengallis G, Yang K, Lambris JD. Complement: a key system for immune surveillance and homeostasis. *Nat Immunol* 2010;11(9):785-797. doi:10.1038/ni.1923 (PMID 20720586)
15. Geisse J, Caro I, Lindholm J, Golitz L, Stampone P, Owens M. Imiquimod 5% cream for the treatment of superficial basal cell carcinoma: results from two phase III, randomized, vehicle-controlled studies. *J Am Acad Dermatol* 2004;50(5):722-733. doi:10.1016/j.jaad.2003.11.066 (PMID 15097956)
16. Kärre K, Ljunggren HG, Piontek G, Kiessling R. Selective rejection of H-2-deficient lymphoma variants suggests alternative immune defence strategy. *Nature* 1986;319(6055):675-678. doi:10.1038/319675a0 (PMID 3951539)
17. Garrido F, Aptsiauri N, Doorduijn EM, Garcia Lora AM, van Hall T. The urgent need to recover MHC class I in cancers for effective immunotherapy. *Curr Opin Immunol* 2016;39:44-51. doi:10.1016/j.coi.2015.12.007 (PMID 26796069)
18. Lanier LL. NK cell recognition. *Annu Rev Immunol* 2005;23:225-274. doi:10.1146/annurev.immunol.23.021704.115526 (PMID 15771571)
19. Imai K, Matsuyama S, Miyake S, Suga K, Nakachi K. Natural cytotoxic activity of peripheral-blood lymphocytes and cancer incidence: an 11-year follow-up study of a general population. *Lancet* 2000;356(9244):1795-1799. doi:10.1016/S0140-6736(00)03231-1 (PMID 11117911)
20. Murray PJ, Allen JE, Biswas SK, et al. Macrophage activation and polarization: nomenclature and experimental guidelines. *Immunity* 2014;41(1):14-20. doi:10.1016/j.immuni.2014.06.008 (PMID 25035950)
21. Dvorak HF. Tumors: wounds that do not heal. Similarities between tumor stroma generation and wound healing. *N Engl J Med* 1986;315(26):1650-1659. doi:10.1056/NEJM198612253152606 (PMID 3537791)
22. Coussens LM, Werb Z. Inflammation and cancer. *Nature* 2002;420(6917):860-867. doi:10.1038/nature01322 (PMID 12490959)
23. Netea MG, Domínguez-Andrés J, Barreiro LB, et al. Defining trained immunity and its role in health and disease. *Nat Rev Immunol* 2020;20(6):375-388. doi:10.1038/s41577-020-0285-6 (PMID 32132681)
24. Lahoz-Beneytez J, Elemans M, Zhang Y, et al. Human neutrophil kinetics: modeling of stable isotope labeling data supports short blood neutrophil half-lives. *Blood* 2016;127(26):3431-3438. doi:10.1182/blood-2016-03-700336 (PMID 27136946)
25. Uderhardt S, Martins AJ, Tsang JS, Lämmermann T, Germain RN. Resident macrophages cloak tissue microlesions to prevent neutrophil-driven inflammatory damage. *Cell* 2019;177(3):541-555.e17. doi:10.1016/j.cell.2019.02.028 (PMID 30955887)
26. Sender R, Milo R. The distribution of cellular turnover in the human body. *Nat Med* 2021;27(1):45-48. doi:10.1038/s41591-020-01182-9 (PMID 33432173)
27. Ravichandran KS. Find-me and eat-me signals in apoptotic cell clearance: progress and conundrums. *J Exp Med* 2010;207(9):1807-1817. doi:10.1084/jem.20101157 (PMID 20805564)
28. Griffith BP, Goerlich CE, Singh AK, et al. Genetically modified porcine-to-human cardiac xenotransplantation. *N Engl J Med* 2022;387(1):35-44. doi:10.1056/NEJMoa2201422 (PMID 35731912)
29. Siegal FP, Kadowaki N, Shodell M, et al. The nature of the principal type 1 interferon-producing cells in human blood. *Science* 1999;284(5421):1835-1837. doi:10.1126/science.284.5421.1835 (PMID 10364556)
30. Urosevic M, Dummer R, Conrad C, et al. Disease-independent skin recruitment and activation of plasmacytoid predendritic cells following imiquimod treatment. *J Natl Cancer Inst* 2005;97(15):1143-1153. doi:10.1093/jnci/dji207 (PMID 16077073)
31. Biron CA, Byron KS, Sullivan JL. Severe herpesvirus infections in an adolescent without natural killer cells. *N Engl J Med* 1989;320(26):1731-1735. doi:10.1056/NEJM198906293202605 (PMID 2543925)
32. Orange JS. Natural killer cell deficiency. *J Allergy Clin Immunol* 2013;132(3):515-525. doi:10.1016/j.jaci.2013.07.020 (PMID 23993353)
33. López-Soto A, Gonzalez S, Smyth MJ, Galluzzi L. Control of metastasis by NK cells. *Cancer Cell* 2017;32(2):135-154. doi:10.1016/j.ccell.2017.06.009 (PMID 28810142)
34. Correia AL, Guimaraes JC, Auf der Maur P, et al. Hepatic stellate cells suppress NK cell-sustained breast cancer dormancy. *Nature* 2021;594(7864):566-571. doi:10.1038/s41586-021-03614-z (PMID 34079127)
35. Iwasaki A, Medzhitov R. Control of adaptive immunity by the innate immune system. *Nat Immunol* 2015;16(4):343-353. doi:10.1038/ni.3123 (PMID 25789684)
36. Mora JR, Bono MR, Manjunath N, et al. Selective imprinting of gut-homing T cells by Peyer's patch dendritic cells. *Nature* 2003;424(6944):88-93. doi:10.1038/nature01726 (PMID 12840763)
37. Flajnik MF, Kasahara M. Origin and evolution of the adaptive immune system: genetic events and selective pressures. *Nat Rev Genet* 2010;11(1):47-59. doi:10.1038/nrg2703 (PMID 19997068)
38. Krieg AM, Yi AK, Matson S, et al. CpG motifs in bacterial DNA trigger direct B-cell activation. *Nature* 1995;374(6522):546-549. doi:10.1038/374546a0 (PMID 7700380)
39. Arase H, Mocarski ES, Campbell AE, Hill AB, Lanier LL. Direct recognition of cytomegalovirus by activating and inhibitory NK cell receptors. *Science* 2002;296(5571):1323-1326. doi:10.1126/science.1070884 (PMID 11950999)
40. Hammer Q, Rückert T, Borst EM, et al. Peptide-specific recognition of human cytomegalovirus strains controls adaptive natural killer cells. *Nat Immunol* 2018;19(5):453-463. doi:10.1038/s41590-018-0082-6 (PMID 29632329)
41. Sun JC, Beilke JN, Lanier LL. Adaptive immune features of natural killer cells. *Nature* 2009;457(7229):557-561. doi:10.1038/nature07665 (PMID 19136945)
42. Gumá M, Angulo A, Vilches C, Gómez-Lozano N, Malats N, López-Botet M. Imprint of human cytomegalovirus infection on the NK cell receptor repertoire. *Blood* 2004;104(12):3664-3671. doi:10.1182/blood-2004-05-2058 (PMID 15304389)
43. Gewirtz AT, Navas TA, Lyons S, Godowski PJ, Madara JL. Cutting edge: bacterial flagellin activates basolaterally expressed TLR5 to induce epithelial proinflammatory gene expression. *J Immunol* 2001;167(4):1882-1885. doi:10.4049/jimmunol.167.4.1882 (PMID 11489966)
44. Smythies LE, Sellers M, Clements RH, et al. Human intestinal macrophages display profound inflammatory anergy despite avid phagocytic and bacteriocidal activity. *J Clin Invest* 2005;115(1):66-75. doi:10.1172/JCI19229 (PMID 15630445)
45. Montminy SW, Khan N, McGrath S, et al. Virulence factors of Yersinia pestis are overcome by a strong lipopolysaccharide response. *Nat Immunol* 2006;7(10):1066-1073. doi:10.1038/ni1386 (PMID 16980981)
46. Ohl L, Mohaupt M, Czeloth N, et al. CCR7 governs skin dendritic cell migration under inflammatory and steady-state conditions. *Immunity* 2004;21(2):279-288. doi:10.1016/j.immuni.2004.06.014 (PMID 15308107)
47. Hammad H, Lambrecht BN. Barrier epithelial cells and the control of type 2 immunity. *Immunity* 2015;43(1):29-40. doi:10.1016/j.immuni.2015.07.007 (PMID 26200011)
48. Schneider MC, Prosser BE, Caesar JJE, et al. Neisseria meningitidis recruits factor H using protein mimicry of host carbohydrates. *Nature* 2009;458(7240):890-893. doi:10.1038/nature07769 (PMID 19225461)
