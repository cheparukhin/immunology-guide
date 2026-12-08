// Focus kit dev page (_focus-kit.html): mounts one working figure per kit feature on the dev ctx,
// draws the kit sheet, then audits every Focus svg on the page except the panel that is meant to
// fail, and prints the result. window.__fkKit = { report, fail, audit } for tools.
import * as F from '../index.js';
import { devContext } from './ctx.js';
import * as demos from './demos.js';
import { drawSheet } from './kit-sheet.js';

const MOUNT = {
  'd-stage': demos.demoStage, 'd-fallback': demos.demoFallback, 'd-readouts': demos.demoReadouts,
  'd-labels': demos.demoLabels, 'd-names': demos.demoNames, 'd-names2': demos.demoNames2, 'd-loupe': demos.demoLoupe,
  'd-motion': demos.demoMotion, 'd-audit': demos.demoAudit,
};

/** the page audit: every Focus svg except the deliberate-fault panel, merged into one report */
function pageAudit() {
  const keys = ['small', 'overlaps', 'offStage', 'crossings', 'throughText', 'onArt', 'haloOnArt', 'domains'];
  const rep = { texts: 0, min: Infinity, ok: true, ...Object.fromEntries(keys.map((k) => [k, []])) };
  for (const svg of document.querySelectorAll('svg.fk-svg')) {
    if (svg.closest('[data-fk-expect="fail"]')) continue;
    const r = F.audit(svg);
    const where = svg.closest('figure')?.id || svg.dataset.fkIds;
    rep.texts += r.texts;
    if (r.min != null) rep.min = Math.min(rep.min, r.min);
    rep.ok = rep.ok && r.ok;
    for (const k of keys) for (const x of r[k]) rep[k].push(k === 'domains' ? x : `${where}: ${x}`);
  }
  if (rep.min === Infinity) rep.min = null;
  rep.domains = rep.domains.length;
  return rep;
}

async function boot() {
  // ?pads tints every name hit pad, to see what each entity answers for
  if (new URLSearchParams(location.search).has('pads')) {
    const st = document.createElement('style');
    st.textContent = '.fk-hitpad { fill: rgba(200, 40, 40, 0.16) !important; stroke: rgba(200, 40, 40, 0.6) !important; stroke-width: 0.5px !important; }';
    document.head.append(st);
  }
  const figs = [...document.querySelectorAll('figure[data-fk-demo]')];
  await Promise.all(figs.map(async (fig) => {
    const ctx = await devContext(fig);
    try { await MOUNT[fig.dataset.fkDemo](fig, ctx); } catch (e) { console.error(`[dev ${fig.id}] failed`, e); }
  }));
  await drawSheet(document.getElementById('sheet'));
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const report = pageAudit();
  const fail = F.audit(document.querySelector('[data-fk-expect="fail"] svg.fk-svg'));
  document.getElementById('audit').textContent = `Page audit (every panel but the deliberate faults): ${JSON.stringify(report, null, 1)}`;
  window.__fkKit = { report, fail, audit: pageAudit };
  document.documentElement.dataset.ready = '1';
}
boot();
