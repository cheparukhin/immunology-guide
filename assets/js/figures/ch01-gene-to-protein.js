// ch01-gene-to-protein · "From gene to protein" (Figure 1.2), in the Focus language.
//
// One magnified window across the edge of a developing red cell's nucleus: the nucleus above its
// envelope, the cytoplasm below. DNA, the mRNA copy and the amino acids lie in rows on one column
// grid, so a column always reads DNA base → mRNA base → amino acid. A base is a letter tile with a
// shaped end (A a point and T/U the notch that takes it; G a knob and C its socket), in DNA, mRNA
// and anticodon alike, so a pair visibly fits. A band under the window holds the larger view: the
// pairing rule, the cell, the protein, and in the sandbox what the change does to it.
//
// Steps 1–5 run on ctx.ui.stepper. Each step has its own layer (window art, band, labels); a step
// cross-fades the layers and moves the parts that carry the story inside the new one (the coding
// strand lifts, the copy threads the pore 5′ end first, the ribosome steps along the message). On
// phones the window looks lower from step 4 on: the envelope and every row move up together, so the
// idle nucleus shrinks and the busy cytoplasm fits above the band and the strip.
// Step 6 is the sandbox: the "Try this" chips, or a tap on any letter of the coding strand (the
// window's own tiles on desktop, the sequence strip under the band on tablets and phones), change
// one base; the sandbox layer is redrawn for the change and the codon's column lights from DNA to
// amino acid. Leaving step 6 undoes the change.
//
// Science: NCBI RefSeq NM_000518.5, CDS 1–27 (ATG GTG CAT CTG ACT CCT GAG GAG AAG). The start
// methionine is trimmed, so Val is residue 1 and the mature chain has 146 amino acids; it is drawn
// trimmed from step 5 on. Histidine is drawn as "other" (mostly uncharged at body pH). Transcription
// opens about a dozen bases at a time: the polymerase holds four codons open, the newest eight bases
// of the copy paired to the template, and the DNA closes behind it; the copy is one strand that
// peels off the template where those eight end and runs back along its own lane.
import * as F from '../focus/index.js';

const ID = 'ch01-gene-to-protein';
const { INK, el, g, mix, fx } = F;

// ================================================================ the sequence and the code
const SEQ = 'ATGGTGCATCTGACTCCTGAGGAGAAG';
const CODE = {};
for (const [aa, list] of Object.entries({
  Phe: 'TTT TTC', Leu: 'TTA TTG CTT CTC CTA CTG', Ile: 'ATT ATC ATA', Met: 'ATG', Val: 'GTT GTC GTA GTG',
  Ser: 'TCT TCC TCA TCG AGT AGC', Pro: 'CCT CCC CCA CCG', Thr: 'ACT ACC ACA ACG', Ala: 'GCT GCC GCA GCG',
  Tyr: 'TAT TAC', Stop: 'TAA TAG TGA', His: 'CAT CAC', Gln: 'CAA CAG', Asn: 'AAT AAC', Lys: 'AAA AAG',
  Asp: 'GAT GAC', Glu: 'GAA GAG', Cys: 'TGT TGC', Trp: 'TGG', Arg: 'CGT CGC CGA CGG AGA AGG', Gly: 'GGT GGC GGA GGG',
})) for (const c of list.split(' ')) CODE[c] = aa;
const NAME = {
  Ala: 'alanine', Arg: 'arginine', Asn: 'asparagine', Asp: 'aspartic acid', Cys: 'cysteine', Gln: 'glutamine',
  Glu: 'glutamic acid', Gly: 'glycine', His: 'histidine', Ile: 'isoleucine', Leu: 'leucine', Lys: 'lysine',
  Met: 'methionine', Phe: 'phenylalanine', Pro: 'proline', Ser: 'serine', Thr: 'threonine', Trp: 'tryptophan',
  Tyr: 'tyrosine', Val: 'valine', Stop: 'stop',
};
const OILY = ['Gly', 'Ala', 'Val', 'Leu', 'Ile', 'Met', 'Phe', 'Trp', 'Pro'], POS = ['Lys', 'Arg'], NEG = ['Asp', 'Glu'];
const aaClass = (a) => (OILY.includes(a) ? 'oily' : POS.includes(a) ? 'pos' : NEG.includes(a) ? 'neg' : 'other');
const CLASS_GLOSS = { oily: 'Hydrophobic', pos: 'Charged, positive', neg: 'Charged, negative', other: 'Other: polar, not charged' };
const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
const ANTI = { A: 'U', T: 'A', U: 'A', G: 'C', C: 'G' };        // a codon base → its anticodon base
const rna = (b) => (b === 'T' ? 'U' : b);
const codons = (seq) => Array.from({ length: 9 }, (_, k) => seq.slice(k * 3, k * 3 + 3));
const tr = (c) => CODE[c.replace(/U/g, 'T')];
const anticodon = (c) => [...c].map((b) => ANTI[b]).join('');
const cname = (k) => (k === 0 ? 'Start' : String(k));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const withBase = (seq, i, b) => seq.slice(0, i) + b + seq.slice(i + 1);

// the "Try this" chips (hemoglobin numbering: START, 1–8)
const PRESETS = [
  { value: 'silent', label: 'A silent change', k: 6, j: 2, b: 'A' },
  { value: 'sickle', label: 'The sickle-cell change', k: 6, j: 1, b: 'T' },
  { value: 'hbc', label: 'Hemoglobin C', k: 6, j: 0, b: 'A' },
  { value: 'stop', label: 'A stop', k: 6, j: 0, b: 'T' },
];

/** what a change does: { kind, kicker, badge, title, text } (the verdict card, verbatim from the spec) */
function verdict(m) {
  const orig = SEQ.slice(m.k * 3, m.k * 3 + 3);
  const next = orig.slice(0, m.j) + m.b + orig.slice(m.j + 1);
  const a0 = CODE[orig], a1 = CODE[next];
  const kicker = `Codon ${m.k} · ${orig} → ${next}`;
  if (a1 === a0) return { kind: 'silent', kicker, badge: 'yes', title: 'Silent', text: `Silent. ${orig}→${next} still means ${NAME[a0]}: several codons can stand for the same amino acid. The protein is unchanged.` };
  if (a1 === 'Stop') return { kind: 'stop', kicker, badge: 'no', title: 'Stop', text: `Stop codon. The ribosome halts here, so the chain ends after ${m.k - 1} amino acids instead of 146. No working beta-globin can be made from this copy of the gene.` };
  if (m.k === 6 && next === 'GTG') return { kind: 'sickle', kicker, badge: 'no', title: 'The sickle-cell mutation', text: 'This is the sickle-cell mutation. Valine, a hydrophobic amino acid, replaces glutamic acid, a charged one, on the protein’s surface. When oxygen is low, the altered hemoglobin molecules bind to one another and stack into long fibers that bend red blood cells into rigid sickles. The disease develops mainly when both copies of the gene, one from each parent, carry this change.' };
  if (m.k === 6 && next === 'AAG') return { kind: 'hbc', kicker, badge: 'partial', title: 'Hemoglobin C', text: 'Same position, another real variant: lysine instead of glutamic acid. This is hemoglobin C. Lysine is charged (positively, where glutamic acid is negative), not hydrophobic, so hemoglobin C does not form sickle fibers. It is less soluble than normal hemoglobin, though, and can form crystals inside red cells. One copy causes no symptoms; two usually cause only mild anemia. Inherited together with the sickle-cell change from the other parent, it causes a form of sickle-cell disease (HbSC).' };
  return { kind: 'swap', kicker, badge: 'varies', title: 'One amino acid swapped', text: `One amino acid swapped: ${cap(NAME[a0])} → ${cap(NAME[a1])}. Whether this matters depends on where it sits in the folded protein and how different the new amino acid is. Many swaps like this are harmless; some are not.` };
}

// ================================================================ tones
const R = (k) => F.ramp(k);
const DNA_LV = { subject: 0.63, context: 0.87, faint: 0.93 };
const RNA_LV = { subject: 0.47, context: 0.81, faint: 0.9 };
const T = {
  dna: (e = 'subject') => F.segmentTone('healthy', e, { levels: DNA_LV }),
  rna: (e = 'subject') => F.segmentTone('treg', e, { levels: RNA_LV }),
  anti: { ...F.segmentTone('treg', 'subject', { levels: { subject: 0.7 } }) },
  trna: { lit: mix(R('treg').wash, R('treg').body, 0.55), sh: mix(R('treg').wash, R('treg').body, 0.85), line: mix(R('treg').mid, R('treg').rim, 0.3) },
  // the classes: hydrophobic ochre, charged blue (+ or − is the drawn sign), other green
  oily: F.ROLE.gold,
  pos: { lit: R('cd8').mid, sh: mix(R('cd8').mid, R('cd8').rim, 0.3), line: R('cd8').rim, text: F.textOn(R('cd8').rim) },
  neg: { lit: R('cd8').mid, sh: mix(R('cd8').mid, R('cd8').rim, 0.3), line: R('cd8').rim, text: F.textOn(R('cd8').rim) },
  other: { lit: R('dendritic').mid, sh: mix(R('dendritic').mid, R('dendritic').rim, 0.3), line: R('dendritic').rim, text: F.textOn(R('dendritic').rim) },
  ribo: { lit: mix(R('linker').body, INK.plate, 0.18), sh: mix(R('linker').body, R('linker').mid, 0.4), line: mix(R('linker').mid, R('linker').rim, 0.45), text: F.textOn(R('linker').rim) },
  riboDeep: { lit: mix(R('linker').body, R('linker').mid, 0.3), sh: mix(R('linker').body, R('linker').mid, 0.75), line: R('linker').rim, text: F.textOn(R('linker').rim) },
  pol: { lit: mix(R('lymph').body, INK.plate, 0.35), sh: mix(R('lymph').body, R('lymph').mid, 0.25), line: mix(R('lymph').mid, R('lymph').rim, 0.4), text: F.textOn(R('lymph').rim) },
  rf: { lit: R('mdsc').mid, sh: mix(R('mdsc').mid, R('mdsc').rim, 0.3), line: R('mdsc').rim, text: F.textOn(R('mdsc').rim) },
  alpha: { lit: mix(R('rbc').body, INK.plate, 0.45), sh: mix(R('rbc').body, INK.plate, 0.22), line: mix(R('rbc').mid, R('rbc').rim, 0.35) },
  beta: { lit: R('rbc').mid, sh: mix(R('rbc').mid, R('rbc').rim, 0.3), line: R('rbc').rim, text: F.textOn(R('rbc').rim) },
  nuc: mix(INK.plate, R('healthy').mid, 0.24),
  env: { lit: mix(R('healthy').mid, INK.plate, 0.2), sh: mix(R('healthy').mid, R('healthy').rim, 0.12), line: mix(R('healthy').rim, INK.plate, 0.3) },
};
const fadeT = (r, t) => ({ lit: mix(r.lit, INK.plate, t), sh: mix(r.sh, INK.plate, t), line: mix(r.line, INK.plate, t * 0.8), text: r.text });
const beadRole = (a) => T[aaClass(a)];
const RBC_TEXT = F.tone('rbc').text;

// ================================================================ parts drawn here (kit requests)
/**
 * One base tile's outline: from its backbone edge y0 toward its partner (dir +1 down, −1 up), body h,
 * shaped end d deep: A and G (purines) stand out, A as a point and G as a round knob; T, U and C take
 * them in, T/U as the notch and C as the socket. inR / inB inset the right and bottom edges (the lit face).
 */
function tileD(x, y0, dir, ch, w, h, d, inR = 0, inB = 0) {
  const r = 3, xl = x - w / 2, xr = x + w / 2 - inR;
  const yb = dir > 0 ? y0 : y0 - inB;
  const ye = dir > 0 ? y0 + h - inB : y0 - h;
  const pur = 'AG'.includes(ch), s = pur ? 1 : -1, c = x - inR / 2;
  let end;
  if ('GC'.includes(ch)) {
    const rr = w * 0.27;
    end = `L${fx(c + rr)},${fx(ye)}A${fx(rr)},${fx(d)} 0 0 ${dir * s > 0 ? 1 : 0} ${fx(c - rr)},${fx(ye)}`;
  } else end = `L${fx(xr - 2)},${fx(ye)}L${fx(c)},${fx(ye + dir * s * d)}L${fx(xl + 2)},${fx(ye)}`;
  return `M${fx(xl)},${fx(yb + dir * r)}Q${fx(xl)},${fx(yb)} ${fx(xl + r)},${fx(yb)}L${fx(xr - r)},${fx(yb)}Q${fx(xr)},${fx(yb)} ${fx(xr)},${fx(yb + dir * r)}L${fx(xr)},${fx(ye)}${end}L${fx(xl)},${fx(ye)}Z`;
}
/** a base tile (cheap facet, no clip path) with its letter; the tile is the letter's ground */
function baseTile(p, { x, y0, dir = 1, ch, w, h = 32, d = 8, tone, ink = INK.type, letter = true, bold = false, lw = 1, size = 19, attrs = {} }) {
  const grp = g(p, attrs);
  const e = F.facet(Math.min(w, h)), ex = e * -F.LIGHT.x, ey = e * -F.LIGHT.y;
  el('path', { d: tileD(x, y0, dir, ch, w, h, d), fill: tone.sh, 'data-fk-ground': '' }, grp);
  el('path', { d: tileD(x, y0, dir, ch, w, h, d, ex, ey), fill: tone.lit, 'data-fk-ground': '' }, grp);
  if (lw) el('path', { d: tileD(x, y0, dir, ch, w, h, d), fill: 'none', stroke: tone.line, 'stroke-width': lw, 'stroke-linejoin': 'round', 'data-fk-ground': '' }, grp);
  if (letter) {
    const pur = 'AG'.includes(ch);
    const cy = y0 + dir * (h / 2 + (pur ? 0.5 : -2.5));
    F.text(grp, x, cy + size * 0.35, ch, 'fk-head', { anchor: 'middle', fill: ink, attrs: { style: `fill:${ink};font-size:${size}px;letter-spacing:0;font-weight:${bold ? 700 : 560}` } });
  }
  return grp;
}
/** a strand's backbone along pts: a bar in the strand's tone (line under lit) */
function strand(p, pts, tone, { th = 5 } = {}) {
  const d = typeof pts === 'string' ? pts : F.polyD(pts);
  const grp = g(p);
  el('path', { d, fill: 'none', stroke: tone.line, 'stroke-width': th + 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  el('path', { d, fill: 'none', stroke: tone.lit, 'stroke-width': th - 1.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  return grp;
}
/** the guide's break mark ("//": more of it this way), across a strand at (x, y) */
function breakMark(p, x, y) {
  for (const dx of [-2.6, 2.6]) el('line', { x1: fx(x + dx - 2.6), y1: fx(y + 6), x2: fx(x + dx + 2.6), y2: fx(y - 6), stroke: INK.type3, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, p);
}
/** the nuclear envelope seen edge on: two membranes with a lumen between, and one pore at px */
function envelope(p, { x0, x1, y, px, pw, th = 16 }) {
  const grp = g(p);
  const seg = (a, b) => {
    const w = b - a, cx = (a + b) / 2, m = 4.5;
    F.solid(grp, F.rrect(cx, y, w, th, th / 2) + F.rrect(cx, y, w - 2 * m, th - 2 * m, (th - 2 * m) / 2), T.env, { size: th, line: true, lw: 1, evenodd: true, attrs: { 'data-fk-ground': '' } });
  };
  seg(x0, px - pw / 2); seg(px + pw / 2, x1);
  const pore = g(grp);
  for (const s of [-1, 1]) F.tile(pore, px + s * (pw / 2 + 1), y, 7, th + 10, 3, { lit: mix(T.env.lit, INK.paper, 0.3), sh: T.env.lit, line: T.env.line });
  return { grp, pore };
}
/**
 * A ribosome over two codons of a horizontal message at y. The small subunit wraps the message (a
 * low dome over it) and the anticodons paired to it, down to ySplit: decoding happens there. The
 * large one is a deeper, wider cup under it, its walls rising beside the small one's lower part
 * (to yRim): it holds the tRNAs' stems and the growing chain, down to yBot.
 * hw is the small subunit's half-width, rim the cup wall's thickness; `open` parts the two.
 */
function ribosome(p, { cx, y, hw, hS, ySplit, yRim, yBot, rim = 16, bulge = 14, tone = T.ribo, open = 0 }) {
  const grp = g(p);
  const small = g(grp), large = g(grp);
  const yT = y - hS, r = 12;
  const dS = `M${fx(cx - hw)},${fx(ySplit - r)}V${fx(y - 4)}C${fx(cx - hw)},${fx(yT + 3)} ${fx(cx - hw * 0.72)},${fx(yT)} ${fx(cx - hw * 0.45)},${fx(yT)}H${fx(cx + hw * 0.45)}C${fx(cx + hw * 0.72)},${fx(yT)} ${fx(cx + hw)},${fx(yT + 3)} ${fx(cx + hw)},${fx(y - 4)}V${fx(ySplit - r)}Q${fx(cx + hw)},${fx(ySplit)} ${fx(cx + hw - r)},${fx(ySplit)}H${fx(cx - hw + r)}Q${fx(cx - hw)},${fx(ySplit)} ${fx(cx - hw)},${fx(ySplit - r)}Z`;
  F.solid(small, dS, tone, { size: Math.min(2 * hw, ySplit - yT), line: true, lw: 1.2, attrs: { 'data-fk-ground': '' } });
  const gp = 3, yI = ySplit + gp, ri = r + gp, xi = hw + gp, xo = xi + rim, b = bulge, cr = rim / 2;
  const yW = yRim + cr;    // where the wall's rounded top meets its sides
  const dL = `M${fx(cx - xi)},${fx(yW)}V${fx(yI - ri)}Q${fx(cx - xi)},${fx(yI)} ${fx(cx - xi + ri)},${fx(yI)}H${fx(cx + xi - ri)}Q${fx(cx + xi)},${fx(yI)} ${fx(cx + xi)},${fx(yI - ri)}V${fx(yW)}A${fx(cr)},${fx(cr)} 0 0 1 ${fx(cx + xo)},${fx(yW)}C${fx(cx + xo + b)},${fx(yW + (yBot - yW) * 0.42)} ${fx(cx + xo * 0.72)},${fx(yBot)} ${fx(cx)},${fx(yBot)}C${fx(cx - xo * 0.72)},${fx(yBot)} ${fx(cx - xo - b)},${fx(yW + (yBot - yW) * 0.42)} ${fx(cx - xo)},${fx(yW)}A${fx(cr)},${fx(cr)} 0 0 1 ${fx(cx - xi)},${fx(yW)}Z`;
  F.solid(large, dL, tone, { size: Math.min(2 * xo, yBot - yRim), line: true, lw: 1.2, attrs: { 'data-fk-ground': '' } });
  if (open) { small.setAttribute('transform', `translate(0,${-open})`); large.setAttribute('transform', `translate(0,${open})`); }
  const wide = xo + b * 0.6, ym = yW + (yBot - yW) * 0.35 + open;
  return { grp, small, large, top: [cx, yT - open], bottom: [cx, yBot + open], left: [cx - wide, ym], right: [cx + wide, ym], hw, rimTop: yRim + open };
}
/** a tRNA under a codon: its anticodon tiles point up into the codon's (the same fit), its stem ends at the bead */
function trna(p, { cx, yK, ac, G, P, beadY, faded = false }) {
  const grp = g(p);
  const h = P.H, yb = yK + h + 3, w = G.cw + 4, stem = Math.max(14, P.tile * 0.6);
  const body = faded ? fadeT(T.trna, 0.45) : T.trna;
  const [n0, n1, n2] = neckY(P, yb);
  const d = `M${fx(cx - w / 2)},${fx(yb - 2)}H${fx(cx + w / 2)}V${fx(yb + 8)}C${fx(cx + w / 2)},${fx(n1)} ${fx(cx + stem / 2)},${fx(n2)} ${fx(cx + stem / 2)},${fx(n0)}V${fx(beadY)}H${fx(cx - stem / 2)}V${fx(n0)}C${fx(cx - stem / 2)},${fx(n2)} ${fx(cx - w / 2)},${fx(n1)} ${fx(cx - w / 2)},${fx(yb + 8)}Z`;
  F.solid(grp, d, body, { size: 30, line: true, lw: 1, attrs: { 'data-fk-ground': '' } });
  [...ac].forEach((ch, j) => baseTile(grp, { x: cx + (j - 1) * G.pitch, y0: yK + h, dir: -1, ch, w: G.tile, h, tone: faded ? fadeT(T.anti, 0.5) : T.anti, ink: faded ? INK.type3 : INK.type, size: P.size - 2 }));
  return grp;
}
/**
 * a release factor in the tRNA's place: a protein shaped like a tRNA, its tip fitting the stop codon
 * where an anticodon would; its stem ends empty, where a tRNA carries its amino acid
 */
function releaseFactor(p, { cx, yK, codon, G, P, bottom }) {
  const grp = g(p);
  const w = G.cw + 4, d = 8, yb = yK + P.H + 3, stem = Math.max(14, P.tile * 0.6), sr = stem / 2;
  let top = '';
  [...codon].forEach((ch, j) => {
    const x = cx + (j - 1) * G.pitch, x0 = x - G.tile / 2, x1 = x + G.tile / 2;
    const s = 'AG'.includes(ch) ? 1 : -1, y = yK + 1.5;
    top += `L${fx(x0)},${fx(y)}`;
    if ('GC'.includes(ch)) { const r = G.tile * 0.27; top += `L${fx(x - r)},${fx(y)}A${fx(r)},${d} 0 0 ${s > 0 ? 0 : 1} ${fx(x + r)},${fx(y)}`; }
    else top += `L${fx(x0 + 2)},${fx(y)}L${fx(x)},${fx(y + s * d)}L${fx(x1 - 2)},${fx(y)}`;
    top += `L${fx(x1)},${fx(y)}`;
  });
  // the tRNA's body under the tip: a bar, then a stem, ending round and empty at `bottom`
  const [n0, n1, n2] = neckY(P, yb);
  const dd = `M${fx(cx - w / 2)},${fx(yK + 14)}${top}L${fx(cx + w / 2)},${fx(yK + 14)}V${fx(yb + 8)}C${fx(cx + w / 2)},${fx(n1)} ${fx(cx + sr)},${fx(n2)} ${fx(cx + sr)},${fx(n0)}V${fx(bottom - sr)}A${fx(sr)},${fx(sr)} 0 0 1 ${fx(cx - sr)},${fx(bottom - sr)}V${fx(n0)}C${fx(cx - sr)},${fx(n2)} ${fx(cx - w / 2)},${fx(n1)} ${fx(cx - w / 2)},${fx(yb + 8)}Z`;
  F.solid(grp, dd, T.rf, { size: 40, line: true, lw: 1.2 });
  return { grp, mid: [cx + sr, (n0 + bottom) / 2], edge: [cx + w / 2, yb + 20] };
}
/** where a tRNA-shaped body narrows to its stem: [end of the neck, its two curve controls] */
function neckY(P, yb) {
  const n = P.neck;
  return [yb + n, yb + 8 + (n - 8) * 0.643, yb + 8 + (n - 8) * 0.357];
}
/** an amino acid: hydrophobic a round ochre bead, charged a round blue bead with a drawn + or −, other a green rounded square */
function bead(p, x, y, r, aa, { fade = 0 } = {}) {
  const c = aaClass(aa);
  const role = fade ? fadeT(T[c], fade) : T[c];
  const grp = g(p);
  F.solid(grp, c === 'other' ? F.rrect(x, y, r * 1.8, r * 1.8, r * 0.45) : F.circleD(x, y, r), role, { size: r * 2, line: true, lw: 1 });
  if (c === 'pos' || c === 'neg') {
    const s = r * 0.5, col = fade ? mix(INK.white, INK.plate, fade) : INK.white, w = Math.max(1.6, r * 0.24);
    el('line', { x1: fx(x - s), y1: fx(y), x2: fx(x + s), y2: fx(y), stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
    if (c === 'pos') el('line', { x1: fx(x), y1: fx(y - s), x2: fx(x), y2: fx(y + s), stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
  }
  return grp;
}
/** a small arrowhead at (x, y) pointing along deg */
function arrowHead(p, x, y, deg, fill = INK.type2, s = 7) {
  const a = (deg * Math.PI) / 180;
  const pt = (dx, dy) => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)];
  return el('path', { d: F.polyD([pt(0, 0), pt(-s * 1.3, -s * 0.7), pt(-s * 1.3, s * 0.7)], true), fill }, p);
}
function arrow(p, x0, x1, y, col = INK.type2) {
  el('path', { d: `M${fx(x0)},${fx(y)}H${fx(x1 - 7)}`, fill: 'none', stroke: col, 'stroke-width': 1.6 }, p);
  arrowHead(p, x1, y, 0, col);
}
/**
 * Hemoglobin seen whole: four chains as lobes, α above and below (pale), β left and right (deep).
 * The right β carries the residue at position 6 (spot) on its outer edge; the left β has the
 * hydrophobic pocket that a valine there can fill. → { grp, spot, spotR, pocketAt, alpha, beta }
 */
function hemoglobin(p, { cx, cy, r, spot = 'Glu', pocket = true, fade = 0 }) {
  const grp = g(p);
  const lr = r * 0.62, off = r * 0.52, kr = r * 0.2;
  const aT = fade ? fadeT(T.alpha, fade) : T.alpha, bT = fade ? fadeT(T.beta, fade) : T.beta;
  const alpha = g(grp), beta = g(grp);
  F.solid(alpha, F.ellipseD(cx, cy - off, lr * 1.05, lr * 0.82), aT, { size: lr, line: true, lw: 1 });
  F.solid(alpha, F.ellipseD(cx, cy + off, lr * 1.05, lr * 0.82), aT, { size: lr, line: true, lw: 1 });
  const lx = cx - off * 1.05, rx = lr * 0.85, ry = lr;
  let pocketAt = null;
  if (pocket) {
    const pr = kr * 1.25, ang = Math.asin(Math.min(0.95, pr / ry));
    const ex = lx - rx * Math.cos(ang), eyT = cy - ry * Math.sin(ang), eyB = cy + ry * Math.sin(ang);
    F.solid(beta, `M${fx(ex)},${fx(eyT)}A${fx(rx)},${fx(ry)} 0 1 1 ${fx(ex)},${fx(eyB)}A${fx(pr)},${fx(pr)} 0 0 0 ${fx(ex)},${fx(eyT)}Z`, bT, { size: lr, line: true, lw: 1 });
    for (const a of [-55, 0, 55]) {
      const t = (a * Math.PI) / 180;
      F.dot(beta, ex + pr * Math.cos(t) * 1.3, cy + pr * Math.sin(t) * 1.3, Math.max(1.8, kr * 0.22), fade ? fadeT(T.oily, fade) : T.oily);
    }
    pocketAt = [ex, cy, pr];
  } else F.solid(beta, F.ellipseD(lx, cy, rx, ry), bT, { size: lr, line: true, lw: 1 });
  const bx = cx + off * 1.05;
  F.solid(beta, F.ellipseD(bx, cy, rx, ry), bT, { size: lr, line: true, lw: 1 });
  const sx = bx + rx + kr * 0.55;
  let spotG = null;
  if (spot) {
    spotG = g(grp);
    el('line', { x1: fx(bx + rx * 0.82), y1: fx(cy), x2: fx(sx), y2: fx(cy), stroke: bT.line, 'stroke-width': 2 }, spotG);
    bead(spotG, sx, cy, kr, spot, { fade });
  }
  return { grp, alpha, beta, spotG, spot: [sx, cy], spotR: kr, pocketAt, betaR: [bx, cy], alphaT: [cx, cy - off], w: sx + kr - (lx - rx) };
}
/** hemoglobin molecules in a row from cx0: joined knob-in-pocket (a fiber) or apart */
function molecules(p, { cx0, cy, r, n, spot, joined, fade = 0 }) {
  const mols = [];
  let cx = cx0;
  for (let k = 0; k < n; k++) {
    const m = hemoglobin(p, { cx, cy, r, spot, fade });
    m.cx = cx; mols.push(m);
    const off = cx - m.pocketAt[0];
    cx = joined ? m.spot[0] + off - m.spotR * 0.15 : m.spot[0] + off + m.spotR * 3.2;
  }
  return mols;
}
/** the folded beta chain: a compact blob, hydrophobic beads inside, charged ones round its edge */
function foldedChain(p, { cx, cy, r, fade = 0, seed = 4 }) {
  const grp = g(p);
  const role = fade ? fadeT(T.beta, fade) : T.beta;
  F.solid(grp, F.blobD(cx, cy, (a) => r * (1 + 0.06 * Math.sin(3 * a + seed) + 0.04 * Math.cos(5 * a))), { lit: mix(role.lit, INK.plate, 0.74), sh: mix(role.lit, INK.plate, 0.58), line: role.line }, { size: r, line: true, lw: 1.2 });
  const rnd = F.rng(seed), n = 14, br = Math.max(4.5, r * 0.1);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    bead(grp, cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86, br, i % 2 ? 'Lys' : 'Glu', { fade });
  }
  for (let i = 0; i < 10; i++) {
    const a = rnd() * Math.PI * 2, dd = Math.sqrt(rnd()) * r * 0.5;
    bead(grp, cx + Math.cos(a) * dd, cy + Math.sin(a) * dd, br, 'Leu', { fade });
  }
  return grp;
}
/** a developing red cell (bone marrow): the red cell's tone, still with a nucleus */
function devRedCell(p, { x, y, r }) {
  const b = F.tone('rbc', 'context');
  const grp = g(p);
  F.solid(grp, F.circleD(x, y, r), { lit: b.lit, sh: b.sh }, { size: r, line: b.line, lw: 1.4 });
  const nr = r * 0.44, nx = x - r * 0.08, ny = y - r * 0.05;
  F.solid(grp, F.circleD(nx, ny, nr), { lit: mix(INK.cond, b.lit, 0.66), sh: mix(INK.cond, b.lit, 0.56) }, { size: nr, line: false });
  return { grp, nuc: [nx, ny, nr] };
}
/** a sickled red cell: a rigid crescent with fibers along it */
function sickleCell(p, { x, y, r, ang = -16 }) {
  const b = F.tone('rbc', 'subject');
  const grp = g(p, { transform: `rotate(${ang} ${fx(x)} ${fx(y)})` });
  const d = `M${fx(x - r)},${fx(y)}C${fx(x - r * 0.62)},${fx(y - r)} ${fx(x + r * 0.62)},${fx(y - r)} ${fx(x + r)},${fx(y)}C${fx(x + r * 0.5)},${fx(y - r * 0.48)} ${fx(x - r * 0.5)},${fx(y - r * 0.48)} ${fx(x - r)},${fx(y)}Z`;
  F.solid(grp, d, { lit: b.lit, sh: b.sh }, { size: r * 0.5, line: b.line, lw: 1.4, rot: ang });
  for (const k of [0.56, 0.48, 0.4]) el('path', { d: `M${fx(x - r * 0.78)},${fx(y - r * 0.08)}Q${fx(x)},${fx(y - r * (k + 0.5))} ${fx(x + r * 0.78)},${fx(y - r * 0.08)}`, fill: 'none', stroke: T.beta.line, 'stroke-width': 1.6, opacity: 0.7 }, grp);
  return grp;
}

// ================================================================ layouts
// Desktop: all nine codons in the window, row names in its left margin, the coding tiles are the
// sandbox's control. Tablet: a five-codon window; compact: three. Both pan the window to what is
// working, and carry the whole sequence in a strip under the band (the sandbox's control there).
const LAYOUTS = { desktop: { w: 1152, h: 760 }, tablet: { w: 600, h: 926 }, compact: { w: 328, h: 872 } };
const BASE = { hS: 24, H: 32, lift: 54, yNum: 62, yC: 124, yR: 250, yEnv: 274, yM: 322, beadY: 452, codeY: 486, neck: 36, cup: 26, dy: 0 };
// narrower stages name the rows in caps over them, so the cytoplasm starts lower
const NARROW = { yEnv: 282, yM: 346, beadY: 472, codeY: 504, hS: 18 };
// The phone's rows are packed tighter, and from step 4 on its window looks dy lower (the rows move
// up by dy together, the envelope with them): the nucleus is idle there, the cytoplasm busy. The
// window's own coordinates are the step-1 view; draw() offsets those states by dy.
const GEO = {
  desktop: { ...BASE, tile: 32, pitch: 33, cgap: 9, X0: 146, K: 9, size: 19, win: [12, 40, 1128, 476], pore: 1120, pw: 26, band: [526, 760], strip: null },
  tablet: { ...BASE, ...NARROW, tile: 30, pitch: 32, cgap: 9, X0: 34, K: 5, size: 18, win: [8, 40, 584, 494], pore: 562, pw: 22, band: [540, 728], strip: { y: 744, per: 5, pad: 32, pitch: 34, cgap: 12, rowH: 80, ay: 64 } },
  compact: { ...BASE, ...NARROW, yNum: 55, yC: 120, yR: 244, yEnv: 274, yM: 326, beadY: 444, codeY: 476, neck: 28, cup: 20, dy: 46, tile: 27, pitch: 29, cgap: 10, X0: 24, K: 3, size: 17, win: [4, 40, 320, 420], pore: 313, pw: 18, band: [466, 622], strip: { y: 640, per: 3, pad: 31, pitch: 33, cgap: 12, rowH: 72, ay: 61 } },
};
// the rows a state's dy moves (the codon numbers stay at the window's top)
const ROWS_Y = ['yC', 'yL', 'yT', 'yR', 'yEnv', 'yM', 'beadY', 'codeY'];
const dyOf = (P, i) => (i >= 3 ? P.dy : 0);
for (const P of Object.values(GEO)) { P.yT = P.yC + 2 * P.H + 6; P.yL = P.yC - P.lift; }

/** the column grid, with codon k0 first in the window */
function grid(P, k0 = 0) {
  const { tile, pitch, cgap, X0 } = P;
  const cw = 2 * pitch + tile, cp = cw + cgap;
  return {
    k0, k1: Math.min(8, k0 + P.K - 1), cw, cp, tile, pitch,
    x: (i) => X0 + (Math.floor(i / 3) - k0) * cp + (i % 3) * pitch + tile / 2,
    cx: (k) => X0 + (k - k0) * cp + cw / 2,
    l: (i) => X0 + (Math.floor(i / 3) - k0) * cp + (i % 3) * pitch,
  };
}
// the window's first codon in each state (desktop shows all nine)
const K0 = {
  tablet: { s1: 0, s2: 3, s3: 0, s4: 4, s5: 4 },
  compact: { s1: 0, s2: 3, s3: 0, s4: 6, s5: 6 },
};
const k0Of = (P, s) => (P.K === 9 ? 0 : K0[P.name][s]);
const sandK0 = (P, k) => (P.K === 9 ? 0 : P.K === 5 ? clamp(k - 2, 0, 4) : clamp(k - 1, 0, 6));

// transcription in step 2: the polymerase holds codons 4–7 open; the copy so far is bases 0–22;
// its newest eight (15–22) sit on the template, base 23 is arriving, and 0–14 hang in their own lane
const BUB = { i0: 12, i1: 23, hy0: 15, hy1: 22, next: 23, lane1: 14 };
const RIBO_AT = { P: 7, A: 8 };

// ================================================================ the figure
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  injectCSS();
  let stepper = null, st = null;
  let E = null;               // the drawn scene (refilled by draw)
  let P = null;               // the current layout's geometry
  let mut = null;             // the sandbox's change: { k, j, b, i }
  let stepIndex = -1;
  let mutTl = null;
  let open = null;            // the tile whose choices are open: { i }
  const live = () => stepIndex === 5;

  ctx.track({ pause() { mutTl?.progress(1); }, resume() {}, stop() { mutTl?.kill(); mutTl = null; } });

  const names = F.namer(ctx, {
    order: () => (stepIndex === 5 ? ['column', 'aa', 'trna', 'rf', 'hb', 'cell'] : ['dna', 'pol', 'mrna', 'ribosome', 'trna', 'aa', 'fold', 'hb', 'cell']),
    onChange: (rec) => { for (const l of E?.labRoots || []) l.classList.toggle('is-off', !!rec); },
  });
  const nm = (node, kind, name, gloss, fill = INK.type) => (node ? names.add(node, { kind, name, gloss, fill }) : null);

  // ---------------------------------------------------------------- shared drawing helpers
  /** the ribosome over codons k and k + 1, the same size in every state: the small subunit down to just under the anticodons */
  function riboAt(p, G, k, { tone = T.riboDeep, open = 0, y = P.yM } = {}) {
    const cgap = G.cp - G.cw;
    const wide = P.K === 9, mid = P.K === 5;
    return ribosome(p, { cx: (G.cx(k) + G.cx(k + 1)) / 2, y, hw: G.cw + cgap / 2 + (P.K === 3 ? 4 : 6), hS: P.hS, ySplit: y + 3 + 2 * P.H + 6, yRim: y + 3 + P.H + 17, yBot: y + P.beadY - P.yM + P.cup, rim: wide ? 16 : mid ? 14 : 6, bulge: wide ? 14 : mid ? 10 : 0, tone, open });
  }
  /** the ribosome waiting for a message (steps 1–3): idle, so faint */
  function idleRibo(p, G, k, o) {
    const rb = riboAt(p, G, k, { tone: T.ribo, ...o });
    rb.grp.setAttribute('opacity', F.EMPH.faint);
    return rb;
  }
  /** the pore's name, beside it in the nucleus (above) or the cytoplasm (below) */
  function poreName(lab, { x, y, gloss = [], below = false, at = null }) {
    const lip = P.pore - P.pw / 2 - 1;
    return F.label(lab, { x, y, name: 'Pore', gloss, anchor: 'end', to: at || [lip, below ? P.yEnv + 13 : P.yEnv - 13] });
  }
  /** the DNA rows: coding strand (top, tiles hang down) and template (bottom, tiles point up) */
  function dnaRows(a, G, o) {
    const { seq = SEQ, emph = 'context', tLetters = 'all', bubble = null, changed = -1, deepCols = [], cInk = null, tInk = null } = o;
    const tc = T.dna(emph), tDeep = T.dna('subject');
    const ink = emph === 'subject' ? INK.type : INK.type2;
    const i0 = G.k0 * 3, i1 = G.k1 * 3 + 2;
    const xa = G.k0 === 0 ? G.l(0) - 12 : P.win[0] - 10, xb = G.k1 === 8 ? G.l(26) + P.tile + 12 : P.win[0] + P.win[2] + 10;
    const out = { coding: [], template: [], lifted: [] };
    const grp = g(a);
    // backbones (break marks where the DNA runs on beyond what is drawn)
    strand(grp, [[xa, P.yT], [xb, P.yT]], tc);
    if (bubble) {
      const b0 = G.l(bubble.i0) - 4, b1 = G.l(bubble.i1) + P.tile + 4;
      strand(grp, `M${fx(xa)},${P.yC}H${fx(b0 - 18)}C${fx(b0 - 6)},${P.yC} ${fx(b0 - 12)},${P.yL} ${fx(b0)},${P.yL}H${fx(b1)}C${fx(b1 + 12)},${P.yL} ${fx(b1 + 6)},${P.yC} ${fx(b1 + 18)},${P.yC}H${fx(xb)}`, tc);
    } else strand(grp, [[xa, P.yC], [xb, P.yC]], tc);
    if (G.k0 === 0) { breakMark(grp, xa - 7, P.yC); breakMark(grp, xa - 7, P.yT); }
    if (G.k1 === 8 && xb + 10 < P.win[0] + P.win[2]) { breakMark(grp, xb + 7, P.yC); breakMark(grp, xb + 7, P.yT); }
    for (let i = i0; i <= i1; i++) {
      const isCh = i === changed, deep = isCh || deepCols.includes(i);
      const showT = tLetters === 'all' || (Array.isArray(tLetters) && tLetters.includes(i)) || isCh;
      out.template[i] = baseTile(grp, { x: G.x(i), y0: P.yT - 3, dir: -1, ch: COMP[seq[i]], w: P.tile, tone: deep ? tDeep : tc, ink: deep ? INK.type : tInk || ink, letter: showT, bold: isCh, size: P.size });
      const inB = bubble && i >= bubble.i0 && i <= bubble.i1;
      const t = baseTile(grp, { x: G.x(i), y0: (inB ? P.yL : P.yC) + 3, dir: 1, ch: seq[i], w: P.tile, tone: deep ? tDeep : tc, ink: deep ? INK.type : cInk || ink, bold: isCh, lw: isCh ? 2 : 1, size: P.size });
      out.coding[i] = t;
      if (inB) out.lifted.push(t);
    }
    out.grp = grp;
    return out;
  }
  /** an mRNA row hanging from its backbone at `by`: tiles i0..i1 (deep, context or faint per base) */
  function mrnaRow(a, G, o) {
    const { seq = SEQ, by, i0 = G.k0 * 3, i1 = G.k1 * 3 + 2, emph = 'context', deep = [], faint = [], xEnd = null, changed = -1, startMark = true } = o;
    const grp = g(a), tiles = [];
    const x0 = i0 === 0 ? G.l(0) - 10 : Math.min(G.l(i0) - 10, P.win[0] - 10);
    const bb = strand(grp, [[x0, by], [xEnd ?? G.l(i1) + P.tile + 3, by]], T.rna(emph === 'subject' ? 'subject' : 'context'));
    if (i0 === 0 && startMark) breakMark(bb, x0 - 7, by);
    for (let i = i0; i <= i1; i++) {
      const e = deep.includes(i) ? 'subject' : faint.includes(i) ? 'faint' : emph;
      tiles[i] = baseTile(grp, { x: G.x(i), y0: by + 3, dir: 1, ch: rna(seq[i]), w: P.tile, tone: T.rna(e), ink: e === 'subject' ? INK.white : e === 'faint' ? INK.type3 : INK.type2, bold: i === changed, lw: i === changed ? 2 : 1, size: P.size });
    }
    return { grp, tiles, bb };
  }
  /** the amino-acid row: one bead per codon on the bead line, the code under it */
  function aaRow(a, lab, G, o) {
    const { seq = SEQ, to = 9, link = null, trimmed = false, stopAt = -1, unread = [], was = {}, fadeExcept = null, skipBead = [] } = o;
    const cs = codons(seq), grp = g(a), beads = [], codes = [];
    const linkPath = link ? el('path', { d: `M${fx(G.cx(link[0]))},${P.beadY}H${fx(G.cx(link[1]))}`, fill: 'none', stroke: INK.type3, 'stroke-width': 2 }, grp) : null;
    for (let k = G.k0; k <= G.k1; k++) {
      const x = G.cx(k);
      if (k === stopAt) {
        codes[k] = F.text(lab, x, P.codeY, 'Stop', 'fk-name', { anchor: 'middle', fill: T.rf.text });
        if (was[k]) wasText(lab, x, was[k]);
        continue;
      }
      if (unread.includes(k)) { F.text(lab, x, P.codeY, 'not read', 'fk-gloss', { anchor: 'middle', fill: INK.type3 }); continue; }
      if (k >= to) continue;
      const aa = tr(cs[k]);
      const met = trimmed && k === 0;
      const fade = met ? 0.72 : fadeExcept != null && fadeExcept !== k ? 0.45 : 0;
      if (!skipBead.includes(k)) beads[k] = bead(grp, x, P.beadY, P.K === 3 ? 10 : 11, aa, { fade });
      if (met) beads[k].classList.add('g2p-met');
      nm(beads[k], 'aa', cap(NAME[aa]), met ? ['Methionine: the start signal’s amino acid,', 'trimmed off the finished chain'] : [`${CLASS_GLOSS[aaClass(aa)]}.`, k === 0 ? 'Made from the start codon' : `Amino acid ${k} of the chain`], beadRole(aa).text || INK.type);
      codes[k] = F.text(lab, x, P.codeY, aa, 'fk-name', { anchor: 'middle', fill: met ? INK.type3 : fadeExcept != null && fadeExcept !== k ? INK.type2 : INK.type });
      if (met) F.text(lab, x, P.codeY + 16, 'trimmed', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
      if (was[k]) wasText(lab, x, was[k]);
    }
    return { grp, beads, codes, link: linkPath, linkLen: link ? G.cx(link[1]) - G.cx(link[0]) : 0 };
  }
  /** what the changed codon's amino acid was, under its code (name size: it is the change's readout) */
  const wasText = (lab, x, aa) => F.text(lab, x, P.codeY + 18, `was ${aa}`, 'fk-name', { anchor: 'middle', fill: INK.type2 });
  /** the count past the window's last amino acid */
  const moreText = (lab) => F.text(lab, P.win[0] + P.win[2] - 8, P.codeY + (P.K === 9 ? 22 : P.K === 3 ? 20 : 26), '+ 138 more', 'fk-name', { anchor: 'end', fill: INK.type2 });
  /** codon numbers over the window's columns */
  function numbers(lab, G) {
    for (let k = G.k0; k <= G.k1; k++) F.caps(lab, G.cx(k), P.yNum, cname(k), { anchor: 'middle', fill: INK.type3 });
  }
  /** a row's name: in the desktop margin as a label; on narrower stages as caps over the row */
  function rowName(lab, y, name, gloss = [], fill = INK.type) {
    if (P.K === 9) return F.label(lab, { x: 26, y, name, gloss, fill });
    return null;
  }
  /** the paper column that lights codon k from the DNA to its amino acid: one box in the nucleus, one in the cytoplasm */
  function column(p, G, k) {
    const x = fx(G.cx(k) - G.cw / 2 - 7), w = fx(G.cw + 14);
    const grp = g(p);
    el('rect', { x, y: fx(P.yC - 10), width: w, height: fx(P.yT + 12 - (P.yC - 10)), rx: 8, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1, 'data-fk-ground': '' }, grp);
    el('rect', { x, y: fx(P.yM - 10), width: w, height: fx(P.codeY + 27 - (P.yM - 10)), rx: 8, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1, 'data-fk-ground': '' }, grp);
    return grp;
  }
  /** the band's class key */
  function legend(lab, x, y) {
    F.caps(lab, x, y, 'Amino acids', { fill: INK.type2 });
    const items = [['Leu', 'Hydrophobic', ''], ['Lys', 'Charged', '+ or −'], ['Thr', 'Other', '']];
    const grp = g(lab);
    items.forEach(([aa, n, gl], i) => {
      const yy = y + 30 + i * 32;
      if (aa === 'Lys') { bead(grp, x + 9, yy, 9, 'Lys'); bead(grp, x + 31, yy, 9, 'Glu'); } else bead(grp, x + 9, yy, 9, aa);
      F.text(lab, aa === 'Lys' ? x + 50 : x + 28, yy + 5, [[n, 'fk-name', INK.type], gl ? [` ${gl}`, 'fk-gloss', INK.type2] : null].filter(Boolean), 'fk-name');
    });
    return grp;
  }
  function legendRow(lab, x, y) {
    const grp = g(lab);
    bead(grp, x + 8, y, 8, 'Leu'); F.text(lab, x + 21, y + 4.5, 'Hydrophobic', 'fk-gloss', { fill: INK.type });
    bead(grp, x + 112, y, 8, 'Lys'); bead(grp, x + 131, y, 8, 'Glu'); F.text(lab, x + 144, y + 4.5, 'Charged', 'fk-gloss', { fill: INK.type });
    bead(grp, x + 213, y, 8, 'Thr'); F.text(lab, x + 226, y + 4.5, 'Other', 'fk-gloss', { fill: INK.type });
    return grp;
  }
  /** the pairing rule at a size where the fit reads */
  function pairKey(band, lab, x, y, pairs, { w = 54, h = 54, step = 170, under = false } = {}) {
    F.caps(lab, x, y, 'Only partners fit', { fill: INK.type2 });
    const grp = g(band);
    pairs.forEach(([a, b, rnaB, gloss], i) => {
      const cx = x + w / 2 + i * step, y0 = y + 20, fs = Math.round(w * 0.5);
      baseTile(grp, { x: cx, y0, dir: 1, ch: a, w, h, d: Math.max(9, h * 0.22), tone: T.dna('subject'), size: fs, lw: 1.2 });
      baseTile(grp, { x: cx, y0: y0 + 2 * h + 1, dir: -1, ch: b, w, h, d: Math.max(9, h * 0.22), tone: rnaB ? T.rna('subject') : T.dna('subject'), ink: rnaB ? INK.white : INK.type, size: fs, lw: 1.2 });
      if (under) F.lines(lab, x + i * step, y0 + 2 * h + 20, gloss, 'fk-gloss', { fill: INK.type2 });
      else F.lines(lab, cx + w / 2 + 12, y0 + h + 5, gloss, 'fk-gloss', { fill: INK.type2 });
    });
    nm(grp, 'dna', 'Base pairs', ['A fits only T (or U, in RNA), and G fits', 'only C: each strand fixes the other'], INK.type);
  }
  /** the developing red cell, ringed where the window looks */
  function devCell(band, lab, { cx, cy, r, gloss, connect = true, thread = false, labelAt }) {
    const c = devRedCell(band, { x: cx, y: cy, r });
    const [nx, ny, nr] = c.nuc;
    const a = -0.8, rx = nx + nr * Math.cos(a), ry = ny + nr * Math.sin(a), rr = Math.max(8, r * 0.11);
    el('circle', { cx: fx(rx), cy: fx(ry), r: fx(rr), fill: 'none', stroke: INK.lead, 'stroke-width': 1.2 }, band);
    if (connect) {
      const [wx, wy, ww, wh] = P.win, yb = wy + wh;
      for (const bx of [wx + ww - Math.min(330, ww * 0.55), wx + ww]) {
        const t = Math.atan2(yb - ry, bx - rx);
        el('line', { x1: fx(rx + Math.cos(t) * rr), y1: fx(ry + Math.sin(t) * rr), x2: fx(bx), y2: fx(yb), stroke: INK.lead, 'stroke-width': 1 }, band);
      }
    }
    let ribo = null;
    if (thread) {
      const d = `M${fx(nx - nr * 0.3)},${fx(ny + nr * 0.2)}C${fx(nx - nr * 0.2)},${fx(ny + nr * 1.05)} ${fx(nx - nr * 1.0)},${fx(ny + nr * 0.95)} ${fx(nx - nr * 1.5)},${fx(ny + nr * 1.2)}`;
      el('path', { d, fill: 'none', stroke: T.rna().line, 'stroke-width': 4.6, 'stroke-linecap': 'round' }, band);
      el('path', { d, fill: 'none', stroke: T.rna().lit, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, band);
      F.solid(band, F.ellipseD(nx - nr * 1.66, ny + nr * 1.26, 7, 5.5), T.riboDeep, { size: 8, line: true, lw: 1 });
      ribo = [nx - nr * 1.66, ny + nr * 1.26];
    }
    const L0 = labelAt || { x: cx - r - 18, y: cy + 4, anchor: 'end' };
    F.label(lab, { x: L0.x, y: L0.y, name: 'Developing red cell', gloss, fill: RBC_TEXT, anchor: L0.anchor });
    nm(c.grp, 'cell', 'Developing red blood cell', ['In the bone marrow. It still has a nucleus;', 'it loses it before entering the blood'], RBC_TEXT);
    return { ...c, ribo, cx, cy, r };
  }
  function matureCell(band, lab, { x, y, r, name = 'Red blood cell, no nucleus', labelAt, emph = 'subject' }) {
    const c = F.redBloodCell(band, { x, y, r, emph });
    if (name) F.label(lab, { x: labelAt?.x ?? x, y: labelAt?.y ?? y - r - 14, name, gloss: [], fill: RBC_TEXT, anchor: labelAt?.anchor ?? 'middle' });
    nm(c.grp, 'cell', 'Red blood cell', ['Packed with hemoglobin; it lost its', 'nucleus as it matured'], RBC_TEXT);
    return c;
  }

  // ---------------------------------------------------------------- the strip (tablet and phone)
  /** the whole sequence: nine codons of three letters over strand bars, numbers and amino acids */
  function strip(p, lab, o) {
    const S = P.strip;
    if (!S) return null;
    const { mode = 'dna', seq = SEQ, aaTo = 0, reading = -1, changed = -1, buttons = false, stopAt = -1, trimmed = false } = o;
    const cw = 2 * S.pitch + S.pad, cp = cw + S.cgap;
    const x0 = (P.w - (S.per * cw + (S.per - 1) * S.cgap)) / 2;
    const grp = g(p), out = { grp, tiles: [], xs: [], ys: [], x0, cw, cp };
    F.caps(lab, x0, S.y, mode === 'dna' ? 'DNA · coding strand' : 'mRNA copy · part of the message', { fill: mode === 'dna' ? INK.type2 : T.rna().text });
    const cs = codons(seq);
    const bar = mode === 'dna' ? F.DNA.strand : T.rna('subject');
    const chK = changed >= 0 ? Math.floor(changed / 3) : -1;
    for (let k = 0; k < 9; k++) {
      const r = Math.floor(k / S.per), c = k % S.per;
      const cx0 = x0 + c * cp, top = S.y + 14 + r * S.rowH, mx = cx0 + cw / 2;
      if (k === reading) el('rect', { x: fx(cx0 - 4), y: fx(top - 3), width: fx(cw + 8), height: 50, rx: 8, fill: 'none', stroke: INK.type, 'stroke-width': 1.4 }, grp);
      for (let j = 0; j < 3; j++) {
        const i = k * 3 + j, tx = cx0 + j * S.pitch + S.pad / 2;
        const isCh = i === changed;
        const cell = g(grp);
        if (buttons) el('rect', { class: 'g2p-pad', x: fx(tx - S.pad / 2), y: fx(top), width: S.pad, height: 44, rx: 6, fill: INK.paper, stroke: isCh ? INK.type : INK.frame, 'stroke-width': isCh ? 2 : 1, 'data-fk-ground': '' }, cell);
        const t = F.nucleotide(cell, { x: tx, y: top + 27, ch: mode === 'rna' ? rna(seq[i]) : seq[i], pitch: S.pad + 3, cls: 'fk-head', tone: bar, barH: 5, barDy: 9 });
        if (isCh && t) t.setAttribute('style', `${t.getAttribute('style') || ''};font-weight:750`);
        out.tiles[i] = cell; out.xs[i] = tx; out.ys[i] = top;
      }
      const ay = top + S.ay;
      const num = [`${cname(k)} · `, 'fk-gloss', INK.type3];
      if (k === stopAt) F.text(lab, mx, ay, [num, ['Stop', 'fk-name', T.rf.text]], 'fk-name', { anchor: 'middle' });
      else if (stopAt >= 0 && k > stopAt) F.text(lab, mx, ay, [num, ['not read', 'fk-gloss', INK.type3]], 'fk-gloss', { anchor: 'middle' });
      else if (k < aaTo) {
        const aa = tr(cs[k]), met = trimmed && k === 0;
        const t = F.text(lab, mx + 10, ay, met ? [['Met ', 'fk-name', INK.type3], ['trimmed', 'fk-gloss', INK.type3]] : [num, [aa, 'fk-name', k === chK ? INK.type : INK.type2]], 'fk-name', { anchor: 'middle' });
        const w = t.getComputedTextLength ? t.getComputedTextLength() : 60;
        const bx = mx + 10 - w / 2 - (k === chK ? 17 : 13);
        bead(grp, bx, ay - 5, 7, aa, { fade: met ? 0.7 : 0 });
        if (k === chK) el('circle', { cx: fx(bx), cy: fx(ay - 5), r: 10.5, fill: 'none', stroke: INK.type, 'stroke-width': 1.4 }, grp);
      } else F.text(lab, mx, ay, cname(k), 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
    }
    return out;
  }

  // ================================================================ the steps' layers
  function layer(i) {
    const ly = { art: g(E.mid, { class: `g2p-l${i}` }), band: g(E.bandRoot), lab: g(E.labRoot), anim: {} };
    E.layers[i] = ly;
    return ly;
  }
  const midY = () => (P.band[0] + P.band[1]) / 2;

  function s1(ly) {
    const G = grid(P, k0Of(P, 's1'));
    const { art, band, lab } = ly;
    const rk = P.K === 9 ? G.k0 : G.k1 - 1;   // narrow stages keep the waiting ribosome clear of the row names
    // the phone's short cytoplasm holds it just under the envelope, its subunits a little apart
    const rb = idleRibo(art, G, rk, P.K === 3 ? { open: 4, y: P.yEnv + 8 + 6 + P.hS + 4 } : { open: 12 });
    const D = dnaRows(art, G, { emph: 'subject', tLetters: 'all' });
    nm(D.grp, 'dna', 'DNA', ['Two strands; each base pairs with', 'its partner across the middle'], INK.type);
    numbers(lab, G);
    const xa = G.l(G.k0 * 3), xb = G.l(G.k1 * 3 + 2) + P.tile, yb = P.yC - 16;
    el('path', { d: P.K === 9 ? F.bracketD(xa, xb, yb, 1, 6) : `M${fx(xa)},${fx(yb + 6)}V${fx(yb)}H${fx(xb + 10)}`, fill: 'none', stroke: INK.type2, 'stroke-width': 1.2 }, lab);
    if (P.K === 9) {
      F.label(lab, { x: (xa + xb) / 2, y: yb - 28, name: 'HBB gene (beta-globin)', gloss: ['the first 27 letters of its protein-coding part'], anchor: 'middle' });
      rowName(lab, P.yC + 26, 'DNA', ['coding strand']);
      F.text(lab, 26, P.yT - 6, 'template strand', 'fk-gloss', { fill: INK.type2 });
      F.label(lab, { x: rb.right[0] + 20, y: P.yM + 66, name: 'Ribosome', gloss: ['waiting for a message'], fill: INK.type3, glossFill: INK.type3 });
      poreName(lab, { x: P.pore - 26, y: P.yEnv - 22 });
      pairKey(band, lab, 170, P.band[0] + 28, [['A', 'T', false, ['A fits T']], ['G', 'C', false, ['G fits C']]], { w: 70, h: 74, step: 250 });
      devCell(band, lab, { cx: 1000, cy: midY() + 6, r: 98, gloss: ['in the bone marrow;', 'it still has its nucleus'] });
    } else {
      const sm = P.K === 3;
      F.label(lab, { x: 12, y: yb - 26, name: 'HBB gene (beta-globin)', gloss: ['the start of its protein-coding part'] });
      F.label(lab, { x: 12, y: P.yT + (sm ? 21 : 24), name: 'DNA', gloss: ['coding strand on top,', 'template strand below'] });
      F.label(lab, sm ? { x: 12, y: P.yEnv + 86, name: 'Ribosome', gloss: ['waiting for a', 'message'], fill: INK.type3, glossFill: INK.type3 } : { x: 12, y: P.yM + 150, name: 'Ribosome', gloss: ['waiting for a message'], fill: INK.type3, glossFill: INK.type3 });
      poreName(lab, { x: P.pore - (sm ? 17 : 26), y: P.yEnv - 22 });
      pairKey(band, lab, 12, P.band[0] + (sm ? 16 : 24), [['A', 'T', false, ['A fits T']], ['G', 'C', false, ['G fits C']]], sm ? { w: 40, h: 42, step: 92, under: true } : { w: 54, h: 52, step: 150 });
      devCell(band, lab, sm ? { cx: 262, cy: P.band[0] + 66, r: 48, gloss: ['still has its nucleus'], labelAt: { x: 316, y: P.band[0] + 138, anchor: 'end' }, connect: false } : { cx: 500, cy: midY() - 14, r: 70, gloss: ['in the bone marrow;', 'it still has its nucleus'], labelAt: { x: 418, y: midY() + 46, anchor: 'end' } });
    }
    nm(rb.grp, 'ribosome', 'Ribosome', ['The protein-building machine: a small', 'and a large subunit, apart until a message comes'], T.ribo.text);
    strip(band, lab, { mode: 'dna' });
  }

  function s2(ly) {
    const G = grid(P, k0Of(P, 's2'));
    const { art, band, lab } = ly;
    if (P.K === 9) idleRibo(art, G, G.k0, { open: 12 });
    const rt = T.rna('subject');
    const pol = F.solid(art, F.rrect((G.l(BUB.i0) - 16 + G.l(BUB.i1) + P.tile + 20) / 2, (P.yL - 7 + P.yR + 10) / 2, G.l(BUB.i1) + P.tile + 20 - (G.l(BUB.i0) - 16), P.yR + 10 - (P.yL - 7), 24), T.pol, { size: 60, line: true, lw: 1.2, attrs: { 'data-fk-ground': '' } });
    const D = dnaRows(art, G, { emph: 'context', tLetters: 'all', bubble: BUB });
    ly.anim.lifted = D.lifted;
    // the hybrid: the newest eight bases on the template
    const vis = (i) => i >= G.k0 * 3 && i <= G.k1 * 3 + 2;
    const copy = g(art), hy = g(art), lane = g(art), arrive = g(art);
    // the copy is one strand: where its newest eight bases end, it peels off the template, drops
    // through the gap between two codons (past the template's backbone) and runs back along its lane
    const i0 = G.k0 * 3, l0 = G.l(i0) - (i0 === 0 ? 10 : 30);
    const xg = G.l(BUB.hy0) - (G.cp - G.cw) / 2, rc = 6;
    strand(copy, `M${fx(G.l(BUB.hy1) + P.tile + 2)},${P.yC}H${fx(xg + rc)}Q${fx(xg)},${P.yC} ${fx(xg)},${P.yC + rc}V${P.yR - rc}Q${fx(xg)},${P.yR} ${fx(xg - rc)},${P.yR}H${fx(l0)}`, rt);
    ly.anim.hy = [];
    for (let i = BUB.hy0; i <= BUB.hy1; i++) if (vis(i)) ly.anim.hy.push(baseTile(hy, { x: G.x(i), y0: P.yC + 3, dir: 1, ch: rna(SEQ[i]), w: P.tile, tone: rt, ink: INK.white, size: P.size }));
    // the base arriving over its socket
    if (vis(BUB.next)) {
      strand(arrive, [[G.l(BUB.next) - 2, P.yC - 10], [G.l(BUB.next) + P.tile + 2, P.yC - 10]], rt);
      baseTile(arrive, { x: G.x(BUB.next), y0: P.yC - 7, dir: 1, ch: rna(SEQ[BUB.next]), w: P.tile, tone: rt, ink: INK.white, size: P.size });
    }
    // the copy made so far, in its own lane under the template, still column for column
    if (i0 === 0) breakMark(lane, l0 - 7, P.yR);
    ly.anim.lane = [];
    for (let i = i0; i <= BUB.lane1; i++) ly.anim.lane.push(baseTile(lane, { x: G.x(i), y0: P.yR - 3, dir: -1, ch: rna(SEQ[i]), w: P.tile, tone: rt, ink: INK.white, size: P.size }));
    ly.anim.pol = pol.grp; ly.anim.arrive = arrive;
    // named on the clamp's empty lower part, so its ring does not run through the letters
    const polHit = el('rect', { x: fx(G.l(BUB.hy0) - 6), y: fx(P.yT + 8), width: fx(G.l(BUB.i1) + P.tile + 14 - (G.l(BUB.hy0) - 6)), height: fx(P.yR + 6 - P.yT - 8), fill: 'transparent' }, pol.grp);
    polHit.classList.add('g2p-pol');
    nm(polHit, 'pol', 'RNA polymerase', ['Opens about a dozen bases of DNA,', 'builds the copy on the template strand,', 'and lets the DNA close behind it'], T.pol.text);
    nm(lane, 'mrna', 'Messenger RNA (mRNA)', ['The copy: each base fits the template’s,', 'so it reads like the coding strand,', 'with U where DNA has T'], rt.text);
    nm(D.grp, 'dna', 'DNA', ['Opened only where the polymerase is;', 'closed again behind it'], INK.type);
    numbers(lab, G);
    if (P.K === 9) {
      rowName(lab, P.yC + 26, 'DNA', ['coding strand']);
      F.text(lab, 26, P.yT - 6, 'template strand', 'fk-gloss', { fill: INK.type2 });
      rowName(lab, P.yR - 36, 'mRNA copy', ['part of the', 'message'], rt.text);
      F.label(lab, { x: G.l(BUB.i1) + P.tile + 20, y: P.yEnv + 40, name: 'RNA polymerase', gloss: ['copies a short stretch,', 'base by base'], fill: T.pol.text, anchor: 'end', to: [G.cx(6), P.yR + 9] });
      poreName(lab, { x: P.pore - 26, y: P.yEnv - 22 });
      pairKey(band, lab, 160, P.band[0] + 30, [['A', 'T', false, ['A fits T']], ['G', 'C', false, ['G fits C']], ['A', 'U', true, ['U takes T’s', 'place in RNA']]], { w: 66, h: 72, step: 200 });
      devCell(band, lab, { cx: 1000, cy: midY() + 6, r: 98, gloss: ['in the bone marrow'] });
    } else {
      const sm = P.K === 3;
      F.text(lab, 12, P.yC - 10, 'coding strand', 'fk-gloss', { fill: INK.type2 });
      const lx2 = G.x(BUB.i0);
      F.label(lab, { x: 12, y: P.yM + 6, name: 'mRNA copy', gloss: sm ? ['part of the', 'message'] : ['part of the message'], fill: rt.text, to: [lx2, P.yR + 4], from: [sm ? 98 : 96, P.yM + 1] });
      // the polymerase fills the nucleus's corner here: the pore is named under the envelope
      F.label(lab, { x: P.w - 12, y: P.yM + 6, name: 'RNA polymerase', gloss: ['copies a short stretch,', 'base by base'], fill: T.pol.text, anchor: 'end', to: [G.cx(5) + (sm ? -6 : 10), P.yR + 10] });
      poreName(lab, { x: P.pore - (sm ? 14 : 26), y: P.yEnv + (sm ? 32 : 30), below: true });
      pairKey(band, lab, 12, P.band[0] + (sm ? 16 : 24), [['A', 'T', false, ['A fits T']], ['G', 'C', false, ['G fits C']], ['A', 'U', true, sm ? ['U takes', 'T’s place'] : ['U takes T’s', 'place in RNA']]], sm ? { w: 38, h: 40, step: 104, under: true } : { w: 50, h: 52, step: 168 });
    }
    strip(band, lab, { mode: 'rna', seq: SEQ });
  }

  function s3(ly) {
    const G = grid(P, k0Of(P, 's3'));
    const { art, band, lab } = ly;
    const rt = T.rna('subject');
    const rb = P.K === 9 ? idleRibo(art, G, G.k0, { open: 10 }) : null;
    dnaRows(art, G, { emph: 'context', tLetters: 'all', tInk: INK.type3 });
    // the route the copy takes: along its lane (3′ end first in the picture, so it can turn), back
    // under itself to the pore (5′ end leading), down through it and left along the cytoplasm row
    const i1 = G.k1 * 3 + 2, xs = G.l(G.k0 * 3) - 10, xr = Math.min(P.pore - 30, G.l(i1) + P.tile + 6), px = P.pore;
    const ySub = P.yR + 13, yLane = P.yR;
    const route = `M${fx(px + 60)},${yLane}H${fx(xs)}C${fx(xs - 16)},${yLane} ${fx(xs - 16)},${ySub} ${fx(xs)},${ySub}H${fx(px - 18)}C${fx(px - 4)},${ySub} ${fx(px)},${ySub + 4} ${fx(px)},${ySub + 16}V${fx(P.yM - 22)}C${fx(px)},${fx(P.yM - 6)} ${fx(px - 8)},${P.yM} ${fx(px - 24)},${P.yM}H${fx(xs)}`;
    const thread = g(art);
    const tLine = el('path', { d: route, fill: 'none', stroke: rt.line, 'stroke-width': 6.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, thread);
    const tLit = el('path', { d: route, fill: 'none', stroke: rt.lit, 'stroke-width': 3.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, thread);
    const total = tLine.getTotalLength();
    const rowLen = (px - 24) - xs, legEnd = total - rowLen;
    const lenT = rowLen + (P.yM - 22 - (ySub + 16)) + 48;            // the 27 bases, the pore and a tail in the nucleus
    for (const pth of [tLine, tLit]) pth.setAttribute('stroke-dasharray', `${fx(lenT)} ${fx(total + 10)}`);
    const off0 = -((px + 60 - xs) - lenT), offEnd = -(total - lenT);
    for (const pth of [tLine, tLit]) pth.setAttribute('stroke-dashoffset', fx(offEnd));
    ly.anim.thread = [tLine, tLit]; ly.anim.threadFrom = off0; ly.anim.threadTo = offEnd;
    void legEnd;
    // the copy, re-lettered in the cytoplasm
    const M = mrnaRow(art, G, { by: P.yM, emph: 'subject', xEnd: Math.min(px - 24, G.l(i1) + P.tile + 3) });
    ly.anim.cyto = [M.bb, ...M.tiles.filter(Boolean)];
    nm(M.grp, 'mrna', 'Messenger RNA (mRNA)', ['The copy, now in the cytoplasm.', 'Only part of it is drawn: the full message', 'has more before and after these 27 letters'], rt.text);
    if (rb) nm(rb.grp, 'ribosome', 'Ribosome', ['The protein-building machine: a small', 'and a large subunit, closing on the message'], T.ribo.text);
    numbers(lab, G);
    if (P.K === 9) {
      rowName(lab, P.yC + 26, 'DNA', ['stays in the', 'nucleus'], INK.type2);
      rowName(lab, P.yM + 24, 'mRNA copy', ['part of the', 'message'], rt.text);
      F.label(lab, { x: px + 18, y: P.yM + 80, name: 'Pore', gloss: ['the rest of the', 'message follows'], anchor: 'end', to: [px, P.yEnv + 12] });
      F.label(lab, { x: rb.right[0] + 18, y: P.yM + 108, name: 'Ribosome', gloss: ['the protein-building machine'], fill: T.ribo.text, to: [G.cx(1) + 10, P.yM + 92] });
      const c = devCell(band, lab, { cx: 640, cy: midY() + 4, r: 108, gloss: ['in the bone marrow'], thread: true, labelAt: { x: 774, y: midY() + 30, anchor: 'start' } });
      F.label(lab, { x: c.ribo[0] - 40, y: c.ribo[1] - 20, name: 'mRNA', gloss: ['out of the nucleus,', 'to a ribosome'], anchor: 'end', fill: rt.text, to: [c.ribo[0] - 8, c.ribo[1]] });
    } else {
      F.caps(lab, 12, P.yT + 26, 'DNA · stays in the nucleus', { fill: INK.type2 });
      F.caps(lab, 12, P.yM - 12, 'mRNA copy · part of the message', { fill: rt.text });
      F.label(lab, { x: P.w - 12, y: P.yM + 92, name: 'Pore', gloss: ['the rest of the', 'message follows'], anchor: 'end', to: [px - 2, P.yEnv + 12] });
      const sm = P.K === 3;
      const c = devCell(band, lab, sm ? { cx: 236, cy: P.band[0] + 76, r: 62, gloss: ['in the bone marrow'], thread: true, connect: false, labelAt: { x: 12, y: P.band[0] + 22, anchor: 'start' } } : { cx: 330, cy: midY() + 2, r: 80, gloss: ['in the bone marrow'], thread: true, labelAt: { x: 428, y: midY() - 34, anchor: 'start' } });
      F.label(lab, { x: c.ribo[0] - (sm ? 14 : 30), y: c.ribo[1] + (sm ? 28 : 10), name: 'mRNA', gloss: ['out to a ribosome'], anchor: 'end', fill: rt.text, to: [c.ribo[0] - 8, c.ribo[1]] });
    }
    strip(band, lab, { mode: 'rna', seq: SEQ });
  }

  function s4(ly) {
    const G = grid(P, k0Of(P, 's4'));
    const { art, band, lab } = ly;
    const rt = T.rna('subject');
    const cs = codons(SEQ), { P: kP, A: kA } = RIBO_AT;
    const yK = P.yM + 3 + P.H;
    dnaRows(art, G, { emph: 'context', tLetters: 'all', tInk: INK.type3 });
    const mv = g(art);       // the ribosome and its tRNAs, moved along the message as one
    const rb = riboAt(mv, G, kP);
    const M = mrnaRow(art, G, { by: P.yM, emph: 'context', deep: [kP * 3, kP * 3 + 1, kP * 3 + 2, kA * 3, kA * 3 + 1, kA * 3 + 2], xEnd: P.win[0] + P.win[2] + 10 });
    art.insertBefore(mv, M.grp);
    const tr1 = trna(art, { cx: G.cx(kP), yK, ac: anticodon(rna(cs[kP])), G, P, beadY: P.beadY });
    const tr2 = trna(art, { cx: G.cx(kA), yK, ac: anticodon(rna(cs[kA])), G, P, beadY: P.beadY });
    const A = aaRow(art, lab, G, { to: 9, link: [G.k0, kP] });
    const ar = g(art);
    el('path', { d: `M${fx(G.cx(kP) + 15)},${P.beadY}H${fx(G.cx(kA) - 22)}`, fill: 'none', stroke: INK.type, 'stroke-width': 1.6, 'stroke-dasharray': '2 4' }, ar);
    arrowHead(ar, G.cx(kA) - 14, P.beadY, 0, INK.type);
    if (A.link) { A.link.setAttribute('stroke-dasharray', `${fx(A.linkLen)} ${fx(A.linkLen + 10)}`); }
    const late = g(lab);
    ly.anim = { rib: rb, mv, trnas: [tr1, tr2, ar], beads: A.beads, codes: A.codes, dx: G.cx(G.k0 === 0 ? 0 : G.k0) - G.cx(kP), link: A.link, linkLen: A.linkLen, late };
    nm(rb.small, 'ribosome', 'Ribosome, small subunit', ['Holds the message and checks', 'each codon–anticodon fit'], T.ribo.text);
    nm(rb.large, 'ribosome', 'Ribosome, large subunit', ['Joins each new amino acid', 'to the growing chain'], T.ribo.text);
    rb.large.classList.add('g2p-ribo-large');
    nm(tr1, 'trna', 'Transfer RNA (tRNA)', ['Its anticodon fits codon 7 (GAG); it holds', 'the chain so far, ending in glutamic acid'], rt.text);
    nm(tr2, 'trna', 'Transfer RNA (tRNA)', ['Its anticodon fits codon 8 (AAG);', 'it brings lysine'], rt.text);
    numbers(lab, G);
    if (P.K === 9) {
      rowName(lab, P.yC + 26, 'DNA', [], INK.type2);
      rowName(lab, P.yM + 24, 'mRNA copy', ['part of the', 'message'], rt.text);
      rowName(lab, P.beadY + 5, 'Amino acids', ['one per codon']);
      const xl = Math.min(G.cx(kP) - G.cw / 2 - 30, rb.left[0] - 10);
      F.label(late, { x: xl, y: P.yM + 76, name: 'tRNA', gloss: ['fits one codon;', 'carries its amino acid'], fill: rt.text, anchor: 'end', to: [G.cx(kP) - G.cw / 2 - 2, yK + P.H + 14] });
      F.label(late, { x: xl, y: P.yM - 26, name: 'Ribosome', gloss: ['moves on three bases at a time'], fill: T.ribo.text, anchor: 'end', to: [rb.top[0] - rb.hw + 14, P.yM - 10] });
      moreText(lab);
      poreName(lab, { x: P.pore - 26, y: P.yEnv - 22 });
      legend(lab, 26, P.band[0] + 36);
      devCell(band, lab, { cx: 1000, cy: midY() + 6, r: 98, gloss: [] });
    } else {
      F.caps(lab, 12, P.yT + 26, 'DNA', { fill: INK.type3 });
      F.caps(lab, 12, P.yM - 12, 'mRNA copy', { fill: rt.text });
      const sm = P.K === 3;
      moreText(lab);
      poreName(lab, { x: P.pore - (sm ? 17 : 26), y: P.yEnv - 22 });
      if (sm) {
        F.label(late, { x: 12, y: yK + P.H + 34, name: 'tRNA', gloss: [], fill: rt.text, to: [G.cx(kP) - G.cw / 2 - 2, yK + P.H + 14] });
        F.label(late, { x: 12, y: P.band[0] + 22, name: 'Ribosome', gloss: ['moves on three bases at a time'], fill: T.ribo.text, to: [rb.bottom[0], rb.bottom[1] - 4], from: [rb.bottom[0], P.band[0] + 8] });
        F.lines(lab, 12, P.band[0] + 68, ['A tRNA’s three bases fit one codon;', 'it carries that codon’s amino acid.'], 'fk-gloss', { fill: INK.type2 });
        legendRow(lab, 12, P.band[0] + 118);
      } else {
        F.label(late, { x: 12, y: P.yM + 70, name: 'tRNA', gloss: ['its three bases fit one codon;', 'it carries that codon’s amino acid'], fill: rt.text, to: [G.cx(kP) - G.cw / 2 - 2, yK + P.H + 14] });
        F.label(late, { x: P.w - 12, y: P.band[0] + 30, name: 'Ribosome', gloss: ['moves on three bases at a time'], fill: T.ribo.text, anchor: 'end', to: [rb.bottom[0], rb.bottom[1] - 4], from: [rb.bottom[0], P.band[0] + 16] });
        legendRow(lab, 12, P.band[0] + 30);
      }
    }
    strip(band, lab, { mode: 'rna', seq: SEQ, aaTo: 8, reading: 8 });
  }

  function s5(ly) {
    const G = grid(P, k0Of(P, 's5'));
    const { art, band, lab } = ly;
    const rt = T.rna('subject');
    dnaRows(art, G, { emph: 'context', tLetters: 'all', tInk: INK.type3 });
    const mv = g(art);
    riboAt(mv, G, RIBO_AT.P);
    mrnaRow(art, G, { by: P.yM, emph: 'context', xEnd: P.win[0] + P.win[2] + 10 });
    aaRow(art, lab, G, { to: 9, link: [Math.max(1, G.k0), 8], trimmed: true });
    ly.anim.rib = mv;
    numbers(lab, G);
    const bands = [];
    if (P.K === 9) {
      rowName(lab, P.yC + 26, 'DNA', [], INK.type2);
      rowName(lab, P.yM + 24, 'mRNA copy', ['part of the', 'message'], rt.text);
      rowName(lab, P.beadY + 5, 'Amino acids', []);
      moreText(lab);
      poreName(lab, { x: P.pore - 26, y: P.yEnv - 22 });
      const cy = midY() + 14;
      legend(lab, 26, P.band[0] + 36);
      const b1 = g(band), b2 = g(band), b3 = g(band), l1 = g(lab), l2 = g(lab), l3 = g(lab);
      const f = foldedChain(b1, { cx: 360, cy, r: 90 });
      F.label(l1, { x: 360, y: P.band[0] + 18, name: 'The chain, folded', gloss: [], anchor: 'middle', fill: T.beta.text });
      arrow(b1, 470, 548, cy);
      const m = hemoglobin(b2, { cx: 670, cy, r: 92, spot: null, pocket: false });
      F.label(l2, { x: 670, y: P.band[0] + 18, name: 'Hemoglobin', gloss: [], anchor: 'middle', fill: RBC_TEXT });
      F.label(l2, { x: 790, y: cy + 40, name: 'Four chains', gloss: ['two of them', 'like this one'], fill: T.beta.text, to: [m.betaR[0] + 24, m.betaR[1] + 24] });
      arrow(b3, 880, 940, cy);
      matureCell(b3, l3, { x: 1040, y: cy, r: 86, labelAt: { x: 1040, y: P.band[0] + 18 } });
      nm(f, 'fold', 'The beta chain, folded', ['146 amino acids. Hydrophobic ones pack', 'inside; charged ones face the water'], T.beta.text);
      hbNames(m);
      bands.push([b1, l1], [b2, l2], [b3, l3]);
    } else {
      const sm = P.K === 3;
      F.caps(lab, 12, P.yT + 26, 'DNA', { fill: INK.type3 });
      F.caps(lab, 12, P.yM - 12, 'mRNA copy · part of the message', { fill: rt.text });
      moreText(lab);
      poreName(lab, { x: P.pore - (sm ? 17 : 26), y: P.yEnv - 22 });
      const cy = P.band[0] + (sm ? 78 : 100), r = sm ? 40 : 56, gy = cy + r + (sm ? 22 : 26);
      const xs = sm ? [54, 166, 280] : [96, 300, 504];
      const b1 = g(band), b2 = g(band), b3 = g(band), l1 = g(lab), l2 = g(lab), l3 = g(lab);
      const f = foldedChain(b1, { cx: xs[0], cy, r });
      F.label(l1, { x: xs[0], y: P.band[0] + 22, name: sm ? 'Folded' : 'The chain, folded', gloss: [], anchor: 'middle', fill: T.beta.text });
      arrow(b1, xs[0] + r + 6, xs[1] - r - 6, cy);
      const m = hemoglobin(b2, { cx: xs[1], cy, r: r * 0.98, spot: null, pocket: false });
      F.label(l2, { x: xs[1], y: P.band[0] + 22, name: 'Hemoglobin', gloss: [], anchor: 'middle', fill: RBC_TEXT });
      F.text(l2, xs[1], gy, 'four chains, two like this', 'fk-gloss', { anchor: 'middle', fill: T.beta.text });
      arrow(b3, xs[1] + r + 6, xs[2] - r * 0.8 - 6, cy);
      matureCell(b3, l3, { x: xs[2], y: cy, r: r * 0.78, name: sm ? 'Red cell' : 'Red blood cell', labelAt: { x: xs[2], y: P.band[0] + 22 } });
      F.text(l3, xs[2], gy, 'no nucleus', 'fk-gloss', { anchor: 'middle', fill: RBC_TEXT });
      nm(f, 'fold', 'The beta chain, folded', ['146 amino acids. Hydrophobic ones pack', 'inside; charged ones face the water'], T.beta.text);
      hbNames(m);
      bands.push([b1, l1], [b2, l2], [b3, l3]);
    }
    ly.anim.band = bands;
    strip(band, lab, { mode: 'rna', seq: SEQ, aaTo: 9, trimmed: true });
  }
  function hbNames(m) {
    m.alpha.classList.add('g2p-alpha');
    nm(m.alpha, 'hb', 'Alpha chains', ['Two of hemoglobin’s four chains,', 'made from two other genes'], RBC_TEXT);
    nm(m.beta, 'hb', 'Beta chains', ['Two of the four: the chain', 'this gene makes'], T.beta.text);
  }

  // ---------------------------------------------------------------- the sandbox (step 6)
  /** the sandbox's look for a change m (or none): drawn into ly's three groups */
  function sandbox(ly, m) {
    const seq = m ? withBase(SEQ, m.i, m.b) : SEQ;
    const v = m ? verdict(m) : null;
    const kind = v ? v.kind : 'none';
    const k = m ? m.k : 6;
    const G = grid(P, sandK0(P, k));
    const { art, band, lab } = ly;
    const cs = codons(seq), aa = tr(cs[k]), aa0 = tr(codons(SEQ)[k]);
    const rt = T.rna('subject');
    const yK = P.yM + 3 + P.H;
    const parts = { column: g(art), dna: g(art), mrna: g(art), trna: g(art), aa: g(art), band: g(band), strip: g(band), lab: g(lab) };
    if (m) column(parts.column, G, k);
    const stop = kind === 'stop';
    let rb = null;
    if (stop) {
      rb = riboAt(parts.column, G, k - 1);
      nm(rb.small, 'ribosome', 'Ribosome, small subunit', ['Reached a stop codon:', 'no tRNA fits it'], T.ribo.text);
      nm(rb.large, 'ribosome', 'Ribosome, large subunit', ['Lets the finished part of the chain go'], T.ribo.text);
    }
    const D = dnaRows(parts.dna, G, { seq, emph: 'context', tLetters: 'all', tInk: INK.type3, changed: m ? m.i : -1, cInk: INK.type });
    E.tiles = D.coding;
    const after = [];
    if (stop) for (let i = (k + 1) * 3; i < 27; i++) after.push(i);
    mrnaRow(parts.mrna, G, { seq, by: P.yM, emph: 'context', deep: m ? [k * 3, k * 3 + 1, k * 3 + 2] : [], faint: after, changed: m ? m.i : -1, xEnd: P.win[0] + P.win[2] + 10 });
    let rf = null;
    if (m && !stop) {
      const t = trna(parts.trna, { cx: G.cx(k), yK, ac: anticodon(rna(cs[k])), G, P, beadY: P.beadY });
      nm(t, 'trna', 'Transfer RNA (tRNA)', [`Its anticodon ${anticodon(rna(cs[k]))} fits the codon ${rna(cs[k])};`, `it brings ${NAME[aa]}`], rt.text);
    }
    if (stop) {
      const tp = trna(parts.trna, { cx: G.cx(k - 1), yK, ac: anticodon(rna(cs[k - 1])), G, P, beadY: P.beadY, faded: true });
      nm(tp, 'trna', 'Transfer RNA (tRNA)', ['Holds the chain made so far'], rt.text);
      rf = releaseFactor(parts.trna, { cx: G.cx(k), yK, codon: rna(cs[k]), G, P, bottom: P.beadY + 6 });
      rf.grp.classList.add('g2p-rf');
      // the ring takes in the stop codon the factor fits (passing over its letters and inside the
      // neighbours'), so the card opens above the message, clear of the letters
      const rr = G.cw / 2 + (G.cp - G.cw) + P.tile / 2 - P.size * 0.35 - 3, ry = P.yM + 55;
      names.add(rf.grp, { kind: 'rf', name: 'Release factor', gloss: ['Shaped like a tRNA; its tip fits any', 'of the three stop codons. It carries no', 'amino acid, so the chain is let go'], fill: T.rf.text, at: () => [G.cx(k), ry, rr] });
    }
    const was = m && aa !== aa0 && !stop ? { [k]: aa0 } : {};
    const A = aaRow(parts.aa, parts.lab, G, { seq, to: stop ? k : 9, link: stop ? [1, k - 1] : [1, 8], trimmed: true, stopAt: stop ? k : -1, unread: stop ? [...Array(9).keys()].filter((q) => q > k) : [], was: stop ? { [k]: aa0 } : was, fadeExcept: m ? k : null });
    if (m && !stop) A.beads[k]?.setAttribute('data-g2p', 'new');
    numbers(parts.lab, G);
    if (m) nm(parts.column.firstChild, 'column', `Codon ${k}: ${cs[k]}`, [`was ${codons(SEQ)[k]} (${NAME[aa0]})`, stop ? 'now a stop codon' : `now ${NAME[aa]}`], INK.type);

    // names on the window
    const L = parts.lab;
    poreName(L, { x: P.pore - (P.K === 3 ? 17 : 26), y: P.yEnv - 22 });
    if (P.K === 9) {
      rowName(L, P.yC + 26, 'DNA', ['coding strand']);
      F.text(L, 26, P.yC + 26 + 36, 'Tap a letter', 'fk-name', { fill: INK.type2 });
      rowName(L, P.yM + 24, 'mRNA copy', ['part of the', 'message'], rt.text);
      rowName(L, P.beadY + 5, 'Amino acids', []);
      if (stop && k < 7) F.label(L, { x: Math.max(G.cx(k) + G.cw / 2 + 24, rb.right[0] + 12), y: P.yM + 92, name: 'Release factor', gloss: ['fits a stop codon,', 'carries no amino acid'], fill: T.rf.text, to: [rf.mid[0] + 2, rf.mid[1]] });
      else if (stop) F.label(L, { x: P.win[0] + P.win[2] - 6, y: P.band[0] + 30, name: 'Release factor', gloss: ['fits a stop codon,', 'carries no amino acid'], fill: T.rf.text, anchor: 'end', to: [rf.edge[0] + 1, rf.edge[1]], from: [rf.edge[0] + 1, P.band[0] + 14] });
    } else {
      F.caps(L, 12, P.yT + 26, P.K === 5 ? 'DNA · coding strand' : 'DNA', { fill: INK.type2 });
      if (stop) mrnaNameBeside(L, rb, rt.text);
      else F.caps(L, 12, P.yM - 12, 'mRNA copy · part of the message', { fill: rt.text });
      if (stop && k < 8) F.label(L, { x: P.w - 12, y: P.beadY - 18, name: 'Release factor', gloss: [], fill: T.rf.text, anchor: 'end', to: [rf.mid[0] + 2, rf.mid[1] - 10] });
    }
    E.sandG = G;
    outcome(parts, kind, { k, aa, aa0, seq, G });
    // the strip (tablet, phone): the control there
    const S = strip(parts.strip, parts.lab, { mode: 'dna', seq, aaTo: 9, changed: m ? m.i : -1, buttons: true, stopAt: stop ? k : -1, trimmed: true });
    if (S) E.tiles = S.tiles;
    E.stripGeo = S;
    E.sandG = G;
    return parts;
  }

  /**
   * the mRNA row's name on a narrow stage where a ribosome sits on the row: one line on the left if
   * it clears the ribosome; else two lines right-aligned just over the row; else the short name (as
   * on step 4) on whichever side of the dome has room; else two lines level with "Cytoplasm"
   */
  function mrnaNameBeside(L, rb, fill) {
    const [cx, top] = rb.top, x0 = cx - rb.hw, x1 = cx + rb.hw, room = 10;
    const clear = (t) => { const b = t.getBBox(); return b.y + b.height <= top - 2 || b.x + b.width + room <= x0 || b.x - room >= x1; };
    const two = (xR, y) => [F.caps(L, xR, y, 'mRNA copy', { fill, anchor: 'end' }), F.caps(L, xR, y + 16, 'part of the message', { fill, anchor: 'end' })];
    const tries = [
      () => [F.caps(L, 12, P.yM - 12, 'mRNA copy · part of the message', { fill })],
      () => two(P.w - 12, P.yM - 28),
      () => [F.caps(L, 12, P.yM - 12, 'mRNA copy', { fill })],
      () => [F.caps(L, P.w - 12, P.yM - 12, 'mRNA copy', { fill, anchor: 'end' })],
    ];
    for (const t of tries) {
      const ts = t();
      if (ts.every(clear)) return;
      for (const n of ts) n.remove();
    }
    two(P.pore - P.pw / 2 - 12, P.yEnv + 24);
  }

  /** what the change does, in the band */
  function outcome(parts, kind, { k, aa, aa0 }) {
    const b = parts.band, L = parts.lab;
    const wide = P.K === 9, sm = P.K === 3;
    const bx0 = wide ? 232 : 12, by0 = P.band[0];
    if (wide) legend(L, 26, by0 + 36);
    const ly0 = by0 + (sm ? 18 : 24);
    const line = (txt, txt2) => { F.caps(L, bx0, ly0, txt, { fill: INK.type2 }); if (txt2) F.caps(L, bx0, ly0 + 16, txt2, { fill: INK.type2 }); };
    if (kind === 'sickle' || kind === 'hbc' || kind === 'none' || (kind === 'silent' && k === 6)) {
      const joined = kind === 'sickle';
      const spot = kind === 'none' || kind === 'silent' ? 'Glu' : aa;
      const r = wide ? 76 : sm ? 38 : 54, cy = by0 + (wide ? 128 : sm ? 80 : 106);
      const ny = cy + r + 18;   // the phone's names, under the row: the residue's (left) and the cell's (right)
      const n = wide && joined ? 3 : 2;
      // the original sequence: its outcome stays context, so the letters to change lead
      const mols = molecules(b, { cx0: wide ? (joined ? 320 : 360) : sm ? 58 : 84, cy, r, n, spot, joined, fade: kind === 'none' ? 0.5 : 0 });
      for (const m of mols) hbNames(m);
      const last = mols[n - 1];
      const cellAt = wide ? { x: 1050, y: cy + 4, r: 80 } : sm ? { x: 290, y: cy, r: 26 } : { x: 546, y: cy + 6, r: 40 };
      const side = !sm;   // the residue's label beside the last molecule (desktop, tablet) or under the row (phone)
      if (joined) {
        if (wide) line('Both copies changed, low oxygen: the molecules chain into a fiber');
        else if (sm) line('Both copies changed, low oxygen:', 'the molecules chain into a fiber');
        else line('Both copies changed, low oxygen: the molecules', 'chain into a fiber');
        // one leader, to the valine at the fiber's free end: the same bead sits in a pocket at every joint
        F.label(L, side ? { x: last.spot[0] + (wide ? 34 : 24), y: cy - (wide ? 44 : 34), name: 'Valine at 6', gloss: wide ? ['hydrophobic: it fits the', 'next molecule’s pocket'] : ['hydrophobic: it fits', 'the next pocket'], fill: T.oily.text, to: [last.spot[0] + (wide ? 6 : 4), last.spot[1] - last.spotR - 1] } : { x: bx0, y: ny, name: 'Valine at 6', gloss: ['hydrophobic: it fits the pocket'], fill: T.oily.text, to: [last.spot[0], last.spot[1] + last.spotR + 1] });
        const cell = sickleCell(b, wide ? { x: 1050, y: cy + 16, r: 82 } : { x: cellAt.x - (sm ? 2 : 0), y: cy + 8, r: sm ? 30 : 44 });
        F.label(L, wide ? { x: 1132, y: P.band[1] - 20, name: 'Sickled red cell', gloss: [], fill: RBC_TEXT, anchor: 'end' } : { x: P.w - 12, y: sm ? ny : cy + 52, name: sm ? 'Sickled' : 'Sickled cell', gloss: [], fill: RBC_TEXT, anchor: 'end' });
        nm(cell, 'cell', 'Sickled red blood cell', ['Rigid fibers bend it into a crescent;', 'it breaks early and blocks small vessels'], RBC_TEXT);
      } else {
        const glu = spot === 'Glu';
        line(kind === 'hbc' ? 'Low oxygen: no fibers form' : 'Low oxygen: the molecules stay apart');
        const nmx = glu ? 'Glutamic acid at 6' : 'Lysine at 6';
        F.label(L, side ? { x: last.spot[0] + (wide ? 30 : 22), y: cy - 30, name: nmx, gloss: ['charged: it does not fit', 'the hydrophobic pocket'], fill: T[glu ? 'neg' : 'pos'].text, to: [last.spot[0] + 5, last.spot[1] - last.spotR] } : { x: bx0, y: ny, name: nmx, gloss: ['charged: no fit, so no fiber'], fill: T[glu ? 'neg' : 'pos'].text, to: [last.spot[0], last.spot[1] + last.spotR + 1] });
        const nmCell = kind === 'none' ? 'Red blood cell' : 'The red cell does not sickle';
        const emph = kind === 'none' ? 'context' : 'subject';
        if (wide) matureCell(b, L, { ...cellAt, emph, name: nmCell, labelAt: { x: cellAt.x, y: by0 + 24 } });
        else {
          matureCell(b, L, { ...cellAt, emph, name: null });
          F.label(L, { x: P.w - 12, y: sm ? ny : cellAt.y - cellAt.r - 28, name: kind === 'none' ? 'Red blood cell' : 'The red cell', gloss: kind === 'none' ? [] : ['does not sickle'], fill: RBC_TEXT, glossFill: RBC_TEXT, anchor: 'end' });
        }
      }
      return;
    }
    if (kind === 'stop') {
      const n = k - 1;
      F.text(L, bx0, by0 + (wide ? 56 : sm ? 40 : 44), [[String(n), 'fk-read fk-num', INK.type], [' of 146 amino acids', 'fk-name', INK.type2]], 'fk-read');
      const cy = by0 + (wide ? 124 : sm ? 92 : 104);
      const fr = wide ? { cx: 520, r: 78 } : sm ? { cx: 50, r: 34 } : { cx: 84, r: 44 };
      const fc = foldedChain(b, { cx: fr.cx, cy: cy + (wide ? 10 : 0), r: fr.r, fade: 0.62 });
      nm(fc, 'fold', 'The full chain, folded', ['146 amino acids: what this copy', 'of the gene can no longer make'], INK.type3);
      F.label(L, wide ? { x: bx0, y: cy + 36, name: 'The full chain', gloss: ['folded'], fill: INK.type3, glossFill: INK.type3, to: [fr.cx - fr.r - 4, cy + 30] } : { x: fr.cx, y: cy + fr.r + 22, name: 'The full chain', gloss: [], fill: INK.type3, anchor: sm ? 'start' : 'middle', ...(sm ? { x: 12 } : {}) });
      const sp = wide ? 34 : sm ? 24 : 30, fx0 = wide ? Math.min(1100 - (n - 1) * sp, E.sandG.cx(k) - E.sandG.cp / 2 - ((n - 1) * sp) / 2) : sm ? 130 : 220;
      const pts = Array.from({ length: n }, (_, i) => [fx0 + i * sp, cy - 6 + (i % 2 ? 9 : -7)]);
      const frag = g(b);
      el('path', { d: F.polyD(pts), fill: 'none', stroke: INK.type3, 'stroke-width': 2 }, frag);
      codons(SEQ).slice(1, k).map(tr).forEach((a, i) => bead(frag, pts[i][0], pts[i][1], wide ? 12 : 9, a));
      nm(frag, 'fold', `The released chain: ${n} amino acids`, ['Far too short to fold into', 'beta-globin’s shape'], INK.type);
      F.label(L, { x: fx0 - 10, y: cy + (wide ? 44 : 34), name: 'Released', gloss: ['too short to fold'], fill: INK.type });
      if (wide) { const ax = E.sandG.cx(k) - E.sandG.cp / 2; el('path', { d: `M${fx(ax)},${P.win[1] + P.win[3] + 6}V${fx(cy - 34)}`, fill: 'none', stroke: INK.type2, 'stroke-width': 1.6 }, b); arrowHead(b, ax, cy - 28, 90); }
      return;
    }
    if (kind === 'silent') {
      if (wide) line('Same amino acid: the protein is unchanged'); else line('Same amino acid:', 'the protein is unchanged');
      const cy = by0 + (wide ? 128 : sm ? 84 : 106), r = wide ? 84 : sm ? 36 : 56;
      const xs = wide ? [420, 700, 980] : sm ? [52, 164, 276] : [96, 300, 504];
      const f = foldedChain(b, { cx: xs[0], cy, r });
      nm(f, 'fold', 'The beta chain, folded', ['Unchanged: the same 146 amino acids'], T.beta.text);
      arrow(b, xs[0] + r + 8, xs[1] - r - 8, cy);
      const m = hemoglobin(b, { cx: xs[1], cy, r, spot: null, pocket: false });
      hbNames(m);
      arrow(b, xs[1] + r + 8, xs[2] - r * 0.85 - 8, cy);
      matureCell(b, L, { x: xs[2], y: cy, r: r * 0.85, name: null });
      return;
    }
    // any other swap: the old amino acid and the new, by class
    line(wide ? `One amino acid swapped at position ${k}` : `One amino acid swapped at ${k}`);
    const cy = by0 + (wide ? 118 : sm ? 62 : 84), r = wide ? 26 : 18, ny = cy + r + (sm ? 22 : 24);
    const x1 = wide ? 360 : sm ? 60 : 90, x2 = wide ? 640 : sm ? 230 : 330;
    bead(b, x1, cy, r, aa0, { fade: 0.35 }); bead(b, x2, cy, r, aa);
    arrow(b, x1 + r + 16, x2 - r - 16, cy);
    F.label(L, { x: x1, y: ny, name: cap(NAME[aa0]), gloss: [CLASS_GLOSS[aaClass(aa0)].toLowerCase()], anchor: 'middle', fill: INK.type2 });
    F.label(L, { x: x2, y: ny, name: cap(NAME[aa]), gloss: [CLASS_GLOSS[aaClass(aa)].toLowerCase()], anchor: 'middle', fill: beadRole(aa).text || INK.type });
    if (wide) F.lines(L, 780, cy - 6, ['Whether it matters depends on', 'where it sits in the folded chain'], 'fk-gloss', { fill: INK.type2 });
    else F.text(L, bx0, ny + (sm ? 46 : 52), 'Its effect depends on where it sits in the fold', 'fk-gloss', { fill: INK.type2 });
  }

  // ================================================================ draw
  function draw(root, Ld) {
    P = { ...GEO[Ld.name], name: Ld.name, w: Ld.w, h: Ld.h, x0: Ld.x0, x1: Ld.x1 };
    E = { layers: [], labRoots: [] };
    closeChoices(true);
    const [wx, wy, ww, wh] = P.win;
    E.bandRoot = g(root);
    const mag = F.magnifier(root, { x: wx, y: wy, w: ww, h: wh });
    // the nucleus and its envelope: one group, moved up by dy from step 4 on (its top runs above
    // the window by dy, so the fill still meets the window's edge)
    const shell = g(mag.inner);
    const nucRect = el('rect', { x: wx - 2, y: wy - 2 - P.dy, width: ww + 4, height: P.yEnv - wy + 2 + P.dy, fill: T.nuc, class: 'fk-ground' }, shell);
    const env = envelope(shell, { x0: wx - 20, x1: wx + ww + 20, y: P.yEnv, px: P.pore, pw: P.pw });
    E.mid = g(mag.inner);
    E.labRoot = g(root, { class: 'g2p-labels' });
    E.labRoots.push(E.labRoot);
    const base = g(E.labRoot);
    E.shell = [shell, base];
    if (P.K === 9) {
      F.caps(base, 26, P.yNum, 'Nucleus', { fill: INK.type2 });
      F.caps(base, 26, P.yEnv + 26, 'Cytoplasm', { fill: INK.type2 });
    } else {
      F.caps(base, 12, P.yEnv - 12, 'Nucleus', { fill: INK.type2 });
      F.caps(base, 12, P.yEnv + 24, 'Cytoplasm', { fill: INK.type2 });
    }
    names.add(nucRect, { kind: 'nucleus', name: 'Nucleus', gloss: ['Holds the DNA, which never leaves it'], fill: INK.type });
    names.add(env.pore, { kind: 'pore', name: 'Nuclear pore', gloss: ['A channel through the nucleus’s envelope;', 'the mRNA copy leaves through it'], fill: INK.type, pad: 8 });
    [s1, s2, s3, s4, s5].forEach((f, i) => atDy(dyOf(P, i), () => f(layer(i))));
    const ly6 = layer(5);
    ly6.content = atDy(P.dy, () => sandbox(ly6, mut));
    E.popRoot = g(root);
    for (const ly of E.layers) gsap.set([ly.art, ly.band, ly.lab], { autoAlpha: 0 });
    bindTiles();
  }
  /** run fn with the window's rows moved up by dy (the codon numbers, window, band and strip stay) */
  function atDy(dy, fn) {
    if (!dy) return fn();
    const keep = P;
    P = { ...keep };
    for (const k of ROWS_Y) P[k] -= dy;
    try { return fn(); } finally { P = keep; }
  }

  // ================================================================ the stepper
  const LY = (i) => [E.layers[i].art, E.layers[i].band, E.layers[i].lab];
  const swap = (tl, from, to, at = 0, d = 0.5) => {
    F.fade(tl, LY(to), 1, at, d);
    if (from >= 0) F.fade(tl, LY(from), 0, at + d * 0.6, d);
  };
  const steps = [
    { enter(tl) { swap(tl, -1, 0, 0, 0.6); } },
    { // the strands part where the polymerase sits; the copy is built on the template
      enter(tl) {
        const a = E.layers[1].anim;
        swap(tl, 0, 1, 0, 0.45);
        tl.fromTo(a.pol, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.1);
        tl.fromTo(a.lifted, { y: P.lift }, { y: 0, duration: F.DUR.move, ease: F.EASE.move }, 0.3);
        tl.fromTo(a.hy, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.06, ease: F.EASE.fade }, 0.9);
        tl.fromTo(a.lane, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.03, ease: F.EASE.fade }, 1.2);
        tl.fromTo(a.arrive, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.35 }, 1.5);
      },
    },
    { // the copy threads the pore, 5′ end first, and is re-lettered in the cytoplasm
      enter(tl) {
        const a = E.layers[2].anim;
        swap(tl, 1, 2, 0, 0.45);
        tl.fromTo(a.thread, { attr: { 'stroke-dashoffset': a.threadFrom } }, { attr: { 'stroke-dashoffset': a.threadTo }, duration: 2.2, ease: 'power1.inOut' }, 0.4);
        tl.fromTo(a.cyto, { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.025 }, 2.3);
      },
    },
    { // the ribosome closes on the message and reads it, codon by codon
      enter(tl) {
        const a = E.layers[3].anim;
        swap(tl, 2, 3, 0, 0.45);
        // the phone's window looks lower from here on: the idle nucleus shrinks, the cytoplasm grows
        if (P.dy) tl.fromTo(E.shell, { y: 0 }, { y: -P.dy, duration: 0.6, ease: F.EASE.move }, 0);
        tl.fromTo(a.rib.small, { y: -12 }, { y: 0, duration: 0.5 }, 0.2).fromTo(a.rib.large, { y: 12 }, { y: 0, duration: 0.5 }, 0.2);
        const n = a.beads.filter(Boolean).length, per = 0.26;
        // a fixed origin: measured from the box, it would depend on whether the small subunit had yet closed
        tl.fromTo(a.mv, { x: a.dx }, { x: 0, svgOrigin: '0 0', duration: per * 7, ease: 'none' }, 0.6);
        const bs = a.beads.filter(Boolean), cs = a.codes.filter(Boolean);
        tl.fromTo(bs, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: (per * 7) / Math.max(1, n - 1) }, 0.6);
        tl.fromTo(cs, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: (per * 7) / Math.max(1, n - 1) }, 0.7);
        tl.fromTo(a.trnas, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.6 + per * 7 - 0.2);
        tl.fromTo(a.late, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.6 + per * 7);
        if (a.link) tl.fromTo(a.link, { attr: { 'stroke-dashoffset': a.linkLen } }, { attr: { 'stroke-dashoffset': 0 }, duration: per * 7, ease: 'none' }, 0.6);
      },
    },
    { // the ribosome lets go; the chain folds; four chains make hemoglobin, which fills red cells
      enter(tl) {
        const a = E.layers[4].anim;
        swap(tl, 3, 4, 0, 0.4);
        tl.fromTo(a.rib, { x: 0, opacity: 1 }, { x: 260, opacity: 0, duration: 0.9, ease: 'power1.in' }, 0.2);
        a.band.forEach((pair, q) => tl.fromTo(pair, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0.6 + q * 0.45));
      },
    },
    { enter(tl) { swap(tl, 4, 5, 0, 0.5); } },
  ];

  // ================================================================ sandbox behaviour
  const card = ctx.ui.infoCard({ placement: 'below', empty: null, closable: false });
  function sandboxIntro() {
    card.show({ kicker: 'Change one base', title: 'Edit the gene', body: `<p>Try one of the suggestions, or tap any letter of the coding strand to pick a replacement. One change at a time.</p>` });
  }
  function redrawSandbox(animate) {
    const ly = E.layers[5];
    const old = ly.content;
    const keep = [ly.art, ly.band, ly.lab];
    mutTl?.progress(1); mutTl?.kill(); mutTl = null;
    const parts = atDy(P.dy, () => sandbox(ly, mut));
    ly.content = parts;
    bindTiles();
        const kill = () => { for (const n of Object.values(old)) n.remove(); };
    if (!animate || ctx.reducedMotion || !ctx.visible || document.hidden) { kill(); names.sync(); return; }
    const tl = gsap.timeline({ onComplete: () => { kill(); mutTl = null; names.sync(); } });
    mutTl = tl;
    // old out, then the change ripples down the column: DNA → mRNA → tRNA → amino acid → outcome
    tl.to(Object.values(old), { opacity: 0, duration: 0.3 }, 0);
    tl.fromTo([parts.dna, parts.lab, parts.strip], { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.05);
    tl.fromTo(parts.column, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.1);
    tl.fromTo(parts.mrna, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.3);
    tl.fromTo(parts.trna, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: F.EASE.move }, 0.5);
    tl.fromTo(parts.aa, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.7);
    tl.fromTo(parts.band, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.9);
    void keep;
  }
  function applyChange(m, { quiet = false } = {}) {
    closeChoices(true);
    hideTag();
    const was = mut;
    mut = m ? { ...m, i: m.k * 3 + m.j } : null;
    if (!mut) {
      chips?.set(null);
      if (was) redrawSandbox(true);
      if (!quiet) sandboxIntro();
      return;
    }
    const v = verdict(mut);
    const preset = PRESETS.find((x) => x.k === mut.k && x.j === mut.j && x.b === mut.b);
    chips?.set(preset ? preset.value : null);
    redrawSandbox(true);
    verdictCard();
    if (!quiet) ctx.announce(`${v.kicker}. ${v.title}.`);
  }

  // the letter buttons: the coding tiles (desktop) or the strip (tablet, phone)
  function tileLabel(i, seq) { const k = Math.floor(i / 3), j = i % 3; return `${k === 0 ? 'start codon' : `codon ${k}`}, base ${j + 1}, ${seq[i]}`; }
  function bindTiles() {
    if (!E?.tiles) return;
    const seq = mut ? withBase(SEQ, mut.i, mut.b) : SEQ;
    E.tiles.forEach((t, i) => {
      if (!t) return;
      t.classList.add('g2p-btn');
      t.setAttribute('role', 'button');
      t.setAttribute('aria-label', tileLabel(i, seq));
      t.setAttribute('aria-haspopup', 'dialog');
      t.setAttribute('aria-expanded', 'false');
      t.setAttribute('tabindex', live() ? '0' : '-1');
      t.setAttribute('aria-disabled', live() ? 'false' : 'true');
      if (!t.querySelector('.g2p-hit')) {
        const b = t.getBBox();
        const hw = Math.max(b.width + 2, P.strip ? P.strip.pad : P.pitch - 1), hh = Math.max(44, b.height);
        el('rect', { class: 'g2p-hit', x: fx(b.x + b.width / 2 - hw / 2), y: fx(b.y + b.height / 2 - hh / 2), width: fx(hw), height: fx(hh), fill: 'transparent' }, t);
      }
      t.onclick = (e) => { e.stopPropagation(); onTile(i); };
      t.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTile(i); } };
      t.onfocus = () => showTag(i);
      t.onblur = () => hideTag();
      t.onpointerenter = () => { if (!open) showTag(i); };
      t.onpointerleave = () => hideTag();
    });
  }
  function tileAnchor(i) {
    if (P.strip) { const S = E.stripGeo; return { x: S.xs[i], top: S.ys[i], bottom: S.ys[i] + 44 }; }
    const G = E.sandG;
    return { x: G.x(i), top: P.yC + 3, bottom: P.yC + 3 + P.H + 8 };
  }
  // a small paper tag naming the codon a tile belongs to (focus or hover)
  let tagG = null;
  function showTag(i) {
    if (!live() || open) return;
    hideTag();
    const k = Math.floor(i / 3), seq = mut ? withBase(SEQ, mut.i, mut.b) : SEQ, cod = seq.slice(k * 3, k * 3 + 3), a = tr(cod);
    const txt = `${k === 0 ? 'Start codon' : `Codon ${k}`} · ${cod} → ${a === 'Stop' ? 'stop' : NAME[a]}`;
    const an = tileAnchor(i);
    tagG = g(E.popRoot, { class: 'fk-card', 'pointer-events': 'none' });
    const t = F.text(tagG, 0, 0, txt, 'fk-gloss', { anchor: 'middle', fill: INK.type });
    const bb = t.getBBox(), w = bb.width + 16, h = 24;
    const cx = clamp(an.x, P.win[0] + w / 2 + 4, P.win[0] + P.win[2] - w / 2 - 4);
    const y = P.strip ? an.top - h - 6 : an.top - h - 8;
    t.setAttribute('x', fx(cx)); t.setAttribute('y', fx(y + 16.5));
    tagG.insertBefore(el('rect', { class: 'fk-card-plate', x: fx(cx - w / 2), y: fx(y), width: fx(w), height: h, rx: 5, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1 }), t);
  }
  function hideTag() { tagG?.remove(); tagG = null; }

  // the choices: a card in the stage on desktop and tablet; the info card under the stage on phones
  let pop = null;
  function verdictCard() {
    if (!mut) { sandboxIntro(); return; }
    const v = verdict(mut);
    card.show({ kicker: v.kicker, title: v.title, badge: { kind: v.badge, label: '' }, body: `<p>${v.text}</p>` });
  }
  function closeChoices(silent = false) {
    if (pop) { pop.remove(); pop = null; }
    if (open && P?.K === 3 && live()) verdictCard();
    if (open && E?.tiles?.[open.i]) { E.tiles[open.i].setAttribute('aria-expanded', 'false'); if (!silent) E.tiles[open.i].focus({ preventScroll: true }); }
    open = null;
  }
  function onTile(i) {
    if (!live()) return;
    if (open && open.i === i) { closeChoices(); return; }
    closeChoices(true);
    hideTag();
    open = { i };
    const t = E.tiles[i];
    t.setAttribute('aria-expanded', 'true');
    const k = Math.floor(i / 3), j = i % 3;
    const seq = mut ? withBase(SEQ, mut.i, mut.b) : SEQ;
    const cod = seq.slice(k * 3, k * 3 + 3), now = cod[j];
    const choices = [...'ACGT'].filter((b) => b !== now).map((b) => ({ b, next: cod.slice(0, j) + b + cod.slice(j + 1) }));
    const pick = (b) => { const orig = SEQ[i]; open = null; applyChange(b === orig ? null : { k, j, b }); E.tiles[i]?.focus({ preventScroll: true }); };
    if (P.K === 3) {
      if (k === 0) { card.show({ kicker: 'Start codon · ATG', title: 'Locked', badge: { kind: 'no', label: '' }, body: '<p>Changing the start signal would stop the protein being made at all.</p>', scroll: true }); return; }
      const body = ctx.h('div', null, ctx.h('p', { class: 'g2p-codonline' }, `Codon ${k} reads ${cod}. Replace base ${j + 1} (${now}) with:`));
      const row = ctx.h('div', { class: 'g2p-choices' });
      for (const c of choices) {
        const btn = ctx.h('button', { type: 'button', class: 'g2p-choice', 'aria-label': `Change to ${c.b}, making ${c.next}` }, ctx.h('span', null, c.b), ctx.h('small', null, c.next));
        btn.addEventListener('click', () => pick(c.b));
        row.append(btn);
      }
      body.append(row);
      card.show({ kicker: `Codon ${k} · base ${j + 1}`, title: 'Choose a new base', body, scroll: true });
      return;
    }
    // the in-stage card
    const an = tileAnchor(i);
    pop = g(E.popRoot, { class: 'fk-card g2p-pop', role: 'dialog', 'aria-label': k === 0 ? 'Start codon: locked' : `Codon ${k}, base ${j + 1}: choose a new base` });
    const plate = el('rect', { class: 'fk-card-plate', rx: 8, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1 }, pop);
    const pad = 12, bw = 58, bh = 62, gap = 8;
    let w, h;
    if (k === 0) {
      w = 300; h = 70;
    } else { w = pad * 2 + 3 * bw + 2 * gap; h = 34 + bh + pad; }
    const below = !P.strip;
    const x0 = clamp(an.x - w / 2, P.win[0] + 4, P.win[0] + P.win[2] - w - 4);
    const y0 = below ? an.bottom + 8 : an.top - h - 10;
    plate.setAttribute('x', fx(x0)); plate.setAttribute('y', fx(y0)); plate.setAttribute('width', fx(w)); plate.setAttribute('height', fx(h));
    // a notch pointing at the tile
    const nx = clamp(an.x, x0 + 14, x0 + w - 14);
    el('path', { d: below ? `M${fx(nx - 8)},${fx(y0 + 0.5)}L${fx(nx)},${fx(y0 - 8)}L${fx(nx + 8)},${fx(y0 + 0.5)}` : `M${fx(nx - 8)},${fx(y0 + h - 0.5)}L${fx(nx)},${fx(y0 + h + 8)}L${fx(nx + 8)},${fx(y0 + h - 0.5)}`, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1 }, pop);
    if (k === 0) {
      F.caps(pop, x0 + pad, y0 + 24, 'Start codon · locked', { fill: INK.type2 });
      F.lines(pop, x0 + pad, y0 + 44, ['Changing the start signal would stop', 'the protein being made at all.'], 'fk-gloss', { fill: INK.type });
      t.focus({ preventScroll: true });
      return;
    }
    F.caps(pop, x0 + pad, y0 + 22, `Codon ${k}: change ${now} to`, { fill: INK.type2 });
    const btns = [];
    choices.forEach((c, q) => {
      const bx = x0 + pad + q * (bw + gap), by = y0 + 32;
      const b = g(pop, { class: 'g2p-btn g2p-choice-s', role: 'button', tabindex: '0', 'aria-label': `Change to ${c.b}, making ${c.next}` });
      el('rect', { class: 'g2p-pad', x: fx(bx), y: fx(by), width: bw, height: bh - 4, rx: 6, fill: INK.plate, stroke: INK.frame, 'stroke-width': 1 }, b);
      F.text(b, bx + bw / 2, by + 26, c.b, 'fk-head', { anchor: 'middle', fill: INK.type, attrs: { style: `fill:${INK.type};font-size:22px` } });
      F.text(b, bx + bw / 2, by + 46, c.next, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      b.onclick = (e) => { e.stopPropagation(); pick(c.b); };
      b.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c.b); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); btns[(q + (e.key === 'ArrowRight' ? 1 : 2)) % 3].focus(); }
      };
      btns.push(b);
    });
    btns[0].focus({ preventScroll: true });
  }
  // Escape and a tap elsewhere close the choices
  const onKey = (e) => { if (e.key === 'Escape' && open) { e.preventDefault(); closeChoices(); } };
  const onDown = (e) => { if (open && pop && !pop.contains(e.target) && !E.tiles?.[open.i]?.contains(e.target)) closeChoices(true); };
  fig.addEventListener('keydown', onKey);
  fig.addEventListener('pointerdown', onDown);

  // ================================================================ stage, stepper, controls
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: `Figure ${ctx.number || '1.2'}: the start of the beta-globin gene is copied into messenger RNA, which leaves the nucleus and is read by a ribosome into a chain of amino acids; in the last step any one letter can be changed` },
    draw,
    onLayout: () => { names.hide(); stepper?.rebuild(); syncLive(); names.sync(); },
  });
  ctx.tag('Not to scale');

  // the chips are the sandbox's first path: right under the stage, above the verdict card
  const tryRow = ctx.h('div', { class: 'g2p-try', hidden: true });
  ctx.stage.after(tryRow);
  const chips = ctx.ui.chips({
    label: 'Try this', parent: tryRow,
    options: PRESETS.map((p) => ({ value: p.value, label: p.label })),
    onChange(v) {
      if (!v) { applyChange(null); return; }
      const p = PRESETS.find((x) => x.value === v);
      applyChange({ k: p.k, j: p.j, b: p.b });
    },
  });
  const resetBtn = ctx.ui.button({ label: 'Reset', icon: 'reset', variant: 'ghost', parent: tryRow, onClick: () => { applyChange(null); ctx.announce('Original sequence restored'); } });
  resetBtn.el.setAttribute('aria-label', 'Reset to the original sequence');
  chips.el.querySelector('.chips__tray')?.append(resetBtn.el);
  { const lab = chips.el.querySelector('.chips__label'), tray = chips.el.querySelector('.chips__tray'); if (lab && tray) { lab.id = `${ID}-try-label`; tray.setAttribute('aria-labelledby', lab.id); } }

  const skip = ctx.h('button', { type: 'button', class: 'g2p-skip' }, 'Skip to the sandbox ›');
  skip.addEventListener('click', () => stepper.go(5));
  (ctx.el.querySelector('.fig__head') || ctx.stage).after(skip);

  stepper = ctx.ui.stepper({
    steps,
    reset() { if (!E) return; for (const ly of E.layers) gsap.set([ly.art, ly.band, ly.lab], { autoAlpha: 0 }); gsap.set(E.shell, { y: 0 }); },
    onChange(i) {
      const was = stepIndex;
      stepIndex = i;
      if (i !== 5) {
        closeChoices(true); hideTag();
        if (mut) { mut = null; redrawSandbox(false); }
        chips?.set(null);
        if (was === 5) card.hide();
      } else if (!mut) sandboxIntro();
      syncLive();
      names.hide();
      names.syncAfter(stepper);
    },
  });

  function syncLive() {
    const on = live();
    tryRow.hidden = !on;
    skip.setAttribute('aria-hidden', String(on));
    skip.tabIndex = on ? -1 : 0;
    E?.tiles?.forEach((t) => { if (!t) return; t.setAttribute('tabindex', on ? '0' : '-1'); t.setAttribute('aria-disabled', on ? 'false' : 'true'); });
    st?.root.classList.toggle('g2p-live', on);
  }
  syncLive();
  if (/[?&]g2p-debug/.test(location.search)) fig.__g2p = { get E() { return E; }, get P() { return P; }, applyChange, verdict };

  return {
    destroy() { mutTl?.kill(); names.hide(); fig.removeEventListener('keydown', onKey); fig.removeEventListener('pointerdown', onDown); },
  };
}

function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = `
[data-figure="${ID}"] .g2p-skip { display: inline-flex; align-items: center; gap: .3rem; margin: 0 0 var(--s-2); padding: .35rem 0; min-height: 2.25rem;
  border: 0; background: none; color: var(--accent); font: 560 var(--text-xs)/1.2 var(--font-ui); cursor: pointer; text-decoration: underline; text-decoration-color: var(--accent-line); text-underline-offset: .2em; }
[data-figure="${ID}"] .g2p-skip:hover { text-decoration-color: currentColor; }
[data-figure="${ID}"] .g2p-skip[aria-hidden="true"] { visibility: hidden; }
[data-figure="${ID}"] .g2p-try { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem .75rem; width: 100%; margin: var(--s-3, .75rem) 0 0; }
[data-figure="${ID}"] .g2p-try[hidden] { display: none; }
[data-figure="${ID}"] .g2p-try .chips { flex-direction: row; align-items: center; flex-wrap: wrap; gap: .4rem .6rem; }
[data-figure="${ID}"] .g2p-try .chip, [data-figure="${ID}"] .g2p-try .btn { min-height: 2.75rem; }
[data-figure="${ID}"] .g2p-labels { transition: opacity .2s ease-out; }
[data-figure="${ID}"] .g2p-labels.is-off { opacity: .35; }
[data-figure="${ID}"] .g2p-btn { cursor: default; }
[data-figure="${ID}"] .g2p-live .g2p-btn { cursor: pointer; }
[data-figure="${ID}"] .g2p-btn:focus { outline: none; }
[data-figure="${ID}"] .g2p-live .g2p-btn:focus-visible { outline: 2px solid var(--fk-type, #1d1c1a); outline-offset: 2px; }
[data-figure="${ID}"] .g2p-live .g2p-btn:hover path:first-child, [data-figure="${ID}"] .g2p-live .g2p-btn:hover .g2p-pad { stroke: #1d1c1a; stroke-width: 1.6px; }
[data-figure="${ID}"] .g2p-live .g2p-btn[aria-expanded="true"] .g2p-pad { stroke: #1d1c1a; stroke-width: 2px; }
[data-figure="${ID}"] .info-card .g2p-codonline { font: 600 var(--text-xs)/1.4 var(--font-ui); color: var(--ink-2); letter-spacing: .02em; }
[data-figure="${ID}"] .g2p-choices { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; margin-top: .2rem; }
[data-figure="${ID}"] .g2p-choice { display: grid; justify-items: center; gap: .15rem; min-height: 3.6rem; padding: .45rem .3rem; border-radius: var(--r-md);
  border: 1px solid var(--rule-strong); background: var(--surface); color: var(--ink); font: 650 1.35rem/1 var(--font-ui); cursor: pointer; }
[data-figure="${ID}"] .g2p-choice small { font: 500 var(--text-2xs)/1.2 var(--font-ui); color: var(--ink-3); letter-spacing: .04em; }
[data-figure="${ID}"] .g2p-choice:hover { border-color: var(--accent); }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .g2p-labels { transition: none; } }
`;
  document.head.append(s);
}
