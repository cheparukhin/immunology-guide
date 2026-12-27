// Focus kit dev page · the kit sheet: every glyph, cell, molecule, mark and readout, drawn at
// 1 user unit = 1 CSS px on the Focus plate, with the options the calls take. Panels are fixed
// width; on a narrow screen each one scrolls sideways inside its frame, so the type stays at size.
import * as F from '../index.js';

const { el, g, INK, ROLE, tone, ramp, membraneTone, SYN } = F;
let main = null;
let n = 0;

function panel(title, sub, w, h) {
  const h2 = document.createElement('h3');
  h2.className = 'fk-dev-h';
  h2.innerHTML = `${title}<span>${sub}</span>`;
  main.append(h2);
  const wrapEl = document.createElement('div');
  wrapEl.className = 'fk-dev-scroll';
  const plate = document.createElement('div');
  plate.className = 'fk-plate';
  plate.style.width = w + 'px';
  wrapEl.append(plate);
  main.append(wrapEl);
  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: w, height: h, class: 'fk-svg' }, plate);
  svg.dataset.fkIds = `kit-${++n}`;
  return svg;
}
const cap = (p, x, y, s, anchor = 'middle') => F.text(p, x, y, s, 'fk-ctx', { anchor, fill: INK.type3 });
const hexLabel = (p, x, y, s) => F.text(p, x, y, s, 'fk-ctx', { anchor: 'middle', fill: INK.type2 });

/** draw every sheet panel into `into` */
export async function drawSheet(into) {
  main = into;
  await F.fontsReady();
  // ================================================================== tokens
  {
    const dy = (Math.ceil(Object.keys(ROLE).length / 20) - 1) * 64;   // ROLE rows beyond the first
    const svg = panel('Tokens', 'INK · ROLE · tone(entity, emph) · ramp()', 1152, 590 + dy);
    F.caps(svg, 24, 30, 'INK: stock and shared inks');
    Object.entries(INK).filter(([k]) => k !== 'white').forEach(([k, v], i) => {
      const x = 24 + i * 102;
      el('rect', { x, y: 44, width: 84, height: 30, fill: v, stroke: INK.frame }, svg);
      hexLabel(svg, x + 42, 92, k); cap(svg, x + 42, 108, v);
    });
    F.caps(svg, 24, 146, 'ROLE: molecular roles (solid with its line)');
    Object.entries(ROLE).forEach(([k, R], i) => {
      const x = 24 + (i % 20) * 56, y = Math.floor(i / 20) * 64;
      F.solid(svg, F.rrect(x + 22, 178 + y, 34, 30, 8), k, { size: 30, line: true });
      hexLabel(svg, x + 22, 214 + y, k);
    });
    F.caps(svg, 24, 254 + dy, 'tone(entity): subject · context · faint, then ramp() wash · body · mid · rim');
    const ents = ['cd8', 'cd4', 'treg', 'thymocyte', 'cancer', 'healthy', 'tam', 'macrophage', 'mdsc', 'dc', 'fibroblast', 'endothelium', 'rbc'];
    ents.forEach((e, i) => {
      const x = 24 + i * 86 + 40;
      hexLabel(svg, x, 282 + dy, e);
      F.text(svg, x, 302 + dy, 'Name', 'fk-name', { anchor: 'middle', fill: tone(e).text });
      ['subject', 'context', 'faint'].forEach((emph, j) => {
        const t = tone(e, emph), y = 342 + dy + j * 60;
        F.cellBody(svg, F.circleD(x, y, 24), t, { size: 48, lw: 2.2 });
        F.solid(svg, F.circleD(x + 3, y + 2, 13), { lit: t.nuc, sh: t.nucSh }, { size: 26 });
      });
      Object.values(ramp(e)).forEach((c, k) => el('rect', { x: x - 34 + k * 17, y: 504 + dy, width: 17, height: 16, fill: c }, svg));
    });
    cap(svg, 24, 556 + dy, 'Rows: subject (deep, saturated; its name in tone.text, at least 5.5:1 on the plate), context (the nucleus 0.2 lighter in OKLab), faint (0.3).', 'start');
  }

  // ================================================================== grammar
  {
    const svg = panel('Grammar', 'solid · dot · igDomain · loop · helix · membrane · membranePath · cellBody · contact', 1152, 300);
    F.solid(svg, F.circleD(70, 90, 44), tone('cancer'), { size: 88, line: true, lw: 1.6 });
    F.solid(svg, F.rrect(180, 90, 70, 70, 16), 'self', { size: 70, line: true });
    F.solid(svg, F.blobD(290, 90, (t) => 40 * (1 + 0.12 * Math.sin(5 * t))), 'pay', { size: 80 });
    F.dot(svg, 360, 90, 12, 'hot'); F.dot(svg, 392, 90, 8, 'ink'); F.dot(svg, 416, 90, 5, 'none');
    cap(svg, 70, 160, 'solid(): circle'); cap(svg, 180, 160, 'rrect'); cap(svg, 290, 160, 'blobD'); cap(svg, 388, 160, 'dot()');
    F.igDomain(svg, { cx: 480, cy: 90, w: 44, h: 72, role: 'tint', label: 'Vα' });
    F.igDomain(svg, { cx: 530, cy: 90, w: 44, h: 72, role: 'ink', label: 'Cβ' });
    F.igDomain(svg, { cx: 580, cy: 90, w: 44, h: 72, role: 'drug', label: 'CH1' });
    F.igDomain(svg, { cx: 630, cy: 90, w: 44, h: 72, role: 'self', label: 'α3' });
    F.igDomain(svg, { cx: 690, cy: 90, w: 26, h: 42, role: 'pdl1', rot: 30 });
    cap(svg, 580, 160, 'igDomain()'); cap(svg, 580, 176, 'names when ≥ 30 px wide');
    for (const [x, ch] of [[760, 'tint'], [790, 'ink']]) F.loop(svg, F.loopPath(x, 60, 7, 30, 1, 5), 3, ch);
    cap(svg, 776, 160, 'loop()');
    F.helix(svg, 830, 950, 70, 20, { role: 'self' });
    F.helix(svg, 830, 950, 110, 20, { role: 'self', outline: true });
    cap(svg, 890, 160, 'helix(), outline');
    F.contact(svg, 990, 80, 5); F.contact(svg, 1012, 80, 5);
    F.chain(svg, 1040, 50, 1040, 120, ROLE.ink.lit, 3.2);
    cap(svg, 1010, 160, 'contact() · chain()');
    F.membrane(svg, 24, 250, 220, 52, membraneTone('cd8'));
    F.membrane(svg, 280, 480, 220, 26, membraneTone('healthy'));
    F.membrane(svg, 510, 710, 220, 12, membraneTone('cancer', 'context'));
    F.membranePath(svg, F.spline([[745, 238], [800, 232], [840, 190], [890, 190], [930, 232], [990, 238]]), 18, membraneTone('dc'));
    cap(svg, 137, 270, 'membrane(): the ribbon'); cap(svg, 380, 256, "'bands' from 16"); cap(svg, 610, 250, "'line', context"); cap(svg, 868, 270, 'membranePath(pts)');
    F.cellBody(svg, F.circleD(1040, 210, 34), tone('thymocyte'), { size: 68, lw: 4 });
    F.cellBody(svg, F.circleD(1100, 210, 18), tone('cd8'), { size: 36, lw: 2 });
    cap(svg, 1066, 270, 'cellBody(): cased, single');
  }

  // ================================================================== molecules at s = 10 px/nm
  const band = (svg, w, h, face, s, top = 'cd8', bottom = 'cancer') => { const c = F.contactGround(svg, { box: [0, 0, w, h], s, top, bottom, face }); return { yt: c.yTf, yb: c.yBf }; };
  {
    const s = 10, W = 1152, H = 470;
    const svg = panel('Molecules', `in a cleft of SYN.gap = ${SYN.gap} nm, s = 10 px/nm: every pair meets`, W, H);
    const { yt, yb } = band(svg, W, H, 121, s);
    const back = g(svg), front = g(svg), L = g(svg);
    // PD-1 on PD-L1
    const p1 = F.pd1(front, { x: 100, y: yt, s, dir: 1 });
    const l1 = F.pdl1(front, { x: 100, y: yb, s, dir: -1 });
    F.contact(front, p1.at.face[0] - 6, p1.at.face[1], 3.2); F.contact(front, p1.at.face[0] + 6, p1.at.face[1], 3.2);
    // TCR with CD3 on MHC I carrying a neoantigen; CD8 on alpha3
    const m1 = F.mhc1(front, { x: 370, y: yb, s, dir: -1, peptide: 'neo' });
    const t1 = F.tcr(front, { x: 370, y: yt, s, dir: 1 });
    const c8 = F.cd8(back, { beside: m1, y: yt, s, dir: 1 });
    // PD-1 capped by a drug IgG; PD-L1 left with nothing to bind
    const p2 = F.pd1(front, { x: 610, y: yt, s, dir: 1 });
    const ab = F.igg(front, { tip: p2.at.face, s, fab1: -20, fab2: 105, fc: 215 });
    const l2 = F.pdl1(front, { x: 720, y: yb, s, dir: -1, emph: 'context' });
    // TCR on MHC II with CD4 on beta2
    const m2 = F.mhc2(front, { x: 900, y: yb, s, dir: -1, peptide: 'foreign' });
    const t2 = F.tcr(front, { x: 900, y: yt, s, dir: 1, cd3: false });
    const c4 = F.cd4(back, { beside: m2, y: yt, s, dir: 1 });
    F.caps(L, 20, 30, 'Killer T cell', { fill: ROLE.ink.text });
    F.caps(L, 20, H - 18, 'Cancer cell', { fill: ROLE.plum.text });
    F.label(L, { x: 20, y: 62, name: 'PD-1', gloss: 'pd1()', fill: ROLE.ink.text, to: p1.at.side });
    F.label(L, { x: 20, y: 404, name: 'PD-L1', gloss: 'pdl1()', fill: ROLE.pdl1.text, to: l1.at.side });
    F.label(L, { x: 250, y: 56, name: 'CD8', gloss: 'cd8({ beside })', fill: ROLE.ink.text, anchor: 'end', to: c8.at.stalk });
    F.label(L, { x: 420, y: 56, name: 'T-cell receptor', gloss: 'tcr(): αβ with CD3', fill: ROLE.ink.text, to: t1.at.beta });
    F.label(L, { x: 230, y: 412, name: 'Neoantigen on MHC class I', gloss: "mhc1({ peptide: 'neo' })", fill: ROLE.hot.text, to: m1.at.top });
    F.label(L, { x: 500, y: 412, name: 'Drug IgG on PD-1', gloss: "igg({ tip: pd1.at.face })", fill: ROLE.drug.text, to: ab.at.fc });
    F.label(L, { x: 730, y: 412, name: 'PD-L1, unbound', gloss: "emph: 'context'", fill: ROLE.pdl1.text, to: l2.at.side });
    F.label(L, { x: 990, y: 56, name: 'CD4 on β2', gloss: 'cd4({ beside: mhc2 })', fill: ROLE.ink.text, to: c4.at.mid });
    F.label(L, { x: 950, y: 412, name: 'MHC class II', gloss: "mhc2({ peptide: 'foreign' })", to: m2.at.b2 });
    void t2;
  }
  {
    const s = 17.6, W = 1152, H = 470;
    const svg = panel('Molecules, loupe scale', "s = 17.6 px/nm: domain names appear (labels: 'auto'); tcr({ lift }) loosens the fit", W, H);
    const { yt, yb } = band(svg, W, H, 75, s, 'thymocyte', 'healthy');
    const front = g(svg);
    const m1 = F.mhc1(front, { x: 300, y: yb, s, dir: -1, peptide: 'self' });
    const t1 = F.tcr(front, { x: 300, y: yt, s, dir: 1, cd3: false, lift: 0.9 });
    F.cd8(front, { beside: m1, y: yt, s, dir: 1 });
    for (const q of [t1.at.loops[2], t1.at.loops[4]]) F.contact(front, q[0], q[1] + 5, 4.2);
    const m2 = F.mhc2(front, { x: 800, y: yb, s, dir: -1, peptide: 'foreign' });
    const t2 = F.tcr(front, { x: 800, y: yt, s, dir: 1, cd3: false });
    F.cd4(front, { beside: m2, y: yt, s, dir: 1 });
    for (const q of t2.at.loops) F.contact(front, q[0], q[1] + 2, 4.2);
    const L = g(svg);
    F.label(L, { x: 430, y: 150, name: 'A loose fit', gloss: ['tcr({ lift: 0.9 }): two contacts'], to: [t1.at.loops[4][0] + 3, t1.at.loops[4][1] + 5] });
    F.label(L, { x: 660, y: 310, name: 'A tight fit', gloss: ['every loop on the peptide'], anchor: 'end', to: [t2.at.loops[0][0] - 3, t2.at.loops[0][1] + 2] });
  }

  // ================================================================== cells
  {
    const svg = panel('Cells', 'each returns { edge(deg, out), at }; pins from marks.js', 1152, 600);
    const row1 = 90, row2 = 270, row3 = 470;
    const k1 = F.killerT(svg, { x: 60, y: row1, r: 18 });
    const k2 = F.killerT(svg, { x: 110, y: row1, r: 18, emph: 'context' });
    cap(svg, 85, row1 + 46, 'killerT() subject, context');
    for (const a of [-60, 0, 60]) { const [x, y, nrm] = k1.edge(a, 13); F.yPin(svg, { x, y, ang: nrm, size: 7 }); }
    F.regT(svg, { x: 190, y: row1, r: 16 });
    cap(svg, 190, row1 + 46, 'regT()');
    F.thymocyte(svg, { x: 290, y: row1, r: 34, lineage: 'dp', pins: [150, 180, 210, 240, 120, 300, 330, 0, 30, 60, 90, 270] });
    F.thymocyte(svg, { x: 390, y: row1, r: 26, lineage: 'cd8' });
    F.thymocyte(svg, { x: 460, y: row1, r: 26, lineage: 'cd4' });
    F.thymocyte(svg, { x: 530, y: row1, r: 26, lineage: 'cd4', state: 'dying' });
    F.thymocyte(svg, { x: 590, y: row1, r: 16, lineage: 'dp', emph: 'faint' });
    cap(svg, 440, row1 + 64, "thymocyte(): 'dp' with pins, 'cd8', 'cd4', dying, faint");
    const ca = F.cancerCell(svg, { x: 700, y: row1, r: 36, seed: 3 });
    for (const a of [-40, -10, 20, 50]) { const [x, y, nrm] = ca.edge(a); F.pdl1Pin(svg, { x, y, ang: nrm }); }
    F.cancerCell(svg, { x: 790, y: row1, r: 36, seed: 5, emph: 'context' });
    F.cancerCell(svg, { x: 880, y: row1, r: 36, seed: 7, state: 'apoptotic' });
    F.cancerCell(svg, { x: 970, y: row1, r: 36, seed: 9, emph: 'faint' });
    cap(svg, 835, row1 + 64, "cancerCell(): with pdl1Pin, context, 'apoptotic', faint");
    const kt = F.killerT(svg, { x: 1080, y: row1, r: 18 });
    for (const a of [150, 200, 250]) { const [x, y, nrm] = kt.edge(a); F.pd1Pin(svg, { x, y, ang: nrm }); }
    cap(svg, 1080, row1 + 64, 'pd1Pin()');

    F.tam(svg, { x: 70, y: row2, r: 34, seed: 2 });
    F.macrophage(svg, { x: 170, y: row2, r: 34, engulfed: true });
    cap(svg, 120, row2 + 64, 'tam() · macrophage({ engulfed })');
    F.mdsc(svg, { x: 260, y: row2, r: 18 }); F.mdsc(svg, { x: 310, y: row2, r: 18, emph: 'subject' });
    cap(svg, 285, row2 + 64, 'mdsc()');
    F.dendritic(svg, { x: 400, y: row2, r: 16 }); F.dendritic(svg, { x: 480, y: row2, r: 16, emph: 'subject', seed: 5 });
    cap(svg, 440, row2 + 64, 'dendritic()');
    F.fibroblast(svg, { x: 580, y: row2 - 14, len: 70, w: 14, ang: -15 });
    F.fibroblast(svg, { x: 580, y: row2 + 22, len: 70, w: 14, ang: 10, emph: 'subject' });
    cap(svg, 580, row2 + 64, 'fibroblast()');
    F.vessel(svg, { x: 740, y: row2, rx: 50, ry: 38 });
    cap(svg, 740, row2 + 64, 'vessel()');
    F.collagen(svg, { x0: 870, y0: row2 - 40, x1: 870, y1: row2 + 40, n: 4, gap: 9 });
    F.collagen(svg, { x0: 940, y0: row2 - 40, x1: 940, y1: row2 + 40, n: 5, gap: 10, dense: true });
    cap(svg, 905, row2 + 64, 'collagen() · dense');

    const ct = F.corticalEpi(svg, { x: 150, y: row3, r: 38, reach: 52 });
    F.thymocyte(svg, { ...(() => { const [x, y] = ct.edge(-20, 30); return { x, y }; })(), r: 26, pins: [150, 170, 190, 210, 230, 130, 250] });
    cap(svg, 160, row3 + 112, 'corticalEpi() holding a thymocyte');
    const mt = F.medullaryEpi(svg, { x: 470, y: row3, rx: 110, ry: 70, pins: [{ deg: -160 }, { deg: -130 }, { deg: -100 }, { deg: -70, role: 'hot' }, { deg: -20, role: 'hot' }, ...[10, 50, 90, 130, 170].map((deg) => ({ deg, len: 5, r: 2.6 }))] });
    F.label(svg, { x: 640, y: row3 - 92, name: 'insulin', gloss: 'mhcPin role hot', fill: ROLE.hot.text, to: mt.at.pins[3] });
    F.label(svg, { x: 300, y: row3 - 92, name: 'AIRE', gloss: 'dark marks on chromatin', anchor: 'end', to: mt.at.aire[0] });
    cap(svg, 470, row3 + 112, 'medullaryEpi({ aire, pins })');
    const tc = F.tcrPin(svg, { x: 760, y: row3, ang: -90 });
    F.mhcPin(svg, { x: 800, y: row3, ang: -90, len: 10, r: 4.5 }); F.mhcPin(svg, { x: 830, y: row3, ang: -90, len: 10, r: 4.5, role: 'hot' });
    F.pdl1Pin(svg, { x: 860, y: row3, ang: -90 }); F.pd1Pin(svg, { x: 890, y: row3, ang: -90 });
    F.yPin(svg, { x: 930, y: row3 - 18, ang: -90, size: 9 }); F.yPin(svg, { x: 965, y: row3 - 18, ang: -90, size: 9, variant: 'antibody' });
    el('line', { x1: 740, y1: row3, x2: 990, y2: row3, stroke: INK.lead }, svg);
    cap(svg, 865, row3 + 40, 'tcrPin · mhcPin · pdl1Pin · pd1Pin · yPin drug (dark stem), antibody');
    void tc;
  }

  // ================================================================== marks
  {
    const svg = panel('Signals and payload', 'chip · arrow · granule · perforin · granzyme · payload · ifng · tgfb', 1152, 200);
    F.chip(svg, { x: 28, y: 70, sign: 1 }); F.chip(svg, { x: 56, y: 70, sign: -1 }); F.chip(svg, { x: 84, y: 70, sign: -1, on: false }); F.chip(svg, { x: 112, y: 70, sign: 0, state: 'silent' });
    cap(svg, 70, 110, 'chip(): +, -, off, unsigned');
    F.arrow(svg, [[160, 70], [240, 70]]); F.arrow(svg, [[160, 90], [240, 90]], { color: ROLE.go.lit, w: 1.8, solidHead: true, head: 5 });
    cap(svg, 200, 110, 'arrow()');
    F.granule(svg, { x: 300, y: 60, r: 13 }); F.granule(svg, { x: 340, y: 84, r: 14, docked: true });
    el('line', { x1: 310, y1: 84, x2: 380, y2: 84, stroke: ROLE.tint.lit, 'stroke-width': 2 }, svg);
    cap(svg, 330, 110, 'granule(), docked');
    F.payload(svg, { x: 440, y: 30, s: 1 });
    cap(svg, 440, 130, 'payload(): perforin, granzymes');
    F.ifng(svg, { x: 540, y: 70 }); F.tgfb(svg, { x: 600, y: 70 });
    cap(svg, 570, 110, 'ifng() · tgfb()');
    F.label(svg, { x: 680, y: 60, name: 'Perforin', gloss: 'perforin(): a ring of them is a pore', fill: ROLE.pay.text });
    F.perforin(svg, { x: 920, y: 64, ang: 30 }); F.granzyme(svg, { x: 950, y: 64 });
  }

  // ================================================================== the drug sign
  {
    const svg = panel('The drug sign', 'ROLE.knot · KNOT · drugHinge: a drug antibody’s hinge drawn dark: the hinge strands of igg and adc, the linker of engager and engagerBridge, the stem of a yPin; a natural antibody’s is pale', 1152, 250);
    const yh = 86, s = 7, px = (f, vs) => `${vs.map((v) => f(v).toFixed(1)).join(' · ')} px`;
    F.igg(svg, { at: [60, yh], s, fab1: -36, fab2: 36, fc: 180, variant: 'antibody', labels: false });
    F.igg(svg, { at: [170, yh], s, fab1: -36, fab2: 36, fc: 180, labels: false });
    cap(svg, 60, 196, 'natural igg'); cap(svg, 170, 196, 'drug igg');
    F.adc(svg, { at: [290, yh], s, fab1: -36, fab2: 36, fc: 180, labels: false });
    cap(svg, 290, 196, 'adc()');
    F.engager(svg, { top: [410, 36], bot: [410, 166], s: 6.4 });
    cap(svg, 410, 196, 'engager()');
    cap(svg, 24, 226, `hinge strands, KNOT.strand at s 4, 7, 11, 16: ${px(F.KNOT.strand, [4, 7, 11, 16])}`, 'start');
    el('line', { x1: 490, y1: 24, x2: 490, y2: 232, stroke: INK.frame }, svg);
    let x = 524;
    for (const z of [5.2, 7, 9, 12]) {
      F.yPin(svg, { x, y: 84, ang: 90, size: z, variant: 'antibody' }); F.yPin(svg, { x: x + 10 + z * 2.2, y: 84, ang: 90, size: z });
      cap(svg, x + 5 + z * 1.1, 124, String(z));
      x += 40 + z * 4;
    }
    cap(svg, 648, 148, 'yPin: natural, drug, by size');
    cap(svg, 648, 226, 'a drug Y: the whole stem dark');
    el('line', { x1: 810, y1: 24, x2: 810, y2: 232, stroke: INK.frame }, svg);
    const t = F.killerT(svg, { x: 884, y: 84, r: 16 });
    for (const a of [-140, -60, 30, 130]) { const [ex, ey, nrm] = t.edge(a); const pin = F.pd1Pin(svg, { x: ex, y: ey, ang: nrm }); const [hx, hy] = F.polar(...pin.tip, 8 * 0.95, nrm); F.yPin(svg, { x: hx, y: hy, ang: nrm, size: 8 }); }
    cap(svg, 884, 148, 'Ys capping PD-1');
    const t2 = F.tCell(svg, { x: 1000, y: 84, r: 16, state: 'resting', granules: false });
    const cc = F.cancerCell(svg, { x: 1094, y: 86, r: 30, seed: 4 });
    F.engagerBridge(svg, { x1: t2.edge(0)[0] + 1, y1: 84, x2: cc.edge(180)[0] - 1, y2: 84, h: 7 });
    cap(svg, 1040, 148, 'engagerBridge()');
    cap(svg, 980, 226, `linker, KNOT.link at h 6, 8: ${px(F.KNOT.link, [6, 8])}`);
  }

  // ================================================================== chapter 5's signs, a clock, vessels along their length
  {
    const svg = panel('Exhaustion, division, verdicts', 'toxMark · tcf1Mark · lockMark · tCell dividing · verdictMark · clock · ifn1 · engagerBridge · vesselAlong', 1152, 220);
    const y = 92;
    const ex = F.tCell(svg, { x: 60, y, r: 24, state: 'exhausted', pd1: 8, seed: 3 });
    F.toxMark(svg, { x: ex.at.nucleus[0], y: ex.at.nucleus[1], r: 24 });
    const [lx, ly] = ex.edge(124.5, 9.5); F.lockMark(svg, { x: lx, y: ly, k: 6.5 });
    const st = F.tCell(svg, { x: 150, y, r: 24, state: 'resting', granules: false });
    F.toxMark(svg, { x: st.at.nucleus[0], y: st.at.nucleus[1], r: 24 }); F.tcf1Mark(svg, { x: st.at.nucleus[0], y: st.at.nucleus[1], r: 24 });
    cap(svg, 105, y + 58, 'TOX, padlock · TOX, TCF1');
    const dv = F.tCell(svg, { x: 290, y, r: 26, state: 'dividing', ang: -20 });
    for (const h of dv.at.halves) F.toxMark(svg, { x: h.nuc[0], y: h.nuc[1], r: h.r });
    cap(svg, 290, y + 58, "tCell({ state: 'dividing' })");
    ['yes', 'partial', 'no'].forEach((kind, i) => F.verdictMark(svg, { x: 410 + i * 30, y: y - 4, kind, s: 12 }));
    cap(svg, 440, y + 58, 'verdictMark()');
    F.clock(svg, { x: 500, y: y + 4, value: 'Day 35' });
    cap(svg, 545, y + 58, 'clock()');
    F.ifn1(svg, { x: 630, y: y - 4, r: 7 }); F.ifn1(svg, { x: 656, y: y + 4, r: 7, ang: 50, from: 'dc' });
    cap(svg, 643, y + 58, 'ifn1({ from })');
    const tc = F.tCell(svg, { x: 740, y: y - 26, r: 18, state: 'resting', granules: false });
    const cc = F.cancerCell(svg, { x: 740, y: y + 40, r: 30, seed: 4 });
    F.engagerBridge(svg, { x1: 740, y1: tc.edge(90)[1] + 1, x2: 740, y2: cc.edge(-90)[1] - 1, h: 6 });
    cap(svg, 740, y + 94, 'engagerBridge()');
    F.vesselAlong(svg, { c: F.spline([[820, 40], [900, 70], [980, 60], [1060, 110], [1130, 120]]), w: 26, kind: 'lymph', valves: [0.4], blind: true });
    F.vesselAlong(svg, { c: F.spline([[820, 160], [920, 140], [1020, 170], [1130, 150]]), w: 30, kind: 'blood', rbc: [0.25, 0.6, 0.85] });
    cap(svg, 975, 205, "vesselAlong({ c: spline(pts), kind: 'lymph' | 'blood' })");
  }

  // ================================================================== options on the cells, pins and molecules
  {
    const svg = panel('Options', 'granules · pins · foreign · lw, nucleus · wall · yPin tip · chip emph · receptor rot · adc sites, linker · lymphNode follicles · HERO.ground', 1152, 470);
    const y1 = 86, y2 = 300;
    // lytic granules: at the front of a crawling killer, or behind its nucleus; and on a small cell when asked
    F.tCell(svg, { x: 52, y: y1, r: 24, state: 'activated', polarity: 0 });
    F.tCell(svg, { x: 136, y: y1, r: 24, state: 'activated', polarity: 0, granules: 'rear' });
    F.killerT(svg, { x: 200, y: y1 - 14, r: 12, granules: true });
    F.killerT(svg, { x: 200, y: y1 + 22, r: 12, state: 'activated', polarity: 0, granules: 'rear' });
    cap(svg, 122, y1 + 56, "granules 'auto' · 'rear' · at r 12");
    // a mature dendritic cell's pins: both, B7 alone, MHC class II alone
    F.dendritic(svg, { x: 290, y: y1, r: 17, pins: true, emph: 'subject' });
    F.dendritic(svg, { x: 366, y: y1, r: 17, pins: 'b7', emph: 'subject' });
    F.dendritic(svg, { x: 442, y: y1, r: 17, pins: 'mhc2', emph: 'subject' });
    cap(svg, 366, y1 + 56, "dendritic pins true · 'b7' · 'mhc2'");
    // a peptide that is not the cell's own as a square
    F.cancerCell(svg, { x: 548, y: y1, r: 30, seed: 2, mhc: 9 });
    F.mhcPin(svg, { x: 608, y: y1 + 14, ang: -90, len: 12, r: 5 }); F.mhcPin(svg, { x: 632, y: y1 + 14, ang: -90, len: 12, r: 5, role: 'hot' }); F.mhcPin(svg, { x: 656, y: y1 + 14, ang: -60, len: 12, r: 5, role: 'hot' });
    cap(svg, 592, y1 + 56, 'pins: mhc, every third a neoantigen');
    // a fine contour and a dressed nucleus, drawn by the factory
    F.healthyCell(svg, { x: 742, y: y1, r: 30, seed: 12 });
    F.healthyCell(svg, { x: 816, y: y1, r: 30, seed: 12, lw: 1.1, nucleus: { at: [-0.18, 0.13], k: 0.92 } });
    F.tCell(svg, { x: 878, y: y1, r: 18, lw: 1.1, nucleus: { r: 0.8 } });
    cap(svg, 806, y1 + 56, 'lw, nucleus { at, k } · { r }');
    // a bacterium's wall
    F.bacterium(svg, { x: 960, y: y1 - 20, len: 44, w: 16, flagella: 0 }); F.bacterium(svg, { x: 960, y: y1 + 14, len: 44, w: 16, flagella: 0, wall: 'thin' });
    F.bacterium(svg, { x: 1040, y: y1 - 20, w: 16, shape: 'coccus' }); F.bacterium(svg, { x: 1040, y: y1 + 14, w: 16, shape: 'coccus', lw: 1.2 });
    cap(svg, 1000, y1 + 56, "bacterium wall 'thin' · lw");
    // a Y bound by one arm tip
    const tgt = F.cancerCell(svg, { x: 60, y: y2, r: 30, seed: 5 });
    for (const [deg, arm] of [[-70, 1], [-10, 2]]) { const [px, py, n] = tgt.edge(deg); const pin = F.antigenPin(svg, { x: px, y: py, ang: n, shape: 'diamond' }); F.yPin(svg, { tip: pin.tip, ang: n, arm, size: 8 }); }
    cap(svg, 76, y2 + 56, 'yPin({ tip, arm })');
    // a chip at each emphasis
    ['subject', 'context', 'faint'].forEach((emph, i) => { F.chip(svg, { x: 170 + i * 30, y: y2 - 14, sign: 1, emph }); F.chip(svg, { x: 170 + i * 30, y: y2 + 16, sign: -1, state: 'silent', emph }); });
    cap(svg, 200, y2 + 56, 'chip({ emph })');
    // the shape-fit pair in a turned frame: without rot the lit faces turn with it
    for (const [x, rot, label] of [[300, 0, null], [390, 0, 'no rot'], [480, 120, 'rot']]) {
      const turn = label ? 120 : 0, fr = g(svg, { transform: `translate(${x} ${y2 + (label ? -6 : 34)}) rotate(${turn})` });
      F.receptor(fr, { x: 0, y: 0, s: 7, dir: -1, tm: false, labels: false, rot }); F.ligand(fr, { x: 0, y: 0, s: 7, dir: -1, fit: 0.4, rot });
    }
    cap(svg, 390, y2 + 56, 'receptor, ligand · turned · rot: 120');
    // conjugates: a collar of eight at the hinge on cleavable linkers; four on lysines, plain
    F.adc(svg, { at: [610, y2 - 6], s: 7, fab1: -40, fab2: 40, labels: false, dar: 8, sites: 'hinge', linker: 'cleavable' });
    F.adc(svg, { at: [740, y2 - 6], s: 7, fab1: -40, fab2: 40, labels: false, dar: 4, sites: 'lysine' });
    cap(svg, 675, y2 + 86, "adc sites 'hinge', cleavable · 'lysine'");
    // peptides in the groove
    const mb = g(svg);
    F.mhc1(mb, { x: 850, y: y2 + 40, s: 8, dir: -1, tm: false, peptide: 'foreign', labels: false });
    F.mhc1(mb, { x: 930, y: y2 + 40, s: 8, dir: -1, tm: false, peptide: 'self', labels: false });
    cap(svg, 890, y2 + 66, "mhc1 'foreign' · 'self'");
    // follicles larger than the cortex has room for are cut off at the capsule
    F.lymphNode(svg, { cx: 1060, cy: y2 - 4, rx: 76, ry: 52, hilum: 0, follicles: [-150, -105, -60, 150, 105], fr: 0.3 });
    cap(svg, 1060, y2 + 76, 'lymphNode fr 0.3');
    // the heroes' grounds and the text ink on each
    Object.entries(F.HERO.ground).forEach(([k, c], i) => {
      el('rect', { x: 24 + i * 130, y: 404, width: 118, height: 44, fill: c, 'data-fk-ground': '' }, svg);
      F.text(svg, 34 + i * 130, 431, `ground: '${k}'`, 'fk-gloss', { fill: F.HERO.text[k] });
    });
    F.text(svg, 424, 431, [['inkOn(cd8 tint) ', ''], ['on deep', 'fk-name']], 'fk-gloss', { fill: INK.type2 });
    el('rect', { x: 580, y: 404, width: 118, height: 44, fill: F.HERO.ground.deep, 'data-fk-ground': '' }, svg);
    F.text(svg, 590, 431, 'Killer T cell', 'fk-name', { fill: F.inkOn(tone('cd8').lit) });
  }

  // ================================================================== the groove from above, a magnifier
  {
    const W = 1152, H = 360, u = 40;
    const svg = panel('Class I groove from above · magnifier', "grooveTop · peptideTop · pocketHole · seatShade (groove.js) · magnifier (loupe.js)", W, H);
    const g1 = F.grooveTop(svg, { x: 264, y: 96, u, pockets: ['round', 'round'], ridge: ['TS', 'ST'] });
    F.peptideTop(g(svg, { transform: `translate(${g1.at.bead(5)[0]},${g1.at.bead(5)[1]})` }), { u, anchors: ['circle', 'circle'], face: 'TST' });
    cap(svg, 264, 168, "grooveTop({ pockets: ['round', 'round'], ridge: ['TS', 'ST'] }) + peptideTop({ face: 'TST' })");
    F.grooveTop(svg, { x: 264, y: 256, u, pockets: ['wide', 'triangle'], ridge: ['TT', 'SS'] });
    cap(svg, 264, 330, "grooveTop({ pockets: ['wide', 'triangle'], ridge: ['TT', 'SS'] }): empty");
    ['round', 'square', 'triangle', 'wide'].forEach((pocket, i) => {
      const x = 560 + i * 64, y = 96;
      F.pocketHole(svg, { x, y, u, pocket });
      cap(svg, x, 140, pocket);
    });
    cap(svg, 656, 168, 'pocketHole({ pocket })');
    ['circle', 'square', 'triangle'].forEach((anchor, i) => {
      const x = 592 + i * 64, y = 256, pocket = anchor === 'circle' ? 'round' : anchor, r = F.ANCHOR[anchor] * u;
      F.pocketHole(svg, { x, y, u, pocket });
      F.solid(svg, F.shapeD(anchor, x, y, r), 'hot', { size: 1.6 * r, line: true, lw: 1.2 });
      F.seatShade(svg, { shape: anchor, x, y, r });
    });
    cap(svg, 656, 330, 'seated: fits(pocket, anchor) + seatShade()');
    const mg = F.magnifier(svg, { x: 880, y: 50, w: 248, h: 250 });
    const U = 240, mx = 1004, my = 175;
    F.pocketHole(mg.inner, { x: mx, y: my, u: U, pocket: 'round' });
    const r = F.ANCHOR.circle * U;
    F.solid(mg.inner, F.shapeD('circle', mx, my, r), 'hot', { size: 1.6 * r, line: true, lw: 1.2 });
    F.seatShade(mg.inner, { shape: 'circle', x: mx, y: my, r });
    cap(svg, 1004, 330, 'magnifier({ x, y, w, h })');
  }

  // ================================================================== DNA: the ribbon, and letters
  {
    const W = 1152, H = 424;
    const svg = panel('DNA', 'dnaRibbon · dnaSegment · dnaCut · dnaSeam · dnaRing · geneRow · letterRow · nucleotide · pairedStrand · codonBrackets · bracketD · segmentTone · DNA (dna.js) · tile (glyphs.js)', W, H);
    const tn = F.segmentTone, gold = (e) => tn(ROLE.gold, e), pale = { subject: 0.72, context: 0.85, faint: 0.91 };
    // the ribbon: three families of segment, told apart by tile shape and tone; breaks, a cut, a join
    const y1 = 84, th = 9;
    const fams = { a: ['m2', 24, { w: 16, h: 34, r: 2.4 }], b: ['mdsc', 26, { w: 17, h: 21, r: 2 }], c: ['mastGranule', 34, { w: 24, h: 27, r: 12 }] };
    let x = 40;
    const seg = (fam, emph, ends = [0, 0]) => {
      const [key, w, box] = fams[fam];
      F.dnaSegment(svg, { cx: x + w / 2, cy: y1, w, th, tile: box, tone: tn(key, emph), lw: emph === 'subject' ? 1.3 : 1, ends });
      x += w;
    };
    const brk = (w = 30) => { F.dnaRibbon(svg, { x0: x, x1: x + w, y: y1, th, breaks: [{ x: x + w / 2, gap: 10 }] }); x += w; };
    seg('a', 'context', [14, 0]); seg('a', 'context'); seg('a', 'subject'); seg('a', 'context'); brk();
    seg('b', 'context'); const xCut = x; seg('b', 'subject'); seg('b', 'context'); seg('b', 'faint'); brk();
    seg('c', 'context'); const xSeam = x; seg('c', 'subject'); seg('c', 'context', [0, 14]);
    F.dnaCut(svg, { x: xCut, y: y1, th });
    F.dnaSeam(svg, { x: xSeam, y: y1, th, h: 27 });
    cap(svg, 228, 132, 'dnaSegment({ cx, cy, w, tile, tone }) · dnaRibbon({ breaks })');
    cap(svg, 228, 148, 'dnaCut() at a boundary · dnaSeam() at a join');
    F.dnaRing(svg, { cx: 520, cy: y1, r: 30, th });
    cap(svg, 520, 148, 'dnaRing()');
    F.geneRow(svg, { x: 640, y: y1, w: 460, parts: [
      { w: 70 }, { w: 120, tone: tn('m2', 'subject') }, { w: 9, tone: gold('subject'), h: 14, r: 2 }, { w: 36, tone: tn('mdsc', 'subject') },
      { w: 20, brk: true }, { w: 90, tone: tn('healthy', 'subject', { levels: pale }) }, { w: 70 },
    ] });
    cap(svg, 870, 132, 'geneRow({ parts: [{ w, tone, h?, r? } | { w, brk: true } | { w }] }) → { centres, spans }');
    // letters: two strands of one stretch, read in threes, and a second frame one letter on
    const seq = 'ATGGTGCATCTGACTCCT', P = 26, x0 = 40;
    F.codonBrackets(svg, { x: x0, pitch: P, to: seq.length, y: 196, dir: 1 });
    F.letterRow(svg, seq, { x: x0, y: 236, pitch: P, barDy: -22 });
    F.letterRow(svg, F.pairedStrand(seq), { x: x0, y: 260, pitch: P });
    const fr = tn('mastGranule', 'subject');
    F.codonBrackets(svg, { x: x0, pitch: P, from: 1, to: seq.length, y: 286, d: 6, inset: 2.6, color: F.mix(fr.lit, fr.line, 0.4), w: 3.4 });
    cap(svg, 274, 310, 'letterRow(seq, { barDy: −22 }) over letterRow(pairedStrand(seq)), bars in DNA.strand');
    cap(svg, 274, 326, 'codonBrackets({ dir: 1 }), and a second frame: { from: 1, inset, color, w }');
    F.letterRow(svg, seq, { x: x0, y: 362, pitch: P, rna: true, tone: fr });
    cap(svg, 274, 396, 'letterRow(seq, { rna: true, tone })');
    // letters toned by where they came from, some of them one part with their own ink; one faded by its handle
    const from = (s, key) => [...s].map((ch) => ({ ch, tone: tn(key, 'subject') }));
    const row = F.letterRow(svg, [...from('CTGAC', 'm2'), ...[...'GGAC'].map((ch) => ({ ch, tone: gold('subject'), fill: ROLE.gold.text, part: 'added' })), ...from('TTCAG', 'mastGranule')], { x: 640, y: 236, pitch: P });
    row.items[0].grp.setAttribute('opacity', 0.4);
    el('path', { d: F.bracketD(row.xs[5] - P / 2 + 3, row.xs[8] + P / 2 - 3, 260, -1, 6), fill: 'none', stroke: ROLE.gold.line, 'stroke-width': 1.6 }, svg);
    cap(svg, 822, 284, 'letterRow([{ ch, tone, fill, part }]) → parts.added · bracketD()');
    cap(svg, 822, 300, 'items[i] = { grp, text }: the first letter faded by its group');
    F.nucleotide(svg, { x: 1050, y: 236, ch: 'G', pitch: P });
    F.nucleotide(svg, { x: 1080, y: 236, pitch: P, tone: tn('healthy', 'faint') });
    cap(svg, 1065, 284, 'nucleotide()');
    // tile tones: palette anchors walked to one lightness per emphasis, and a role paled toward the paper
    const cols = [['m2', (e) => tn('m2', e)], ['mdsc', (e) => tn('mdsc', e)], ['mastGranule', (e) => tn('mastGranule', e)], ['healthy, paler', (e) => tn('healthy', e, { levels: pale })], ['ROLE.gold', gold]];
    ['subject', 'context', 'faint'].forEach((emph, j) => {
      cap(svg, 700, 326 + j * 22, emph, 'end');
      cols.forEach(([, t], i) => F.tile(svg, 750 + i * 84, 322 + j * 22, 44, 14, 3, t(emph)));
    });
    cols.forEach(([name], i) => cap(svg, 750 + i * 84, 396, name));
    cap(svg, 870, 414, 'segmentTone(key | role, emph, { levels }) on tile()');
  }

  // ================================================================== parts with a progress, and cells in contact
  {
    const svg = panel('Progress and contact', 'dividingCell · engulfCup · squeezingCell · sprout (each set by a number, for a tween) · dock · tumourNest · cellBand', 1152, 470);
    const y1 = 74, y2 = 214;
    [0.1, 0.3, 0.5, 0.7, 1].forEach((progress, i) => F.dividingCell(svg, { x: 70 + i * 108, y: y1, r: 26, entity: 'cd8', progress, ang: -12, pins: { pin: 'clone', shape: 'triangle', n: 2 } }));
    cap(svg, 286, y1 + 62, 'dividingCell({ progress: 0.1 · 0.3 · 0.5 · 0.7 · 1, pins }): set(progress)');
    [0.1, 0.55, 1].forEach((close, i) => {
      const m = F.macrophage(svg, { x: 660 + i * 118, y: y1 + 8, r: 28, cup: { deg: -40, prey: { len: 20, w: 9 }, close }, emph: 'subject' }), [px, py] = m.cup.at.prey;
      F.bacterium(svg, { x: px, y: py, len: 20, w: 9, ang: m.cup.at.ang, flagella: 0 });
    });
    cap(svg, 778, y1 + 62, 'macrophage({ cup: { deg, prey, close } }): cup.set(close)');
    F.vesselWall(svg, { x0: 975, x1: 1140, y: y1, th: 11, gap: [1050, 1062] });
    F.squeezingCell(svg, { x: 1056, y: y1, ang: 90, r: 18, gap: 10, wall: 11, k: 0.45, entity: 'neutrophil' });
    cap(svg, 1056, y1 + 62, 'squeezingCell({ gap, wall, k })');
    // two cells docked by their pins, and pressed flat; a nest
    F.dock(svg, { a: { draw: F.killerT, r: 26 }, b: { draw: F.cancerCell, x: 120, y: y2 + 34, r: 40, seed: 5 }, ang: -60, pairs: [{ a: 'tcr', b: 'neo', off: -9 }, { a: 'pd1', b: 'pdl1', off: 10 }] });
    cap(svg, 130, y2 + 104, 'dock({ a, b, ang, pairs })');
    const host = F.healthyCell(svg, { x: 300, y: y2 + 34, r: 36, state: 'infected' });
    F.killerT(svg, { x: 344, y: y2 - 2, r: 24, on: host, gap: 4 });
    cap(svg, 320, y2 + 104, 'killerT({ on, gap })');
    F.tumourNest(svg, { cx: 500, cy: y2 + 24, r: 62, cell: 17, emph: 'subject' });
    cap(svg, 500, y2 + 104, 'tumourNest({ cx, cy, r, cell })');
    [1, 2, 3, 4].forEach((clone, i) => F.cancerCell(svg, { x: 632 + i * 62, y: y2 + 24, r: 26, seed: 2 + i, clone }));
    cap(svg, 725, y2 + 104, 'cancerCell({ clone: 1 … 4 })');
    // a clone's receptor and its key, at three scales
    ['diamond', 'triangle'].forEach((shape, i) => {
      const x = 930 + i * 92, y = y2 + 78, q = { len: 8, r: 6, shape }, d = F.REACH.key(q).dock + F.REACH.clone(q).dock;
      F.keyPin(svg, { x, y, ang: -90, ...q }); F.clonePin(svg, { x, y: y - d - (i ? 16 : 0), ang: 90, ...q });
    });
    F.cloneSocket(svg, { x: 1096, y: y2 + 6, r: 11, shape: 'square', ang: 90 }); F.cloneKey(svg, { x: 1096, y: y2 + 48, r: 11, shape: 'square', role: 'hot', base: true });
    cap(svg, 1010, y2 + 104, 'keyPin + clonePin seated, lifted · cloneSocket');
    // one cell's ground at molecular scale: a wave, a turned edge
    F.cellBand(svg, { entity: 'cancer', y: 380, dir: -1, s: 8, x0: 24, x1: 560, far: 450, wave: 6 });
    F.cellBand(svg, { entity: 'cd8', y: 380, dir: -1, s: 8, x0: 600, x1: 1128, far: 450, turn: { x: 980, r: 46, side: 1 } });
    F.caps(svg, 24, 356, 'cellBand({ wave })'); F.caps(svg, 600, 356, 'cellBand({ turn })');
  }

  // ================================================================== loupe
  {
    const W = 1152, H = 440;
    const svg = panel('Loupe', 'loupe({ from, k }) with labels placed through map()', W, H);
    const cc = F.cancerCell(svg, { x: 210, y: 230, r: 92, seed: 11, emph: 'context' });
    const [kx, ky] = cc.edge(-10, 40);
    const kt = F.killerT(svg, { x: kx, y: ky, r: 38 });
    for (const a of [-50, -30, 10, 30]) { const [x, y, nrm] = cc.edge(a); F.pdl1Pin(svg, { x, y, ang: nrm, len: 8, r: 3.4 }); }
    const src = { x: (cc.edge(-10)[0] + kt.edge(170)[0]) / 2, y: (cc.edge(-10)[1] + kt.edge(170)[1]) / 2, r: 20 };
    const LP = F.loupe(svg, { cx: 700, cy: 220, r: 180, from: src, k: 1 });
    const s = 7, th = SYN.th * s, gap = SYN.gap * s, I = LP.inner;
    const yT = -gap / 2 - th / 2, yt = -gap / 2, yb = gap / 2, yB = gap / 2 + th / 2;
    el('rect', { x: -200, y: -200, width: 400, height: 200 + yT, fill: tone('cd8').wash }, I);
    el('rect', { x: -200, y: yB, width: 400, height: 200, fill: tone('cancer').wash }, I);
    F.membrane(I, -200, 200, yT, th, membraneTone('cd8')); F.membrane(I, -200, 200, yB, th, membraneTone('cancer'));
    const m1 = F.mhc1(I, { x: -70, y: yb, s, dir: -1, peptide: 'neo' });
    const t1 = F.tcr(I, { x: -70, y: yt, s, dir: 1 });
    const p1 = F.pd1(I, { x: 60, y: yt, s, dir: 1 }); F.pdl1(I, { x: 60, y: yb, s, dir: -1 });
    for (const [x, y] of [[-20, -110], [10, -128]]) F.granule(I, { x, y, r: 11 });
    const M = (q) => LP.map(q[0], q[1]);
    F.label(svg, { x: 940, y: 92, name: 'T-cell receptor', gloss: 'recognizes the neoantigen', fill: ROLE.ink.text, to: M(t1.at.beta), via: [[630, 87]] });
    F.label(svg, { x: 940, y: 170, name: 'PD-1 bound to PD-L1', gloss: 'a brake: the granules stay inside', fill: ROLE.brake.text, to: M(p1.at.side) });
    F.label(svg, { x: 940, y: 330, name: 'Neoantigen', gloss: 'mutated peptide on MHC class I', fill: ROLE.hot.text, to: M(m1.at.top), via: [[650, 335]] });
    F.caps(svg, 700, 26, 'One contact, magnified', { anchor: 'middle' });
    F.caps(svg, 60, 400, 'Cancer cell', { fill: tone('cancer').text });
    F.label(svg, { x: 330, y: 70, name: 'Killer T cell', fill: tone('cd8').text, to: [kt.x + 10, kt.y - 30] });
  }

  // ================================================================== readouts
  {
    const W = 1152, H = 700;
    const svg = panel('Readouts', 'tally · dial (arcs sized by their values) · bar (threshold)', W, H);
    F.caps(svg, 24, 32, 'Cancer cells destroyed');
    F.text(svg, 24, 76, '10 / 28', 'fk-read');
    F.tally(svg, { x: 24, y: 92, groups: [{ n: 10, role: 'cond' }, { n: 18, role: 'empty' }], cols: 14, cell: 11 });
    cap(svg, 24, 146, "tally(): tiles, order 'row'", 'start');
    const T = F.tally(svg, { x: 300, y: 50, groups: [{ n: 790, role: 'none' }, { n: 180, role: 'hot' }, { n: 30, role: 'ink' }], rows: 25, cell: 10, gap: 3, shape: 'dot', order: 'col' });
    F.text(svg, 300, 38, [['790', 'fk-name'], ['  died of neglect', 'fk-gloss', INK.type2]], 'fk-gloss');
    F.text(svg, T.band(1).x0, 38, [['180', 'fk-name', ROLE.hot.text], ['  deleted', 'fk-gloss', INK.type2]], 'fk-gloss');
    F.text(svg, T.band(2).x1 + 10, 200, [['30', 'fk-name', ROLE.ink.text], [' left', 'fk-gloss', INK.type2]], 'fk-gloss');
    cap(svg, 300, 396, "tally(): 1,000 dots, order 'col'; band(i) gives each group's box", 'start');
    const BZ = [{ to: 0.42, name: 'alert' }, { to: 0.7, name: 'multiplying' }, { to: 1, name: 'killing' }];
    F.bar(svg, { x: 880, y: 70, w: 250, zones: BZ, level: 0.3, threshold: { at: 0.7, label: 'needed to kill' }, title: 'T-cell activity' });
    F.bar(svg, { x: 880, y: 170, w: 250, zones: BZ, level: 0.88, role: 'pay', threshold: { at: 0.7, label: 'needed to kill' } });
    cap(svg, 1005, 240, 'bar(): level, threshold');
    F.chip(svg, { x: 891, y: 290, sign: 1 }); F.text(svg, 908, 295, [['× 1 ', 'fk-num'], ['recognition', '']], 'fk-gloss', { fill: INK.type2 });
    F.chip(svg, { x: 891, y: 322, sign: -1 }); F.text(svg, 908, 327, [['× 4 ', 'fk-num'], ['brakes', '']], 'fk-gloss', { fill: INK.type2 });
    cap(svg, 1005, 360, 'chips as a tally of signals');
    const zones = [{ key: 'none', value: 79, role: 'none', name: 'None', gloss: 'neglect' }, { key: 'weak', value: 3, role: 'ink', name: 'Weak', gloss: 'sweet spot' }, { key: 'strong', value: 18, role: 'hot', name: 'Strong', gloss: 'deletion' }];
    F.dial(svg, { cx: 170, cy: 590, r: 92, w: 24, zones, needle: 0.805, active: 'weak', title: 'Binding to self' });
    cap(svg, 170, 680, "dial(): needle, active, labels 'arc'");
    F.dial(svg, { cx: 620, cy: 620, r: 92, w: 24, zones, readout: true, unit: '%', title: 'Binding to self' });
    cap(svg, 620, 680, 'dial(): readout; 79 · 3 · 18 % arcs');
  }

  // ================================================================== labels, and a phone strip
  {
    const svg = panel('Labels', 'label({ to, via, anchor }) · caps · note · key; phone strip at 358 px', 1152, 520);
    const tgt = (x, y) => { F.dot(svg, x, y, 9, 'self'); return [x, y]; };
    F.label(svg, { x: 130, y: 60, name: 'Start-anchored', gloss: ['leader leaves the side', 'facing its target'], to: tgt(60, 120) });
    F.label(svg, { x: 400, y: 60, name: 'End-anchored', gloss: 'to the right', anchor: 'end', to: tgt(470, 110) });
    F.label(svg, { x: 300, y: 220, name: 'Middle, two targets', gloss: 'one leader each', anchor: 'middle', to: [tgt(230, 160), tgt(370, 160)] });
    F.label(svg, { x: 60, y: 300, name: 'Through via points', gloss: 'an elbow', to: tgt(330, 360), via: [[260, 295], [260, 360]] });
    F.caps(svg, 60, 420, 'Killer T cell', { fill: ROLE.ink.text });
    F.note(svg, 60, 450, 'Not to scale; illustrative');
    F.text(svg, 60, 490, 'Name in its entity colour', 'fk-name', { fill: tone('cancer').text });
    // phone strip
    el('rect', { x: 760, y: 0, width: 358, height: 520, fill: INK.plate, stroke: INK.frame }, svg);
    const P = g(svg, { transform: 'translate(760,0)' });
    F.caps(P, 16, 28, 'Phone, 358 px', { fill: ROLE.ink.text });
    F.bar(P, { x: 16, y: 64, w: 326, h: 14, zones: [{ to: 0.42, name: 'alert' }, { to: 0.7, name: 'multiplying' }, { to: 1, name: 'killing' }], level: 0.88, role: 'pay', threshold: { at: 0.7, label: 'needed to kill' } });
    F.key(P, 16, 150, [
      { name: 'PD-1', gloss: 'on the T cell; one IgV domain on a stalk', fill: ROLE.ink.lit },
      { name: 'Anti-PD-1 antibody', gloss: 'IgG: two Fab arms and an Fc; one arm covers the patch PD-L1 would bind', fill: ROLE.drug.text },
      { name: 'PD-L1', gloss: 'on the cancer cell; nothing to bind', fill: ROLE.pdl1.sh },
    ]);
    F.dial(P, { cx: 179, cy: 440, r: 80, w: 20, zones: [{ key: 'none', value: 79, role: 'none', name: 'None' }, { key: 'weak', value: 3, role: 'ink', name: 'Weak' }, { key: 'strong', value: 18, role: 'hot', name: 'Strong' }], needle: 0.9, active: 'strong', labels: 'legend' });
  }
}
