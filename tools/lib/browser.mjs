// The QA tools' browser. Playwright's bundled Chromium is the one the shots are made with; if it is
// not installed (its cache was cleared, or `npx playwright install chromium` was never run), the
// tools fall back to the system's Google Chrome and say so once on stderr. Shots from the two differ
// by a few antialiased pixels, so a byte-for-byte comparison needs both sides shot by the same one.
// SO_BROWSER_CHANNEL=chrome (or msedge, chromium) picks the browser outright.
//
// However many tools are started at once, only two browsers run on this machine; the others wait for
// a turn (SO_BROWSER_SLOTS changes the number, 0 lifts the limit). tools/cloud.py runs the same tools on Modal.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const SLOTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out', 'slots');

/** Waits for a free slot; resolves to the function that frees it. A slot whose process is gone is free. */
async function takeSlot() {
  const n = Number(process.env.SO_BROWSER_SLOTS ?? 2);
  if (!(n > 0) || process.platform === 'linux') return () => {};
  fs.mkdirSync(SLOTS, { recursive: true });
  for (let told = false; ; ) {
    for (let i = 0; i < n; i++) {
      const file = path.join(SLOTS, String(i));
      try {
        fs.writeFileSync(file, String(process.pid), { flag: 'wx' });
        const free = () => { try { if (fs.readFileSync(file, 'utf8') === String(process.pid)) fs.unlinkSync(file); } catch { /* already free */ } };
        process.once('exit', free);
        return free;
      } catch (e) {
        if (e.code !== 'EEXIST') throw e;
        let pid = 0;
        try { pid = Number(fs.readFileSync(file, 'utf8')); } catch { continue; }
        if (!pid) continue;   // being written
        try { process.kill(pid, 0); } catch { try { fs.unlinkSync(file); } catch { /* another process was quicker */ } }
      }
    }
    if (!told) { told = true; console.error(`note: ${n} browsers are already running here; waiting for a turn`); }
    await new Promise((r) => setTimeout(r, 400 + Math.random() * 400));
  }
}

let said = false;
async function launch(options) {
  const channel = process.env.SO_BROWSER_CHANNEL;
  if (channel && channel !== 'bundled') return chromium.launch({ ...options, channel });
  try {
    return await chromium.launch(options);
  } catch (err) {
    if (!/Executable doesn't exist/.test(String(err && err.message))) throw err;
    if (!said) {
      said = true;
      console.error('note: Playwright\'s Chromium is not installed; using the system Chrome (restore it with: cd tools && npx playwright install chromium)');
    }
    return chromium.launch({ ...options, channel: 'chrome' });
  }
}

export async function launchChromium(options = {}) {
  const free = await takeSlot();
  try {
    const browser = await launch(options);
    browser.once('disconnected', free);
    return browser;
  } catch (err) {
    free();
    throw err;
  }
}
