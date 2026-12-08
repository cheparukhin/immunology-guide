// Focus kit dev page · one working figure per kit feature: layouts and fitting, settable readouts,
// label measuring, choosing and retargeting, naming, loupe labels, fades, and the text-on-art audit.
// Each demo is mount(fig, ctx) on the dev ctx (ctx.js), drawn with the kit at 1 unit = 1 px.
import * as F from '../index.js';

const { INK, ROLE } = F;
const C = (L) => L.name === 'compact';
const T = (L) => L.name === 'tablet';
const n0 = (v) => (Math.abs(v) < 0.5 ? '0' : String(Math.round(v)).replace('-', '−'));

// ================================================================== 1. layouts and fitting
function fitInfo(st, txt) {
  const v = st.view, L = st.layout;
  const centred = v.x0 < -0.5;
  txt[0].textContent = `Stage ${Math.round(v.w * v.s)} px · scale ×${v.s.toFixed(2)}${centred ? ' · centred' : ''}`;
  txt[1].textContent = `Plate: units ${n0(v.x0)} to ${n0(v.x1)} of 0 to ${L.w}`;
}
function bleedScene(root, L, { yM, cells, title, sub, x, y }) {
  F.el('rect', { x: L.x0, y: yM, width: L.x1 - L.x0, height: L.h - yM, fill: F.tone('cancer', 'context').wash }, root);
  F.membrane(root, L.x0, L.x1, yM, 12, F.membraneTone('cancer', 'context'));
  F.caps(root, x, y, title, { fill: ROLE.ink.text });
  F.lines(root, x, y + 28, sub, 'fk-head', { lh: 21, fill: INK.type });
  const y2 = y + 28 + sub.length * 21 + 4;
  const txt = [F.text(root, x, y2, '', 'fk-gloss', { fill: INK.type2 }), F.text(root, x, y2 + 16, '', 'fk-gloss', { fill: INK.type2 })];
  for (const c of cells) c.kind === 't' ? F.killerT(root, c) : F.cancerCell(root, { ...c, emph: 'context' });
  return txt;
}
export async function demoStage(fig, ctx) {
  let txt = [];
  const layouts = { desktop: { w: 1152, h: 250 }, tablet: { w: 600, h: 300 }, compact: { w: 328, h: 330 } };
  const st = await F.focusStage(ctx, {
    layouts,
    draw(root, L) {
      const Cp = C(L), Tb = T(L);
      txt = bleedScene(root, L, {
        yM: Cp ? 262 : Tb ? 236 : 196, x: Cp ? 16 : 24, y: Cp ? 28 : 34,
        title: `Layout: ${L.name}`,
        sub: Cp ? ['Drawn 328 wide, for', 'phones (stages under 600)'] : Tb ? ['Drawn 600 wide, for stages', 'of 600 to 1,151 px'] : ['Drawn 1,152 wide, for stages of 1,152 px'],
        cells: Cp ? [{ kind: 't', x: 70, y: 196, r: 24 }, { x: 160, y: 200, r: 34, seed: 2 }, { x: 264, y: 196, r: 30, seed: 4 }]
          : Tb ? [{ kind: 't', x: 390, y: 120, r: 26 }, { x: 480, y: 150, r: 40, seed: 2 }, { x: 300, y: 180, r: 30, seed: 4 }]
            : [{ kind: 't', x: 640, y: 110, r: 28 }, { x: 760, y: 120, r: 46, seed: 2 }, { x: 900, y: 104, r: 38, seed: 4 }, { kind: 't', x: 1040, y: 120, r: 24 }],
      });
      if (!Cp) F.label(root, { x: Tb ? 584 : 1128, y: Tb ? 282 : 232, name: 'Full-bleed fill', gloss: [], anchor: 'end', fill: INK.type, nameCls: 'fk-name' });
    },
  });
  const upd = () => fitInfo(st, txt);
  upd();
  ctx.onResize(upd);
}
export async function demoFallback(fig, ctx) {
  let txt = [];
  const st = await F.focusStage(ctx, {
    layouts: { desktop: { w: 1152, h: 220 }, compact: { w: 328, h: 300 } },
    draw(root, L) {
      const Cp = C(L);
      txt = bleedScene(root, L, {
        yM: Cp ? 232 : 176, x: Cp ? 16 : 24, y: Cp ? 28 : 34,
        title: `Layout: ${L.name}`,
        sub: Cp ? ['No tablet layout: on a', 'tablet, compact is fitted', 'and centred'] : ['No tablet layout: desktop only at 1,152 px'],
        cells: Cp ? [{ kind: 't', x: 230, y: 170, r: 22 }, { x: 288, y: 186, r: 26, seed: 6 }] : [{ kind: 't', x: 700, y: 96, r: 26 }, { x: 820, y: 104, r: 42, seed: 6 }],
      });
    },
  });
  const upd = () => fitInfo(st, txt);
  upd();
  ctx.onResize(upd);
}

// ================================================================== 2. readouts
const ZONES = [
  { key: 'none', value: 79, role: 'none', name: 'None', gloss: 'neglect' },
  { key: 'weak', value: 3, role: 'ink', name: 'Weak', gloss: 'survival' },
  { key: 'strong', value: 18, role: 'hot', name: 'Strong', gloss: 'deletion' },
];
const KILL = 0.7;
const STATE = {
  none: { needle: 0.4, level: 0.03, count: 0 },
  weak: { needle: 0.805, level: 0.45, count: 4 },
  strong: { needle: 0.92, level: 0.9, count: 31 },
};
export async function demoReadouts(fig, ctx) {
  let D = null, zone = 'none', rings = false;
  const springs = { needle: new F.Spring(0.4, 1.3, 0.8), level: new F.Spring(0.03, 1.1, 0.8), count: new F.Spring(0, 1.2, 0.9) };
  const zoneAt = (t) => { let a = 0; for (const z of ZONES) { a += z.value / 100; if (t <= a) return z.key; } return 'strong'; };
  const render = (v) => {
    if (!D) return;
    D.dial.needle.set(v.needle);
    D.dial.setActive(zoneAt(v.needle));
    const k = F.smooth(F.seg(v.level, KILL - 0.08, KILL));
    D.bar.set(v.level, { role: { lit: F.mix(ROLE.ink.lit, ROLE.pay.lit, k), sh: F.mix(ROLE.ink.sh, ROLE.pay.sh, k) } });
    const n = Math.round(v.count);
    D.tally.set(n);
    D.count.textContent = `${n} of 40`;
  };
  const S = F.settle(ctx, springs, render);
  const paintRings = () => { for (const i of [2, 17, 33]) D.tally.set(i, null, { ring: rings }); };
  await F.focusStage(ctx, {
    layouts: { desktop: { w: 1152, h: 330 }, tablet: { w: 600, h: 560 }, compact: { w: 328, h: 620 } },
    draw(root, L) {
      const Cp = C(L), Tb = T(L);
      const G = Cp
        ? { dial: { cx: 164, cy: 190, r: 84, w: 22 }, bar: { x: 16, y: 332, w: 296 }, tally: { x: 16, y: 480 }, notes: [[16, 262], [16, 406], [16, 572]] }
        : Tb ? { dial: { cx: 150, cy: 190, r: 96, w: 24 }, bar: { x: 330, y: 96, w: 246 }, tally: { x: 330, y: 330 }, notes: [[24, 290], [330, 200], [330, 440]] }
          : { dial: { cx: 190, cy: 200, r: 100, w: 26 }, bar: { x: 440, y: 112, w: 320 }, tally: { x: 860, y: 84 }, notes: [[24, 300], [440, 220], [860, 220]] };
      F.caps(root, Cp ? 16 : 24, Cp ? 26 : 34, 'Readouts: drawn once, then set', { fill: ROLE.ink.text });
      const dial = F.dial(root, { ...G.dial, zones: ZONES, needle: springs.needle.x, title: 'Binding to self' });
      const bar = F.bar(root, { ...G.bar, zones: [{ to: 0.18, name: 'resting' }, { to: KILL, name: 'held back' }, { to: 1, name: 'attacking' }], floor: 0.06, level: springs.level.x, threshold: { at: KILL, label: 'needed to kill' }, title: 'T-cell activity' });
      F.caps(root, G.tally.x, G.tally.y - 16, 'Deleted', { fill: ROLE.hot.text });
      const count = F.text(root, G.tally.x + 10 * 17 - 3, G.tally.y - 16, '', 'fk-name fk-num', { anchor: 'end', fill: INK.type });
      const tally = F.tally(root, { x: G.tally.x, y: G.tally.y, groups: [{ n: 0, role: 'hot' }, { n: 40, role: 'empty' }], cols: 10, cell: 14, shape: 'dot' });
      const nt = [['dial(): needle.set(t), zones[key],', 'setActive(key)'], ['bar(): set(level, { role }),', 'a floor zone under "resting"'], ['tally(): set(n), and', 'set(i, role, { ring })']];
      G.notes.forEach(([x, y], i) => F.lines(root, x, y, nt[i], 'fk-gloss', { fill: INK.type3 }));
      D = { dial, bar, tally, count };
      render({ needle: springs.needle.x, level: springs.level.x, count: springs.count.x });
      paintRings();
    },
  });
  ctx.ui.segmented({
    label: 'Binding to self', value: zone,
    options: ZONES.map((z) => ({ value: z.key, label: z.name })),
    onChange: (v) => { zone = v; const s = STATE[v]; S.to('needle', s.needle).to('level', s.level).to('count', s.count); },
  });
  const rb = ctx.ui.button({ label: 'Ring three dots', pressed: false, onClick: () => { rings = !rings; rb.pressed = rings; paintRings(); } });
}

// ================================================================== 3. labels
export async function demoLabels(fig, ctx) {
  let D = null;
  const spring = { x: new F.Spring(0, 1.2, 0.8) };
  const S = F.settle(ctx, spring, (v) => {
    if (!D) return;
    const [x, y] = D.moveAt(v.x);
    D.mover.setAttribute('transform', `translate(${F.fx(x - D.home[0])},${F.fx(y - D.home[1])})`);
    D.follow.retarget([x - D.r - 1, y]);
  });
  await F.focusStage(ctx, {
    layouts: { desktop: { w: 1152, h: 340 }, compact: { w: 328, h: 600 } },
    draw(root, L) {
      const Cp = C(L);
      const cancers = Cp ? [[96, 196, 38], [214, 300, 34], [92, 420, 30]] : [[330, 150, 52], [470, 250, 44], [640, 120, 40]];
      const tcells = Cp ? [[150, 250, 15], [286, 200, 15], [270, 420, 15], [40, 300, 15]] : [[400, 108, 16], [560, 200, 16], [700, 260, 16], [760, 90, 16], [250, 270, 16]];
      cancers.forEach(([x, y, r], i) => F.cancerCell(root, { x, y, r, seed: i + 3, emph: 'context' }));
      tcells.forEach(([x, y, r]) => F.killerT(root, { x, y, r }));
      const o = { x: Cp ? 16 : 24, y: Cp ? 56 : 64, name: 'Killer T cells', gloss: Cp ? ['nearestClear(): the nearest', 'one whose leader crosses', 'no other cell'] : ['nearestClear(): the nearest one whose', 'leader crosses no other cell'], fill: F.tone('cd8').text };
      // measure-only: the box the label will take, drawn as a dashed frame 6 px outside it
      const box = F.measureLabel(root, o);
      F.el('rect', { x: box.x0 - 6, y: box.y0 - 6, width: box.x1 - box.x0 + 12, height: box.y1 - box.y0 + 12, fill: 'none', stroke: INK.frame, 'stroke-dasharray': '3 3' }, root);
      const pick = F.nearestTarget(box, tcells, { blockers: cancers });
      // the plain nearest target, for comparison: its straight leader would cross a cancer cell
      const near = tcells.slice().sort((p, q) => Math.hypot(p[0] - box.x1, p[1] - box.y1) - Math.hypot(q[0] - box.x1, q[1] - box.y1))[0];
      if (near !== pick.target) F.el('path', { d: F.polyD([F.leaderFrom(box, near), near]), fill: 'none', stroke: INK.type3, 'stroke-dasharray': '2 4', 'stroke-width': 1 }, root);
      F.label(root, { ...o, to: F.nearestClear(tcells, { blockers: cancers }) });
      F.caps(root, o.x, Cp ? 32 : 34, 'measureLabel · nearestClear · retarget', { fill: ROLE.ink.text });
      // retarget: a T cell that moves, and a label whose leader follows it
      const home = Cp ? [130, 530] : [900, 220], r = 18;
      const span = Cp ? 150 : 200;
      const mover = F.g(root);
      F.killerT(mover, { x: home[0], y: home[1], r });
      const moveAt = (u) => [home[0] + u * span, home[1] - (Cp ? 0 : u * 40)];
      const follow = F.label(root, { x: Cp ? 16 : 1128, y: Cp ? 480 : 64, name: 'This T cell', gloss: ['lb.retarget(point) as it moves'], anchor: Cp ? 'start' : 'end', fill: F.tone('cd8').text, to: [home[0] - r - 1, home[1]] });
      D = { mover, follow, home, r, moveAt };
      const [x, y] = moveAt(spring.x.x);
      mover.setAttribute('transform', `translate(${F.fx(x - home[0])},${F.fx(y - home[1])})`);
      follow.retarget([x - r - 1, y]);
    },
  });
  let at = 0;
  ctx.ui.button({ label: 'Move the T cell', onClick: () => { at = at ? 0 : 1; S.to('x', at); } });
}

// ================================================================== 4. naming
const WHO = {
  cd8: ['Killer T cell', 'a CD8+ T cell: it kills cells that display its target peptide'],
  cancer: ['Cancer cell', 'displays mutated peptides (neoantigens) on MHC class I'],
  tam: ['Tumor-associated macrophage', 'a macrophage the tumor has turned to wound healing; it damps T cells'],
  dc: ['Dendritic cell', 'carries antigen to lymph nodes and shows it to T cells'],
  pd1: ['PD-1', 'an inhibitory receptor on the T cell: one IgV domain on a stalk'],
  pdl1: ['PD-L1', 'its ligand, on the cancer cell: IgV over IgC; binding it engages the brake'],
};
export async function demoNames(fig, ctx) {
  const names = F.namer(ctx);
  await F.focusStage(ctx, {
    layouts: { desktop: { w: 1152, h: 300 }, tablet: { w: 600, h: 500 }, compact: { w: 328, h: 600 } },
    names,
    draw(root, L) {
      const Cp = C(L), Tb = T(L);
      const add = (node, kind, fill) => names.add(node, { kind, name: WHO[kind][0], gloss: WHO[kind][1], fill });
      const x0 = Cp ? 16 : 24;
      F.caps(root, x0, Cp ? 26 : 34, 'Hover, tap or Tab to name a part', { fill: ROLE.ink.text });
      const cells = Cp
        ? [['cd8', 60, 110, 20], ['cd8', 130, 170, 18], ['cd8', 270, 110, 18], ['cancer', 200, 116, 36], ['cancer', 90, 250, 40], ['tam', 230, 250, 32], ['dc', 280, 340, 16]]
        : Tb ? [['cd8', 70, 120, 22], ['cd8', 170, 200, 20], ['cd8', 420, 110, 20], ['cancer', 290, 130, 44], ['cancer', 110, 290, 46], ['tam', 300, 290, 36], ['dc', 480, 250, 18]]
          : [['cd8', 90, 150, 24], ['cd8', 200, 220, 22], ['cd8', 480, 120, 22], ['cancer', 330, 150, 52], ['cancer', 590, 210, 46], ['tam', 720, 140, 40], ['dc', 860, 220, 20]];
      cells.forEach(([kind, x, y, r], i) => {
        const w = F.g(root);
        if (kind === 'cd8') F.killerT(w, { x, y, r });
        else if (kind === 'cancer') F.cancerCell(w, { x, y, r, seed: i + 1, emph: i === 3 ? 'subject' : 'context' });
        else if (kind === 'tam') F.macrophage(w, { x, y, r, kind: 'tam' });
        else F.dendritic(w, { x, y, r });
        add(w, kind, F.tone(kind === 'tam' ? 'tam' : kind).text);
      });
      // a molecular band: PD-1 on PD-L1 across a cleft
      const s = 6, th = F.SYN.th * s, gap = F.SYN.gap * s;
      const bx0 = Cp ? 16 : Tb ? 360 : 940, bx1 = Cp ? 312 : Tb ? 576 : 1128, yT = Cp ? 410 : Tb ? 300 : 90;
      const yt = yT + th / 2, yb = yt + gap, yB = yb + th / 2;
      F.el('rect', { x: bx0, y: yT - 26, width: bx1 - bx0, height: 26, fill: F.tone('cd8').wash }, root);
      F.el('rect', { x: bx0, y: yB, width: bx1 - bx0, height: 26, fill: F.tone('cancer').wash }, root);
      F.membrane(root, bx0, bx1, yT, th, F.membraneTone('cd8'));
      F.membrane(root, bx0, bx1, yB, th, F.membraneTone('cancer'));
      const mx = (bx0 + bx1) / 2;
      for (const dx of [-40, 40]) {
        const a = F.g(root), b = F.g(root);
        F.pd1(a, { x: mx + dx, y: yt, s, dir: 1, labels: false });
        F.pdl1(b, { x: mx + dx, y: yb, s, dir: -1, labels: false });
        add(a, 'pd1', ROLE.ink.text); add(b, 'pdl1', ROLE.pdl1.text);
      }
      F.note(root, bx0, yB + 46, 'One Tab stop per kind; Escape clears');
    },
  });
}

// ================================================================== 4b. naming: what a pad covers, what a card keeps off
const WHO2 = {
  cancer: ['Cancer cell', 'its pad lies over its pins; each pin still answers for itself'],
  mhc: ['MHC class I', 'a pin named inside the cell that carries it'],
  dc: ['Dendritic cell', 'under a macrophage faded to nothing, which lets the pointer through'],
  ghost: ['Macrophage', 'faded out: it should never answer'],
  vessel: ['Lymph vessel', 'a long diagonal shape: its pad gives way to the cells in its box'],
  cd8: ['Killer T cell', 'inside the vessel’s box, and its own to name'],
  cytokine: ['Cytokines', 'spread dots under one name: the pad gives way to the cell among them'],
  cd4: ['Helper T cell', 'in the middle of the cytokines'],
  bCell: ['B cell', 'its card keeps off the words above it (keepOut)'],
};
export async function demoNames2(fig, ctx) {
  let keep = [];
  const names = F.namer(ctx, { keepOut: () => keep });
  await F.focusStage(ctx, {
    layouts: { desktop: { w: 1152, h: 330 }, tablet: { w: 600, h: 600 }, compact: { w: 328, h: 1010 } },
    names,
    draw(root, L) {
      const Cp = C(L), Tb = T(L);
      const add = (node, kind, fill, more = {}) => names.add(node, { kind, name: WHO2[kind][0], gloss: WHO2[kind][1], fill, ...more });
      const at = (i) => (Cp ? [164, 150 + i * 190] : Tb ? [150 + (i % 2) * 300, 160 + Math.floor(i / 2) * 190 + (i === 4 ? 0 : 0)] : [130 + i * 222, 180]);
      const cap = (i, str) => { const [x, y] = at(i); F.note(root, x, y + 84, str, { anchor: 'middle' }); };
      F.caps(root, Cp ? 16 : 24, Cp ? 26 : 34, 'What a hit pad covers, and what a card keeps off', { fill: ROLE.ink.text });
      // 1. a named cell whose pins are named inside it
      {
        const [x, y] = at(0), w = F.g(root), c = F.cancerCell(w, { x, y, r: 44, seed: 3, mhc: 8 });
        for (const pin of [...c.pins.children]) { const pw = F.g(c.pins); pw.append(pin); add(pw, 'mhc', ROLE.self.text, { pad: 3 }); }
        add(w, 'cancer', F.tone('cancer').text);
        cap(0, 'Pins named inside a named cell');
      }
      // 2. a faded-out entity over a shown one
      {
        const [x, y] = at(1), w = F.g(root);
        F.dendritic(w, { x, y, r: 26, emph: 'subject' });
        add(w, 'dc', F.tone('dc').text);
        const gh = F.g(root, { opacity: 0 });
        F.macrophage(gh, { x: x + 8, y: y - 4, r: 58 });
        add(gh, 'ghost', F.tone('macrophage').text);
        cap(1, 'Under an entity at opacity 0');
      }
      // 3. a long diagonal shape, with cells in its box
      {
        const [x, y] = at(2), w = F.g(root);
        F.vesselAlong(w, { c: F.spline([[x - 90, y + 62], [x - 30, y + 26], [x + 30, y - 22], [x + 92, y - 62]]), w: 22, kind: 'lymph', valves: [0.5] });
        add(w, 'vessel', F.tone('lymph').text);
        for (const [dx, dy] of [[-52, -30], [56, 38]]) { const cw = F.g(root); F.killerT(cw, { x: x + dx, y: y + dy, r: 16 }); add(cw, 'cd8', F.tone('cd8').text); }
        cap(2, 'A diagonal vessel and its neighbours');
      }
      // 4. spread marks under one name, round a named cell
      {
        const [x, y] = at(3), w = F.g(root);
        for (const [dx, dy] of [[-78, -52], [-30, -66], [44, -58], [84, -20], [72, 46], [6, 62], [-60, 50], [-90, 4]]) F.cytokine(w, { x: x + dx, y: y + dy, r: 4, from: 'cd4' });
        add(w, 'cytokine', F.tone('cd4').text);
        const cw = F.g(root); F.helperT(cw, { x, y, r: 20 }); add(cw, 'cd4', F.tone('cd4').text);
        cap(3, 'Spread dots under one name');
      }
      // 5. a card that keeps off given boxes
      {
        const [x, y] = at(4), w = F.g(root);
        F.bCell(w, { x, y: y + 14, r: 24 });
        add(w, 'bCell', F.tone('bCell').text);
        const lab = F.label(root, { x, y: y - 62, name: 'Words to keep clear', gloss: ['a card would open here'], anchor: 'middle', fill: INK.type });
        keep = [lab.box];
        cap(4, 'keepOut: the card opens elsewhere');
      }
    },
  });
}

// ================================================================== 5. loupe labels
export async function demoLoupe(fig, ctx) {
  await F.focusStage(ctx, {
    layouts: { desktop: { w: 1152, h: 420 }, compact: { w: 328, h: 660 } },
    draw(root, L) {
      const Cp = C(L);
      const scene = (p) => {
        const cc = F.cancerCell(p, { x: Cp ? 120 : 190, y: Cp ? 140 : 230, r: Cp ? 62 : 90, seed: 11, emph: 'context' });
        const rT = Cp ? 26 : 38, [kx, ky] = cc.edge(-10, rT + (Cp ? 16 : 14));
        const kt = F.killerT(p, { x: kx, y: ky, r: rT });
        const pl = [-36, -18, 0, 18].map((a) => { const [x, y, nrm] = cc.edge(a); F.pdl1Pin(p, { x, y, ang: nrm, len: 8, r: 3.4 }); return F.polar(x, y, 8, nrm); });
        const pd = [168, 186, 204].map((a) => { const [x, y, nrm] = kt.edge(a); F.pd1Pin(p, { x, y, ang: nrm }); return F.polar(x, y, 4, nrm); });
        return { cc, kt, pl, pd };
      };
      const A = scene(root);
      const c1 = A.cc.edge(-10), c2 = A.kt.edge(170);
      const src = { x: (c1[0] + c2[0]) / 2, y: (c1[1] + c2[1]) / 2, r: Cp ? 18 : 24 };
      const k = 3;
      const lp = F.loupe(root, { cx: Cp ? 164 : 640, cy: Cp ? 380 : 210, r: Cp ? 116 : 180, from: src, k, connector: !Cp, layout: L.name });
      // the same scene again inside the loupe, centred on the source: magnified k times
      const inner = F.g(lp.inner, { transform: `translate(${F.fx(-src.x)},${F.fx(-src.y)})` });
      const B = scene(inner);
      const loc = (q) => [q[0] - src.x, q[1] - src.y];
      F.caps(root, Cp ? 16 : 24, Cp ? 26 : 34, Cp ? `Loupe, k = ${k}` : `Loupe, k = ${k}: the art scales, the type does not`, { fill: ROLE.ink.text });
      if (!Cp) {
        lp.label({ at: loc(B.pd[1]), off: { desktop: [250, -110] }, name: 'PD-1', gloss: 'on the killer T cell', fill: ROLE.ink.text });
        lp.label({ at: loc(B.pl[2]), off: { desktop: [250, 70] }, name: 'PD-L1', gloss: 'on the cancer cell', fill: ROLE.pdl1.text });
        F.note(root, 1128, 400, 'lp.label({ at, off }): text at a fixed px offset from the target', { anchor: 'end' });
      } else {
        lp.badge(loc(B.pd[1]), 1, { off: { compact: [-14, -12] }, fill: ROLE.ink.lit });
        lp.badge(loc(B.pl[2]), 2, { off: { compact: [14, 12] }, fill: ROLE.pdl1.sh });
        F.key(root, 16, 528, [
          { name: 'PD-1', gloss: 'on the killer T cell', fill: ROLE.ink.lit },
          { name: 'PD-L1', gloss: 'on the cancer cell', fill: ROLE.pdl1.sh },
        ]);
      }
    },
  });
}

// ================================================================== 6. motion
export async function demoMotion(fig, ctx) {
  const { gsap } = ctx;
  let D = null, tl = null, mode = 'a';
  const out = document.createElement('p');
  out.className = 'fk-dev-out';
  ctx.caption.append(out);
  const SHOW = { a: [1, 0.18, 0.18], ab: [1, 1, 0.18], bc: [0.18, 1, 1], all: [1, 1, 1] };
  const go = (m, instant = false) => {
    mode = m;
    tl?.kill();
    tl = gsap.timeline();
    const moving = SHOW[m].filter((v, i) => Math.abs(parseFloat(D.groups[i].style.opacity || '1') - v) > 1e-3).length;
    SHOW[m].forEach((v, i) => F.fade(tl, D.groups[i], v, i * 0.08));
    const on = SHOW[m].map((v, i) => (v > 0.5 ? i : -1)).filter((i) => i >= 0);
    const mx = on.reduce((s, i) => s + D.xs[i], 0) / on.length;
    F.move(tl, D.marker, { x: mx - D.xs[0] }, 0);
    if (instant || ctx.reducedMotion) tl.progress(1);
    out.textContent = `fade(): ${moving} of 3 groups change, the rest hold (each fade reads its start when it plays); move(): the marker, EASE.move`;
  };
  await F.focusStage(ctx, {
    layouts: { desktop: { w: 1152, h: 200 }, compact: { w: 328, h: 300 } },
    draw(root, L) {
      const Cp = C(L);
      F.caps(root, Cp ? 16 : 24, Cp ? 26 : 34, Cp ? 'fade() moves what changes' : 'fade(tl, el, v) moves only what changes', { fill: ROLE.ink.text });
      const xs = Cp ? [60, 164, 268] : [320, 576, 832], y = Cp ? 130 : 104;
      const groups = xs.map((x, i) => {
        const w = F.g(root);
        if (i === 1) F.cancerCell(w, { x, y, r: Cp ? 34 : 42, seed: 3 }); else F.killerT(w, { x, y, r: Cp ? 26 : 30 });
        F.text(w, x, y + (Cp ? 62 : 70), ['A', 'B', 'C'][i], 'fk-name', { anchor: 'middle', fill: INK.type });
        return w;
      });
      const marker = F.g(root);
      F.el('path', { d: `M${xs[0]},${y - (Cp ? 50 : 58)}l-7,-10h14Z`, fill: INK.type }, marker);
      D = { groups, marker, xs };
      go(mode, true);
    },
  });
  ctx.ui.segmented({ label: 'Show', value: mode, options: [{ value: 'a', label: 'A' }, { value: 'ab', label: 'A + B' }, { value: 'bc', label: 'B + C' }, { value: 'all', label: 'All' }], onChange: (v) => go(v) });
}

// ================================================================== 7. the audit catches text on art
export async function demoAudit(fig, ctx) {
  const out = document.createElement('pre');
  out.className = 'fk-dev-pre';
  ctx.caption.append(out);
  const st = await F.focusStage(ctx, {
    layouts: { desktop: { w: 1152, h: 240 }, compact: { w: 328, h: 460 } },
    draw(root, L) {
      const Cp = C(L);
      const yM = Cp ? 300 : 130;
      F.el('rect', { x: L.x0, y: yM, width: L.x1 - L.x0, height: L.h - yM, fill: F.tone('cancer', 'context').wash }, root);
      F.membrane(root, L.x0, L.x1, yM, 16, F.membraneTone('cancer', 'context'));
      F.caps(root, Cp ? 16 : 24, Cp ? 26 : 34, 'Deliberate faults: this panel should fail', { fill: ROLE.hot.text });
      // faults
      F.text(root, Cp ? 16 : 40, yM + 5, 'On a membrane', 'fk-name', { fill: INK.type });
      const cc = F.cancerCell(root, { x: Cp ? 90 : 420, y: Cp ? 110 : 80, r: Cp ? 44 : 46, seed: 2 });
      F.text(root, cc.x, cc.y + 5, 'On a cell', 'fk-gloss', { anchor: 'middle', fill: INK.type });
      const m = F.pd1(root, { x: Cp ? 250 : 640, y: yM + 8, s: 9, dir: -1, labels: false });
      F.text(root, (Cp ? 250 : 640) + 2, yM - 64, 'On PD-1', 'fk-gloss', { anchor: 'middle', fill: INK.type });
      void m;
      // passes
      F.text(root, Cp ? 16 : 40, Cp ? 360 : 190, 'On the wash: ground, fine', 'fk-gloss', { fill: INK.type2 });
      const c2 = F.cancerCell(root, { x: Cp ? 110 : 880, y: Cp ? 216 : 70, r: Cp ? 38 : 42, seed: 5, emph: 'context' });
      F.text(root, c2.x, c2.y + 5, 'Haloed', 'fk-gloss fk-halo', { anchor: 'middle', fill: INK.type });
      const c3 = F.killerT(root, { x: Cp ? 270 : 1060, y: Cp ? 110 : 76, r: Cp ? 30 : 34 });
      F.text(root, c3.x, c3.y + 5, 'Marked ok', 'fk-gloss', { anchor: 'middle', fill: INK.paper, attrs: { 'data-fk-ok': '' } });
    },
  });
  const show = () => {
    const r = st.audit();
    out.textContent = `audit(): ok ${r.ok}\nonArt ${JSON.stringify(r.onArt)}\nhaloOnArt ${JSON.stringify(r.haloOnArt)}`;
  };
  show();
  ctx.onResize(() => requestAnimationFrame(show));
}
