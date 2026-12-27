// Everything a part needs, from one place: import { ... } from './kit.js'
export * from '../engine/index.js';
export { def } from './registry.js';
import { volume, smooth, rnd, sin, cos, TAU, max, min, floor } from '../engine/kit.js';
import { etch, lift } from '../engine/draw.js';
import { darker } from '../engine/palette.js';

/** A row of evenly growing widths, for cv.rows(): R(20, 30, 8). */
export const R = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / Math.max(1, n - 1));
/** A curved band across a hat or body: the rows y..y+h of mask m, sagging `bow` px in the middle (a round thing seen from slightly above). */
export const band = (cv, m, y, h, bow = 1.5) => { const b = m.box(); if (!b) return m; const cx = (b[0] + b[2]) / 2, hw = max(4, (b[2] - b[0]) / 2); return m.where((X, Y) => { const t = y + bow * (1 - ((X - cx) / hw) ** 2); return Y >= rnd(t) && Y < rnd(t) + h; }); };
/** Ribbon or leather on a band mask: light along its top left, dark along the bottom and right. */
export function ribbon(q, m, rp) { const b = m.box(); if (!b) return q; q.on(m, rp[2]).on(m.where((X, Y) => !m.get(X, Y - 1) && X < b[0] + (b[2] - b[0]) * .5), rp[1]).on(m.where(X => X > b[0] + (b[2] - b[0]) * .72), rp[3]).on(m.where((X, Y) => !m.get(X, Y + 1)), rp[3]); return q; }
/** One hard white streak of gloss, w x h, for hats, helmets, boots, fruit: once per shiny thing. */
export const gloss = (q, x, y, w = 3, h = 8, col = 'ffffff') => q.on(q.cv.poly([[x, y], [x + w * .9, y - 1], [x + w * .2, y + h * .95], [x - w * .55, y + h]]), col);
/** The brim of a hat seen from slightly above: an ellipse with a lit top, a thick front edge and a dark lining. y is the mouth of the hat. Returns {q, back}: put the crown on q afterwards. */
export function brim(cv, x, y, w, h, rp, { lining = null, up = 0, droop = 0 } = {}) {
  const back = cv.part(), q = cv.part(), cx = X => (X - x) / (w / 2), bend = X => -up * cx(X) ** 2 + droop * cx(X) ** 2;
  const m = cv.where((X, Y) => { const u = cx(X); return Math.abs(u) <= 1 && Math.abs(Y - y - bend(X)) <= h / 2 * Math.sqrt(1 - u * u) + .35; }, x - w / 2 - 1, y - h - up - 1, x + w / 2 + 1, y + h + droop + 1);
  back.fill(m.shift(0, 1), lining || darker(rp)[4]); q.fill(m, rp[2]).on(m.where((X, Y) => !m.get(X, Y - 1) || (cx(X) < -.2 && !m.get(X, Y - 2))), rp[1]).on(m.where(X => cx(X) > .45), rp[3]).on(m.where((X, Y) => !m.get(X, Y + 1)), rp[3]).on(m.where((X, Y) => !m.get(X, Y + 1) && cx(X) > .1), rp[4]);
  return { q, back, m };
}
/** A round-topped crown n rows tall ending at row y - 1: widths from top to bottom. */
export const crown = (cv, x, y, ws, shift = null) => cv.rows(x, y - ws.length, ws, shift);
/** Swing about a pivot: turns a point by angle a. For dangling things. */
export const turn = ([x, y], [px, py], a) => { const c = cos(a), s = sin(a); return [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c]; };
/** 0..1 bump in the part of the loop from a to b, 0 elsewhere: for a blink, a hop, a peek. */
export const beat = (t, a, b) => (t < a || t > b ? 0 : sin(Math.PI * (t - a) / (b - a)));
/** A handle or stick in a prop's frame: from u0 to u1 along it, r thick, light on the front edge. */
export function shaft(q, L, u0, u1, r, rp, grain = false) { const m = L.cap([u0, 0], [u1, 0], r); q.fill(m, rp[2]).on(m.lit(), rp[1]).on(m.dim(), rp[3]); if (grain) etch(q, L.curve([[u0 + (u1 - u0) * .15, .3], [u0 + (u1 - u0) * .45, -.2], [u0 + (u1 - u0) * .7, .4]]).and(m)); return m; }
/** Wrapped cord or leather on a grip, as slanted turns. */
export function wrap(q, L, u0, u1, r, rp, step = 2.4) { const m = L.cap([u0, 0], [u1, 0], r); q.fill(m, rp[2]); for (let u = u0; u < u1; u += step) q.on(L.cap([u, -r - 1], [u + 1, r + 1], .45).and(m), rp[4]); return q.on(m.lit().and(m), rp[1]); }
void volume; void smooth; void TAU; void floor; void min; void lift;
export * from '../rigs/gait.js';
