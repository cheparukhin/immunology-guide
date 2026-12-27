#!/usr/bin/env node
// Screenshot + diagnostics for one page. Starts its own static server on a
// free port, so any number of agents can run it at the same time.
//
//   node tools/shot.mjs --page _sample.html
//   node tools/shot.mjs --page _sample.html --viewport desktop,mobile --theme light,dark --full
//   node tools/shot.mjs --page _sample.html --figure demo-stepper --click next --times 4 --wait 1600
//   node tools/shot.mjs --page _sample.html --figure demo-sim --reduced-motion
//   node tools/shot.mjs --figure ch05-thymus --states states.json --viewport all --theme light,dark
//   node tools/shot.mjs --figure ch04-mhc1-pathway --compare --viewport all --theme light,dark
//
// Its JSON report: console errors/warnings, page errors, failed requests,
// horizontal overflow, figures that failed to mount, files written, and the
// Focus kit's label audit for figures on a Focus stage. The report is written
// to a file in tools/out/reports/ (with --out, in that directory) and a short
// summary is printed; --json prints the report on stdout instead.
// Full option list: node tools/shot.mjs --help   (and tools/README.md)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { launchChromium } from './lib/browser.mjs';
import { startServer, parseViewport, collectDiagnostics, overflowProbe, figureProbe } from './lib/server.mjs';
import { REPORTS, writeReport, printSummary, shown, firstLine } from './lib/report.mjs';

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(TOOLS, '..');

const HELP = `Usage: node tools/shot.mjs [--page file.html] [options]

  --page <file>          page under the repo root (default: the page holding --figure, else index.html;
                         may also be given positionally)
  --viewport <v>[,<v>]   desktop (1440x900) | laptop (1280x800) | tablet (768x1024) |
                         mobile (390x844, touch) | small (360x740, touch) | WxH |
                         all (= desktop,tablet,mobile)   (default desktop)
  --theme <t>[,<t>]      light | dark   (emulates prefers-color-scheme; default light)
  --full                 full-page screenshot (scrolls first so lazy figures mount)
  --figure <id>          screenshot one figure (scrolled into view, waits for mount)
  --crop figure|stage    with --figure: the whole <figure> (default) or the stage alone, plus 12 px;
                         figure,stage takes both in one run, the stage crops in <out>/stage/
  --selector <css>       screenshot one element
  --scroll <css|px>      scroll an element (or a y offset) into view before the shot
  --click <css|next|prev|play> [--times N]
                         click N times (default 1), screenshot after each click.
                         next/prev/play target the stepper of --figure (or the first stepper).
                         With --figure, --click/--tap/--focus selectors are scoped inside that figure
  --tap <css> [--times N] like --click but a touch tap (use with a touch viewport: mobile/small)
  --key <key> [--times N] press a key N times (after --focus), screenshot after each
  --focus <css>          focus an element before the shot (shows focus rings)
  --hover <css>          hover an element before the shot (e.g. a glossary term)
  --eval <js>            run JavaScript in the page before the shot
  --wait <ms>            settle time before each screenshot (default 500; 1800 with --figure)
  --reduced-motion       emulate prefers-reduced-motion: reduce (with --states: for the states marked
                         "motion": true too)
  --states <file.json>   with --figure: shoot each named state (fresh page load + actions; format in
                         tools/README.md). Reduced motion is on, but not for a state with
                         "motion": true
  --state <a>[,<b>]      only these states from --states
  --compare [ref]        also shoot the same page, figure and states from git ref (default main),
                         extracted with git archive under tools/out/compare/ and served on its own
                         port. Reduced motion as with --states
  --motion               with --states / --compare: keep motion on (no reduced-motion emulation) for all
  --dpr <n>              device pixel ratio (default 1; 2 for mobile/small)
  --jobs <n>             with --states: how many chunks of states are shot at once, each in its own
                         browser context (default 8, fewer on a small machine; 1 = one after another)
  --out <dir>            output directory, for shots and the report (default tools/out; the report:
                         tools/out/reports)
  --name <prefix>        file name prefix (default: page name; with --states/--compare: figure id)
  --no-shot              diagnostics only
  --json                 print the JSON report on stdout and write no report file

  Files: <prefix>[-<figure>]-<viewport>-<theme>[-rm][-NN].png; with --states or --compare
  <id>-<state>[-<main|branch>]-<viewport>-<theme>.png (state "default", or 00, 01… for --click runs).
  Report: shot-<figure id, --name or page>-<YYYYMMDD-HHMMSS>-<pid>.json in tools/out/reports (with
  --out, in that directory); stdout gets one summary line with its path, then a line per failure, the
  same failure in several runs once, naming the runs.
`;

// ------------------------------------------------------------------ args
const argv = process.argv.slice(2);
const opt = { page: null, viewport: 'desktop', theme: 'light', times: 1, out: path.join(TOOLS, 'out'), reports: REPORTS, crop: 'figure' };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const next = () => argv[++i];
  switch (a) {
    case '-h': case '--help': console.log(HELP); process.exit(0); break;
    case '--page': opt.page = next(); break;
    case '--viewport': opt.viewport = next(); break;
    case '--theme': opt.theme = next(); break;
    case '--full': opt.full = true; break;
    case '--figure': opt.figure = next(); break;
    case '--crop': opt.crop = next(); break;
    case '--selector': opt.selector = next(); break;
    case '--scroll': opt.scroll = next(); break;
    case '--click': opt.click = next(); break;
    case '--key': opt.key = next(); break;
    case '--tap': opt.tap = next(); break;
    case '--times': opt.times = Number(next()) || 1; break;
    case '--focus': opt.focus = next(); break;
    case '--hover': opt.hover = next(); break;
    case '--eval': opt.eval = next(); break;
    case '--wait': opt.wait = Number(next()); break;
    case '--reduced-motion': opt.reducedMotion = true; break;
    case '--states': opt.states = next(); break;
    case '--state': opt.only = next().split(',').map((s) => s.trim()); break;
    case '--compare': opt.compare = argv[i + 1] && !argv[i + 1].startsWith('--') ? next() : 'main'; break;
    case '--motion': opt.motion = true; break;
    case '--dpr': opt.dpr = Number(next()); break;
    case '--jobs': opt.jobs = Math.max(1, Math.floor(Number(next())) || 1); break;
    case '--out': opt.out = opt.reports = path.resolve(next()); break;
    case '--name': opt.name = next(); break;
    case '--no-shot': opt.noShot = true; break;
    case '--json': opt.json = true; break;
    default:
      if (!a.startsWith('--') && !opt.page) opt.page = a;
      else { console.error(`Unknown option ${a}\n\n${HELP}`); process.exit(2); }
  }
}
const fail = (msg) => { console.error(msg); process.exit(2); };
const crops = [...new Set(opt.crop.split(',').map((c) => c.trim()))];
if (!crops.length || crops.some((c) => !['figure', 'stage'].includes(c))) fail(`--crop is figure, stage or figure,stage, not "${opt.crop}"`);
if (opt.states && !opt.figure) fail('--states needs --figure');
if (opt.states && (opt.click || opt.tap || opt.key)) fail('--states replaces --click/--tap/--key (put actions in the states file)');
// "Named" mode: file names by figure and state (states files, compare runs); stills by default.
const named = !!(opt.states || opt.compare);
const allStill = !!opt.reducedMotion;   // asked for by name: a state's own "motion" does not lift it
if (named && !opt.motion) opt.reducedMotion = true;
/** whether a state (none: a plain shot) is shot with reduced motion */
const isStill = (s) => !!opt.reducedMotion && (allStill || !s?.motion);

// The page that holds data-figure="<id>" under a root (chapter pages first, previews skipped).
function findPage(root, id) {
  const files = fs.readdirSync(root).filter((f) => f.endsWith('.html') && !f.startsWith('_preview-')).sort((a, b) => a.startsWith('_') - b.startsWith('_') || a.localeCompare(b));
  const tags = (f) => fs.readFileSync(path.join(root, f), 'utf8').match(new RegExp(`<figure\\b[^>]*data-figure="${id}"[^>]*>`, 'g')) || [];
  return files.find((f) => tags(f).some((t) => !/\bfig--lens\b/.test(t))) || files.find((f) => tags(f).length) || null;
}
const pageIn = (root) => {
  if (opt.page) return fs.existsSync(path.join(root, opt.page.split(/[?#]/)[0])) ? opt.page : null;
  if (opt.figure) return findPage(root, opt.figure);
  return 'index.html';
};
if (!pageIn(ROOT)) {
  fail(opt.page ? `No such page: ${opt.page} (pages live under the repo root)` : `No page at the repo root holds data-figure="${opt.figure}"`);
}
const settle = opt.wait ?? (opt.figure ? 1800 : 500);
const viewports = opt.viewport.split(',').flatMap((v) => (v.trim() === 'all' ? ['desktop', 'tablet', 'mobile'] : [v.trim()])).map((v) => parseViewport(v));
const themes = opt.theme.split(',').map((t) => t.trim());
fs.mkdirSync(opt.out, { recursive: true });
// both crops in one run: the stage crops go to <out>/stage/ under the same file names
const cropDir = (crop) => (crops.length > 1 && crop === 'stage' ? path.join(opt.out, 'stage') : opt.out);
if (crops.length > 1) fs.mkdirSync(cropDir('stage'), { recursive: true });

let states = null;
if (opt.states) {
  states = JSON.parse(fs.readFileSync(path.resolve(opt.states), 'utf8'));
  if (!Array.isArray(states)) states = states.states;
  if (!Array.isArray(states) || !states.length) fail(`${opt.states} holds no states`);
  if (opt.only) states = states.filter((s) => opt.only.includes(s.name));
  if (!states.length) fail(`no state named ${opt.only.join(', ')} in ${opt.states}`);
  for (const s of states) if (!s.name || /[^\w.-]/.test(s.name)) fail(`state names are [A-Za-z0-9_.-]: ${JSON.stringify(s.name)}`);
  // "motion": the state is shot with motion on (a figure's own animation, which reduced motion replaces by a still)
  for (const s of states) if (s.motion !== undefined && typeof s.motion !== 'boolean') fail(`state ${s.name}: "motion" is true or false: ${JSON.stringify(s.motion)}`);
  // "viewports": the only viewports a state is shot at (a phone-only control, say); elsewhere it is skipped
  for (const s of states) {
    if (s.viewports === undefined) continue;
    const ok = Array.isArray(s.viewports) && s.viewports.length && s.viewports.every((v) => { try { return typeof v === 'string' && parseViewport(v); } catch { return false; } });
    if (!ok) fail(`state ${s.name}: "viewports" is a list of viewport names, e.g. ["mobile", "small"]: ${JSON.stringify(s.viewports)}`);
  }
}

const STEP_ALIASES = {
  next: '.stepper [aria-label="Next step"]',
  prev: '.stepper [aria-label="Previous step"]',
  play: '.stepper .btn--play',
};
const ROLES = ['button', 'radio', 'switch', 'tab', 'checkbox', 'option', 'menuitem', 'link'];

// ------------------------------------------------------------------ helpers
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForFigures(page, ids, timeout = 10000) {
  await page.waitForFunction((want) => {
    const figs = window.__so?.figures?.();
    if (!figs) return false;
    return figs.filter((f) => !want || want.includes(f.id)).every((f) => f.status === 'mounted' || f.status === 'failed');
  }, ids, { timeout }).catch(() => {});
}

async function scrollThrough(page) {
  // Visit every screenful (so figures play their intro), then return to the top.
  // Backdrop blur is switched off meanwhile: headless Chromium repaints it in software.
  const noBlur = await page.addStyleTag({ content: '*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = await page.evaluate(() => innerHeight);
  for (let y = 0; y < h; y += Math.round(vh * 0.8)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await sleep(60);
  }
  await noBlur.evaluate((n) => n.remove());
  await page.evaluate(() => window.__so?.mountAll?.());
  await waitForFigures(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(400);
}

function scoped(sel) {
  const s = STEP_ALIASES[sel] || sel;
  return opt.figure ? `figure[data-figure="${opt.figure}"] ${s}` : s;
}

/**
 * The Focus kit's label audit (assets/js/focus/audit.js) over every figure on a Focus stage
 * (or just `id`), run in the page: { <figure id>: { texts, min, small, overlaps, offStage,
 * crossings, throughText, onArt, haloOnArt, domains, ok, words, blocks, domainWords, blockTexts,
 * leaders, leaderEnds, leaderBare, leaderThrough } } (from words on: the text load and where the
 * leaders run and end, for review; they never change ok). Uses window.__fk.audit when
 * the kit has loaded, else imports the audit from the served root (a root without the kit reports null).
 */
const auditProbe = async ([id, rootUrl]) => {
  const figs = [...document.querySelectorAll(id ? `figure[data-figure="${id}"]` : 'figure.fig[data-figure]')];
  const out = {};
  for (const f of figs) {
    const stage = f.querySelector('.fig__stage');
    if (stage?.dataset.stage !== 'focus' || !f.classList.contains('is-mounted')) continue;
    let audit = window.__fk?.audit;
    if (!audit) {
      try { audit = (await import(new URL('assets/js/focus/audit.js', rootUrl).href)).audit; } catch { audit = null; }
    }
    if (!audit) { out[f.dataset.figure] = null; continue; }
    const r = audit(stage);
    out[f.dataset.figure] = {
      texts: r.texts, min: r.min, small: r.small, overlaps: r.overlaps, offStage: r.offStage,
      crossings: r.crossings, throughText: r.throughText, onArt: r.onArt, haloOnArt: r.haloOnArt, domains: r.domains, ok: r.ok,
      words: r.words, blocks: r.blocks, domainWords: r.domainWords, blockTexts: r.blockTexts,
      leaders: r.leaders, leaderEnds: r.leaderEnds, leaderBare: r.leaderBare, leaderThrough: r.leaderThrough,
      ...(r.texts ? {} : { note: 'no text in a kit SVG (svg.fk-svg) on this stage: nothing audited' }),
    };
  }
  return out;
};

// ------------------------------------------------------------------ the git ref to compare with
// `git archive <ref>` extracted under tools/out/compare/<ref>-<sha>/ (reused while the ref
// doesn't move). No worktree: nothing touches the checkout or its git state.
function extractRef(ref) {
  let sha;
  try { sha = execFileSync('git', ['rev-parse', '--verify', `${ref}^{commit}`], { cwd: ROOT, encoding: 'utf8' }).trim(); } catch { fail(`--compare: no git ref "${ref}"`); }
  const dir = path.join(TOOLS, 'out', 'compare', `${ref.replace(/[^\w.-]+/g, '_')}-${sha.slice(0, 12)}`);
  if (!fs.existsSync(path.join(dir, '.complete'))) {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const tar = path.join(dir, '..', `${path.basename(dir)}.tar`);
    execFileSync('git', ['archive', '--format=tar', '-o', tar, sha], { cwd: ROOT });
    execFileSync('tar', ['-xf', tar, '-C', dir]);
    fs.rmSync(tar);
    fs.writeFileSync(path.join(dir, '.complete'), `${ref} ${sha}\n`);
  }
  return { dir, sha };
}

// ------------------------------------------------------------------ run
const targets = [{ tag: opt.compare ? 'branch' : null, root: ROOT }];
if (opt.compare) {
  const { dir, sha } = extractRef(opt.compare);
  targets.push({ tag: opt.compare === 'main' ? 'main' : opt.compare.replace(/[^\w.-]+/g, '_'), root: dir, ref: opt.compare, sha });
}
for (const t of targets) t.server = await startServer(t.root);
const browser = await launchChromium();
const results = [];
let skipped = 0;   // states not shot at a viewport their "viewports" leave out
// a run's result → its problems that are setup failures (the state's figure missing, failed or timed
// out before any action ran), for the summary; the JSON report lists them with the other problems
const setupFailures = new WeakMap();
const stateShot = new Map();   // a shot's file → its state
const anyActing = opt.click || opt.tap || opt.key;

async function runOne(T, vp, theme, subset = states, still = isStill()) {
  const pageFile = pageIn(T.root);
  const result = { page: pageFile, ...(T.tag ? { target: T.tag } : {}), ...(T.sha ? { ref: `${T.ref} ${T.sha.slice(0, 12)}` } : {}), viewport: `${vp.name} ${vp.width}x${vp.height}`, theme, reducedMotion: still, ...(subset && !still && opt.reducedMotion ? { motionStates: subset.filter((s) => !s.viewports || s.viewports.includes(vp.name)).map((s) => s.name) } : {}) };
  if (!pageFile) {
    result.error = opt.page ? `no ${opt.page} in ${T.tag}` : `no page in ${T.tag} holds data-figure="${opt.figure}"`;
    result.ok = false;
    return result;
  }
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: opt.dpr || (vp.isMobile ? 2 : 1),
    isMobile: !!vp.isMobile,
    hasTouch: !!vp.hasTouch,
    colorScheme: theme === 'dark' ? 'dark' : 'light',
    reducedMotion: still ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const diag = collectDiagnostics(page, T.server.url);
  const shots = [];
  const problems = [];
  const setup = new Set();
  setupFailures.set(result, setup);
  const audits = {};
  const pageBase = (opt.name || pageFile.replace(/\.html.*$/, '')).replace(/^.*\//, '');
  const legacyBase = [
    pageBase, opt.figure, opt.selector && 'el', vp.name, theme, opt.reducedMotion && 'rm', opt.full && 'full',
  ].filter(Boolean).join('-').replace(/[^\w.-]+/g, '_');
  const namedId = opt.name || opt.figure || `${pageBase}${opt.selector ? '-el' : ''}`;
  const fileFor = (state, suffix) => (named
    ? `${[namedId, state, T.tag, vp.name, theme].filter(Boolean).join('-')}`.replace(/[^\w.-]+/g, '_')
    : `${legacyBase}${suffix}`);
  const target = opt.figure ? `figure[data-figure="${opt.figure}"]` : opt.selector;
  const fig = opt.figure ? page.locator(target).first() : null;
  // Keep the target centered (and therefore "visible" to the figure, so its
  // animations keep running) before every action and every capture.
  const recenter = async () => {
    if (!target) return;
    await page.locator(target).first().evaluate(async (el) => {
      const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
      const r = el.getBoundingClientRect();
      if (r.height <= innerHeight) el.scrollIntoView({ block: 'center', behavior: 'instant' });
      else if (r.top > innerHeight * 0.1 || r.bottom < innerHeight * 0.9) el.scrollIntoView({ block: 'start', behavior: 'instant' });
      await frame(); await frame();
    });
  };
  const runAudit = async (key) => {
    const a = await page.evaluate(auditProbe, [opt.figure || null, T.server.url]);
    for (const [id, rep] of Object.entries(a)) (audits[id] ||= {})[key] = rep;
  };
  // Named shots (states, compare): no hover left from the last action. The mouse goes to the page's
  // corner (the fixed header) before the target is recentred, so the scroll can't slide an entity
  // under it, and a Focus name card still open from a hover is cleared. A pinned card (a tap, click
  // or Enter in the state's actions) and a keyboard-focus preview are the state, and stay.
  const unhover = async () => {
    await page.mouse.move(0, 0);
    await sleep(60);
    await page.evaluate(() => {
      for (const card of document.querySelectorAll('.fk-card[data-fk-for]:not([data-fk-pinned])')) {
        const root = card.closest('svg');
        const focused = root && root.contains(document.activeElement) && document.activeElement.closest?.('[data-fk-name]');
        if (!focused) document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }));
      }
    });
  };
  const shoot = async (state, suffix = '', waitMs = settle) => {
    if (named) await unhover();
    await recenter();
    await sleep(waitMs);
    if (named) await unhover();
    if (opt.figure) await runAudit(named ? state : suffix.replace(/^-/, '') || 'shot');
    if (opt.noShot) return;
    // Fixed chrome (header, progress bar, TOC rail) is meaningless in element and
    // full-page captures and lands in odd places: hide it for the capture.
    const chrome = target || opt.full
      ? await page.addStyleTag({ content: `.progress,.toc{visibility:hidden!important}${target ? '.site-header{visibility:hidden!important}' : ''}` })
      : null;
    for (const crop of (opt.figure ? crops : ['figure'])) {
      const file = path.join(cropDir(crop), `${fileFor(state, suffix)}.png`);
      if (target) {
        // Clip a screenshot to the element (plus a little air). If it fits the viewport,
        // capture the viewport as is: a full-page capture resizes the viewport, which makes
        // figures briefly think they are off-screen (pausing their animations).
        const box = await page.locator(target).first().evaluate((el, [pad, crop]) => {
          const r = (crop === 'stage' && el.querySelector('.fig__stage') || el).getBoundingClientRect();
          const fits = r.top - pad >= 0 && r.bottom + pad <= innerHeight;
          const x = Math.max(0, r.left - pad);
          const y = fits ? r.top - pad : Math.max(0, r.top + scrollY - pad);
          return { fits, x: x + (fits ? 0 : scrollX), y, width: Math.min(document.documentElement.clientWidth - x, r.width + 2 * pad), height: r.height + 2 * pad };
        }, [opt.figure ? 12 : 0, crop]);
        const { fits, ...clip } = box;
        await page.screenshot({ path: file, fullPage: !fits, clip });
        if (!fits) await recenter();
      } else await page.screenshot({ path: file, fullPage: !!opt.full });
      shots.push(path.relative(process.cwd(), file));
      stateShot.set(shots.at(-1), state);
    }
    if (chrome) await chrome.evaluate((n) => n.remove());
  };

  // ---- states-file actions (see tools/README.md)
  const findControl = async (text, loose) => {
    const visible = async (loc) => {
      for (let i = 0, n = await loc.count(); i < n; i++) if (await loc.nth(i).isVisible()) return loc.nth(i);
      return null;
    };
    for (const role of ROLES) { const el = await visible(fig.getByRole(role, { name: text, exact: true })); if (el) return el; }
    const el = await visible(fig.getByText(text, { exact: true }));
    if (el || !loose) return el;
    for (const role of ROLES) { const e2 = await visible(fig.getByRole(role, { name: text })); if (e2) return e2; }
    return null;
  };
  const currentStep = () => fig.evaluate((el) => {
    const dots = [...el.querySelectorAll('.step-dot')];
    const i = dots.findIndex((d) => d.getAttribute('aria-current') === 'step');
    if (i >= 0) return i + 1;
    const m = el.querySelector('.step-count')?.textContent.match(/(\d+)\s*(?:\/|of)\s*\d+/);
    return m ? Number(m[1]) : null;
  });
  const press = async (label, times, wait) => {
    for (let k = 0; k < times; k++) {
      await recenter();
      await fig.getByRole('button', { name: label, exact: true }).first().click({ timeout: 5000 });
      await sleep(wait);
    }
  };
  const act = async (a, stateName) => {
    const wait = a.wait ?? 400;
    await recenter();
    if (a.click != null) {
      let el = await findControl(a.click, false);
      if (!el) {
        const closed = fig.locator('[aria-expanded="false"]');
        for (let i = 0, n = await closed.count(); i < n; i++) {
          if (await closed.nth(i).isVisible()) { await closed.nth(i).click({ timeout: 5000 }); problems.push(`${stateName}: note: opened a disclosure to reach "${a.click}"`); }
        }
        await sleep(250);
        el = await findControl(a.click, true);
      }
      if (!el) throw new Error(`no visible control "${a.click}"`);
      await el.click({ timeout: 5000 });
    } else if (a.tap != null) {
      const el = await findControl(a.tap, true);
      if (!el) throw new Error(`no visible control "${a.tap}"`);
      await el.tap({ timeout: 5000 });
    } else if (a.selector != null) {
      const target = fig.locator(a.selector).first();
      const box = a.at ? await target.boundingBox() : null;
      await target.click({ timeout: 5000, ...(box ? { position: { x: box.width * a.at[0], y: box.height * a.at[1] } } : {}) });
    } else if (a.step != null) {
      const now = (await currentStep()) ?? 1;
      const d = a.step - now;
      await press(d > 0 ? 'Next step' : 'Previous step', Math.abs(d), wait);
      const got = await currentStep();
      if (got !== a.step) throw new Error(`asked for step ${a.step}, stepper is at ${got}`);
      return;
    } else if (a.next != null) {
      await press('Next step', a.next, wait);
      return;
    } else if (a.key != null) {
      if (a.focus != null) await fig.locator(a.focus).first().focus();
      for (let k = 0; k < (a.times ?? 1); k++) await page.keyboard.press(a.key);
    } else if (a.hover != null) {
      await fig.locator(a.hover).first().hover();
    } else if (a.eval != null) {
      await fig.evaluate((el, code) => new Function('fig', code)(el), a.eval);
    } else if (a.pause == null) {
      throw new Error(`unknown action ${JSON.stringify(a)}`);
    }
    await sleep(a.pause ?? wait);
  };

  // Smooth scrolling would shift element clips mid-capture: turn it off for the tool.
  await page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => {
      const st = document.createElement('style');
      st.textContent = 'html{scroll-behavior:auto!important}';
      document.head.append(st);
    });
  });
  const open = async () => {
    await page.goto(T.server.url + pageFile, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await sleep(150);
  };

  try {
    if (states) {
      // Every state starts from a fresh page load, then runs its actions in order.
      for (const st of subset) {
        if (st.viewports && !st.viewports.includes(vp.name)) { skipped++; continue; }   // not shot at this viewport
        await open();
        if (!(await fig.count())) { problems.push(`${st.name}: no figure with data-figure="${opt.figure}" on ${pageFile}`); setup.add(problems.at(-1)); continue; }
        await recenter();
        const status = await page.waitForFunction((id) => {
          const f = window.__so?.figure?.(id);
          return f && (f.status === 'mounted' || f.status === 'failed') ? f.status : false;
        }, opt.figure, { timeout: 20000 }).then((h) => h.jsonValue()).catch(() => 'timeout');
        if (status !== 'mounted') { problems.push(`${st.name}: figure ${status}`); setup.add(problems.at(-1)); continue; }
        await sleep(400);
        try {
          for (const a of st.actions || (st.action ? [st.action] : [])) await act(a, st.name);
        } catch (e) {
          problems.push(`${st.name}: ${String(e.message || e).split('\n')[0]}`);
        }
        await shoot(st.name, '', st.wait ?? Math.max(800, opt.wait ?? 0));
      }
    } else {
      await open();
      if (opt.full) await scrollThrough(page);
      if (opt.scroll) {
        if (/^\d+$/.test(opt.scroll)) await page.evaluate((y) => window.scrollTo(0, y), Number(opt.scroll));
        else await page.locator(opt.scroll).first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
        await sleep(300);
      }
      if (opt.figure) {
        if (!(await fig.count())) throw new Error(`No figure with data-figure="${opt.figure}" on ${pageFile}`);
        await fig.evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await waitForFigures(page, [opt.figure]);
      }
      if (opt.selector) await page.locator(opt.selector).first().scrollIntoViewIfNeeded();
      if (opt.eval) await page.evaluate(opt.eval);
      if (opt.focus) await page.locator(scoped(opt.focus)).first().focus();
      if (opt.hover) await page.locator(opt.hover).first().hover();

      await shoot(anyActing ? '00' : 'default', anyActing ? '-00' : '');
      for (let k = 1; anyActing && k <= opt.times; k++) {
        await recenter();
        if (opt.click) await page.locator(scoped(opt.click)).first().click();
        else if (opt.tap) await page.locator(scoped(opt.tap)).first().tap();
        else await page.keyboard.press(opt.key);
        const nn = String(k).padStart(2, '0');
        await shoot(nn, `-${nn}`);
      }
      if (!opt.figure) await runAudit('page');
    }
  } catch (err) {
    result.error = String(err.stack || err).split('\n').slice(0, 4).join('\n');
  }

  const overflow = await page.evaluate(overflowProbe);
  const figures = await page.evaluate(figureProbe);
  const auditOk = Object.values(audits).every((byShot) => Object.values(byShot).every((r) => !r || r.ok));
  const actionProblems = problems.filter((p) => !p.includes(': note: '));
  Object.assign(result, {
    screenshots: shots,
    consoleErrors: diag.consoleErrors,
    consoleWarnings: diag.consoleWarnings,
    pageErrors: diag.pageErrors,
    failedRequests: [...new Set(diag.failedRequests)],
    overflow,
    figures,
    ...(problems.length ? { problems } : {}),
    ...(Object.keys(audits).length ? { audit: audits } : {}),
    ok: !result.error && !diag.consoleErrors.length && !diag.pageErrors.length && !diag.failedRequests.length && !overflow.detected && !figures.failed.length && !actionProblems.length && auditOk,
  });
  await context.close();
  return result;
}

// One run per target, viewport and theme. A states run is split into the states shot still and those shot
// in motion (a browser context has one or the other), each into chunks of a few states (each state loads a
// fresh page, so chunks are independent), and up to --jobs chunks run at once, each in its own browser
// context; a run's chunks are merged back into one result, in the states' order.
const combos = [];
for (const T of targets) for (const vp of viewports) for (const theme of themes) combos.push({ T, vp, theme });
const CHUNK = 4;
const modes = states ? [true, false].map((still) => ({ still, list: states.filter((s) => isStill(s) === still) })).filter((m) => m.list.length) : [{ still: isStill(), list: null }];
const perCombo = states ? modes.reduce((n, m) => n + Math.ceil(m.list.length / CHUNK), 0) : 1;
const jobs = Math.min(opt.jobs ?? (named ? Math.min(8, Math.max(1, os.cpus().length)) : 1), combos.length * perCombo);
const tasks = [];
combos.forEach((c, ci) => {
  let k = 0;
  for (const { still, list } of modes) {
    if (list && jobs > 1) for (let i = 0; i < list.length; i += CHUNK) tasks.push({ ci, k: k++, c, still, subset: list.slice(i, i + CHUNK) });
    else tasks.push({ ci, k: k++, c, still, subset: list });
  }
});
const parts = combos.map(() => []);
const order = new Map((states || []).map((s, i) => [s.name, i]));
const mergeParts = (list) => {
  if (list.length === 1) return list[0];
  const cat = (key) => list.flatMap((r) => r[key] || []);
  const sorted = (items, stateOf) => items.sort((a, b) => (order.get(stateOf(a)) ?? -1) - (order.get(stateOf(b)) ?? -1));
  const merged = { ...list[0] };
  const error = list.find((r) => r.error)?.error;
  if (error) merged.error = error;
  const motionStates = cat('motionStates');
  if (motionStates.length) Object.assign(merged, { reducedMotion: list.some((r) => r.reducedMotion), motionStates });
  Object.assign(merged, {
    screenshots: sorted(cat('screenshots'), (f) => stateShot.get(f)),
    consoleErrors: cat('consoleErrors'),
    consoleWarnings: cat('consoleWarnings'),
    pageErrors: cat('pageErrors'),
    failedRequests: [...new Set(cat('failedRequests'))],
    overflow: (list.find((r) => r.overflow?.detected) || list[0]).overflow,
    figures: list[0].figures && { ...list[0].figures, failed: [...new Map(list.flatMap((r) => r.figures?.failed || []).map((f) => [f.id, f])).values()] },
    ok: list.every((r) => r.ok),
  });
  const problems = sorted(cat('problems'), (p) => p.slice(0, p.indexOf(': ')));
  if (problems.length) merged.problems = problems; else delete merged.problems;
  const audit = {};
  for (const r of list) for (const [id, byShot] of Object.entries(r.audit || {})) Object.assign(audit[id] ||= {}, byShot);
  for (const [id, byShot] of Object.entries(audit)) audit[id] = Object.fromEntries(sorted(Object.entries(byShot), ([name]) => name));
  if (Object.keys(audit).length) merged.audit = audit; else delete merged.audit;
  setupFailures.set(merged, new Set(list.flatMap((r) => [...(setupFailures.get(r) || [])])));
  return merged;
};
try {
  let cursor = 0;
  await Promise.all(Array.from({ length: jobs }, async () => {
    while (cursor < tasks.length) {
      const t = tasks[cursor++];
      try { parts[t.ci][t.k] = await runOne(t.c.T, t.c.vp, t.c.theme, t.subset, t.still); }
      catch (err) { parts[t.ci][t.k] = { error: String(err.stack || err), ok: false }; }
    }
  }));
  for (const list of parts) results.push(mergeParts(list));
} catch (err) {
  results.push({ error: String(err.stack || err) });
} finally {
  await browser.close();
  for (const t of targets) await t.server.close();
}
if (results.some((r) => r.error)) process.exitCode = 1;   // a run that could not finish (ok: false alone keeps exit 0)
const report = JSON.stringify(results.length === 1 ? results[0] : results, null, 2);
if (opt.json) console.log(report);
else {
  const name = opt.name || opt.figure || (opt.page || 'index.html').split(/[?#]/)[0].replace(/\.html$/, '').replace(/^.*\//, '');
  summarize(name, writeReport(opt.reports, `shot-${name}`, 'json', `${report}\n`));
}

// The summary: one line (ok, counts, the report's path), then a line per failure: run-level problems
// first, then setup failures, then audit failures, then failed actions, each group in the states'
// order. A failure is a state or shot (none for a run-level problem) and a message: the failed
// setup's or action's, or the audit checks that found something, with their counts. The same failure
// in several runs (target, viewport, theme) is one line that names the runs. An audit that did not
// run (null: the audit module could not be loaded) is counted apart, neither passing nor failing.
function summarize(name, file) {
  const CHECKS = ['small', 'overlaps', 'offStage', 'crossings', 'throughText', 'onArt'];
  const RUN = 0, SETUP = 1, AUDIT = 2, ACTION = 3;
  const found = new Map();   // [kind, state or shot, message] → { kind, key, msg, runs }
  const add = (kind, key, msg, r) => {
    const id = JSON.stringify([kind, key, msg]);
    if (!found.has(id)) found.set(id, { kind, key, msg, runs: new Set() });
    found.get(id).runs.add(r);
  };
  let shots = 0, audits = 0, auditsOk = 0, auditsNotRun = 0, failedSetups = 0, failedActions = 0;
  for (const r of results) {
    shots += r.screenshots?.length || 0;
    if (r.error) add(RUN, null, firstLine(r.error), r);
    for (const e of r.pageErrors || []) add(RUN, null, `page error: ${firstLine(e)}`, r);
    for (const e of r.consoleErrors || []) add(RUN, null, `console error: ${firstLine(e)}`, r);
    for (const u of r.failedRequests || []) add(RUN, null, `failed request: ${u}`, r);
    if (r.overflow?.detected) add(RUN, null, `horizontal overflow, document ${r.overflow.documentWidth}px wide (${r.overflow.offenders.slice(0, 3).join(', ')})`, r);
    for (const f of r.figures?.failed || []) add(RUN, null, `figure ${f.id} failed to mount: ${f.error}`, r);
    for (const [id, byShot] of Object.entries(r.audit || {})) {
      for (const [key, a] of Object.entries(byShot)) {
        audits++;
        if (!a) { auditsNotRun++; continue; }
        if (a.ok) { auditsOk++; continue; }
        add(AUDIT, key, `audit${opt.figure ? '' : ` ${id}`} ${CHECKS.filter((c) => a[c]?.length).map((c) => `${c} ${a[c].length}`).join(', ')}`, r);
      }
    }
    for (const p of r.problems || []) {
      if (p.includes(': note: ')) continue;
      const setup = setupFailures.get(r)?.has(p);
      if (setup) failedSetups++; else failedActions++;
      const i = p.indexOf(': ');
      add(setup ? SETUP : ACTION, p.slice(0, i), `${setup ? 'setup failed: ' : ''}${firstLine(p.slice(i + 2))}`, r);
    }
  }
  // The runs, compactly: "mobile light"; "desktop, tablet × light, dark" for each of those viewports
  // in each of those themes; groups with different themes joined by "; ".
  const runsOf = (runs) => {
    const themesAt = new Map();   // target and viewport → its themes
    for (const r of runs) {
      const at = [r.target, r.viewport?.split(' ')[0]].filter(Boolean).join(' ') || 'run';
      themesAt.set(at, [...(themesAt.get(at) || []), ...(r.theme ? [r.theme] : [])]);
    }
    const atsFor = new Map();   // themes → the targets and viewports that have exactly those
    for (const [at, themes] of themesAt) atsFor.set(themes.join(', '), [...(atsFor.get(themes.join(', ')) || []), at]);
    return [...atsFor].map(([themes, ats]) => (!themes ? ats.join(', ')
      : ats.length === 1 && !themes.includes(',') ? `${ats[0]} ${themes}` : `${ats.join(', ')} × ${themes}`)).join('; ');
  };
  const rank = (k) => (k == null ? -1 : order.get(k) ?? order.size);
  const details = [...found.values()].sort((a, b) => a.kind - b.kind || rank(a.key) - rank(b.key))
    .map((f) => `${runsOf(f.runs)}${f.key == null ? '' : ` · ${f.key}`}: ${f.msg}`);
  const bad = results.filter((r) => !r.ok).length;
  const moving = opt.reducedMotion && states ? states.filter((s) => !isStill(s)).length : 0;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  printSummary([
    `shot.mjs ${bad ? 'NOT OK' : 'ok'}: ${name}`,
    `${plural(results.length, 'run')}${bad ? `, ${bad} not ok` : ''}`,
    states && `${plural(states.length, 'state')}${moving ? `, ${moving} in motion` : ''}`,
    plural(shots, 'shot'),
    skipped && `${skipped} skipped by "viewports"`,
    audits && `audit ok ${auditsOk}/${audits}${auditsNotRun ? ` · ${auditsNotRun} not run` : ''}`,
    failedSetups && plural(failedSetups, 'failed setup'),
    failedActions && plural(failedActions, 'failed action'),
    `report ${shown(file)}`,
  ].filter(Boolean).join(' · '), details);
}
