// The QA tools' browser. Playwright's bundled Chromium is the one the shots are made with; if it is
// not installed (its cache was cleared, or `npx playwright install chromium` was never run), the
// tools fall back to the system's Google Chrome and say so once on stderr. Shots from the two differ
// by a few antialiased pixels, so a byte-for-byte comparison needs both sides shot by the same one.
// SO_BROWSER_CHANNEL=chrome (or msedge, chromium) picks the browser outright.
import { chromium } from 'playwright';

let said = false;
export async function launchChromium(options = {}) {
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
