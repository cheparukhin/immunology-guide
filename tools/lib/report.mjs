// How the QA tools (shot.mjs, check.mjs, stepper-check.mjs, measure-figures.mjs) report by default:
// the full report goes to a file of its own, and stdout gets one summary line (ok or NOT OK, the
// counts, the report's path), then, only when something is wrong, a few lines naming what failed.
// With --json a tool prints its full report on stdout instead and writes no file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** tools/out/reports/ of this checkout: where reports go (shot.mjs: its --out directory, when given). */
export const REPORTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out', 'reports');

/** A path as the reader can use it: relative to the working directory when inside it, else absolute. */
export function shown(file) {
  const r = path.relative(process.cwd(), file);
  return r && !r.startsWith('..') && !path.isAbsolute(r) ? r : path.resolve(file);
}

/**
 * Writes `text` to a new file <dir>/<base>-<YYYYMMDD-HHMMSS>-<pid>.<ext>, named with the time it is
 * created, and returns its path. The process id keeps runs apart that write in the same second, and
 * the file is created exclusively, so a run never overwrites another run's report.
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

/**
 * A report written as the run goes: the file is created at once, as writeReport creates it, and each
 * line is appended when it comes, so a run stopped part-way leaves the lines up to that point.
 * Returns { file, add(line) }.
 */
export function reportLog(dir, base, ext) {
  const file = writeReport(dir, base, ext, '');
  return { file, add: (line) => fs.appendFileSync(file, `${line}\n`) };
}

/** Prints the summary: the head line, then each detail line indented, at most `max` of them. */
export function printSummary(head, details = [], max = 20) {
  const list = details.length > max ? [...details.slice(0, max), `and ${details.length - max} more`] : details;
  console.log([head, ...list.map((l) => `  ${l}`)].join('\n'));
}

/** The first line of a message, trimmed. */
export const firstLine = (s) => String(s ?? '').split('\n')[0].trim();
