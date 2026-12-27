// What the living objects are drawn with, on top of the ordinary kit: flat planes, faces, stepping legs and the seams that join two halves.
export * from '../../engine/index.js';
export { defL } from './registry.js';
import { smooth, rnd, sin, PI, TAU, max, min, abs, ik } from '../../engine/kit.js';
import { ramp, darker, INK } from '../../engine/palette.js';

/** A row of evenly growing widths, for cv.rows(). */
export const R = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / max(1, n - 1));
/** A box with round corners: r 1, 2 or 3 (the biggest). Both ends included. */
export function rr(cv, x0, y0, x1, y1, r = 1) { x0 = rnd(x0); x1 = rnd(x1); y0 = rnd(y0); y1 = rnd(y1); const cut = [[], [1], [2, 1], [4, 2, 1, 1]][min(3, r)]; return cv.rect(x0, y0, x1, y1).where((x, y) => min(x - x0, x1 - x) >= (cut[min(y - y0, y1 - y)] || 0)); }
/** A rounded outline from points around (ox, oy). */
export const blob = (cv, ox, oy, pts, k = 5) => cv.poly(smooth([...pts, pts[0]].map(([a, b]) => [ox + a, oy + b]), k));
export const line = (cv, ox, oy, pts) => cv.curve(smooth(pts.map(([a, b]) => [ox + a, oy + b]), 5));
/** The family's way to light hard things: flat upright planes, light on the left, two darker ones on the right. cuts are parts of the width. */
export function planes(q, m, rp, cuts = [.17, .66, .88]) { const b = m.box(); if (!b) return q; const K = ramp(rp), w = b[2] - b[0] + 1; m.each((x, y) => q.px(K[1 + cuts.filter(c => (x - b[0] + .5) / w > c).length], [x, y])); return q; }
/** Small things: base colour, lit upper left rim, dark lower right rim. */
export const chip = (q, m, rp, dim = 1) => { const K = ramp(rp); return q.fill(m, K[2]).on(m.lit(), K[1]).on(m.dim(dim), K[3]); };
/** One hard white mark of shine, straight, w x h. */
export const shine = (q, x, y, w = 2, h = 6, col = 'ffffff') => q.on(q.cv.rect(rnd(x), rnd(y), rnd(x) + w - 1, rnd(y) + h - 1), col);
/** An inner line, in ink, on what is there. */
export const ink = (q, m, col = INK) => q.on(m, col);
/** A round tube in three flat tones. */
export function tube(q, pts, r0, r1, rp, k = 6) { const K = ramp(rp), m = q.cv.path(smooth(pts, k), r0, r1); q.fill(m, K[2]); const l = m.where((x, y) => !m.get(x - 1, y - 1) || (r0 > 3 && !m.get(x - 2, y - 1))); return q.on(m.dim(r0 > 3 ? 2 : 1), K[3]).on(l, K[1]); }

// ---------- faces: small, because the whole body does the acting
const DOT = { calm: ['wkk', 'kkk', 'kkk', 'kkk'], keen: ['kk..', 'wkkk', 'kkkk', '.kk.'], half: ['kkkkk', '.wkk.', '.kkk.'], shut: ['k...k', '.kkk.'], happy: ['.kkk.', 'k...k', 'k...k'], squeeze: ['kk...', '..kk.', '....k', '..kk.', 'kk...'], angry: ['kk....', '.kkkk.', '.wkkk.', '.kkkk.', '..kk..'], wide: ['.kkk.', 'kwwkk', 'kwkkk', 'kkkkk', 'kkkkk', '.kkk.'], dizzy: ['k...k', '.k.k.', '..k..', '.k.k.', 'k...k'] };
/** One dark dot eye with a glint, centred on (x, y). */
export function dot(q, x, y, mood = 'calm', { col = INK, look = 0 } = {}) { const g = DOT[mood] || DOT.calm; return q.stamp(g, { k: col, w: 'ffffff' }, x - g[0].length / 2 + .5 + look, y - g.length / 2 + .5); }
/** One white ball eye on its own black line. lid is the ramp it shuts with. */
export function ball(q, x, y, r, { mood = 'calm', lid = 'mint', look = 0, far = false, line: L = INK } = {}) {
  const cv = q.cv, K = far ? darker(lid) : ramp(lid); x = rnd(x); y = rnd(y); const o = cv.ell(x, y, r); q.fill(o.dilate(), L);
  if (['shut', 'happy', 'squeeze'].includes(mood)) { q.fill(o, K[1]).on(o.dim(), K[2]); const g = DOT[mood]; return q.stamp(g, { k: L }, x - g[0].length / 2 + .5, y - g.length / 2 + .5); }
  q.fill(o, far ? 'c7dcd0' : 'ffffff').on(o.dim(1), far ? '9babb2' : 'c7dcd0'); if (mood === 'dizzy') return q.stamp(DOT.dizzy, { k: L }, x - 2, y - 2);
  const s = mood === 'wide' ? 1 : 2, X = x - 2 + look, Y = y - 1; q.on(cv.rect(X, Y, X + s, Y + s).and(o), L); if (s > 1) q.px('ffffff', [X, Y]);
  if (mood === 'half') q.on(o.where((a, b) => b < y - 1), K[2]).on(o.where((a, b) => b === y - 1), L); if (mood === 'angry' || mood === 'keen') { const e = mood === 'angry' ? .55 : .3, f = a => y - r * .55 + (x - a) * e; q.on(o.where((a, b) => b < rnd(f(a))), K[2]).on(o.where((a, b) => b === rnd(f(a))), L); } return q;
}
const LIP = { smile: ['k...k', '.kkk.'], flat: ['kkkk'], frown: ['.kkk.', 'k...k'], wavy: ['.k..k', 'k.kk.'], open: ['.kkk.', 'kdddk', 'krrdk', '.kkk.'], shout: ['.kkkk.', 'kddddk', 'kdrrdk', 'krrrrk', '.kkkk.'], o: ['.kk.', 'kddk', '.kk.'], grit: ['kkkkkk', 'kwkwkk', 'kkkkkk'], grin: ['kkkkkk', 'kwwwwk', '.kkkk.'], smirk: ['k...', '.kkk'] };
/** A small mouth centred on (x, y). */
export function lips(q, x, y, kind = 'smile', col = INK) { const g = LIP[kind] || LIP.smile; return q.stamp(g, { k: col, w: 'ffffff', d: '6e2727', r: 'f04f78' }, x - g[0].length / 2 + .5, y); }
export const blush = (q, x, y, col = 'f68181') => q.on(q.cv.rect(rnd(x), rnd(y), rnd(x) + 2, rnd(y) + 1), col);

// ---------- feet that never slide
const WALK = s => [[-2 * s, 0], [-s, 0], [0, 0], [s, 0], [2 * s, 0], [1.6 * s, 4], [-.2 * s, 5], [-1.9 * s, 3]], RUN = s => [[-s, 0], [0, 0], [s, 0], [1.3 * s, 5], [0, 9], [-1.3 * s, 5]];
/** Where a foot is: [dx, lift]. half: true for the legs that step on the other beat. The rig moves the ground 3 px a frame in a walk and 9 in a run, so keep s at 3. */
export function step(k, half = false, s = 3, splay = 0) {
  if (k.gait === 'walk') return WALK(s)[(k.f + (half ? 4 : 0)) % 8]; if (k.gait === 'run') return RUN(s * 3)[(k.f + (half ? 3 : 0)) % 6];
  if (k.gait === 'air') return [half ? 3 : -2, half ? -2 : -4]; if (k.gait === 'down') return [splay, 0]; return [0, 0];
}
/** A thick leg with a flat sole and toenails: hip and foot are points, the foot's y is the last row it covers. */
export function stump(cv, hip, foot, w, rp, { nails = null, n = 3, flare = 1 } = {}) {
  const q = cv.part(), K = ramp(rp), fx = rnd(foot[0]), fy = rnd(foot[1]), top = min(rnd(hip[1]), fy - 4), H = fy - top, m = cv.where((x, y) => { const t = (y - top) / H, c = hip[0] + (fx - hip[0]) * min(1, t * 1.15), h = w / 2 + (t > .72 ? flare : 0) - (t < .12 ? 1.5 : 0); return x >= rnd(c - h) && x < rnd(c + h); }, min(hip[0], fx) - w, top, max(hip[0], fx) + w, fy);
  q.fill(m, K[2]).on(m.where((x, y) => !m.get(x - 2, y)), K[1]).on(m.where((x, y) => !m.get(x + 3, y)), K[3]); if (nails) { const b = m.where((x, y) => y === fy).box(); if (b) for (let i = 0; i < n; i++) { const X = rnd(b[0] + 1 + i * (b[2] - b[0] - 2) / max(1, n - (n > 2 ? .4 : 0))); q.on(cv.rect(X, fy - 1, X + 1, fy), nails); } } return q;
}
/** A thin jointed leg, thick at the hip. up: how far the knee is pushed (negative bends the other way). */
export function shank(cv, hip, foot, rp, { r0 = 2, r1 = 1.2, l1 = 16, l2 = 18, bend = 1, foot: f = 0, joint = true } = {}) { const [kn, end] = ik(hip, foot, l1, l2, bend), q = cv.part(), K = ramp(rp), a = cv.cap(hip, kn, r0, r1 + .3), b = cv.cap(kn, end, r1 + .2, r1), m = a.or(b); q.fill(m, K[2]).on(m.where((x, y) => !m.get(x - 1, y)), K[1]).on(m.where((x, y) => !m.get(x + 1, y)), K[3]); if (joint) q.on(cv.ell(kn[0], kn[1], r1 + .4).and(m), K[1]); if (f) { const e = cv.rect(rnd(end[0]) - f, rnd(end[1]) - 1, rnd(end[0]) + 1, rnd(end[1])); q.fill(e, K[2]).on(e.where((x, y) => y === rnd(end[1])), K[3]); } return Object.assign(q, { knee: kn, end }); }

// ---------- seams: the animal's own body closes around the object
/** Where the object's outline stands in row y: its first ('l') or last ('r') column. Rows it does not reach give the nearest row that it does. */
export function edgeX(t, y, side = 'l') { const [x0, y0, x1, y1] = t.box; y = max(y0, min(y1, rnd(y))); if (side === 'l') { for (let x = x0; x <= x1; x++) if (t.m.get(x, y)) return x; } else for (let x = x1; x >= x0; x--) if (t.m.get(x, y)) return x; return side === 'l' ? x0 : x1; }
/** A plate that follows the outline of one side ('l' or 'r'), n px deep, from row a to row b with round ends. It fits a box, a ball and a cone alike: the seam to use when the object can be any shape. */
export function hugM(t, side, n, a = -1e9, b = 1e9) { const [x0, y0, x1, y1] = t.box; a = max(y0 - 1, rnd(a)); b = min(y1 + 1, rnd(b)); return t.cv.where((X, Y) => { if (Y < a || Y > b) return false; const e = edgeX(t, Y, side), k = min(Y - a, b - Y), w = n - (k < 1 ? 3 : k < 2 ? 1 : 0); return side === 'l' ? X >= e - 1 && X < e - 1 + w : X <= e + 1 && X > e + 1 - w; }, x0 - 2, a, x1 + 2, b); }
/** The strip of the object nearest one side ('l', 'r', 'd', 'u'), n px deep, one pixel fatter than the object: a cap, cuff or hoof of the animal's own skin. */
export function cuffM(t, side, n) { const m = t.m, [x0, y0, x1, y1] = t.box, s = side === 'l' ? m.where(x => x < x0 + n) : side === 'r' ? m.where(x => x > x1 - n) : side === 'd' ? m.where((x, y) => y > y1 - n) : m.where((x, y) => y < y0 + n); return s.dilate(); }
/** A lip that folds up around the foot of the object: from x0 to x1, its lower edge at y, h px high, with n soft waves along its top. */
export function lipM(cv, x0, x1, y, h, n = 5, ph = 0) { const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2; return cv.where((X, Y) => { const u = (X - cx) / hw; if (abs(u) > 1) return false; const top = y - h + 1.4 * sin((u + 1) * PI * n + ph * TAU) + h * .7 * u ** 6, bot = y - 3 * u ** 4; return Y >= rnd(top) && Y <= rnd(bot); }, x0, y - h - 3, x1, y); }
/** Paint a band of skin: base, a lit upper edge, a dark lower edge. */
export const skin = (q, m, rp) => { const K = ramp(rp); return q.fill(m, K[2]).on(m.where((x, y) => !m.get(x, y + 2)), K[3]).on(m.where((x, y) => !m.get(x, y - 1)), K[1]); };
/** A belt over the object, from a to b through a sag, w thick, cut to the object plus one pixel, with a buckle at part u of the way (or null). */
export function strap(cv, t, pts, w, rp, { buckle = .5, metal = 'gold' } = {}) { const q = cv.part(), K = ramp(rp), P = smooth(pts, 8), m = cv.path(P, w / 2).and(t.m.dilate()); q.fill(m, K[2]).on(m.where((x, y) => !m.get(x, y - 1)), K[1]).on(m.where((x, y) => !m.get(x, y + 1)), K[3]); if (buckle != null) { const p = P[rnd((P.length - 1) * buckle)], G = ramp(metal), e = cv.rect(rnd(p[0]) - 2, rnd(p[1]) - 2, rnd(p[0]) + 1, rnd(p[1]) + 1); q.fill(e, G[2]).on(e.where((x, y) => x === rnd(p[0]) - 2 || y === rnd(p[1]) - 2), G[1]).px(K[4], [p[0] - 1, p[1] - 1], [p[0], p[1] - 1], [p[0] - 1, p[1]], [p[0], p[1]]); } return q; }
/** Two round pins. */
export const pins = (q, pts, rp = 'gold') => { const K = ramp(rp); for (const [x, y] of pts) q.px(K[1], [x, y]).px(K[2], [x + 1, y], [x, y + 1]).px(K[3], [x + 1, y + 1]); return q; };
/** 0..1 bump between parts a and b of a loop. */
export const beat = (t, a, b) => (t < a || t > b ? 0 : sin(PI * (t - a) / (b - a)));
