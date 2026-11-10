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
import { chromium } from 'playwright';

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(TOOLS, '..');
const STATES = path.join(TOOLS, 'states');
const MAP = path.join(STATES, '_sheet.json');

const HELP = `Usage: node tools/set-sheet.mjs [options]

  --from <dir>         build the sheet from existing shots: <dir>/<id>/<id>-<state>-<viewport>-light.png
                       (what shot.mjs --states <file> --out <dir>/<id> writes). Without it, each figure's
                       state is shot through shot.mjs (stage crop, light theme) into <out>/set-sheet/<id>/
  --viewport <v>       desktop | mobile   (default desktop)
  --cols <n>           columns (default 5)
  --out <dir>          output directory (default tools/out)

  Which state: tools/states/_sheet.json, { "<figure id>": "<state name>" }, in sheet order. A built
  figure (a tools/states/<id>.json) without an entry is skipped with a note.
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
const wanted = [];
for (const [id, state] of Object.entries(map)) {
  if (!built.includes(id)) { notes.push(`${id}: no tools/states/${id}.json, skipped`); continue; }
  const names = JSON.parse(fs.readFileSync(path.join(STATES, `${id}.json`), 'utf8'));
  if (!(Array.isArray(names) ? names : names.states).some((s) => s.name === state)) { notes.push(`${id}: no state "${state}" in tools/states/${id}.json, skipped`); continue; }
  wanted.push({ id, state });
}
const shotDir = opt.from || path.join(opt.out, 'set-sheet');
const fileOf = ({ id, state }) => path.join(shotDir, id, `${id}-${state}-${opt.viewport}-light.png`);
const shown = (f) => { const r = path.relative(process.cwd(), f); return r.startsWith('..') ? f : r; };

// ------------------------------------------------------------------ shoot (unless --from)
function shoot({ id, state }) {
  fs.rmSync(fileOf({ id, state }), { force: true });   // a failed shoot must not leave an old shot in the sheet
  const args = [path.join(TOOLS, 'shot.mjs'), '--figure', id, '--states', path.join(STATES, `${id}.json`), '--state', state,
    '--viewport', opt.viewport, '--theme', 'light', '--crop', 'stage', '--out', path.join(shotDir, id)];
  return new Promise((resolve) => {
    execFile(process.execPath, args, { cwd: ROOT, maxBuffer: 64 << 20 }, (err, stdout) => {
      let r = null;
      try { r = JSON.parse(stdout); } catch { /* reported below */ }
      const problems = [...(r?.problems || []), ...(r?.error ? [r.error.split('\n')[0]] : [])];
      if (!r) problems.push(String(err?.message || 'shot.mjs printed no summary').split('\n')[0]);
      resolve(problems.map((p) => `${id}: ${p}`));
    });
  });
}
if (!opt.from && wanted.length) {
  const queue = wanted.slice();
  const work = async () => { for (let w; (w = queue.shift());) notes.push(...(await shoot(w))); };
  await Promise.all(Array.from({ length: Math.min(3, wanted.length) }, work));
}
const cells = wanted.filter((w) => {
  if (fs.existsSync(fileOf(w))) return true;
  notes.push(`${w.id}: no shot ${shown(fileOf(w))}, skipped`);
  return false;
});
if (!cells.length) fail(`No shots to lay out.\n${notes.join('\n')}`);

// ------------------------------------------------------------------ lay out and capture
// Each cell is the shot scaled to the column width (its aspect kept, nothing cropped) over the
// figure id. Rows align at the top. The page is served from memory, the shots from disk.
const CELL = opt.viewport === 'desktop' ? 440 : 230;   // column width, CSS px
const GAP = 18, PAD = 24;
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const sheetHtml = (grey) => `<!doctype html><html><head><meta charset="utf-8"><title>Set sheet</title><style>
  html, body { margin: 0; background: #fff; }
  .sheet { display: grid; grid-template-columns: repeat(${opt.cols}, ${CELL}px); gap: ${GAP}px; padding: ${PAD}px; align-items: start; width: max-content; }
  figure { margin: 0; }
  img { display: block; width: 100%; height: auto; ${grey ? 'filter: grayscale(1);' : ''} }
  figcaption { margin-top: 5px; font: 12px/1.3 -apple-system, "Helvetica Neue", Arial, sans-serif; color: #333; }
</style></head><body><div class="sheet">
${cells.map((c, i) => `<figure><img src="/shot/${i}.png" alt=""><figcaption>${esc(c.id)}</figcaption></figure>`).join('\n')}
</div></body></html>`;

fs.mkdirSync(opt.out, { recursive: true });
const browser = await chromium.launch();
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
console.log(JSON.stringify({ viewport: opt.viewport, cols: opt.cols, from: opt.from ? shown(opt.from) : null, cells: cells.map((c) => `${c.id} ${c.state}`), notes, files }, null, 2));
