// How the QA tools (shot.mjs, check.mjs, stepper-check.mjs, measure-figures.mjs) report by default:
// the full report goes to a file of its own, and stdout gets one summary line (ok or NOT OK, the
// counts, the report's path), then, only when something is wrong, a few lines naming what failed.
// With --json a tool prints its full report on stdout instead and writes no file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** tools/out/ of this checkout: where reports go unless a tool's --out says otherwise. */
export const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out');

/** A path as the reader can use it: relative to the working directory when inside it, else absolute. */
export function shown(file) {
  const r = path.relative(process.cwd(), file);
  return r && !r.startsWith('..') && !path.isAbsolute(r) ? r : path.resolve(file);
}

/**
 * Writes `text` to a new file <dir>/<base>-<YYYYMMDD-HHMMSS>-<pid>.<ext> and returns its path. The
 * process id keeps runs that end in the same second apart, and the file is created exclusively, so
 * a run never overwrites another run's report.
 */
export function writeReport(dir, base, ext, text) {
  fs.mkdirSync(dir, { recursive: true });
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${process.pid}`;
  const name = base.replace(/[^\w.-]+/g, '_');
  for (let k = 0; ; k++) {
    const file = path.join(dir, `${name}-${stamp}${k ? `-${k}` : ''}.${ext}`);
    try {
      fs.writeFileSync(file, text, { flag: 'wx' });
      return file;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
    }
  }
}

/** Prints the summary: the head line, then each detail line indented, at most `max` of them. */
export function printSummary(head, details = [], max = 20) {
  const list = details.length > max ? [...details.slice(0, max), `and ${details.length - max} more`] : details;
  console.log([head, ...list.map((l) => `  ${l}`)].join('\n'));
}

/** The first line of a message, trimmed. */
export const firstLine = (s) => String(s ?? '').split('\n')[0].trim();
