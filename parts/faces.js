// What people wear, paint and stick on their faces (extra), and what dangles from their belts (hang).
// at.q is the finished head: glass is drawn by re-tinting what is behind it, so eyes still blink behind a lens, and paint only lands on skin.
import { salon } from './hair.js';
import { def, volume, smooth, etch, lift, rivets, glyph, chain, rope, R, rnd, sin, cos, TAU, PI, max, min, abs, floor, hypot, beat, gloss, turn, tuft, puff, wood, text, ramp, darker, c, RGB, DOWN, C, strands, clamp, wing } from './kit.js';

const INK = '2e222f', HEX = [...C.keys()], hexOf = i => HEX[i - 1], LUM = RGB.map(([r, g, b]) => (.3 * r + .59 * g + .11 * b) / 255);
/** What the head shows at (x, y), as a palette index, 0 outside it. */
const see = (k, x, y) => (k.at?.q || k.q).get(x, y);
/** Coloured glass over m: whatever is behind it, in the tones of ramp T. Empty places get T[2]. */
const tint = (q, k, m, T) => { const P = T.map(c); m.each((x, y) => { const v = see(k, x, y), l = v ? LUM[v] : .6; q._set(x, y, l > .9 ? P[0] : l > .74 ? P[1] : l > .45 ? P[2] : l > .28 ? P[3] : P[4]); }); return q; };
/** The bare skin inside m: features stay free. Pale skins share white with eyes and teeth, so there the eyes and mouth are fenced off. */
const bare = (k, m, S = k.S) => { const s = new Set(S.map(c)), { hx, hy } = k, [ex, ey] = k.at.eye, w = S.some(v => v === 'ffffff' || v === 'c7dcd0'), box = (x, y, a, b, c2, d) => x >= a && x <= c2 && y >= b && y <= d; return m.where((x, y) => s.has(see(k, x, y)) && !(w && (box(x, y, ex - 1, ey, ex + 7, ey + 4) || box(x, y, ex - 9, ey, ex - 6, ey + 4) || (see(k, x, y) === c('ffffff') && box(x, y, hx - 10, hy + 4, hx + 3, hy + 9))))); };
/** Face paint: skin tones inside m become the same tones of ramp T, so paint is lit like the face under it. */
const paint = (k, m, T) => { const at = new Map(); k.S.forEach((h, i) => { if (!at.has(c(h))) at.set(c(h), T[max(1, i)]); }); bare(k, m).each((x, y) => k.q.px(at.get(see(k, x, y)) || T[2], [x, y])); return k.q; };
/** Takes the mouth off, so another can be drawn: skin flows in along the planes of the face. */
const wipe = (k, m) => { const { q, hy } = k, n = []; m = m.and(q.m); m.each((x, y) => { let X = x, Y = y; while (m.get(X, Y)) { X++; Y--; } let v = q.get(X, Y) || q.get(x + 3, y - 3); if (y > hy + 7) v = k.S.map(c).includes(v) ? c(k.S[min(4, k.S.map(c).lastIndexOf(v) + 1)]) : DOWN[v]; n.push([x, y, v]); }); for (const [x, y, v] of n) if (v) q._set(x, y, v); return q; };
const mouthBox = k => k.cv.rect(k.hx - 10, k.hy + 5, k.hx + 4, k.hy + 8).or(k.cv.rect(k.hx - 9, k.hy + 4, k.hx + 3, k.hy + 4));
/** The nose sticks out of the face block: what of it is in front of a far lens. */
const noseOf = k => { const [nx, ny] = k.at.nose; return k.cv.rect(nx - 1, ny - 1, k.hx - 14, ny + 6).or(k.cv.ell(nx + 4, ny + 3, 3.6, 2.8)).where((x, y) => see(k, x, y)); };
/** A sewn seam with cross stitches, along p. */
const sewn = (q, k, p, col) => { const m = k.cv.curve(smooth(p, 6)).and(q.m); q.on(m, col); m.each((x, y) => { if (x % 3 === 0) q.on(k.cv.dots([x, y - 1], [x, y + 1]), col); }); return q; };
const line = (k, ...p) => k.cv.curve(p), curve = (k, ...p) => k.cv.curve(smooth(p, 6));

// ---------------------------------------------------------------- over the eyes
// black shades, bought this morning: the price tag still swings from the hinge
def('extra', 'sunglasses', { words: 'sunglasses, shades, dark glasses, sun glasses, black glasses, cool glasses', tags: 'summer sea city street stealth', ramp: 'black' }, k => {
  const { cv, at, A, D, t } = k, q = cv.part(), [ex, ey] = at.eye, s = sin(TAU * t) * 1.2, x = ex + 10;
  q.fill(line(k, [x, ey + 1], [x + s * .5, ey + 4]), 'c7dcd0'); const tag = cv.poly([[x - 2 + s, ey + 4], [x + 2 + s, ey + 4], [x + 3 + s * 1.5, ey + 10], [x - 2 + s * 1.5, ey + 10]]); q.fill(tag, 'ffffff').on(tag.dim(), 'c7dcd0').on(cv.rect(rnd(x - 1 + s), ey + 6, rnd(x + 1 + s), ey + 6), D[2]).on(cv.rect(rnd(x - 1 + s), ey + 8, rnd(x + s), ey + 8), D[3]);
  return q.stamp(['.lfffffffllfffffffffff......', '.fnnnnnffffnnnnnnnnnnlffffff', '.fnwnnnf..fnnwwnnnnnnf...ddd', '.fwnnnnf..fnwwnnnnnbnf......', '.fnnnbf...fnwnnnnnbbnf......', '..fnbbf....fnnnnnbbnf.......', '...fff......dfffffffd.......'], { l: A[1], f: A[2], d: A[3], n: '323353', b: '4d65b4', w: 'ffffff' }, ex - 13, ey - 2);
});
// mirror lenses with a whole sunset in them
def('extra', 'aviators', { words: 'aviators, aviator sunglasses, pilot sunglasses, mirrored sunglasses, aviator glasses', tags: 'sky hot travel west', ramp: 'gold' }, k => {
  const { cv, at, A } = k, [ex, ey] = at.eye;
  return cv.part().stamp(['.yyyyyyyyyyyyyyyyyyyyyy.....', '.gvvvvg.ggg.gvvvvvvvvvgddddd', '.gvwvvg.....gvvwwvvvvvg.....', '.gpwppg.....gppwpppsspg.....', '.gpppsg.....gooooossssg.....', '..goosd.....dkkkkksskkd.....', '..dkkd.......dnnnsnnnd......', '...dd.........ddddddd.......'], { y: A[1], g: A[2], d: A[3], v: '905ea9', p: 'f04f78', o: 'f79617', s: 'fbff86', k: '4d65b4', n: '323353', w: 'ffffff' }, ex - 13, ey - 2);
});
// two hearts; the eyes show through the pink glass
def('extra', 'heartglasses', { words: 'heart glasses, heart sunglasses, heart shaped glasses, love glasses', tags: 'romance cute sweet summer', ramp: 'raspberry' }, k => {
  const { cv, at, A } = k, q = cv.part(), [ex, ey] = at.eye, n = cv.rows(ex, ey - 3, [4, 6]).or(cv.rows(ex + 7, ey - 3, [4, 6]), cv.rows(ex + 3.5, ey - 1, [15, 15, 15, 13, 11, 9, 7, 5, 3, 1])), f = cv.rows(ex - 11.5, ey - 2, [3, 5]).or(cv.rows(ex - 6.5, ey - 2, [3, 4]), cv.rows(ex - 9, ey, [10, 10, 9, 7, 5, 3, 1]));
  q.fill(line(k, [ex + 11, ey], [ex + 15, ey]), A[4]);
  for (const m of [f, n]) { tint(q, k, m.erode(), ['ffffff', A[1], A[2], A[4], A[4]]); q.on(m.erode().where((x, y) => m.get(x + 2, y + 2) === 0), A[3]).fill(m.edge(), A[4]).fill(m.edge().and(m.lit()), A[3]); }
  return q.px('ffffff', [ex - 1, ey - 1], [ex, ey - 2], [ex - 1, ey - 2], [ex - 2, ey], [ex + 6, ey - 2], [ex - 12, ey], [ex - 11, ey - 1]);
});
/** Little things on a belt swing from their hook: L hangs down from it, P(right, down) gives a point. */
const dangle = (k, d = 0) => { const L = k.cv.at(k.x, k.y - 1, PI / 2 - k.swing * .22 - d); return { L, P: (x, y) => L.p(y, -x) }; };
const starPts = (x, y, r, sq = 1, a0 = -PI / 2, dip = .5) => Array.from({ length: 10 }, (_, i) => { const a = a0 + i * PI / 5, d = i % 2 ? r * dip : r; return [x + cos(a) * d * sq, y + sin(a) * d]; });
// party stars with a gleam that travels round the points
def('extra', 'starglasses', { words: 'star glasses, star sunglasses, star shaped glasses, party glasses, rock star glasses', tags: 'stage music rich cute', ramp: 'yellow' }, k => {
  const { cv, at, A, i } = k, q = cv.part(), [ex, ey] = at.eye; q.fill(line(k, [ex - 5, ey], [ex, ey]).or(line(k, [ex + 9, ey], [ex + 15, ey + 1])), A[3]);
  for (const [x, y, r, sq] of [[ex - 9, ey + 2, 7, .72], [ex + 4, ey + 2, 9, 1]]) { const P = starPts(x, y, r, sq), m = cv.poly(P); q.fill(m, A[2]).on(m.lit(), A[1]).on(m.dim(), A[3]); const n = cv.poly(starPts(x, y, r * .62, sq, -PI / 2, .62)); q.on(n, '6b3e75').on(n.dim(), '45293f').on(n.lit(), 'a884f3'); const g = P[(i >> 1) % 12 * 2]; if (g) q.px('ffffff', g); }
  return q.px('ffffff', [ex + 2, ey + 1], [ex + 3, ey], [ex - 10, ey + 1]);
});
// one gold lens on a chain that sways down to the waistcoat; now and then a gleam runs over it
def('extra', 'monocle', { words: 'monocle, eyeglass, single glass, one lens', tags: 'gentleman rich old', ramp: 'gold' }, k => {
  const { cv, at, A, t, hx, hy } = k, q = cv.part(), [ex, ey] = at.eye, s = sin(TAU * t) * 1.5, o = cv.ell(ex + 3.5, ey + 2, 7.4, 7), g = cv.ell(ex + 3.5, ey + 2, 6, 5.6), z = -4 + 20 * ((t * 1.6) % 1.6);
  q.fill(o, A[2]).on(o.lit(), A[1]).on(o.dim(), A[3]).on(o.edge().where((x, y) => x + y > ex + ey + 12), A[4]); tint(q, k, g, ['ffffff', '8fd3ff', '8fd3ff', '4d65b4', '323353']); q.on(g.where((x, y) => abs(x - ex + y - ey - z) < 1.5 || abs(x - ex + y - ey - z - 4) < .6), 'ffffff').px('ffffff', [ex - 1, ey - 2], [ex, ey - 2], [ex - 1, ey - 1]);
  curve(k, [ex + 10, ey + 6], [hx + 9 + s, hy + 6], [hx + 6 + s * 1.4, hy + 13], [hx - 1, hy + 17]).each((x, y) => q.px((x + y) % 3 ? A[2] : A[4], [x, y])); return q.px(A[1], [ex + 10, ey + 5], [ex + 11, ey + 5]).px(A[4], [ex + 10, ey + 6]);
});
// low on the nose, for looking over; a string of beads keeps them from getting lost again
def('extra', 'halfmoon', { words: 'half-moon glasses, half moon spectacles, reading spectacles, librarian glasses, granny glasses, grandma glasses', tags: 'old wise book magic', ramp: 'gold' }, k => {
  const { cv, at, A, D, t, hx, hy } = k, q = cv.part(), [ex, ey] = at.eye, s = sin(TAU * t), G = ['ffffff', 'ffffff', '8fd3ff', '4d9be6', '4d65b4'];
  const f = cv.rows(ex - 13, ey + 3, [8, 8, 8, 7, 5]).sub(noseOf(k)), n = cv.rows(ex + 3, ey + 4, [12, 12, 12, 11, 9]);
  for (const m of [f, n]) { q.fill(m, '8fd3ff').on(m.where((x, y) => abs(x + y - ex - ey - (x > ex - 4 ? 8 : -9)) < 1.6 || x + y - ex - ey === (x > ex - 4 ? 12 : -6)), 'ffffff').on(m.where((x, y) => x + y - ex - ey > (x > ex - 4 ? 13 : 0)), '4d9be6'); } void G;
  for (const [m, y0] of [[cv.rows(ex - 13, ey + 3, [8, 8, 8, 7, 5]), ey + 3], [n, ey + 4]]) { const e = m.edge().sub(noseOf(k)); q.fill(e, A[3]).fill(e.where((x, y) => y === y0 || !m.get(x - 1, y)), A[2]).fill(e.where((x, y) => y === y0 && x < ex + 2), A[1]); }
  q.fill(line(k, [ex - 9, ey + 3], [ex - 3, ey + 4]), A[2]).fill(line(k, [ex + 9, ey + 4], [ex + 14, ey + 2]), A[3]);
  curve(k, [ex + 14, ey + 3], [hx + 14 + s, hy + 5], [hx + 9 + s, hy + 12], [hx + 14, hy + 11]).each((x, y) => q.px(y % 3 === 0 ? D[1] : y % 3 === 1 ? D[3] : A[3], [x, y])); return q;
});
// heavy square frames, mended at the bridge with white tape
def('extra', 'squareglasses', { words: 'square glasses, thick glasses, nerd glasses, geek glasses, horn-rimmed glasses, horn rimmed glasses, hipster glasses, big glasses, eyeglasses', tags: 'school science book city', ramp: 'black' }, k => {
  const { cv, at, A } = k, q = cv.part(), [ex, ey] = at.eye, n = cv.rect(ex - 2, ey - 2, ex + 9, ey + 6), f = cv.rect(ex - 13, ey - 2, ex - 5, ey + 5);
  for (const m of [f, n]) { const o = m.where((x, y) => m.get(x - 1, y) + m.get(x + 1, y) > 0 && !(m.get(x - 1, y) + m.get(x + 1, y) + m.get(x, y - 1) + m.get(x, y + 1) === 2)), i = m.erode(); q.fill(o.sub(i), A[3]).fill(o.where((x, y) => y <= ey - 1), A[2]).on(o.where((x, y) => y === ey - 2), A[1]); tint(q, k, i.where((x, y) => y > ey - 1 && (x === ex + 8 || x === ex - 6)), ['ffffff', 'ffffff', '8fd3ff', '4d9be6', '4d65b4']); }
  q.fill(cv.rect(ex + 9, ey - 1, ex + 14, ey), A[3]).fill(cv.rect(ex + 10, ey - 1, ex + 13, ey - 1), A[2]); q.fill(cv.rect(ex - 6, ey - 1, ex - 1, ey + 1), 'ffffff').fill(cv.rect(ex - 6, ey + 1, ex - 1, ey + 1), 'c7dcd0').px('9babb2', [ex - 4, ey], [ex - 2, ey - 1]);
  return q.px('ffffff', [ex + 6, ey + 1], [ex + 7, ey], [ex + 5, ey + 2], [ex - 11, ey + 1]);
});
// folded cardboard, one red lens and one blue; a corner has gone soft in a pocket
def('extra', 'glasses3d', { words: '3d glasses, three d glasses, cinema glasses, movie glasses, red and blue glasses', tags: 'stage retro city party', ramp: 'white' }, k => {
  const { cv, at, A } = k, q = cv.part(), [ex, ey] = at.eye; q.stamp(['AAAAAAAAAAAAAAAAAAAAAAABBBBBC', 'ArrrrrAAAAAAbbbbbbbbbABBBBBBC', 'ArrrrrAAAAAAbbbbbbbbbAcBBBBC.', 'ArrrrrAAABAAbbbbbbbbbAc.CCC..', 'ArrrrrAABBBAbbbbbbbbbAc......', 'ArrrrrAB.CBAbbbbbbbbbAc......', 'AAAAAABC..CAAAAAAAAAAAc......', '.CCCCC.....CCCCCCCCCCC.......'], { A: A[1], B: A[2], C: A[3], c: A[3], r: 'e83b3b', b: '4d9be6' }, ex - 13, ey - 3);
  const far = cv.rect(ex - 12, ey - 2, ex - 8, ey + 2), near = cv.rect(ex - 1, ey - 2, ex + 7, ey + 2); tint(q, k, far, ['fca790', 'f57d4a', 'e83b3b', 'ae2334', '6e2727']); tint(q, k, near, ['8ff8e2', '8fd3ff', '4d9be6', '4d65b4', '323353']);
  return q.px('ffffff', [ex + 6, ey - 1], [ex + 5, ey]).px(A[4], [ex + 10, ey - 3], [ex + 10, ey - 2]);
});
// round brass flying goggles pulled down over the eyes, one lens cracked in a landing
def('extra', 'flygoggles', { words: 'goggles over the eyes, goggles, flying goggles, aviator goggles, steampunk goggles, round goggles, eye goggles, goggles on', tags: 'machine sky steam travel', ramp: 'leather', metal: 'brass' }, k => {
  const { cv, at, A, M } = k, q = cv.part(), [ex, ey] = at.eye, st = cv.poly([[ex + 9, ey - 2], [ex + 20, ey - 3], [ex + 20, ey + 1], [ex + 9, ey + 4]]); q.fill(st, A[2]).on(st.lit(), A[1]).on(st.dim(), A[3]); q.fill(cv.rect(ex + 13, ey - 3, ex + 15, ey + 3), M[2]).fill(cv.rect(ex + 14, ey - 1, ex + 14, ey + 1), A[4]).px(M[1], [ex + 13, ey - 3], [ex + 13, ey - 2]);
  const pad = cv.ell(ex + 3.5, ey + 2, 8.2, 7.4).or(cv.ell(ex - 8.5, ey + 2, 5.4, 6.4)); volume(q, pad, A, 3);
  for (const [x, rx, ry] of [[ex - 8.5, 4, 5.2], [ex + 3.5, 6.6, 6]]) { const o = cv.ell(x, ey + 2, rx, ry), g = cv.ell(x, ey + 2, rx - 1.4, ry - 1.4); q.fill(o, M[2]).on(o.lit(), M[0]).on(o.dim(), M[3]); tint(q, k, g, ['ffffff', '8fd3ff', '4d9be6', '4d65b4', '323353']); }
  q.fill(cv.rect(ex - 5, ey + 1, ex - 3, ey + 2), M[3]).px(M[1], [ex - 4, ey + 1]); return q.px('ffffff', [ex + 6, ey - 1], [ex + 5, ey], [ex + 6, ey], [ex + 7, ey + 2], [ex + 5, ey + 1], [ex + 8, ey + 3], [ex - 10, ey]).px(M[4], [ex + 3, ey - 4], [ex - 2, ey + 6], [ex + 9, ey + 6]);
});
// one wide mirror with a mountain in it, and a skier two pixels tall zigzagging down
def('extra', 'skigoggles', { words: 'ski goggles, snow goggles, snowboard goggles, snowboarding goggles, skiing goggles', tags: 'winter cold sport mountain', ramp: 'white', ramp2: 'orange' }, k => {
  const { cv, at, A, B, D, i } = k, q = cv.part(), [ex, ey] = at.eye, st = cv.poly([[ex + 9, ey - 2], [ex + 20, ey - 3], [ex + 20, ey + 2], [ex + 9, ey + 5]]); q.fill(st, D[2]).on(st.where((x, y) => (x - ex) % 5 < 2), 'ffffff').on(st.lit(), D[1]).on(st.dim(), D[3]);
  const o = cv.poly(smooth([[ex - 14, ey - 2], [ex - 8, ey - 4], [ex + 8, ey - 4], [ex + 12, ey - 1], [ex + 12, ey + 5], [ex + 6, ey + 8], [ex, ey + 8], [ex - 4, ey + 4], [ex - 8, ey + 6], [ex - 13, ey + 5], [ex - 14, ey - 2]], 5)), g = o.erode().where((x, y) => x < ex + 10 && y > ey - 3); q.fill(o, A[2]).on(o.lit(), A[1]).on(o.dim(), A[3]);
  q.fill(g, B[1]).on(g.where((x, y) => y < ey + 1), B[2]).on(g.where((x, y) => y < ey - 1), B[3]); const T = (x, w) => cv.poly([[x, ey - 1], [x + w, ey + 9], [x - w, ey + 9]]).and(g), a = T(ex + 4, 9), b = cv.poly([[ex - 9, ey + 1], [ex - 5, ey + 6], [ex - 14, ey + 7]]).and(g); q.on(a.or(b), '4d65b4').on(a.where((x, y) => x > ex + 4 + (y - ey) * .2), '484a77').on(cv.poly([[ex + 4, ey - 1], [ex + 7, ey + 3], [ex + 4, ey + 2], [ex + 2, ey + 4], [ex + 1, ey + 2]]).and(a), 'ffffff').on(cv.dots([ex - 9, ey + 1], [ex - 9, ey + 2], [ex - 10, ey + 2]).and(b), 'ffffff');
  const p = i % 24, X = ex + 2 - (p >> 3) + (p >> 2) % 2 * 2, Y = ey + 3 + (p >> 2); if (p < 18) q.on(cv.dots([X, Y - 1]), 'fbff86').on(cv.dots([X, Y]), 'e83b3b');
  return q.px('ffffff', [ex + 7, ey - 2], [ex + 8, ey - 2], [ex + 7, ey - 1], [ex + 9, ey - 2], [ex - 12, ey - 1]);
});
// a steel plate with a red lens that looks around by itself, wired to the ear
def('extra', 'cyborgeye', { words: 'cyborg eye, robot eye, cybernetic eye, glowing red eye, bionic eye, cyborg, mechanical eye', tags: 'robot machine villain space', ramp: 'steel', ramp2: 'red', flat: true }, k => {
  const { cv, at, A, B, t, i } = k, q = cv.part(), [ex, ey] = at.eye, [ax, ay] = at.ear, m = cv.poly([[ex - 3, ey - 4], [ex + 7, ey - 5], [ex + 13, ey - 2], [ex + 13, ey + 4], [ex + 8, ey + 9], [ex + 3, ey + 8], [ex + 1, ey + 6], [ex - 2, ey + 6]]); volume(q, m, A, 3); etch(q, line(k, [ex + 9, ey - 4], [ex + 9, ey + 8]).and(m)); etch(q, line(k, [ex + 10, ey + 1], [ex + 13, ey + 1]).and(m), 2);
  const s = rnd(1.6 * sin(TAU * t)), o = cv.ell(ex + 3, ey + 2, 4.6, 4.4); q.fill(o, A[4]).fill(o.erode(), INK).fill(cv.ell(ex + 3 + s, ey + 2, 2.7), B[3]).fill(cv.ell(ex + 3 + s, ey + 2, 1.8), B[2]).fill(cv.rect(ex + 2 + s, ey + 1, ex + 3 + s, ey + 2), i % 12 < 9 ? 'fbff86' : B[1]).px('ffffff', [ex, ey], [ex + 1, ey - 1]);
  q.lay(rope(cv, [[ex + 11, ey + 6], [ax + 1, ay + 6], [ax + 4, ay + 1]], 1, 'slate')); rivets(q, [[ex - 1, ey - 3], [ex + 11, ey - 2], [ex + 7, ey + 7]], 'slate'); return q.px(i % 24 < 12 ? '91db69' : '165a4c', [ex + 11, ey + 3], [ex + 12, ey + 3]);
});
// a band of dark glass; one light runs from side to side and never stops
def('extra', 'visor', { words: 'visor, cyber visor, laser visor, futuristic glasses, futuristic visor, space glasses, scanner visor', tags: 'robot space machine hero', ramp: 'silver', ramp2: 'mint' }, k => {
  const { cv, at, A, B, t } = k, q = cv.part(), [ex, ey] = at.eye, o = cv.poly([[ex - 15, ey - 1], [ex - 10, ey - 3], [ex + 12, ey - 3], [ex + 20, ey - 1], [ex + 20, ey + 2], [ex + 11, ey + 5], [ex - 3, ey + 6], [ex - 13, ey + 4]]); q.fill(o, A[2]).on(o.lit(), A[1]).on(o.dim(), A[3]);
  const g = cv.poly([[ex - 14, ey], [ex - 9, ey - 2], [ex + 10, ey - 2], [ex + 9, ey + 4], [ex - 3, ey + 5], [ex - 12, ey + 3]]); q.fill(g, '323353').on(g.lit(), INK); const X = ex - 2 + 9 * sin(TAU * t), b = g.where((x, y) => y >= ey && y <= ey + 2); q.on(b, B[4]).on(b.where(x => abs(x - X) < 6), B[3]).on(b.where(x => abs(x - X) < 4), B[2]).on(b.where((x, y) => abs(x - X) < 2.4 && y === ey + 1), 'ffffff').on(b.where((x, y) => abs(x - X) < 1.6), 'ffffff');
  q.fill(cv.rect(ex + 12, ey - 1, ex + 15, ey + 2), A[3]).fill(cv.rect(ex + 12, ey - 1, ex + 14, ey), A[1]).px('e83b3b', [ex + 13, ey + 1]); return q.px('ffffff', [ex + 6, ey - 2], [ex + 7, ey - 2], [ex + 8, ey - 2]);
});
// a dive mask with the snorkel up the side: it spouts once in a while
def('extra', 'snorkel', { words: 'snorkel, snorkel mask, diving mask, dive mask, scuba mask, swimming goggles, swim goggles', tags: 'sea water summer sport', ramp: 'yellow', ramp2: 'blue' }, k => {
  const { cv, at, A, B, t, hx, hy } = k, q = cv.part(), [ex, ey] = at.eye, [mx, my] = at.mouth, tube = cv.path(smooth([[mx + 2, my + 2], [hx + 2, hy + 8], [hx + 12, hy + 6], [hx + 19, hy - 2], [hx + 20, hy - 22]], 6), 1.7); q.fill(tube, B[2]).on(tube.lit(), B[1]).on(tube.dim(), B[3]); q.on(tube.where((x, y) => y > hy - 21 && y < hy - 17), 'ffffff').on(tube.where((x, y) => y > hy - 21 && y < hy - 17 && x > hx + 20), 'c7dcd0').on(tube.where((x, y) => y < hy - 22), INK); const e = beat(t, .3, .55); if (e) q.px('8fd3ff', [hx + 19, hy - 25 - 4 * e], [hx + 21, hy - 25 - 6 * e], [hx + 18 - 2 * t, hy - 25 - 2 * e]).px('ffffff', [hx + 21, hy - 26 - 6 * e], [hx + 23, hy - 25 - 3 * e]);
  const st = cv.poly([[ex + 9, ey - 1], [ex + 19, ey - 2], [ex + 19, ey + 1], [ex + 9, ey + 3]]); q.fill(st, '3e3546').on(st.lit(), '625565'); const mp = cv.ell(mx + 1, my + 2, 3, 2); q.fill(mp, '3e3546').on(mp.lit(), '625565');
  const o = cv.poly(smooth([[ex - 14, ey - 3], [ex - 3, ey - 4], [ex + 9, ey - 4], [ex + 11, ey + 1], [ex + 9, ey + 7], [ex, ey + 7], [ex - 4, ey + 4], [ex - 8, ey + 6], [ex - 13, ey + 4], [ex - 14, ey - 3]], 5)); q.fill(o, A[2]).on(o.lit(), A[1]).on(o.dim(), A[3]); const g = o.erode().erode().or(o.erode().where((x, y) => y > ey - 2 && y < ey + 5)); tint(q, k, g, ['ffffff', '8ff8e2', '30e1b9', '0b8a8f', '0b5e65']); q.on(g.where(x => x === ex - 4 || x === ex - 5), A[2]).on(g.where((x, y) => y > ey + 2 && x + 0 < ex - 2 && x > ex - 7), A[3]);
  return q.px('ffffff', [ex + 6, ey - 1], [ex + 5, ey], [ex + 4, ey + 1], [ex + 7, ey - 1], [ex - 11, ey]);
});
// an old cut from brow to cheek; the eye behind it has gone milky but still follows you
def('extra', 'eyescar', { words: 'scar across the eye, scar over the eye, eye scar, scarred eye, blind eye, battle scar, scarred', tags: 'war villain pirate strong', under: true }, k => {
  const { cv, q, at, S } = k, [ex, ey] = at.eye, eye = cv.rect(ex, ey + 1, ex + 7, ey + 4), sk = new Set(S.map(c)), X = hexOf(DOWN[c(S[4])]);
  eye.each((x, y) => { const v = q.get(x, y); if (v && v !== c(INK) && v !== c('ffffff') && v !== c('c7dcd0') && !sk.has(v)) q.px(LUM[v] < .25 ? '7f708a' : '9babb2', [x, y]); });
  const cut = curve(k, [ex + 6, ey - 5], [ex + 5, ey - 1], [ex + 4, ey + 6], [ex + 1, ey + 11]).sub(eye); q.on(cut.shift(1, 0), S[4]).on(cut.shift(-1, 0), S[0]).on(cut, X).on(cv.rect(ex + 5, ey + 5, ex + 6, ey + 7), X).on(cv.dots([ex + 7, ey + 6], [ex + 1, ey + 8]), S[4]);
});
// sewn up at sea with black thread, by somebody in a hurry
def('extra', 'cheekscar', { words: 'scar on the cheek, cheek scar, scar, stitched scar, stitches, face scar, scars', tags: 'war pirate villain undead', under: true }, k => {
  const { cv, q, S, hx, hy } = k, X = hexOf(DOWN[c(S[4])]), m = curve(k, [hx + 11, hy], [hx + 6, hy + 3], [hx + 1, hy + 7]); q.on(m.shift(0, 1), S[4]).on(m.shift(-1, -1), S[0]).on(m, X);
  for (const [x, y] of [[hx + 9, hy + 1], [hx + 6, hy + 3], [hx + 3, hy + 5]]) q.on(line(k, [x - 1, y - 2], [x + 1, y + 2]), INK); void cv;
});
// freckles; join the ones on the near cheek and you get the Plough
def('extra', 'freckles', { words: 'freckles, freckled, freckly, freckled face, sun spots', tags: 'young farm summer cute', under: true }, k => {
  const { cv, q, hx, hy, at } = k, [nx, ny] = at.nose; etch(q, bare(k, cv.dots([hx + 9, hy], [hx + 6, hy + 1], [hx + 3, hy + 2], [hx, hy + 1], [hx - 1, hy + 3], [hx + 2, hy + 4], [hx + 5, hy + 4], [hx + 8, hy + 3], [hx - 7, hy + 2], [hx - 10, hy + 3], [hx - 5, hy + 1], [hx - 9, hy + 1], [nx + 5, ny + 1], [nx + 3, ny + 3], [nx + 6, ny + 3])), 2); etch(q, bare(k, cv.dots([hx + 4, hy + 2], [hx + 6, hy + 4], [hx - 6, hy + 2])));
});
// one dark spot by the mouth, with its own small shine
def('extra', 'beautymark', { words: 'beauty mark, beauty spot, mole, birthmark, dot on the cheek', tags: 'elegant stage royal romance', under: true }, k => { const { cv, q, hx, hy } = k, m = cv.rect(hx + 1, hy + 4, hx + 3, hy + 6).sub(cv.dots([hx + 1, hy + 4], [hx + 3, hy + 6])); etch(q, m.shift(1, 1)); q.on(m, '45293f').px('966c6c', [hx + 2, hy + 4]); });
// a deep blush with two quick pencil strokes in it
def('extra', 'blush', { words: 'blush, blushing, rosy cheeks, blush cheeks, pink cheeks, red cheeks, rosy cheeked, embarrassed', tags: 'cute romance young cold', under: true }, k => {
  const { cv, q, S, hx, hy } = k, P = LUM[c(S[2])] > .5 ? ['f04f78', 'c32454'] : ['c32454', '831c5d'], n = bare(k, cv.ell(hx + 4.5, hy + 3, 4.4, 2.6)), f = bare(k, cv.ell(hx - 9.5, hy + 4, 1.8, 2)); q.fill(n.or(f), P[0]); q.on(line(k, [hx + 4, hy + 1], [hx + 2, hy + 5]).or(line(k, [hx + 7, hy + 1], [hx + 5, hy + 5])).and(n), P[1]).on(cv.rect(hx + 1, hy + 2, hx + 2, hy + 2).and(n), 'fca790');
});
// three fingers dipped in paint and dragged from the nose to the ear, a thumb down the middle
def('extra', 'warpaint', { words: 'war paint, warpaint, warrior paint, face stripes, warrior stripes, striped face paint, stripes on the face', tags: 'war viking strong wild sport', ramp: 'blue', under: true }, k => {
  const { cv, hx, hy, A, D } = k, st = (x0, y0, x1, y1, w) => cv.cap([x0, y0], [x1, y1], w, w * .5), P = [A[1], A[1], A[2], A[3], A[3]]; paint(k, st(hx + 1, hy + 2, hx + 12, hy - 1, 1.3).or(st(hx + 2, hy + 6, hx + 11, hy + 3, 1.3), st(hx - 9, hy + 2, hx - 14, hy, 1)), P);
  paint(k, cv.rect(hx - 8, hy - 9, hx - 6, hy + 1).where((x, y) => y < hy || x === hx - 7), [D[2], D[2], D[2], D[3], D[4]]);
});
// a band of colour across the eyes with a saw edge, gold dots under it
def('extra', 'facepaint', { words: 'face paint, geometric face paint, festival face paint, painted face, festival paint, make up, makeup', tags: 'art stage music party wild', ramp: 'teal', ramp2: 'yellow', under: true }, k => {
  const { cv, hx, hy, A, B, at } = k, [ex, ey] = at.eye, saw = x => ey + 5 + abs(((x - hx) % 6 + 6) % 6 - 3), m = cv.where((x, y) => y >= ey - 1 && y < saw(x), hx - 15, ey - 4, hx + 9, ey + 10); paint(k, m, A); paint(k, cv.where((x, y) => y === rnd(saw(x)) || y === ey - 2, hx - 15, ey - 4, hx + 9, ey + 10), ['ffffff', 'ffffff', 'ffffff', 'c7dcd0', '9babb2']);
  paint(k, cv.rect(ex + 9, ey, ex + 11, ey + 6).where((x, y) => (x + y) % 2 === 0), B); for (const x of [hx + 6, hx, hx - 6]) paint(k, cv.rect(x, hy + 5, x + 1, hy + 6), [B[1], B[1], B[2], B[3], B[4]]); paint(k, cv.rect(hx - 7, hy - 9, hx - 6, hy - 2), [B[1], B[1], B[2], B[3], B[4]]);
});
// white muzzle, blue diamonds through the eyes and a red nose that squeaks once every loop
def('extra', 'clownface', { words: 'clown make-up, clown makeup, clown nose, red nose, clown face, clown face paint, jester makeup, clown', tags: 'circus party mischief stage', ramp: 'red', under: true }, k => {
  const { cv, q, hx, hy, A, at, t } = k, [ex, ey] = at.eye, [nx, ny] = at.nose, W = ['ffffff', 'ffffff', 'ffffff', 'c7dcd0', '9babb2'], Q = beat(t, .4, .55); wipe(k, mouthBox(k));
  for (const [x, w] of [[ex + 3.5, 3.4], [ex - 7.5, 2]]) paint(k, cv.poly([[x, ey - 7], [x + w, ey + 1], [x, ey + 10], [x - w, ey + 1]]), ['4d9be6', '4d9be6', '4d9be6', '4d65b4', '484a77']); paint(k, cv.ell(hx + 8, hy + 3, 2.4, 2), ['f68181', 'f68181', 'f04f78', 'f04f78', 'c32454']); paint(k, cv.ell(hx - 2, hy + 6, 10, 4.6).or(cv.ell(ex + 3.5, ey + 1, 6, 6.4), cv.ell(ex - 8, ey + 1, 3.6, 6)), W);
  q.stamp(['aa..........bb', '.aaa......bbb.', '..aaaaaabbbb..', '..akkkkkkkbc..', '...aabbbbcc...', '....bbbcc.....'], { a: A[2], b: A[2], c: A[3], k: '6e2727' }, hx - 9, hy + 3, { clip: true });
  const r = 4.3 - Q * .9; volume(q, cv.ell(nx + 3.5, ny + 2.5, r + Q * .7, r), A, 4); q.px('ffffff', [nx + 1, ny], [nx + 2, ny], [nx + 1, ny + 1]); if (Q > .5) q.px('ffffff', [nx - 3, ny - 1], [nx - 4, ny - 2], [nx - 4, ny + 3], [nx - 5, ny + 3], [nx - 3, ny + 7]);
});
// a painted skull with real eyes in it, and stitches out past the corners of the mouth
def('extra', 'skullface', { words: 'skull face paint, skull makeup, skeleton face paint, skull face, skeleton makeup, painted skull', tags: 'undead spooky night party', ramp: 'white', under: true }, k => {
  const { cv, q, hx, hy, A, at } = k, [ex, ey] = at.eye, [nx, ny] = at.nose, K = ['625565', '3e3546', '3e3546', INK, INK]; paint(k, q.m.where(x => x < hx + 13), [A[1], A[1], A[1], A[2], A[3]]); const T = { ...k, S: [A[0], A[1], A[2], A[3], A[4]] };
  const dark = m => bare(T, m, T.S).each((x, y) => q.px(q.get(x, y) === c(A[3]) || q.get(x, y) === c(A[4]) ? INK : '3e3546', [x, y])), sock = cv.ell(ex + 3.5, ey + 1.5, 6.4, 5.6).or(cv.ell(ex - 8, ey + 1.5, 4, 5)); sock.each((x, y) => { const v = q.get(x, y), eye = (x >= ex && x <= ex + 7 && y >= ey && y <= ey + 4) || (x >= ex - 9 && x <= ex - 6 && y >= ey && y <= ey + 4); if (v && !eye) q.px(x + y > ex + ey + 9 ? INK : '3e3546', [x, y]); }); void K;
  dark(cv.poly([[nx + 4, ny + 1], [nx + 9, ny + 3], [nx + 6, ny + 7], [nx, ny + 6]])); dark(cv.poly([[hx + 6, hy + 2], [hx + 10, hy + 1], [hx + 7, hy + 7]])); wipe(k, mouthBox(k)); const y0 = hy + 6; q.on(line(k, [hx - 11, y0 - 1], [hx - 7, y0], [hx + 1, y0], [hx + 6, y0 - 2]), INK); for (const [x, d] of [[-9, 0], [-6, 0], [-3, 0], [0, 0], [3, -1]]) q.on(cv.rect(hx + x, y0 - 1 + d, hx + x, y0 + 1 + d), INK);
});
// face paint from the village fair: three whiskers a side and a black nose
def('extra', 'catface', { words: 'cat face paint, painted whiskers, whiskers, cat whiskers, kitty makeup, tiger face paint', tags: 'cute party young animal', ramp: 'orange', under: true }, k => {
  const { cv, q, hx, hy, A, at } = k, [ex, ey] = at.eye, [nx, ny] = at.nose, W = ['ffffff', 'ffffff', 'ffffff', 'c7dcd0', '9babb2']; paint(k, cv.ell(hx - 1, hy + 5, 6, 4).or(cv.ell(hx - 9, hy + 5, 3, 3)), W); paint(k, cv.poly([[ex + 1, ey - 1], [ex + 4, ey - 6], [ex + 7, ey - 1]]).or(cv.poly([[ex + 9, ey], [ex + 13, ey + 1], [ex + 9, ey + 2]]), cv.poly([[ex - 5, ey - 5], [ex - 2, ey - 5], [ex - 4, ey + 1]])), A);
  paint(k, cv.ell(nx + 3, ny + 2, 3.8, 2.6), ['7f708a', '625565', '3e3546', INK, INK]); q.px('ffffff', [nx + 2, ny + 1]); for (const [a, b] of [[[hx + 3, hy + 3], [hx + 11, hy]], [[hx + 3, hy + 5], [hx + 11, hy + 4]], [[hx + 2, hy + 7], [hx + 9, hy + 8]], [[hx - 10, hy + 6], [hx - 15, hy + 6]], [[hx - 9, hy + 8], [hx - 14, hy + 9]]]) { const m = line(k, a, b); q.fill(m, INK); } q.on(cv.dots([hx - 1, hy + 4], [hx + 1, hy + 5]), INK);
});
// full lips with a highlight; if the mouth is open they go round it
def('extra', 'lipstick', { words: 'lipstick, red lips, lips, painted lips, full lips, lip gloss', tags: 'elegant stage romance city', ramp: 'red', under: true }, k => {
  const { cv, q, hx, hy, A, S } = k, box = mouthBox(k).or(cv.rect(hx - 10, hy + 3, hx + 3, hy + 9)), sk = new Set(S.filter(v => v !== 'ffffff' && v !== 'c7dcd0').map(c)), m = box.where((x, y) => { const v = q.get(x, y); return v && !sk.has(v) && y > hy + 3; }), b = m.box();
  if (b && (b[2] - b[0] > 7 && b[3] - b[1] > 2 || b[3] - b[1] > 2 && b[2] - b[0] < 5)) { const o = m.dilate().sub(m).where((x, y) => y > b[1] - 2); q.on(o, A[2]).on(o.where((x, y) => y > b[3] - 1), A[3]).on(o.where((x, y) => y < b[1] + 1 && x < hx - 4), A[1]).px('ffffff', [b[0] + 2, b[3] + 1], [b[0] + 3, b[3] + 1]); return; }
  wipe(k, box); q.stamp(['..aa.bb..', '.aabbbbb.', 'kkkkkkkkkk', '.bwwbbbc.', '..bbbcc..'], { a: A[1], b: A[2], c: A[3], w: 'ffffff', k: '6e2727' }, hx - 9, hy + 3);
});
// colour on the lids, a flick of liner and lashes you can hear
def('extra', 'eyeshadow', { words: 'eyeshadow, eye shadow, eyelashes, long lashes, long eyelashes, lashes, mascara, eyeliner, eye makeup', tags: 'elegant stage romance city', ramp: 'violet', under: true }, k => {
  const { cv, q, A, at } = k, [ex, ey] = at.eye, lid = cv.rect(ex - 1, ey - 2, ex + 4, ey - 2); paint(k, cv.poly([[ex - 1, ey + 1], [ex, ey - 2], [ex + 3, ey - 3], [ex + 8, ey - 3], [ex + 13, ey - 2], [ex + 10, ey + 3], [ex + 7, ey + 6], [ex + 1, ey + 6], [ex + 5, ey + 4]]).or(cv.rect(ex - 11, ey - 2, ex - 6, ey)), [A[2], A[2], A[2], A[3], A[4]]); q.on(bare({ ...k, S: A }, lid, [A[2]]), A[1]).on(cv.rect(ex, ey, ex + 7, ey).or(cv.rect(ex - 9, ey, ex - 6, ey)), INK);
  q.px(INK, [ex + 8, ey], [ex + 9, ey - 1], [ex + 10, ey - 2], [ex + 8, ey + 1], [ex + 9, ey + 1], [ex + 10, ey], [ex + 11, ey], [ex - 10, ey - 1], [ex - 11, ey - 2], [ex - 10, ey], [ex - 11, ey]).px('ffffff', [ex + 1, ey - 2], [ex + 2, ey - 2], [ex - 8, ey - 2]);
});
// a sailor's star under the eye, two inks, slightly crooked
def('extra', 'startattoo', { words: 'star tattoo, face tattoo, tattoo, tattoos, tattooed, inked, star on the cheek', tags: 'street music sea stage', ramp: 'blue', under: true }, k => {
  const { cv, q, A, hx, hy } = k, m = cv.poly(starPts(hx + 5, hy + 3.4, 5.6, 1, -PI / 2 + .12, .46)); paint(k, m, [A[1], A[1], A[2], A[2], A[3]]); q.on(bare({ ...k, S: A }, m, [A[1], A[2], A[3]]).where((x, y) => (x > hx + 5) !== (y > hy + 3.4) && x !== hx + 5), A[4]).on(m.edge(), A[4]).px('ffffff', [hx + 4, hy + 2]);
});
// a third eye between the brows, open for most of the loop, with a slow shine round it
def('extra', 'thirdeye', { words: 'third eye, forehead eye, eye on the forehead, three eyes, all-seeing eye', tags: 'magic monster wise night', ramp: 'gold', ramp2: 'violet', flat: true }, k => {
  const { hx, hy, cv, A, B, t, i } = k, q = cv.part(), x = hx - 8, y = hy - 9, shut = t > .82 && t < .92; q.stamp(shut ? ['.....', '..a..', '.aBa.', 'aBBBd', 'kkkkk', '.dBd.', '..d..'] : ['..a..', '.awa.', 'awBwd', 'awkBd', 'awBwd', '.dwd.', '..d..'], { a: A[2], d: A[3], w: 'ffffff', B: B[3], k: INK }, x, y); if (i % 12 < 6) q.px(A[1], [x, y], [x + 4, y], [x + 1, y - 1], [x + 3, y - 1]); return q;
});
// the lids stay, everything under them turns to light and leaks out at the corners
def('extra', 'glowingeyes', { words: 'glowing eyes, glow eyes, shining eyes, light eyes, laser eyes, bright eyes, magic eyes', tags: 'magic spooky monster villain night', ramp: 'mint', flat: true }, k => {
  const { cv, at, A, i, S } = k, q = cv.part(), [ex, ey] = at.eye, sk = new Set(S.filter(v => v !== 'ffffff' && v !== 'c7dcd0').map(c)), f = i >> 1;
  for (const [x0, x1, near] of [[ex - 1, ex + 7, true], [ex - 9, ex - 6, false]]) { const m = cv.rect(x0, ey - 1, x1, ey + 4).where((x, y) => { const v = see(k, x, y); return v && !sk.has(v) && v !== c(INK); }), b = m.box() || [x0, ey + 2, x1, ey + 2], halo = m.dilate().sub(m).where((x, y) => see(k, x, y) !== c(INK)); q.fill(halo, A[2]).fill(halo.where((x, y) => y > ey + 2), A[3]).fill(m, 'ffffff').on(m.edge(), A[1]);
    if (near) { const h = [5, 7, 6, 8][f % 4], w = [0, 1, 1, 0][f % 4]; q.fill(cv.poly([[b[2] - 1, ey + 3], [b[2] + 3, ey + 1], [b[2] + 4 + w, ey + 2 - h], [b[2] + 1, ey - 1]]), A[2]).fill(cv.poly([[b[2], ey + 2], [b[2] + 2, ey + 1], [b[2] + 3 + w, ey + 4 - h], [b[2] + 1, ey]]), A[1]).px(A[1], [b[2] + 5 + w, ey - h]); } else { const h = [3, 4, 5, 4][f % 4]; q.fill(line(k, [b[0] - 1, ey + 2], [b[0] - 3, ey + 2 - h]), A[2]).px(A[1], [b[0] - 1, ey + 1]); } } return q;
});
// coal on the nose, the brow and one cheek, wiped with the back of a hand
def('extra', 'soot', { words: 'soot, smudges, dirty face, sooty face, coal dust, grime, mud on the face, grease', tags: 'work machine city poor', ramp: 'slate', under: true }, k => {
  const { cv, hx, hy, A, at } = k, [nx, ny] = at.nose, P = [A[0], A[1], A[1], A[2], A[3]], m = cv.poly(smooth([[hx + 1, hy + 2], [hx + 7, hy - 1], [hx + 12, hy], [hx + 8, hy + 3], [hx + 10, hy + 6], [hx + 4, hy + 5], [hx + 1, hy + 2]], 4)).sub(line(k, [hx + 4, hy + 4], [hx + 11, hy + 1])); paint(k, m, P); paint(k, cv.ell(nx + 3, ny + 3.5, 2.6, 1.8).or(cv.cap([hx - 8, hy - 8], [hx - 4, hy - 7], 1.1)), P); paint(k, cv.dots([hx + 12, hy + 5], [hx - 6, hy - 4], [hx - 5, hy - 4], [hx, hy + 8], [hx + 1, hy + 8]), P);
});
// somebody was pleased to see them
def('extra', 'kissmark', { words: 'kiss mark, lipstick mark, kiss on the cheek, lipstick kiss, kissed', tags: 'romance party mischief', ramp: 'raspberry', under: true }, k => { const { q, hx, hy, A } = k; q.stamp(['..bb.bb..', '.bbbbbbb.', 'bba.b.abb', '.........', 'bb.bbb.bb', '.bbbbbbb.', '...bbb...'], { a: A[2], b: A[3] }, hx + 1, hy, { clip: true }); });
// green clay and cucumber; one slice slips now and then to see who is there
def('extra', 'claymask', { words: 'cucumber slices, spa mask, clay mask, beauty mask, face cream, cucumbers on the eyes, mud mask', tags: 'cosy home mischief', ramp: 'mint', under: true }, k => {
  const { cv, q, hx, hy, A, at, t } = k, [ex, ey] = at.eye, [nx, ny] = at.nose, s = rnd(5 * beat(t, .55, .8)), lip = cv.ell(hx - 4, hy + 6.5, 7, 3.6); paint(k, q.m.where((x, y) => x < hx + 8 && y > hy - 9 && y < hy + 9 + (x % 5 ? 0 : 1) && !lip.get(x, y) && !(x < nx + 5 && y > ny - 1)), [A[1], A[1], A[1], A[2], A[3]]); etch(q, line(k, [hx + 4, hy + 2], [hx + 7, hy + 5]).or(line(k, [hx - 8, hy - 7], [hx - 5, hy - 8]), lip.dilate().sub(lip).where((x, y) => y < hy + 5)));
  for (const [x, y, r, sq] of [[ex - 8, ey + 2, 4, .7], [ex + 3.5, ey + 2 + s, 5.2, 1]]) { const o = cv.ell(x, y, r * sq, r); q.fill(o, '239063').on(o.lit(), '1ebc73').fill(o.erode(), 'cddf6c').on(o.erode().where((a, b) => a + b < x + y - 1), 'fbff86').px('91db69', [x - 1.6 * sq, y], [x + 1.6 * sq, y], [x, y - 1.7], [x, y + 1.7]).px('1ebc73', [x, y]); }
});
// a plaster over the bridge of the nose, printed with a heart
def('extra', 'plaster', { words: 'plaster on the nose, bandage on nose, nose plaster, bandage on the nose, band aid, bandaid, sticking plaster, adhesive bandage, plaster', tags: 'young sport mischief street', ramp: 'sand', flat: true }, k => {
  const { cv, A, hx, hy } = k, q = cv.part(), L = cv.at(hx - 8.5, hy, -.12), m = L.rect(-5.5, -2.4, 6, 2.4).or(L.ell(-5, 0, 1.6, 2.4), L.ell(5.6, 0, 1.6, 2.4)); q.fill(m, A[2]).on(m.lit(), A[1]).on(m.dim(), A[4]); const p = L.rect(-2.6, -2.4, 2.8, 2.4).and(m); q.on(p, 'ffffff').on(p.dim(), 'c7dcd0').px('e83b3b', [hx - 10, hy - 1], [hx - 8, hy - 1], [hx - 9, hy], [hx - 10, hy], [hx - 8, hy], [hx - 9, hy + 1]).px(A[4], [hx - 14, hy], [hx - 13, hy + 2], [hx - 4, hy - 1], [hx - 4, hy + 1]); return q;
});
// two plasters crossed on the cheek: this one has a story, ask at your own risk
def('extra', 'cheekplaster', { words: 'plaster on the cheek, cheek plaster, crossed plasters, bandage on the cheek, band aid on the cheek, bandages on the face, cheek bandage', tags: 'mischief sport street strong', ramp: 'sand', flat: true }, k => k.cv.part().stamp(['.aa.....aa.', 'aabb...aabb', 'cabbb.aabbc', '.cabbaabbc.', '..cwwwwbc..', '..awwwwsb..', '.aabwwsabb.', 'aabbcscabbb', 'cabbc.ccabc', '.ccc....cc.'], { a: k.A[1], b: k.A[2], c: '9e4539', w: 'ffffff', s: 'c7dcd0' }, k.hx - 1, k.hy - 2));
// rubber, two amber windows and a tin filter, with a daisy stuck in the filter
def('extra', 'gasmask', { words: 'gas mask, gasmask, respirator, filter mask, toxic mask, breathing mask', tags: 'war city science machine villain', ramp: 'khaki', metal: 'steel' }, k => {
  const { cv, at, A, M, D, hx, hy, t } = k, q = cv.part(), [ex, ey] = at.eye, st = cv.poly([[hx + 4, hy - 4], [hx + 16, hy - 6], [hx + 16, hy - 4], [hx + 5, hy]]).or(cv.poly([[hx + 5, hy + 5], [hx + 15, hy + 3], [hx + 15, hy + 5], [hx + 4, hy + 8]])); q.fill(st, '3e3546').on(st.lit(), '625565');
  const m = cv.poly(smooth([[hx - 14, hy - 8], [hx - 4, hy - 9], [hx + 6, hy - 8], [hx + 8, hy - 1], [hx + 6, hy + 7], [hx, hy + 9.4], [hx - 10, hy + 9.4], [hx - 15, hy + 5], [hx - 16, hy - 1], [hx - 14, hy - 8]], 5)); volume(q, m, A, 6); etch(q, curve(k, [hx + 6, hy - 7], [hx + 7, hy], [hx + 3, hy + 8]));
  for (const [x, rx, ry] of [[ex - 7.5, 3.8, 4.8], [ex + 3.5, 5.6, 5.2]]) { const o = cv.ell(x, ey + 1.5, rx, ry), g = cv.ell(x, ey + 1.5, rx - 1.3, ry - 1.3); q.fill(o, M[3]).on(o.lit(), M[1]).on(o.dim(), M[4]); tint(q, k, g, ['ffffff', 'fbff86', 'f9c22b', 'cd683d', '7a3045']); q.px('ffffff', [x + rx * .3, ey - 1], [x + rx * .3 - 1, ey]); }
  const s = rnd(sin(TAU * t) * 1.2), x = hx - 13, y = hy + 4; q.fill(line(k, [x - 5, y + 1], [x - 8 + s, y - 6]), '1ebc73').px('91db69', [x - 6, y - 2], [x - 5, y - 3]); const b = cv.rows(x, y - 1, [8, 10, 11, 11, 11, 11, 10, 8]), f = cv.ell(x - 4, y + 3, 3, 4.6); q.fill(b, M[2]).on(b.where((X, Y) => Y < y + 1), M[1]).on(b.where((X, Y) => Y > y + 4), M[3]).on(cv.rect(x + 1, y - 2, x + 2, y + 9).and(b), D[2]).on(cv.rect(x + 1, y + 4, x + 2, y + 9).and(b), D[3]); q.fill(f, M[4]).on(f.erode(), M[2]).on(f.erode().where((X, Y) => Y % 2 === 0), INK); return q.stamp(['.ww.', 'wyyw', 'wyow', '.ww.'], { w: 'ffffff', y: 'f9c22b', o: 'f79617' }, x - 10 + s, y - 9);
});
// pleated cloth with a grin drawn on it in felt-tip
def('extra', 'surgicalmask', { words: 'surgical mask, medical mask, face mask, doctor mask, nurse mask, hospital mask, cloth mask, covid mask', tags: 'science work city shop', ramp: 'sky' }, k => {
  const { cv, at, A, hx, hy, t } = k, q = cv.part(), [nx, ny] = at.nose, [ax, ay] = at.ear, p = rnd(.8 * sin(TAU * t)); q.fill(line(k, [hx + 5, hy + 2], [ax - 1, ay - 2]).or(line(k, [hx + 5, hy + 8], [ax, ay + 5])), 'ffffff');
  const m = cv.poly(smooth([[nx + 2, ny + 1], [hx - 10, hy - 2], [hx - 2, hy], [hx + 7, hy + 1], [hx + 7, hy + 7], [hx + 1, hy + 11], [hx - 9, hy + 11], [nx - p, ny + 9], [nx - 1 - p, ny + 4], [nx + 2, ny + 1]], 4)); volume(q, m, A, 5); const top = m.where((x, y) => !m.get(x, y - 2)); q.on(top, 'ffffff').on(top.where((x, y) => m.get(x, y - 1)), 'c7dcd0'); etch(q, curve(k, [nx, ny + 5], [hx - 8, hy + 3], [hx + 7, hy + 3]).and(m)); etch(q, curve(k, [nx + 1, ny + 10], [hx - 6, hy + 9], [hx + 6, hy + 7]).and(m));
  return q.on(curve(k, [hx - 13, hy + 4], [hx - 10, hy + 7], [hx - 5, hy + 8], [hx + 1, hy + 7], [hx + 4, hy + 4]).and(m), INK).on(cv.dots([hx - 14, hy + 4], [hx + 5, hy + 4], [hx + 3, hy + 3]).and(m), INK).on(cv.dots([hx - 6, hy + 9], [hx - 5, hy + 10], [hx - 4, hy + 9]).and(m), 'f04f78');
});
// a neckerchief pulled up over the nose; it puffs out with every breath
def('extra', 'banditmask', { words: 'bandit mask, bandana mask, bandana over the mouth, bandana over the face, outlaw bandana, robber bandana, bandit bandana, train robber mask, face bandana', tags: 'west villain desert mischief', ramp: 'red' }, k => {
  const { cv, at, A, hx, hy, t } = k, q = cv.part(), [nx, ny] = at.nose, p = rnd(1.3 * max(0, sin(TAU * t))), s = sin(TAU * t); const kn = cv.poly([[hx + 12, hy - 1], [hx + 21, hy + 3 + s], [hx + 19, hy + 7 + s], [hx + 13, hy + 3]]); q.fill(kn, A[3]).on(kn.lit(), A[2]);
  const m = cv.poly(smooth([[nx + 1, ny + 1], [hx - 10, hy - 2], [hx - 1, hy], [hx + 13, hy - 2], [hx + 14, hy + 2], [hx + 7, hy + 9], [hx + 1, hy + 14], [hx - 5, hy + 18 + p * .5], [hx - 11, hy + 12], [nx - p, ny + 7], [nx - 1 - p, ny + 3], [nx + 1, ny + 1]], 4)); volume(q, m, A, 6); etch(q, curve(k, [hx + 10, hy], [hx + 2, hy + 5], [hx - 7, hy + 6])); etch(q, curve(k, [hx + 8, hy + 4], [hx + 1, hy + 9], [hx - 5, hy + 10])); lift(q, curve(k, [hx + 9, hy - 1], [hx + 1, hy + 4], [hx - 7, hy + 5]).and(m));
  const e = m.erode(); q.on(e.sub(e.erode()).where((x, y) => (x + y) % 2 === 0 && y > hy + 3), 'ffffff'); for (const [x, y] of [[-9, 3], [-3, 2], [4, 3], [-6, 8], [0, 7], [-3, 12]]) q.on(cv.dots([hx + x, hy + y], [hx + x + 1, hy + y], [hx + x, hy + y + 1]).and(m), x > 2 ? 'c7dcd0' : 'ffffff'); return q;
});
// tied on with a ribbon that gives the game away
def('extra', 'dominomask', { words: 'domino mask, burglar mask, robber mask, thief mask, superhero mask, hero mask, eye mask, masked, vigilante mask, mask', tags: 'hero stealth night mischief', ramp: 'black' }, k => {
  const { cv, at, A, hx, hy, t } = k, q = cv.part(), [ex, ey] = at.eye, s = sin(TAU * t) * 1.5; for (const [x1, y1, x2, y2] of [[hx + 19, hy + s * .6, hx + 22 + s * .5, hy + 8 + s], [hx + 21, hy - 5 + s * .5, hx + 29, hy - 2 - s]]) { const r = cv.path(smooth([[hx + 14, hy - 4], [x1, y1], [x2, y2]], 6), 1.5, 2.2); q.fill(r, A[2]).on(r.lit(), A[1]).on(r.dim(), A[3]); q.cut(cv.dots([x2 + 1, y2 + 2], [x2 + 2, y2 + 1], [x2 + 1, y2 + 1])); }
  const m = cv.poly(smooth([[ex - 13, ey - 1], [ex - 8, ey - 4], [ex - 2, ey - 2], [ex + 5, ey - 5], [ex + 13, ey - 4], [ex + 20, ey - 2], [ex + 20, ey], [ex + 12, ey + 3], [ex + 6, ey + 7], [ex, ey + 6], [ex - 3, ey + 3], [ex - 7, ey + 6], [ex - 12, ey + 5], [ex - 13, ey - 1]], 5)), eye = cv.ell(ex + 3.5, ey + 2, 4.5, 2.6).or(cv.ell(ex - 7.5, ey + 2, 2.4, 2.6)); volume(q, m, A, 4); q.cut(eye); etch(q, eye.dilate().sub(eye), 1); return q.on(line(k, [ex + 1, ey - 3], [ex + 4, ey - 4]).and(m), A[0]).on(cv.dots([ex - 9, ey - 3]), A[0]);
});
// half a porcelain face, broken once and mended with gold
def('extra', 'operamask', { words: 'half mask, opera mask, phantom mask, white half mask, porcelain mask, masquerade mask, theatre mask, theater mask, venetian mask, ball mask', tags: 'stage elegant night romance royal', ramp: 'white', metal: 'gold' }, k => {
  const { cv, at, A, M, hx, hy } = k, q = cv.part(), [ex, ey] = at.eye, m = cv.poly(smooth([[hx - 6, hy - 10], [hx + 4, hy - 11], [hx + 12, hy - 8], [hx + 13, hy - 1], [hx + 11, hy + 6], [hx + 6, hy + 9], [hx + 3, hy + 8], [hx + 3, hy + 5], [hx - 1, hy + 2], [hx - 7, hy + 3], [hx - 8, hy - 2], [hx - 6, hy - 10]], 5)), hole = cv.ell(ex + 3.5, ey + 2, 4.8, 2.8);
  q.fill(m, A[1]).on(m.where((x, y) => x - hx + (y - hy) * .6 > 6), A[2]).on(m.where((x, y) => !m.get(x + 2, y + 1)), A[3]).on(m.edge().where((x, y) => x < hx + 5 && y > hy), A[3]); q.fill(hole.dilate().dilate().and(m), A[2]).fill(hole.dilate(), '625565').cut(hole); q.on(curve(k, [hx - 5, hy - 7], [hx, hy - 8], [hx + 7, hy - 7]).and(m), A[3]);
  const cr = cv.curve([[hx + 12, hy - 5], [hx + 8, hy - 1], [hx + 10, hy + 1], [hx + 6, hy + 4], [hx + 7, hy + 8]]).and(m); q.on(cr.shift(1, 0), M[3]).on(cr, M[2]).on(line(k, [hx + 6, hy + 4], [hx + 3, hy + 3]).and(m), M[2]); return q;
});
// a slice of log with the bark left on; one twig on it is still growing
def('extra', 'woodmask', { words: 'wooden mask, wood mask, carved mask, log mask, forest mask, tree mask, bark mask', tags: 'forest nature wild magic craft', ramp: 'wood', ramp2: 'chocolate' }, k => {
  const { cv, at, A, B, hx, hy, t } = k, q = cv.part(), [ex, ey] = at.eye, C0 = [hx - 3, hy + 1], o = cv.ell(...C0, 13.4, 11.6).where((x, y) => (x * 3 + y * 5) % 17 !== 0 || hypot((x - C0[0]) / 13.4, (y - C0[1]) / 11.6) < .95), m = cv.ell(...C0, 11.8, 9.8); volume(q, o, B, 3); q.on(o.where((x, y) => (x + y * 2) % 5 === 0), B[4]).on(o.where((x, y) => (x + y * 2) % 5 === 1 && x + y < hx + hy), B[0]); q.fill(m, A[1]).on(m.where((x, y) => x - hx + y - hy > 3), A[2]).on(m.where((x, y) => x - hx + y - hy > 11), A[3]);
  for (const r of [.86, .64, .42]) etch(q, m.where((x, y) => abs(hypot((x - C0[0]) / 11.8, (y - C0[1]) / 9.8) - r) < .035 && (x * 2 + y) % 11 > 1)); for (const [x, rx] of [[ex - 7.5, 3], [ex + 3.5, 4.4]]) { const e = cv.ell(x, ey + 2, rx + 1, 4.2), h = cv.ell(x, ey + 2, rx - .2, 3); q.fill(e, A[3]).on(e.lit(), A[4]).fill(h, INK).px('ffffff', [x - 1, ey + 1], [x, ey + 1], [x - 1, ey + 2]).px('f9c22b', [x, ey + 2]); }
  const no = cv.poly([[hx - 7, hy - 1], [hx - 4, hy + 4], [hx - 10, hy + 4]]); q.fill(no, A[2]).on(no.lit(), A[0]).on(no.dim(), A[4]); q.stamp(['k.........k', 'kkkkkkkkkkk', '.kwkkwkkwk.', '..kkkkkkk..'], { k: B[4], w: A[0] }, hx - 9, hy + 6); q.on(line(k, [hx + 6, hy + 1], [hx + 8, hy + 7]).and(m), B[3]);
  const s = sin(TAU * t) * 1.2, a = [hx + 8, hy - 5], b = [hx + 13 + s * .5, hy - 11]; q.fill(cv.path([a, b], 1, .6), B[2]); for (const [x, y, d] of [[b[0] + 1, b[1] - 2, -.9], [b[0] + 1, b[1] + 1, .5]]) { const l = cv.ell(x + 1.5, y, 3.2, 1.7, d + s * .1); q.fill(l, '1ebc73').on(l.lit(), '91db69').on(l.dim(), '239063'); } return q;
});
// the beak is stuffed with herbs, and a sprig of lavender has worked its way out
def('extra', 'plaguemask', { words: 'plague doctor mask, plague doctor beak, plague mask, beak mask, bird mask, raven mask, crow mask', tags: 'medieval spooky night science bird', ramp: 'leather', metal: 'brass' }, k => {
  const { cv, at, A, M, hx, hy, t } = k, q = cv.part(), [ex, ey] = at.eye, st = cv.poly([[hx + 5, hy - 4], [hx + 16, hy - 6], [hx + 16, hy - 4], [hx + 6, hy - 1]]); q.fill(st, A[4]).on(st.lit(), A[3]); const s = rnd(sin(TAU * t)); q.fill(line(k, [hx - 17, hy + 1], [hx - 20 + s, hy - 6]).or(line(k, [hx - 16, hy + 1], [hx - 16 + s, hy - 5])), '239063').px('a884f3', [hx - 21 + s, hy - 6], [hx - 20 + s, hy - 7], [hx - 21 + s, hy - 8], [hx - 19 + s, hy - 5], [hx - 16 + s, hy - 6], [hx - 17 + s, hy - 5]).px('905ea9', [hx - 20 + s, hy - 5], [hx - 15 + s, hy - 5], [hx - 20 + s, hy - 6]);
  const m = cv.poly(smooth([[hx - 12, hy - 9], [hx, hy - 10], [hx + 7.4, hy - 8], [hx + 9, hy], [hx + 6, hy + 7.4], [hx - 1, hy + 9.4], [hx - 9, hy + 9], [hx - 18, hy + 9], [hx - 27, hy + 12], [hx - 29, hy + 12], [hx - 25, hy + 6], [hx - 17, hy], [hx - 13, hy - 4], [hx - 12, hy - 9]], 5)); volume(q, m, A, 7); lift(q, curve(k, [hx - 25, hy + 7], [hx - 17, hy + 2], [hx - 9, hy + 1]).and(m)); sewn(q, k, [[hx - 25, hy + 10], [hx - 17, hy + 6], [hx - 6, hy + 5], [hx + 6, hy + 6]], A[4]); q.on(cv.rect(hx - 20, hy + 3, hx - 18, hy + 3), INK);
  for (const [x, rx, ry] of [[ex - 8, 3.2, 4.4], [ex + 3.5, 5.6, 5.2]]) { const o = cv.ell(x, ey + 2, rx, ry), g = cv.ell(x, ey + 2, rx - 1.3, ry - 1.3); q.fill(o, M[2]).on(o.lit(), M[0]).on(o.dim(), M[3]); q.fill(g, '484a77').on(g.where((a, b) => a + b > x + ey + 3), '323353').px('ffffff', [x + rx * .2, ey], [x + rx * .2 - 1, ey + 1]); } rivets(q, [[hx + 6, hy - 6], [hx + 6, hy + 2]], M); return q;
});
// red lacquer, gold horns and a grin; the brows are painted like smoke
def('extra', 'demonmask', { words: 'demon mask, devil mask, oni mask, horned mask, monster mask, ogre mask', tags: 'monster villain night spooky stage', ramp: 'red', metal: 'gold' }, k => {
  const { cv, at, A, M, hx, hy, t, D } = k, q = cv.part(), [ex, ey] = at.eye, s = sin(TAU * t) * 1.4; void D;
  for (const [P, f] of [[[[hx - 13, hy - 6], [hx - 18, hy - 12], [hx - 17, hy - 20], [hx - 13, hy - 13], [hx - 8, hy - 9]], 1], [[[hx + 3, hy - 9], [hx + 9, hy - 14], [hx + 9, hy - 22], [hx + 14, hy - 14], [hx + 11, hy - 6]], 0]]) { const h = cv.poly(smooth(P, 4)); volume(q, h, M, 3); q.on(h.where((x, y) => (y + x * (f ? -1 : 1) * .3 | 0) % 4 === 0), M[3]); }
  const cord = curve(k, [hx + 9, hy + 2], [hx + 13 + s * .3, hy + 7], [hx + 14 + s, hy + 11]); q.fill(cord, M[3]); const ts = cv.poly([[hx + 13 + s, hy + 11], [hx + 16 + s, hy + 11], [hx + 16 + s * 1.5, hy + 15], [hx + 13 + s * 1.5, hy + 15]]); q.fill(ts, M[2]).on(ts.dim(), M[3]).on(ts.where((x, y) => (x + 0) % 2 === 0 && y > hy + 12), M[3]);
  const m = cv.poly(smooth([[hx - 14, hy - 8], [hx - 5, hy - 10], [hx + 6, hy - 9], [hx + 10, hy - 3], [hx + 9, hy + 4], [hx + 5, hy + 9.4], [hx - 3, hy + 11.4], [hx - 11, hy + 10], [hx - 15.4, hy + 5], [hx - 16, hy - 2], [hx - 14, hy - 8]], 5)); volume(q, m, A, 7);
  for (const [x, w, d] of [[ex - 8, 3, 0], [ex + 4, 4.6, 1]]) { const e = cv.poly([[x - w - (d ? 0 : 1), ey + (d ? 3 : 1)], [x + w + (d ? 1 : 0), ey + (d ? 0 : 3)], [x + w, ey + 4.5], [x - w, ey + 4.8]]); q.fill(e.dilate(), M[2]).fill(e, INK).px('fbff86', [x, ey + 3], [x - 1, ey + 3]).px('ffffff', [x - 1, ey + 2]); }
  q.stamp(['..........kkk...', 'k......kkkk.kk..', 'kkk...kkk.......', '..kkkkk.........'].map(r => r), { k: INK }, hx - 6, hy - 9, { clip: true }); q.on(line(k, [hx - 14, hy - 7], [hx - 9, hy - 4]).or(line(k, [hx - 13, hy - 7], [hx - 9, hy - 5])).and(m), INK);
  const no = cv.poly(smooth([[hx - 9, hy - 2], [hx - 6, hy + 3], [hx - 9, hy + 5], [hx - 16, hy + 5], [hx - 19, hy + 2], [hx - 14, hy], [hx - 9, hy - 2]], 4)); volume(q, no, A, 3); q.px(INK, [hx - 14, hy + 5], [hx - 10, hy + 5]); q.stamp(['.k...........k.', 'kkkkkkkkkkkkkkk', 'kwwGwwkwwGwwkk.', '.kwGGkwkwGGwk..', '..kkkkkkkkkk...'], { k: '6e2727', w: 'ffffff', G: M[1] }, hx - 12, hy + 5); return q.on(curve(k, [hx + 5, hy + 2], [hx + 7, hy + 4], [hx + 5, hy + 7]).and(m), A[3]);
});
// a screen where the face should be: it blinks, and once a loop it shows a heart
def('extra', 'screenface', { words: 'robot face, robot faceplate, robot mask, screen face, led face, led mask, monitor face, tv face, digital face', tags: 'robot machine space city', ramp: 'steel', ramp2: 'mint' }, k => {
  const { cv, A, B, hx, hy, i, t } = k, q = cv.part(), m = cv.rows(hx - 3.5, hy - 9, [25, 28, 29, 29, 29, 29, 29, 29, 29, 29, 29, 29, 29, 29, 29, 28, 26, 23]); volume(q, m, A, 3); const g = cv.rows(hx - 4.5, hy - 7, [21, 23, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 23, 21]); q.fill(g, '323353').on(g.where((x, y) => y % 3 === 0), INK).on(g.lit(), INK); const heart = t > .7 && t < .88, bl = i % 24 === 7 || i % 24 === 8, P = { a: B[1], b: B[2], w: 'ffffff' };
  if (heart) q.stamp(['.bb..bb.', 'bwabbabb', 'babbbbbb', 'bbbbbbbb', '.bbbbbb.', '..bbbb..', '...bb...'], { a: 'fdcbb0', b: 'f04f78', w: 'ffffff' }, hx - 9, hy - 4); else { q.stamp(bl ? ['....', '....', '....', 'aaaa'] : ['.aa.', 'awab', 'aaab', 'aaab', '.bb.'], P, hx - 13, hy - 5).stamp(bl ? ['......', '......', '......', 'aaaaaa'] : ['.aaaa.', 'awwaab', 'awaaab', 'aaaaab', '.bbbb.'], P, hx - 3, hy - 5); q.stamp(['a.......a', '.a.....a.', '..aaaaa..'], P, hx - 11, hy + 3); }
  rivets(q, [[hx + 9, hy - 7], [hx + 9, hy + 6]], 'slate'); q.fill(cv.rect(hx + 11, hy - 3, hx + 13, hy + 2), A[3]).fill(cv.rect(hx + 11, hy - 3, hx + 12, hy + 1), A[2]).px(A[4], [hx + 12, hy - 1], [hx + 12, hy + 1]); return q.px(i % 24 < 12 ? 'e83b3b' : '6e2727', [hx + 9, hy], [hx + 9, hy + 1]).px('ffffff', [hx + 5, hy - 6], [hx + 6, hy - 6], [hx + 6, hy - 5]);
});
// wrestling colours: a flash of flame round each eye, a star on the brow, laces up the back
def('extra', 'wrestlemask', { words: 'wrestling mask, wrestler mask, luchador mask, lucha mask, luchador', tags: 'sport strong stage hero', ramp: 'blue', ramp2: 'yellow', under: true }, k => {
  const { cv, q, A, B, hx, hy, at } = k, [ex, ey] = at.eye; paint(k, cv.rows(hx - 4, hy + 3, [10, 13, 14, 14, 12, 9]).or(cv.poly([[ex - 2, ey - 1], [ex + 4, ey - 2], [ex + 13, ey - 6], [ex + 10, ey], [ex + 15, ey + 1], [ex + 9, ey + 4], [ex + 7, ey + 6], [ex - 1, ey + 6]]), cv.poly([[ex - 5, ey + 5], [ex - 5, ey - 1], [ex - 9, ey - 2], [ex - 13, ey - 4], [ex - 12, ey + 5]])), [B[1], B[1], B[2], B[2], B[3]]);
  paint(k, cv.rows(hx - 4, hy + 4, [10, 11, 11, 9]), ['ffffff', 'ffffff', 'ffffff', 'c7dcd0', '9babb2']); paint(k, q.m, [A[1], A[1], A[2], A[3], A[4]]); for (const y of [-6, -3, 0, 3]) q.on(line(k, [hx + 11, hy + y], [hx + 14, hy + y + 2]), 'ffffff'); q.on(cv.rect(hx + 10, hy - 8, hx + 10, hy + 5), A[4]); q.on(cv.dots([hx - 6, hy - 9], [hx - 6, hy - 8], [hx - 7, hy - 8], [hx - 5, hy - 8], [hx - 6, hy - 7]), 'ffffff');
});
// only the eyes to be seen; a knitted row of white at the brow
def('extra', 'balaclava', { words: 'balaclava, ninja mask, ski mask, ninja hood, hidden face, covered face, assassin mask', tags: 'stealth night villain winter', ramp: 'indigo' }, k => {
  const { cv, at, A, hx, hy } = k, q = cv.part(), [ex, ey] = at.eye, slit = cv.poly([[ex - 13, ey - 2], [ex + 9, ey - 2], [ex + 11, ey + 1], [ex + 9, ey + 5], [ex - 4, ey + 5], [ex - 13, ey + 4]]), m = at.q.m.or(cv.rows(hx + 4, hy + 8, [22, 23, 24, 23])).sub(slit); volume(q, m, A, 7); etch(q, m.where((x, y) => (x - hx + 60) % 4 === 0 && y > hy - 1)); q.on(slit.dilate().sub(slit).and(m), A[4]); etch(q, curve(k, [hx - 14, hy + 5], [hx - 4, hy + 6], [hx + 10, hy + 3]).and(m)); lift(q, curve(k, [hx - 14, hy + 4], [hx - 4, hy + 5], [hx + 8, hy + 2]).and(m)); return q.on(m.where((x, y) => y === rnd(hy - 9) && x % 3 < 2), 'c7dcd0');
});
// a cherrywood pipe; the last puff of every loop comes out as a ring
def('extra', 'pipe', { words: 'pipe, smoking pipe, tobacco pipe, wooden pipe, smoking a pipe, pipe with smoke', tags: 'old sea wise gentleman', ramp: 'wood' }, k => {
  const { cv, at, A, M, t } = k, q = cv.part(), [mx, my] = at.mouth, bx = mx - 13, by = my + 2; q.fill(cv.path(smooth([[mx + 3, my + 1], [mx - 4, my + 2], [mx - 9, my + 7], [bx, by + 5]], 5), .8, 1.5), INK); q.fill(cv.path(smooth([[mx - 5, my + 3], [mx - 9, my + 7], [bx, by + 5]], 5), 1, 1.6), A[3]); q.px(M[1], [mx - 5, my + 2], [mx - 5, my + 3]).px(M[3], [mx - 4, my + 3], [mx - 4, my + 4]);
  const b = cv.rows(bx, by - 2, [7, 8, 8, 8, 8, 7, 6, 4]); volume(q, b, A, 4); wood(q, b, 3, 2); q.fill(cv.rows(bx, by - 3, [5, 7]), A[4]).fill(cv.rect(bx - 1, by - 3, bx + 1, by - 3), t * 4 % 1 < .5 ? 'fb6b1d' : 'ea4f36').px('f9c22b', [bx, by - 3]);
  for (const d of [0, .34, .67]) { const u = (t + d) % 1; q.lay(puff(cv, bx + 2 * sin(u * 6 + d * 9), by - 6 - u * 24, 2 + u * 2.6, u)); } return q;
});
// a ripe ear of wheat, chewed from one side to the other
def('extra', 'wheatstraw', { words: 'straw in the mouth, straw in mouth, wheat straw, straw of wheat, piece of straw, blade of grass, toothpick, stalk of wheat, chewing straw', tags: 'farm west summer young', ramp: 'yellow' }, k => {
  const { cv, at, A, t } = k, q = cv.part(), [mx, my] = at.mouth, s = rnd(1.6 * sin(TAU * t)), e = [mx - 15, my - 2 + s]; q.fill(curve(k, [mx + 2, my + 1], [mx - 6, my + 1], e), A[3]).fill(curve(k, [mx + 2, my], [mx - 6, my], [e[0], e[1] - 1]), A[2]); for (let j = 0; j < 4; j++) { const x = e[0] + 1 - j * 2, y = e[1] - 1 + rnd(j * .6 - .5); q.fill(cv.rect(x - 1, y - 2, x, y - 1), A[2]).fill(cv.rect(x - 1, y + 1, x, y + 2), A[3]).px(A[1], [x - 1, y - 2], [x, y]).px(A[4], [x, y + 2]); } return q.px(A[2], [e[0] - 8, e[1] + 1], [e[0] - 9, e[1] + 1], [e[0] - 7, e[1] - 2], [e[0] - 8, e[1] - 3]);
});
// a boiled sweet as big as the mouth it came from, turning on its stick
def('extra', 'lollipop', { words: 'lollipop in the mouth, lollipop, lolly, lollypop, sucker, candy in the mouth, sweet in the mouth', tags: 'sweet young party cute', ramp: 'raspberry' }, k => {
  const { cv, at, A, t } = k, q = cv.part(), [mx, my] = at.mouth, x = mx - 5, y = my + 3, m = cv.ell(x, y, 5.4, 5.2); q.fill(cv.path([[x - 3, y + 3], [x - 10, y + 9]], .9), 'ffffff').px('9babb2', [x - 9, y + 9], [x - 10, y + 10], [x - 7, y + 8], [x - 5, y + 6]); q.fill(m, A[2]); q.on(m.where((X, Y) => { const a = Math.atan2(Y - y, X - x), r = hypot(X - x, Y - y); return ((a / TAU * 2 + r / 4.4 + t * 2) % 1 + 1) % 1 < .42; }), 'ffffff').on(m.dim(), A[3]).on(m.lit().where((X, Y) => X + Y < x + y - 6), 'ffffff').px('ffffff', [x - 2, y - 3], [x - 3, y - 2]); return q;
});
// grows, wobbles, bursts all over the nose and starts again
def('extra', 'bubblegum', { words: 'bubble gum, bubblegum, chewing gum, gum bubble, blowing a bubble, gum', tags: 'sweet young street mischief', ramp: 'pink' }, k => {
  const { cv, at, A, t } = k, q = cv.part(), [mx, my] = at.mouth, u = (t + .62) % 1, P = ['ffffff', 'fdcbb0', 'ed8099', 'cf657f', 'a24b6f']; void P; const r = u < .8 ? 1.4 + 7.4 * (u / .8) ** .8 : 0, x = mx - r * .8, y = my + 2 + r * .15;
  if (r) { const m = cv.ell(x, y, r + (u > .7 ? .5 * sin(t * 90) : 0), r); volume(q, m, A, r); if (r > 3) q.on(m.dim(), A[3]).fill(cv.ell(x - r * .4, y - r * .45, r * .2, r * .16), 'ffffff').px('ffffff', [x - r * .7, y]).px(A[4], [mx, my + 2], [mx, my + 3]); }
  else if (u < .86) for (let j = 0; j < 9; j++) { const a = j / 9 * TAU, R1 = 5 + (u - .8) * 60; q.fill(line(k, [mx - 6 + cos(a) * R1, my + 3 + sin(a) * R1], [mx - 6 + cos(a) * (R1 + 2.5), my + 3 + sin(a) * (R1 + 2.5)]), j % 2 ? A[2] : 'ffffff'); }
  else { const m = cv.poly(smooth([[mx - 9, my - 4], [mx - 3, my - 3], [mx + 3, my + 1], [mx + 5, my + 5], [mx, my + 4], [mx - 2, my + 7], [mx - 5, my + 4], [mx - 10, my + 5], [mx - 8, my], [mx - 9, my - 4]], 4)); q.fill(m, A[2]).on(m.lit(), A[1]).on(m.dim(), A[3]).px('ffffff', [mx - 4, my - 1]); } return q;
});
// between the teeth, thorns and all; one petal does not make it to the end of the song
def('extra', 'rosemouth', { words: 'rose in the mouth, rose between the teeth, rose in the teeth, rose, flower in the mouth', tags: 'romance stage elegant music', ramp: 'red' }, k => {
  const { cv, at, A, t } = k, q = cv.part(), [mx, my] = at.mouth, x = mx - 8, y = my; const st = curve(k, [x + 2, y + 1], [mx + 1, my + 2], [mx + 8, my + 1]); q.fill(st.shift(0, 1), '165a4c').fill(st, '239063').px('1ebc73', [mx - 3, my], [mx + 4, my + 3], [mx + 8, my + 1]); const lf = cv.ell(mx + 6, my - 1, 2.6, 1.4, -.5).or(cv.ell(mx + 5, my + 4, 2.4, 1.3, .5)); q.fill(lf, '1ebc73').on(lf.dim(), '239063').on(lf.lit(), '91db69'); q.px('ffffff', [mx + 1, my + 1], [mx - 1, my + 1]);
  q.stamp(['..aaab..', '.abbbbc.', 'abacbbcd', 'abcbabcd', 'bbcccbcd', '.bbbbcd.', '..cdddg.', '..gg.g..'], { a: A[1], b: A[2], c: A[3], d: A[4], g: '239063' }, x - 5, y - 3); const u = (t * 1.25) % 1.25; if (u < 1) { const X = x + 3 + 3 * sin(u * 9), Y = y + 5 + u * 20; q.fill(cv.dots([X, Y], [X + 1, Y], [X, Y + 1]), A[2]).px(A[3], [X + 1, Y + 1]); } return q;
});
// a steel whistle with a pea in it; you can see it being blown
def('extra', 'whistle', { words: 'whistle in the mouth, blowing a whistle, tin whistle, referee whistle in the mouth, whistling', tags: 'sport school work city', ramp: 'steel', ramp2: 'red' }, k => {
  const { cv, at, A, B, t, hx, hy } = k, q = cv.part(), [mx, my] = at.mouth, x = mx - 13, y = my, b = beat(t, .35, .7), j = b > .1 ? rnd(sin(t * 80)) : 0; curve(k, [x + 5, y + 6], [hx - 9, hy + 13], [hx + 2, hy + 14], [hx + 10, hy + 9]).each((X, Y) => q.px((X + Y) % 4 < 2 ? B[2] : B[3], [X, Y])); q.stamp(['...aaaaaaaaaa.', '..abbkkbbbbbbs', '.abbbkkbbbbbs.', 'abbbbbbbsss...', 'abbpbbbbs.....', 'sbbbbbbs......', '.sbbbbs.......', '..ssss........'], { a: A[1], b: A[2], s: A[3], k: A[4], p: 'cd683d' }, x, y + j).px('ffffff', [x + 2, y + 2 + j], [x + 1, y + 3 + j]);
  if (b > .1) { q.lay(glyph(cv, x + 3 - 3 * b, y - 7 - 3 * b, 'note', 'yellow')); q.px('ffffff', [x - 3, y + 2], [x - 4, y + 1], [x - 3, y + 6], [x - 4, y + 7]); } return q;
});
// late again: a slice with butter on it and one bite gone
def('extra', 'toast', { words: 'toast in the mouth, slice of toast, toast, slice of bread in the mouth, bread in the mouth, piece of toast', tags: 'food school young kitchen', ramp: 'wood' }, k => {
  const { cv, at, A, t } = k, [mx, my] = at.mouth, s = rnd(sin(TAU * t) * .8), q = cv.part(); q.stamp(['.cccccc.ccc..', 'cddddddcdddc.', 'cdebbbddddddc', 'cdbwbbdbbbbdc', '.dbbbbbbwbbd.', '.cdbbbbbbbdc.', '.cdebbbbbddc.', '.cddddddddc..', '..ccccccc....'], { c: A[3], d: A[2], e: A[1], b: 'fbff86', w: 'ffffff' }, mx - 14, my - 1 + s); return q.px('f9c22b', [mx - 9, my + 5 + s], [mx - 7, my + 4 + s], [mx - 10, my + 3 + s]);
});
// a thermometer: it climbs, thinks better of it and climbs again
def('extra', 'thermometer', { words: 'thermometer, thermometer in the mouth, fever, sick, ill, poorly', tags: 'science home winter cosy', ramp: 'silver', ramp2: 'red' }, k => {
  const { cv, at, A, B, t } = k, q = cv.part(), [mx, my] = at.mouth, L = cv.at(mx + 1, my + 2, PI + .35), m = L.cap([0, 0], [16, 0], 1.9), h = 7 + 5 * abs(sin(PI * t)); q.fill(m, A[2]).on(m.lit(), A[0]).on(m.dim(), A[3]).on(L.rect(0, -.6, h, .7).and(m), B[2]); for (const u of [6, 9, 12]) q.on(L.rect(u, .7, u + .9, 2).and(m), A[4]); const [x, y] = L.p(16, 0); if (h > 10) q.px('ffffff', [x - 3, y - 2], [x - 2, y - 4], [x, y - 5]); return q;
});
// in, out, in, out: nobody this deep asleep is pretending
def('extra', 'snotbubble', { words: 'snot bubble, sleeping bubble, nose bubble, snot, runny nose, sleepy bubble, bubble from the nose, booger', tags: 'night cosy mischief young', ramp: 'ice', flat: true }, k => {
  const { cv, at, A, t } = k, q = cv.part(), [nx, ny] = at.nose, r = 4.2 + 2.6 * sin(TAU * t), x = nx + 1 - r * .5, y = ny + 6 + r * .55, m = cv.ell(x, y, r, r), e = m.edge(); q.fill(e, A[3]).fill(e.where((X, Y) => X + Y > x + y), A[4]).fill(e.where((X, Y) => X + Y < x + y - r), 'ffffff'); if (r > 2.5) q.px('ffffff', [x - r * .4, y - r * .4], [x - r * .4 + 1, y - r * .4], [x - r * .4, y - r * .4 + 1]).px(A[3], [x + r * .4, y + r * .3]); return q.px(A[3], [nx + 2, ny + 5], [nx + 3, ny + 5]);
});
// big round tears that well up and run down the cheek
def('extra', 'tears', { words: 'tears, crying, tear, teary eyes, weeping, tear drops, in tears, sad tears', tags: 'romance spooky young stage', ramp: 'sky', flat: true }, k => {
  const { cv, at, A, t, hx, hy } = k, q = cv.part(), [ex, ey] = at.eye, u = (t * 2) % 1; for (const [x, w, d] of [[ex + 2, 2, 0], [ex - 7, 1, .5]]) { q.fill(cv.rect(x, ey + 4, x + w, ey + 5), A[2]).fill(cv.rect(x, ey + 6, x + w - 1, hy + 8), A[2]).fill(cv.rect(x, ey + 6, x, hy + 8), A[1]); const v = (u + d) % 1, y = ey + 4 + v * 11; q.stamp(['.b.', 'bwc', 'bbc', '.c.'].map(r => r), { b: A[2], c: A[3], w: 'ffffff' }, x - 1, y); } const p = (t * 2 + .3) % 1; return q.stamp(['.b', 'bc'], { b: A[2], c: A[3] }, hx + 9 + p * 6, hy + 4 + p * p * 12 - p * 6);
});
// one cartoon drop on the temple; it slides, thinks, and slides back up
def('extra', 'sweatdrop', { words: 'sweat drop, sweatdrop, sweating, sweat, sweaty, nervous sweat, nervous', tags: 'hot sport work mischief', ramp: 'sky' }, k => {
  const { cv, A, t, hx, hy, i } = k, q = cv.part(), y = rnd(1.6 * sin(TAU * t)); q.stamp(['..a..', '..b..', '.abb.', '.wbb.', 'awbbc', 'awbbc', 'abbbc', '.bbc.'], { a: A[2], b: A[2], c: A[3], w: 'ffffff' }, hx + 3, hy - 9 + y).px(A[3], [hx + 7, hy - 5 + y], [hx + 5, hy - 1 + y]); const b = i % 12; if (b < 8) q.px(b < 4 ? 'ffffff' : A[2], [hx + 15 + b * .7, hy - 9 - b * .5], [hx + 15 + b * .7, hy - 8 - b * .5], [hx + 17 + b * .7, hy - 4], [hx + 18 + b * .7, hy - 4]); return q;
});
// a grin with one gold tooth that flashes on the beat
def('extra', 'goldtooth', { words: 'gold tooth, golden tooth, gold teeth, golden teeth, shiny tooth, grill', tags: 'pirate rich street villain', ramp: 'gold', under: true }, k => {
  const { cv, q, hx, hy, A, i } = k; wipe(k, mouthBox(k).or(cv.rect(hx - 10, hy + 3, hx + 3, hy + 9))); q.stamp(['k...........k', 'kkkkkkkkkkkkk', '.kwwkaawkwwk.', '.kswkabskssk.', '..kkkkkkkkk..'], { k: '6e2727', w: 'ffffff', s: 'c7dcd0', a: A[1], b: A[2] }, hx - 10, hy + 4); const g = i % 24; if (g < 6) { const X = hx - 5, Y = hy + 6; q.px('ffffff', [X, Y]); if (g > 1) q.px(g < 5 ? 'ffffff' : A[1], [X - 2, Y], [X + 2, Y], [X, Y - 2], [X, Y + 2], [X - 1, Y], [X + 1, Y], [X, Y - 1], [X, Y + 1]); }
});
// two long fangs over the lower lip, and a red drop from the near one
def('extra', 'fangs', { words: 'fangs, vampire teeth, vampire fangs, pointy teeth, sharp teeth, fang, long canines', tags: 'vampire night monster undead spooky', ramp: 'white', under: true }, k => {
  const { cv, q, hx, hy, A, S, t } = k, box = cv.rect(hx - 10, hy + 4, hx + 3, hy + 9), open = box.where((x, y) => q.get(x, y) === c('ffffff') || q.get(x, y) === c('45293f') && !S.includes('45293f')).size > 5, x = hx - 10; if (!open) { wipe(k, box); q.stamp(['k.........k', '.kkkkkkkkk.'], { k: '7a3045' }, x, hy + 4); } const y = open ? hy + 5 : hy + 6; for (const [a, b] of [[1, 0], [7, 1]]) q.stamp(['wwws', open ? '.ws.' : 'kwsk', '.ws.', '.w..'], { w: A[1], s: b ? A[3] : A[2], k: S[4] }, x + a, y); if (!open) { const d = (t * 1.3 + .3) % 1.3; if (d < 1) q.px('e83b3b', [x + 8, y + 4 + d * 2], [x + 8, y + 3 + d * 2]); } return null;
});
// boar's tusks, one capped with gold where it broke
def('extra', 'tusks', { words: 'tusks, boar tusks, big tusks, tusk, walrus tusks', tags: 'monster wild strong viking', ramp: 'bone', metal: 'gold' }, k => {
  const { cv, at, A, M } = k, q = cv.part(), [mx, my] = at.mouth; for (const [P, r, gold] of [[[[mx - 2, my + 2], [mx - 5, my + 1], [mx - 6, my - 4]], 1.7, 0], [[[mx + 6, my + 3], [mx + 10, my + 1], [mx + 11, my - 6]], 2.2, 1]]) { const m = cv.path(smooth(P, 6), r, .7), p = cv.part(); p.fill(m, A[1]).on(m.dim(), A[3]).on(m.where((x, y) => !m.get(x + 1, y)), A[3]); if (gold) { const g = m.where((x, y) => y <= my - 3); p.on(g, M[2]).on(g.lit(), M[1]).on(g.where((x, y) => !g.get(x + 1, y) || y === my - 3), M[3]); } q.lay(p, 'dr'); } return q.fill(line(k, [mx - 3, my + 4], [mx + 6, my + 4]), k.S[4]);
});
// a wide gold hoop that swings half a beat late
def('extra', 'hoopearring', { words: 'hoop earring, earring, earrings, gold hoop, hoop, hoops, gold earring, ear ring', tags: 'pirate street music elegant', ramp: 'gold', flat: true }, k => {
  const { cv, at, A, t } = k, q = cv.part(), [ax, ay] = at.ear, s = 1.3 * sin(TAU * t), x = ax - .5 + s, y = ay + 6, w = 3.7 - abs(s) * .3, m = cv.ell(x, y, w, 3.8).sub(cv.ell(x, y, w - 1.5, 2.3)); q.fill(m, A[2]).on(m.where((X, Y) => X + Y < x + y - 1), A[1]).on(m.where((X, Y) => X + Y > x + y + 2), A[3]).px('ffffff', [x - 3, y - 1], [x - 3, y]).px(A[4], [ax - 1, ay + 2]).px(A[1], [ax, ay + 2]); return q;
});
// a stone, a red bead and a feather, never the same way round twice
def('extra', 'dangleearring', { words: 'dangling earring, drop earring, feather earring, dangly earrings, dangle earring, long earrings, earring with a feather', tags: 'elegant wild music romance', ramp: 'mint', ramp2: 'white', flat: true }, k => {
  const { cv, at, A, B, M, t } = k, q = cv.part(), [ax, ay] = at.ear, a = .3 + .25 * sin(TAU * t), P = (x, y) => turn([ax - 1 + x, ay + 2 + y], [ax - 1, ay + 2], a), f = cv.poly(smooth([P(0, 4), P(-2.6, 7), P(-1.6, 12), P(2.4, 8), P(0, 4)], 4)); q.fill(f, B[2]).on(f.lit(), B[1]).on(f.dim(), B[3]).on(cv.curve([P(0, 5), P(-1, 11)]), B[4]); const g = cv.ell(...P(0, 2.2), 2.2, 2.2); volume(q, g, A, 2); return q.px('ffffff', P(-1, 1.4)).px('e83b3b', P(0, 4.6), P(1, 4.6)).px('ae2334', P(1, 5.4)).px(M[1], [ax - 1, ay + 1], [ax, ay + 1]);
});
// white buds on a wire; whatever is playing leaks out
def('extra', 'earbuds', { words: 'earbuds, earphones, ear buds, wired headphones, in ear headphones, listening to music', tags: 'music city street young', ramp: 'white' }, k => {
  const { cv, at, A, t, hx, hy } = k, q = cv.part(), [ax, ay] = at.ear, s = sin(TAU * t); q.fill(curve(k, [ax, ay + 3], [ax + 1 + s * .6, ay + 8], [hx + 5 + s, hy + 14], [hx - 2, hy + 18]), A[1]).fill(curve(k, [hx - 12, hy + 8], [hx - 9, hy + 13], [hx - 2, hy + 18]).where((x, y) => y > hy + 8), A[2]); q.stamp(['.aab.', 'abbbc', 'abkbc', '.bbc.', '..b..'], { a: A[1], b: A[2], c: A[3], k: A[4] }, ax - 3, ay - 1); const u = (t * 2 + .35) % 1; q.lay(glyph(cv, ax + 13 + 2 * sin(u * 6), ay + 2 - u * 14, 'note', u < .75 ? 'yellow' : 'mustard')); return q;
});
// yellow plastic, number 7, as worn by the better sort of cow
def('extra', 'eartag', { words: 'ear tag, cattle tag, cow tag, tagged ear, livestock tag, number tag', tags: 'farm animal work street', ramp: 'yellow', flat: true }, k => {
  const { cv, at, A, t } = k, q = cv.part(), [ax, ay] = at.ear, x = ax - 2 + rnd(sin(TAU * t) * .8), y = ay + 1; return q.stamp(['..aaa..', '.abbbb.', 'abkkkbd', 'abbbkbd', 'abbkkbd', 'abbkbbd', 'abbkbbd', 'bbbbbbd', '.ddddd.'], { a: A[1], b: A[2], d: A[4], k: INK }, x - 3, y).fill(cv.rect(ax - 2, ay - 1, ax - 1, ay + 1), INK).px('ffffff', [ax - 2, ay - 1]);
});
// a gold ring through both nostrils, polished daily
def('extra', 'nosering', { words: 'nose ring, bull ring, septum ring, nose piercing, septum piercing, pierced nose, piercing', tags: 'street animal strong music', ramp: 'gold', flat: true }, k => {
  const { at, A, t } = k, q = k.cv.part(), n = noseOf(k), b = n && n.box(), [nx, ny] = at.nose, s = rnd(.8 * sin(TAU * t)), x = b ? rnd(b[0] + (b[2] - b[0]) * .45) : nx + 3, y = b ? b[3] : ny + 4; return q.stamp(['a...b', 'a...b', 'w...c', '.abc.'], { a: A[1], b: A[2], c: A[3], w: 'ffffff' }, x - 2, y).cut(k.cv.rect(x - 2, y + 4, x - 2, y + 4)).px(s > 0 ? 'ffffff' : A[1], [x, y + 3]);
});
// behind the ear, bright because why hide it, with a star stuck on
def('extra', 'hearingaid', { words: 'hearing aid, hearing aids, cochlear implant, ear piece, earpiece', tags: 'science old young city', ramp: 'blue', flat: true }, k => {
  const { at, A, i } = k, q = k.cv.part(), [ax, ay] = at.ear; return q.stamp(['..ccc..', '.c.aabb', 'c..abbb', 'c..abbb', 'c..abbb', '.c.abbd', 'aab.bd.', 'abb....', 'bbd....'], { a: A[1], b: A[2], c: 'ffffff', d: A[3] }, ax - 5, ay - 5).px('fbff86', [ax, ay - 3], [ax + 1, ay - 3], [ax, ay - 2]).px(i % 24 < 12 ? 'cddf6c' : '239063', [ax, ay]);
});
// one cup, a boom and a red light: on air
def('extra', 'headset', { words: 'headset, headset with microphone, gaming headset, headset mic, mic headset, call center headset, call centre headset, pilot headset', tags: 'machine music space work sky', ramp: 'black', ramp2: 'mint', flat: true }, k => {
  const { cv, at, A, B, i, hx, hy } = k, q = cv.part(), [ax, ay] = at.ear, [mx, my] = at.mouth; const o = cv.rect(ax - 1, hy - 10, ax + 2, ay); q.fill(o, A[2]).on(o.lit(), A[1]).on(o.dim(), A[3]); q.fill(curve(k, [ax, ay + 4], [hx + 4, hy + 9], [mx + 1, my + 5]), A[1]).fill(curve(k, [ax, ay + 5], [hx + 4, hy + 10], [mx + 1, my + 6]), A[3]); const f = cv.ell(mx - 1, my + 4, 2.8, 2.2); q.fill(f, A[2]).on(f.lit(), A[1]).on(f.dim(), A[4]).px(i % 24 < 16 ? 'e83b3b' : '6e2727', [mx + 2, my + 4]); const e = cv.ell(ax + 1, ay + 1, 5, 5.6); volume(q, e, A, 4); const r = cv.ell(ax + 1, ay + 1, 3, 3.5); q.fill(r.edge(), i % 24 < 12 ? B[2] : B[3]).px('ffffff', [ax - 1, ay - 2]); void hx; return q;
});
// novelty glasses, plastic nose, brows that jump and somebody else's moustache
def('extra', 'disguise', { words: 'disguise, fake nose, nose and glasses, funny glasses, joke glasses, fake moustache, fake mustache, false nose, in disguise', tags: 'mischief stage circus party', ramp: 'black' }, k => {
  const { cv, at, A, hx, hy, t } = k, q = cv.part(), [ex, ey] = at.eye, j = rnd(1.4 * beat(t, .3, .42) + 1.4 * beat(t, .46, .58)), mo = cv.poly(smooth([[hx - 9, hy + 3], [hx - 3, hy + 2], [hx + 3, hy + 4], [hx + 6, hy + 8], [hx, hy + 8], [hx - 6, hy + 7], [hx - 10, hy + 8], [hx - 16, hy + 9], [hx - 14, hy + 5], [hx - 9, hy + 3]], 4)); q.fill(mo, A[2]).on(mo.lit(), A[1]).on(mo.dim(), A[3]); etch(q, line(k, [hx - 6, hy + 4], [hx - 7, hy + 7])); q.on(line(k, [hx - 3, hy + 3], [hx + 1, hy + 7]).or(line(k, [hx - 10, hy + 4], [hx - 13, hy + 8])), A[3]);
  const no = cv.poly(smooth([[hx - 9, hy - 4], [hx - 6, hy], [hx - 6, hy + 4], [hx - 11, hy + 6], [hx - 17, hy + 5], [hx - 20, hy + 2], [hx - 17, hy - 1], [hx - 12, hy - 3], [hx - 9, hy - 4]], 4)); volume(q, no, 'peach', 4); q.on(no.dim(), 'cf657f').px('ffffff', [hx - 17, hy], [hx - 16, hy], [hx - 17, hy + 1]).px('a24b6f', [hx - 13, hy + 5], [hx - 9, hy + 5]);
  const n = cv.ell(ex + 3.5, ey + 2, 6.8, 6).edge(), f = cv.ell(ex - 8.5, ey + 2, 4.4, 5.6).edge().sub(no); q.fill(n.or(f), A[3]).fill(n.or(f).where((x, y) => y < ey - 1), A[2]).fill(line(k, [ex + 10, ey + 1], [ex + 15, ey]), A[3]); for (const [x, w] of [[ex - 1, 11], [ex - 13, 7]]) { const b = cv.poly(smooth([[x, ey - 3 - j], [x + w * .4, ey - 6 - j], [x + w, ey - 5 - j], [x + w, ey - 2 - j], [x + w * .5, ey - 3 - j], [x, ey - 1 - j], [x, ey - 3 - j]], 3)); q.fill(b, A[3]).on(b.lit(), A[1]); } return q;
});
// it has chosen the nose, and both of them are holding very still
def('extra', 'nosebutterfly', { words: 'butterfly on the nose, butterfly on nose, butterfly on the face', tags: 'nature garden spring cute', ramp: 'orange', flat: true }, k => {
  const { cv, at, A, t, i } = k, q = cv.part(), [nx, ny] = at.nose, x = nx + 1, y = ny - 1, w = [1, .75, .3, .6][((i >> 1) % 12) < 4 ? (i >> 1) % 4 : 0]; for (const [d, r1, r2] of [[1, A[1], A[2]], [-1, A[2], A[3]]]) { const m = cv.poly(smooth([[x, y - 1], [x + d * 3 * w, y - 8], [x + d * 7.5 * w, y - 9], [x + d * 7 * w, y - 4], [x + d * 5 * w, y - 3], [x + d * 5.5 * w, y + 1], [x + d * 2.4 * w, y + 2], [x, y - 1]], 4)); q.fill(m, r2).on(m.erode(), r1).on(m.edge().where((X, Y) => Y < y - 5 || abs(X - x) > 5 * w), INK).px('ffffff', [x + d * 6 * w, y - 7], [x + d * 4 * w, y - 1]); } q.fill(line(k, [x, y - 5], [x, y + 2]), INK).px(INK, [x - 1, y - 6], [x - 2, y - 7], [x + 1, y - 6], [x + 1, y - 7]); void t; return q;
});
// a big one for the gate, a small one for the cupboard nobody may open
def('hang', 'keys', { words: 'ring of keys, keys, key ring, keyring, bunch of keys, jailer keys, key', tags: 'shop royal night city', ramp: 'brass' }, k => {
  const { x, y, A } = k, q = k.cv.part(), s = rnd(k.swing); q.stamp(['.aaa', 'a..b', '.aab', '..b.', '..c.', '.cb.', '..c.', '.cc.'], { a: 'c7dcd0', b: '9babb2', c: '7f708a' }, x + 1 - s, y + 1); q.stamp(['.aaaa..', 'aabbbc.', 'ab..bc.', 'aabbbc.', '.bbcc..', '..bc...', '..bc...', 'bbbc...', '..bc...', 'bbbc...'], { a: A[1], b: A[2], c: A[3] }, x - 5 - s, y + 1); return q.fill(k.cv.cap([x - 2, y], [x + 3, y], 1), A[4]).fill(line(k, [x - 2, y - 1], [x + 3, y - 1]), A[1]);
});
// forty feet of it, and a frayed end
def('hang', 'ropecoil', { words: 'coil of rope, coiled rope, rope, lasso on the belt, climbing rope, ropes', tags: 'adventure mountain sea west', ramp: 'sand' }, k => {
  const { cv, x, y, A, D } = k, q = cv.part(), m = cv.ell(x, y + 4.5, 4.6, 5).sub(cv.ell(x, y + 4.5, 1.6, 2.2)); q.fill(m, A[2]).on(m.where((X, Y) => (X + Y * 2) % 4 === 0), A[3]).on(m.lit(), A[1]).on(m.dim(), A[4]); for (const r of [3]) q.on(cv.ell(x, y + 4.5, r, r + .6).edge(), A[4]); q.fill(cv.rect(x - 1, y - 1, x + 1, y + 1), D[2]).px(D[1], [x - 1, y - 1]).px(D[3], [x + 1, y + 1]); return q.fill(line(k, [x + 3, y + 8], [x + 4 - k.swing, y + 11]), A[1]).px(A[2], [x + 5 - k.swing, y + 11]);
});
// it bubbles, whether or not anybody is stirring
def('hang', 'potion', { words: 'potion bottle, potion, vial, flask of potion, magic potion, elixir, potions, poison bottle', tags: 'magic science fantasy', ramp: 'toxic' }, k => {
  const { cv, x, y, A, t } = k, q = cv.part(), m = cv.rows(x, y + 3, [3, 5, 7, 9, 10, 10, 8]); q.fill(cv.rect(x - 1, y, x + 1, y + 1), 'e6904e').px('9e4539', [x + 1, y], [x + 1, y + 1]).fill(cv.rect(x - 2, y + 2, x + 2, y + 2), 'ffffff').px('9babb2', [x + 2, y + 2]); q.fill(m, 'c7dcd0').on(m.erode().where((X, Y) => Y > y + 4), A[2]).on(m.erode().where((X, Y) => Y === y + 5), A[1]).on(m.dim(), A[4]).on(m.dim().shift(-1, -1).and(m).where((X, Y) => Y > y + 5), A[3]).px('ffffff', [x - 2, y + 5], [x - 3, y + 6], [x - 3, y + 7]); const u = (t * 3) % 1; return q.on(cv.dots([x + 1, y + 8 - u * 3]), 'ffffff').on(cv.dots([x - 1, y + 8 - ((u + .5) % 1) * 3]), 'fbff86');
});
// for letters, mostly
def('hang', 'dagger', { words: 'small dagger, dagger, knife on the belt, sheathed dagger, knife, dirk, belt knife', tags: 'war stealth adventure viking', ramp: 'leather' }, k => {
  const { cv, A, M, D } = k, q = cv.part(), { L, P } = dangle(k, .4), s = L.poly([[1, -2.6], [1, 2.8], [8, 2], [11.5, 0], [8, -1.8]]); q.fill(s, A[2]).on(s.lit(), A[1]).on(s.dim(), A[4]).on(L.rect(8, -3, 13, 3).and(s), M[2]).on(L.rect(3, -3, 3.9, 3).and(s), A[4]).on(L.rect(5.4, -3, 6, 3).and(s), A[3]); q.fill(L.rect(-.6, -4, 1, 4), M[2]).px(M[1], P(3, 0), P(2, 0)).fill(L.rect(-5, -1.4, -.6, 1.6), D[3]).px(D[1], P(1, -2), P(1, -4)); q.fill(L.ell(-5.4, 0, 1.7), M[1]).px(M[3], P(-1, -5)).px('4d9be6', P(0, -5)); return q;
});
// sealed; the wax has a paw in it
def('hang', 'scroll', { words: 'scroll, scrolls, rolled map, map on the belt, letter, parchment', tags: 'book magic adventure wise', ramp: 'sand' }, k => {
  const { cv, x, y, D } = k, q = cv.part(), L = cv.at(x, y + 4, -.35 - k.swing * .1), P = ['ffffff', 'fdcbb0', 'fbb954', 'ab947a', '966c6c'], m = L.rect(-4.6, -2.4, 4.6, 2.6); q.fill(m, P[1]).on(L.rect(-5, 1, 5, 3).and(m), P[3]).on(L.rect(-5, -3, 5, -1.4).and(m), P[0]); for (const [u, a] of [[-5, 0], [5, 1]]) { const e = L.ell(u, 0, 1.5, 3.3); q.fill(e, P[2]).on(e.lit(), P[0]).on(e.dim(), P[4]); void a; } q.fill(L.rect(-1.3, -2.6, 1.4, 2.8), D[2]).on(L.rect(-1.3, 1, 1.4, 2.8), D[3]).px('ffffff', [x, y + 3]).fill(line(k, [x, y + 6], [x - 1 - k.swing, y + 10]), D[2]); return q;
});
// so full that the string has given up
def('hang', 'moneybag', { words: 'bag of gold, money bag, bag of coins, sack of gold, gold coins, moneybag, treasure bag', tags: 'rich luck shop pirate', ramp: 'sand', metal: 'gold' }, k => {
  const { cv, x, y, A, D, M, i } = k, q = cv.part(), m = cv.rows(x, y + 3, [5, 8, 10, 10, 10, 9, 7]); for (const [a, b] of [[-4, 0], [1, 0], [-2, -2], [0, -1]]) { const o = cv.rect(x + a, y + b, x + a + 2, y + b + 2); q.fill(o, M[2]).px(M[1], [x + a, y + b], [x + a + 1, y + b], [x + a, y + b + 1]).px(M[3], [x + a + 2, y + b + 2], [x + a + 1, y + b + 2], [x + a + 2, y + b + 1]); } volume(q, m, A, 4); q.fill(cv.rect(x - 3, y + 2, x + 3, y + 2), D[2]).px(D[3], [x + 3, y + 2]).px(D[2], [x + 4, y + 3], [x + 5, y + 4 + rnd(k.swing)]); q.stamp(['.kk', 'k.k', '.kk'], { k: A[4] }, x - 3, y + 5); const g = i % 24; if (g < 5) q.px('ffffff', [x - 2, y - 2], ...(g > 1 ? [[x - 3, y - 2], [x - 1, y - 2], [x - 2, y - 3], [x - 2, y - 1]] : [])); return q;
});
// one hammer, one screwdriver and a pencil that is never sharp
def('hang', 'toolbelt', { words: 'tool belt, toolbelt, hammer on the belt, tools, builder tools, belt with tools, handyman belt', tags: 'work craft machine', ramp: 'leather' }, k => {
  const { cv, x, y, A } = k, q = cv.part(), s = rnd(k.swing * .8); q.fill(cv.rect(x - 3 - s, y, x - 2 - s, y + 9), 'e6904e').px('9e4539', [x - 2 - s, y + 9], [x - 2 - s, y + 8]); q.stamp(['aaabbb', 'aabbbc', '.bb..c'], { a: 'ffffff', b: '9babb2', c: '625565' }, x - 6 - s, y - 3); q.fill(cv.rect(x + 1, y - 3, x + 2, y + 1), 'e83b3b').px('fca790', [x + 1, y - 3]).fill(cv.rect(x + 4, y - 2, x + 4, y + 2), 'f9c22b').px('fdcbb0', [x + 4, y - 3]); const m = cv.rows(x + 1, y + 1, [10, 10, 10, 10, 9, 8]); volume(q, m, A, 3); q.fill(cv.rect(x - 3 - s, y + 6, x - 2 - s, y + 9), 'e6904e'); q.on(cv.rect(x + 2, y + 1, x + 2, y + 6), A[4]).px('f9c22b', [x, y + 2], [x + 4, y + 2]); return q;
});
// dented on the side that stopped the arrow
def('hang', 'canteen', { words: 'water flask, canteen, water bottle, flask, waterskin, hip flask', tags: 'travel desert adventure war', ramp: 'sky', metal: 'steel' }, k => {
  const { cv, x, y, A, M } = k, q = cv.part(), m = cv.ell(x, y + 6, 5, 4.8); q.fill(curve(k, [x - 5, y + 4], [x - 4, y - 1], [x + 1, y - 2], [x + 5, y], [x + 5, y + 4]), 'cd683d'); q.fill(m, A[3]).on(cv.ell(x - .6, y + 5.4, 4.6, 4.4).and(m), A[2]).on(m.lit(), A[1]).on(m.dim(), A[4]); q.on(cv.ell(x, y + 6, 3).edge(), A[4]).stamp(['.w.', 'www', 'wwb', '.b.'], { w: 'ffffff', b: '8fd3ff' }, x - 1, y + 4); q.fill(cv.rect(x - 1, y - 1, x + 1, y + 1), M[2]).px(M[0], [x - 1, y - 1], [x - 1, y]).px(M[4], [x + 1, y + 1]); return q.px('ffffff', [x - 3, y + 4], [x - 3, y + 5]);
});
// always comes up six
def('hang', 'dice', { words: 'dice, pair of dice, die, lucky dice, fuzzy dice', tags: 'luck mischief west party', ramp: 'white' }, k => {
  const { cv, x, y, A, D } = k, q = cv.part(), s = rnd(k.swing * 1.2); q.fill(line(k, [x, y - 1], [x - 3 - s, y + 1]).or(line(k, [x, y - 1], [x + 3 - s, y + 3])), D[2]); const die = (a, b, R, K, p) => { q.fill(cv.rect(a, b, a + 5, b + 5), R[2]).fill(cv.rect(a, b, a + 4, b + 4), R[1]).px(R[3], [a + 5, b + 5], [a, b + 5], [a + 5, b]); for (const [u, v] of p) q.px(K, [a + u, b + v]); }; die(x + 0 - s, y + 4, D, 'ffffff', [[1, 1], [3, 3]]); die(x - 6 - s, y + 1, A, INK, [[1, 0], [1, 2], [1, 4], [3, 0], [3, 2], [3, 4]]); return q;
});
// soft, and luckier for you than for the rabbit; it is a fake one
def('hang', 'luckycharm', { words: 'lucky charm, rabbit foot, lucky rabbit foot, charm, good luck charm, rabbits foot', tags: 'luck cute wild', ramp: 'mint' }, k => {
  const { cv, x, y, A, M } = k, q = cv.part(), s = rnd(k.swing), m = cv.poly(smooth([[x - 1, y + 2], [x + 3, y + 2], [x + 4 - s, y + 7], [x + 2 - s, y + 11], [x - 4 - s, y + 11], [x - 6 - s, y + 9], [x - 4 - s, y + 7], [x - 2, y + 6], [x - 1, y + 2]], 4)); volume(q, m, A, 3); q.on(cv.dots([x - 5 - s, y + 9], [x - 5 - s, y + 10], [x - 3 - s, y + 9], [x - 3 - s, y + 10]).and(m), A[4]).px('ffffff', [x, y + 4], [x, y + 5]); return q.fill(cv.rect(x - 2, y, x + 3, y + 2), M[2]).fill(cv.rect(x - 2, y, x + 2, y), M[1]).fill(cv.rect(x - 1, y + 2, x + 3, y + 2), M[3]);
});
// it rings a little on every step
def('hang', 'handbell', { words: 'little bell, bell on the belt, bell, small bell, jingle bell', tags: 'music holy farm animal', ramp: 'gold' }, k => {
  const { cv, A, D } = k, q = cv.part(), { L, P } = dangle(k, k.swing * .15), m = L.poly([[1.6, -1.6], [1.6, 1.6], [5, 3.2], [7.4, 4], [8.4, 5.2], [8.4, -5.2], [7.4, -4], [5, -3.2]]); q.fill(L.ell(10 - 1, k.swing * 1.6, 1.6), A[4]); volume(q, m, A, 4); q.on(L.rect(6.6, -6, 7.4, 6).and(m), A[3]).px('ffffff', P(-2, 4), P(-2, 5)); return q.fill(L.rect(-1, -1.4, 1.6, 1.4), D[2]).px(D[1], P(-1, 0));
});
// small, polite, and it has been there longer than the belt
def('hang', 'beltskull', { words: 'skull, skull on the belt, little skull, tiny skull, bird skull', tags: 'pirate undead spooky viking', ramp: 'bone' }, k => {
  const { cv, x, y, A, i } = k, q = cv.part(), g = i % 24 < 20; q.fill(cv.rect(x, y - 1, x, y), '9e4539'); q.stamp(['..aaaab..', '.aaaaaab.', 'aaaaaaabc', 'akkaakkbc', 'akgaakgbc', 'aaakaabbc', '.aaaabbc.', '.akaakbc.', '..aaabc..'], { a: A[1], b: A[2], c: A[3], k: INK, g: g ? 'e83b3b' : INK }, x - 4, y); return q;
});
// too many good bits to leave at home
def('hang', 'chainedbook', { words: 'book on a chain, chained book, little book, book on the belt, spell book, prayer book, notebook', tags: 'book wise magic holy school', ramp: 'wine', metal: 'gold' }, k => {
  const { cv, A, M, x, y } = k, q = cv.part(), { L } = dangle(k, .12), m = L.rect(2, -4, 11, 4.4); q.fill(line(k, [x, y - 1], L.p(2, 1)), M[2]).px(M[4], [x, y]); q.fill(m, A[2]).on(m.lit(), A[1]).on(m.dim(), A[4]).fill(L.rect(3, -5, 10.4, -3.8), 'fdcbb0').fill(L.rect(10.4, -4.6, 11.2, 3.6), 'ab947a').on(L.rect(2, 3, 11, 4.4), A[4]); const [cx, cy] = L.p(6.4, .4); q.px(M[1], [cx, cy - 1], [cx - 1, cy], [cx, cy], [cx + 1, cy], [cx, cy + 1]).px(M[2], L.p(3, 2.6), L.p(9.6, 2.6)); void cv; return q;
});
// ten to four, as always
def('hang', 'pocketwatch', { words: 'pocket watch, watch on a chain, fob watch, pocketwatch, clock on the belt, gold watch', tags: 'gentleman steam travel old', ramp: 'gold' }, k => {
  const { cv, x, y, A, i } = k, q = cv.part(), s = k.swing * 1.4, cx = x - s, cy = y + 6; curve(k, [x + 5, y - 1], [x + 2, y + 1], [cx, cy - 5]).each((X, Y) => q.px((X + Y) % 2 ? A[2] : A[3], [X, Y])); const o = cv.ell(cx, cy, 4.4), f = cv.ell(cx, cy, 2.9); q.fill(cv.rect(cx - 1, cy - 6, cx + 1, cy - 5), A[2]).fill(o, A[2]).on(o.lit(), A[1]).on(o.dim(), A[3]).fill(f, 'ffffff').on(f.dim(), 'c7dcd0').px(INK, [cx, cy], [cx, cy - 1], [cx, cy - 2]); const a = floor(i / 6) % 4 * PI / 2; return q.px('e83b3b', [cx + rnd(cos(a) * 1.6), cy + rnd(sin(a) * 1.6)]);
});
// one from every bird that let them: a long white one, a blue and a red
def('hang', 'featherbundle', { words: 'feathers on the belt, feather bundle, bundle of feathers, feathers, feather charm', tags: 'wild bird nature magic', ramp: 'white', ramp2: 'blue' }, k => {
  const { cv, x, y, A, B, D } = k, q = cv.part(), s = k.swing; for (const [a, l, R] of [[-.75, 9, D], [.8, 10, B], [.05, 11.5, A]]) { const L = cv.at(x, y, PI / 2 + a - s * .2), m = L.blob([[1, 0], [4, -2.6], [l - 3, -2.4], [l, 0], [l - 3, 2.4], [4, 2.4]]), p = cv.part(); p.fill(m, R[2]).on(m.where((X, Y) => L.uv(X, Y)[1] > .3), R[1]).on(L.rect(l - 2.6, -4, l + 2, 4).and(m), R[4]).on(L.curve([[1, 0], [l - 3, 0]]).and(m), R[3]); q.lay(p, 'lrd'); } return q.fill(cv.rect(x - 2, y - 1, x + 2, y + 1), '9e4539').fill(cv.rect(x - 2, y - 1, x, y - 1), 'e6904e').px('fbff86', [x, y]);
});
// no bigger than a pear, and somebody still trims the wick
def('hang', 'tinylantern', { words: 'tiny lantern, small lantern, lantern on the belt, belt lantern, little lamp', tags: 'night cave travel', ramp: 'black' }, k => {
  const { cv, A, i } = k, q = cv.part(), { L, P } = dangle(k), f = (i >> 2) % 3; q.fill(L.ell(0, 0, 2).edge(), A[1]); const g = L.rect(3, -3, 9, 3.2); q.fill(g, 'f79617').on(L.rect(4 - f * .4, -1.6, 9, 1.8), 'f9c22b').on(L.rect(5 + f * .3, -.8, 9, 1), 'fbff86').px('ffffff', P(0, 8)); q.fill(L.poly([[1.4, -1.6], [1.4, 1.8], [3.4, 4], [3.4, -3.8]]), A[2]).on(L.rect(1, .4, 3.4, 5), A[1]).fill(L.rect(9, -3.8, 10.6, 4), A[2]).on(L.rect(9, 1, 9.8, 4), A[1]).fill(L.rect(3, -3.6, 9, -2.8).or(L.rect(3, 3, 9, 3.8)), A[3]); return q;
});
// channel four, mostly weather
def('hang', 'walkietalkie', { words: 'walkie-talkie, walkie talkie, two way radio, radio, handheld radio', tags: 'work city machine war', ramp: 'yellow' }, k => {
  const { cv, x, y, A, i, t } = k, q = cv.part(); q.fill(cv.rect(x - 4, y - 6, x - 3, y + 1), INK).px('625565', [x - 4, y - 5], [x - 4, y - 4], [x - 4, y - 3]).px('e83b3b', [x - 4, y - 6], [x - 3, y - 6]); const m = cv.rect(x - 5, y + 1, x + 2, y + 10); q.fill(m, A[2]).on(m.lit(), A[1]).on(m.dim(), A[4]).fill(cv.rect(x - 3, y + 2, x + 1, y + 4), '165a4c').px('91db69', [x - 3, y + 3], [x - 1, y + 3], [x, y + 2]); for (const v of [6, 8]) q.on(cv.rect(x - 3, y + v, x, y + v), INK); q.on(cv.rect(x - 5, y + 5, x + 2, y + 5), A[3]); if (t > .4 && t < .7 && i % 4 < 2) q.px('ffffff', [x - 7, y - 6], [x - 8, y - 5], [x - 8, y - 7], [x - 1, y - 6], [x, y - 5], [x, y - 7]); return q;
});
// paper and bamboo with a wave painted on, never quite shut
def('hang', 'foldingfan', { words: 'folding fan, fan, paper fan, hand fan, fan on the belt', tags: 'elegant hot stage art', ramp: 'rose' }, k => {
  const { cv, x, y, A } = k, q = cv.part(), L = cv.at(x + 3, y - 1, PI / 2 + .5 - k.swing * .15), m = cv.where((X, Y) => { const [u, v] = L.uv(X, Y), r = hypot(u, v), a = Math.atan2(v, u); return r < 11 && r > 4.4 && abs(a) < .62; }, x - 12, y - 2, x + 12, y + 14); for (const a of [-.58, -.2, .2, .58]) q.fill(cv.curve([L.p(0, 0), L.p(cos(a) * 5, sin(a) * 5)]), '9e4539'); q.fill(m, A[2]).on(m.where((X, Y) => { const [u, v] = L.uv(X, Y); return ((Math.atan2(v, u) + 2) * 5 | 0) % 2 === 0; }), A[1]).on(m.where((X, Y) => { const [u, v] = L.uv(X, Y); return hypot(u, v) > 9.6; }), 'ffffff').on(m.where((X, Y) => { const [u, v] = L.uv(X, Y); return abs(hypot(u, v) - 7) < .6; }), A[3]); return q.px('f9c22b', [x + 3, y - 1]);
});
// two bracelets, one key, and the key is at home
def('hang', 'handcuffs', { words: 'handcuffs, cuffs, manacles, shackles', tags: 'city night work', ramp: 'steel' }, k => {
  const { cv, x, y, A } = k, q = cv.part(), s = k.swing; for (const [a, b, r] of [[x + 3 - s, y + 7, 3.2], [x - 2 - s * .6, y + 4, 3.4]]) { const m = cv.ell(a, b, r).sub(cv.ell(a, b, r - 1.6)); q.fill(m, A[2]).on(m.lit(), A[0]).on(m.dim(), A[4]).fill(cv.rect(a - 1, b - r - .4, a + 1, b - r + 1), A[3]).px(A[1], [a - 1, b - r]); } return q.px(A[4], [x + 1, y + 5], [x, y + 1]);
});
// bright iron, worn the right way up so the luck stays in
def('hang', 'horseshoe', { words: 'horseshoe, lucky horseshoe, horse shoe', tags: 'luck west farm animal', ramp: 'steel' }, k => {
  const { cv, x, y, A } = k, q = cv.part(), s = k.swing, o = cv.poly(smooth([[x - 5, y + 1], [x - 5 - s, y + 6], [x - 2 - s, y + 10], [x + 2 - s, y + 10], [x + 5 - s, y + 6], [x + 5, y + 1], [x + 2, y + 1], [x + 2 - s * .5, y + 5], [x - s, y + 7], [x - 2 - s * .5, y + 5], [x - 2, y + 1], [x - 5, y + 1]], 4)); q.fill(o, A[2]).on(o.lit(), A[0]).on(o.dim(), A[3]).on(cv.dots([x - 4, y + 3], [x - 3 - s, y + 7], [x + 3 - s, y + 7], [x + 3, y + 3]), INK); return q.fill(line(k, [x - 3, y], [x + 3, y]), 'e83b3b').px('e83b3b', [x + 4, y - 1], [x - 4, y - 1]);
});
// tonight's supper, looking surprised
def('hang', 'beltfish', { words: 'fish on a string, fish on the belt, catch of the day, fresh fish, fish', tags: 'sea water food', ramp: 'blue', ramp2: 'orange' }, k => {
  const { cv, x, y, A, B, i } = k, X = x - 5 - rnd(k.swing), f = i % 24 > 19; return cv.part().fill(curve(k, [x, y - 1], [X + 1, y + 2], [X + 1, y + 5]), 'ffffff').stamp(['...ooo...', '..aabbo..', '.aabbbb..', 'aweabbbb' + (f ? 'o' : '.') + (f ? '.' : 'o'), 'akeabcbbbo', 'pabcbcbbob', '.wwabbbb.' + (f ? 'b' : 'o'), '..wwwwb.b' + (f ? '.' : 'b'), '....d....'], { a: A[1], b: A[2], c: A[3], w: 'ffffff', e: 'ffffff', k: INK, p: 'ed8099', o: B[2], d: B[3] }, X, y + 1);
});
// two lodgers; they switch off when they are tired and are let out on Sundays
def('hang', 'fireflyjar', { words: 'jar of fireflies, firefly jar, jar, glass jar, jam jar, glowing jar, jar of light', tags: 'night forest nature magic', ramp: 'yellow' }, k => {
  const { cv, x, y, A, D, t } = k, q = cv.part(), m = cv.rows(x, y + 2, [6, 8, 8, 8, 8, 8, 8, 6]); q.fill(m, '165a4c').on(m.edge(), '8fd3ff').on(m.edge().where((X, Y) => X > x + 1 || Y > y + 8), '4d9be6').fill(cv.rows(x, y - 1, [7, 8, 7]), D[2]).fill(cv.rect(x - 3, y - 1, x, y - 1), D[1]).fill(cv.rect(x - 2, y + 1, x + 3, y + 1), D[3]); for (const [d, sp] of [[0, 1], [.5, 2]]) { const u = TAU * (t * sp + d), X = rnd(x + 1.6 * cos(u)), Y = rnd(y + 6 + 2 * sin(u * (sp > 1 ? 1 : 2))); if (sin(u + d * 9) > -.5) q.on(cv.rect(X - 1, Y - 1, X + 1, Y + 1).and(m.erode()), '239063').on(cv.dots([X, Y], [X + 1, Y]).and(m.erode()), A[1]); else q.on(cv.dots([X, Y]), A[4]); } return q.px('ffffff', [x - 3, y + 4], [x - 3, y + 5]);
});
// it goes to sleep at the bottom and comes home when called
def('hang', 'yoyo', { words: 'yo-yo, yoyo, yo yo', tags: 'young party retro mischief', ramp: 'red', ramp2: 'white' }, k => {
  const { cv, x, y, A, B, t, i } = k, q = cv.part(), d = rnd(5 * abs(sin(TAU * t))), X = x - rnd(k.swing), Y = y + 4 + d * .9, m = cv.ell(X, Y, 3.6), a = i * .9; q.fill(line(k, [x, y - 1], [X, Y]), 'ffffff'); q.fill(m, A[2]).on(m.lit(), A[1]).on(m.dim(), A[4]).fill(cv.ell(X, Y, 1.7), B[2]).px(B[4], [X + rnd(cos(a) * 1.4), Y + rnd(sin(a) * 1.4)]).px('ffffff', [X - 2, Y - 1], [X - 1, Y - 2]); return q;
});
// for clues, ants and splinters
def('hang', 'magnifier', { words: 'magnifying glass on the belt, magnifying glass, magnifier, looking glass on the belt', tags: 'wise science city book', ramp: 'brass' }, k => {
  const { cv, A, i } = k, q = cv.part(), { L, P } = dangle(k, -.35), g = L.ell(7, 0, 4.2), h = L.rect(-1, -1, 3.4, 1.2); q.fill(h, '7a3045').on(h.lit(), 'cd683d').fill(g, A[2]).on(g.lit(), A[1]).on(g.dim(), A[4]); const n = L.ell(7, 0, 2.7); q.fill(n, '8fd3ff').on(n.dim(), '4d9be6').px('ffffff', P(-1, 6), P(0, 5), P(-1, 5)); if (i % 24 > 18) q.px('ffffff', P(1, 8), P(0, 9)); return q;
});
// clipped short and stuck on with gum; one corner has begun to lift
def('extra', 'moustache', { words: 'moustache, mustache, stick-on moustache, stuck on moustache, pilot moustache, tidy moustache, brush moustache', tags: 'gentleman sky city retro stage', ramp: 'chocolate' }, k => {
  const { cv, at, t } = k, H = k.H, s = salon({ wind: .12, ...k }, at.mouth[0] + 8, at.mouth[1] - 5, H), q = cv.part(), u = beat(t, .5, .8) * 1.5; s.cut(q, [[[[-9, 4], [-12.6, 5], [-16, 7.4]], 4.6, { root: .95, tip: .3, shine: .35 }], [[[-11, 3.8], [-5, 4], [0, 5.4], [4, 8 - u], [6, 7.4 - u * 2]], 5.4, { root: .9, tip: .26, fat: .5, shine: .3 }]]); s.dk(q, s.line([[-10, 3], [-10, 6]]), 2); s.comb(q, [[[-7, 3], [-6, 7]], [[-3, 4], [-1, 8]]]); return q;
});
// one for everybody and one more for the cook
def('hang', 'ladle', { words: 'ladle, soup ladle, ladle on the belt, serving spoon, big spoon', tags: 'kitchen food work', ramp: 'silver', ramp2: 'orange' }, k => {
  const { x, y, A, B, t } = k, s = rnd(k.swing), q = k.cv.part().stamp(['.wa..', 'a.b..', '..b..'], { w: 'ffffff', a: A[2], b: A[3] }, x + 1, y - 1).stamp(['.....b', '.....b', '....ab', 'ssssab', 'aSSSbc', 'waabbc', 'aabbbc', '.bbcc.'], { a: A[1], b: A[2], c: A[4], w: 'ffffff', s: B[1], S: B[2] }, x - 3 - s, y + 2), u = (t * 2) % 1; return u < .6 ? q.px(B[2], [x - 4 - s, y + 7 + rnd(u * 7)]) : q;
});
// there is a letter in it, and the letter says: thirsty
def('hang', 'bottle', { words: 'bottle, rum bottle, bottle of rum, message in a bottle, glass bottle, bottle on the belt, grog', tags: 'pirate sea party old', ramp: 'green' }, k => {
  const { x, y, A } = k; return k.cv.part().stamp(['..oo...', '..oO...', '..aB...', '..aB...', '.aabB..', 'awabbB.', 'awpppB.', 'awprpB.', 'abpppD.', 'abbbBD.', '.BDDD..'], { o: 'e6904e', O: '9e4539', a: A[1], b: A[2], B: A[3], D: A[4], w: 'ffffff', p: 'fdcbb0', r: 'e83b3b' }, x - 3 - rnd(k.swing), y - 1);
});
// it points at lunch
def('hang', 'compass', { words: 'compass, compass on the belt, pocket compass, brass compass, navigator compass', tags: 'travel adventure sea pirate', ramp: 'brass' }, k => {
  const { cv, x, y, A, t } = k, q = cv.part(), X = x - rnd(k.swing), Y = y + 6, o = cv.ell(X, Y, 4.8), f = cv.ell(X, Y, 3.4), a = -.8 + .5 * sin(TAU * t) + .3 * sin(TAU * t * 3); q.fill(cv.ell(X, y, 1.6).edge(), A[1]).fill(o, A[2]).on(o.lit(), A[0]).on(o.dim(), A[4]).fill(f, 'ffffff').on(f.dim(), 'c7dcd0'); for (const [u, v] of [[0, -3], [3, 0], [0, 3], [-3, 0]]) q.px('9e4539', [X + u, Y + v]); q.on(line(k, [X, Y], [X - cos(a) * 3, Y - sin(a) * 3]), '4d65b4').on(line(k, [X, Y], [X + cos(a) * 3, Y + sin(a) * 3]), 'e83b3b'); return q.px(INK, [X, Y]);
});
// the last grain takes its time
def('hang', 'hourglass', { words: 'hourglass, sand timer, egg timer, sandglass, hour glass, sands of time', tags: 'magic old desert wise', ramp: 'wood', ramp2: 'yellow' }, k => {
  const { cv, x, y, A, B, t } = k, X = x - 4 - rnd(k.swing), q = cv.part().stamp(['.aaaaaab.', 'cccccccc.', '.gw..gg..', '.gw..gg..', '..gw.g...', '...gg....', '..gw.g...', '.gw..gg..', '.gw..gg..', '.aaaaaab.', 'cccccccc.'].map(r => r.slice(0, 8).replace('gw..gg', 'gwffgh').replace('gw.g', 'gwfh')), { a: A[1], b: A[2], c: A[3], g: '8fd3ff', h: '4d9be6', w: 'ffffff', f: '323353' }, X, y), n = Math.floor(t * 4); if (n < 2) q.on(cv.rect(X + 3, y + 3, X + 4, y + 3), B[2]); if (n < 3) q.on(cv.rect(X + 3, y + 4, X + 4, y + 4), B[2]); q.px(B[1], [X + 3, y + 5 + Math.floor(t * 12) % 3]).on(cv.rect(X + 2, y + 8, X + 4, y + 8), B[2]); if (n > 1) q.on(cv.rect(X + 3, y + 7, X + 4, y + 7), B[2]).px(B[1], [X + 3, y + 7]); return q;
});
// no window in the street has forgotten it
def('hang', 'slingshot', { words: 'slingshot, catapult, sling shot, pea shooter', tags: 'young mischief forest street', ramp: 'orange', ramp2: 'yellow' }, k => {
  const { x, y, A, B } = k, s = rnd(k.swing * .8); return k.cv.part().stamp(['Bb.....Bb', 'ab.....ab', 'abr...rab', '.abr.rab.', '.abggGbc.', '..aagGc..', '...wwc...', '...abc...', '...wwc...', '....c....'], { a: A[1], b: A[2], c: A[4], r: B[2], B: B[1], g: 'c7dcd0', G: '7f708a', w: 'ffffff' }, x - 4 - s, y + 1);
});
// enamel, chipped on the rim by a bear
def('hang', 'tinmug', { words: 'tin mug, tin cup, enamel mug, camping mug, mug on the belt, cup on the belt, mug, cup', tags: 'travel adventure mountain poor', ramp: 'blue' }, k => {
  const { x, y, A } = k, s = rnd(k.swing); return k.cv.part().stamp(['...cc...', '...c....', 'wwwwwwww', 'aabbbbbk', 'awbbwbcb.', 'aabbbbcab', 'abwbbwc.b', 'aabbbbc.b', 'awbbwbcbb', 'aabbbbcc.', '.cccccc..'], { a: A[1], b: A[2], c: A[4], w: 'ffffff', k: INK }, x - 5 - s, y - 1);
});
// pulled this morning, still arguing about who is longest
def('hang', 'carrots', { words: 'bunch of carrots, carrots, carrot, carrots on the belt, vegetables on the belt, vegetables', tags: 'farm garden food spring', ramp: 'orange', ramp2: 'green' }, k => {
  const { x, y, A, B } = k, s = rnd(k.swing); return k.cv.part().stamp(['.g..Gg.g.', 'gGgGgGgG.', '.gGggGgG.', '..eeeee..', '.aboabcab', '.abcabcac', '.bbcaocbc', '..aoabcc.', '..bcbbc..', '..bc.bc..', '...c.c...', '.....c...'], { g: B[1], G: B[3], e: 'fdcbb0', a: A[1], b: A[2], c: A[3], o: A[4] }, x - 4 - s, y - 2);
});
// side A is whales. Side B is more whales
def('hang', 'cassette', { words: 'cassette player, tape player, personal stereo, walkman, music player, cassette, portable cassette player', tags: 'music retro young city', ramp: 'yellow', ramp2: 'aqua' }, k => {
  const { x, y, A, B, i } = k, s = rnd(k.swing), a = (i >> 1) % 2; return k.cv.part().stamp(['.r.kk.k..', 'aaaaaaab.', 'abbbbbbc.', 'afffffwc.', 'afwfffwc.', a ? 'aowfoffc.' : 'afofwofc.', a ? 'aofffoFc.' : 'afofofFc.', 'afffffFc.', 'aBBBBBBc.', 'abDDDDbc.', '.cccccc..'].map(r => r), { r: 'e83b3b', k: INK, a: A[1], b: A[2], c: A[4], f: '323353', F: '484a77', w: '8fd3ff', o: 'ffffff', B: B[2], D: B[4] }, x - 4 - s, y - 1);
});
// empty. It is always somebody else who emptied it
def('hang', 'drinkinghorn', { words: 'drinking horn, horn on the belt, viking horn, mead horn, ale horn, horn cup, hunting horn', tags: 'viking medieval party cold', ramp: 'bone', metal: 'gold' }, k => {
  const { x, y, A, M, D } = k, s = rnd(k.swing); return k.cv.part().stamp(['....r...r', '.MMMr..r.', 'MmmmN.r..', 'awaabcr..', 'waabbc...', 'aabbcr...', '.aabbcr..', '.dabbbcMm', '..daabcMN', '...ddccN.'], { M: M[1], m: M[2], N: M[4], a: A[1], b: A[2], c: A[4], d: A[3], w: 'ffffff', r: D[3] }, x - 5 - s, y);
});
// has been everywhere, and been dropped in most of it
def('hang', 'teddy', { words: 'teddy bear, teddy, teddy on the belt, little teddy, stuffed bear, cuddly toy, soft toy, plush bear', tags: 'cute young cosy home', ramp: 'sand', ramp2: 'red' }, k => {
  const { x, y, A, B, t } = k, s = rnd(k.swing * 1.3), w = t > .5 && t < .7; return k.cv.part().stamp(['ab...bc.', 'aabbbbc.', 'akbbkbc.', 'abwwbbc.', 'bwkkwbc.', '.bwwbcB.', w ? 'aBBBBBc.' : '.BBBBBc.', w ? '.abpbbcc' : 'aabpbbcc', w ? '..bbpbcc' : 'a.bbpbcc', '.abbbbc.', '.aac.bbc', '.bc..bc.'], { a: A[1], b: A[2], c: A[4], k: INK, w: 'ffffff', B: B[2], p: '4d9be6' }, x - 4 - s, y - 1);
});
// wrapped from chin to crown, eyes out of a slit, and a loose end that will not lie down
def('extra', 'bandages', { words: 'bandages, bandaged face, bandaged head, mummy wraps, mummy bandages, wrapped in bandages, face wraps', tags: 'undead spooky desert war', ramp: 'bone' }, k => {
  const { cv, at, A, hx, hy, t } = k, q = cv.part(), [ex, ey] = at.eye, w = sin(TAU * t) * 1.4, end = cv.path(smooth([[hx + 12, hy + 5], [hx + 18, hy + 5 + w], [hx + 23, hy + 9 - w], [hx + 27, hy + 8 + w]], 6), 1.8, 1.3); q.fill(end, A[2]).on(end.lit(), A[1]).on(end.dim(), A[3]).px(A[3], [hx + 28, hy + 10 + w], [hx + 26, hy + 11 + w]);
  const slit = cv.poly([[ex - 14, ey - 1], [ex + 8, ey - 1], [ex + 11, ey + 1], [ex + 9, ey + 5], [ex - 3, ey + 5], [ex - 8, ey + 4], [ex - 14, ey + 4]]), m = at.q.m.sub(slit).where((x, y) => y > hy - 11); volume(q, m, A, 6); const u = (x, y) => y + (y < ey ? .22 : y > hy + 3 ? -.16 : .2) * (x - hx), b = m.where((x, y) => ((rnd(u(x, y)) % 4) + 4) % 4 === 0); q.on(b, A[3]).on(b.shift(0, 1).and(m).where((x, y) => x < hx + 2), A[0]).on(b.where(x => x > hx + 6), A[4]);
  q.on(slit.dilate().sub(slit).where((x, y) => y < ey), A[4]); etch(q, curve(k, [hx + 6, hy - 9], [hx + 4, hy + 1], [hx + 7, hy + 9]).and(m)); return q.px('9e4539', [hx + 3, hy + 5], [hx + 4, hy + 5], [hx + 4, hy + 6]);
});
void [R, floor, hypot, gloss, turn, tuft, puff, wood, text, darker, strands, clamp, wing, glyph, chain, ramp, hexOf, paint, wipe, mouthBox];
