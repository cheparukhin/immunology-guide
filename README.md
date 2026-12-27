# Self & Other

An illustrated, interactive guide to the immune system and cancer immunotherapy, written for curious adults without a biology background. It has twelve chapters and a history interlude, more than 50 interactive figures, a glossary and full source lists. The content is current as of November 2026.

**Contents:** cells and molecular recognition · innate immunity · adaptive immunity · antigen presentation · T-cell selection, killing and regulation · cancer cells and tumor antigens · immune surveillance and tumor escape · a history of immunotherapy · checkpoint inhibitors · therapeutic antibodies · cell therapies · cancer vaccines and oncolytic viruses · resistance and new directions.

> The guide was researched, written, illustrated and fact-checked by AI (Anthropic's Claude), working from published research and regulatory documents, with a source for every claim. It has not yet been reviewed by an immunologist. It is for understanding, **not medical advice**. `about.html` explains how it was made.

## Read it locally

The repository is the site: plain HTML, CSS and ES modules, served as they are, with no build step. ES modules must be served over HTTP:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Or read it online at https://cheparukhin.github.io/immunology-guide/. Any static host works, and the site also runs from a subfolder because all paths are relative.

## How it is organized

| Path | What it is |
|---|---|
| `index.html`, `01-cells.html` … `12-frontier.html`, `interlude-history.html`, `glossary.html`, `sources.html`, `about.html` | The pages. Chapter, glossary and sources pages are **generated**; don't edit them by hand. |
| `content/drafts/*.md` | The chapter text: Markdown plus directives for figures, "Go deeper" boxes, quizzes, glossary entries and sources. Edit these. |
| `content/glossary.md` | Canonical glossary definitions (they override the chapter drafts). |
| `assets/js/figures/*.js` | One module per interactive figure. `shared/` holds charts, unit grids and shared data. |
| `assets/js/focus/` | The drawing kit of the guide's figures: cells, molecules, tissue, labels, readouts, motion. See its `README.md`. |
| `assets/js/art/` | An illustration library that only the dev samples use. `art-gallery.html` shows every piece. |
| `assets/js/site.js`, `assets/js/ui/`, `assets/css/` | Site shell, components and design system. |
| `assets/data/`, `assets/vendor/gsap/`, `assets/fonts/` | The site map (`chapters.json`), figure sizes, and the generated glossary and sources; GSAP; self-hosted fonts. |
| `docs/` | `PLAN.md` (audience, scope, how the guide looks, architecture), `STYLE.md` (language), `DESIGN.md` (the page), `BUILD.md` (how a figure is drawn and judged), `FIGURES.md` (the module contract), `aggregate/FIGURE-AUDIT.md` (what each figure owns and what its signs mean), `shared/` (the charts and other shared modules), `ART.md` (the dev samples' illustration library). The rest of `aggregate/` and `reviews/` records past reviews; of these only "Global decisions" in `aggregate/EDITOR-REVIEW.md` (terms, numbers, who tells what) still binds. |
| `tools/` | Dev-only tooling. See `tools/README.md`. |

## Editing workflow

```bash
(cd tools && npm install && npx playwright install chromium)   # once: dev tooling
node tools/build-content.mjs       # regenerate pages from content/drafts (--only 05: one chapter)
node tools/check.mjs               # site-wide check: errors, links, glossary, overflow
node tools/shot.mjs --page 05-t-cells.html --figure ch05-kill --viewport desktop,mobile
```

- **To correct or edit text,** change the draft as `docs/STYLE.md` says (Editing an existing chapter), rebuild its page and check it.
- **To draw or mend a figure,** start from `docs/BUILD.md`, which says what else to read.

## Notes

- The site is deployed to GitHub Pages (https://cheparukhin.github.io/immunology-guide/) by `.github/workflows/pages.yml` on every push to `main`. It copies the reader-facing files and compresses the scripts of that copy (`tools/minify-site.sh`: no comments, short names, the same files); the repository's own code stays as written. If the public address changes, update `site.url` in `assets/data/chapters.json` and rebuild, so canonical links, social-share previews and `sitemap.xml` use it.
- Tested in Chromium, WebKit (Safari) and Firefox (`tools/site-audit.mjs browsers`).
- `tools/stage-artifact.sh <dir>` packages the site for publishing as a Claude Artifact.

## License

- **Text, figures and illustrations** are licensed under [Creative Commons Attribution-NonCommercial 4.0](https://creativecommons.org/licenses/by-nc/4.0/) (CC BY-NC 4.0); see [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md). This covers the chapter text and glossary (`content/`, `assets/data/`), the rendered pages, the figure and illustration modules (`assets/js/figures/`, `assets/js/art/`), images (`assets/img/`) and `docs/`.
- **Code** (the site shell, UI components, styles and tooling: `assets/js/site.js`, `assets/js/ui/`, `assets/css/`, `tools/`) is licensed under the [MIT License](LICENSE).
- **Third-party:** GSAP (`assets/vendor/gsap/`) is used under GreenSock's standard no-charge license. The fonts in `assets/fonts/` (Fraunces, Inter, Source Serif 4, Jost, Didact Gothic) are under the SIL Open Font License; their license files are included.
