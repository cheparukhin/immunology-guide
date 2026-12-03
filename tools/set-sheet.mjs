#!/usr/bin/env node
// Contact sheet of the built Focus figures: one key state per figure (tools/states/_sheet.json),
// in colour and in greyscale, so the set can be compared at a glance (how dark, how large each
// figure's subject is). Shoots the states through shot.mjs, or reads shots that already exist.
//
//   node tools/set-sheet.mjs                                  # shoot, desktop, 5 columns
//   node tools/set-sheet.mjs --viewport mobile --cols 7
//   node tools/set-sheet.mjs --from explorations/redraw/_baseline --out explorations/redraw/_baseline/sheets
//
// Full option list: node tools/set-sheet.mjs --help   (and tools/README.md)
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { launchChromium } from './lib/browser.mjs';

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(TOOLS, '..');
const STATES = path.join(TOOLS, 'states');
const MAP = path.join(STATES, '_sheet.json');

const HELP = `Usage: node tools/set-sheet.mjs [options]

  --from <dir>         build the sheet from existing shots: <dir>/<id>/<id>-<state>-<viewport>-light.png
                       (what shot.mjs --figure <id> --states tools/states/<id>.json --crop stage
                       --out <dir>/<id> writes); the reports shot.mjs writes there (shot-*.json, or a
                       summary.json saved from its --json output) flag states whose actions failed:
                       for each state, the newest report that shot it or lists a problem with it (a
                       run that failed before its shot leaves the older shot flagged). Without
                       --from, each figure's state is shot through shot.mjs (stage crop, light
                       theme) into <out>/set-sheet/<id>/
  --viewport <v>       desktop | mobile   (default desktop)
  --cols <n>           columns (default 5)
  --out <dir>          output directory (default tools/out)

  Which state: tools/states/_sheet.json, { "<figure id>": "<state name>" }, in sheet order. A figure
  with no states file (a chapter hero) takes "default": its plain shot, <page>-<id>-<viewport>-light.png
  (what shot.mjs --figure <id> --crop stage writes, named after the page). A built
  figure (a tools/states/<id>.json) without an entry is skipped with a note; an entry with no shot
  keeps its place as an empty captioned cell. Either, or a state whose actions failed, makes the
  summary's ok false and the exit code 1.
  Files: <out>/set-sheet-<viewport>-colour.png and <out>/set-sheet-<viewport>-grey.png
`;

// ------------------------------------------------------------------ args
const argv = process.argv.slice(2);
const opt = { viewport: 'desktop', cols: 5, out: path.join(TOOLS, 'out'), from: null };
const fail = (msg) => { console.error(msg); process.exit(2); };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const next = () => { const v = argv[++i]; if (v == null) fail(`${a} needs a value\n\n${HELP}`); return v; };
  switch (a) {
    case '-h': case '--help': console.log(HELP); process.exit(0); break;
    case '--from': opt.from = path.resolve(next()); break;
    case '--viewport': opt.viewport = next(); break;
    case '--cols': opt.cols = Number(next()); break;
    case '--out': opt.out = path.resolve(next()); break;
    default: fail(`Unknown option ${a}\n\n${HELP}`);
  }
}
if (!['desktop', 'mobile'].includes(opt.viewport)) fail(`--viewport is desktop or mobile, not "${opt.viewport}"`);
if (!Number.isInteger(opt.cols) || opt.cols < 1) fail('--cols is a whole number from 1');
if (opt.from && !fs.existsSync(opt.from)) fail(`--from: no directory ${opt.from}`);

// ------------------------------------------------------------------ which figures, which states
const map = JSON.parse(fs.readFileSync(MAP, 'utf8'));
const built = fs.readdirSync(STATES).filter((f) => f.endsWith('.json') && !f.startsWith('_')).map((f) => f.slice(0, -5));
const notes = built.filter((id) => !(id in map)).map((id) => `${id}: no entry in tools/states/_sheet.json, skipped`);
// one cell per entry, in map order; a cell without a shot stays in place, empty
const cells = Object.entries(map).map(([id, state]) => ({ id, state, failed: false }));
const shoots = [];
for (const c of cells) {
  // no states file: "default" is the figure's plain shot (a hero), anything else has nothing to shoot
  if (!built.includes(c.id)) {
    if (c.state === 'default') { c.plain = true; shoots.push(c); } else c.missing = `no tools/states/${c.id}.json (only "default", the plain shot, needs none)`;
    continue;
  }
  const names = JSON.parse(fs.readFileSync(path.join(STATES, `${c.id}.json`), 'utf8'));
  const def = (Array.isArray(names) ? names : names.states).find((s) => s.name === c.state);
  if (!def) { c.missing = `no state "${c.state}" in tools/states/${c.id}.json`; continue; }
  // a state whose "viewports" leave out this viewport has no shot at it (shot.mjs skips it): no older shot stands in
  if (def.viewports && !def.viewports.includes(opt.viewport)) { c.missing = `state "${c.state}" is shot only at ${def.viewports.join(', ')} ("viewports" in tools/states/${c.id}.json), not ${opt.viewport}`; continue; }
  shoots.push(c);
}
const shotDir = opt.from || path.join(opt.out, 'set-sheet');
// a plain shot is named after its page (<page>-<id>-<viewport>-light.png): the newest such file
const plainRe = (id) => new RegExp(`^.+-${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-${opt.viewport}-light\\.png$`);
const plainShots = (id) => { const dir = path.join(shotDir, id); return (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
  .filter((f) => plainRe(id).test(f)).map((f) => path.join(dir, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs); };
const fileOf = ({ id, state, plain }) => plain ? (plainShots(id)[0] || path.join(shotDir, id, `<page>-${id}-${opt.viewport}-light.png`))
  : path.join(shotDir, id, `${id}-${state}-${opt.viewport}-light.png`);
const shown = (f) => { const r = path.relative(process.cwd(), f); return r.startsWith('..') ? f : r; };
// a state's failed actions in a shot.mjs summary (one run or a list of runs): its problems, notes
// aside, and (for a run of that state alone) the run's error; for a plain shot (c.plain), every
// problem of the run, its error and the figure failing to mount
const failures = (summary, c, alone) => [summary].flat()
  .filter((r) => r && (!r.viewport || r.viewport.startsWith(`${opt.viewport} `)) && (!r.theme || r.theme === 'light'))
  .flatMap((r) => [...(r.problems || []).filter((p) => (c.plain || p.startsWith(`${c.state}: `)) && !p.includes(': note: ')),
    ...(c.plain && r.figures?.failed?.includes(c.id) ? [`${c.id} failed to mount`] : []),
    ...((alone || c.plain) && r.error ? [r.error.split('\n')[0]] : [])]);

// ------------------------------------------------------------------ shoot (unless --from)
function shoot(c) {
  // a failed shoot must not leave an old shot in the sheet
  for (const f of c.plain ? plainShots(c.id) : [fileOf(c)]) fs.rmSync(f, { force: true });
  const args = [path.join(TOOLS, 'shot.mjs'), '--figure', c.id, ...(c.plain ? [] : ['--states', path.join(STATES, `${c.id}.json`), '--state', c.state]),
    '--viewport', opt.viewport, '--theme', 'light', '--crop', 'stage', '--out', path.join(shotDir, c.id), '--json'];
  return new Promise((resolve) => {
    execFile(process.execPath, args, { cwd: ROOT, maxBuffer: 64 << 20 }, (err, stdout) => {
      let r = null;
      try { r = JSON.parse(stdout); } catch { /* reported below */ }
      resolve(r ? failures(r, c, true) : [String(err?.message || 'shot.mjs printed no summary').split('\n')[0]]);
    });
  });
}
if (!opt.from && shoots.length) {
  const queue = shoots.slice();
  const work = async () => { for (let c; (c = queue.shift());) c.problems = await shoot(c); };
  await Promise.all(Array.from({ length: Math.min(3, shoots.length) }, work));
} else {
  // shot.mjs's reports beside the shots (shot-*.json; summary.json when its --json output was saved),
  // newest first: a state's failures are read from the newest report that shot it or lists a problem
  // with it (a run that stopped before the shot, "figure timeout" say, leaves the older shot flagged)
  for (const c of shoots) {
    const dir = path.join(shotDir, c.id);
    const png = path.basename(fileOf(c));
    const reports = (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((f) => /^(shot-.*|summary)\.json$/.test(f))
      .map((f) => path.join(dir, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
    c.problems = [];
    for (const f of reports) {
      let r = null;
      try { r = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { continue; }
      const shot = [r].flat().some((x) => x?.screenshots?.some((s) => path.basename(s) === png));
      const problems = failures(r, c, false);
      if (shot || problems.length) { c.problems = problems; c.older = !shot; break; }
    }
  }
}
for (const c of cells) {
  if (!c.missing && !fs.existsSync(fileOf(c))) c.missing = `no shot ${shown(fileOf(c))}`;
  if (c.missing) notes.push(`${c.id}: ${c.missing}; left an empty cell`);
  if (c.problems?.length) {
    c.failed = true;
    notes.push(...c.problems.map((p) => `${c.id}: action failed, ${c.older ? 'shot laid out from an earlier run' : 'shot laid out as it stopped'}: ${p}`));
  }
}
if (cells.every((c) => c.missing)) fail(`No shots to lay out.\n${notes.join('\n')}`);
const ok = !notes.length;

// ------------------------------------------------------------------ lay out and capture
// Each cell is the shot scaled to the column width (its aspect kept, nothing cropped) over the
// figure id and state; a cell without a shot is an empty outlined box of a typical stage's shape.
// Rows align at the top. The page is served from memory, the shots from disk.
const CELL = opt.viewport === 'desktop' ? 440 : 230;   // column width, CSS px
const EMPTY = opt.viewport === 'desktop' ? '16 / 10' : '2 / 5';
const GAP = 18, PAD = 24;
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const caption = (c) => `${esc(c.id)} · ${esc(c.state)}${c.missing ? ' (no shot)' : c.failed ? ' (an action failed)' : ''}`;
const sheetHtml = (grey) => `<!doctype html><html><head><meta charset="utf-8"><title>Set sheet</title><style>
  html, body { margin: 0; background: #fff; }
  .sheet { display: grid; grid-template-columns: repeat(${opt.cols}, ${CELL}px); gap: ${GAP}px; padding: ${PAD}px; align-items: start; width: max-content; }
  figure { margin: 0; }
  img { display: block; width: 100%; height: auto; ${grey ? 'filter: grayscale(1);' : ''} }
  .empty { aspect-ratio: ${EMPTY}; border: 1px dashed #999; box-sizing: border-box; }
  figcaption { margin-top: 5px; font: 12px/1.3 -apple-system, "Helvetica Neue", Arial, sans-serif; color: #333; overflow-wrap: anywhere; }
</style></head><body><div class="sheet">
${cells.map((c, i) => `<figure>${c.missing ? '<div class="empty"></div>' : `<img src="/shot/${i}.png" alt="">`}<figcaption>${caption(c)}</figcaption></figure>`).join('\n')}
</div></body></html>`;

fs.mkdirSync(opt.out, { recursive: true });
const browser = await launchChromium();
const files = [];
try {
  const width = PAD * 2 + opt.cols * CELL + (opt.cols - 1) * GAP;
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, deviceScaleFactor: 1 });
  for (const grey of [false, true]) {
    const p = await ctx.newPage();
    await p.route('http://set-sheet.invalid/**', (route) => {
      const u = new URL(route.request().url());
      const m = /^\/shot\/(\d+)\.png$/.exec(u.pathname);
      if (m) return route.fulfill({ path: fileOf(cells[Number(m[1])]), contentType: 'image/png' });
      return route.fulfill({ body: sheetHtml(grey), contentType: 'text/html; charset=utf-8' });
    });
    await p.goto('http://set-sheet.invalid/', { waitUntil: 'load' });
    await p.evaluate(() => Promise.all([...document.images].map((im) => im.decode())));
    const file = path.join(opt.out, `set-sheet-${opt.viewport}-${grey ? 'grey' : 'colour'}.png`);
    await p.locator('.sheet').screenshot({ path: file });
    files.push(shown(file));
    await p.close();
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({
  viewport: opt.viewport, cols: opt.cols, from: opt.from ? shown(opt.from) : null,
  cells: cells.map((c) => `${c.id} ${c.state}${c.missing ? ' (no shot)' : c.failed ? ' (an action failed)' : ''}`), notes, files, ok,
}, null, 2));
if (!ok) process.exitCode = 1;
