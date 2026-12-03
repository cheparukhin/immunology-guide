# Design system

The site is a calm, editorial reading experience: warm paper, impeccable long-form type, generous whitespace. Its figures are plates: exact, flat drawings on cream, in the Focus language. This document lists the tokens and every component with copy-paste markup, says when to use which, and gives visual rules for figure authors. The CSS lives in `assets/css/`:

| File | Contents |
|---|---|
| `fonts.css` | `@font-face` for Fraunces, Source Serif 4, Inter (self-hosted variable woff2, latin + latin-ext), and Jost with Didact Gothic (Greek only) for Focus figures |
| `tokens.css` | every color, size, duration; dark theme; the Focus plate and palette |
| `base.css` | reset, body, long-form typography (`.prose`) |
| `layout.css` | header, progress bar, chapter menu, hero, content grid, TOC, sources, pager, footer |
| `components.css` | callouts, Go deeper, takeaways, quiz, glossary terms, citations, popover, buttons, slider, switch, segmented, legend, stat, step dots |
| `figures.css` | figure frame, stages (the Focus plate, plus dark and light), in-figure text classes (`fk-*` on the plate), controls bar, captions |
| `chapters/chNN.css` | optional per-chapter additions for prose (linked automatically by the build); figure CSS goes in the figure's module |

Rule of thumb: **use tokens, never raw values.** If you need a value that doesn't exist, ask for a token.

---

## 1. Principles

1. **Reading first.** The text column is sacred: about 68 characters per line, 18–20px serif, nothing animated next to it.
2. **Figures are plates.** Every figure and chart is drawn in Focus on a cream plate with a hairline frame: flat shapes with one step of form shading, the Polychromie palette, Jost type. In each state the subject is deep and saturated and the context pale. A hero's plate is filled with a flat ground colour, and the home page's cover is the one deep plate (FIGURE-AUDIT §6). The ten figures not yet redrawn keep the dark or light stage (PLAN §4, Figure stages).
3. **Quiet chrome.** Page UI is Inter, small, gray, and gets out of the way. A figure's label and controls are Jost, the type of its stage, so the figure and its controls read as one object. The accent, Prussian, marks only links, labels and the current state.
4. **Calm motion.** Figures move when the reader acts (FIGURE-AUDIT §4 F; the mechanics are FIGURES.md §8).
5. **Two themes, equal care.** Every component is designed for both. The Focus plate is identical in both themes.

---

## 2. Tokens (`tokens.css`)

### Page colors
| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#FAF7F2` | `#0E121B` | page background |
| `--paper-2` / `--paper-3` | `#F3EEE5` / `#ECE5DA` | `#151A26` / `#1B2131` | sunken panels (Go deeper, quiz, code) / hover |
| `--surface` | `#FFFFFF` | `#171D2A` | cards, popovers, light stage |
| `--ink` | `#1B1F2A` | `#E8E5DF` | text (15:1) |
| `--ink-2` | `#4A5163` | `#B4B8C5` | secondary text (7:1) |
| `--ink-3` | `#666C80` | `#9097A9` | meta, captions labels (≥ 4.8:1) |
| `--rule` / `--rule-strong` | `#E6E0D6` / `#D3CBBE` | `#242B3A` / `#343C4F` | hairlines / control borders |
| `--accent` | `#13497E` | `#86AEDC` | links, labels, focus, current state: Prussian, the Focus kit's ink, and its lighter partner (8.6:1 / 8.1:1 on the paper; `--accent-ink` on an accent fill 9.2:1 / 8.1:1) |
| `--accent-strong` | `#003167` | `#A9C6E8` | hover, pressed |
| `--accent-soft`, `--accent-line` | translucent accent | | hover fills, underlines |
| `--success`, `--danger` (+ `-soft`) | | | quiz feedback only |
| `--key`, `--clinic`, `--note` (+ `-ink`, `-tint`) | Prussian (the accent), teal, bronze | | callout identities |
| `--chart-1…5`, `--chart-muted`, `--chart-grid`, `--chart-axis` | | | data series. On a Focus plate `figures.css` sets them to print inks for the cream, the same in both themes, and adds `--chart-context` (data marks that are not the subject) and `--chart-band` (FIGURE-AUDIT §4 rule 20) |

### Cell & molecule palette (both themes, PLAN §4)
The Polychromie entity palette. `tokens.css` defines it on `.fig[data-stage="focus"]`, so a Focus figure and its HTML chrome (legend swatches, chips, info cards, badges) read it in both themes; `:root` holds the palette of the dark and light stages. Figures draw with the kit's `PALETTE`, `ROLE` and `tone()` (`assets/js/focus/tokens.js`), which hold the same anchors; keep the two in sync.

`--c-healthy #D0C2AF` · `--c-cancer #74417C` · `--c-cd8 #366C97` · `--c-cd4 #74A8B8` · `--c-treg #7D839D` · `--c-bcell #EDB87A` · `--c-antibody #EDB87A` · `--c-nk #B6744C` · `--c-macrophage #E58B55` · `--c-m2 #C0869C` · `--c-dc #3E6F54` · `--c-neutrophil #E6C8CE` · `--c-mast #B5A7B9` (granules `--c-mast-granule #454482`) · `--c-mdsc #7C813E` · `--c-fibroblast #BFB6AE` · `--c-bacteria #A6C15E` · `--c-virus #DA553A` · `--c-mhc #E7E4DD` · `--c-self-peptide #A79A91` · `--c-neo-peptide #DA553A` · `--c-inhibit #971140` · `--c-activate #49988B` · `--c-drug #EDB87A` (+ `--c-drug-outline #1D1C1A`: the drug's outline is ink; its sign, the dark hinge, is the kit's `ROLE.knot`, deep umber `#6D4200`). The kit's `PALETTE` also holds tones with no CSS token, such as the red blood cell's oxide red `#9F4A41`; the entities' names and silhouettes are in PLAN §4.

Each has a `-deep` twin (e.g. `--c-cd4-deep #3D7281`): the identity tone darkened to at least 4.6:1 on the plate, for lines and text in that colour. Use the base colour for fills. In JS, `ctx.colors.stroke.<name>` gives the `-deep` value on a Focus stage (`ctx.colors.<name>` and `ctx.colors.deep.<name>` are the raw values), and so does the chart kit's `C.stroke(name)` on a Focus plate, in both page themes.

### Stage tokens
**The Focus plate** (the same in both themes; the kit's `INK` holds the same values): `--fk-plate #F4EDE2` (the plate), `--fk-paper #F8F4EA` (cream stock: loupe interiors, the gaps between cells), `--fk-frame #D5CCC1` (the hairline frame), `--fk-type #1D1C1A` (type, 14.6:1), `--fk-type-2 #4E4941` (glosses, 7.7:1), `--fk-type-3 #645E55` (context labels, 5.5:1), `--fk-lead #90847A` (leaders, rims, ticks).
Inside any `.fig__stage` use the **stage-aware** variables: `--fg`, `--fg-2`, `--fg-3`, `--line`, `--grid`, `--halo` (a background-coloured outline for text), `--stage-focus`. On a Focus stage they are the `--fk-*` inks, and the page tokens a stage can read (ink, paper, surface, rule, accent, the outcome colours and the chart colours) are fixed to their light values, so nothing from the dark page theme lands on the cream.
The dark stage's tokens (`--stage-dark-a`, `-b`, `-ink`, `-ink-2`, `-ink-3`, `-line`, `-grid`, `-border`) serve `stage: dark`.

### Type
| Token | Value | Use |
|---|---|---|
| `--font-display` | Fraunces | titles, headings, key ideas, pull quotes |
| `--font-body` | Source Serif 4 | reading text, captions |
| `--font-ui` | Inter | page UI, labels, controls. Inside a Focus figure it is set to `--font-focus` |
| `--font-focus` | Jost, with Didact Gothic for Greek | all type inside a Focus stage, and a Focus figure's label, step counter, controls and info card |
| `--text-body` | 18 → 20px | body |
| `--text-lead` | 20 → 24px | first paragraph |
| `--text-sm` | 16–17px | captions, notes, sources |
| `--text-ui` / `--text-xs` / `--text-2xs` | 15 / 13 / 12px | buttons / UI / uppercase micro labels |
| `--text-h1` / `--text-h2` / `--text-h3` | 42→84 / 28→40 / 21→24px | |
| `--leading-body` | 1.65 | |
| `--tracking-caps` | 0.08em | uppercase labels |
| `--fraunces-soft` / `--fraunces-display` | `"SOFT" 50` / `"SOFT" 100` | Fraunces character (via `font-variation-settings`); optical size is automatic |

### Space, shape, depth, motion
* Spacing: `--s-1 … --s-10` = 4, 8, 12, 16, 24, 32, 48, 64, 96, 128px. Prose rhythm: `--flow` (1.15em between paragraphs), `--flow-lg` (2.75rem around figures and callouts).
* Layout: `--measure 42rem` (text column), `--wide 72rem` (wide figures), `--gutter` (16px on phones → 48px), `--header-h 3.5rem`.
* Radii: `--r-xs 4` · `--r-sm 6` · `--r-md 10` · `--r-lg 16` · `--r-xl 22` · `--r-pill`.
* Shadows: `--shadow-1` (resting card), `--shadow-2` (hover), `--shadow-3` (popover, drawer), `--shadow-stage`.
* Motion: `--dur-1 120ms` (hover) · `--dur-2 220ms` (small UI) · `--dur-3 420ms` (panels) · `--dur-4 800ms` (figure level). Eases `--ease-out`, `--ease-in-out`, `--ease-in`, `--ease-spring` (gentle). All durations become 0 under reduced motion. The GSAP equivalents are `'so.out'`, `'so.inOut'`, `'so.in'`.

### Theming
Light tokens live on `:root`. Dark tokens are redefined under `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { … } }` **and** under `:root[data-theme="dark"]`. Keep both blocks in sync. The theme button sets `data-theme` on `<html>` (stored in `localStorage` key `so-theme`). An inline script in `<head>` applies it before first paint. JS listens with `onThemeChange` from `assets/js/ui/theme.js` (event `so:themechange`).

---

## 3. Typography in practice

* **Chapter title** (`.hero__title`): Fraunces, optical size auto, SOFT 70, weight 420, tight tracking. The big outlined numeral (`.hero__num`) hangs in the left margin on wide screens and sits above the title on narrow ones.
* **Dek** (`.hero__dek`): Source Serif italic, `--text-lead`, `--ink-2`.
* **Lead paragraph**: the first paragraph gets `.lead` (larger) and a Fraunces drop cap in accent.
* **h2**: Fraunces 460, preceded by a short accent rule. **h3**: Fraunces 560. **h4**: Inter uppercase micro label.
* **Body**: oldstyle proportional numerals; headings and UI use lining numerals; tables and stats use tabular figures.
* **Small caps** for acronyms in running text if desired: `<span class="sc">DNA</span>`. **UI caps**: `.caps` / `.label-caps`.
* Links: accent with an underline at 55% of the accent, full strength on hover. Prussian sits close to the ink, so the underline does most of the work of marking a link. External links get a small ↗.
* Quotes: the build converts straight quotes to curly ones, `'` to ’, and `...` to …. Write plain ASCII in drafts.

---

## 4. Page shell (hand-written pages: home, about)

Chapter pages, `glossary.html` and `sources.html` are generated by `tools/build-content.mjs` (template: `tools/lib/template.mjs`). Pages written by hand must use the same shell. **The `<head>` is shared:** copy the block between `<!-- head:start -->` and `<!-- head:end -->` from `index.html` (icons, theme colors, social cards, the boot script that sets the `js` class except on `file://`), and the `site.js` tag with its `onerror` fallback. The build keeps that block and tag in sync in `index.html` and `about.html` (`headMeta()` and `SITE_SCRIPT` in `template.mjs`). The skeleton below shows the order:

```html
<!doctype html>
<html lang="en">
<head>
  <!-- head:start --> … the shared block, copied from index.html … <!-- head:end -->
  <!-- the site.js tag with its onerror fallback, copied from index.html -->
</head>
<body class="page-glossary" data-page="glossary">
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="progress" aria-hidden="true"><div class="progress__bar"></div></div>
  <!-- header: copy from any generated chapter page (the .site-header block) -->
  <main id="main">
    <div class="page-grid prose">
      <h1>…</h1>
      …
    </div>
  </main>
  <!-- footer: copy from any generated chapter page (the .site-footer block) -->
</body>
</html>
```

The easiest way to get the exact header and footer is to copy them from `_sample.html`. They contain no page-specific data except the optional `.site-header__context` (chapter number and title, shown after scrolling past the hero), which can stay empty. A generator can also import `page()` from `tools/lib/template.mjs`.

---

## 5. Layout

`.chapter-body` (and `.page-grid` for other pages) is a named-line grid:

```
[full-start] gutter [wide-start] … [content-start] text column (42rem) [content-end] … [wide-end] gutter [full-end]
```

* Every direct child sits in `content` by default.
* `.is-wide` / `.fig--wide` → up to `--wide` (72rem). `.is-full` / `.fig--full` → edge to edge.
* On phones every column collapses to the screen minus 16px gutters. Nothing may overflow horizontally (`tools/check.mjs` tests 390px).
* **Hero** (`.hero`): kicker (Part), numeral, label ("Chapter 4"), title, dek, meta (reading time, figure count). Optional hero figure (frontmatter `hero: <figure-id>` and `hero_stage: focus` → `.hero--art .hero__art > .fig.fig--hero`): a round lens beside the title on wide screens (≥ 75rem), a crisp disc with the hairline ring, and a square 2:1 band with the hairline frame under the dek on narrower screens; both are filled with the hero's flat ground (FIGURE-AUDIT §6) and look the same in either theme. With a lens, the title and dek share a 28.5rem column (`--hero-text-w`) and the title's size is capped by its longest word (`--title-longest`, emitted by the build), so a title of any length wraps beside the lens and never runs under it (checked for every chapter from 360 to 2560 px wide). Minimal frame: no number, title, controls or caption. Reference pages (glossary, sources) use the quieter `.hero--page`.
* **TOC** (`details.toc`): the build lists every `h2` (+ Takeaways, Sources). Below 75rem it's a collapsed "In this chapter" disclosure at the top of the article. From 75rem up it becomes a fixed rail in the left margin that appears after the hero and fades away whenever a wide figure passes behind it. Scroll-spy marks the current section (`aria-current`).
* **Chapter end**: after the takeaways comes a **Next card** (`nav.next-chapter > a.next-card`). It shows the next chapter's label, title, the first sentence of its subtitle, its reading time and a small round lens with that chapter's live hero figure (`.fig--hero.fig--lens`, lazy-loaded like any figure). Then **Sources**, collapsed (`details.sources-block` with the "Sources (N)" heading in its summary). `site.js` opens it before any jump to `#src-n` or `#sources`, and each cited source ends with a ↩ link to its first citation (`a.src-up`). Last comes the **pager** (`nav.pager`), which keeps only "Previous" on chapters, because Next is the card above. The last chapter shows an **end-of-book panel** (`section.book-end`) instead of a Next card: the frontmatter `coda:` text plus Glossary, All sources, About and Start again (Chapter 1).
* **Pull quote** (`blockquote.pullquote`, written as HTML in a draft, `aria-hidden` because it repeats the text): a quiet epigraph, not a heading. It is centered in a 28rem column under a short accent rule, in light Fraunces at about 1.25–1.5rem in `--ink-2`, with less space below than above.
* **Sources page** (`sources.html`): a sticky filter box like the glossary's search ("/" focuses it, `?q=` prefills it). Each cited source has a ↩ link to its first citation in the chapter.
* **Header**: brand, chapter context (after the hero), theme menu (Light / Dark / Auto), "Chapters" drawer (built from `assets/data/chapters.json`, current page marked and expanded with its sections). It tucks away while reading down and returns on any upward scroll.
* **Progress**: a 2px accent bar at the top of the viewport tracks the article.

---

## 6. Components

### Callouts. When to use which
| Component | Draft directive | Use for | Avoid |
|---|---|---|---|
| **Key idea** | `:::key-idea` | The one or two sentences the reader must not miss (≈ 1–3 per chapter). Set in the display face between hairlines. | Long text, lists, citations-heavy content |
| **In the clinic** | `:::clinic` | A short real-world or clinical connection: a drug, a trial, a patient story. Teal, left rule. | Medical advice |
| **Note** | `:::note Optional title` | A small aside: naming, history, a caveat. Bronze, left rule. | Anything essential (put it in the text) |
| **Go deeper** | `:::deep-dive Title` | Collapsible depth: molecular names, numbers, controversies. Can contain anything, even figures. | Content the main story depends on |
| **Takeaways** | `:::takeaways` | 4–6 bullets at the end of a chapter. Numbered, card. | Mid-chapter summaries |
| **Quiz** | `:::quiz` | 3–4 multiple-choice questions with a one-sentence explanation per option. | Trick questions |

```html
<div class="callout callout--key" role="note">
  <p class="callout__label label-caps"><svg …/>Key idea</p>
  <div class="callout__body"><p>…</p></div>
</div>

<aside class="callout callout--clinic">
  <p class="callout__label label-caps"><svg …/>In the clinic</p>
  <div class="callout__body"><p>…</p></div>
</aside>

<aside class="callout callout--note">
  <p class="callout__label label-caps"><svg …/>A note on names</p>
  <div class="callout__body"><p>…</p></div>
</aside>

<details class="deep-dive">
  <summary>
    <span class="deep-dive__label label-caps">Go deeper</span>
    <span class="deep-dive__title">Why only some peptides fit</span>
    <span class="deep-dive__icon" aria-hidden="true"></span>
  </summary>
  <div class="deep-dive__body"><p>…</p></div>
</details>

<section class="takeaways" aria-labelledby="takeaways">
  <p class="takeaways__label label-caps">Before you go</p>
  <h2 id="takeaways" data-toc-title="Takeaways">Takeaways</h2>
  <ul><li>…</li></ul>
</section>
```

### Quiz
```html
<section class="quiz" data-quiz aria-label="Check your understanding">
  <div class="quiz__head">
    <p class="quiz__label label-caps">Check your understanding</p>
    <p class="quiz__score">2 questions</p>
  </div>
  <div class="quiz__q" data-q>
    <p class="quiz__question" id="quiz-1-q1"><span class="quiz__qnum">1.</span>Question?</p>
    <ul class="quiz__options" role="list" aria-labelledby="quiz-1-q1">
      <li><button type="button" class="quiz__option" data-correct="false">
        <span class="quiz__marker" aria-hidden="true">A</span>
        <span class="quiz__text">Option</span>
        <span class="quiz__explain">Why it's wrong.</span>
      </button></li>
    </ul>
    <div class="quiz__foot"></div>
  </div>
</section>
```
Behavior (`ui/quiz.js`): picking an option locks the question and reveals its explanation. If it's right, all explanations show. If it's wrong, the reader gets "Try again" (resets the question) and "Show answer". The result is announced politely and the score updates. Without JS, all explanations are visible.

### Glossary terms and popovers
```html
<a class="term" data-term="mhc" href="glossary.html#mhc">MHC molecules</a>
```
Draft: `{{mhc|MHC molecules}}` (or `{{mhc}}` to use the glossary's term name, lowercased mid-sentence). Definitions come from `assets/data/glossary.json` (`{ term, def, chapter, chapterLabel, chapterTitle, page, canonical? }`, where `term` and `def` are inline HTML). They are assembled by the build: an entry in `content/glossary.md` (the canonical glossary) wins, and otherwise the earliest chapter's definition is used. `chapter`/`page` point to the **first chapter that uses the term**, whose first occurrence carries `id="term-<id>"`, so "Introduced in…" links land exactly there. Hover with intent delay, keyboard focus, or first tap on touch shows a popover. A second tap or Enter follows the link, and Escape or scrolling closes it. Popovers stay inside the viewport, flip above when there's no room below, and never trap focus. Mark a term on its **first use in a chapter** only.

### Citations and sources
```html
<sup class="cite"><a href="#src-3" id="ref-3" aria-label="Source 3">3</a></sup>
<sup class="cite"><a href="#src-2">2</a><span class="sep">,</span><a href="#src-5">5</a></sup>   <!-- [^2][^5] -->
…
<h2 id="sources" class="sources-title">Sources</h2>
<ol class="sources-list" role="list">
  <li id="src-3"><span class="src-num">3</span>Author A, et al. Title. <em>Journal</em> 2020;1:1. <a href="https://doi.org/…">doi:…</a></li>
</ol>
```
Hovering or focusing a citation previews the source. Clicking jumps to it, highlights it (`:target`), and adds a "↩ Back to text" link. The build turns `doi:…` and `PMID …` into links.

### Figure frame
See `docs/FIGURES.md` §2 for the full markup. Classes: `.fig` (`--wide`, `--full`, `--hero`), `.fig__head`, `.fig__label`, `.fig__title`, `.fig__stage[data-stage="focus|dark|light"]`, `.fig__fallback`, `.fig__controls`, `.fig__caption`, `.fig__steps > .fig__step(.is-active)`. States: `.is-loading`, `.is-mounted`, `.is-failed`, `.is-compact`, `.is-offscreen`.

Type: on a Focus figure, `figures.css` points `--font-ui` at `--font-focus`, so the label, the step counter, every control and the info card are Jost, like the stage. The title stays Fraunces and the captions Source Serif 4. CSS written for a figure's own controls asks for `var(--font-ui)`.

### Controls
Built by `ctx.ui.*` (see FIGURES.md §6). The markup is also usable on hand-written pages:

```html
<button class="btn">Default</button>
<button class="btn btn--primary">Primary</button>
<button class="btn btn--ghost">Ghost</button>
<button class="btn btn--icon" aria-label="Next"><svg …/></button>        <!-- + .btn--sm -->

<div class="slider" style="--fill: 60%">
  <label class="slider__label" for="s1">Signal strength</label><output class="slider__value" for="s1">60%</output>
  <input class="slider__input" id="s1" type="range" min="0" max="100" value="60">
</div>

<button class="switch" role="switch" aria-checked="true"><span class="switch__track" aria-hidden="true"></span><span>Show antibodies</span></button>

<div class="segmented"><span class="segmented__label" id="seg1">Cell</span>
  <div class="segmented__track" role="radiogroup" aria-labelledby="seg1">
    <button class="segmented__opt" role="radio" aria-checked="true">Healthy</button>
    <button class="segmented__opt" role="radio" aria-checked="false" tabindex="-1">Infected</button>
  </div>
</div>

<ul class="legend" role="list"><li class="legend__item" style="--sw: var(--c-cd8)"><span class="legend__swatch"></span><span>Killer T cell</span></li></ul>
<div class="stat"><span class="stat__label">At the site</span><span class="stat__value">42<small> / 200</small></span></div>
```
A segmented track whose options do not fit on one line wraps them onto rows, so none is cut off or scrolled out of sight; `ctx.ui.segmented` then marks it `.is-wrapped`, a rounded box whose options share each row's width.
Step dots: `.step-dots > button.step-dot[aria-current="step"|.is-done][data-tip]`. Tooltips come from `data-tip`.

### Figure UI kit (chips, info card, badges, stage HUD)
Built by `ctx.ui.chips`, `ctx.ui.infoCard`, `ctx.ui.badge` / `badgeHTML`, `ctx.badgeSVG`, `ctx.tag`, `ctx.ui.clock` (API: FIGURES.md §6b). When to use which:
* **Chips** (`.chips` › `.chip[aria-pressed]`, `variant: 'card'` for tiles with a description line): choosing *things* (targets, therapies, cell types), single or multi. Use a segmented control for 2–4 mutually exclusive *modes*, and a switch for on/off.
* **Info card** (`.info-card`): the details of the current selection. It sits beside the stage on wide figures (`fig__main.has-side`, ≥ 900px) and becomes an inline panel under the stage on phones. Never a modal or bottom sheet.
* **Outcome badges** (`.badge--yes|partial|no|varies`, glyphs ✓ ≈ ✕ ~; tokens `--yes --partial --no --varies`, fixed to their light values on a Focus plate): the verdict of a recognition, test or treatment. Shape and color always travel together.
* **Stage HUD** (`.fig__hud`): corner stacks over the stage. **Tags** (`.fig-tag-caps`: "Illustrative", "Not to scale", "Time compressed", top right, two at most) and the **clock** (`.fig-clock`: clock icon + tabular time, top left). Both are quiet, in small caps or tabular figures (Jost on a Focus plate, where the clock sits on a cream chip with a hairline), and never interactive.

### Popover
`.popover` (+ `.popover--tip` for small figure tooltips) is a single floating element managed by `ui/popover.js` (`new Floating().show(anchor, html)`). Don't build other tooltip systems.

---

### Generated reference pages
`glossary.html` (A–Z sections with a sticky letter, a sticky search + A–Z bar: search matches at word starts, term names first, then definitions; `/` focuses it, `?q=` prefills it; every entry has `id="<term-id>"` and an "Introduced in…" link) and `sources.html` (one numbered list per chapter, `id="<chapter-id>"` per chapter, `id="<chapter-id>-src-<n>"` per source, chapter TOC rail) are generated by the build, as is `_dev.html` (build status: pages, every figure id and whether its module exists). Never edit them by hand.

## 7. Draft → page cheat sheet

| Draft | Page |
|---|---|
| frontmatter `title`, `subtitle`, `part`, `reading_time`, `hero`, `hero_stage` | hero |
| first paragraph | `.lead` with drop cap |
| `## Heading` / `### Sub` | `h2`/`h3` with ids and anchor links; h2s feed the TOC |
| `{{id|text}}`, `{{id}}` | glossary term link |
| `[^3]`, `[^1][^4]`, `[^1, 4]` | citation superscripts |
| Markdown table | `.table-wrap > table` (scrolls horizontally inside its box on phones) |
| `:::figure id` | figure frame, auto-numbered "Figure N.M" |
| `:::key-idea`, `:::clinic`, `:::note Title`, `:::deep-dive Title`, `:::takeaways`, `:::quiz` | components above |
| `## Glossary` | removed from the page → `assets/data/glossary.json` |
| `## Sources` | numbered `.sources-list` with ids `src-N` → also `assets/data/sources.json` |

---

## 8. Visual guidance for figure authors

The binding rules are FIGURE-AUDIT §4; how each part is drawn is in the kit's `assets/js/focus/README.md`; the builder's workflow is `docs/BUILD.md`. This section is the short version.

### Stages
* **The Focus plate** (`stage: focus`) holds every figure, chart and hero: `--fk-plate` cream, square corners, a 1 px hairline frame drawn above the drawing (so art that runs to the edge keeps it), no shadow, no dust. It is identical in both page themes. The kit draws into it with `focusStage`, and a hero with `focusHero`, which fills it with the hero's flat ground (the cover's is the deep one); the page paints that ground before the module loads (`data-ground`, which the build reads from the module), so a hero's plate never shows cream first.
* One stage per figure: no panels of another stage inside it. Charts inside a scene sit on the same plate.
* `figures.css` also styles `stage: dark` (deep navy, identical in both themes) and `stage: light` (paper, follows the page theme), which the dev samples and the ten figures not yet redrawn use (PLAN §4, Figure stages).

### Composition
* One idea per figure. One subject per state, deep and saturated (`emph: 'subject'`); context pale (`'context'`); background faint (`'faint'`). To point at something, make it the subject: never a new hue, a glow or a flash.
* Few objects. Stage the "why": show the mechanism, count the outcome, and name what changed where it changed.
* Flat shapes with one step of form shading, lit from the upper left. No glow, blur, gradients, noise or fog.
* Leave air: about 6–8 % of the stage width round the subject. Fills that should reach the plate's edges (a cytoplasm wash, a membrane) run from `L.x0` to `L.x1`.
* No faces or eyes on cells. A cell is known by its silhouette and nucleus, its tone, and its name.

### Labels inside figures
| Class | Size, weight | Use |
|---|---|---|
| `fk-name` | 15, 600 | names of things |
| `fk-gloss` | 13, 450 | gloss lines under a name |
| `fk-ctx` | 12.5, 500 | context labels |
| `fk-head` | 17, 600 | in-stage headings |
| `fk-caps` | 12, 600, uppercase, tracked | region names, axis titles |
| `fk-zone` | 13, 500 (650 when active) | readout zones |
| `fk-dom` | 12, 600 | domain names on molecules |
| `fk-key`, `fk-note` | 12, 700 / 12 italic | badge numbers / short notes |
| `fk-read` | 40, 500, tabular | large readouts |
| `fk-body`, `fk-body-l` | 15 / 17, 450, line height 1.45 | short in-stage prose, in SVG or in HTML over the stage |

* Sizes are SVG user units, and a Focus layout is drawn at 1 unit = 1 CSS px at the narrowest stage it serves (`desktop` 1152, `tablet` 600, `compact` 328), so they are the rendered sizes: at least 12 px at every width from 360 to 1600 px. `fk-num` sets tabular figures.
* Inside a Focus stage the kit's own text uses the kit's `fk-*` classes, at the sizes above. The site's `.t-*` classes, which scale with the stage, are used there only by charts drawn with `chart.js`, a chart inside an illustrated figure included, where they render in Jost and take the plate's inks.
* Labels sit horizontally, never rotated. A leader (`fk-lead`, 1 px) leaves the side of the label that faces its target and ends on a dot. Labels never overlap, never sit on drawn art, and leaders never cross: the kit's `audit()` checks all three.
* A label is a name and at most a few short gloss lines. Explanations belong in the caption. Entities a reader may ask about are named on hover, tap or keyboard (`namer()`), in a card inside the plate.
* The kit sets text colour inline (`tone(…).text`, at least 4.6:1 on the plate).

### Color
* One palette everywhere: a killer T cell is always the `cd8` tone; molecules take the kit's roles (`ROLE`).
* Inhibitory signals are a carmine "−" chip, activating ones a viridian "+" chip; a chip is on, silent or off. Never colour alone.
* Highlight by emphasis, never by a new hue.

### Phones and tablets
* **Re-layout, don't shrink.** The kit picks `compact` below 600 px of stage width, otherwise the widest layout the stage can hold at scale 1 (`tablet` from 600, `desktop` from 1152). Stack side-by-side scenes vertically; move keys below the stage or into the name card.
* The compact layout fits in about 1.3 screens of height.
* Tap targets for controls are at least 44 px; the kit pads thin molecules to a hit area of at least 24 px. Never hide information behind hover alone: naming works on tap and keyboard too.

### Motion
The rule is FIGURE-AUDIT §4 F, the mechanics FIGURES.md §8, the eases and durations the kit's (`assets/js/focus/README.md`, Motion).

---

## 9. Accessibility rules (whole site)

* Semantic HTML: one `h1`, ordered headings, lists for lists, `button` for actions, `a` for navigation.
* Visible focus everywhere (`:focus-visible` ring in accent; inside stages `--stage-focus`).
* Text contrast ≥ 4.5:1 (tokens are tuned for it; check new combinations).
* Figures: description via alt text, keyboard-operable controls, announcements via `aria-live`.
* `prefers-reduced-motion` honored by CSS (durations → 0, smooth scrolling off) and JS (`ctx.reducedMotion`).
* Never rely on color alone. Never trap focus except in the modal menu (a native `<dialog>`).
