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
- State of knowledge: **as of October 2026**. Recent developments (2025–2026) are welcome when verified. For anything from 2024–2026, double-check it (PubMed / FDA / trial registries / Amass) and hedge if uncertain. Results known only from a company press release or topline announcement (not yet peer-reviewed) must be labeled as such ("the company reported…"). Never invent trial names, numbers, dates or citations. If you can't verify, leave it out.
- Verification tools (load via ToolSearch): PubMed ("pubmed"), Amass via REST helper `tools/amass.sh <core> "<query>" [param=value…]` (cores: regulatorycore for FDA/EMA approvals, trialcore for trials, biomedcore for literature, drugcore for drugs, genecore; key is read from ~/.env — never print it; 60 req/min), clinical trials ("c-trials"), plus WebSearch/WebFetch.
- Not medical advice. Chapters never tell a reader what treatment to choose.
- US English spelling.

**Binding style sheet:** the terminology table, canonical numbers and topic/story ownership in `docs/aggregate/EDITOR-REVIEW.md` → "Global decisions" (A–F) are binding for all writers and builders, except its metaphor canon (B), which `STYLE.md` overrides.

---

## 3. Structure (13 content pages + home, glossary, sources, about)

**Part I — The Defenders** (how the immune system works)
**Part II — The Enemy Within** (what cancer is and how it evades immunity)
**Part III — Turning the Tide** (immunotherapy)

| # | File | Title | Core question |
|---|---|---|---|
| 1 | `01-cells.html` | A Crash Course in Cells | What are cells, genes and proteins, and how do molecules "recognize" each other? |
| 2 | `02-innate.html` | The First Responders | How does the body react within minutes to anything that looks dangerous? |
| 3 | `03-adaptive.html` | A Library of Infinite Keys | How can the body make receptors for threats it has never seen? |
| 4 | `04-presentation.html` | How T Cells See | How do T cells know what is happening *inside* other cells? |
| 5 | `05-t-cells.html` | Killers, Helpers and Brakes | How do T cells kill, and what stops them from attacking us? |
| 6 | `06-cancer.html` | When Cells Go Rogue | What is cancer, and what makes a cancer cell look different? |
| 7 | `07-escape.html` | Hide and Seek | Why does the immune system usually win, and how do tumors escape? |
| — | `interlude-history.html` | 130 Years of Immunotherapy | From Coley's toxins to engineered cells: how did we get here? |
| 8 | `08-checkpoints.html` | Releasing the Brakes | How do checkpoint inhibitors work, for whom, and at what cost? |
| 9 | `09-antibodies.html` | Antibodies as Medicine | How do engineered antibodies, ADCs and bispecifics attack cancer? |
| 10 | `10-cell-therapy.html` | Living Drugs | How do CAR-T, TIL and TCR-T therapies work, and why are solid tumors hard? |
| 11 | `11-vaccines.html` | Teaching the Body to See | Can we vaccinate against cancer — preventively and therapeutically? |
| 12 | `12-frontier.html` | The Frontier | What limits immunotherapy today, and what's coming next? |

Also: `index.html` (home), `glossary.html`, `sources.html`, `about.html` (who it's for, how it was made — with AI assistance —, medical disclaimer).

### Chapter scopes (what each chapter MUST cover, and what it can assume)

Each chapter may assume everything in earlier chapters. A brief recap with a link is fine. Do not re-teach in depth what an earlier chapter owns. Each chapter's figures are listed in `docs/aggregate/FIGURE-AUDIT.md` §1.

**Ch 1 — A Crash Course in Cells.** Scale (body → tissue → cell → protein); DNA → RNA → protein; proteins as shaped machines; receptors and signals; molecular recognition, affinity, binding/unbinding; what "self" means at molecular level; the immune system census (how many immune cells, where they live: blood, lymph nodes, spleen, bone marrow, tissues; ~1.8 trillion immune cells, Sender et al. 2023 PNAS). Sets up: a single-letter change in DNA can change a protein.

**Ch 2 — The First Responders (innate immunity).** Barriers; resident sentinels; pattern recognition (PAMPs/DAMPs, Toll-like receptors — the "alarm system for generic danger"); inflammation step-by-step (cytokines, vasodilation, neutrophil recruitment/extravasation; redness/heat/swelling/pain explained); phagocytosis; complement (briefly); interferons; NK cells and **missing-self** (directly relevant to cancer cells that drop MHC-I); limits of innate immunity (generic, no memory) — motivating adaptive immunity. Macrophage M1/M2 flexibility (preview of tumor-associated macrophages).

**Ch 3 — A Library of Infinite Keys (adaptive immunity).** The problem of unpredictable pathogens; B and T cells; V(D)J recombination (gene-segment shuffling + junctional randomness → >10^15 possible receptors; ~10^7–10^8 distinct TCRs actually present in a person); clonal selection & expansion; antibodies (structure: variable tips, constant Fc stem; functions: neutralization, opsonization, complement, ADCC — set up Ch 9); affinity maturation (in Go deeper); memory and why vaccines work (primary vs secondary response). Note: T cells see differently — explained in Ch 4.

**Ch 4 — How T Cells See (antigen presentation & activation).** MHC class I shop window (proteasome → TAP → ER → MHC-I → surface); healthy vs virus-infected vs mutated cell displays; HLA = human MHC, highly variable between people (why it matters for transplants and for personalized vaccines); MHC class II & professional antigen-presenting cells; dendritic cells: sampling, maturation, migration to lymph node, **cross-presentation** (crucial for cancer); the needle-in-a-haystack search in lymph nodes (~1 in 10^5–10^6 naive T cells match a given antigen); three signals (TCR–pMHC; CD28–B7 costimulation; cytokines) — two-factor authentication; anergy when signal 2 is missing.

**Ch 5 — Killers, Helpers and Brakes.** Thymic education (positive & negative selection, AIRE, most candidates die); CD8 cytotoxic T cells and the kill (immunological synapse, perforin, granzymes, Fas; serial killing); CD4 helpers as orchestrators (licensing DCs, helping B cells & CD8s; Th1 especially); regulatory T cells; peripheral tolerance; the brakes: CTLA-4 (competes with CD28 for B7, acts mainly in priming), PD-1 (with PD-L1/PD-L2, acts mainly in tissues); why brakes exist (autoimmunity — CTLA-4 knockout mice die of autoimmunity); **T-cell exhaustion** under chronic stimulation (progenitor-exhausted TCF1+ cells vs terminally exhausted — Go deeper).

**Ch 6 — When Cells Go Rogue (cancer biology).** Cancer as evolution inside the body; mutations (causes: copying errors, UV, tobacco, etc.); drivers vs passengers; oncogenes (accelerator stuck) & tumor suppressors (broken brakes) — careful not to confuse with immune brakes; hallmarks of cancer including **avoiding immune destruction** (Hanahan & Weinberg 2011/2022); clonal evolution and heterogeneity; why cancer is hard for immunity (it's "altered self"); tumor antigens: neoantigens (from mutations), tumor-associated antigens (overexpressed self, e.g., HER2), cancer-testis antigens (e.g., NY-ESO-1, MAGE-A4), viral antigens (HPV E6/E7); tumor mutational burden varies >1000-fold across cancers (melanoma & smoking-related lung cancer high; pediatric & many leukemias low); clonal vs subclonal neoantigens; mismatch-repair deficiency/MSI-H.

**Ch 7 — Hide and Seek (immunosurveillance & escape).** Evidence the immune system controls cancer (immunodeficient mice & transplant patients get more cancers, especially virus-driven; tumors with more T cells do better); immunoediting's three Es — elimination, equilibrium, escape (Dunn & Schreiber); the **cancer-immunity cycle** (Chen & Mellman 2013; 7 steps) — this chapter owns it, later chapters reference it; escape mechanisms: hiding (MHC-I/B2M loss, antigen loss), braking (PD-L1), recruiting corrupt guards (Tregs, MDSCs, M2/tumor-associated macrophages), walls (cancer-associated fibroblasts, stroma), poisoning the air (TGF-β, IDO, adenosine, lactate, hypoxia), deafness to interferon (JAK1/2 loss); hot vs excluded vs cold tumors.

**Interlude — 130 Years of Immunotherapy.** A short, story-driven history: William Coley (1891); Ehrlich's "magic bullet" and immune surveillance (Burnet & Thomas); BCG for bladder cancer (1976); Köhler & Milstein monoclonal antibodies (1975); interferon & IL-2 (and Steven Rosenberg's work, TIL beginnings); rituximab (1997) & trastuzumab (1998); Honjo's PD-1 (1992) & Allison's CTLA-4 blockade (1996); the long winter of skepticism; ipilimumab (2011); anti-PD-1 (2014); first CAR-T (2017); first tissue-agnostic approval (pembrolizumab for MSI-H, 2017); Nobel Prize 2018; 2020s: TIL therapy (lifileucel, 2024), TCR-T (afamitresgene autoleucel, 2024), bispecifics for solid tumors, neoadjuvant immunotherapy, personalized mRNA vaccines in late-stage trials. Verify every date.

**Ch 8 — Releasing the Brakes (checkpoint inhibitors).** How blocking antibodies work physically; anti-CTLA-4 (ipilimumab; acts mostly in lymph node priming, possibly also Treg depletion — Go deeper) vs anti-PD-1/PD-L1 (pembrolizumab, nivolumab, atezolizumab…; acts mostly in tumor); the "tail of the curve" — durable responses (e.g., CheckMate 067 long-term survival in melanoma); which cancers respond; biomarkers (PD-L1, TMB, MSI-H/dMMR & tissue-agnostic approvals, T-cell inflamed signatures) and their limits; combinations (ipi+nivo; nivo+relatlimab/LAG-3); failures (e.g., TIGIT, IDO1 epacadostat) and what they taught; immune-related adverse events (why: the brakes protect organs — colitis, thyroiditis, hepatitis, pneumonitis, skin, hypophysitis, rare myocarditis), managed with steroids; patterns of response (pseudoprogression is rare but real); Jimmy Carter's story (2015) as human anchor — verify facts.

**Ch 9 — Antibodies as Medicine.** Monoclonal antibodies: hybridoma → chimeric → humanized → fully human (the -omab/-ximab/-zumab/-umab naming, plus the 2021+ WHO INN scheme in Go deeper — verify); mechanisms: blocking growth signals (trastuzumab/HER2, cetuximab/EGFR), flagging for destruction (rituximab/CD20 via ADCC, complement, phagocytosis), blocking blood-vessel signals (bevacizumab, briefly), antibody–drug conjugates (trastuzumab deruxtecan; linker, payload, bystander effect, drug-to-antibody ratio), bispecific T-cell engagers (blinatumomab CD19×CD3; teclistamab/elranatamab BCMA×CD3; glofitamab/epcoritamab CD20×CD3; tarlatamab DLL3×CD3 in small-cell lung cancer; tebentafusp gp100–HLA×CD3 as first TCR-based bispecific in uveal melanoma); side effects (CRS for bispecifics, payload toxicities for ADCs).

**Ch 10 — Living Drugs (cell therapies).** CAR anatomy (scFv binder, hinge, transmembrane, costimulatory domain CD28 or 4-1BB, CD3ζ) and generations; manufacturing vein-to-vein (apheresis, viral transduction, expansion, lymphodepletion, infusion; weeks and costs); successes (CD19 in B-cell leukemia/lymphoma; BCMA in myeloma; long-term remissions incl. the first patients ~10+ years later — verify Emily Whitehead, Melenhorst 2022 Nature); toxicities: CRS (IL-6, tocilizumab), ICANS; antigen escape; secondary T-cell malignancy boxed warning (2024) — verify; why solid tumors are hard (antigen heterogeneity, on-target/off-tumor toxicity, trafficking, hostile TME, exhaustion); solutions: armored CARs, logic-gated CARs (AND/NOT, synNotch), allogeneic/off-the-shelf, CAR-NK, in vivo CAR-T (early 2025–26 data — hedge); TIL therapy (lifileucel, melanoma 2024); TCR-T (afami-cel, synovial sarcoma 2024, MAGE-A4, HLA-restricted) — CAR sees surface proteins without MHC, TCR sees intracellular peptides on HLA; CAR-T for autoimmune disease (lupus) as a fascinating Go deeper.

**Ch 11 — Teaching the Body to See (vaccines & oncolytic viruses).** Preventive vaccines against cancer-causing viruses (HPV → cervical & other cancers; HBV → liver cancer) — the biggest cancer-vaccine success; why therapeutic vaccines historically disappointed (wrong antigens, tolerance, weak adjuvants, suppressive TME, too-late disease); sipuleucel-T (2010) as a modest first; personalized neoantigen mRNA vaccines: sequencing tumor vs normal, predicting MHC binding (algorithms/AI), choosing up to ~34 neoantigens, LNP-mRNA, combined with anti-PD-1 (intismeran autogene / mRNA-4157 / V940 + pembrolizumab in melanoma, KEYNOTE-942 phase 2b and phase 3 status — verify; autogene cevumeran in pancreatic cancer, Rojas et al. Nature 2023 and follow-up — verify); off-the-shelf shared-antigen vaccines (e.g., KRAS); oncolytic viruses (T-VEC 2015 for melanoma) as in-situ vaccines; BCG for bladder cancer.

**Ch 12 — The Frontier.** Primary vs acquired resistance (antigen loss, B2M/MHC loss, JAK1/2 loss, exclusion); turning cold tumors hot (radiation, some chemotherapies, STING agonists, oncolytics); combinations (and why many fail); **neoadjuvant immunotherapy** — treating before surgery (e.g., NADINA trial in melanoma, NEJM 2024; dostarlimab in dMMR rectal cancer, Cercek et al. NEJM 2022 and later updates — verify); the gut microbiome & response (FMT trials, Baruch 2021, Davar 2021 Science); biomarkers, liquid biopsy (ctDNA) & AI; next-gen targets (myeloid cells, CD47 — and why magrolimab failed; NK engagers; cytokine engineering); cost and access; closing: questions a patient or family might ask a doctor, clinical trials (clinicaltrials.gov), warning about clinics selling unproven "immunotherapies". End on honest hope.

**Home (`index.html`).** Hero with a scene of T cells patrolling tissue, one recognizing and killing a cancer cell (it plays up to the recognition once, then the kill on the reader's Play, §4); headline + one-paragraph pitch; "the big idea in 30 seconds" (a 3-step mini interactive: self vs non-self → cancer hides → therapy reveals); three Part sections with chapter cards; "How to read this guide" (layers); credits/disclaimer link.

---

## 4. Art direction

**Concept: "Focus".** The page is warm paper; each figure is a plate: an exact, flat drawing on cream, framed by a hairline. Flat shapes with one step of form shading, the Polychromie palette (a mid-century palette of chalky tints and deep identity tones), Jost type. Few objects, one subject per state: the subject deep and saturated, the context pale. Molecules are drawn by their architecture, cells by their silhouette and nucleus. Elegant, calm, scientific, never cartoonish. **No faces or eyes on cells.** The binding rules are `docs/aggregate/FIGURE-AUDIT.md` §4; the drawing kit is `assets/js/focus/` (`README.md`).

### Page palette
- Warm paper, white surfaces, near-black ink with a secondary and a muted step, and pale hairline rules.
- Accent (links, UI) Prussian, the ink of the figures' immune chains; on the dark theme its lighter partner.
- Dark theme: deep ink background, light text; the page must look equally good in both.
- Every value, of the page and of the figures (plate, inks, the palette below), is in `tokens.css` and listed in `DESIGN.md` §2.

### Figure stages
- **One stage: the Focus plate.** Cream with square corners and a 1 px hairline frame, type in near-black. Every figure and chart sits on it, and it looks the same in both page themes: on the dark page it stays cream at full strength, never dimmed. A chapter hero fills the plate with one flat ground colour (`warm` sand or `cool` lymph blue), and the home page's cover is the guide's one deep plate, deep Prussian with a graded ground and a halo round its subject (`FIGURE-AUDIT.md` §6).
- Seven figures are not yet drawn in Focus. They keep the illustration library of `docs/ART.md` and the stages they were built on: `ch10-journey` the light stage, which follows the page theme; `ch06-typo-to-target`, `ch10-build-a-car`, `ch10-logic-gates`, `ch10-crs`, `ch11-personal-vaccine` and `ch11-oncolytic` the dark stage, deep navy in both themes. Their specs stand, and they move to the plate when they are redrawn.
- Flat fills with one step of form shading, lit from the upper left. No glow, blur, gradients, noise or fog, except the cover's light.
- Labels: Jost, horizontal, at least 12 px rendered at every width, with thin leaders. Keep in-stage text short; long explanations go in the HTML caption below the stage.

### Cell & molecule palette (Polychromie, on cream)
| Entity | Identity tone | Silhouette cues |
|---|---|---|
| Healthy body cell | sand | rounded polygon, round central nucleus with a nucleolus |
| Cancer cell | plum | irregular outline, large nucleus; pinched in two when dividing |
| Killer (CD8) T cell | Prussian blue | small round lymphocyte, nearly all nucleus; lytic granules |
| Helper (CD4) T cell | cerulean | like the killer, without granules |
| Regulatory T cell | slate violet | like a T cell, with FOXP3 marks on the chromatin |
| B cell / plasma cell / antibodies | ochre | lymphocyte with antibody receptors (Ys, arms out); the plasma cell an oval with its nucleus at one end |
| NK cell | orange ochre | larger lymphocyte, indented nucleus, big granules |
| Macrophage | coral; tumour-associated: old rose | large, kidney-shaped nucleus, vacuoles; ruffled all round when fighting, smoother and drawn out in a tumour |
| Dendritic cell | English green | star of processes: long and thin when mature, short and thick when immature |
| Neutrophil | pale rose | three to five nuclear lobes joined by strands, fine granules |
| Mast cell | rose lilac | packed with indigo granules round a round nucleus |
| MDSC | olive | small, horseshoe nucleus |
| Fibroblast / stroma | pale umber | spindle |
| Red blood cell | oxide red | disc with no nucleus, paler centre |
| Bacteria | yellow green | rods or cocci, a cased wall, flagella |
| Virus | vermilion | hexagonal capsid in a spiked envelope |
| MHC molecule | pale stone | its domains at molecular scale; a pin with a bead at cell scale |
| Self peptide | grey umber | a bead string held in the MHC groove |
| Foreign / neo-peptide | vermilion | the same, in the colour of what is recognized |
| Cytokines / signals | the sending cell's tone | small dots |
| Inhibitory signal (brakes) | carmine + a "−" chip | PD-L1 in light carmine |
| Activating signal | viridian + a "+" chip | CD28 in viridian |
| Drugs (antibody-based) | the antibody's ochre with an ink outline | a dark hinge, the drug sign, in deep umber: the hinge strands, the stem of a small Y, the linker of a format with no hinge |

Colorblind safety: every distinction carried by color must also be carried by shape, sign, label or position. A new tone passes the kit's palette check before it is used.

### Motion
Motion is the reader's: nothing moves on its own, and nothing flashes. The rule, with its two exceptions, is `FIGURE-AUDIT.md` §4 F; reduced motion, off-screen figures and hidden tabs are handled as `docs/FIGURES.md` §8 says.

### Typography
- Headings, interface text and the figures (inside the stage, and in their heads, labels and controls): **Jost**, with **Didact Gothic** for Greek letters. The page and its figures read as one piece.
- Body: **Source Serif 4** at 18–20 px, line-height 1.65, measure about 68ch.
- One serif accent: the italic swash ampersand of **Fraunces** in the wordmark and the cover title. Fraunces and **Inter** otherwise serve only the stages not yet redrawn, until they are.
- Self-host fonts (woff2) under `assets/fonts/` so the site works offline.

---

## 5. Technical architecture

- **Static site, no build step.** Plain HTML + CSS + native ES modules. Must work served from any static host, from a subpath (e.g., GitHub Pages `/repo/`). → **All paths are relative. All HTML pages live at the repo root.**
- **Vendored libraries only** (no CDN at runtime): GSAP 3 (free, incl. plugins like MotionPath, MorphSVG, DrawSVG) under `assets/vendor/gsap/` for timelines/tweens. Everything else hand-written. No frameworks.
- SVG for most figures; Canvas 2D for crowds (about 150 moving cells or more), drawn with the Focus kit's glyphs. DPR-aware canvases, capped at 2×.
- Figures are **lazy-loaded** modules: `<figure class="fig" data-figure="ch04-mhc1-pathway">` → `assets/js/figures/ch04-mhc1-pathway.js` is imported when the figure nears the viewport; it exports a `mount()` function (exact contract defined by the foundation in `docs/FIGURES.md`).
- A no-JS / failure fallback: each figure contains a short text description (also used as screen-reader description).
- Responsive: phone (360px) to wide desktop. Figures stay legible at every width — a desktop, a tablet and a compact layout instead of shrinking text below 12px. No horizontal page scroll. 16px side gutter on phones.
- Theming: CSS custom properties on `:root`; dark theme defined under `@media (prefers-color-scheme: dark)` guarded by `:root:not([data-theme="light"])`, and again under `:root[data-theme="dark"]`; `body` has an explicit background. A theme toggle sets `data-theme` on `<html>`.
- Accessibility: semantic HTML, keyboard-operable controls, visible focus, ARIA live regions for step captions, contrast ≥ 4.5:1 for text, `prefers-reduced-motion` honored.
- Performance: no figure runs animation loops while off-screen; total JS per page small; images are SVG.

### Repository layout
```
index.html, 01-cells.html … 12-frontier.html, interlude-history.html, glossary.html, sources.html, about.html
assets/css/        fonts.css, tokens.css, base.css, layout.css, components.css, figures.css, home.css (+ optional per-chapter css for prose)
assets/js/site.js  page bootstrap: nav, TOC, progress, theme, glossary popovers, figure lazy-loader, quizzes
assets/js/ui/      reusable UI components (stepper, slider, toggle, segmented control, tooltip, …)
assets/js/focus/   the Focus kit: stage, cells, molecules, marks, labels, readouts, motion, sprites, heroes (see its README.md)
assets/js/art/     the illustration library of the dark and light stages (see docs/ART.md)
assets/js/figures/ one module per figure: <figure-id>.js
assets/data/       glossary.json, chapters.json (site map), sources.json, figure-sizes.json
assets/vendor/     gsap
assets/fonts/      self-hosted woff2
content/drafts/    chapter drafts (Markdown with directives — see §6)
docs/              PLAN.md (this), STYLE.md, DESIGN.md, FIGURES.md, BUILD.md, FOCUS-PASS.md, ART.md, shared/, reviews/, aggregate/
tools/             dev-only QA tooling (Playwright screenshots etc.); not part of the site
```

### File ownership (many agents work in parallel — respect this strictly)
- Foundation agent owns: `assets/css/*`, `assets/js/site.js`, `assets/js/ui/*`, `assets/vendor/*`, `assets/fonts/*`, `assets/data/chapters.json`, `docs/DESIGN.md`, `docs/FIGURES.md`, `tools/*`, page template.
- Kit owner owns: `assets/js/focus/*` (with its `README.md`), the dev pages `_focus-kit.html`, `_focus-roster.html`, `_focus-sprites.html`.
- Art agent owns: `assets/js/art/*`, `docs/ART.md`, `art-gallery.html` (dev page).
- Chapter writer for chapter N owns: `content/drafts/NN-*.md` only, sharing each `:::figure` block with that figure's builder.
- Figure builder owns: `assets/js/figures/<id>.js`, `tools/states/<id>.json`, and that figure's `:::figure` block in the draft (`docs/BUILD.md`). Pages are rebuilt from the drafts, never edited by hand.
- Never edit files you don't own. If you need a change in a shared file, describe it precisely in your final report; the supervisor will route it.

---

## 6. Draft format (`content/drafts/NN-slug.md`)

Markdown plus a few fenced directives. The builder converts this to HTML.

```markdown
---
id: 04-presentation
title: How T Cells See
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

