# Self & Other — Master Plan

> An illustrated, interactive guide to the immune system and the new science of cancer immunotherapy, written for people with no biology background.

This document is the single source of truth for every contributor (human or agent). If something here conflicts with your instinct, follow this document and flag the conflict in your final report.

---

## 1. Vision

**Audience.** Intelligent, curious adults who are interested in the science itself and have little or no biology — popular-science readers (e.g. a software engineer, a designer, a journalist, a policy maker). Assume high-school biology has faded. Never assume they know what a protein, receptor or gene "does". The site is **not** primarily a patient guide: patients and families may read it, but the voice is that of explaining fascinating science, with honest, proportionate clinical context (no medical advice).

**Promise.** By the end, a reader can explain — accurately, in their own words — how the immune system tells self from non-self, why cancer is so hard for it to see, and how each major class of modern immunotherapy (checkpoint inhibitors, antibody drugs, bispecifics, ADCs, CAR-T/TIL/TCR-T, cancer vaccines, oncolytic viruses) works, what it achieves, and where it fails.

**Clear and deep — the layered model.**
1. **Main narrative**: readable on its own; a reader who never opens a box or touches a figure still gets the full story.
2. **Interactive figures**: each one teaches ONE idea that is easier to *see* or *play with* than to read. Never decoration.
3. **"Go deeper" boxes** (collapsible): molecular names, numbers, history, nuance, controversies, the edge cases. This is where real depth lives — a biologist should find nothing wrong and a few things new.
4. **Glossary popovers**: every technical term is defined on first use, and hover/tap shows a definition anywhere.

**Quality bar.** Bartosz Ciechanowski's explorables, Nicky Case, The Pudding, Distill, Kurzgesagt's clarity — but more elegant and calm. Beautiful, quiet, precise.

---

## 2. Voice & writing rules

Language, voice and metaphors are in `docs/STYLE.md`, which is binding. Beyond it:

- No hype. Distinguish clearly between *established*, *promising*, and *speculative*. Give response rates honestly (most patients still don't respond to most immunotherapies).
- Drug names: generic first, brand in parentheses on first mention: "pembrolizumab (Keytruda)".
- Numbers: give orders of magnitude and ranges, with sources. If unsure of a precise number, use a range or say "roughly".
- State of knowledge: as of the date on `about.html` ("Current as of"). Recent developments (2025–2026) are welcome when verified. For anything from 2024–2026, double-check it (PubMed / FDA / trial registries / Amass) and hedge if uncertain. Results known only from a company press release or topline announcement (not yet peer-reviewed) must be labeled as such ("the company reported…"). Never invent trial names, numbers, dates or citations. If you can't verify, leave it out.
- Verification tools (load via ToolSearch): PubMed ("pubmed"), Amass via REST helper `tools/amass.sh <core> "<query>" [param=value…]` (cores: regulatorycore for FDA/EMA approvals, trialcore for trials, biomedcore for literature, drugcore for drugs, genecore; key is read from ~/.env — never print it; 60 req/min), clinical trials ("c-trials"), plus WebSearch/WebFetch.
- Not medical advice. Chapters never tell a reader what treatment to choose.
- US English spelling.

**Terms, numbers and ownership:** the terminology table (A), canonical numbers (C) and the owner of each topic and story (D) in `docs/aggregate/EDITOR-REVIEW.md` → "Global decisions" are binding for writers and illustrators.

---

## 3. Structure (13 content pages + home, glossary, sources, about)

**Part I — The Immune System** · **Part II — Cancer and the Immune System** · **Part III — Immunotherapy**. Titles are in `assets/data/chapters.json`, which also sets the order, and in each draft's front matter; the two must agree.

| # | File | Title | Core question |
|---|---|---|---|
| 1 | `01-cells.html` | Cells, Proteins and Molecular Recognition | What are cells, genes and proteins, and how do molecules "recognize" each other? |
| 2 | `02-innate.html` | Innate Immunity | How does the body react within minutes to anything that looks dangerous? |
| 3 | `03-adaptive.html` | Adaptive Immunity | How can the body make receptors for threats it has never seen? |
| 4 | `04-presentation.html` | Antigen Presentation | How do T cells know what is happening *inside* other cells? |
| 5 | `05-t-cells.html` | T Cells: Selection, Killing and Regulation | How do T cells kill, and what stops them from attacking us? |
| 6 | `06-cancer.html` | Cancer Cells and Tumor Antigens | What is cancer, and what makes a cancer cell look different? |
| 7 | `07-escape.html` | Immune Surveillance and Tumor Escape | Why does the immune system usually win, and how do tumors escape? |
| — | `interlude-history.html` | 130 Years of Immunotherapy | From Coley's toxins to engineered cells: how did we get here? |
| 8 | `08-checkpoints.html` | Checkpoint Inhibitors | How do checkpoint inhibitors work, for whom, and at what cost? |
| 9 | `09-antibodies.html` | Therapeutic Antibodies | How do engineered antibodies, ADCs and bispecifics attack cancer? |
| 10 | `10-cell-therapy.html` | Cell Therapies | How do CAR-T, TIL and TCR-T therapies work, and why are solid tumors hard? |
| 11 | `11-vaccines.html` | Cancer Vaccines and Oncolytic Viruses | Can we vaccinate against cancer — preventively and therapeutically? |
| 12 | `12-frontier.html` | Resistance and New Directions | What limits immunotherapy today, and what's coming next? |

Also: `index.html` (home), `glossary.html`, `sources.html`, `about.html` (who it's for, how it was made — with AI assistance —, medical disclaimer).

### Chapter scopes (what each chapter MUST cover, and what it can assume)

Each chapter may assume everything in earlier chapters. A brief recap with a link is fine. Do not re-teach in depth what an earlier chapter owns. Each chapter's figures are listed in `docs/aggregate/FIGURE-AUDIT.md` §1.

**Ch 1 — Cells, Proteins and Molecular Recognition.** Scale (body → tissue → cell → protein); DNA → RNA → protein; proteins as shaped machines; receptors and signals; molecular recognition, affinity, binding/unbinding; what "self" means at molecular level; the immune system census (how many immune cells, where they live: blood, lymph nodes, spleen, bone marrow, tissues; ~1.8 trillion immune cells, Sender et al. 2023 PNAS). Sets up: a single-letter change in DNA can change a protein.

**Ch 2 — Innate Immunity.** Barriers; resident sentinels; pattern recognition (PAMPs/DAMPs, Toll-like receptors — the "alarm system for generic danger"); inflammation step-by-step (cytokines, vasodilation, neutrophil recruitment/extravasation; redness/heat/swelling/pain explained); phagocytosis; complement (briefly); interferons; NK cells and **missing-self** (directly relevant to cancer cells that drop MHC-I); limits of innate immunity (generic, no memory) — motivating adaptive immunity. Macrophage M1/M2 flexibility (preview of tumor-associated macrophages).

**Ch 3 — Adaptive Immunity.** The problem of unpredictable pathogens; B and T cells; V(D)J recombination (gene-segment shuffling + junctional randomness → >10^15 possible receptors; at least 10^8 distinct TCRs present in a person, perhaps ~10^10); clonal selection & expansion; antibodies (structure: variable tips, constant Fc stem; functions: neutralization, opsonization, complement, ADCC — set up Ch 9); affinity maturation (in Go deeper); memory and why vaccines work (primary vs secondary response). Note: T cells see differently — explained in Ch 4.

**Ch 4 — Antigen Presentation.** MHC class I shop window (proteasome → TAP → ER → MHC-I → surface); healthy vs virus-infected vs mutated cell displays; HLA = human MHC, highly variable between people (why it matters for transplants and for personalized vaccines); MHC class II & professional antigen-presenting cells; dendritic cells: sampling, maturation, migration to lymph node, **cross-presentation** (crucial for cancer); the needle-in-a-haystack search in lymph nodes (~1 in 10^5–10^6 naive T cells match a given antigen); three signals (TCR–pMHC; CD28–B7 costimulation; cytokines) — two-factor authentication; anergy when signal 2 is missing.

**Ch 5 — T Cells: Selection, Killing and Regulation.** Thymic education (positive & negative selection, AIRE, most candidates die); CD8 cytotoxic T cells and the kill (immunological synapse, perforin, granzymes, Fas; serial killing); CD4 helpers as orchestrators (licensing DCs, helping B cells & CD8s; Th1 especially); regulatory T cells; peripheral tolerance; the brakes: CTLA-4 (competes with CD28 for B7, acts mainly in priming), PD-1 (with PD-L1/PD-L2, acts mainly in tissues); why brakes exist (autoimmunity — CTLA-4 knockout mice die of autoimmunity); **T-cell exhaustion** under chronic stimulation (progenitor-exhausted TCF1+ cells vs terminally exhausted — Go deeper).

**Ch 6 — Cancer Cells and Tumor Antigens.** Cancer as evolution inside the body; mutations (causes: copying errors, UV, tobacco, etc.); drivers vs passengers; oncogenes (accelerator stuck) & tumor suppressors (broken brakes) — careful not to confuse with immune brakes; hallmarks of cancer including **avoiding immune destruction** (Hanahan & Weinberg 2011/2022); clonal evolution and heterogeneity; why cancer is hard for immunity (it's "altered self"); tumor antigens: neoantigens (from mutations), tumor-associated antigens (overexpressed self, e.g., HER2), cancer-testis antigens (e.g., NY-ESO-1, MAGE-A4), viral antigens (HPV E6/E7); tumor mutational burden varies >1000-fold across cancers (melanoma & smoking-related lung cancer high; pediatric & many leukemias low); clonal vs subclonal neoantigens; mismatch-repair deficiency/MSI-H.

**Ch 7 — Immune Surveillance and Tumor Escape.** Evidence the immune system controls cancer (immunodeficient mice & transplant patients get more cancers, especially virus-driven; tumors with more T cells do better); immunoediting's three Es — elimination, equilibrium, escape (Dunn & Schreiber); the **cancer-immunity cycle** (Chen & Mellman 2013; 7 steps) — this chapter owns it, later chapters reference it; the six escape routes under the names `STYLE.md` gives them: hide (MHC class I/B2M loss, antigen loss), brake (PD-L1), recruit suppressor cells (Tregs, MDSCs, tumor-associated macrophages), build barriers (cancer-associated fibroblasts, stroma), release suppressive molecules (TGF-β, IDO, adenosine, lactate; hypoxia), ignore interferon (JAK1/2 loss); hot vs excluded vs cold tumors.

**Interlude — 130 Years of Immunotherapy.** A short, story-driven history: William Coley (1891); Ehrlich's "magic bullet" and immune surveillance (Burnet & Thomas); BCG for bladder cancer (1976); Köhler & Milstein monoclonal antibodies (1975); interferon & IL-2 (and Steven Rosenberg's work, TIL beginnings); rituximab (1997) & trastuzumab (1998); Honjo's PD-1 (1992) & Allison's CTLA-4 blockade (1996); the long winter of skepticism; ipilimumab (2011); anti-PD-1 (2014); first CAR-T (2017); first tissue-agnostic approval (pembrolizumab for MSI-H, 2017); Nobel Prize 2018; 2020s: TIL therapy (lifileucel, 2024), TCR-T (afamitresgene autoleucel, 2024), bispecifics for solid tumors, neoadjuvant immunotherapy, personalized mRNA vaccines in late-stage trials. Verify every date.

**Ch 8 — Checkpoint Inhibitors.** How blocking antibodies work physically; anti-CTLA-4 (ipilimumab; acts mostly in lymph node priming, possibly also Treg depletion — Go deeper) vs anti-PD-1/PD-L1 (pembrolizumab, nivolumab, atezolizumab…; acts mostly in tumor); the "tail of the curve" — durable responses (e.g., CheckMate 067 long-term survival in melanoma); which cancers respond; biomarkers (PD-L1, TMB, MSI-H/dMMR & tissue-agnostic approvals, T-cell inflamed signatures) and their limits; combinations (ipi+nivo; nivo+relatlimab/LAG-3); failures (e.g., TIGIT, IDO1 epacadostat) and what they taught; immune-related adverse events (why: the brakes protect organs — colitis, thyroiditis, hepatitis, pneumonitis, skin, hypophysitis, rare myocarditis), managed with steroids; patterns of response (pseudoprogression is rare but real); Jimmy Carter's story (2015) as human anchor — verify facts.

**Ch 9 — Therapeutic Antibodies.** Monoclonal antibodies: hybridoma → chimeric → humanized → fully human (the -omab/-ximab/-zumab/-umab naming, plus the 2021+ WHO INN scheme in Go deeper — verify); mechanisms: blocking growth signals (trastuzumab/HER2, cetuximab/EGFR), flagging for destruction (rituximab/CD20 via ADCC, complement, phagocytosis), blocking blood-vessel signals (bevacizumab, briefly), antibody–drug conjugates (trastuzumab deruxtecan; linker, payload, bystander effect, drug-to-antibody ratio), bispecific T-cell engagers (blinatumomab CD19×CD3; teclistamab/elranatamab BCMA×CD3; glofitamab/epcoritamab CD20×CD3; tarlatamab DLL3×CD3 in small-cell lung cancer; tebentafusp gp100–HLA×CD3 as first TCR-based bispecific in uveal melanoma); side effects (CRS for bispecifics, payload toxicities for ADCs).

**Ch 10 — Cell Therapies.** CAR anatomy (scFv binder, hinge, transmembrane, costimulatory domain CD28 or 4-1BB, CD3ζ) and generations; manufacturing vein-to-vein (apheresis, viral transduction, expansion, lymphodepletion, infusion; weeks and costs); successes (CD19 in B-cell leukemia/lymphoma; BCMA in myeloma; long-term remissions incl. the first patients ~10+ years later — verify Emily Whitehead, Melenhorst 2022 Nature); toxicities: CRS (IL-6, tocilizumab), ICANS; antigen escape; secondary T-cell malignancy boxed warning (2024) — verify; why solid tumors are hard (antigen heterogeneity, on-target/off-tumor toxicity, trafficking, hostile TME, exhaustion); solutions: armored CARs, logic-gated CARs (AND/NOT, synNotch), allogeneic/off-the-shelf, CAR-NK, in vivo CAR-T (early 2025–26 data — hedge); TIL therapy (lifileucel, melanoma 2024); TCR-T (afami-cel, synovial sarcoma 2024, MAGE-A4, HLA-restricted) — CAR sees surface proteins without MHC, TCR sees intracellular peptides on HLA; CAR-T for autoimmune disease (lupus) as a fascinating Go deeper.

**Ch 11 — Cancer Vaccines and Oncolytic Viruses.** Preventive vaccines against cancer-causing viruses (HPV → cervical & other cancers; HBV → liver cancer) — the biggest cancer-vaccine success; why therapeutic vaccines historically disappointed (wrong antigens, tolerance, weak adjuvants, suppressive TME, too-late disease); sipuleucel-T (2010) as a modest first; personalized neoantigen mRNA vaccines: sequencing tumor vs normal, predicting MHC binding (algorithms/AI), choosing up to ~34 neoantigens, LNP-mRNA, combined with anti-PD-1 (intismeran autogene / mRNA-4157 / V940 + pembrolizumab in melanoma, KEYNOTE-942 phase 2b and phase 3 status — verify; autogene cevumeran in pancreatic cancer, Rojas et al. Nature 2023 and follow-up — verify); off-the-shelf shared-antigen vaccines (e.g., KRAS); oncolytic viruses (T-VEC 2015 for melanoma) as in-situ vaccines; BCG for bladder cancer.

**Ch 12 — Resistance and New Directions.** Primary vs acquired resistance (antigen loss, B2M/MHC loss, JAK1/2 loss, exclusion); turning cold tumors hot (radiation, some chemotherapies, STING agonists, oncolytics); combinations (and why many fail); **neoadjuvant immunotherapy** — treating before surgery (e.g., NADINA trial in melanoma, NEJM 2024; dostarlimab in dMMR rectal cancer, Cercek et al. NEJM 2022 and later updates — verify); the gut microbiome & response (FMT trials, Baruch 2021, Davar 2021 Science); biomarkers, liquid biopsy (ctDNA) & AI; next-gen targets (myeloid cells, CD47 — and why magrolimab failed; NK engagers; cytokine engineering); cost and access; closing: questions a patient or family might ask a doctor, clinical trials (clinicaltrials.gov), warning about clinics selling unproven "immunotherapies". End on honest hope.

**Home (`index.html`).** Hero with a scene of T cells patrolling tissue, one recognizing and killing a cancer cell (`FIGURE-AUDIT.md` §6); headline + one-paragraph pitch; "the big idea in 30 seconds" (a 3-step mini interactive: self vs non-self → cancer hides → therapy reveals); three Part sections with chapter cards; "How to read this guide" (layers); credits/disclaimer link.

---

## 4. Art direction

How the guide looks is said here and nowhere else. What each part means and when it is used is `docs/aggregate/FIGURE-AUDIT.md` §4; how each part is drawn is the kit's `assets/js/focus/README.md`; how a figure is made and judged is `docs/BUILD.md`.

**The bar: pretty and true.** Every figure is an elegant plate from an early-to-mid 20th-century atlas: a picture a reader goes on looking at, a working immunologist finds right, and a newcomer understands at a glance. It strikes a balance between simplicity and realism. Legibility comes first and beauty second, and neither is given up for the other.

1. **Shape from nature, count from the textbook.** A molecule's outline comes from its real structure and a cell's from its morphology, edited down to the features each is known by, so that a newcomer can still count the parts (twelve domains in an IgG, four in a T-cell receptor). A receptor is never a sign: no square, bracket, pill or ruled block stands for a protein, and no card for a tissue.
2. **Fit is shape.** Recognition is the guide's central idea. What binds visibly meets its partner and what does not visibly misses, in a molecular close-up and on a cell 30 px across, and never by colour alone.
3. **One hand.** Ink and wash on cream paper: a wash in the part's own hue, one soft shade on the side away from the light (which comes from the upper left), and a contour in one warm black that thins toward the light and swells away from it. No glow, blur, noise, shadow or plastic highlight.
4. **One thing leads.** The subject is deep and saturated, its context pale and quiet; in greyscale at a third of the size it can still be pointed to. A figure is a picture with a few words, not an instrument panel with a drawing in it.
5. **Drawn, not stamped.** Cells and molecules of one kind differ a little in tilt, height, spacing and outline, as they would under a pen.
6. **Cells are known by their anatomy,** outline and nucleus first and hue second. No cell has a face or eyes.
7. **Still until the reader acts.** Nothing moves on its own.

`focus` is the name of the stage and of the kit that this look is drawn with.

### Page palette
- Warm paper, near-black ink with a secondary and a muted step, pale hairline rules. No white.
- Accent (links, UI) Prussian; on the dark theme its lighter partner.
- Dark theme: deep navy ground, cream type; the page must look equally good in both.
- Every value of the page and the plate is in `tokens.css` and explained in `DESIGN.md` §2.

### Figure stages
- **One stage: the plate.** Cream with square corners and a 1 px hairline frame, type in near-black. Every figure and chart sits on it, and it looks the same in both page themes: on the dark page it stays cream at full strength, never dimmed. A chapter hero fills the plate with one flat ground colour (`warm` sand or `cool` lymph blue), and the home page's cover is the guide's one deep plate and the one that is lit (`FIGURE-AUDIT.md` §6).
- Two older stages, `dark` and `light`, serve only the dev samples (`DESIGN.md` §2, Stage tokens).
- Labels: Jost, horizontal, with thin leaders. Keep in-stage text short; explanations go in the caption below the stage.

### Cell & molecule palette
The exact tones are the kit's (`assets/js/focus/tokens.js`).

| Entity | Colour | Known by |
|---|---|---|
| Healthy body cell | sand | calm rounded polygon, round nucleus with a nucleolus |
| Cancer cell | plum | uneven outline, large lobed nucleus; pinched in two when dividing |
| Killer (CD8) T cell | blue | small and round, nearly all nucleus, dented beside its green lytic granules |
| Helper (CD4) T cell | paler blue | a smaller nucleus in a wide rim; no granules |
| Regulatory T cell | slate violet | FOXP3 as one deep lobed band on the nuclear rim |
| B cell / plasma cell | straw and ochre | five or six Y receptors; the plasma cell an egg with a clock-face nucleus at one end |
| NK cell | orange ochre | larger lymphocyte, big granules |
| Macrophage | orange, also in a tumour | lobed and ruffled, vacuoles |
| Dendritic cell | English green | long forked processes with thin veils |
| Neutrophil | rose, plum lobes | nuclear lobes joined by threads |
| Mast cell | rose lilac | packed with indigo granules |
| MDSC | olive | a band of a nucleus, open to one side |
| Fibroblast / stroma | tan | spindle; woven collagen |
| Red blood cell | dusky rose | dimpled disc, seen from several sides |
| Bacteria | yellow green | rods or cocci, a double wall, flagella |
| Virus | vermilion | capsid in a pale spiked envelope |
| T-cell receptor | two blues, gold loops | four domains; on a cell a two-lobed cup, gold in its hollow |
| MHC molecule | warm stone | a platform on its domains; on a cell a small platform on a stalk |
| Peptide | grey: the body's own; vermilion: foreign; grey with one vermilion bead: a neoantigen; plum: a self protein that marks a tumour | a string of beads in the groove; on a cell a low pale lid, or a raised vermilion knob |
| Surface antigen | lavender | one lobed head on a stalk; the head's shape is its identity |
| Antibody | ochre heavy chains, cream light chains | a Y of twelve domains |
| Drug antibody | the same | its hinge dark umber: the drug sign |
| PD-1 · PD-L1 | deep ink blue · light carmine | one domain on a stalk · two stacked domains |
| CD28 · CTLA-4 · B7 | teal · slate blue · mint | paired heads held apart · paired heads shut together · two stacked domains |
| Granules, perforin, granzymes | green | |
| Danger signals, stress ligands | full yellow | crumbs; a tilted cap |
| Cytokines | the sending cell's colour | small dots; the interferons have signs of their own |
| Inhibitory / activating signal | deep carmine "−" / viridian "+" | small discs at the contact or tail they belong to |

Colorblind safety: every distinction carried by colour is also carried by shape, sign, label or position. A new tone passes the kit's palette check before it is used.

### Motion
Motion is the reader's: nothing moves on its own, and nothing flashes. The rule, with its two exceptions, is `FIGURE-AUDIT.md` §4 F; reduced motion, off-screen figures and hidden tabs are handled as `docs/FIGURES.md` §8 says.

### Typography
- Headings, interface text and the figures (inside the stage, and in their heads, labels and controls): **Jost**, with **Didact Gothic** for Greek letters. The page and its figures read as one piece.
- Body: **Source Serif 4** at 18–20 px, line-height 1.65, measure about 68ch.
- One serif accent: the italic swash ampersand of **Fraunces** in the wordmark and the cover title.
- Self-host fonts (woff2) under `assets/fonts/` so the site works offline.

---

## 5. Technical architecture

- **Static site, no build step in the repository.** Plain HTML + CSS + native ES modules, committed and served as they are (the chapter pages are generated from the drafts and committed too). Publishing copies the reader-facing files and compresses the scripts of that copy (`tools/minify-site.sh`, run by `.github/workflows/pages.yml`): comments go and names are shortened, every file keeps its path and exports, nothing is bundled. The site must work from any static host and from a subpath (e.g., GitHub Pages `/repo/`). → **All paths are relative. All HTML pages live at the repo root.**
- **Vendored libraries only** (no CDN at runtime): GSAP 3 (free, incl. plugins like MotionPath, MorphSVG, DrawSVG) under `assets/vendor/gsap/` for timelines/tweens. Everything else hand-written. No frameworks.
- SVG for most figures; Canvas 2D for crowds (about 150 moving cells or more), drawn with the kit's glyphs. DPR-aware canvases, capped at 2×.
- Figures are **lazy-loaded** modules: `<figure class="fig" data-figure="ch04-mhc1-pathway">` → `assets/js/figures/ch04-mhc1-pathway.js` is imported when the figure nears the viewport; it exports a `mount()` function (the contract is `docs/FIGURES.md`).
- A no-JS / failure fallback: each figure contains a short text description (also used as screen-reader description).
- Responsive: phone (360px) to wide desktop. Figures stay legible at every width: a desktop, a tablet and a compact layout instead of shrunken text. No horizontal page scroll. 16px side gutter on phones.
- Theming: light, dark and automatic, by CSS custom properties (`DESIGN.md` §2, Theming).
- Accessibility: semantic HTML, keyboard-operable controls, visible focus, ARIA live regions for step captions, contrast ≥ 4.5:1 for text, `prefers-reduced-motion` honored.
- Performance: no figure runs animation loops while off-screen; total JS per page small; images are SVG.

The repository's layout is in `README.md` (How it is organized).

### File ownership (many agents work in parallel — respect this strictly)
- A figure's illustrator owns `assets/js/figures/<id>.js`, `tools/states/<id>.json` and that figure's `:::figure` block in the draft (`docs/BUILD.md`).
- A chapter's writer owns the rest of `content/drafts/NN-*.md`.
- The kit (`assets/js/focus/` with its README and dev pages) has one owner at a time, and so has the shell: `assets/css/`, `assets/js/site.js`, `assets/js/ui/`, `assets/js/figures/shared/`, `tools/`, `docs/`.
- Pages are rebuilt from the drafts, never edited by hand (`index.html` and `about.html` are hand-written).
- Never edit files you don't own. If you need a change in a shared file, describe it precisely in your final report.

---

## 6. Draft format (`content/drafts/NN-slug.md`)

Markdown plus a few fenced directives. The builder converts this to HTML.

```markdown
---
id: 04-presentation
title: Antigen Presentation
subtitle: One-sentence dek that makes someone want to read.
part: I
reading_time: 22
hero: ch04-hero
hero_stage: focus
---

Opening hook paragraph(s)…

## Section heading

Text with glossary terms marked like {{mhc|MHC molecules}} (id|display text) on first use in the chapter.
Inline citations as [^3] referring to the numbered sources list.

:::figure ch04-mhc1-pathway
title: The shop window
goal: After using this, the reader understands that every cell displays fragments of its internal proteins, and that a mutated or viral protein produces a different display.
kind: stepper | simulation | explorer | chart
stage: focus
spec: |
  A precise, buildable description: what's on screen, layout, every element and its look,
  what the reader can do (controls), what changes in response, each step's state.
  Mention what should be emphasized visually. Mention mobile layout if non-obvious.
steps:            # for steppers: one line per step, the caption shown under the stage
  1. …
  2. …
data: |           # for charts: the numbers, with source for each
  …
alt: A 2–4 sentence textual description for screen readers and no-JS fallback.
:::

:::deep-dive Why only some peptides fit
Text…
:::

:::key-idea
One or two sentences that the reader must not miss.
:::

:::clinic
A short real-world/clinical connection.
:::

:::quiz
Q: Question?
- [ ] Wrong option — why it's wrong (one sentence)
- [x] Right option — why it's right (one sentence)
- [ ] Wrong option — why
:::

:::takeaways
- 4–6 bullets
:::

## Glossary
- mhc | MHC (major histocompatibility complex) | Plain-language definition, 1–2 sentences.

## Sources
1. Author A, et al. Title. *Journal* Year;vol:pages. doi:… (or PMID)
```

Length guide: main narrative ~2,000–3,000 words; Go-deeper boxes another ~800–1,500 words; 3–4 figures; 1 quiz (3–4 questions); 4–6 takeaways; 8–20 sources (prefer landmark papers and authoritative reviews; every specific number should be traceable).

