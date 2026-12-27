// The few extra tools of the early look: big flat planes instead of round shading, faces of a dozen pixels, limbs, feet.
// Everything from engine/kit.js, engine/draw.js and engine/fx.js is passed through, so a part file needs only this one import.
export * from '../../engine/kit.js';
export { etch, lift, rope, tuft, strands, scales, wood, knit, coil, chain, along } from '../../engine/draw.js';
export { glyph, flame, dust, pop, ring, puff, sparkle, spike, crescent, bolt } from '../../engine/fx.js';
export { ramp, darker, INK, DOWN, RGB, c } from '../../engine/palette.js';
export { defE, getE, hasE } from './registry.js';
import { rnd, floor, max, min, sin, cos, PI, abs, clamp, smooth, tidy } from '../../engine/kit.js';
import { ramp, INK, DOWN, RGB, c } from '../../engine/palette.js';

/** A list of numbers stretched or squeezed to n entries: one profile serves every squash. */
export const fit = (ws, n) => Array.from({ length: max(1, n) }, (_, i) => { const u = n < 2 ? 0 : i / (n - 1) * (ws.length - 1), a = floor(u), b = min(ws.length - 1, a + 1); return ws[a] + (ws[b] - ws[a]) * (u - a); });
/** The silhouette of a soft thing that stands on row `bottom`: ws are widths from top to bottom, h the height right now.
 *  wide: px it bulges in the middle. lean: px the top is moved (negative is forward). bow: px each row is moved, from top to bottom. */
export function form(cv, x, bottom, ws, { h = ws.length, wide = 0, lean = 0, bow = null } = {}) {
  h = max(2, rnd(h)); const W = fit(ws, h).map((w, i) => w + wide * sin(PI * (.15 + .75 * i / h))), B = bow ? fit(bow, h) : null;
  return cv.rows(x, rnd(bottom) - h + 1, W, W.map((_, i) => rnd(lean * (1 - i / max(1, h - 1)) + (B ? B[i] : 0))));
}
/** The shading of this look: three or four flat planes stepping down from the upper left, with hard edges between them.
 *  a, b, c: where light turns into base, base into shade, shade into deep. The scale runs from -1.5 (upper left) to 1.5 (lower right). */
export function plane(q, m, rp, { a = -.15, b = .72, c: d = 1.12, clip = false } = {}) {
  if (clip) m = m.and(q.m); const bx = m.box(); if (!bx) return q; const R = ramp(rp), [x0, y0, x1, y1] = bx, W = x1 - x0 + 3, H = y1 - y0 + 3, ix = new Uint8Array(W * H), M = new Uint8Array(W * H), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = max(1, (x1 - x0) / 2), hy = max(1, (y1 - y0) / 2);
  m.each((x, y) => { const u = (x - cx) / hx, v = (y - cy) / hy, s = .45 * (u + .5 * v) + .55 * (Math.hypot(u + .4, (v + .5) * .85) * 1.6 - 1.35), i = (y - y0 + 1) * W + x - x0 + 1; M[i] = 1; ix[i] = s < a ? 1 : s < b ? 2 : s < d ? 3 : 4; });
  tidy(ix, M, W); const K = R.map(c); m.each((x, y) => q._set(x, y, K[ix[(y - y0 + 1) * W + x - x0 + 1]])); return q;
}
/** The skin of a bare body. White fur, feathers or bone would leave a big torso blank, so white goes one step into the grey there and the head stays the brightest thing. */
export const hide = rp => { const R = ramp(rp); return R[1] === 'ffffff' ? ['ffffff', R[2], '9babb2', '7f708a', '625565'] : R; };
/** A box with a front and a side, like the faces of the cast: light in front, one tone darker from `side` (0..1 of the width) on, the last column darker again. */
export function block(q, m, rp, side = .68) { const R = ramp(rp), b = m.box(); if (!b) return q; const X = b[0] + (b[2] - b[0] + 1) * side; return q.fill(m, R[1]).on(m.where(x => x >= X), R[2]).on(m.where((x, y) => x > X && !m.get(x + 2, y)), R[3]); }
/** A ramp for the far side of the body: one step darker. */
export const far = rp => { const R = ramp(rp); return [R[2], R[2], R[3], R[4], R[4]]; };
/** An arm or a leg along points: light on the left, one or two shaded columns on the right. */
export function limb(q, pts, r0, r1, rp, { bend = 4 } = {}) { const R = ramp(rp), m = q.cv.path(smooth(pts, bend), r0, r1), w = max(r0, r1); q.fill(m, R[1]).on(m.where((x, y) => !m.get(x + (w > 2.6 ? 3 : 2), y + 1)), R[2]).on(m.where((x, y) => !m.get(x + 1, y)), R[3]); return m; }
/** Where a hand is. arm = [angle, reach]: angle 0 hangs down, PI/2 points forward (left), PI is straight up, negative goes behind. */
export const reach = ([x, y], L, [a, r = 1]) => [x - L * r * sin(a), y + L * r * cos(a)];
/** The elbow between a shoulder and a hand, pushed out behind. */
export const elbow = (s, h, out = 2) => { const dx = h[0] - s[0], dy = h[1] - s[1], L = Math.hypot(dx, dy) || 1; return [(s[0] + h[0]) / 2 + dy / L * out, (s[1] + h[1]) / 2 - dx / L * out]; };

const FEET = {   // light a, base b, shade c, deep d
  bare: ['....aabb..', '...aaabbc.', '..aaaabbc.', '.aaaaabbbc', 'bdbdbabbcc'], paw: ['...abb.', '.aaabbc', 'aaaabbc', 'dbdbbcc'], slip: ['...abb.', '.aabbbc', 'dddddd.'], shoe: ['....abb.', '..aabbbc', '.aabbbbc', 'dddddddd'],
  boot: ['..aabbc', '..aabbc', '.aaabbc', 'aabbbbc', 'ddddddd'], big: ['.....aabb..', '...aaaabbb.', '.aaaaabbbbc', 'aaaabbbbbcc', 'wwwwwwwwwww'], stub: ['aabbc', 'aabbc', 'ddddd'], tin: ['..abbbc', '.abbbbc', 'abbbbbc', 'ccccccc'],
};
/** A foot with its sole centred on (x, y). foot = [dx, up, toe] as it comes in k.near and k.far: toe 1 lifts the tip, -1 the heel. */
export function foot(q, x, y, kind, rp, toe = 0) {
  const R = ramp(rp), rows = FEET[kind], p = q.cv.part().stamp(rows, { a: R[1], b: R[2], c: R[3], d: R[4], w: 'ffffff' }, x - rows[0].length / 2 + .5, y - rows.length + 1), W = q.cv.w; x = rnd(x);
  p.m.each((X, Y) => { const up = toe ? rnd(max(0, toe > 0 ? x - X : X - x) * .45) : 0; if (Y >= up) q._set(X, Y - up, p.a[Y * W + X]); }); return q;
}
/** A closed hand of r px. */
export function fist(q, x, y, r, rp) { const R = ramp(rp), m = q.cv.ell(rnd(x), rnd(y), r, r); return q.fill(m, R[2]).on(q.cv.ell(rnd(x) - 1, rnd(y) - 1, r - .7).and(m), R[1]).on(m.dim(), R[3]); }

// ---------- faces of a dozen pixels. L line, I iris, W white
const EYE = {
  dash: [['LLLL', '..L.'], ['LLL', '.L.']], dot: [['LL', 'LL', 'LL'], ['LL', 'LL', 'LL']], tall: [['LLL.', 'ILLW', 'ILLW', '.IL.'], ['LL', 'LL', 'IL']], keen: [['LLLLLL', 'WIIWWL', '.IIW..'], ['LLLL', 'IIWL', 'IIW.']],
  ball: [['.WWW.', 'WWWWW', 'LLWWW', 'LLWWW', 'SWWWS', '.SSS.'], ['.WWW', 'WWWW', 'LLWW', 'LLWW', 'SWWS', '.SS.']], glow: [['II', 'II', 'II'], ['II', 'II', 'II']], hole: [['.LLL.', 'LLLLL', 'LIILL', 'LIILL', '.LLL.'], ['.LLL', 'LLLL', 'IILL', 'IILL', '.LL.']], bead: [['LL', 'LL'], ['LL', 'LL']],
};
const LID = { shut: [['....', '....', 'LLLL'], ['...', '...', 'LLL']], happy: [['....', '.LL.', 'L..L'], ['...', '.L.', 'L.L']], squeeze: [['...L', '.LL.', 'LL..', '..LL'], ['L..', '.L.', '.LL', 'L..']], dizzy: [['L..L', '.LL.', '.LL.', 'L..L'], ['L.L', '.L.', 'L.L']], wide: [['.WWW.', 'WWWWW', 'WLWWW', 'WWWWW', '.WWW.'], ['.WW.', 'WWWW', 'WLWW', 'WWWW', '.WW.']] };
export const EYES_E = Object.keys(EYE);
/** Both eyes. near and far are the top left corners. style: one of EYES_E. moods: calm angry sad shut happy squeeze dizzy wide. line: the colour of lids, or of the light in a dark visor. */
export function peep(q, near, far, style = 'dot', mood = 'calm', { iris = '4d65b4', line = INK, look = 0, white = 'ffffff', brow = line, only = null } = {}) {
  const lit = style === 'glow', key = { L: line, I: iris, W: white, S: 'c7dcd0' }, open = !LID[mood], T = open ? EYE[style] : LID[mood], tall = EYE[style][0].length, dy = open ? 0 : rnd((tall - T[0].length) / 2); if (lit && !open) key.L = iris; if (lit) key.W = iris;
  for (const [p, i] of [[near, 0], [far, 1]]) { if (only && only !== (i ? 'far' : 'near')) continue; q.stamp(T[i], key, p[0] + (open ? look : 0), p[1] + dy); }
  if (mood === 'angry' || mood === 'sad') { const s = mood === 'angry' ? 1 : -1, w = EYE[style][0][0].length, v = EYE[style][1][0].length, b = lit ? iris : brow, n = max(3, w); if (only !== 'far') q.fill(q.cv.curve([[near[0] - 1, near[1] - 1 - (s < 0 ? 2 : 0)], [near[0] + n - 1, near[1] - 1 - (s > 0 ? 2 : 0)]]), b); if (only !== 'near') q.fill(q.cv.curve([[far[0], far[1] - 1 - (s > 0 ? 2 : 0)], [far[0] + max(2, v), far[1] - 1 - (s < 0 ? 2 : 0)]]), b); }
  return q;
}
const LIPS = { flat: ['LLLL'], small: ['LL'], smile: ['L...L', '.LLL.'], grin: ['WWWWW', 'DDDDD'], open: ['DDDD', 'DTTD', '.DD.'], o: ['DD', 'DD'], shout: ['.DDDD.', 'DWWWWD', 'DDDDDD', 'DTTTTD', '.DDDD.'], wavy: ['.L.L.', 'L.L.L'], frown: ['.LLL.', 'L...L'], grit: ['DDDDD', 'WDWDW', 'DDDDD'] };
/** (x, y) is the top left. line: the colour of a closed mouth, two or three steps down the skin's ramp. */
export function lips(q, x, y, kind = 'flat', line = 'cf657f', dark = '6e2727') { return q.stamp(LIPS[kind] || LIPS.flat, { L: line, D: dark, W: 'ffffff', T: 'ea4f36' }, x, y); }
/** What a mood does to the mouth when a pose asks for nothing else. */
export const MOUTH_OF = { calm: 'flat', angry: 'grit', happy: 'smile', squeeze: 'grit', dizzy: 'wavy', wide: 'o', sad: 'frown', shut: 'flat' };

// ---------- outlines. The body decides (meta line), the rig draws them, so every hat fits every body
const LUM = RGB.map(p => .3 * p[0] + .59 * p[1] + .11 * p[2]), DARK = Uint8Array.from({ length: 65 }, (_, i) => { let k = i; for (let n = 0; n < 9 && LUM[k] > 66 && DOWN[k] !== k; n++) k = DOWN[k]; return LUM[k] > 66 ? c(INK) : k; });
/** 'ink': one hard dark line. 'own': each edge in the darkest tone of its own colour. */
export function contour(q, kind) { if (!kind || !q) return q; if (kind === 'ink') return q.outline(INK); const m = q.m, W = q.cv.w, a = q.a.slice(); m.dilate().sub(m).each((x, y) => { let k = 0; for (const [i, j] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) { const v = m.get(x + i, y + j) ? a[(y + j) * W + x + i] : 0; if (v && (!k || LUM[DARK[v]] < LUM[k])) k = DARK[v]; } if (k) q._set(x, y, k); }); return q; }
void abs; void cos; void clamp;
