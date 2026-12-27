//# allFunctionsCalledOnLoad
// Focus kit · readouts: a tally of tiles or dots, a semicircular dial whose arcs are sized by their
// values, and a threshold bar. Each takes roles from tokens (ROLE names or { lit, sh, line }).
// Every readout is drawn once and then set in place: set() writes attributes at once and animates
// nothing (motion is the caller's: a spring from motion.settle() or a stepper tween).
import { el, g, fx, polar, rrect, circleD } from './svg.js';
import { INK, ROLE, roleOf } from './tokens.js';
import { solid, facet, LIGHT } from './glyphs.js';
import { text, lines } from './labels.js';
import { EASE, DUR } from './motion.js';

// ------------------------------------------------------------------ tally
/**
 * tally(p, { x, y, groups: [{ n, role }], cols | rows, cell = 14, gap = 3, shape = 'tile' | 'dot', order })
 * One mark per item, groups in sequence. order 'row' fills rows left to right (give cols); 'col' fills
 * columns top to bottom (give rows), so groups read as bands. role 'empty': an open tile or ring.
 * → { grp, w, h, n, pos(i) → [cx, cy], band(gi) → { x0, x1, y0, y1, i0, i1 },
 *     set(n) | set([n0, n1, ...])     re-count the groups (the total stays): set(n) gives the first
 *                                     group n and the second the rest
 *     set(i, role, { ring })          one mark: its role, and a ring round it (true: the hot ring,
 *                                     a colour, or false to remove it)
 *     mark(i) → { grp, role, ring }   one mark's parts }
 */
export function tally(p, { x, y, groups, cols = null, rows = null, cell = 14, gap = 3, shape = 'tile', order = 'row' }) {
  const grp = g(p, { class: 'fk-tally' });
  const total = groups.reduce((s, q) => s + q.n, 0);
  if (order === 'row') { cols = cols || Math.ceil(Math.sqrt(total)); rows = Math.ceil(total / cols); } else { rows = rows || Math.ceil(Math.sqrt(total)); cols = Math.ceil(total / rows); }
  const step = cell + gap;
  const pos = (i) => {
    const c = order === 'row' ? i % cols : Math.floor(i / rows), r = order === 'row' ? Math.floor(i / cols) : i % rows;
    return [x + c * step + cell / 2, y + r * step + cell / 2];
  };
  const marks = [];
  for (let i = 0; i < total; i++) {
    const [cx, cy] = pos(i), mg = g(grp, { class: 'fk-mark' });
    const m = { grp: mg, cx, cy, role: null, ring: null };
    if (shape === 'dot') {
      const r = cell * 0.4, k = Math.min(0.22, facet(2 * r) / (2 * r));
      m.sh = el('circle', { cx, cy, r }, mg);
      m.lit = el('circle', { cx: cx + LIGHT.x * r * k, cy: cy + LIGHT.y * r * k, r: r * (1 - k) }, mg);
      m.r = r;
    } else {
      m.sh = el('rect', { x: cx - cell / 2, y: cy - cell / 2, width: cell, height: cell, rx: Math.min(2, cell * 0.18) }, mg);
      m.r = cell / 2;
    }
    marks.push(m);
  }
  const paint = (m, role) => {
    m.role = role;
    if (role === 'empty') {
      m.sh.setAttribute('fill', INK.paper);
      m.sh.setAttribute('stroke', shape === 'dot' ? INK.frame : ROLE.self.line);
      m.sh.setAttribute('stroke-width', 1);
      m.lit?.setAttribute('fill', 'none');
      return;
    }
    const R = roleOf(role);
    if (shape === 'dot') {
      m.sh.setAttribute('fill', R.sh); m.sh.removeAttribute('stroke');
      m.lit.setAttribute('fill', R.lit);
    } else {
      m.sh.setAttribute('fill', R.lit); m.sh.setAttribute('stroke', R.line || R.sh); m.sh.setAttribute('stroke-width', 1);
    }
  };
  const ringOn = (m, ring) => {
    if (!ring) { m.ring?.remove(); m.ring = null; return; }
    const color = ring === true ? ROLE.hot.lit : ring;
    if (!m.ring) {
      m.ring = shape === 'dot'
        ? el('circle', { cx: m.cx, cy: m.cy, r: m.r + 2.4, fill: 'none', 'stroke-width': 1.8 }, m.grp)
        : el('rect', { x: m.cx - m.r - 2.2, y: m.cy - m.r - 2.2, width: 2 * m.r + 4.4, height: 2 * m.r + 4.4, rx: 3, fill: 'none', 'stroke-width': 1.8 }, m.grp);
    }
    m.ring.setAttribute('stroke', color);
  };
  let counts = groups.map((q) => q.n);
  let bands = [];
  const recount = () => {
    bands = [];
    let i = 0;
    counts.forEach((n, gi) => {
      const i0 = i;
      for (let k = 0; k < n; k++, i++) paint(marks[i], groups[gi].role);
      const a = pos(i0), b = pos(Math.max(i0, i - 1));
      bands.push({ i0, i1: i - 1, x0: Math.min(a[0], b[0]) - cell / 2, x1: Math.max(a[0], b[0]) + cell / 2, y0: Math.min(a[1], b[1]) - cell / 2, y1: Math.max(a[1], b[1]) + cell / 2 });
    });
  };
  recount();
  const api = {
    grp, w: cols * step - gap, h: rows * step - gap, n: total, pos,
    band: (gi) => bands[gi],
    mark: (i) => marks[i],
    set(a, role, { ring } = {}) {
      if (role !== undefined) {   // one mark
        const m = marks[a];
        if (!m) return api;
        if (role !== null) paint(m, role);
        if (ring !== undefined) ringOn(m, ring);
        return api;
      }
      const want = Array.isArray(a) ? a.slice(0, groups.length) : [a, total - a];
      const c = Math.max(0, Math.min(total, Math.round(want[0] ?? 0)));
      const next = groups.map((q, gi) => (gi < want.length ? Math.max(0, Math.round(want[gi])) : 0));
      if (!Array.isArray(a)) { next[0] = c; if (next.length > 1) next[1] = total - c; }
      let sum = next.reduce((s, v) => s + v, 0);
      for (let gi = next.length - 1; gi >= 0 && sum > total; gi--) { const d = Math.min(next[gi], sum - total); next[gi] -= d; sum -= d; }
      if (sum < total) next[next.length - 1] += total - sum;
      counts = next;
      recount();
      return api;
    },
  };
  return api;
}

// ------------------------------------------------------------------ dial
/**
 * dial(p, { cx, cy, r, w, zones: [{ key, value, role, name, gloss }], needle, active, title, labels })
 * A semicircle over the top, left to right. Each zone's arc is value / (sum of values) of the 180°,
 * so a 3 % zone is a 3 % arc. needle: a position 0..1 along the scale (null: none). active: the key
 * of the zone that holds now (the others recede). labels: 'arc' (names round the dial) | 'legend'
 * (a row of swatches under it, for tiny zones) | false (place them yourself with zone(key)).
 * readout: show each zone's value as a large figure above its name (with `unit`, e.g. '%').
 * legendDy: the legend row's baseline below the hub (the title sits at +30).
 * → { grp, zones: { key: { arc, label, a0, a1, mid, out, on } }, zone(key), setActive(key | null),
 *     needle: { grp, origin, angle(t), set(t), tip(t), value } | null, needleTip }
 * The needle is drawn pointing at 0 (left) inside a group translated to the hub, so its turn is a
 * plain rotate about (0, 0): set(t) writes it, or tween it with GSAP:
 *   tl.to(d.needle.grp, { rotation: d.needle.angle(t), svgOrigin: d.needle.origin, ease })
 * (use one or the other on a given needle: GSAP keeps its own record of the turn).
 */
export function dial(p, { cx, cy, r = 98, w = 26, zones, needle = null, active = null, title = null, labels = 'arc', readout = false, unit = '', ticks = 20, gapDeg = 1.2, legendDy = 58 }) {
  const grp = g(p, { class: 'fk-dial' });
  const sum = zones.reduce((s, z) => s + z.value, 0);
  const r0 = r - w;
  const ann = (a0, a1) => {
    const big = a1 - a0 > 180 ? 1 : 0;
    const [x1, y1] = polar(cx, cy, r, a0), [x2, y2] = polar(cx, cy, r, a1), [x3, y3] = polar(cx, cy, r0, a1), [x4, y4] = polar(cx, cy, r0, a0);
    return `M${fx(x1)},${fx(y1)}A${fx(r)},${fx(r)} 0 ${big} 1 ${fx(x2)},${fx(y2)}L${fx(x3)},${fx(y3)}A${fx(r0)},${fx(r0)} 0 ${big} 0 ${fx(x4)},${fx(y4)}Z`;
  };
  const info = {};
  let acc = 0;
  zones.forEach((z, i) => {
    const a0 = 180 + (acc / sum) * 180; acc += z.value;
    const a1 = 180 + (acc / sum) * 180;
    const half = Math.min(gapDeg / 2, (a1 - a0) * 0.15);
    const on = !active || z.key === active;
    const zg = g(grp, { class: 'fk-dial-zone', 'data-zone': z.key, ...(on ? {} : { opacity: 0.3 }) });
    solid(zg, ann(a0 + (i ? half : 0), a1 - (i < zones.length - 1 ? half : 0)), z.role, { size: w, line: z.role === 'none' ? ROLE.none.line : null, lw: 1 });
    const mid = (a0 + a1) / 2;
    info[z.key] = { arc: zg, label: null, a0, a1, mid: polar(cx, cy, r - w / 2, mid), out: polar(cx, cy, r + 16, mid), on };
  });
  for (let i = 0; i <= ticks; i++) {
    const a = 180 + (i * 180) / ticks, [ax, ay] = polar(cx, cy, r0 - 3, a), [bx, by] = polar(cx, cy, r0 - (i % 5 ? 7 : 11), a);
    el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: INK.lead, 'stroke-width': 1 }, grp);
  }
  if (labels === 'arc') {
    // Names round the dial: zones on the left in a column beside the arc (right-aligned), zones on
    // the right likewise (left-aligned), zones over the top centred above it. Blocks in a column are
    // stacked so they never overlap; a block moved off its zone gets a leader to the arc.
    const blocks = zones.map((z) => {
      const q = info[z.key], mid = (q.a0 + q.a1) / 2;
      const side = mid < 240 ? 'left' : mid > 300 ? 'right' : 'top';
      const gl = z.gloss ? (Array.isArray(z.gloss) ? z.gloss : [z.gloss]) : [];
      const hgt = (readout ? 56 : 12) + gl.length * 16 + 4;
      const [ox, oy] = q.out;
      const x = side === 'left' ? Math.min(ox, cx - r * 0.55) : side === 'right' ? Math.max(ox, cx + r * 0.55) : ox;
      const top = side === 'top' ? oy - 4 - hgt : oy - hgt / 2;
      return { z, q, side, gl, hgt, x, top, want: top };
    });
    // in each column the smaller zone gives way (moves up or down), so large zones keep their place
    for (const side of ['left', 'right']) {
      const col = blocks.filter((b) => b.side === side).sort((a, b) => a.want - b.want);
      for (let pass = 0; pass < 4; pass++) for (let i = 1; i < col.length; i++) {
        const a = col[i - 1], b = col[i];
        if (b.top >= a.top + a.hgt + 6) continue;
        if (a.z.value < b.z.value) a.top = b.top - a.hgt - 6; else b.top = a.top + a.hgt + 6;
      }
    }
    for (const b of blocks) {
      const { z, q, gl } = b, anchor = b.side === 'left' ? 'end' : b.side === 'right' ? 'start' : 'middle';
      const lg = g(grp, { class: 'fk-dial-label', 'data-zone': z.key, ...(q.on ? {} : { opacity: 0.45 }) });
      const ny = b.top + (readout ? 54 : 12);
      if (readout) text(lg, b.x, b.top + 34, `${z.value}${unit}`, 'fk-read', { anchor, fill: roleOf(z.role).text });
      text(lg, b.x, ny, z.name, 'fk-name', { anchor, fill: INK.type });
      if (gl.length) lines(lg, b.x, ny + 17, gl, 'fk-gloss', { anchor, fill: INK.type2 });
      if (Math.abs(b.top - b.want) > 6) {
        const ax = b.side === 'left' ? b.x + 6 : b.x - 6;
        el('path', { d: `M${fx(ax)},${fx(ny - 5)}L${fx(q.out[0])},${fx(q.out[1])}`, class: 'fk-lead' }, lg);
      }
      q.label = lg;
    }
  } else if (labels === 'legend') {
    let lx = cx - r;
    const ly = cy + legendDy;
    for (const z of zones) {
      const q = info[z.key], lg = g(grp, { class: 'fk-dial-label', 'data-zone': z.key, ...(q.on ? {} : { opacity: 0.45 }) });
      solid(lg, rrect(lx + 6, ly - 5, 12, 12, 2), z.role, { size: 12, e: 1.4 });
      const t = text(lg, lx + 18, ly, [[`${z.name}${readout ? ` ${z.value}${unit}` : ''}`, 'fk-name']], 'fk-gloss', { fill: INK.type });
      lx += 30 + (t.getComputedTextLength?.() || z.name.length * 8);
      q.label = lg;
    }
  }
  let nd = null;
  if (needle !== null) {
    const hub = g(grp, { class: 'fk-needle', transform: `translate(${fx(cx)},${fx(cy)})` });
    const ng = g(hub);
    // pointing at 0: the tip on the left end of the scale
    const tx = -(r - 4), [l1, l2] = [0, -6], [r1, r2] = [0, 6];
    solid(ng, `M${fx(l1)},${fx(l2)}L${fx(tx)},0L${fx(r1)},${fx(r2)}Z`, 'ink', { size: 10, e: 1.6, rot: 0 });
    solid(hub, circleD(0, 0, 9), 'ink', { size: 18 });
    el('circle', { cx: 0, cy: 0, r: 3, fill: INK.paper }, hub);
    nd = {
      grp: ng, origin: '0 0', value: needle,
      angle: (t) => Math.max(0, Math.min(1, t)) * 180,
      tip: (t) => polar(cx, cy, r - 4, 180 + Math.max(0, Math.min(1, t)) * 180),
      set(t) { nd.value = t; ng.setAttribute('transform', `rotate(${fx(nd.angle(t))})`); return nd; },
    };
    nd.set(needle);
  }
  if (title) text(grp, cx, cy + 30, title, 'fk-name', { anchor: 'middle', fill: INK.type });
  const setActive = (key) => {
    for (const [k, q] of Object.entries(info)) {
      q.on = !key || k === key;
      if (q.on) q.arc.removeAttribute('opacity'); else q.arc.setAttribute('opacity', 0.3);
      if (q.label) { if (q.on) q.label.removeAttribute('opacity'); else q.label.setAttribute('opacity', 0.45); }
    }
  };
  return { grp, zones: info, zone: (k) => info[k], setActive, needle: nd, needleTip: nd ? nd.tip(needle) : null };
}

// ------------------------------------------------------------------ bar
/**
 * bar(p, { x, y, w, h = 16, zones: [{ to, name }], level, threshold: { at, label }, role, title, floor })
 * A horizontal scale 0..1 in zones (each up to `to`), filled to `level`, with a rule where the
 * threshold sits and a marker under the level; the zone holding the level is named in bold.
 * floor: 0.1 or { to, name }: an extra zone from 0 under the first named zone, drawn as an open
 * paper track (no tint), for a level that reads "nothing yet"; it is named only if you give a name.
 * → { grp, set(level, { role }), tween(tl, level, at, { duration, ease, role }), level, levelAt (point
 *     of the current level), at(level) → [x, y], zoneOf(level) → zone name, zones: [{ name, x0, x1, tag }],
 *     fill, marker }
 * set(level) moves the fill and marker and bolds the zone that holds the level; role recolours the
 * fill (a role name or { lit, sh }, e.g. a mix() towards a second colour near the threshold).
 * tween() does the same on a GSAP timeline `tl` from `at`, as attribute tweens (fill outline, marker
 * transform, fill colours) and, half-way, the zone's bold: no callbacks, so a stepper's seeks and jumps
 * land on it. A stepper's reset() calls set(); its steps call tween(). `level` and `levelAt` follow
 * set() only.
 */
export function bar(p, { x, y, w, h = 16, zones, level = 0, threshold = null, role = 'ink', title = null, track = null, floor = null }) {
  const grp = g(p, { class: 'fk-bar' });
  if (title) text(grp, x, y - 16, title, 'fk-caps', { fill: ROLE.ink.text });
  const tints = track || ['#e3e9ef', '#d6e0ea', '#c8d5e3', '#bccbdc'];
  const fl = floor == null ? null : typeof floor === 'number' ? { to: floor, name: null } : floor;
  const all = fl ? [{ ...fl, floor: true }, ...zones] : zones;
  const parts = [];
  let from = 0, ti = 0;
  all.forEach((z, i) => {
    const xa = x + from * w, xb = x + z.to * w;
    if (z.floor) el('rect', { x: xa + 0.5, y: y + 0.5, width: Math.max(0, xb - xa - 1), height: h - 1, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1 }, grp);
    else el('rect', { x: xa + (i ? 1 : 0), y, width: xb - xa - (i ? 1 : 0), height: h, fill: tints[ti++ % tints.length] }, grp);
    const tag = z.name ? text(grp, (xa + xb) / 2, y + h + 25, z.name, 'fk-zone', { anchor: 'middle', fill: INK.type3 }) : null;
    parts.push({ name: z.name || null, from, to: z.to, x0: xa, x1: xb, tag, floor: !!z.floor });
    from = z.to;
  });
  const fill = solid(grp, rrect(x, y + h / 2, 0, h, 0), role, { e: 2 });
  if (threshold) {
    const xk = x + threshold.at * w;
    el('line', { x1: xk, x2: xk, y1: y - 7, y2: y + h + 3, stroke: INK.type, 'stroke-width': 1.6 }, grp);
    if (threshold.label) text(grp, xk + 6, y - 4, threshold.label, 'fk-gloss', { fill: INK.type2 });
  }
  const marker = el('path', { d: `M0,${fx(y + h + 1)}l-6,9h12Z`, fill: INK.type }, grp);
  const zoneAt = (lv) => parts.find((q, i) => lv >= q.from && (lv < q.to || (i === parts.length - 1 && lv <= q.to))) || (lv < 0 ? parts[0] : parts[parts.length - 1]);
  const len = (lv) => Math.max(0, Math.min(1, lv)) * w;
  const fillD = (lv) => rrect(x + len(lv) / 2, y + h / 2, len(lv), h, 0);   // r = 0: one path shape at every level, so it tweens
  const markT = (lv) => `translate(${fx(x + len(lv))},0)`;
  const shapes = [fill.grp.querySelector('clipPath path'), fill.body, fill.lit, fill.line].filter(Boolean);
  const api = {
    grp, fill, marker, zones: parts, level,
    at: (lv) => [x + len(lv), y + h / 2],
    get levelAt() { return api.at(api.level); },
    zoneOf: (lv) => zoneAt(lv)?.name || null,
    set(lv, { role: rr } = {}) {
      api.level = lv;
      fill.set(fillD(lv));
      if (rr) fill.recolor?.(rr);
      marker.setAttribute('transform', markT(lv));
      const on = zoneAt(lv);
      for (const q of parts) {
        if (!q.tag) continue;
        const b = q === on;
        q.tag.classList.toggle('is-on', b);
        q.tag.style.fill = b ? INK.type : INK.type3;
      }
      return api;
    },
    tween(tl, lv, at = 0, { duration = DUR.move, ease = EASE.move, role: rr = null } = {}) {
      const v = { duration, ease };
      tl.to(shapes, { attr: { d: fillD(lv) }, ...v }, at);
      if (rr) {
        const Q = roleOf(rr);
        tl.to(fill.body, { attr: { fill: Q.sh }, ...v }, at);
        tl.to(fill.lit, { attr: { fill: Q.lit }, ...v }, at);
      }
      tl.to(marker, { attr: { transform: markT(lv) }, ...v }, at);
      const on = zoneAt(lv);
      for (const q of parts) {
        if (!q.tag) continue;
        const b = q === on;
        tl.set(q.tag, { attr: { class: b ? 'fk-zone is-on' : 'fk-zone', style: `fill: ${b ? INK.type : INK.type3}` } }, at + duration / 2);
      }
      return tl;
    },
  };
  api.set(level);
  return api;
}
