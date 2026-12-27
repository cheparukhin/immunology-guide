#!/usr/bin/env node
// Where a figure's mount spends its time. Each figure is mounted alone on a fresh page, its modules already
// fetched, on a throttled CPU; the times are medians of several mounts without the profiler, the table comes
// from one more mount with it (V8's sampling profiler, through CDP).
//
//   node tools/profile-mount.mjs ch05-kill
//   node tools/profile-mount.mjs ch05-kill ch08-tail --viewport mobile --runs 5 --top 25
//   node tools/profile-mount.mjs ch05-kill --against <dir>     the same with the files under <dir> laid over the site
//
// Options: --viewport desktop|tablet|mobile|WxH (default desktop), --throttle N (4), --runs N (3), --top N (15:
// functions listed), --in <file part> (the table lists only functions of such files), --against <dir>,
// --out <dir> (also saves <id>-<viewport>.cpuprofile, which Chrome's DevTools open), --json (the numbers alone).
//
// Exit code 1 if a figure is not found or does not mount.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChromium } from './lib/browser.mjs';
import { startServer, parseViewport } from './lib/server.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const take = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv.splice(i, 2)[1]; };
const asJson = argv.includes('--json') && !!argv.splice(argv.indexOf('--json'), 1);
const vp = parseViewport(take('--viewport', 'desktop'));
const THROTTLE = Number(take('--throttle', 4)), RUNS = Number(take('--runs', 3)), TOP = Number(take('--top', 15));
const ONLY = take('--in', ''), OUT = take('--out', null), AGAINST = take('--against', null);
const ids = argv.filter((a) => !a.startsWith('-'));
if (!ids.length) { console.error('Usage: node tools/profile-mount.mjs <figure id>… [--viewport desktop] [--throttle 4] [--runs 3] [--top 15] [--in <file>] [--against <dir>] [--out <dir>] [--json]'); process.exit(2); }

const holder = (id) => fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && !f.startsWith('_preview')).sort((a, b) => a.startsWith('_') - b.startsWith('_'))
  .find((f) => fs.readFileSync(path.join(ROOT, f), 'utf8').includes(`data-figure="${id}"`));
const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const n0 = (v) => Math.round(v).toLocaleString('en-US');

const servers = [await startServer(ROOT), ...(AGAINST ? [await startServer(ROOT, { over: path.resolve(AGAINST) })] : [])];
const browser = await launchChromium();

// one mount of a figure on a fresh page
async function mount(server, file, id, { profile = false, still = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, deviceScaleFactor: vp.isMobile ? 2 : 1, reducedMotion: still ? 'reduce' : 'no-preference' });
  try {
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
    await page.addInitScript(() => {
      // no figure mounts by itself: the loader's observers do not see the figures until the one asked for is mounted
      const IO = window.IntersectionObserver;
      window.__prof = { go: false, long: [] };
      window.IntersectionObserver = class extends IO { observe(e) { if (window.__prof.go || !e.matches?.('figure.fig')) super.observe(e); } };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__prof.long.push(e.duration); }).observe({ type: 'longtask' });
    });
    await page.goto(server.url + file, { waitUntil: 'load' });
    await page.evaluate(async (fid) => {
      const at = (p) => new URL(p, location.href).href;
      await Promise.all([`assets/js/figures/${fid}.js`, 'assets/vendor/gsap/index.js', 'assets/js/ui/controls.js', 'assets/js/ui/stepper.js'].map((p) => import(at(p))));
      await Promise.all(['600 15px Jost', '450 13px Jost', '500 40px Jost'].map((f) => document.fonts.load(f)));
      await document.fonts.ready;
      document.querySelector(`figure[data-figure="${fid}"]`).scrollIntoView({ block: 'center', behavior: 'instant' });
    }, id);
    await page.waitForTimeout(300);
    await cdp.send('Performance.enable');
    if (profile) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 250 }); }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
    await page.waitForTimeout(200);
    const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
    const m0 = await metrics();
    if (profile) await cdp.send('Profiler.start');
    const r = await page.evaluate(async (fid) => {
      const { mount: go } = await import(new URL('assets/js/ui/figures.js', location.href).href), fig = document.querySelector(`figure[data-figure="${fid}"]`);
      window.__prof.long.length = 0; window.__prof.go = true;
      await go(fig);
      const rec = window.__so.figure(fid), all = [...fig.querySelectorAll('.fig__stage *')], tags = {};
      for (const e of all) tags[e.localName] = (tags[e.localName] || 0) + 1;
      return { status: rec.status, error: rec.error, ms: rec.mountMs, nodes: all.length, tags };
    }, id);
    const prof = profile ? (await cdp.send('Profiler.stop')).profile : null;
    const m1 = await metrics();
    if (r.status !== 'mounted') throw new Error(`${id} did not mount: ${String(r.error).split('\n')[0]}`);
    await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 1000)))));
    const long = await page.evaluate(() => Math.max(0, ...window.__prof.long)), m2 = await metrics();
    const d = (k, a, b) => (b[k] - a[k]) * 1000;
    // the drawing written out, each element's attributes in alphabetical order, once the kit's idle work is done
    if (still) await page.waitForTimeout(1500);
    const html = still ? await page.evaluate((fid) => {
      const out = (n) => (n.nodeType === 3 ? n.data : n.nodeType !== 1 ? '' : `<${[n.localName, ...[...n.attributes].map((a) => `${a.name}="${a.value}"`).sort()].join(' ')}>${[...n.childNodes].map(out).join('')}</>`);
      return out(document.querySelector(`figure[data-figure="${fid}"] .fig__stage`));
    }, id) : null;
    return { ...r, long, prof, html, layouts: m1.LayoutCount - m0.LayoutCount, styles: m1.RecalcStyleCount - m0.RecalcStyleCount,
      layoutMs: d('LayoutDuration', m0, m1), styleMs: d('RecalcStyleDuration', m0, m1), busyMs: d('TaskDuration', m0, m2) };
  } finally { await ctx.close(); }
}

// self and total time by function and by file; what has no file is the browser's own (setAttribute, getBBox), listed with its callers
function read(profile) {
  const by = new Map(profile.nodes.map((n) => [n.id, { ...n, self: 0 }])), up = new Map();
  for (const n of profile.nodes) for (const c of n.children || []) up.set(c, n.id);
  profile.samples.forEach((s, i) => { by.get(s).self += (profile.timeDeltas[i + 1] ?? 0) / 1000; });
  const fns = new Map(), files = new Map();
  const src = (n) => { const u = n.callFrame.url; return u ? u.replace(/^https?:\/\/[^/]+\//, '').replace(/^assets\/js\//, '') : ''; };
  const key = (n) => `${n.callFrame.functionName || '(anonymous)'}\t${src(n) ? `${src(n)}:${n.callFrame.lineNumber + 1}` : ''}`;
  for (const n of by.values()) {
    if (!n.self || n.callFrame.functionName === '(idle)') continue;
    const chain = []; for (let i = n.id; i; i = up.get(i)) chain.push(by.get(i));
    const own = chain.find((c) => src(c)), f = src(n) || (own ? `browser, for ${src(own)}` : n.callFrame.functionName);
    files.set(f, (files.get(f) || 0) + n.self);
    const seen = new Set();
    chain.forEach((c, i) => {
      const k = key(c); if (seen.has(k)) return; seen.add(k);
      const o = fns.get(k) || { self: 0, total: 0, from: new Map() }; fns.set(k, o);
      o.total += n.self; if (!i) o.self += n.self;
      if (!i && !src(c) && own) o.from.set(key(own), (o.from.get(key(own)) || 0) + n.self);
    });
  }
  return { files: [...files].sort((a, b) => b[1] - a[1]), fns: [...fns].map(([k, v]) => ({ name: k.split('\t')[0], where: k.split('\t')[1], ...v })) };
}

let bad = 0;
const all = [];
for (const id of ids) {
  const file = holder(id);
  if (!file) { console.error(`no page holds data-figure="${id}"`); bad = 1; continue; }
  try {
    const got = servers.map(() => []);
    for (let r = 0; r < RUNS; r++) for (let s = 0; s < servers.length; s++) got[s].push(await mount(servers[s], file, id));
    const sum = got.map((g) => { const m = (k) => Math.round(median(g.map((x) => x[k]))); return { mountMs: m('ms'), runs: g.map((x) => Math.round(x.long)), longest: m('long'), styleMs: m('styleMs'), layoutMs: m('layoutMs'), styles: m('styles'), layouts: m('layouts'), busyMs: m('busyMs'), nodes: g[0].nodes, tags: g[0].tags }; });
    const row = { id, file, viewport: vp.name, throttle: THROTTLE, ...sum[0] };
    if (servers.length > 1) {
      const [a, b] = [await mount(servers[0], file, id, { still: true }), await mount(servers[1], file, id, { still: true })].map((x) => x.html);
      let i = 0; while (i < a.length && a[i] === b[i]) i++;
      row.against = { ...sum[1], sameMarkup: a === b, ...(a === b ? {} : { differs: [a.slice(Math.max(0, i - 80), i + 80), b.slice(Math.max(0, i - 80), i + 80)] }) };
    }
    all.push(row);
    if (asJson) continue;
    const line = (o) => `longest task ${n0(o.longest)} ms (${o.runs.join(', ')}) · mount ${n0(o.mountMs)} ms · main thread busy ${n0(o.busyMs)} ms, a second after it included · style ${n0(o.styleMs)} ms (${o.styles}×), layout ${n0(o.layoutMs)} ms (${o.layouts}×) · ${n0(o.nodes)} nodes`;
    console.log(`\n${id} · ${file} · ${vp.name} · ${THROTTLE}× slower CPU`);
    if (row.against) { console.log(`  now      ${line(row)}\n  against  ${line(row.against)}\n  markup, still: ${row.against.sameMarkup ? 'the same' : `differs:\n    now      …${row.against.differs[0]}\n    against  …${row.against.differs[1]}`}`); } else console.log(`  ${line(row)}`);
    if (!TOP) continue;
    const p = await mount(servers[0], file, id, { profile: true }), t = read(p.prof);
    if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, `${id}-${vp.name}.cpuprofile`), JSON.stringify(p.prof)); }
    console.log(`  nodes    ${Object.entries(row.tags).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => `${k} ${n0(v)}`).join(', ')}`);
    console.log(`  by file  ${t.files.filter(([, v]) => v >= 5).slice(0, 12).map(([k, v]) => `${k} ${n0(v)}`).join(' · ')}   (self ms, mount ${n0(p.ms)} ms under the profiler)`);
    console.log(`  ${'self'.padStart(6)} ${'total'.padStart(6)}  function`);
    for (const f of t.fns.filter((x) => x.self >= 1 && (!ONLY || x.where.includes(ONLY) || [...x.from.keys()].some((k) => k.includes(ONLY)))).sort((a, b) => b.self - a.self).slice(0, TOP)) {
      const from = [...f.from].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k.replace('\t', ' ')} ${n0(v)}`).join(', ');
      console.log(`  ${n0(f.self).padStart(6)} ${n0(f.total).padStart(6)}  ${f.name}  ${f.where || (from && `← ${from}`)}`);
    }
  } catch (e) { console.error(`${id}: ${String(e.message || e).split('\n')[0]}`); bad = 1; }
}
if (asJson) console.log(JSON.stringify(all, null, 1));
await browser.close();
for (const s of servers) await s.close();
process.exit(bad);
