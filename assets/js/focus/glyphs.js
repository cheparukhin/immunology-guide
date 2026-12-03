// Focus kit · the shape grammar every glyph is built from.
//   solid      every closed shape is a body with one step of flat form: its shade colour, and its lit
//              face (the same shape moved toward the light) clipped inside it, which leaves a crisp
//              shade facet along the edges away from the light. Light from the upper left, everywhere.
//   Ig domain  one rounded rectangle, 2.5 x 4.1 nm, corner radius 40 % of its width
//   CDR loop   an omega of chain (narrow neck, round head), cased in its chain's colour, ochre core
//   helix      a rod with diagonal coil stripes
//   membrane   molecular scale: two leaflets of head-group beads with paired tails;
//              cell scale (cellBody): the bilayer reduced to a cased line
// No gradients, blur, glow or noise anywhere in the kit.
import { el, g, fx, rrect, circleD, D2R, uid, polar } from './svg.js';
import { INK, roleOf, luminance } from './tokens.js';

/** nm sizes of the signs (scale them with s = px per nm) */
export const IG = Object.freeze({ w: 2.5, h: 4.1, gap: 0.3, r: 0.4, chain: 0.32 });
export const CDR = Object.freeze({ w: 0.36, h: 1.15, head: 0.27, sw: 0.17 });
/** unit vector toward the light (screen coordinates): upper left */
export const LIGHT = Object.freeze({ x: -0.55, y: -0.835 });
/** facet depth for a shape whose smaller dimension is m px: one rule for every object */
export const facet = (m) => Math.max(1.4, Math.min(8, m * 0.085));

/**
 * solid(parent, d, role, opts) → { grp, set(d), recolor(role), light(rot) }
 *   role   a ROLE name ('ink', 'self', 'hot', ...) or any { lit, sh, line } (e.g. from tone())
 *   size   the shape's smaller dimension in px (sets the facet depth), or e: an explicit depth
 *   line   true (the role's line colour) or a colour: adds a contour of width lw
 *   rot    rotation (deg) of the frame the shape is drawn in, so the light stays fixed on the page
 *   evenodd  fill rule for shapes with holes (a ring)
 * light(rot) sets the lit face again for a frame turned by rot, for a shape whose frame turns as it moves.
 */
export function solid(parent, d, role, { size = 40, e = null, line = null, lw = 1.2, rot = 0, evenodd = false, attrs = {} } = {}) {
  const R = roleOf(role);
  const grp = g(parent, attrs);
  const id = uid(parent, 'sd');
  const cp = el('clipPath', { id }, grp);
  const rule = evenodd ? 'evenodd' : null;
  const cpp = el('path', { d, 'clip-rule': rule }, cp);
  const body = el('path', { d, fill: R.sh, 'fill-rule': rule }, grp);
  const depth = e === null ? facet(size) : e;
  const toLight = (deg) => {
    const a = -deg * D2R;
    return `translate(${fx((LIGHT.x * Math.cos(a) - LIGHT.y * Math.sin(a)) * depth)},${fx((LIGHT.x * Math.sin(a) + LIGHT.y * Math.cos(a)) * depth)})`;
  };
  // the clip sits on a wrapper, so it stays in the shape's own space while the lit face moves
  const lit = el('path', { d, fill: R.lit, 'fill-rule': rule, transform: toLight(rot) }, el('g', { 'clip-path': `url(#${id})` }, grp));
  const stroke = line === true ? R.line : line;
  const ln = stroke ? el('path', { d, fill: 'none', stroke, 'stroke-width': lw, 'stroke-linejoin': 'round' }, grp) : null;
  return {
    grp, body, lit, line: ln,
    set(dd) { for (const p of [cpp, body, lit, ln]) p?.setAttribute('d', dd); },
    recolor(r2) { const Q = roleOf(r2); body.setAttribute('fill', Q.sh); lit.setAttribute('fill', Q.lit); if (ln && line === true) ln.setAttribute('stroke', Q.line); },
    light(deg) { lit.setAttribute('transform', toLight(deg)); },
  };
}

/** a circle drawn as a solid without a clip path (lit disc inset toward the light): for many small dots */
export function dot(parent, x, y, r, role, attrs = {}) {
  const R = roleOf(role);
  const grp = g(parent, attrs);
  const k = Math.min(0.22, facet(2 * r) / (2 * r));
  el('circle', { cx: x, cy: y, r, fill: R.sh }, grp);
  el('circle', { cx: x + LIGHT.x * r * k, cy: y + LIGHT.y * r * k, r: r * (1 - k), fill: R.lit }, grp);
  return grp;
}

/** A cheap faceted rounded rect centred on (cx, cy) (no clip path), for many tiles: the shade, the lit face toward the light, the contour (lw: 0 for none). */
export function tile(parent, cx, cy, w, h, r, role, { lw = 1, attrs = {} } = {}) {
  const R = roleOf(role);
  const grp = g(parent, attrs);
  const e = facet(Math.min(w, h)), ex = e * -LIGHT.x, ey = e * -LIGHT.y;
  const x = cx - w / 2, y = cy - h / 2, rr = Math.min(r, w / 2, h / 2);
  el('rect', { x: fx(x), y: fx(y), width: fx(w), height: fx(h), rx: fx(rr), fill: R.sh }, grp);
  el('rect', { x: fx(x), y: fx(y), width: fx(Math.max(0.5, w - ex)), height: fx(Math.max(0.5, h - ey)), rx: fx(rr), fill: R.lit }, grp);
  if (lw) el('rect', { x: fx(x), y: fx(y), width: fx(w), height: fx(h), rx: fx(rr), fill: 'none', stroke: R.line, 'stroke-width': lw }, grp);
  return grp;
}

/**
 * Ig-family domain centred on (cx, cy), long axis vertical. w, h in px.
 * rot turns the domain about its centre; turn is the rotation of a frame it is already drawn in
 * (the facet and the label are corrected for both, so light and type stay fixed on the page).
 */
export function igDomain(parent, { cx = 0, cy = 0, w, h, role = 'self', line = true, lw = 1.2, label = null, labelFill = null, rot = 0, turn = 0 }) {
  const grp = g(parent, rot ? { transform: `rotate(${fx(rot)} ${fx(cx)} ${fx(cy)})` } : {});
  const s = solid(grp, rrect(cx, cy, w, h, w * 0.4), role, { size: w, line, lw, rot: rot + turn });
  if (label) domainLabel(grp, cx, cy, label, labelFill || (luminance(roleOf(role).lit) < 0.3 ? INK.white : INK.type), rot + turn);
  return { grp, solid: s };
}

/** domain name centred on (x, y), subscripts set for VH, CL, CH1 ...; class fk-dom (12 px) */
export function domainLabel(parent, x, y, label, fill = INK.type, rot = 0) {
  const t = el('text', { x, y, class: 'fk-dom', 'text-anchor': 'middle', 'dominant-baseline': 'central', style: { fill }, transform: rot ? `rotate(${fx(-rot)} ${fx(x)} ${fx(y)})` : null }, parent);
  const m = /^([VC])([HL])(\d?)$/.exec(label);
  if (!m) { t.textContent = label; return t; }
  el('tspan', { text: m[1] }, t);
  el('tspan', { text: m[2], dy: '0.28em', 'font-size': '72%' }, t);
  if (m[3]) el('tspan', { text: m[3], dy: '-0.28em' }, t);
  return t;
}

// ------------------------------------------------------------------ CDR loops
function loopGeom(x, y, w, h, dir, r, tilt) {
  r = r || w * 0.75;
  const a = w / 2, cy = Math.max(h - r, r * 0.6), beta = 38 * D2R;
  const ca = Math.cos(tilt * D2R), sa = Math.sin(tilt * D2R);
  const map = ([px, py]) => { const qx = px * ca - py * sa, qy = px * sa + py * ca; return [x + qx, y + (dir < 0 ? -qy : qy)]; };
  return { a, cy, r, beta, map };
}
/** an omega standing on (x, y), growing toward dir (-1 up, +1 down): legs w apart, head radius r, height h */
export function loopPath(x, y, w, h, dir = -1, r = null, tilt = 0) {
  const { a, cy, beta, map, r: R } = loopGeom(x, y, w, h, dir, r, tilt);
  const A = [-R * Math.cos(beta), cy - R * Math.sin(beta)], B = [R * Math.cos(beta), A[1]];
  const t = Math.max(0.1, A[1]) * 0.5;
  const P = [[-a, 0], [-a, A[1] * 0.35], [A[0] + t * Math.sin(beta), A[1] - t * Math.cos(beta)], A, B, [B[0] - t * Math.sin(beta), B[1] - t * Math.cos(beta)], [a, A[1] * 0.35], [a, 0]].map(map);
  const f = (q) => `${fx(q[0])},${fx(q[1])}`;
  return `M${f(P[0])}C${f(P[1])} ${f(P[2])} ${f(P[3])}A${fx(R)},${fx(R)} 0 1 ${dir < 0 ? 1 : 0} ${f(P[4])}C${f(P[5])} ${f(P[6])} ${f(P[7])}`;
}
/** the head centre and far tip of a loop drawn with loopPath */
export function loopHead(x, y, w, h, dir = -1, r = null, tilt = 0) {
  const { cy, map, r: R } = loopGeom(x, y, w, h, dir, r, tilt);
  const [hx, hy] = map([0, cy]);
  const [tx, ty] = map([0, cy + R]);
  return { x: hx, y: hy, r: R, tip: [tx, ty] };
}
/** a cased loop: the chain colour (casing) around an ochre core */
export function loop(parent, d, sw, chain = 'ink', { casing = 0.42 } = {}) {
  const grp = g(parent);
  el('path', { d, fill: 'none', stroke: roleOf(chain).lit, 'stroke-width': sw * (1 + 2 * casing), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  el('path', { d, fill: 'none', stroke: roleOf('gold').lit, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  return grp;
}

/** an open circle where two molecules touch (filled dots are bonds; open circles are contacts) */
export function contact(parent, x, y, r = 4, { stroke = INK.type, lw = 1.6 } = {}) {
  return el('circle', { cx: x, cy: y, r, fill: INK.paper, stroke, 'stroke-width': lw }, parent);
}

/** a chain segment (stalk, linker, hinge strand) in the chain's colour */
export function chain(parent, x1, y1, x2, y2, color, w) {
  return el('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, parent);
}

// ------------------------------------------------------------------ membranes and helices
/**
 * Lipid bilayer seen edge on, from x0 to x1, centred on y, thickness th (px). tone: membraneTone().
 * Two leaflets of packed head groups with the paler tails between them.
 */
export function membrane(parent, x0, x1, y, th, tone) {
  const grp = g(parent);
  const r = th * 0.14, step = 2 * r * 1.22;
  const n = Math.ceil((x1 - x0) / step) + 2;
  const top = y - th / 2 + r, bot = y + th / 2 - r;
  el('rect', { x: x0 - step, y: top, width: x1 - x0 + 2 * step, height: bot - top, fill: tone.core }, grp);
  let tl = '';
  const tlen = (bot - top) / 2 - r * 0.55;
  for (let i = 0; i < n; i++) {
    const cx = x0 - step / 2 + i * step;
    for (const sx of [-0.32, 0.32]) tl += `M${fx(cx + sx * r)},${fx(top + r * 0.6)}v${fx(tlen)}M${fx(cx + sx * r)},${fx(bot - r * 0.6)}v${fx(-tlen)}`;
  }
  el('path', { d: tl, fill: 'none', stroke: tone.tail, 'stroke-width': Math.max(0.7, r * 0.22) }, grp);
  let hd = '';
  for (let i = 0; i < n; i++) { const cx = x0 - step / 2 + i * step; hd += circleD(cx, top, r) + circleD(cx, bot, r); }
  el('path', { d: hd, fill: tone.head }, grp);
  return grp;
}

/**
 * The same bilayer bent round an arc (a cell's edge at molecular scale, where it curves away from a
 * contact): centre (cx, cy), centre-line radius rad, from a0 to a1 (screen degrees), thickness th.
 * tone: membraneTone().
 */
export function arcMembrane(parent, cx, cy, rad, a0, a1, th, tone) {
  const grp = g(parent);
  const r = th * 0.14, step = 2 * r * 1.22;
  const ri = rad - th / 2 + r, ro = rad + th / 2 - r;
  const n = Math.ceil((Math.abs(a1 - a0) * D2R * rad) / step) + 1;
  const arcD = (rr) => { const [ax, ay] = polar(cx, cy, rr, a0), [bx, by] = polar(cx, cy, rr, a1); return `M${fx(ax)},${fx(ay)}A${fx(rr)},${fx(rr)} 0 0 ${a1 > a0 ? 1 : 0} ${fx(bx)},${fx(by)}`; };
  el('path', { d: arcD(rad), fill: 'none', stroke: tone.core, 'stroke-width': ro - ri }, grp);
  let tl = '', hd = '';
  const tlen = (ro - ri) / 2 - r * 0.55;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / Math.max(1, n - 1);
    for (const off of [-0.32, 0.32]) {
      const da = (off * r) / rad / D2R;
      const [x1, y1] = polar(cx, cy, ri + r * 0.6, a + da), [x2, y2] = polar(cx, cy, ri + r * 0.6 + tlen, a + da);
      const [x3, y3] = polar(cx, cy, ro - r * 0.6, a + da), [x4, y4] = polar(cx, cy, ro - r * 0.6 - tlen, a + da);
      tl += `M${fx(x1)},${fx(y1)}L${fx(x2)},${fx(y2)}M${fx(x3)},${fx(y3)}L${fx(x4)},${fx(y4)}`;
    }
    const [hx, hy] = polar(cx, cy, ri, a), [ox, oy] = polar(cx, cy, ro, a);
    hd += circleD(hx, hy, r) + circleD(ox, oy, r);
  }
  el('path', { d: tl, fill: 'none', stroke: tone.tail, 'stroke-width': Math.max(0.7, r * 0.22) }, grp);
  el('path', { d: hd, fill: tone.head }, grp);
  return grp;
}

/** alpha helix: a rod from x0 to x1 at y, diameter d, with diagonal coil stripes and a facet */
export function helix(parent, x0, x1, y, d, { role = 'self', line = true, lw = 1.2, angle = 62, outline = false } = {}) {
  const grp = g(parent);
  const id = uid(parent, 'hx');
  const shape = rrect((x0 + x1) / 2, y, x1 - x0, d, d / 2);
  const cp = el('clipPath', { id }, grp);
  el('path', { d: shape }, cp);
  if (!outline) solid(grp, shape, role, { size: d });
  const step = d * 0.42, sw = Math.max(1, d * 0.09);
  const t = Math.tan((90 - angle) * D2R) * d;
  let p = '';
  for (let x = x0 - t; x < x1 + t; x += step) p += `M${fx(x)},${fx(y + d / 2)}L${fx(x + t)},${fx(y - d / 2)}`;
  el('path', { d: p, stroke: INK.coil, 'stroke-width': sw, fill: 'none', 'clip-path': `url(#${id})` }, grp);
  const stroke = line === true ? roleOf(role).line : line;
  if (stroke) el('path', { d: shape, fill: 'none', stroke, 'stroke-width': lw, 'stroke-dasharray': outline ? `${fx(d * 0.22)} ${fx(d * 0.1)}` : null }, grp);
  return grp;
}

/**
 * A cell body at cell scale: a solid in the cell's tone bounded by its membrane, the bilayer reduced
 * to a cased line (line colour outside, the body colour inside) when lw >= 3, a single line below.
 * cased: false keeps one line at any width (a hero's fine contour, a thin wall).
 * t: tone(entity, emph). Returns { grp, set(d), line(lw) }; line(lw) redraws the contour as one line of
 * that width (a cased line loses its casing).
 */
export function cellBody(parent, d, t, { size = 60, lw = 2.4, cased = lw >= 3, attrs = {} } = {}) {
  const grp = g(parent, attrs);
  const body = solid(grp, d, t, { size });
  const outer = el('path', { d, fill: 'none', stroke: t.line, 'stroke-width': lw, 'stroke-linejoin': 'round' }, grp);
  let inner = cased ? el('path', { d, fill: 'none', stroke: t.lit, 'stroke-width': lw * 0.36, 'stroke-linejoin': 'round' }, grp) : null;
  return {
    grp,
    set(dd) { body.set(dd); outer.setAttribute('d', dd); inner?.setAttribute('d', dd); },
    line(w) { outer.setAttribute('stroke-width', String(fx(w))); inner?.remove(); inner = null; },
  };
}
