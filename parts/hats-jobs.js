// Hats people wear to work, and a few they wear to get away from it.
import { def, volume, band, ribbon, gloss, brim, seam, stitch, rivets, patch, etch, lift, smooth, strands, glyph, text, tuft, darker, rnd, sin, cos, PI, TAU, max, min, abs, sign, floor, hypot, turn, beat, ramp, glass, rope, coil } from './kit.js';

// ---------- shared shapes
const WHITE = ramp('white'), WOOD = ramp('wood'), BLACK = ramp('black'), BREAD = ['fbff86', 'fbb954', 'e6904e', 'cd683d', '9e4539'];
/** Option for volume(): more light, for clean white cloth. */
const CLEAN = { cut: [1.05, .66, .3, .05] };
/** The dark inside of a hat, behind the head: seen when the hat jumps. */
const inside = (k, w = 30, col = '2e222f') => k.cv.part().fill(k.cv.ell(k.x, k.y - 1, w / 2, 3.4), col);
/** A new part with a shaded shape already on it. */
const shape = (cv, m, rp, r = 4, o) => volume(cv.part(), m, rp, r, o);
/** Rounded outline: the first point is repeated for you. */
const blob = (cv, pts, n = 5) => cv.poly(smooth([...pts, pts[0]], n));
/** Puffy cloth: balls laid from the back to the front, each throwing a shadow to the right. */
const lobes = (q, list, rp, r = 8) => { for (const [x, y, a, b, rot] of list) q.lay(shape(q.cv, q.cv.ell(x, y, a, b, rot || 0), rp, r), 'rd'); return q; };
/** The stiff peak of a cap, pointing left. len: how far it sticks out of the crown. */
function peak(k, q, rp, { len = 11, rise = 5, to = 6, shine = true, tip = 1.4 } = {}) {
  const { cv, x, y } = k, m = blob(cv, [[x + to, y - 2], [x - 4, y - 2 - rise * .4], [x - 15, y - 1 - rise], [x - 15 - len * .6, y - rise * .8], [x - 15 - len, y - rise * .15], [x - 14 - len * .85, y + tip], [x - 16, y + .6], [x - 6, y + .4]], 5), p = shape(cv, m, rp, 3);
  p.on(m.where((X, Y) => !m.get(X, Y + 1)), rp[4]).on(m.where((X, Y) => m.get(X, Y + 1) && !m.get(X, Y + 2) && X > x - 13), rp[3]); if (shine) p.on(cv.curve([[x - 13 - len * .55, y - rise * .5], [x - 13, y - rise * .72]]).and(m), 'ffffff'); q.lay(p, 'd'); return m;
}
/** The wearer's own hair, for things that leave the top of the head bare. */
function scalp(k, q) {
  const { cv, x, y, H } = k, m = blob(cv, [[x - 15, y + 1], [x - 14, y - 6], [x - 7, y - 11], [x + 3, y - 12], [x + 12, y - 7], [x + 16, y + 2], [x + 15, y + 7], [x + 11, y + 2], [x + 4, y - 2], [x - 5, y], [x - 10, y - 2]]); volume(q, m, H, 6);
  strands(q, [[[x - 9, y - 4], [x - 1, y - 7], [x + 9, y - 2]], [[x - 4, y - 9], [x + 5, y - 8], [x + 12, y - 1]]]); strands(q, [[[x - 11, y - 5], [x - 4, y - 9]]], false); return m;
}

// ---------- kitchen
// the pot boiled over: a splash of tomato on the pleats, and the spoon he was looking for
def('hat', 'chef', { words: "chef's hat, chef hat, chefs hat, chef's toque, cook's hat, cook hat, cooking hat, kitchen hat", tags: 'food kitchen craft', ramp: 'white' }, k => {
  const { cv, x, y, A, D } = k, q = cv.part(), s = k.swing * 1.5;
  lobes(q, [[x + 13 + s, y - 24, 9, 8], [x + 4 + s, y - 33, 10, 8], [x - 8 + s, y - 32, 9, 8], [x + 7 + s, y - 22, 9, 9], [x - 14 + s * .6, y - 24, 7, 8]], A, 7);
  const m = cv.poly(smooth([[x - 14, y - 6], [x - 16, y - 16], [x - 18 + s * .5, y - 25], [x - 11 + s, y - 31], [x + s, y - 32], [x + 9 + s, y - 27], [x + 13 + s * .5, y - 18], [x + 14, y - 6], [x - 14, y - 6]], 5)), p = shape(cv, m, A, 9, CLEAN);
  for (const [a, b, c2] of [[-10, -14, -16], [-4, -5, -6], [2, 5, 6], [8, 12, 15]]) seam(p, [[x + a, y - 8], [x + b * .9, y - 17], [x + c2 * .8 + s, y - 26]]); q.lay(p, 'r');
  // spoon, with a taste still on it
  const L = cv.at(x + 12, y - 5, -1.05), h = L.cap([0, 0], [22, 0], 1.2), w = L.ell(26, 0, 5, 3.6); q.fill(h, WOOD[2]).on(h.lit(), WOOD[1]).on(h.dim(), WOOD[3]); volume(q, w, WOOD, 3); q.on(L.ell(26.6, 0, 3.4, 2.1), WOOD[4]).on(L.ell(25.6, .3, 2.2, 1.4), 'e83b3b');
  const c = cv.rows(x, y - 10, [29, 30, 31, 31, 31, 31, 31, 31, 31, 30]), e = shape(cv, c, A, 4); etch(e, band(cv, c, y - 8, 1, 1.5)); stitch(e, [[x - 13, y - 3], [x, y - 2], [x + 14, y - 3]], D[2]); for (const X of [-9, -1, 8]) etch(e, cv.curve([[x + X, y - 6], [x + X, y - 4]])); q.lay(e, 'd');
  // the splash, with a drip that never quite falls
  const z = cv.ell(x - 7, y - 20, 4, 3.2).or(cv.ell(x - 11, y - 23, 1.4, 1.2), cv.ell(x - 3, y - 24, 1.4, 1), cv.rect(x - 9, y - 18, x - 8, y - 13), cv.ell(x - 8.5, y - 12.5, 1.3, 1.6), cv.rect(x - 5, y - 18, x - 5, y - 15)); q.on(z, 'e83b3b').on(z.dim(), 'ae2334').px('fca790', [x - 9, y - 21], [x - 8, y - 22], [x - 9, y - 13]).px('e83b3b', [x - 13, y - 18], [x, y - 20], [x + 1, y - 25]).px('91db69', [x - 6, y - 21], [x - 5, y - 20]).px('1ebc73', [x - 5, y - 21]);
  return { q, back: inside(k), top: [x - 2 + s, y - 40], front: [x - 4, y - 5], cloth: m };
});
// it is proving: the crown rises and sinks like dough. The croissant is breakfast
def('hat', 'baker', { words: "baker's hat, baker hat, baker's cap, baker cap, bakery hat, pastry hat, bread hat", tags: 'food kitchen cosy', ramp: 'wool', ramp2: 'blue' }, k => {
  const { cv, x, y, A, B, t } = k, q = cv.part(), g = rnd(1.4 + 1.4 * sin(TAU * t)), s = k.swing;
  lobes(q, [[x + 14 + s, y - 13 - g * .5, 10, 7 + g * .4], [x + 6 + s, y - 17 - g, 11, 8 + g * .5], [x - 4, y - 18 - g, 11, 8 + g * .5], [x - 14, y - 13 - g * .5, 9, 7 + g * .4], [x, y - 11, 12, 6]], A, 7);
  const m = q.m; for (const [a, b] of [[-11, -17], [-4, -6], [4, 6], [11, 16]]) { const c = cv.curve(smooth([[x + a, y - 6], [x + (a + b) / 2, y - 12], [x + b, y - 17 - g]])).and(m); etch(q, c); }
  q.on(cv.ell(x + 9, y - 19 - g, 3, 1.3).or(cv.ell(x + 14, y - 15 - g, 1.6, 1)), 'ffffff');
  const c = cv.rows(x, y - 7, [30, 31, 32, 32, 32, 32, 31]), e = shape(cv, c, B, 3); e.on(c.where((X, Y) => ((X - x) % 4 + 4) % 4 < 2 && ((Y - y) % 4 + 4) % 4 < 2), 'ffffff').on(c.where((X, Y) => ((X - x) % 4 + 4) % 4 < 2 !== ((Y - y) % 4 + 4) % 4 < 2 && X < x + 8), B[1]); q.lay(e, 'd');
  // croissant: five rolls bent round a bow
  for (const [a, r0, r1] of [[-2.95, 2.4, 2], [-.2, 2.4, 2], [-2.35, 3, 3], [-.8, 3, 3], [-1.57, 3.2, 3.8]]) { const cx = x - 9 + 8.4 * cos(a), cy = y - 6 + 6.4 * sin(a), o = cv.ell(cx, cy, r1, r0, a); q.fill(o.shift(1, 0).or(o.shift(-1, 0), o.shift(0, 1)), '9e4539'); q.lay(shape(cv, o, BREAD, 3)); }
  // an ear of wheat behind the band
  q.fill(cv.curve([[x + 13, y - 6], [x + 18, y - 17]]), 'cd683d'); for (let i = 0; i < 4; i++) { const X = rnd(x + 17 + i * 1.3), Y = y - 16 - i * 3; q.stamp(['a.b', 'aab', '.b.'], { a: 'f9c22b', b: 'e6904e' }, X - 1, Y - 1); } q.px('fbff86', [x + 21, y - 28], [x + 21, y - 29], [x + 22, y - 30]); q.on(cv.rect(x + 11, y - 7, x + 15, y - 5).and(c), B[3]);
  return { q, back: inside(k), top: [x + 1, y - 26 - g], front: [x + 4, y - 4], cloth: m };
});

// ---------- hard hats and helmets
// an old iron helmet with a carbide lamp, and a bat that thinks the brim is a cave roof
def('hat', 'miner', { words: "miner's helmet, miner helmet, miner's hat, mining helmet, helmet with a lamp, helmet with a light, head torch, headlamp, caving helmet, pit helmet", tags: 'cave work mountain machine', ramp: 'slate', metal: 'brass' }, k => {
  const { cv, x, y, A, D, M, i } = k, { q, back } = brim(cv, x + 1, y - 2, 46, 7, A, { up: 1, droop: 3 }), m = cv.rows(x + 1, y - 25, [11, 17, 21, 24, 26, 27, 29, 30, 31, 32, 32, 33, 33, 34, 34, 34, 34, 34, 34, 34, 34, 33, 32]); volume(q, m, A, 13);
  for (const [a, b] of [[-3, -6], [5, 8]]) { const P = smooth([[x + a * .4, y - 25], [x + a + (b - a) * .7, y - 17], [x + b * 1.15, y - 7]]); etch(q, cv.curve(P).and(m)); lift(q, cv.curve(P).shift(-1, 0).and(m)); }
  ribbon(q, band(cv, m, y - 8, 4, 2), D); rivets(q, [[x - 13, y - 5], [x + 3, y - 5], [x + 13, y - 7]], M); gloss(q, x - 9, y - 20, 3, 6);
  // a dent with a sticking plaster over it
  const PL = cv.at(x + 6, y - 15, .5), pl = PL.rect(-6, -2.4, 6, 2.4).and(m); q.fill(pl, 'fca790').on(pl.lit(), 'fdcbb0').on(pl.dim(), 'cf657f').on(PL.rect(-2, -1.6, 2, 1.6), 'fdcbb0').px('cf657f', PL.p(-4.4, .2), PL.p(4.2, .2));
  // cable over the crown to the lamp
  q.lay(rope(cv, [[x - 10, y - 14], [x - 5, y - 22], [x + 4, y - 24], [x + 14, y - 18], [x + 18, y - 9], [x + 19, y - 3]], 1, 'leather'), 'd');
  const lx = x - 14, ly = y - 13, on = .5 + .5 * k.glow, f = i % 6 < 4; volume(q, cv.rect(lx - 1, ly - 5, lx + 4, ly + 5), M, 2); q.lay(shape(cv, cv.ell(lx - 2, ly, 5.4, 6.4), M, 2), 'rd'); q.fill(cv.ell(lx - 3, ly, 3.8, 4.7), 'f9c22b').fill(cv.ell(lx - 3.4, ly - .4, 2.9, 3.7), 'fbff86').fill(cv.ell(lx - 4, ly - 1, 1.6, 2.1), 'ffffff');
  const ray = f ? [[-11, -5, -13, -6], [-11, 0, -14, 0], [-11, 5, -13, 6]] : [[-11, -4, -12, -4], [-11, 2, -13, 2], [-10, 7, -11, 8], [-10, -8, -11, -9]]; for (const [a, b, c, d] of ray) q.fill(cv.curve([[lx + a, ly + b], [lx + c - (on > .8 ? 2 : 0), ly + d]]), f ? 'fbff86' : 'f9c22b');
  // the bat
  const bx = rnd(x + 22 + k.swing * 1.2); q.stamp(['..k...k..', '..vv.vv..', '.vvooovv.', 'vvoovoovd', 'vvoovoovd', 'vooovoood', '.vvvvvvd.', '..aaaao..', '.ayaayao.', '.akaakao.', '.aaaaaao.', '.ao..ao..', '.o....o..'], { k: '2e222f', o: '905ea9', v: '6b3e75', d: '45293f', y: 'fbff86', a: 'a884f3' }, bx - 4, y);
  return { q, back, top: [x + 1, y - 25], front: [x - 1, y - 12], brim: [x - 21, x + 23, y - 1], cloth: m };
});
// the cat has been rescued, but nobody told the cat
def('hat', 'firefighter', { words: "firefighter helmet, fireman's helmet, fireman hat, firefighter hat, fire helmet, fire hat, fire brigade helmet, fireman helmet", tags: 'hero work city strong', ramp: 'red', ramp2: 'black' }, k => {
  const { cv, x, y, A, B, M, t, i } = k, back = inside(k, 34), q = cv.part();
  // brim: short in front, long and drooping behind to keep water off the neck
  const bm = blob(cv, [[x - 23, y - 2], [x - 17, y - 6], [x, y - 7], [x + 15, y - 6], [x + 24, y - 1], [x + 29, y + 6], [x + 27, y + 9], [x + 20, y + 5], [x + 12, y + 1], [x, y + .5], [x - 14, y + 1], [x - 21, y + 1]]); volume(q, bm, A, 3); q.on(bm.where((X, Y) => !bm.get(X, Y + 1)), A[4]); back.fill(bm.shift(0, 1).where(X => X > x + 8), A[4]);
  // cat first: it holds on from behind the comb
  const blink = i % 24 > 20, cx = x + 12, cy = y - 27; q.lay(shape(cv, cv.ell(cx + 2, cy + 8, 6, 7), 'orange', 4)); q.stamp(['aa.....bb', 'aca...bcb', 'aaabbbbbb', 'aabababbb', blink ? 'akkaaakkb' : 'akwaaakwb', blink ? 'aaaaaaabb' : 'akkakakkb', 'awwwkwwbb', '.aawwwbb.'], { a: 'fbb954', b: 'f79617', c: 'f68181', k: '2e222f', w: 'ffffff' }, cx - 5, cy - 5);
  const m = cv.rows(x, y - 25, [9, 16, 20, 23, 25, 27, 28, 29, 30, 30, 31, 31, 32, 32, 32, 32, 32, 32, 32, 31]); q.lay(shape(cv, m, A, 12), 'r');
  for (const [a, b, c] of [[-4, -11, -13], [5, 9, 11]]) { const P = smooth([[x + a * .5, y - 25], [x + b * .8, y - 16], [x + c, y - 7]]); etch(q, cv.curve(P).and(m), 2); lift(q, cv.curve(P).shift(-1, 0).and(m)); }
  // the comb
  const c = blob(cv, [[x - 14, y - 14], [x - 11, y - 23], [x - 3, y - 29], [x + 7, y - 27], [x + 13, y - 19], [x + 9, y - 21], [x, y - 25], [x - 8, y - 20]]); q.lay(shape(cv, c, A, 2), 'd'); for (const [a, b] of [[-10, -21], [-4, -26], [3, -27], [8, -24]]) etch(q, cv.curve([[x + a, y + b], [x + a + 1, y + b + 3]]).and(c), 2);
  ribbon(q, band(cv, m, y - 9, 4, 2), B); q.on(band(cv, m, y - 8, 1, 2), 'fbff86').on(band(cv, m, y - 7, 1, 2), 'd5e04b'); gloss(q, x + 1, y - 19, 2, 6);
  // paws over the edge
  for (const X of [x + 7, x + 15]) q.fill(cv.rect(X, y - 22 + (X > x + 9 ? 3 : 0), X + 2, y - 20 + (X > x + 9 ? 3 : 0)), 'ffffff').px('c7dcd0', [X + 2, y - 20 + (X > x + 9 ? 3 : 0)]);
  // shield
  const s = blob(cv, [[x - 21, y - 19], [x - 16, y - 22], [x - 10, y - 19], [x - 10, y - 12], [x - 15, y - 6], [x - 21, y - 12]], 3); const sp = shape(cv, s, M, 2), si = s.erode().erode(); sp.fill(si, B[2]); text(sp, x - 17, y - 17, '7', 'ffffff'); q.lay(sp, 'dr');
  // last drops running off the back
  const dr = floor(t * 12) % 6; q.px('8fd3ff', [x + 27, y + 9 + dr], [x + 27, y + 10 + dr]).px('ffffff', [x + 27, y + 10 + dr]);
  return { q, back, top: [x - 2, y - 29], front: [x - 15, y - 14], brim: [x - 22, x + 26, y - 1], cloth: m };
});
// plain, no badge of any real force. Somebody has given the officer a parking ticket
def('hat', 'police', { words: 'police cap, police hat, cop hat, policeman hat, police officer hat, security guard hat, guard cap, sheriff cap', tags: 'city work war hero', ramp: 'navy', metal: 'silver' }, k => {
  const { cv, x, y, A, M } = k, q = cv.part();
  const m = blob(cv, [[x - 15, y - 9], [x - 21, y - 17], [x - 20, y - 24], [x - 9, y - 26], [x + 7, y - 23], [x + 19, y - 17], [x + 22, y - 12], [x + 15, y - 8], [x, y - 7]]); volume(q, m, A, 6);
  // the flat top, tipped up at the front
  const tp = blob(cv, [[x - 21, y - 21], [x - 17, y - 25], [x - 7, y - 26], [x + 8, y - 23], [x + 20, y - 16], [x + 14, y - 16], [x, y - 19], [x - 12, y - 21]]); q.on(tp, A[1]).on(tp.dim(), A[2]); lift(q, tp.lit()); etch(q, tp.shift(0, 1).sub(tp).and(m)); for (const [a, b, c] of [[-14, -21, -10], [0, -18, -8], [10, -16, -8]]) etch(q, cv.curve([[x + a, y + b + 1], [x + a * .9, y + c]]).and(m));
  const c = cv.rows(x, y - 9, [31, 31, 31, 31, 31, 31, 31, 30]), e = shape(cv, c, 'black', 3); e.on(band(cv, c, y - 8, 1, 1.5), M[2]).on(band(cv, c, y - 8, 1, 1.5).where(X => X < x), M[0]); q.lay(e, 'd'); peak(k, q, BLACK, { len: 9, rise: 4 }); q.on(cv.curve([[x - 22, y - 1], [x - 16, y - 4]]), 'ffffff'); rivets(q, [[x + 7, y - 4]], M);
  // badge: a shield with nothing on it but polish
  const s = cv.rows(x - 10, y - 21, [3, 9, 11, 11, 11, 11, 10, 9, 7, 5, 3]), b = shape(cv, s, M, 2); b.on(cv.ell(x - 10, y - 16, 2.6), M[3]).on(cv.ell(x - 10.4, y - 16.4, 1.7), A[1]).px('ffffff', [x - 11, y - 17], [x - 14, y - 19], [x - 13, y - 20]); q.lay(b, 'dr');
  // the ticket, held by the band
  const tk = cv.poly([[x + 7, y - 7], [x + 9, y - 20], [x + 17, y - 18], [x + 15, y - 6]]); q.fill(tk, 'fbff86').on(tk.dim(), 'f9c22b').on(cv.curve([[x + 10, y - 17], [x + 14, y - 16]]).or(cv.curve([[x + 10, y - 14], [x + 13, y - 13]]), cv.curve([[x + 9, y - 11], [x + 13, y - 10]])), '9e4539').on(cv.rect(x + 9, y - 20, x + 17, y - 18).and(tk), 'e83b3b'); q.on(cv.rect(x + 6, y - 7, x + 16, y - 5).and(c), BLACK[2]);
  return { q, back: inside(k), top: [x - 2, y - 26], front: [x - 10, y - 16], brim: [x - 23, x + 15, y - 1], cloth: m };
});
// the strap has flown backwards for so many hours that it stays there. One lens met a fly
def('hat', 'aviator', { words: "aviator hood, aviator hat, pilot hat, flying helmet, pilot's cap, leather flying cap, aviator cap, airman hat, biplane pilot hat", tags: 'sky travel machine adventure', ramp: 'leather', metal: 'brass', cover: 'full' }, k => {
  const { cv, x, y, A, B, M, phase } = k, q = cv.part(), back = inside(k);
  // the strap streaming behind
  const st = smooth([[x + 14, y + 12], [x + 21, y + 11 + sin(TAU * phase)], [x + 27, y + 8 - sin(TAU * phase)], [x + 34, y + 9 + sin(TAU * phase + 1)]]), sm = cv.path(st, 1.6, 1.4); q.fill(sm, A[2]).on(sm.lit(), A[1]).on(sm.dim(), A[4]); const eb = [x + 34, y + 9 + sin(TAU * phase + 1)]; q.fill(cv.rect(eb[0] - 1, eb[1] - 2, eb[0] + 2, eb[1] + 2), M[2]).px(A[4], [eb[0], eb[1]], [eb[0] + 1, eb[1]]).px(M[0], [eb[0] - 1, eb[1] - 2]);
  const m = blob(cv, [[x - 16, y], [x - 16, y - 9], [x - 10, y - 17], [x, y - 20], [x + 10, y - 17], [x + 17, y - 9], [x + 19, y + 3], [x + 17, y + 14], [x + 12, y + 18], [x + 7, y + 14], [x + 5, y + 6], [x + 4, y], [x - 6, y + .6]]); volume(q, m, A, 9);
  seam(q, [[x - 1, y - 20], [x - 5, y - 11], [x - 6, y]]); seam(q, [[x + 2, y - 19], [x + 10, y - 11], [x + 13, y]]); stitch(q, [[x + 1, y - 18], [x + 8, y - 11], [x + 11, y - 1]], M[1], 1, 2);
  // fleece showing at the edge
  for (const [a, b, r] of [[5, 2, 1.8], [6, 5, 1.8], [6, 8, 1.8], [7, 11, 1.9], [8, 14, 1.9], [11, 17, 2]]) q.fill(cv.ell(x + a, y + b, r), 'fdcbb0').on(cv.ell(x + a - .6, y + b - .6, r * .6), 'ffffff').on(cv.dots([x + a + 1, y + b + 1]), 'ab947a'); const f = band(cv, m.where((X, Y) => Y > y - 3 && X < x + 5), y - 2, 2, .5); q.on(f, 'fdcbb0').on(f.where((X, Y) => X % 3 === 0), 'ffffff').on(f.where((X, Y) => X % 3 === 2 && Y > y - 2), 'ab947a');
  // ear cup with a grille
  volume(q, cv.ell(x + 13, y + 6, 4.4, 5), A, 3); q.on(cv.ell(x + 13, y + 6, 2.6, 3), A[4]).on(cv.dots([x + 12, y + 5], [x + 14, y + 5], [x + 13, y + 7], [x + 12, y + 8]), M[2]); patch(q, x + 4, y - 14, 6, 6, B);
  // goggles pushed up on their strap
  const g = band(cv, m, y - 9, 4, 2); ribbon(q, g, BLACK); for (const [a, r] of [[-13, 4.6], [-2, 6]]) { const o = cv.ell(x + a, y - 7, r, 5.6), p = shape(cv, o, M, 2), l = cv.ell(x + a, y - 7, r - 1.8, 3.8); p.fill(l, '0b8a8f').on(l.where((X, Y) => X + Y < x + a + y - 6), '30e1b9').on(l.where((X, Y) => X + Y === rnd(x + a + y - 9)), 'ffffff'); q.lay(p, 'dr'); } q.fill(cv.rect(x - 9, y - 8, x - 8, y - 6), M[3]);
  q.stamp(['g.k.g', '.ggk.', 'kgkgk', '.kgg.', 'g..k.'], { k: '2e222f', g: 'cddf6c' }, x - 4, y - 9);
  return { q, back, top: [x, y - 20], front: [x - 8, y - 14], cloth: m };
});
// an old white flight cap under the glass, a blinking aerial, and a small wet hand print that is nobody's
def('hat', 'astronaut', { words: "astronaut helmet, space helmet, bubble helmet, astronaut's helmet, spaceman helmet, spacesuit helmet, glass helmet, cosmonaut helmet, fishbowl helmet", tags: 'space machine science sky', cover: 'full', metal: 'steel', ramp2: 'orange' }, k => {
  const { cv, x, y, B, D, M, i } = k, back = cv.part(), q = cv.part(), over = cv.part(), cx = x - 2, cy = y + 5, g = cv.ell(cx, cy, 24, 22);
  back.fill(g, '4d65b4').on(cv.ell(cx + 3, cy + 3, 21, 19), '484a77').on(g.where((X, Y) => (X * 7 + Y * 11) % 53 === 0 && Y < y + 4), '8fd3ff');
  // flight cap: white with brown ears
  const c = blob(cv, [[x - 15, y], [x - 14, y - 6], [x - 6, y - 10], [x + 4, y - 10], [x + 13, y - 5], [x + 16, y + 4], [x + 15, y + 14], [x + 9, y + 16], [x + 6, y + 8], [x + 4, y], [x - 6, y + .6]]); volume(q, c, WHITE, 6); seam(q, [[x - 3, y - 10], [x - 5, y - 5], [x - 5, y]]); const e = cv.ell(x + 10.5, y + 7, 5, 6); q.lay(shape(cv, e, 'leather', 3), 'd'); q.px('fbff86', [x + 9, y + 5]).on(cv.curve([[x - 14, y - 1], [x - 5, y], [x + 4, y - 1]]).and(c), 'e83b3b'); q.fill(cv.path(smooth([[x + 9, y + 11], [x + 4, y + 17], [x - 5, y + 19]]), .7), '3e3546').fill(cv.ell(x - 6, y + 19, 1.6, 1.2), '625565');
  // the glass, its glints, the neck ring
  const rim = g.edge(); over.fill(rim, '8fd3ff').on(rim.where((X, Y) => X + Y < cx + cy - 12), 'ffffff').on(rim.where((X, Y) => X + Y > cx + cy + 14), '4d9be6');
  over.fill(cv.path(smooth([[cx - 20, cy - 2], [cx - 18, cy - 10], [cx - 12, cy - 16]]), 1.1), 'ffffff').fill(cv.ell(cx - 20, cy + 3, .9, 1.3), 'ffffff').fill(cv.curve(smooth([[cx + 21, cy + 1], [cx + 19, cy + 9], [cx + 14, cy + 15]])), '8fd3ff');
  const n = cv.rows(cx, y + 20, [35, 39, 41, 41, 41, 39, 36], null), N = shape(cv, n, M, 3); etch(N, band(cv, n, y + 22, 1, 1.5), 1); N.on(band(cv, n, y + 23, 1, 1.5).where(X => X < cx), 'ffffff'); rivets(N, [[cx - 15, y + 23], [cx - 6, y + 24], [cx + 5, y + 24], [cx + 14, y + 23]], 'iron'); N.fill(cv.rect(cx - 2, y + 22, cx + 1, y + 26), B[2]).on(cv.rect(cx - 2, y + 22, cx + 1, y + 22), B[1]).on(cv.rect(cx + 1, y + 23, cx + 1, y + 26), B[3]); over.lay(N, 'd');
  // side pack with the aerial
  const sp = cv.poly([[cx + 21, y - 2], [cx + 26, y - 3], [cx + 27, y + 13], [cx + 21, y + 14]]); over.lay(shape(cv, sp, M, 2), 'l'); over.on(cv.rect(cx + 22, y + 2, cx + 25, y + 5), D[2]).on(cv.rect(cx + 22, y + 2, cx + 25, y + 2), D[1]).on(cv.rect(cx + 22, y + 8, cx + 25, y + 8).or(cv.rect(cx + 22, y + 10, cx + 25, y + 10)), M[4]); const ax = rnd(cx + 25 + k.swing); over.fill(cv.curve([[cx + 24, y - 3], [ax, y - 17]]), M[1]).fill(cv.curve([[cx + 25, y - 3], [ax + 1, y - 10]]), M[3]); const on = i % 12 < 6; over.fill(cv.ell(ax, y - 18, 2.2), on ? 'fb6b1d' : 'b33831').px(on ? 'fbff86' : 'f57d4a', [ax - 1, y - 19], [ax, y - 19]);
  // three fingers, still damp
  over.fill(cv.ell(cx + 8, cy - 13, 2.4, 2).or(cv.cap([cx + 7, cy - 14], [cx + 4, cy - 18], .8), cv.cap([cx + 8, cy - 14], [cx + 8, cy - 19], .8), cv.cap([cx + 9, cy - 14], [cx + 13, cy - 17], .8)), '91db69').on(cv.dots([cx + 7, cy - 14], [cx + 8, cy - 18]), 'cddf6c').on(cv.rect(cx + 7, cy - 11, cx + 7, cy - 8), '91db69').fill(cv.rect(cx + 7, cy - 11, cx + 7, cy - 9), '1ebc73');
  return { q, back, over, top: [cx, cy - 22], front: [x - 8, y - 5], cloth: c };
});
// a crab has cut the air hose and is very pleased. The bubbles are the last of the air
def('hat', 'diver', { words: "diving helmet, diver's helmet, diver helmet, brass diving helmet, deep sea helmet, old diving helmet, diving bell helmet, scuba helmet", tags: 'sea water machine adventure', ramp: 'brass', metal: 'brass', cover: 'full' }, k => {
  const { cv, x, y, A, t } = k, back = cv.part(), q = cv.part(), over = cv.part(), cx = x, cy = y + 4, g = cv.ell(cx, cy, 24, 22), wx = x - 6, wy = y + 9, hole = cv.ell(wx, wy, 14.6, 12);
  back.fill(g, '323353').on(cv.ell(wx, wy + 6, 15, 8), '0b5e65');
  // broken hose behind
  over.lay(rope(cv, [[x + 16, y - 11], [x + 24, y - 16], [x + 30, y - 13]], 1.9, 'forest')); over.px('2e222f', [x + 31, y - 13], [x + 31, y - 12]);
  const s = shape(cv, g, A, 17); s.cut(hole); const r = cv.ell(wx, wy, 18, 15).sub(hole).and(g); over.lay(s); etch(over, r.dilate().and(s.m), 2); over.lay(shape(cv, r, A, 2)); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU + .3, X = wx + 16.3 * cos(a), Y = wy + 13.4 * sin(a); if (g.get(rnd(X), rnd(Y)) && g.get(rnd(X) + 1, rnd(Y) + 1)) rivets(over, [[X, Y]], 'gold'); }
  etch(over, cv.curve(smooth([[x - 12, y - 14], [x - 1, y - 11], [x + 13, y - 13]])).and(s.m)); lift(over, cv.curve(smooth([[x - 12, y - 13], [x - 1, y - 10], [x + 13, y - 12]])).and(s.m)); gloss(over, x - 4, y - 15, 3, 4);
  // side port with a bright green eye of weed growing in it
  const p = cv.ell(x + 17, y + 6, 4.4, 6), pi = cv.ell(x + 17, y + 6, 2.6, 4); over.lay(shape(cv, p, A, 2), 'd'); over.fill(pi, '4d9be6').on(pi.where((X, Y) => X + Y < x + y + 22), '8fd3ff').on(cv.rect(x + 17, y + 2, x + 17, y + 10), A[3]).on(cv.rect(x + 14, y + 6, x + 20, y + 6), A[3]);
  // verdigris running down from the bolts, weed on the shoulder
  over.on(cv.dots([x + 9, y - 10], [x + 9, y - 9], [x + 10, y - 9], [x + 10, y - 8], [x + 9, y - 8], [x + 10, y - 7]).or(cv.dots([x - 14, y - 5], [x - 14, y - 4], [x - 15, y - 4])), '0eaf9b');
  const n = cv.rows(x - 1, y + 21, [34, 38, 41, 42, 42, 40, 36]), N = shape(cv, n, A, 3); etch(N, band(cv, n, y + 23, 1, 1.5), 2); rivets(N, [[x - 17, y + 23], [x - 9, y + 25], [x, y + 25], [x + 9, y + 25], [x + 16, y + 23]], 'gold'); over.lay(N, 'd');
  // the crab
  const sn = t > .35 && t < .45 || t > .55 && t < .65 ? 1 : 0, kx = x + 12, ky = y - 19; over.stamp([sn ? '.rr.........rr.' : 'r.r.........r.r', sn ? '.rr.........rr.' : 'rrr.........rrr', '.rr..w...w..rr.', '..r..k...k..r..', '..rrhrrrrrrrr..', '...rhrrrrrrd...', '..rrrrrrrrrdd..', '.r..rrrdddd..d.', '.r.r..r.d..d.d.'], { r: 'e83b3b', h: 'fca790', d: 'ae2334', w: 'ffffff', k: '2e222f' }, kx - 7, ky - 5);
  // bubbles
  for (let j = 0; j < 3; j++) { const u = (t + j / 3) % 1, X = rnd(x + 33 + 2 * sin(TAU * (u + j * .3))), Y = rnd(y - 14 - u * 22); if (u < .9) over.fill(cv.ell(X, Y, 1 + (j % 2)).edge(), '8fd3ff').px('ffffff', [X - 1, Y - 1]); }
  return { q: q.fill(cv.rows(x, y - 6, [20, 26, 30, 30, 30, 30]), '323353'), back, over, top: [x - 4, y - 18], front: [x - 4, y - 13] };
});
// "0 days since the last accident": the brick is still there
def('hat', 'hardhat', { words: "hard hat, hardhat, construction helmet, builder's hat, builder helmet, construction hat, safety helmet, building site helmet, builder hat, engineer helmet", tags: 'work city strong craft', ramp: 'yellow' }, k => {
  const { cv, x, y, A, D } = k, back = inside(k, 34), q = cv.part(), m = cv.rows(x + 1, y - 21, [16, 21, 24, 26, 28, 29, 31, 32, 32, 33, 34, 34, 34, 35, 35, 35, 35, 35, 35]); volume(q, m, A, 12);
  // three moulded ridges
  for (const [a, b] of [[-5, -12], [2, 1], [9, 14]]) { const P = cv.path(smooth([[x + a * .5, y - 21], [x + (a + b) / 2, y - 14], [x + b, y - 6]]), 1.5, 1.7).and(m); q.on(P, A[1]).on(P.where((X, Y) => !P.get(X + 1, Y)), A[3]).on(P.where((X, Y) => !P.get(X - 1, Y)), A[0]); if (b > 5) etch(q, P); }
  // rim all round and a short peak
  const r = blob(cv, [[x - 17, y - 5], [x, y - 3.5], [x + 19, y - 6], [x + 21, y - 3], [x + 17, y - 1], [x, y + .6], [x - 16, y]]); q.lay(shape(cv, r, A, 2), 'd'); peak(k, q, A, { len: 10, rise: 5, to: 2 });
  // the brick, one corner deep in the shell
  const bk = ramp('brick'), fr = cv.poly([[x - 7, y - 23], [x + 7, y - 27], [x + 9, y - 19], [x - 4, y - 15]]), tp = cv.poly([[x - 7, y - 23], [x - 2, y - 28], [x + 12, y - 32], [x + 7, y - 27]]), en = cv.poly([[x + 7, y - 27], [x + 12, y - 32], [x + 14, y - 24], [x + 9, y - 19]]), p = cv.part(); p.fill(en, bk[3]).fill(fr, bk[2]).fill(tp, bk[1]).on(tp.lit(), bk[0]).on(cv.curve([[x - 6, y - 23], [x + 7, y - 27]]), bk[1]).on(cv.curve([[x - 3, y - 15], [x + 8, y - 19]]), bk[3]); for (const [a, b] of [[-1, -28], [3, -29], [7, -30]]) p.on(cv.rect(x + a, y + b, x + a + 1, y + b), bk[3]); p.on(cv.dots([x - 5, y - 20], [x - 4, y - 20], [x - 4, y - 19], [x + 4, y - 24], [x + 5, y - 24], [x + 2, y - 18]), 'c7dcd0').on(cv.dots([x + 1, y - 22], [x + 2, y - 22], [x + 6, y - 21]), bk[3]); q.lay(p, 'dr');
  for (const P of [[[-2, -16], [-5, -14], [-4, -12], [-7, -10]], [[3, -17], [4, -14], [3, -12]], [[9, -19], [12, -16], [11, -13], [13, -11]]]) q.on(cv.curve(P.map(([a, c]) => [x + a, y + c])).and(m), A[4]);
  // the sticker
  const s = cv.rect(x - 14, y - 13, x - 8, y - 5); q.on(s, 'ffffff').on(s.dim(), 'c7dcd0').on(cv.rect(x - 14, y - 13, x - 8, y - 13), D[2]); text(q, x - 12, y - 11, '0', '2e222f');
  return { q, back, top: [x + 4, y - 30], front: [x - 11, y - 9], brim: [x - 24, x + 20, y - 1], cloth: m };
});

// ---------- hospital
// a folded cap with a heart, two hairpins and the thermometer everybody is looking for
def('hat', 'nurse', { words: "nurse's cap, nurse cap, nurse hat, nurse's hat, matron cap, hospital cap", tags: 'work hero old school', ramp: 'white' }, k => {
  const { cv, x, y, A, D, M, swing: s } = k, q = cv.part(), W = A[2] === WHITE[2] ? ['ffffff', 'ffffff', 'ffffff', 'c7dcd0', '9babb2'] : A; scalp(k, q);
  const L = cv.at(x + 9, y - 9, -.95), h = L.cap([0, 0], [23, 0], 1.7); q.fill(h, 'ffffff').on(h.dim(), '9babb2').on(L.cap([0, 0], [15, 0], .6), 'e83b3b').on(L.cap([21, 0], [23.4, 0], 1.8), '4d9be6'); for (const u of [13, 16, 19]) q.on(L.curve([[u, 0], [u, 2]]).and(h), '625565');
  // starched: a pleated crown behind, and a cuff whose two corners curl up like a paper boat
  const c = blob(cv, [[x - 12, y - 5], [x - 13, y - 17], [x - 6, y - 22], [x + 5, y - 23], [x + 13, y - 18], [x + 13, y - 5]], 4), p = shape(cv, c, W, 7, CLEAN); for (const a of [-8, -3, 2, 7, 11]) { const l = cv.curve([[x + a, y - 23], [x + a * .9, y - 10]]).and(c); p.on(l, W[3]).on(l.shift(1, 0).and(c), W[0]); if (a > 5) p.on(l.shift(1, 0).and(c), W[4]); } q.lay(p, 'dr');
  const f = blob(cv, [[x - 13, y - 1], [x - 17, y - 7], [x - 25, y - 15], [x - 13, y - 13], [x, y - 11], [x + 14, y - 14], [x + 24, y - 18], [x + 19, y - 8], [x + 15, y - 1], [x, y + .4]], 5), e = shape(cv, f, W, 5, CLEAN);
  e.on(f.where((X, Y) => f.get(X, Y - 2) && !f.get(X, Y - 3) && f.get(X, Y - 1)), D[2]).on(f.where((X, Y) => X > x + 13 && f.get(X, Y - 2) && !f.get(X, Y - 3)), D[3]).on(f.where((X, Y) => !f.get(X, Y + 1)), W[4]); const cr = cv.curve([[x - 23, y - 14], [x - 15, y - 9], [x - 12, y - 3]]).or(cv.curve([[x + 22, y - 16], [x + 15, y - 9], [x + 13, y - 3]])).and(f.erode()); e.on(cr, W[3]); q.lay(e, 'd');
  q.stamp(['.rr.rr.', 'rhrrrrd', 'rrrrrrd', '.rrrrd.', '..rrd..', '...d...'], { r: D[2], h: 'ffffff', d: D[3] }, x - 5, y - 8);
  // her watch hangs from a hairpin, upside down, so that only she can read it
  q.fill(cv.curve([[x + 12, y - 3], [x + 18, y]]), 'f9c22b'); const w = turn([x + 17, y + 9], [x + 17, y], s * .5); q.lay(rope(cv, [[x + 17, y], w], .8, 'gold')); volume(q, cv.ell(w[0], w[1] + 3, 4), M, 3); q.fill(cv.ell(w[0], w[1] + 3, 2.5), 'ffffff').px('2e222f', [w[0], w[1] + 3], [w[0], w[1] + 4], [w[0] + 1, w[1] + 3]);
  return { q, back: inside(k), top: [x - 1, y - 23], front: [x - 2, y - 6], cloth: c };
});
// torn once, and sewn up by a professional
def('hat', 'surgeon', { words: "surgeon's cap, surgeon cap, scrub cap, scrubs hat, doctor hat, doctor's hat, doctor cap, surgical cap, head mirror, medical cap", tags: 'work wise hero school', ramp: 'aqua', metal: 'steel' }, k => {
  const { cv, x, y, A, M, i, phase } = k, q = cv.part(), w = sin(TAU * phase);
  for (const [dy, l, o] of [[0, 17, 0], [3, 13, 1.6]]) { const P = smooth([[x + 16, y - 3 + dy], [x + 22, y + dy + sin(TAU * phase + o)], [x + 17 + l * .7, y + 5 + dy * 1.5], [x + 15 + l, y + 10 + dy * 2 + w]]), c = cv.path(P, 1.6, 2.6); q.fill(c, A[2]).on(c.lit(), A[1]).on(c.dim(), A[3]); }
  // cotton, gathered into the hem
  const m = blob(cv, [[x - 16, y - 1], [x - 18, y - 10], [x - 13, y - 20], [x - 2, y - 25], [x + 11, y - 24], [x + 21, y - 17], [x + 22, y - 6], [x + 16, y + 3], [x + 8, y + 1], [x, y + .6]]); volume(q, m, A, 11); for (const P of [[[10, -4], [9, -9], [11, -13]], [[14, -3], [15, -8], [18, -12]], [[4, -4], [2, -8], [3, -11]], [[-4, -4], [-7, -8], [-6, -11]], [[17, -3], [20, -7]]]) { const c = cv.curve(smooth(P.map(([a, b]) => [x + a, y + b]))).and(m); etch(q, c, 2); lift(q, c.shift(-1, 0).and(m)); }
  // printed with ducks, because the patients are small
  for (const [a, b] of [[-6, -22], [6, -21], [0, -14], [12, -15]]) q.stamp(['.yy...', 'oky..y', '.yyyyY', '..yYY.'], { y: 'fbff86', Y: 'f9c22b', k: '2e222f', o: 'fb6b1d' }, x + a - 2, y + b, { clip: true });
  const hem = band(cv, m, y - 5, 5, 2); q.on(hem, A[3]).on(hem.where((X, Y) => !hem.get(X, Y - 1)), A[1]).on(hem.where((X, Y) => !hem.get(X, Y + 1)), A[4]); stitch(q, [[x - 14, y - 2], [x, y - 1], [x + 14, y - 2]], A[0], 1, 2); volume(q, cv.ell(x + 16, y - 2, 3, 3), A, 3);
  // the lamp on its strap
  const st = band(cv, m, y - 10, 3, 2); ribbon(q, st, WHITE); q.on(st.where((X, Y) => !st.get(X, Y + 1)), '7f708a'); const lx = x - 15, ly = y - 10; q.lay(shape(cv, cv.rect(lx - 1, ly - 4, lx + 5, ly + 4), M, 2), 'dr'); q.fill(cv.rect(lx + 1, ly - 7, lx + 3, ly - 5), 'e83b3b').px('fca790', [lx + 1, ly - 7]); volume(q, cv.ell(lx - 2, ly, 3.4, 5), M, 2); q.fill(cv.ell(lx - 3, ly, 2.2, 3.8), 'fbff86').fill(cv.ell(lx - 3, ly - .6, 1.2, 2.4), 'ffffff');
  if (i % 24 < 21) for (const [a, b2, c, d] of [[-8, -5, -11, -7], [-8, 0, -13, 0], [-8, 5, -11, 7]]) q.fill(cv.curve([[lx + a, ly + b2], [lx + c, ly + d]]), 'fbff86');
  return { q, back: inside(k), top: [x + 2, y - 25], front: [x - 1, y - 9], cloth: m };
});

// ---------- at sea, on the road
// one knot in the ribbon for every ocean crossed
def('hat', 'sailor', { words: "sailor's cap, sailor hat, sailor cap, navy hat, marine cap, seaman hat, sailor's hat", tags: 'sea water war young', ramp: 'white', ramp2: 'navy' }, k => {
  const { cv, x, y, A, B, D, M, phase } = k, q = cv.part();
  for (const [o, l, n] of [[0, 27, 2], [2.2, 22, 1]]) { const f = s => [x + 13 + l * s, y - 3 + o * 2 + 10 * s * s + 2.2 * s * sin(TAU * (s * 1.1 - phase) + o)], P = [0, .2, .4, .6, .8, 1].map(f), c = cv.path(smooth(P), 1.5, 2.3); q.fill(c, B[2]).on(c.lit(), B[1]).on(c.dim(), B[3]); for (let j = 1; j <= n; j++) { const [a, b] = f(j * .3); q.lay(shape(cv, cv.ell(a, b, 2.6, 2.6), B, 2), 'r'); } const [a, b] = f(.96); q.px(M[2], [a, b - 1], [a, b], [a - 1, b + 1], [a + 1, b + 1], [a, b + 1]).cut(cv.dots([a + 3, b], [a + 2, b])); }
  const top = blob(cv, [[x - 23, y - 14], [x - 16, y - 19], [x - 2, y - 20], [x + 14, y - 16], [x + 23, y - 10], [x + 18, y - 6], [x + 2, y - 5], [x - 14, y - 7]]); volume(q, top, A, 5, CLEAN);
  const lid = blob(cv, [[x - 21, y - 15], [x - 13, y - 18], [x, y - 19], [x + 13, y - 15], [x + 20, y - 11], [x + 6, y - 11], [x - 9, y - 13]]); etch(q, lid.shift(0, 1).sub(lid).and(top)); for (const [a, b, c, d] of [[-14, -11, -12, -7], [-3, -10, -3, -6], [8, -9, 7, -6]]) etch(q, cv.curve([[x + a, y + b], [x + c, y + d]]).and(top)); q.on(cv.curve(smooth([[x - 12, y - 16], [x - 2, y - 17], [x + 8, y - 15]])).and(lid), 'ffffff');
  const c = cv.rows(x, y - 8, [30, 31, 31, 31, 31, 31, 31, 30, 27]), e = shape(cv, c, B, 3); e.on(band(cv, c, y - 7, 1, 1.5), 'ffffff').on(band(cv, c, y - 2, 1, 1), 'ffffff').on(band(cv, c, y - 7, 1, 1.5).where(X => X > x + 7), 'c7dcd0').on(band(cv, c, y - 2, 1, 1).where(X => X > x + 7), 'c7dcd0'); q.lay(e, 'd');
  q.stamp(['..g..', '.g.g.', '..g..', 'ggggg', '..g..', 'g.g.g', '.ggg.'], { g: M[2] }, x - 12, y - 8).px(M[1], [x - 10, y - 8], [x - 12, y - 5]);
  const px = x + 1 + k.swing, p = cv.ell(px, y - 22, 5.4, 5); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; q.fill(cv.ell(px + 5 * cos(a), y - 22 + 4.6 * sin(a), 1.4), cos(a - .8) > .2 ? D[3] : D[2]); } q.lay(shape(cv, p, D, 5)); strands(q, [[[px - 3, y - 25], [px - 1, y - 22], [px - 3, y - 19]], [[px + 2, y - 25], [px + 1, y - 22], [px + 3, y - 20]]]);
  return { q, back: inside(k), top: [x + 1, y - 25], front: [x - 10, y - 5], cloth: top };
});
// the telescope lives in the hat, because pockets leak
def('hat', 'captain', { words: "captain's hat, captain hat, sea captain hat, ship captain cap, captain's cap, skipper hat, yacht captain hat, admiral cap, boat captain hat", tags: 'sea water travel old gentleman', ramp: 'white', ramp2: 'navy', metal: 'gold' }, k => {
  const { cv, x, y, A, B, M } = k, q = cv.part();
  const L = cv.at(x + 8, y - 9, -.72), tube = (u0, u1, r, rp) => { const m = L.poly([[u0, -r], [u1, -r], [u1, r], [u0, r]]); q.lay(shape(cv, m, rp, 2), 'd'); }; tube(4, 13, 2.2, 'brass'); tube(12, 20, 3, 'leather'); tube(19, 26, 3.8, 'brass'); q.fill(L.ell(26, 0, 1.6, 3.6), '8fd3ff').fill(L.ell(26, -1, .8, 1.6), 'ffffff'); q.on(L.poly([[21, -4], [22, -4], [22, 4], [21, 4]]), '9e4539');
  const m = blob(cv, [[x - 16, y - 7], [x - 20, y - 14], [x - 17, y - 21], [x - 7, y - 24], [x + 5, y - 21], [x + 15, y - 17], [x + 20, y - 11], [x + 15, y - 6], [x, y - 6]]); q.lay(shape(cv, m, A, 8, CLEAN), 'd'); for (const P of [[[-13, -8], [-14, -14], [-10, -20]], [[-3, -8], [-2, -13], [1, -17]], [[8, -8], [11, -12], [11, -16]]]) { const c = cv.curve(smooth(P.map(([a, b]) => [x + a, y + b]))).and(m); etch(q, c); lift(q, c.shift(-1, 0).and(m)); } etch(q, cv.curve(smooth([[x - 14, y - 19], [x - 6, y - 17], [x + 6, y - 18], [x + 15, y - 15]])).and(m));
  const c = cv.rows(x, y - 8, [31, 32, 32, 32, 32, 32, 31, 30]), e = shape(cv, c, B, 3); q.lay(e, 'd'); q.lay(rope(cv, [[x - 15, y - 5], [x - 5, y - 3], [x + 5, y - 3], [x + 15, y - 5]], .9, 'gold')); rivets(q, [[x + 9, y - 5]], M); const v = peak(k, q, BLACK, { len: 10, rise: 4, shine: false });
  q.on(cv.dots(...[[-22, -2], [-20, -3], [-19, -1], [-17, -3], [-16, -1], [-14, -3], [-13, -1], [-11, -2]].flatMap(([a, b]) => [[x + a, y + b], [x + a + 1, y + b]])).and(v), M[2]).on(cv.dots([x - 22, y - 2], [x - 17, y - 3], [x - 14, y - 3]).and(v), M[1]);
  // badge: an anchor on a dark oval in a wreath
  const o = cv.ell(x - 9, y - 12, 6.4, 6); q.lay(shape(cv, o, M, 2), 'dr'); q.fill(cv.ell(x - 9, y - 12, 4.2, 4.4), B[3]); q.stamp(['..g..', '.gkg.', '..g..', 'ggggg', '..g..', 'g.g.g', 'ggggg', '..g..'], { g: 'ffffff', k: B[3] }, x - 11, y - 16);
  return { q, back: inside(k), top: [x - 5, y - 24], front: [x - 9, y - 12], brim: [x - 24, x + 15, y - 1], cloth: m };
});
// one letter that has to be delivered by hand
def('hat', 'postman', { words: "mail carrier's cap, postman hat, mailman hat, letter carrier's cap, postman cap, mail carrier hat, post office hat, postie hat, courier cap, delivery cap", tags: 'city work travel retro', ramp: 'blue', ramp2: 'red', metal: 'brass' }, k => {
  const { cv, x, y, A, B, M } = k, q = cv.part();
  // airmail letter
  const L = cv.at(x + 6, y - 14, -.22 + .03 * k.swing), en = L.rect(-9, -12, 10, 3), p = shape(cv, en, WHITE, 1); p.fill(en, 'ffffff'); en.each((X, Y) => { const [u, v] = L.uv(X, Y); if (u < -7.6 || u > 8.4 || v < -10.6) p.px(['e83b3b', 'ffffff', '4d9be6', 'ffffff'][(floor((u - v) / 2) % 4 + 4) % 4], [X, Y]); }); p.on(L.curve([[-7, -10], [1, -3], [8, -10]]), '9babb2').on(L.ell(1, -4, 1.9, 1.9), 'e83b3b').px('fca790', L.p(.4, -4.6)); q.lay(p);
  // the cap leans forward like someone late for a round
  const m = cv.poly(smooth([[x - 15, y - 5], [x - 18, y - 13], [x - 17, y - 18], [x - 6, y - 19], [x + 6, y - 16], [x + 14, y - 11], [x + 16, y - 5], [x, y - 3], [x - 15, y - 5]], 4)); q.lay(shape(cv, m, A, 6), 'd'); const tp = blob(cv, [[x - 17, y - 16], [x - 14, y - 19], [x - 5, y - 19], [x + 6, y - 16], [x + 13, y - 11], [x + 2, y - 13], [x - 9, y - 15]]); q.on(tp, A[1]).on(tp.lit(), A[0]); q.on(tp.shift(0, 1).sub(tp).and(m), B[2]); seam(q, [[x + 3, y - 12], [x + 5, y - 8], [x + 5, y - 4]]);
  const c = cv.rows(x, y - 7, [32, 32, 32, 32, 32, 31, 30]), e = shape(cv, c, darker(A), 3); e.on(band(cv, c, y - 6, 1, 1.5), B[2]).on(band(cv, c, y - 3, 1, 1.5), B[2]); q.lay(e, 'd'); peak(k, q, BLACK, { len: 9, rise: 4 }); rivets(q, [[x + 8, y - 5]], M);
  // the cap went by post itself once: stamp and postmark
  q.lay(cv.part().stamp(['w.w.w.w.w', 'wwwwwwwww', '.wsssssw.', 'wwsyyssww', '.wsyygsw.', 'wwsggggww', '.wggggdw.', 'wwwwwwwww', 'w.w.w.w.w'], { w: 'ffffff', s: '8fd3ff', y: 'f9c22b', g: '1ebc73', d: '239063' }, x - 17, y - 15), 'dr'); for (const d of [0, 3]) q.on(cv.curve(smooth([[x - 7, y - 13 + d], [x - 4, y - 14 + d], [x - 1, y - 12 + d], [x + 2, y - 12 + d]])).and(m), A[4]);
  return { q, back: inside(k), top: [x - 8, y - 19], front: [x - 11, y - 11], brim: [x - 23, x + 15, y - 1], cloth: m };
});
// stop and go, both within reach
def('hat', 'conductor', { words: "train conductor's cap, conductor hat, conductor cap, train conductor hat, station master hat, stationmaster cap, ticket inspector hat, railway cap, railroad hat, train guard hat", tags: 'travel machine steam work retro', ramp: 'forest', metal: 'gold' }, k => {
  const { cv, x, y, A, M, phase } = k, q = cv.part();
  for (const [a, rp, l] of [[-.95, 'green', 17], [-.5, 'red', 18]]) { const L = cv.at(x + 10, y - 6, a), st = L.cap([0, 0], [l + 8, 0], .8); q.fill(st, WOOD[2]).on(st.lit(), WOOD[1]); const w = sin(TAU * phase) * 1.2, f = cv.poly(smooth([L.p(l - 5, 0), L.p(l + 6, 0), L.p(l + 5 + w, 6), L.p(l + 6, 12), L.p(l - 4, 11 + w), L.p(l - 6 - w, 5), L.p(l - 5, 0)], 4)); q.lay(shape(cv, f, rp, 3)); etch(q, L.curve([[l - 3, 4], [l + 4, 4]]).and(f)); q.fill(L.ell(l + 8, 0, 1.4), 'f9c22b'); }
  const m = cv.rows(x, y - 19, [22, 28, 31, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 31]); q.lay(shape(cv, m, A, 5), 'r'); const tp = cv.ell(x, y - 17, 14.5, 2.8); q.on(tp, A[1]).on(tp.where(X => X > x + 4), A[2]).on(tp.shift(0, 1).sub(tp).and(m), A[4]); q.fill(cv.ell(x, y - 18, 1.6, .9), M[2]);
  for (const Y of [y - 13, y - 4]) { const b = band(cv, m, Y, 2, 2); q.on(b, M[2]).on(b.where((X, Y2) => !b.get(X, Y2 - 1) && X < x + 3), M[1]).on(b.where(X => X > x + 9), M[3]); } peak(k, q, BLACK, { len: 9, rise: 4 }); rivets(q, [[x + 9, y - 3]], M);
  const pl = cv.rect(x - 14, y - 12, x + 8, y - 4), p = shape(cv, pl, M, 2); p.on(pl.erode(), M[1]).cut(cv.dots([x - 14, y - 12], [x + 8, y - 12], [x - 14, y - 4], [x + 8, y - 4])); text(p, x - 12, y - 10, 'TRAIN', '45293f'); q.lay(p, 'dr');
  return { q, back: inside(k), top: [x, y - 19], front: [x - 3, y - 8], brim: [x - 23, x + 15, y - 1], cloth: m };
});
// the flower on the band is real. One bee has been told
def('hat', 'beekeeper', { words: "beekeeper's hat, beekeeper hat, bee hat, bee veil, beekeeping hat, hat with a veil, beekeeper veil, apiarist hat, hat with a bee", tags: 'garden nature farm summer', ramp: 'sand' }, k => {
  const { cv, x, y, A, D, t, i } = k, { q, back, m: bm } = brim(cv, x, y - 2, 54, 9, A, { up: 1, droop: 2 }), over = cv.part(), s = k.swing;
  // the veil: solid behind the head, only its edges and a net at the back in front
  const v = blob(cv, [[x - 22, y - 2], [x - 24, y + 8], [x - 21, y + 17], [x - 14, y + 21], [x, y + 22], [x + 14, y + 21], [x + 22, y + 16], [x + 25, y + 7], [x + 22, y - 3], [x, y - 2]]), net = (X, Y) => (X + Y) % 4 === 0 || (((X - Y) % 4) + 4) % 4 === 0;
  back.fill(v, '484a77').on(v.where(net), '323353').on(v.edge(), '323353'); const fr = v.where((X, Y) => Y > y && (X > x + 11 + (Y - y) * .1 || X < x - 20)); over.fill(fr.where((X, Y) => net(X, Y)), '625565').fill(v.edge().where((X, Y) => Y > y - 1), '625565').fill(v.edge().where((X, Y) => X < x - 12 && Y > y), '9babb2').fill(cv.curve(smooth([[x + 17, y + 1], [x + 19, y + 9], [x + 15, y + 19]])), '9babb2');
  const h = band(cv, v, y + 19, 3, 2); over.fill(h, A[2]).on(h.where((X, Y) => !h.get(X, Y - 1)), A[1]).on(h.where(X => X % 4 === 0), A[3]);
  const m = cv.rows(x, y - 18, [16, 22, 25, 27, 28, 29, 30, 30, 31, 31, 31, 31, 32, 32, 32, 31]); volume(q, m, A, 9); const wv = m.or(bm); etch(q, wv.where((X, Y) => (Y - y) % 3 === 0 && (X + floor((Y - y) / 3) * 2) % 4 !== 0 && X > x - 10)); ribbon(q, band(cv, m, y - 8, 4, 2), D); etch(q, bm.where((X, Y) => bm.get(X, Y + 1) && !bm.get(X, Y + 2)));
  // daisy, drip of honey, bee
  const fx = x - 9, fy = y - 7; for (let j = 0; j < 7; j++) { const a = j / 7 * TAU; q.fill(cv.ell(fx + 3.4 * cos(a), fy + 3.4 * sin(a), 1.5), a > 1 && a < 3 ? 'c7dcd0' : 'ffffff'); } q.fill(cv.ell(fx, fy, 1.7), 'f9c22b').px('fbff86', [fx - 1, fy - 1]).px('f79617', [fx + 1, fy + 1]);
  const dr = cv.path([[x + 17, y - 1], [x + 17, y + 4]], 1.2, 1.7); over.fill(dr, 'f79617').on(dr.lit(), 'f9c22b').px('ffffff', [x + 16, y + 3]);
  const bx = rnd(x - 13 + 2.5 * cos(TAU * t)), by = rnd(y - 21 + 2 * sin(TAU * 2 * t)); over.stamp(i % 2 ? ['...ww...', '...www..', '.kyWkyk.', 'kyykyyky', 'keykyyk.', '.kykyk..'] : ['........', '...wwwww', '.kyWWkk.', 'kyykyyky', 'keykyyk.', '.kykyk..'], { w: 'ffffff', W: 'c7dcd0', y: 'f9c22b', k: '2e222f', e: 'ffffff' }, bx - 3, by - 3);
  return { q, back, over, top: [x + 1, y - 18], front: [x + 2, y - 12], brim: [x - 26, x + 26, y - 1], cloth: m };
});
// ---------- out of doors
// a snail on the brim, going somewhere, and next year in a paper packet
def('hat', 'garden', { words: "gardening hat, sun hat, sunhat, gardener's hat, gardener hat, floppy hat, floppy sun hat, wide brimmed hat, big sun hat, garden hat", tags: 'garden summer nature spring', ramp: 'sage' }, k => {
  const { cv, x, y, A, D, t } = k, back = inside(k, 32), q = cv.part(), w = k.swing * 1.2;
  const bm = blob(cv, [[x - 34, y + 3 + w], [x - 31, y - 3], [x - 19, y - 7], [x, y - 8], [x + 17, y - 7], [x + 30, y - 2], [x + 35, y + 6 - w], [x + 30, y + 7 - w], [x + 22, y + 2], [x + 12, y + 1], [x, y + .5], [x - 14, y + .7], [x - 22, y + 4], [x - 29, y + 7 + w]]); volume(q, bm, A, 4, CLEAN); back.fill(bm.shift(0, 1).where(X => X > x + 11 || X < x - 16), A[4]); q.on(bm.where((X, Y) => !bm.get(X, Y + 1)), A[3]);
  etch(q, bm.where((X, Y) => bm.get(X, Y + 2) && !bm.get(X, Y + 3))); for (const [a, b, c] of [[-28, 1, 5], [27, 0, 5], [-22, -3, 1]]) etch(q, cv.curve([[x + a, y + b], [x + a - sign(a) * 2, y + c]]).and(bm));
  const m = cv.rows(x + 1, y - 21, [15, 20, 23, 25, 27, 28, 29, 30, 31, 31, 32, 32, 33, 33, 33, 34, 34]); q.lay(shape(cv, m, A, 11, CLEAN), 'd'); const cr = cv.curve(smooth([[x - 7, y - 19], [x + 1, y - 16], [x + 9, y - 18]])).and(m); etch(q, cr); lift(q, cr.shift(0, -1)); seam(q, [[x + 9, y - 19], [x + 14, y - 13], [x + 16, y - 7]]);
  const b = band(cv, m, y - 11, 6, 2); ribbon(q, b, D);
  // seeds, in the band
  const L = cv.at(x + 6, y - 4, -1.42), pk = L.rect(0, -5.4, 19, 5.4), p = shape(cv, pk, 'yellow', 1); p.on(L.rect(15, -7, 20, 7), D[2]).on(L.curve([[15, -5], [15, 5]]), D[3]); const [cx, cy] = L.p(8, 0); p.stamp(['g.g.g', 'ggg.g', '.ggg.', 'ooooo', '.oohd', '.oood', '..od.', '..o..'], { g: '239063', o: 'fb6b1d', h: 'fbb954', d: 'ea4f36' }, cx - 2, cy - 5); q.lay(p, 'dr'); q.on(cv.rect(x - 1, y - 6, x + 13, y - 3).and(b.or(pk)), D[2]).on(cv.rect(x - 1, y - 3, x + 13, y - 3).and(b.or(pk)), D[3]);
  // a daisy as big as she could find, with two leaves
  const fx = x - 11, fy = y - 9; q.fill(cv.poly([[fx - 3, fy + 2], [fx - 11, fy + 1], [fx - 5, fy - 4]]), '1ebc73').on(cv.curve([[fx - 9, fy + 1], [fx - 4, fy]]), '239063'); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU + .2, o = cv.ell(fx + 4.2 * cos(a), fy + 4.2 * sin(a), 2.5, 1.5, a); q.fill(o.shift(1, 1).sub(o), 'a24b6f').fill(o, sin(a) > .5 || cos(a) > .8 ? 'c7dcd0' : 'ffffff'); } volume(q, cv.ell(fx, fy, 2.3), 'yellow', 2);
  // the snail: eyes out, eyes in
  const sx = x + 26, sy = y - 3, e = t > .4 && t < .55 ? 0 : 2; q.fill(cv.cap([sx - 6, sy], [sx + 8, sy + 4], 1.6), 'fdcbb0').on(cv.curve([[sx - 6, sy + 2], [sx + 8, sy + 5]]), 'ab947a').fill(cv.cap([sx - 6, sy], [sx - 8, sy - 4], 1.6, 1.4), 'fdcbb0').fill(cv.curve([[sx - 10, sy - 5], [sx - 10, sy - 5 - e]]).or(cv.curve([[sx - 7, sy - 5], [sx - 7, sy - 5 - e]])), 'fdcbb0').px('2e222f', [sx - 10, sy - 6 - e], [sx - 7, sy - 6 - e]); q.lay(shape(cv, cv.ell(sx + 1, sy - 4, 5.6, 5), 'rose', 5), 'd'); q.on(cv.curve(smooth([[sx + 5, sy - 3], [sx + 2, sy - 7], [sx - 2, sy - 4], [sx, sy - 1], [sx + 2, sy - 3], [sx + 1, sy - 4]])), '753c54');
  return { q, back, top: [x - 2, y - 21], front: [x - 11, y - 9], brim: [x - 33, x + 33, y], cloth: m.or(bm) };
});
// the goat had some of the brim. The mouse has the attic
def('hat', 'farmer', { words: "farmer's hat, straw hat, farmer hat, farm hat, scarecrow hat, hay hat, field hat, harvest hat, country hat, farmer straw hat", tags: 'farm summer nature food', ramp: 'straw' }, k => {
  const { cv, x, y, A, D, t, r } = k, { q, back, m: bm } = brim(cv, x + 1, y - 1, 58, 10, A, { up: 1, droop: 2, lining: '7a3045' });
  // plaited rings, not noise: one darker ring, short radial straws between
  etch(q, bm.where((X, Y) => bm.get(X, Y + 2) && !bm.get(X, Y + 3) && (X * 3) % 7 !== 0)); etch(q, bm.where((X, Y) => (X - x + 60) % 6 === 0 && Y > y - 1 && Y < y + 3)); lift(q, bm.where((X, Y) => (X - x + 60) % 6 === 1 && Y < y + 1 && X < x + 8));
  for (const [a, b, c, d] of [[26, -2, 32, -4], [28, 1, 33, 2], [27, 3, 31, 5], [23, -4, 28, -7]]) q.fill(cv.curve([[x + a, y + b], [x + c, y + d]]), r.pick([A[1], A[2], A[3]]));
  // three bites, at goat height
  const bite = cv.ell(x - 28, y - 3, 3.4).or(cv.ell(x - 24, y - 6, 3), cv.ell(x - 29, y + 2, 2.4)); q.cut(bite); back.cut(bite); q.on(bite.dilate(), A[4]);
  // the mouse, in and out of the torn crown
  const out = beat(t, .1, .9) > .3 ? 0 : 4, mx = x + 4, my = y - 28 + out; q.stamp(['.pp...pp..', 'pggg.pggd.', 'pgggggggd.', '.gggggggdd', '.gkgggkgdd', 'ngkgggkgdd', '.wwgggggdd', '..wwggggd.', '...ggggdd.'], { g: 'c7dcd0', d: '9babb2', k: '2e222f', p: 'f68181', n: 'f04f78', w: 'ffffff' }, mx - 5, my - 4);
  const m = cv.rows(x, y - 22, [20, 23, 25, 26, 27, 28, 28, 29, 29, 30, 30, 30, 31, 31, 31, 31, 31, 31, 31, 31, 30]).sub(cv.poly([[x - 4, y - 24], [x - 2, y - 21], [x, y - 22], [x + 3, y - 20], [x + 6, y - 22], [x + 9, y - 20], [x + 12, y - 24]])), p = shape(cv, m, A, 11);
  const wv = (X, Y) => { const v = Y - y + 60 - rnd(1.8 * (1 - ((X - x) / 15) ** 2)); return [v % 4, (X - x + 60 + (floor(v / 4) % 2) * 4) % 8]; }; etch(p, m.where((X, Y) => { const [v, u] = wv(X, Y); return v === 0 && u < 6; })); lift(p, m.where((X, Y) => { const [v, u] = wv(X, Y); return v === 2 && u < 3 && X < x + 4; })); for (const [a, b, c, d, h] of [[-8, -21, -12, -26, 1], [-4, -22, -5, -27, 1], [13, -20, 18, -24, 2], [10, -21, 13, -26, 2], [15, -14, 19, -16, 3]]) p.fill(cv.curve([[x + a, y + b], [x + c, y + d]]), A[h]); q.lay(p, 'd');
  const b = band(cv, m, y - 8, 5, 2); ribbon(q, b, D); q.on(b.where((X, Y) => (X - x + 40) % 5 === 0 && (Y - y + 20) % 3 === 0), 'ffffff'); for (const [dx, dy, a] of [[16, -4, .7], [16, -6, -.1]]) q.lay(tuft(cv.part(), x + dx - 2, y + dy, a + k.swing * .1, 9, 5, D), 'd'); volume(q, cv.ell(x + 15, y - 5, 2.4), D, 2);
  // the stalk he was chewing
  q.fill(cv.curve(smooth([[x - 12, y - 6], [x - 17, y - 15], [x - 23, y - 19]])), 'a2a947'); for (const [a, b] of [[-22, -19], [-24, -20], [-26, -20], [-28, -19]]) q.fill(cv.dots([x + a, y + b], [x + a - 1, y + b + 1], [x + a, y + b - 1]), 'd5e04b').px('676633', [x + a, y + b + 1]);
  return { q, back, top: [x - 1, y - 22], front: [x - 8, y - 14], brim: [x - 22, x + 28, y - 1], cloth: b };
});
// everything on it is meant to catch fish. This is the first time it has worked
def('hat', 'fisherman', { words: "fishing hat, bucket hat, fisherman's hat, fisherman hat, angler hat, hat with lures, fishing cap, fisher hat, angler's hat", tags: 'water nature summer sea', ramp: 'olive' }, k => {
  const { cv, x, y, A, M, t } = k, back = inside(k, 32), q = cv.part();
  const m = cv.rows(x, y - 23, [19, 23, 25, 26, 27, 27, 28, 28, 29, 29, 30, 30, 31, 31, 32]); volume(q, m, A, 9, CLEAN); const tp = cv.ell(x - .5, y - 21, 11, 2.2); q.on(tp.and(m), A[1]).on(tp.shift(0, 1).sub(tp).and(m), A[3]); seam(q, [[x + 7, y - 20], [x + 9, y - 14], [x + 10, y - 8]]); for (const a of [-1, 3]) q.on(cv.ell(x + a, y - 16, 1), A[4]).px(A[0], [x + a, y - 17]);
  const bm = blob(cv, [[x - 16, y - 10], [x, y - 8.6], [x + 16, y - 10], [x + 22, y - 3], [x + 29, y + 4], [x + 21, y + 5], [x + 11, y + 1.2], [x, y + .6], [x - 14, y + .8], [x - 22, y + 4], [x - 29, y + 3], [x - 22, y - 4]], 4), p = shape(cv, bm, A, 5, CLEAN); stitch(p, [[x - 25, y + 2], [x - 14, y - 2], [x, y - 1.6], [x + 13, y - 2], [x + 25, y + 3]], null, 2, 2); p.on(bm.where((X, Y) => !bm.get(X, Y + 1)), A[4]); q.lay(p, 'd'); back.fill(bm.shift(0, 1).where(X => X > x + 12), A[4]);
  ribbon(q, band(cv, m, y - 12, 4, 1.6), ramp('leather'));
  // spoon, fly, spinner
  q.lay(cv.part().stamp(['...k..', '.wwrr.', 'wrrwwr', 'rrwwrr', 'rwwrre', 'wwrree', '.rree.', '..kk..', '..k.k.', '...kk.'], { r: 'e83b3b', w: 'ffffff', k: '2e222f', e: 'ae2334' }, x - 16, y - 12), 'dr');
  q.lay(tuft(cv.part(), x - 5, y - 11, -2.35, 9, 4, 'sky'), 'r'); q.lay(tuft(cv.part(), x - 5, y - 11, -1.75, 9, 4, 'orange'), 'r'); q.lay(shape(cv, cv.ell(x - 5, y - 9.5, 2.2, 2), 'raspberry', 2), 'd'); q.fill(cv.curve([[x - 5, y - 8], [x - 4, y - 4], [x - 7, y - 4], [x - 7, y - 6]]), '2e222f');
  q.lay(shape(cv, cv.ell(x + 7, y - 8.5, 3, 4.4), M, 3), 'dr'); q.px('ffffff', [x + 6, y - 11], [x + 6, y - 10]).on(cv.curve([[x + 7, y - 9], [x + 8, y - 6]]), M[3]).fill(cv.curve([[x + 7, y - 4], [x + 8, y - 1], [x + 6, y - 1]]), '2e222f');
  // the catch, on a line from the back of the brim
  const s = k.swing * .22, o = [x + 25, y + 4], P = (u, v) => turn([o[0] + u, o[1] + v], o, s), wag = floor(t * 12) % 2; q.fill(cv.curve([o, P(0, 6)]), 'c7dcd0'); const [fx, fy] = P(0, 12); q.stamp(['...k...', '..wbb..', '.wwbbb.', '.wkkbbg', 'wwkkbbg', 'wwwbbgg', 'wwfbbgo', '.wwfbgo', '.wwbbgo', '..wbbg.', '..wbg..', wag ? '..bbg..' : '...bbg.', wag ? '.bb.gg.' : '..bb.gg', wag ? 'bb..g..' : '..b..gg'], { k: '2e222f', w: 'ffffff', b: '8fd3ff', g: '4d9be6', o: 'fb6b1d', f: '4d65b4' }, fx - 3, fy - 6);
  return { q, back, top: [x - 1, y - 23], front: [x + 1, y - 16], brim: [x - 25, x + 25, y + 1], cloth: m.or(bm) };
});
// oilskin so old it has a puncture patch. The rain has not noticed the hat is winning
def('hat', 'souwester', { words: "sou'wester, souwester, rain hat, yellow rain hat, oilskin hat, trawlerman hat, waterproof hat, storm hat, lighthouse keeper hat, fisherman's friend hat", tags: 'sea water wild cold', ramp: 'yellow' }, k => {
  const { cv, x, y, A, D, i, t } = k, back = cv.part(), q = cv.part();
  // one brim: narrow and turned up in front, a long gutter down the neck behind
  const bk = blob(cv, [[x - 22, y - 3], [x - 8, y - 6], [x + 10, y - 11], [x + 19, y - 9], [x + 27, y - 1], [x + 32, y + 9], [x + 34, y + 18], [x + 26, y + 20], [x + 17, y + 17], [x + 14, y + 8], [x + 10, y + 1.4], [x, y + .4], [x - 14, y + .4]]); volume(q, bk, A, 4); q.on(bk.where((X, Y) => X > x + 12 && X - x < 21 + (Y - y) * .32), A[3]).on(bk.where((X, Y) => X > x + 12 && X - x < 15.4 + (Y - y) * .2), A[4]).on(bk.where((X, Y) => !bk.get(X, Y + 1)), A[4]).on(bk.where((X, Y) => !bk.get(X, Y - 1) && X > x + 12), A[1]); back.fill(bk.shift(-1, 1), A[4]).fill(cv.ell(x, y - 1, 16, 3.4), A[4]); etch(q, cv.curve(smooth([[x + 16, y + 14], [x + 25, y + 17], [x + 33, y + 15]])).and(bk));
  const m = cv.rows(x, y - 23, [10, 16, 20, 23, 25, 27, 28, 29, 30, 31, 32, 32, 33, 33, 34, 34, 34, 34, 34]); q.lay(shape(cv, m, A, 12), 'r'); for (const [a, b] of [[-3, -9], [4, 7], [8, 15]]) seam(q, [[x + a * .4, y - 23], [x + (a + b) / 2, y - 15], [x + b, y - 5]]); gloss(q, x - 10, y - 17, 3, 7); q.fill(cv.ell(x, y - 23, 2, 1.2), A[1]);
  // front brim, turned up and full of rain
  const fr = blob(cv, [[x - 25, y - 9], [x - 21, y - 10], [x - 10, y - 6], [x + 4, y - 5], [x + 14, y - 7], [x + 13, y - 2], [x + 4, y + .6], [x - 10, y + .6], [x - 20, y - 1]]), f = shape(cv, fr, A, 3); f.on(fr.where((X, Y) => !fr.get(X, Y + 1)), A[4]).on(cv.curve(smooth([[x - 23, y - 6], [x - 14, y - 3], [x + 2, y - 2], [x + 13, y - 4]])).and(fr), A[3]).on(cv.curve(smooth([[x - 22, y - 7], [x - 12, y - 4], [x, y - 3]])).and(fr), 'ffffff'); q.lay(f, 'u'); q.fill(cv.poly([[x - 23, y - 9], [x - 20, y - 10], [x - 11, y - 7], [x - 14, y - 6]]), '4d9be6').fill(cv.curve([[x - 22, y - 9], [x - 15, y - 7]]), '8fd3ff');
  // the puncture patch
  const pa = cv.rect(x + 3, y - 15, x + 11, y - 9), p = shape(cv, pa, 'black', 2); p.cut(cv.dots([x + 3, y - 15], [x + 11, y - 15], [x + 3, y - 9], [x + 11, y - 9])); p.on(cv.ell(x + 7, y - 12, 2.4, 1.6), D[2]).px(D[1], [x + 6, y - 13]); q.lay(p, 'dr');
  // rain landing
  for (const [a, b, o] of [[-9, -22, 0], [3, -26, 8], [13, -21, 16], [-16, -15, 12]]) { const u = (i + o) % 24; if (u < 3) q.fill(cv.curve([[x + a + 2 - u, y + b - 9 + u * 3], [x + a + 1 - u, y + b - 6 + u * 3]]), '8fd3ff'); else if (u < 5) q.px('ffffff', [x + a - 2, y + b - 1], [x + a + 2, y + b - 1], [x + a, y + b - 2]); else if (u < 7) q.px('8fd3ff', [x + a - 3, y + b - 3], [x + a + 3, y + b - 3]); }
  const dr = floor(t * 24) % 8; q.fill(cv.rect(x + 30, y + 20 + dr, x + 30, y + 21 + dr), '8fd3ff').px('8fd3ff', [x - 25, y - 7 + (dr + 4) % 8]);
  return { q, back, top: [x, y - 23], front: [x - 7, y - 10], brim: [x - 23, x + 28, y - 2], cloth: m };
});
// the glass makes the tweed look very suspicious
def('hat', 'deerstalker', { words: "deerstalker, detective hat, detective's hat, sleuth hat, investigator hat, deerstalker hat, hunting cap, private eye hat, mystery hat", tags: 'city old gentleman mischief wise', ramp: 'sand' }, k => {
  const { cv, x, y, A, D, M } = k, back = inside(k, 32), q = cv.part();
  const chk = (p, m) => { p.on(m.where((X, Y) => (Y - y + 60) % 6 === 0), '9e4539').on(m.where((X, Y) => (X - x + 62) % 6 === 0), '966c6c').on(m.where((X, Y) => (X - x + 62) % 6 === 0 && (Y - y + 60) % 6 === 0), '6e2727'); return p; };
  // a peak at both ends, so he can follow footprints either way
  for (const f of [1, -1]) { const p = blob(cv, [[x + 6 * f, y - 5], [x - 13 * f, y - 7], [x - 23 * f, y - 4], [x - 30 * f, y + 2], [x - 22 * f, y + 2.6], [x - 15 * f, y + .6], [x - 2 * f, y + .6]]); volume(q, p, A, 3, f > 0 ? CLEAN : {}); chk(q, p.where((X, Y) => p.get(X, Y + 1))); q.on(p.where((X, Y) => !p.get(X, Y + 1)), '694f62'); if (f < 0) back.fill(p.shift(0, 1), '45293f'); }
  const m = cv.rows(x, y - 22, [12, 18, 22, 24, 26, 28, 29, 30, 31, 32, 32, 33, 33, 34, 34, 34, 34, 34, 33]); q.lay(chk(shape(cv, m, A, 12, CLEAN), m), 'd');
  // ear flap folded up and tied on top
  const fl = blob(cv, [[x + 2, y - 4], [x, y - 12], [x + 2, y - 20], [x + 8, y - 20], [x + 15, y - 12], [x + 16, y - 4], [x + 9, y - 2.6]]), fp = chk(shape(cv, fl, A, 7), fl.erode()); fp.on(fl.edge(), A[1]).on(fl.edge().where((X, Y) => X + Y > x + y), A[3]); etch(q, fl.dilate().sub(fl).and(q.m), 2); q.lay(fp);
  for (const [f, b] of [[-1, -5], [1, -5]]) { const a = 7 * f, lp = blob(cv, [[x + 4, y - 23], [x + 4 + a * .5, y - 23 + b], [x + 4 + a * 1.3, y - 23 + b * .6], [x + 4 + a, y - 20]]); q.lay(shape(cv, lp, D, 3), 'd'); q.fill(cv.path([[x + 4 + f, y - 22], [x + 4 + f * 4 + k.swing, y - 16]], .9), D[f > 0 ? 3 : 2]); } volume(q, cv.ell(x + 4, y - 23, 2), D, 2);
  // the magnifying glass, tucked in at the front
  const L = cv.at(x - 8, y - 5, -2), h = L.cap([-1, 0], [9, 0], 1.5), [gx, gy] = L.p(17, 0); q.lay(shape(cv, h, 'leather', 2), 'dr'); q.lay(shape(cv, cv.ell(gx, gy, 8), M, 2), 'dr'); const g = cv.ell(gx, gy, 6); q.fill(g, 'fbb954').on(g.where((X, Y) => X > gx + 2 || Y > gy + 3), 'e6904e').on(g.where((X, Y) => abs(X - gx - 1) < 1.1), '966c6c').on(g.where((X, Y) => abs(Y - gy - 1) < 1.1), '9e4539').on(g.where((X, Y) => abs(X - gx - 1) < 1.1 && abs(Y - gy - 1) < 1.1), '6e2727').on(cv.curve([[gx - 4, gy - 1], [gx - 1, gy - 4]]).or(cv.curve([[gx - 4, gy + 1], [gx - 4, gy + 1]])), 'ffffff').on(g.edge().where((X, Y) => X + Y > gx + gy + 4), '8fd3ff');
  return { q, back, top: [x + 3, y - 24], front: [x - 6, y - 9], brim: [x - 27, x + 27, y - 1], cloth: null };
});

// ---------- workshop and track
// why carry a palette when you have a hat
def('hat', 'beret', { words: "beret, artist's beret, artist hat, painter's hat, painter hat, french beret, paint beret, artist cap, beret with paint", tags: 'art craft elegant city', ramp: 'indigo' }, k => {
  const { cv, x, y, A, i } = k, q = cv.part(), s = k.swing * .8;
  // brush through the felt, still wet
  const L = cv.at(x + 9, y - 9, -1.02), h = L.cap([0, 0], [14, 0], 1, 1.5); q.fill(h, 'e83b3b').on(h.lit(), 'f57d4a').on(h.dim(), 'ae2334'); volume(q, L.poly([[14, -2], [18, -2.4], [18, 2.4], [14, 2]]), 'steel', 2); const br = L.blob([[18, -2.6], [22, -3.6], [27, -.4], [22, 3.4], [18, 2.6]]); q.fill(br, 'f9c22b').on(br.lit(), 'fbff86').on(br.dim(), 'f79617');
  const m = blob(cv, [[x - 19, y - 5], [x - 23, y - 11], [x - 17, y - 18], [x - 4, y - 21], [x + 10, y - 19], [x + 23, y - 12], [x + 29 + s, y - 2], [x + 25 + s, y + 3], [x + 16, y - 1], [x, y - 3], [x - 14, y - 3]]); q.lay(shape(cv, m, A, 8)); for (const P of [[[16, -2], [18, -8], [14, -13]], [[8, -4], [11, -9], [9, -13]], [[-15, -4], [-18, -9], [-16, -13]]]) { const c = cv.curve(smooth(P.map(([a, b]) => [x + a, y + b]))).and(m); etch(q, c); lift(q, c.shift(-1, 0).and(m)); }
  q.fill(cv.path([[x + 2, y - 20], [x + 3, y - 23], [x + 5, y - 24]], 1.1), A[2]).px(A[1], [x + 2, y - 23], [x + 3, y - 24]);
  // the palette: five squeezes and the brown they always end in
  for (const [a, b, r1, r2, rp] of [[-15, -13, 3.6, 2.6, 'red'], [-7, -17, 3.8, 2.6, 'yellow'], [3, -16, 3.6, 2.6, 'green'], [-5, -10, 4, 2.6, 'white'], [13, -13, 3.2, 2.4, 'violet']]) { const o = cv.ell(x + a, y + b, r1, r2); q.lay(shape(cv, o, rp, 3), 'dr'); q.px('ffffff', [x + a - 1, y + b - 1]); }
  // red runs over the edge
  const f = i % 24 < 16 ? 0 : 1; q.fill(cv.rect(x - 17, y - 12, x - 16, y - 5), 'e83b3b').fill(cv.ell(x - 16.5, y - 4 + f, 1.4, 1.8), 'e83b3b').px('ae2334', [x - 15, y - 3 + f], [x - 16, y - 7], [x - 16, y - 6]).px('fca790', [x - 17, y - 5]); q.on(cv.curve(smooth([[x - 3, y - 9], [x + 3, y - 8], [x + 8, y - 11]])).and(m), 'ffffff').on(cv.curve(smooth([[x, y - 8], [x + 5, y - 7], [x + 9, y - 10]])).and(m), 'eaaded');
  const c = cv.rows(x, y - 3, [29, 30, 30, 29]); q.lay(shape(cv, c, 'leather', 2)); stitch(q, [[x - 13, y - 1], [x + 14, y - 1]], 'fbb954', 2, 2);
  return { q, back: inside(k), top: [x + 3, y - 23], front: [x - 3, y - 8], cloth: m };
});
// a second face, looking at the sky. He painted the grin himself
def('hat', 'welder', { words: "welding mask, welder's mask, welding helmet, welder mask, welder helmet, welder hat, welding hat, welding hood", tags: 'work machine strong craft', ramp: 'steel', metal: 'brass' }, k => {
  const { cv, x, y, A, D, M, i } = k, back = inside(k, 32), q = cv.part();
  // a cloth cap under the harness
  const c = blob(cv, [[x - 15, y + .5], [x - 15, y - 7], [x - 6, y - 12], [x + 6, y - 13], [x + 15, y - 8], [x + 17, y + 1], [x + 14, y + 4], [x + 9, y + 1], [x, y + .6]]); volume(q, c, D, 6); q.on(c.where((X, Y) => (X - x + 40) % 4 === 0 && (Y - y + 40) % 3 === 0), 'ffffff'); ribbon(q, band(cv, c, y - 5, 3, 1.4), ramp('leather'));
  // the shell, tipped right back, dark inside
  const m = blob(cv, [[x - 21, y - 7], [x - 27, y - 15], [x - 24, y - 27], [x - 13, y - 36], [x + 2, y - 38], [x + 13, y - 32], [x + 20, y - 19], [x + 18, y - 7], [x + 9, y - 6], [x - 3, y - 9], [x - 13, y - 9]]), p = shape(cv, m, A, 10); p.on(m.where((X, Y) => !m.get(X, Y + 2)), A[4]).on(m.where((X, Y) => m.get(X, Y + 2) && !m.get(X, Y + 3)), A[3]); seam(p, [[x + 7, y - 35], [x + 13, y - 22], [x + 12, y - 8]]);
  const L = cv.at(x - 5, y - 26, -.5), fr = L.rect(-10, -7, 9, 6), wn = L.rect(-8, -5, 7, 4); p.fill(fr, '3e3546').on(fr.lit(), '7f708a').fill(wn, '165a4c').on(L.poly([[-8, -5], [7, -5], [7, -2], [-8, 1]]).and(wn), '239063').on(L.poly([[-3, -5], [1, -5], [-3, 4], [-7, 4]]).and(wn), '91db69').on(L.curve([[4, -5], [1, 4]]).and(wn), '1ebc73'); rivets(p, [L.p(-12, 0), L.p(11, -2)], M);
  const mo = L.poly([[-13, 9], [-9, 11], [2, 10], [8, 7], [7, 12], [0, 16], [-8, 16]]).and(m); p.on(mo.dilate(), 'e83b3b').on(mo, 'ffffff').on(L.curve([[-12, 12], [-4, 13.4], [7, 10]]).and(mo), 'e83b3b'); for (const u of [-9, -5, -1, 3]) p.on(L.curve([[u, 9], [u, 17]]).and(mo), 'e83b3b'); p.on(L.rect(-13, -6, -11, 1).and(m), A[0]); q.lay(p, 'd');
  // pivot knob, and the last sparks still going out
  q.lay(shape(cv, cv.ell(x + 14, y - 6, 4.8), M, 3), 'dr'); q.on(cv.curve([[x + 12, y - 4], [x + 16, y - 8]]), M[4]); const u = i % 12; if (u < 8) for (const [a, b, h] of [[-26, -22, -.9], [-15, -36, -.5], [8, -37, .7]]) q.px(u < 3 ? 'ffffff' : u < 5 ? 'fbff86' : 'fb6b1d', [x + a + u * h, y + b - 3 - u * 1.3 + u * u * .24]);
  return { q, back, top: [x - 1, y - 38], front: [x - 12, y - 4], cloth: c };
});
// very fast, for a learner
def('hat', 'racer', { words: "racing helmet, race car helmet, racing driver helmet, crash helmet, motorbike helmet, motorcycle helmet, biker helmet, formula helmet, go kart helmet, race helmet", tags: 'machine travel street strong', ramp: 'white', ramp2: 'red', cover: 'full' }, k => {
  const { cv, x, y, A, B, D, M } = k, back = cv.part(), q = cv.part(), over = cv.part(); back.fill(cv.ell(x + 1, y + 6, 17, 17), '2e222f');
  const m = blob(cv, [[x - 17, y + 1], [x - 19, y - 7], [x - 13, y - 17], [x - 1, y - 22], [x + 12, y - 20], [x + 21, y - 12], [x + 28, y - 9], [x + 24, y - 3], [x + 23, y + 8], [x + 18, y + 19], [x + 8, y + 23], [x + 6, y + 17], [x + 8, y + 9], [x + 5, y + 2], [x - 6, y + .6]]); volume(q, m, A, 11, CLEAN);
  // one stripe from nose to tail, chequers on the side
  const st = cv.path(smooth([[x - 17, y - 8], [x - 9, y - 16], [x + 3, y - 19], [x + 16, y - 13], [x + 27, y - 8]]), 1.9).and(m); q.on(st, B[2]).on(st.where(X => X > x + 12), B[3]).on(st.lit().where(X => X < x + 6), B[1]); etch(q, cv.curve(smooth([[x + 9, y - 6], [x + 17, y - 6], [x + 24, y - 3]])).and(m), 2); etch(q, cv.curve([[x + 20, y - 10], [x + 25, y - 8]]).and(m));
  const cq = m.where((X, Y) => X > x + 7 && Y > y + 8 && Y < y + 20); q.on(cq, 'ffffff').on(cq.where((X, Y) => (floor((X - x) / 3) + floor((Y - y) / 3)) % 2 === 0), '2e222f').on(cq.where((X, Y) => X > x + 18 && (floor((X - x) / 3) + floor((Y - y) / 3)) % 2 !== 0), 'c7dcd0'); q.on(cv.curve(smooth([[x + 6, y + 17], [x + 8, y + 9], [x + 5, y + 2], [x - 6, y + 1], [x - 16, y + 1]])).dilate().and(m), '3e3546');
  // learner plate
  const lp = cv.poly([[x + 10, y - 4], [x + 21, y - 5], [x + 21, y + 6], [x + 10, y + 7]]); q.lay(shape(cv, lp, 'white', 1, CLEAN), 'dr'); q.fill(cv.rect(x + 13, y - 2, x + 14, y + 4).or(cv.rect(x + 13, y + 3, x + 18, y + 4)), D[2]);
  // visor pushed up
  const v = blob(cv, [[x - 21, y - 3], [x - 23, y - 10], [x - 18, y - 17], [x - 8, y - 18], [x + 4, y - 11], [x + 11, y - 4], [x + 7, y - 2], [x - 6, y - 6], [x - 15, y - 4]]), vp = shape(cv, v, 'indigo', 5); vp.on(cv.poly([[x - 18, y - 6], [x - 14, y - 16], [x - 11, y - 17], [x - 15, y - 5]]).and(v), '8fd3ff').on(cv.curve([[x - 11, y - 6], [x - 7, y - 16]]).and(v), 'ffffff').on(v.where((X, Y) => !v.get(X, Y + 1)), 'f9c22b'); q.lay(vp, 'dr'); rivets(q, [[x + 7, y - 4]], M);
  // chin bar
  const ch = blob(cv, [[x - 19, y + 18], [x - 12, y + 18.6], [x, y + 18.6], [x + 9, y + 16], [x + 14, y + 20], [x + 10, y + 25], [x - 4, y + 26], [x - 16, y + 25], [x - 20, y + 22]]), cp = shape(cv, ch, A, 3, CLEAN); cp.on(cv.curve(smooth([[x - 18, y + 22], [x - 6, y + 23], [x + 8, y + 22]])), B[2]); for (const a of [-14, -11, -8]) cp.fill(cv.rect(x + a, y + 20, x + a + 1, y + 21), '3e3546'); over.lay(cp);
  return { q, back, over, top: [x + 1, y - 22], front: [x + 3, y - 14], cloth: m };
});
// it came through a hedge, and a rear light that never got the news that it is day
def('hat', 'cyclist', { words: "bike helmet, cyclist helmet, bicycle helmet, cycling helmet, cycle helmet, skateboard helmet, scooter helmet, push bike helmet", tags: 'street travel city young', ramp: 'lime' }, k => {
  const { cv, x, y, A, D, i } = k, back = inside(k, 32), q = cv.part();
  // teardrop shell with a tail
  const m = blob(cv, [[x - 19, y - 4], [x - 18, y - 11], [x - 9, y - 19], [x + 4, y - 21], [x + 17, y - 16], [x + 27, y - 7], [x + 25, y - 3], [x + 17, y - 1], [x + 6, y - 2], [x - 6, y - 1], [x - 16, y - .6]]); volume(q, m, A, 9, CLEAN);
  // vents: dark slots, each with a lit lip below
  for (const P of [[[-15, -10], [-6, -16], [4, -17], [1, -14], [-7, -12]], [[8, -17], [15, -14], [21, -9], [15, -11], [8, -14]], [[-16, -5], [-7, -9], [2, -10], [0, -7], [-8, -5]], [[6, -10], [14, -8], [20, -5], [13, -4], [5, -6]]]) { const v = cv.poly(smooth([...P, P[0]].map(([a, b]) => [x + a, y + b]), 3)); q.on(v.dilate().and(m), A[3]).on(v, '3e3546').on(v.lit(), '2e222f').on(v.shift(0, 1).sub(v).shift(0, 1).and(m), A[0]); }
  q.on(m.where((X, Y) => !m.get(X, Y + 1)), '3e3546').on(m.where((X, Y) => m.get(X, Y + 1) && !m.get(X, Y + 2)), '625565');
  // straps meet under the ear, and nobody has ever adjusted them
  for (const P of [[[1, 0], [6, 8], [8, 15]], [[17, 0], [13, 9], [8, 15]]]) { const c = cv.path(P.map(([a, b]) => [x + a, y + b]), .8); q.fill(c.where((X, Y) => X > x + 3 || Y < y + 1), '3e3546').on(c.lit(), '625565'); } q.fill(cv.rect(x + 7, y + 13, x + 10, y + 16), D[2]).px(D[1], [x + 7, y + 13], [x + 8, y + 13]); const e = cv.curve(smooth([[x + 8, y + 16], [x + 9, y + 20 + k.swing], [x + 13, y + 21 + k.swing]])); q.fill(e, '3e3546');
  // the hedge
  const L = cv.at(x + 1, y - 16, -1), lf = L.blob([[0, 0], [2, -4], [6, -5], [9, -2.4], [13, 0], [9, 2.4], [6, 5], [2, 4]]); q.fill(L.curve([[-3, 1], [0, 0]]), 'cd683d').fill(lf, 'f79617').on(lf.dim(), 'cd683d').on(lf.lit(), 'f9c22b').on(L.curve([[0, 0], [11, 0]]).or(L.curve([[4, 0], [6, -3]]), L.curve([[4, 0], [6, 3]])), '9e4539');
  const on = i % 8 < 4; q.lay(shape(cv, cv.ell(x + 24, y - 5, 3, 2.6), on ? 'red' : 'rust', 2), 'l'); if (on) q.px('ffffff', [x + 23, y - 6]).fill(cv.curve([[x + 29, y - 7], [x + 31, y - 8]]).or(cv.curve([[x + 29, y - 4], [x + 32, y - 4]])), 'e83b3b');
  return { q, back, top: [x - 3, y - 20], front: [x - 11, y - 9], cloth: m };
});
// new on Saturday. The price tag is part of the look, apparently
def('hat', 'baseball', { words: "baseball cap, baseball hat, ball cap, cap, sports cap, trucker hat, trucker cap, peaked cap, dad cap, kids cap", tags: 'street sport young city plain summer', ramp: 'red' }, k => {
  const { cv, x, y, A, B, D } = k, q = cv.part(), back = inside(k, 30, '45293f');
  const m = cv.rows(x + 1, y - 20, [12, 18, 22, 24, 26, 28, 29, 30, 31, 32, 33, 33, 34, 34, 34, 34, 34, 34, 33, 32]); volume(q, m, A, 12);
  // the front panel is foam, the rest is mesh
  const f = cv.poly(smooth([[x - 2, y - 21], [x - 9, y - 18], [x - 16, y - 10], [x - 17, y], [x + 2, y], [x + 5, y - 9], [x + 3, y - 17], [x - 2, y - 21]], 4)).and(m), wp = shape(cv, f, 'white', 8, CLEAN); q.lay(wp, 'r'); etch(q, m.sub(f).where((X, Y) => (X + Y) % 3 === 0 && Y < y - 3)); seam(q, [[x + 8, y - 19], [x + 13, y - 11], [x + 14, y - 1]]); volume(q, cv.ell(x + 1, y - 20, 2.6, 1.4), A, 2); etch(q, band(cv, m, y - 3, 1, 1.4));
  // patch: a very small mountain with a very big sun
  const e = cv.ell(x - 7, y - 9.5, 6, 5.4), s = shape(cv, e, B, 1), n = e.erode(); s.fill(e, B[3]).fill(n, 'fbb954').on(n.and(cv.ell(x - 6, y - 10, 2.6)), 'e83b3b').on(n.and(cv.poly([[x - 14, y - 4], [x - 10, y - 10], [x - 7, y - 7], [x - 5, y - 9], [x + 1, y - 3]])), '0b8a8f').px('ffffff', [x - 10, y - 9], [x - 11, y - 8], [x - 10, y - 8]); q.lay(s, 'd');
  const v = peak(k, q, A, { len: 15, rise: 6, to: 3, shine: false, tip: 2 }); for (const d of [1, 3]) stitch(q, [[x - 26, y - 3 + d * .6], [x - 14, y - 6 + d], [x - 2, y - 3 + d * .6]], null, 2, 1); q.on(cv.ell(x - 19, y - 3, 2.6, 1.2).and(v), 'f9c22b').on(cv.dots([x - 20, y - 3], [x - 19, y - 4]).and(v), 'fbff86');
  // the tag
  const o = [x + 15, y - 1], P = (a, b) => turn([o[0] + a, o[1] + b], o, k.swing * .25), tg = cv.poly([P(1, 4), P(4, 4), P(7, 7), P(7, 16), P(-2, 16), P(-2, 7)]); q.fill(cv.curve([o, P(2, 5)]), 'c7dcd0').fill(tg, 'ffffff').on(tg.dim(), '9babb2').on(cv.curve([P(0, 9), P(5, 9)]), D[2]).on(cv.curve([P(0, 11), P(4, 11)]).or(cv.curve([P(0, 13), P(5, 13)])), '7f708a').px('3e3546', P(2, 6));
  return { q, back, top: [x + 1, y - 21], front: [x - 7, y - 9], brim: [x - 28, x + 15, y - 1], cloth: m };
});
// the message to his parents is in masking tape
def('hat', 'graduate', { words: "graduation cap, mortarboard, mortar board, graduation hat, graduate hat, academic cap, square cap, degree hat, university hat, college cap", tags: 'school wise book young', ramp: 'black' }, k => {
  const { cv, x, y, A, D, M } = k, back = inside(k, 32), q = cv.part(), s = k.swing;
  const m = cv.rows(x, y - 11, [28, 30, 31, 32, 32, 33, 33, 33, 33, 33, 32, 31]); volume(q, m, A, 6); q.on(band(cv, m, y - 3, 1, 1.5), A[1]); etch(q, cv.curve([[x + 8, y - 10], [x + 9, y]]).and(m)); const pk = cv.poly([[x + 7, y - 1], [x + 16, y - 2], [x + 16, y + 5], [x + 12, y + 7]]); q.lay(shape(cv, pk, A, 2));
  // the board: a square lying flat, one corner forward
  const b = cv.poly([[x - 31, y - 12], [x - 3, y - 24], [x + 31, y - 17], [x + 4, y - 5]]), p = cv.part(); p.fill(b.shift(0, 2), A[4]).fill(b.shift(0, 1), A[3]).fill(b, A[2]).on(cv.poly([[x - 31, y - 12], [x - 3, y - 24], [x + 8, y - 22], [x - 20, y - 9]]).and(b), A[1]).on(b.where((X, Y) => !b.get(X, Y - 1)), A[0]).on(cv.poly([[x + 18, y - 11], [x + 31, y - 17], [x + 16, y - 20], [x + 14, y - 14]]).and(b), A[3]);
  // three strips of tape spell the word
  const w = "HI MUM", T = cv.at(x - 15, y - 13, .2); p.on(b.where((X, Y) => { const u = X - x + 17, v = Y - y + 14 - rnd(u * .13); return u >= 0 && u < 25 && v >= -1 && v < 6; }), 'fdcbb0'); for (let j = 0, u = 1; j < w.length; j++) { if (w[j] !== ' ') text(p, x - 17 + u, y - 14 + rnd(u * .13), w[j], '6e2727', { clip: true }); u += w[j] === ' ' ? 2 : 4; }
  q.lay(p, 'd'); q.lay(shape(cv, cv.ell(x - 1, y - 21, 2.2, 1.3), M, 2), 'd');
  // tassel: over the edge at the back, with a year on it
  const e = [x + 22, y - 14], a = s * .3, P = v => turn([e[0], e[1] + v], e, a); q.fill(cv.curve(smooth([[x, y - 21], [x + 11, y - 19], [x + 21, y - 15]])), M[2]).fill(cv.curve([[x, y - 22], [x + 9, y - 20]]), M[1]).fill(cv.path([e, P(8)], .8), M[2]); const L = cv.at(...P(8), PI / 2 + a), ts = L.poly([[1, -2], [11, -4], [12, 4], [1, 2]]); q.fill(ts, M[2]).on(L.poly([[1, -2], [11, -4], [11, -2], [1, 0]]).and(ts), M[1]); for (const v of [-2, 0, 2]) q.on(L.curve([[3, v * .5], [12, v * 1.3]]).and(ts), M[3]); volume(q, L.ell(0, 0, 2.4, 2.4), M, 2); q.on(L.rect(3, -3, 4, 3).and(ts), D[2]);
  return { q, back, top: [x, y - 21], front: [x - 8, y - 5], cloth: m };
});
// today's paper, folded and carried where nobody can ask for a free look
def('hat', 'newsboy', { words: "newsboy cap, flat cap, paperboy cap, newsboy hat, paper boy hat, baker boy cap, driving cap, ivy cap, tweed cap, cabbie hat", tags: 'city old street work retro poor', ramp: 'ash' }, k => {
  const { cv, x, y, A, B, r } = k, back = inside(k), q = cv.part(), s = k.swing * .6;
  // the paper
  const L = cv.at(x + 8, y - 8, -1.12), np = L.rect(0, -7, 27, 6), p = shape(cv, np, 'white', 1, CLEAN); p.on(L.rect(0, 4, 27, 7), '9babb2').on(L.curve([[0, 4], [27, 4]]), '7f708a'); p.on(L.rect(22, -5, 25, 2).and(np), '2e222f').on(L.curve([[20, -5], [20, 3]]), '7f708a'); for (const u of [18, 16, 14]) p.on(L.curve([[u, -5], [u, -1]]), '9babb2'); p.on(L.rect(13, 0, 18, 3), '7f708a'); q.lay(p);
  // eight panels, all full of hair
  const m = blob(cv, [[x - 20, y - 5], [x - 23, y - 11], [x - 18, y - 18], [x - 5, y - 22], [x + 9, y - 20], [x + 21 + s, y - 13], [x + 24 + s, y - 5], [x + 18, y], [x + 8, y - 2], [x - 8, y - 2]]); q.lay(shape(cv, m, A, 10, CLEAN), 'd');
  const c = [x + 1, y - 20]; m.where((X, Y) => (X * 5 + Y * 3) % 11 === 0 && r.chance(.75)).each((X, Y) => etch(q, cv.dots([X, Y], [X + 1, Y]).and(m))); for (const [a, b, d, e] of [[-10, -14, -17, -4], [-4, -12, -6, -3], [6, -13, 8, -3], [13, -15, 21, -5]]) seam(q, [c, [x + a, y + b], [x + d, y + e]]); q.lay(shape(cv, cv.ell(...c, 2.8, 1.7), B, 2), 'd');
  const h = cv.rows(x + 1, y - 3, [31, 32, 31, 29]); q.lay(shape(cv, h, darker(A), 2)); const v = peak(k, q, A, { len: 8, rise: 5, to: -1, shine: false }); stitch(q, [[x - 21, y - 2], [x - 13, y - 4], [x - 5, y - 1]], null, 2, 1);
  // a pencil stub, for scores
  const P = cv.at(x + 13, y - 1, -2.9), pc = P.cap([0, 0], [12, 0], 1.1); q.fill(pc, 'f9c22b').on(pc.dim(), 'f79617').fill(P.cap([12, 0], [14, 0], .9, .4), 'fdcbb0').px('2e222f', P.p(15, 0)).fill(P.cap([-1, 0], [0, 0], 1.1), 'f68181');
  return { q, back, top: [x, y - 22], front: [x - 11, y - 9], brim: [x - 22, x + 18, y - 1], cloth: m };
});
// the lights on the cup dance to whatever he is listening to
def('hat', 'headphones', { words: "headphones, big headphones, earphones, gaming headphones, dj headphones, studio headphones, music headphones, cans on his ears", tags: 'music young street machine party', ramp: 'violet', cover: 'ears' }, k => {
  const { cv, x, y, A, t, phase } = k, back = inside(k, 30, k.H[4]), q = cv.part(); scalp(k, q);
  // band: hard outside, padded inside
  const P = smooth([[x - 14, y - 1], [x - 13, y - 9], [x - 5, y - 16], [x + 5, y - 16], [x + 13, y - 10], [x + 15, y - 1]]), pd = cv.path(P, 2.6), o = cv.path(P.map(([a, b]) => [a, b - 2]), 2.2); q.lay(shape(cv, pd, BLACK, 3), 'd'); for (let j = 3; j < P.length - 2; j += 4) etch(q, cv.dots(P[j], [P[j][0], P[j][1] + 1])); q.lay(shape(cv, o, A, 3)); q.on(cv.curve([[x - 9, y - 16], [x - 4, y - 18], [x + 3, y - 18]]).and(o), 'ffffff');
  volume(q, cv.rect(x - 16, y - 2, x - 13, y + 0), BLACK, 2); q.lay(shape(cv, cv.rect(x + 12, y - 4, x + 18, y + 2), 'steel', 2), 'd');
  // the cup
  const cx = x + 13, cy = y + 8, cu = cv.ell(cx - 2.4, cy, 7.6, 9); q.lay(shape(cv, cu, BLACK, 4), 'dl'); const sh = cv.ell(cx + 1, cy, 7.4, 8.4); q.lay(shape(cv, sh, A, 5), 'l'); const f = cv.ell(cx + 1, cy, 5, 6); q.on(f, '2e222f').on(f.lit(), '45293f');
  for (let j = 0; j < 4; j++) { const h = rnd(2.5 + 2.2 * sin(TAU * (t * (j % 2 ? 3 : 4) + j * .31)) + (j === 1 || j === 2 ? 2 : 0)), X = rnd(cx) - 2 + j * 2; for (let b = 0; b <= max(0, h); b++) q.on(cv.dots([X, cy + 4 - b]).and(f), b > 4 ? 'f04f78' : b > 2 ? 'f9c22b' : '30e1b9'); }
  const ld = cv.path(smooth([[cx + 4, cy + 7], [cx + 9, cy + 9], [cx + 14, cy + 6 + sin(TAU * phase)], [cx + 19, cy + 14 + sin(TAU * phase + 1)]]), .8); q.fill(ld, '2e222f').on(ld.lit(), '625565'); q.fill(cv.rect(cx + 18, cy + 14 + rnd(sin(TAU * phase + 1)), cx + 20, cy + 18 + rnd(sin(TAU * phase + 1))), ramp("gold")[2]);
  // what leaks out
  const n = (j, a) => { const u = (t + j * .5) % 1; if (u < .8) q.lay(glyph(cv, cx + 10 + 4 * sin(TAU * u + j), cy - 8 - u * 16, 'note', a)); }; n(0, 'yellow'); n(1, 'sky');
  return { q, back, top: [x, y - 19], front: [x - 3, y - 12], cloth: o };
});
// "please hold" since Tuesday
def('hat', 'headset', { words: "headset, call centre headset, call center headset, office headset, microphone headset, telephone headset, customer service headset, pop star headset, head mic", tags: 'city machine work music young', ramp: 'black', cover: '' }, k => {
  const { cv, x, y, A, B, D, H, i } = k, back = inside(k, 30, H[4]), q = cv.part(), m = scalp(k, q), over = cv.part();
  const P = smooth([[x - 12, y - 6], [x - 5, y - 12], [x + 4, y - 12.6], [x + 12, y - 8], [x + 14, y + 1], [x + 13, y + 6]]), b = cv.path(P, 1.3); q.fill(b, A[2]).on(b.lit(), A[1]).on(b.dim(), A[3]);
  // a sticky note about calling somebody back
  const L = cv.at(x + 2, y - 15, -.16 + .04 * k.swing), n = L.rect(-7, -8, 6, 6), p = shape(cv, n, 'yellow', 1); p.fill(n, 'fbff86').on(n.dim(), 'f9c22b').on(L.rect(-7, -8, 6, -6).and(n), 'f9c22b').on(L.curve([[-5, -3], [4, -3]]).or(L.curve([[-5, 0], [2, 0]]), L.curve([[-5, 3], [4, 3]])), '4d65b4').on(L.poly([[2, 6], [6, 6], [6, 2]]), 'cd683d'); q.lay(p, 'd');
  // ear pad and a boom that ends exactly where the words come out
  const e = cv.ell(x + 11, y + 8, 5, 5.8); over.lay(shape(cv, e, A, 4)); over.lay(shape(cv, cv.ell(x + 12.4, y + 8, 3.4, 4.2), B, 3), 'l'); over.fill(cv.ell(x + 12, y + 8, 1.2), D[2]).px(D[0], [x + 11, y + 7]);
  const bm = cv.path(smooth([[x + 10, y + 13], [x + 5, y + 18], [x - 4, y + 20], [x - 11, y + 18]]), .8); over.fill(bm, A[2]).on(bm.lit(), A[0]); over.lay(shape(cv, cv.ell(x - 12.5, y + 17.6, 2.8, 2.2), 'black', 2)); over.px(i % 12 < 8 ? '30e1b9' : '0b5e65', [x + 13, y + 5]);
  return { q, back, over, top: [x + 1, y - 21], front: [x - 4, y - 6], cloth: b };
});
// X marks where he has already looked. The butterfly is the only real discovery
def('hat', 'explorer', { words: "safari hat, explorer hat, explorer's hat, pith helmet, jungle hat, adventurer hat, archaeologist hat, expedition hat, sun helmet, archeologist hat", tags: 'jungle adventure travel desert', ramp: 'sand' }, k => {
  const { cv, x, y, A, B, M, t } = k, back = inside(k, 34), q = cv.part();
  const L = cv.at(x + 9, y - 6, -.92), roll = L.rect(-2, -4, 23, 3), p = shape(cv, roll, 'cream', 3, CLEAN); p.on(roll.where((X, Y) => L.uv(X, Y)[1] > 1), 'ab947a'); q.lay(p); q.lay(shape(cv, L.ell(23, -.5, 2.2, 4), 'cream', 2)); q.on(L.ell(23, -.5, 1, 2.2), '966c6c'); q.on(L.rect(12, -5, 13, 4).and(roll), 'e83b3b').on(L.curve([[17, -3], [20, 0]]).or(L.curve([[20, -3], [17, 0]])), 'e83b3b');
  const bm = blob(cv, [[x - 29, y + 1], [x - 24, y - 5], [x - 14, y - 9], [x, y - 10], [x + 14, y - 9], [x + 25, y - 5], [x + 31, y + 3], [x + 26, y + 6], [x + 17, y + 2.6], [x, y + .6], [x - 15, y + .8], [x - 24, y + 3]]); q.lay(shape(cv, bm, A, 5)); q.on(bm.where((X, Y) => !bm.get(X, Y + 1)), A[4]); back.fill(bm.shift(0, 1).where(X => X > x + 12), '694f62'); stitch(q, [[x - 25, y + 1], [x - 14, y - 2], [x, y - 2], [x + 14, y - 1], [x + 27, y + 3]], null, 2, 2);
  const m = cv.rows(x, y - 26, [9, 15, 19, 22, 24, 26, 27, 28, 29, 30, 31, 31, 32, 32, 33, 33, 33, 34, 34, 34]); q.lay(shape(cv, m, A, 13, { cut: [1.2, .86, .3, .04] }), 'd'); for (const [a, b] of [[-3, -10], [3, 6], [7, 15]]) seam(q, [[x + a * .3, y - 26], [x + (a + b) / 2, y - 18], [x + b, y - 9]]); q.lay(shape(cv, cv.ell(x, y - 26.5, 3, 2), M, 2), 'd'); q.on(cv.dots([x - 6, y - 17], [x - 5, y - 17], [x + 11, y - 17]), A[4]);
  // wound cloth, three turns
  const b = band(cv, m, y - 14, 7, 2.4); ribbon(q, b, B); for (const d of [2, 4]) { const c = band(cv, m, y - 14 + d, 1, 2.4 - d * .3); etch(q, c, 2); } etch(q, cv.curve([[x - 13, y - 14], [x - 7, y - 5]]).and(b)); 
  // butterfly
  const o = t < .4 || sin(TAU * t * 5) > 0, bx = x - 4, by = y - 16; q.stamp(o ? ['..k.....k..', '...k...k...', '.bbb.k.bbb.', 'bwwbbkbbwwb', 'bwbbbkbbbwb', '.bbbbkbbbb.', '..ddbkbdd..', '.ddd.k.ddd.', '..d.....d..'] : ['...k...k...', '....k.k....', '....bkb....', '...bbkb....', '...bwkbb...', '...bbkbb...', '....dkd....', '....dkd....', '....d......'], { k: '2e222f', b: '4d9be6', w: 'ffffff', d: '4d65b4' }, bx - 5, by - 5);
  return { q, back, top: [x, y - 28], front: [x + 2, y - 11], brim: [x - 27, x + 28, y - 1], cloth: m };
});
// the last marshmallow of the summer is still on its stick
def('hat', 'scout', { words: "scout hat, ranger's hat, park ranger hat, campaign hat, camping hat, forest ranger hat, camp hat, drill sergeant hat, mountie style hat, scoutmaster hat", tags: 'forest nature adventure young mountain', ramp: 'olive' }, k => {
  const { cv, x, y, A, M, t } = k, { q, back, m: bm } = brim(cv, x, y - 2, 58, 9, A);
  etch(q, bm.where((X, Y) => bm.get(X, Y + 1) && !bm.get(X, Y + 2) && X % 3 !== 0)); lift(q, bm.where((X, Y) => X < x - 14 && Y < y - 2));
  const st = cv.at(x + 10, y - 8, -.8), h = st.cap([0, 0], [20, 0], .9); q.fill(h, WOOD[3]).on(h.lit(), WOOD[1]); const ma = st.poly([[17, -4.4], [25, -4.4], [26, 0], [25, 4.4], [17, 4.4], [16, 0]]); q.lay(shape(cv, ma, 'white', 4, CLEAN)); q.on(ma.dim(2), 'e6904e').on(ma.dim(), '9e4539').on(st.rect(23, -1, 25, 4).and(ma), 'fbb954'); { const u = t; q.fill(cv.curve(smooth([[x + 28, y - 28], [x + 29 + sin(TAU * u), y - 32], [x + 27 + sin(TAU * u + 1), y - 36]])).where((X, Y) => (Y + floor(t * 12)) % 4 !== 0), 'c7dcd0'); }
  // four dents pinched into a point
  const m = cv.poly(smooth([[x - 16, y - 2], [x - 15, y - 10], [x - 12, y - 18], [x - 6, y - 24], [x, y - 27], [x + 7, y - 24], [x + 13, y - 17], [x + 15, y - 10], [x + 16, y - 2], [x, y], [x - 16, y - 2]], 5)), p = shape(cv, m, A, 9, CLEAN);
  const d1 = blob(cv, [[x - 6, y - 22], [x - 2, y - 24], [x - 2, y - 17], [x - 5, y - 11], [x - 7, y - 16]]), d2 = blob(cv, [[x + 4, y - 24], [x + 8, y - 20], [x + 9, y - 13], [x + 6, y - 13], [x + 4, y - 18]]); etch(p, d1); p.on(d1.dim().where((X, Y) => Y < y - 12), A[0]); etch(p, d2); lift(p, d2.dim()); etch(p, cv.curve(smooth([[x, y - 27], [x + 1, y - 20], [x, y - 12]])).and(m)); q.lay(p, 'd');
  const b = band(cv, m, y - 8, 4, 2); ribbon(q, b, ramp('leather')); q.lay(shape(cv, cv.rect(x + 8, y - 9, x + 12, y - 3), M, 1), 'd'); q.fill(cv.rect(x + 9, y - 7, x + 10, y - 5), '45293f');
  // badge: a little tent
  q.lay(cv.part().stamp(['..ggggg..', '.gbbbbbg.', 'gbbbwbbbg', 'gbbwowbbg', 'gbbwoowbg', 'gbwwoowwg', 'gvvvvvvvg', '.gvvvvvg.', '..ggggg..'], { g: M[2], b: '4d65b4', w: 'ffffff', o: 'fb6b1d', v: '239063' }, x - 12, y - 13), 'dr');
  return { q, back, top: [x, y - 27], front: [x - 8, y - 9], brim: [x - 28, x + 28, y - 1], cloth: m };
});

// ---------- the show
// ladies and gentlemen: the smallest curtain in the world, and what is behind it
def('hat', 'ringmaster', { words: "ringmaster hat, ringmaster's hat, circus hat, showman hat, circus top hat, red top hat, tamer hat, compere hat, showman's hat", tags: 'circus party music rich mischief', ramp: 'red', ramp2: 'yellow', metal: 'gold' }, k => {
  const { cv, x, y, A, B, M, t, i } = k, { q, back } = brim(cv, x, y - 1, 48, 8, A, { up: 4 });
  const m = cv.rows(x + 1, y - 33, [34, 36, 36, 36, 36, 35, 35, 34, 34, 33, 33, 32, 32, 31, 31, 30, 30, 30, 29, 29, 29, 29, 29, 29, 29, 29, 29, 30, 30, 30, 30, 31], [3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 1, 0]); volume(q, m, A, 9);
  const tp = cv.ell(x + 4, y - 32, 17, 2.6); q.fill(tp, A[1]).on(tp.where(X => X > x + 8), A[2]).on(tp.shift(0, 1).sub(tp).and(m), A[4]); { const g = band(cv, m, y - 31, 3, 2); ribbon(q, g, B); etch(q, g.where((X, Y) => (X + Y) % 4 === 0)); } seam(q, [[x + 12, y - 28], [x + 9, y - 18], [x + 9, y - 9]]); q.lay(cv.part().stamp(['..k..', '.kyk.', 'kyyyk', '.kyk.', '..k..'], { k: B[3], y: B[1] }, x + 10, y - 21));
  const b = band(cv, m, y - 8, 5, 2); ribbon(q, b, BLACK); for (let j = -2; j < 3; j++) q.lay(glyph(cv, x + j * 6.5, y - 4 + (j === 0 ? 0 : -abs(j) * .4), 'gem', M));
  // the stage: gold frame, black inside, two curtains, two eyes
  const f = cv.rect(x - 14, y - 27, x + 1, y - 11); q.lay(shape(cv, f, M, 2), 'd'); const s = cv.rect(x - 12, y - 25, x - 1, y - 12); q.fill(s, '2e222f'); const op = beat((t + .56) % 1, .16, .98) ** .4 * 5, lion = op > 3;
  if (lion) q.stamp(['.mmmmmm.', 'mmffffmm', 'mfkffkfm', i % 24 > 3 && i % 24 < 6 ? 'mffffffm' : 'mfkffkfm', 'mffnnffm', 'mfwkkwfm', '.mwwwwm.'], { m: 'cd683d', f: 'f9c22b', k: '2e222f', n: '9e4539', w: 'ffffff' }, x - 10, y - 19);
  for (const [l, g] of [[x - 12, 1], [x - 1, -1]]) { const w = 6 - op + .6, c = cv.where((X, Y) => { const u = (X - l) * g, v = Y - y + 25; return u >= 0 && u < w + (v < 4 ? 3 : v > 9 ? 1.4 : 0) && Y <= y - 12 && Y >= y - 25; }, x - 12, y - 25, x - 1, y - 12); q.on(c, '905ea9').on(c.where(X => (X - x + 60) % 3 === 0), '6b3e75').on(c.where(X => (X - x + 60) % 3 === 2 && g > 0), 'a884f3'); } q.on(cv.rect(x - 12, y - 25, x - 1, y - 24), 'f9c22b').on(cv.dots([x - 11, y - 23], [x - 8, y - 23], [x - 5, y - 23], [x - 2, y - 23]), 'f9c22b');
  // footlights
  for (const a of [-14, -10, -6, -2, 1]) q.px((a + 14 + (i >> 1)) % 3 ? 'fbff86' : 'fb6b1d', [x + a, y - 11]); gloss(q, x + 4, y - 25, 2, 8);
  return { q, back, top: [x + 4, y - 34], front: [x + 9, y - 16], brim: [x - 23, x + 23, y - 4], cloth: m };
});
// the trick went wrong years ago. The rabbit likes it up there, and the silks have not stopped since
def('hat', 'magician', { words: "magician's hat, magician hat, conjurer hat, conjuror hat, rabbit in a hat, rabbit out of a hat, magic trick hat, magic show hat, illusionist hat, bunny in a hat", tags: 'magic elegant circus gentleman party', ramp: 'black' }, k => {
  const { cv, x, y, A, D, t, i } = k, { q, back } = brim(cv, x, y - 1, 46, 8, A, { up: 3 }), s = k.swing;
  // knotted silks, still coming
  const f = u => [x + 8 + 27 * u, y - 25 - 10 * sin(PI * min(1, u * 1.2)) + 22 * u * u + 1.8 * u * sin(TAU * (u * 1.2 - k.phase))]; ['red', 'yellow', 'sky', 'green', 'violet'].forEach((rp, j) => { const a = f(j / 5), c = f((j + 1) / 5), an = Math.atan2(c[1] - a[1], c[0] - a[0]), d = hypot(c[0] - a[0], c[1] - a[1]), L = cv.at(...a, an), w = shape(cv, cv.poly(smooth(L.pts([[0, -1], [d * .35, -3.6], [d * .7, -3], [d, -1], [d, 1], [d * .75, 3.4], [d * .4, 2.8], [0, 1], [0, -1]]), 3)), rp, 4); etch(w, L.curve([[1, 0], [d - 1, .6]])); q.lay(w, 'd'); q.fill(cv.ell(...c, 1.5), ramp(rp)[3]); });
  // rabbit: one ear always listening
  const tw = beat(t, .35, .5) * 4, blink = i % 24 > 20; for (const [ax, tx, ty] of [[-5, -10 - tw, -49 + tw], [2, 5 + s, -51]]) { const ear = blob(cv, [[x + ax - 2, y - 33], [x + (ax + tx) / 2 - 3, y - 41], [x + tx, y + ty], [x + (ax + tx) / 2 + 3, y - 41], [x + ax + 3, y - 33]]); q.lay(shape(cv, ear, 'white', 4, CLEAN)); q.on(ear.erode().erode().and(cv.rect(0, 0, 255, y - 35)), 'ed8099'); }
  const h = cv.ell(x - 1, y - 28, 8, 7.4); q.lay(shape(cv, h, 'white', 6, CLEAN)); if (blink) q.fill(cv.rect(x - 6, y - 28, x - 5, y - 28).or(cv.rect(x + 1, y - 28, x + 3, y - 28)), '2e222f'); else { q.fill(cv.rect(x - 6, y - 30, x - 5, y - 28).or(cv.rect(x + 1, y - 30, x + 2, y - 28)), 'ae2334').px('ffffff', [x - 6, y - 30], [x + 1, y - 30]).px('2e222f', [x - 5, y - 28], [x + 2, y - 28]); } q.fill(cv.rect(x - 4, y - 27, x - 2, y - 27), 'f04f78').px('f04f78', [x - 3, y - 26]).px('ed8099', [x + 5, y - 27], [x + 4, y - 27]);
  const m = cv.rows(x, y - 24, [32, 33, 33, 33, 32, 32, 31, 31, 30, 30, 30, 29, 29, 29, 29, 29, 29, 29, 29, 30, 30, 30, 30]); q.lay(shape(cv, m, A, 9)); q.on(band(cv, m, y - 25, 2, 2), A[1]).on(band(cv, m, y - 25, 1, 2).where(X => X < x + 2), A[0]); for (const X of [x - 6, x + 5]) q.lay(shape(cv, cv.ell(X, y - 22.4, 2.8, 2.2), 'white', 2, CLEAN), 'd'); gloss(q, x - 9, y - 18, 3, 8);
  const b = band(cv, m, y - 9, 5, 2); ribbon(q, b, D);
  // an ace, in case, and a wand
  const L = cv.at(x + 9, y - 6, -1.3), c = L.rect(0, -4.5, 13, 4.5), p = shape(cv, c, 'white', 1, CLEAN); p.stamp(['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], { r: 'e83b3b' }, L.p(7, 0)[0] - 2, L.p(7, 0)[1] - 2); q.lay(p, 'dr'); q.on(cv.rect(x + 3, y - 7, x + 16, y - 4).and(b), D[2]).on(cv.rect(x + 3, y - 4, x + 16, y - 4).and(b), D[3]);
  return { q, back, top: [x - 1, y - 35], front: [x - 6, y - 14], brim: [x - 22, x + 22, y - 3], cloth: m };
});
// the bell works. Please do not ring it
def('hat', 'bellhop', { words: "bellhop hat, bellhop cap, bellboy hat, bell boy hat, pillbox hat, porter hat, hotel hat, lift boy hat, elevator operator hat, page boy hat", tags: 'city travel old elegant work', ramp: 'red', metal: 'gold' }, k => {
  const { cv, x, y, A, M, i } = k, back = inside(k, 30, k.H[4]), q = cv.part(); scalp(k, q);
  // a drum worn at an angle
  const L = cv.at(x - 1, y - 6, -.12), m = L.poly([[-15, 3], [-14, -9], [14, -9], [15, 3], [8, 5], [-8, 5]]), p = shape(cv, m, A, 6), tp = L.ell(0, -9, 14.4, 3); p.fill(tp, A[1]).on(tp.where((X, Y) => L.uv(X, Y)[0] > 5), A[2]).on(tp.shift(0, 1).sub(tp).and(m), A[4]);
  const br = (v, h) => m.where((X, Y) => { const [u, w] = L.uv(X, Y), z = v + 1.8 * (1 - (u / 15) ** 2); return w >= z && w < z + h; }); for (const [v, h] of [[-6.6, 1], [1.2, 2]]) { const b = br(v, h); p.on(b, M[2]).on(b.where(X => X < x), M[1]).on(b.where(X => X > x + 8), M[3]); } for (const u of [-10, -2, 6]) { const [a, b] = L.p(u, -2 + 1.8 * (1 - (u / 15) ** 2)); p.lay(shape(cv, cv.ell(a, b, 2), M, 2), 'dr'); p.px(M[0], [a - 1, b - 1]); } q.lay(p, 'd');
  // strap round the back of the ear
  const st = cv.path(smooth([[x + 13, y - 3], [x + 15, y + 5], [x + 11, y + 14], [x + 5, y + 18]]), .7); q.fill(st, M[3]).on(st.lit(), M[1]);
  // desk bell instead of a button
  const [bx, by] = L.p(0, -10), r = i % 24, hit = r > 15 && r < 21; q.fill(cv.rect(bx - 6, by - 1, bx + 6, by), BLACK[3]).on(cv.rect(bx - 6, by - 1, bx + 3, by - 1), BLACK[1]); const bl = cv.rows(bx + (hit && r % 2 ? 1 : 0), by - 7, [4, 8, 10, 11, 12, 12]); q.lay(shape(cv, bl, 'silver', 4), 'd'); q.px('ffffff', [bx - 3, by - 5], [bx - 3, by - 4]).fill(cv.rect(bx - 1, by - 9 + (hit ? 1 : 0), bx + 1, by - 8), 'c7dcd0').px('7f708a', [bx + 1, by - 8]); if (hit) q.fill(cv.curve([[bx - 9, by - 7], [bx - 11, by - 9]]).or(cv.curve([[bx + 9, by - 7], [bx + 11, by - 9]]), cv.curve([[bx - 9, by - 3], [bx - 12, by - 3]]), cv.curve([[bx + 9, by - 3], [bx + 12, by - 3]])), 'fbff86');
  // key to room 7, never returned
  const o = [x + 16, y - 4], P = (a, b) => turn([o[0] + a, o[1] + b], o, k.swing * .3), tg = cv.poly([P(-3, 4), P(0, 2), P(4, 4), P(4, 13), P(-3, 13)]); q.fill(cv.curve([o, P(0, 4)]), M[2]); q.lay(shape(cv, tg, 'blue', 2)); const [tx, ty] = P(0, 6); text(q, tx - 1, ty, '7', 'ffffff');
  return { q, back, top: [bx, by - 9], front: [x - 8, y - 5], cloth: m };
});
// straight off the washing line, peg and all
def('hat', 'bandana', { words: "bandana, bandanna, do-rag, durag, biker bandana, pirate bandana", tags: 'pirate street sea west music', ramp: 'red' }, k => {
  const { cv, x, y, A, phase } = k, back = inside(k), q = cv.part(), s = TAU * phase;
  // two tails from the knot
  for (const [dy, l, o, w0] of [[1, 20, 1.6, 3], [-1, 23, 0, 3.4]]) { const c = [0, .33, .66, 1].map(u => [x + 17 + l * u, y - 1 + dy + (dy > 0 ? 9 : 3) * u + 2.4 * u * sin(s * 1 - u * 5 + o)]), up = c.map(([a, b], j) => [a, b - w0 * [.5, 1, 1.1, .4][j]]), dn = c.map(([a, b], j) => [a, b + w0 * [.5, 1, 1.2, .9][j]]).reverse(), m = cv.poly(smooth([...up, ...dn, up[0]], 4)); q.lay(shape(cv, m, dy > 0 ? darker(A) : A, 3), 'd'); q.on(cv.dots(c[1], [c[1][0] + 1, c[1][1]], c[2], [c[2][0] + 1, c[2][1]]).and(m), 'ffffff'); }
  const m = blob(cv, [[x - 16, y + .4], [x - 16, y - 7], [x - 10, y - 14], [x, y - 17], [x + 10, y - 14], [x + 17, y - 6], [x + 18, y + 2], [x + 13, y + 3], [x + 8, y + 1], [x, y + .6]]); q.lay(shape(cv, m, A, 9)); for (const P of [[[16, 0], [6, -4], [-6, -4]], [[16, -2], [8, -9], [-2, -12]], [[15, -4], [12, -10]]]) { const c = cv.curve(smooth(P.map(([a, b]) => [x + a, y + b]))).and(m); etch(q, c); lift(q, c.shift(0, -1).and(m)); }
  // paisley, large enough to read as paisley
  for (const [a, b, f] of [[-11, -9, 0], [-2, -13, 1], [2, -5, 0]]) q.stamp(['.www.', 'wwkww', 'wkwkw', '.wkww', '..www', '....w'], { w: 'ffffff', k: A[3] }, x + a - 2, y + b - 2, { clip: true, flip: !!f }); q.on(cv.dots([x - 7, y - 13], [x - 5, y - 7], [x - 5, y - 6], [x - 4, y - 7], [x - 4, y - 6], [x + 5, y - 10], [x + 6, y - 10], [x + 5, y - 9], [x + 6, y - 9], [x - 14, y - 4], [x - 13, y - 4], [x + 9, y - 4], [x + 10, y - 4]).and(m), 'ffffff');
  const h = band(cv, m, y - 2, 2, 1.4); q.on(h.where((X, Y) => X < x + 10 && !h.get(X, Y - 1)), A[1]).on(h.where((X, Y) => !h.get(X, Y + 1)), A[4]);
  q.lay(shape(cv, cv.ell(x + 17, y - 1, 3.2, 3.6), A, 3), 'dl'); etch(q, cv.curve([[x + 16, y - 3], [x + 18, y + 1]]));
  // the peg
  const G = cv.at(x + 7, y - 13, -1.25), pg = (a, b, c, d) => cv.poly([G.p(a, b), G.p(c, b), G.p(c, d), G.p(a, d)]); for (const [v0, v1, c] of [[-3, -.6, 'fbb954'], [.8, 3.2, 'cd683d']]) { const g = pg(-2, v0, 13, v1); q.cut(g.dilate().sub(m)).fill(g, c).on(g.dim(), c === 'fbb954' ? 'e6904e' : '9e4539'); } q.fill(pg(-1, -.4, 6, .6), '9e4539').fill(pg(5, -3.4, 7, 3.6), '9babb2').on(pg(5, -3.4, 7, -1), 'ffffff');
  return { q, back, top: [x - 4, y - 16], front: [x - 8, y - 6], cloth: m };
});
// staff are allowed one lolly a day, and this is where it is kept
def('hat', 'icecreamseller', { words: "ice cream seller hat, paper hat, ice cream man hat, soda jerk hat, garrison cap, diner hat, ice cream vendor hat, fast food worker hat, burger flipper hat, side cap", tags: 'sweet food summer retro shop', ramp: 'white', ramp2: 'raspberry' }, k => {
  const { cv, x, y, A, B, t } = k, back = inside(k, 30, k.H[4]), q = cv.part(), W = A[2] === WHITE[2] ? ['ffffff', 'ffffff', 'ffffff', 'c7dcd0', '9babb2'] : A; scalp(k, q);
  // candy stripes behind, sharp at both ends
  const c = cv.poly([[x - 17, y - 3], [x - 22, y - 17], [x - 8, y - 20], [x + 8, y - 21], [x + 24, y - 19], [x + 17, y - 2]]), p = shape(cv, c, W, 4, CLEAN), sr = c.where((X, Y) => ((X - x + (Y - y) * .25 + 66) % 6) < 3); p.on(sr, B[2]).on(sr.where(X => X < x - 8), B[1]).on(sr.where(X => X > x + 9), B[3]).on(c.where((X, Y) => !c.get(X, Y - 1)), W[0]); q.lay(p, 'd');
  // the turned-up side, dipping in the middle
  const f = cv.poly(smooth([[x - 18, y - 1], [x - 22, y - 13], [x - 8, y - 9], [x + 2, y - 7], [x + 12, y - 9], [x + 23, y - 15], [x + 18, y - 1], [x, y + .6], [x - 18, y - 1]], 3)), e = shape(cv, f, W, 4, CLEAN); e.on(f.where((X, Y) => f.get(X, Y - 1) && !f.get(X, Y - 2)), B[2]).on(f.where((X, Y) => !f.get(X, Y + 1)), W[4]).on(cv.curve([[x + 13, y - 8], [x + 12, y - 1]]).and(f), W[3]); q.lay(e, 'd');
  // one scoop never reached its cone
  const sc = cv.part(), m = blob(cv, [[x - 9, y - 19], [x - 9, y - 27], [x - 2, y - 32], [x + 6, y - 32], [x + 13, y - 26], [x + 13, y - 19], [x + 11, y - 14], [x + 9, y - 18], [x + 6, y - 17], [x + 4, y - 11], [x + 1, y - 12], [x, y - 18], [x - 4, y - 16], [x - 7, y - 18]], 4), P = ['ffffff', 'fdcbb0', 'ed8099', 'cf657f', 'a24b6f']; volume(sc, m, P, 9); for (const [a, b, h] of [[-3, -25, '6e2727'], [4, -28, '6e2727'], [8, -22, '6e2727'], [1, -21, '6e2727'], [-6, -22, 'c32454'], [5, -23, 'c32454']]) sc.on(cv.rect(x + a, y + b, x + a + 1, y + b), h); q.lay(sc, 'dr'); gloss(q, x - 3, y - 29, 2, 4);
  const w = cv.at(x + 9, y - 28, -.75), wf = w.poly([[-2, -3], [11, -3.4], [11, 3.4], [-2, 3]]), wp = shape(cv, wf, 'straw', 2); etch(wp, wf.where((X, Y) => { const [u, v] = w.uv(X, Y); return rnd(u + v) % 4 === 0 || rnd(u - v + 12) % 4 === 0; })); q.lay(wp, 'l'); volume(q, cv.ell(x + 1, y - 34, 3), 'red', 3); q.px('ffffff', [x, y - 35]).fill(cv.curve(smooth([[x + 1, y - 37], [x + 3, y - 41], [x + 7, y - 42]])), '239063');
  const u = floor(t * 24) % 24; if (u < 12) q.fill(cv.rect(x + 3, y - 10 + rnd(u * .8), x + 4, y - 9 + rnd(u * .8)), 'ed8099');
  q.stamp(['.ppp.', 'phppd', 'ppppd', 'cocoo', '.oco.', '.coo.', '..o..'], { p: 'ed8099', h: 'ffffff', d: 'cf657f', c: 'cd683d', o: 'fbb954' }, x - 15, y - 9);
  return { q, back, top: [x + 1, y - 37], front: [x - 12, y - 6], cloth: c };
});
// it does not lift him off the ground, but the gauge says he is nearly there
def('hat', 'propeller', { words: "propeller hat, propeller cap, propeller beanie, helicopter hat, spinning hat, hat with a propeller, beanie with a propeller, copter hat", tags: 'sky young mischief machine party', ramp: 'red', ramp2: 'yellow' }, k => {
  const { cv, x, y, A, B, D, i } = k, back = inside(k), q = cv.part(), m = cv.rows(x, y - 18, [10, 16, 20, 23, 25, 27, 28, 29, 30, 31, 32, 32, 33, 33, 33, 33, 33, 32]);
  // panels in two colours, each shaded as part of the same ball
  const u = (X, Y) => (X - x) / (17 * Math.sqrt(max(.04, 1 - ((Y - y + 1) / 20) ** 2))), pan = [[-2, -.72, B], [-.72, -.12, A], [-.12, .55, B], [.55, 2, A]]; for (const [a, b, rp] of pan) { const p = shape(cv, m, rp, 11); p.cut(m.where((X, Y) => u(X, Y) < a || u(X, Y) >= b)); q.lay(p); } for (const [a] of pan.slice(1)) etch(q, m.where((X, Y) => u(X, Y) >= a && u(X - 1, Y) < a), 1); gloss(q, x - 8, y - 13, 2, 5);
  // gauge
  const g = cv.ell(x - 7, y - 6, 4.6), wob = sin(TAU * i / 12) * .25; q.lay(shape(cv, g, 'steel', 2), 'dr'); q.fill(cv.ell(x - 7, y - 6, 3.2), 'ffffff').on(cv.dots([x - 10, y - 6], [x - 9, y - 8], [x - 7, y - 9], [x - 5, y - 8]), '7f708a').on(cv.curve([[x - 7, y - 5], [x - 7 + 3 * cos(-1.1 + wob), y - 5 + 3 * sin(-1.1 + wob)]]), 'e83b3b').px('2e222f', [x - 7, y - 5]);
  peak(k, q, D, { len: 6, rise: 4, to: 2 });
  // blades, on a spring that has seen too many landings
  q.lay(coil(cv, [[x, y - 18], [x, y - 22], [x, y - 25]], 1.8, 2.4, 'steel')); const a = TAU * i / 8, w = 17 * cos(a), X = x, Y = y - 26, dy = 1.6 * sin(a); for (const f of (cos(a) > 0 ? [-1, 1] : [1, -1])) { const bl = blob(cv, [[X, Y], [X + f * w * .45, Y - 2.6 + f * dy], [X + f * w, Y - 1.6 + f * dy], [X + f * w * 1.02, Y + 1 + f * dy], [X + f * w * .5, Y + 1.6 + f * dy]], 4), rp = f * cos(a) < 0 ? B : A; q.fill(bl, rp[2]).on(bl.lit(), rp[1]).on(bl.dim(), rp[3]); } volume(q, cv.ell(X, Y - .5, 2.4), D, 2); q.px('ffffff', [X - 1, Y - 1]);
  if (abs(cos(a)) < .9) for (const f of [-1, 1]) q.fill(cv.curve(smooth([[X + f * 12, Y + f * 2 - 1], [X + f * 16, Y + f], [X + f * 18, Y - f]])).where(Q => Q % 3 !== 0), 'c7dcd0');
  return { q, back, top: [x, y - 28], front: [x - 7, y - 6], brim: [x - 20, x + 15, y - 1], cloth: null };
});
// court is in session, and one curler did not make it out in time
def('hat', 'judge', { words: "judge's wig, judge wig, powdered wig, white wig, court wig, lawyer wig, barrister wig, wig, old fashioned wig, george washington wig", tags: 'old wise school elegant rich', ramp: 'white', cover: 'full' }, k => {
  const { cv, x, y, A } = k, back = inside(k, 32, '625565'), q = cv.part(), s = k.swing * .8;
  // queue and bow
  const qu = blob(cv, [[x + 14, y + 11], [x + 21, y + 12], [x + 25 + s, y + 20], [x + 22 + s, y + 26], [x + 18 + s, y + 20]]); q.lay(shape(cv, qu, A, 4)); for (const [a, b, c, d] of [[7, -5, 8, 1], [-5, -4, -6, 2]]) q.lay(shape(cv, cv.poly([[x + 19, y + 13], [x + 19 + a, y + 13 + b], [x + 19 + c, y + 14 + d]]), 'black', 2)); q.fill(cv.ell(x + 19, y + 13, 1.8), '625565');
  // the crown: parted in the middle, brushed flat, frizzed at the edge
  const m = blob(cv, [[x - 16, y + .4], [x - 19, y - 5], [x - 15, y - 13], [x - 6, y - 17], [x - 1, y - 15], [x + 5, y - 18], [x + 14, y - 14], [x + 20, y - 5], [x + 21, y + 4], [x + 14, y + 5], [x + 9, y + 1], [x, y + .4]]), p = shape(cv, m, A, 9, CLEAN); strands(p, [[[x - 1, y - 14], [x - 9, y - 11], [x - 14, y - 2]], [[x - 1, y - 13], [x - 5, y - 8], [x - 7, y - 1]], [[x, y - 14], [x + 9, y - 10], [x + 15, y + 1]], [[x, y - 13], [x + 4, y - 8], [x + 6, y - 1]]]); etch(p, cv.curve([[x - 1, y - 15], [x - 1, y - 4]]), 2); q.lay(p);
  // rolls over the forehead edge and down behind the ear, each showing its end
  for (const [a, b, w] of [[-14, -1, 3.6], [-7, -2.4, 3.6], [0, -2.4, 3.6]]) { const o = cv.ell(x + a, y + b - .8, w, 2.6); q.lay(shape(cv, o, A, 3, CLEAN), 'ru'); q.on(cv.curve([[x + a - 1, y + b - 1], [x + a + 1, y + b - 1]]).and(o), A[3]); }
  for (const [a, b, w] of [[14, 3, 7.4], [15, 10, 7.8], [14, 17, 7]]) { const o = cv.ell(x + a, y + b, w, 4); q.lay(shape(cv, o, A, 4, CLEAN), 'd'); const e = cv.ell(x + a - w + 3, y + b, 3.4, 3.6); q.on(e, A[1]).on(e.edge(), A[4]).on(cv.ell(x + a - w + 3.4, y + b + .4, 1.3).edge(), A[3]); }
  // the curler
  const c = cv.rect(x - 1, y - 21, x + 11, y - 14).sub(cv.dots([x + 11, y - 21], [x + 11, y - 14])); q.lay(shape(cv, c, 'pink', 4), 'd'); for (let u = 2; u < 12; u += 3) for (const v of [-19, -16]) q.on(cv.rect(x + u, y + v, x + u + 1, y + v), 'a24b6f'); q.lay(shape(cv, cv.ell(x - 1, y - 17.5, 2.4, 4), 'pink', 1)); q.on(cv.ell(x - 1, y - 17.5, 1.1, 2.4), '831c5d').fill(cv.curve([[x + 3, y - 13], [x + 15, y - 13]]), '3e3546').px('c7dcd0', [x + 16, y - 13], [x + 16, y - 14]);
  return { q, back, top: [x + 6, y - 20], front: [x - 8, y - 9], cloth: m };
});
// the experiment was a success. Nobody will say which part
def('hat', 'labgoggles', { words: "lab goggles, safety goggles, science goggles, scientist goggles, chemistry goggles, mad scientist hair, goggles on the head, goggles on head, protective goggles, safety glasses on the head, lab glasses", tags: 'science school machine mischief', ramp: 'lime' }, k => {
  const { cv, x, y, A, H, t } = k, back = inside(k, 30, H[4]), q = cv.part();
  // hair blown up and back
  for (const [a, b, an, l, w] of [[13, -5, -.35, 14, 8], [10, -9, -.8, 16, 9], [4, -11, -1.25, 17, 9], [-10, -7, -2.5, 9, 7], [-4, -10, -1.85, 15, 9]]) q.lay(tuft(cv.part(), x + a, y + b, an + k.swing * .05, l, w, H), 'r'); scalp(k, q);
  // singed ends, still going
  for (const [a, b] of [[9, -27], [21, -20], [-8, -24]]) { const e = cv.ell(x + a, y + b, 2.8); q.on(e, '3e3546').on(cv.ell(x + a, y + b + 1.6, 1.6), '625565'); } for (let j = 0; j < 3; j++) { const u = (t + j / 3) % 1, X = x + 10 + 2.4 * sin(TAU * u + j), Y = y - 30 - u * 13; if (u < .85) q.fill(cv.ell(X, Y, 1 + u * 1.8), u < .5 ? 'c7dcd0' : '9babb2').on(cv.ell(X - .8, Y - .8, u * 1.6), 'ffffff'); }
  const st = cv.where((X, Y) => X > x - 17 && X < x + 17 && abs(Y - (y - 5 + 2 * (1 - ((X - x) / 17) ** 2))) < 1.7, x - 17, y - 9, x + 17, y); q.on(st, A[2]).on(st.lit(), A[1]).on(st.dim(), A[3]);
  // one big clear mask over the forehead
  const f = blob(cv, [[x - 19, y - 4], [x - 18, y - 11], [x - 10, y - 13], [x + 1, y - 12], [x + 7, y - 9], [x + 7, y - 2], [x + 1, y - .6], [x - 5, y - 2.6], [x - 11, y - .8], [x - 17, y - 1]]), p = shape(cv, f, A, 2), g = f.erode().erode(); p.fill(g, '8fd3ff').on(g.where((X, Y) => X > x - 3 || Y > y - 5), '4d9be6').on(g.where((X, Y) => abs(X + Y - (x + y - 20)) < 2 || X + Y === x + y - 15), 'ffffff').on(g.where((X, Y) => abs(X + Y - (x + y - 7)) < 1), '8fd3ff'); for (const [a, b] of [[-15, -12], [3, -11]]) p.on(cv.dots([x + a, y + b], [x + a + 1, y + b], [x + a + 3, y + b]), A[4]); q.lay(p, 'd');
  // something green got out
  const s = cv.ell(x - 3, y - 9, 3, 2.4).or(cv.rect(x - 4, y - 8, x - 3, y - 4), cv.ell(x + 1, y - 11, 1.3), cv.ell(x - 7, y - 11, 1)); q.on(s, 'cddf6c').on(s.dim(), '1ebc73').px('fbff86', [x - 4, y - 10], [x - 5, y - 9]);
  return { q, back, top: [x + 1, y - 27], front: [x - 7, y - 6], cloth: st };
});
// the mountain is reflected in the goggles. So is the tree he is about to meet
def('hat', 'ski', { words: "ski helmet, ski goggles, snowboard helmet, snowboarding helmet, skiing helmet, snow goggles, skier hat, helmet with goggles, ski hat, snowboarder goggles", tags: 'winter cold mountain sport adventure', ramp: 'violet', ramp2: 'orange', cover: 'ears' }, k => {
  const { cv, x, y, A, B, D, t } = k, back = inside(k, 32), q = cv.part();
  const st = cv.path(smooth([[x + 11, y + 13], [x + 7, y + 17], [x, y + 20]]), .8); q.fill(st, '3e3546'); 
  const m = blob(cv, [[x - 16, y + .4], [x - 18, y - 8], [x - 12, y - 18], [x, y - 23], [x + 12, y - 20], [x + 20, y - 11], [x + 21, y], [x + 16, y + 3], [x + 8, y + 1], [x, y + .5]]); volume(q, m, A, 12); for (const [a, b, c, d] of [[-3, -19, 3, -20], [7, -18, 12, -15], [13, -12, 16, -8]]) { const v = cv.cap([x + a, y + b], [x + c, y + d], 1.2); q.on(v, '2e222f').on(v.shift(0, 2).sub(v).and(m), A[1]); }
  // ear pad
  const e = blob(cv, [[x + 6, y - 1], [x + 14, y - 4], [x + 21, y], [x + 20, y + 9], [x + 14, y + 15], [x + 8, y + 11], [x + 6, y + 5]]), ep = shape(cv, e, 'slate', 5); ep.on(e.erode().where((X, Y) => X % 3 === 0 && Y % 3 === 0), '9babb2'); ep.lay(shape(cv, cv.ell(x + 14, y + 5, 3.2), D, 2), 'd'); ep.px('ffffff', [x + 13, y + 4]); q.lay(ep, 'l');
  // strap and one wide lens
  const b = cv.where((X, Y) => X > x - 16 && X < x + 21 && abs(Y - (y - 7 + 1.6 * (1 - ((X - x) / 19) ** 2))) < 2.4, x - 17, y - 12, x + 21, y).and(m); q.on(b, D[2]).on(b.lit(), D[1]).on(b.dim(), D[3]).on(b.where((X, Y) => (X - x + 40) % 7 < 2 && X > x + 6), 'ffffff');
  const f = blob(cv, [[x - 21, y - 5], [x - 20, y - 13], [x - 11, y - 16], [x, y - 15], [x + 6, y - 11], [x + 6, y - 4], [x, y - 1], [x - 6, y - 3], [x - 12, y - 1], [x - 18, y - 1.4]]), p = shape(cv, f, 'white', 2, CLEAN), g = f.erode().erode(); p.fill(g, B[2]).on(g.where((X, Y) => Y < y - 11), B[1]).on(g.where((X, Y) => Y > y - 6), B[3]); const mt = cv.poly([[x - 20, y - 4], [x - 16, y - 7], [x - 9, y - 14], [x - 3, y - 7], [x + 1, y - 8], [x + 5, y - 4], [x + 5, y], [x - 20, y]]).and(g); p.on(mt, '484a77').on(mt.where((X, Y) => X < x - 9 + (Y - y + 14) * .3), '4d65b4').on(mt.where((X, Y) => Y < y - 10 || Y < y - 8 && (X - x + 60) % 3 === 0 && abs(X - x + 9) < 5), 'ffffff').on(cv.poly([[x - 16, y - 13], [x - 15, y - 13], [x - 18, y - 8], [x - 19, y - 8]]).and(g), 'ffffff').on(cv.ell(x - 1, y - 11, 1.6).and(g), 'fbff86'); q.lay(p, 'dr');
  // this morning's snow
  const sn = blob(cv, [[x - 11, y - 18], [x - 9, y - 23], [x - 1, y - 27], [x + 9, y - 25], [x + 16, y - 18], [x + 15, y - 14], [x + 11, y - 17], [x + 7, y - 15], [x + 4, y - 19], [x - 1, y - 18], [x - 5, y - 19], [x - 8, y - 16]]); q.lay(shape(cv, sn, 'sky', 4), 'd'); q.on(sn.where((X, Y) => X < x + 8 && Y < y - 19), 'ffffff'); const u = floor(t * 24) % 12; if (u < 9) q.fill(cv.rect(x + 17 + (u >> 2), y - 14 + u * 2, x + 18 + (u >> 2), y - 13 + u * 2), 'ffffff');
  return { q, back, top: [x + 2, y - 27], front: [x - 8, y - 8], cloth: m };
});
// where the bobble used to be there is now an alarm clock, so that he cannot leave it in the other room
def('hat', 'sleepcap', { words: "sleep cap, sleeping hat, sleepy hat, striped nightcap, nightcap with a clock, bed hat, bed cap, ebenezer scrooge hat, stocking cap, nightcap, night cap", tags: 'night cosy home old', ramp: 'indigo', ramp2: 'lilac' }, k => {
  const { cv, x, y, A, B, M, t, i } = k, back = inside(k), q = cv.part(), s = k.swing * 1.6, ring = t > .7 && t < .9 ? (i % 2 ? 1 : -1) : 0;
  const C = smooth([[x, y - 3], [x + 1, y - 12], [x + 7, y - 21], [x + 16, y - 23], [x + 24 + s * .4, y - 17], [x + 28 + s * .8, y - 8], [x + 28 + s, y + 1]], 6), n = C.length - 1, rad = j => 16.4 - 14.4 * (j / n) ** .62;
  // stripes follow the cloth round the bend
  const m = cv.poly(smooth([[x - 16, y - 3], [x - 15, y - 12], [x - 8, y - 22], [x + 3, y - 29], [x + 15, y - 30], [x + 26 + s * .3, y - 24], [x + 31 + s * .7, y - 12], [x + 30 + s, y + 2], [x + 26 + s, y + 2], [x + 25 + s * .8, y - 8], [x + 20 + s * .3, y - 15], [x + 15, y - 15], [x + 15, y - 9], [x + 17, y - 3], [x - 16, y - 3]], 5)), p = shape(cv, m, A, 8), w = shape(cv, m, B, 8);
  const near = (X, Y) => { let b = 0, e = 1e9; for (let j = 0; j <= n; j++) { const d = (C[j][0] - X) ** 2 + (C[j][1] - Y) ** 2; if (d < e) { e = d; b = j; } } return b / n; }; w.cut(m.where((X, Y) => floor(near(X, Y) * 13) % 3 !== 1)); p.lay(w); etch(p, cv.curve(smooth([[x + 13, y - 5], [x + 11, y - 13], [x + 15, y - 19]])).and(m)); etch(p, cv.curve(smooth([[x + 5, y - 5], [x + 4, y - 13], [x + 9, y - 21]])).and(m)); q.lay(p);
  const c = blob(cv, [[x - 18, y - 6], [x, y - 5], [x + 18, y - 6], [x + 19, y - 1], [x + 14, y + 1.6], [x, y + .5], [x - 14, y + .5], [x - 18, y - 1]], 4), cu = shape(cv, c, 'white', 4, CLEAN); etch(cu, c.where((X, Y) => (X * 3 + Y * 5) % 11 === 0 || (X * 3 + Y * 5) % 11 === 1)); q.lay(cu, 'd'); patch(q, x - 10, y - 15, 7, 6, B);
  // the clock
  const cx = rnd(x + 29 + s) + ring, cy = y + 8; for (const f of [-1, 1]) q.lay(shape(cv, cv.ell(cx + f * 4, cy - 5, 2.6, 2.2, f * .6), M, 2)); q.fill(cv.curve([[cx - 4, cy + 5], [cx - 5, cy + 7]]).or(cv.curve([[cx + 4, cy + 5], [cx + 5, cy + 7]])), M[3]); q.lay(shape(cv, cv.ell(cx, cy, 6.2), 'red', 2), 'd'); q.fill(cv.ell(cx, cy, 4.3), 'ffffff').on(cv.curve([[cx, cy], [cx, cy - 3]]).or(cv.curve([[cx, cy], [cx + 2, cy + 1]])), '2e222f').on(cv.dots([cx - 3, cy], [cx + 3, cy], [cx, cy + 3]), '9babb2'); if (ring) q.fill(cv.curve([[cx + 9, cy - 5], [cx + 11, cy - 7]]).or(cv.curve([[cx + 9, cy], [cx + 12, cy]]), cv.curve([[cx - 9, cy - 5], [cx - 11, cy - 7]])), 'fbff86');
  // Z, z
  for (const [o, dx] of [[0, 0], [.5, 5]]) { const u = (t + o) % 1; if (u < .8 && !ring) { const X = rnd(x - 11 - u * 9 + dx * .4), Y = rnd(y - 27 - u * 14), big = u > .25; q.stamp(big ? ['zzzz', '..z.', '.z..', 'zzzz'] : ['zzz', '.z.', 'zzz'], { z: u < .6 ? 'ffffff' : '8fd3ff' }, X, Y); } }
  return { q, back, top: [x + 9, y - 30], front: [x - 8, y - 12], cloth: null };
});
// ---------- a few nobody asked for
// steam up, and an oily thumb on the peak
def('hat', 'engineer', { words: "train driver hat, engineer cap, train driver cap, engine driver cap, railroad engineer hat, locomotive driver hat, striped train cap, hickory stripe cap, stoker cap", tags: 'machine steam travel work retro', ramp: 'white', ramp2: 'blue', metal: 'brass' }, k => {
  const { cv, x, y, A, B, D, M, t } = k, back = inside(k), q = cv.part();
  const m = blob(cv, [[x - 16, y - 6], [x - 20, y - 14], [x - 18, y - 22], [x - 7, y - 25], [x + 7, y - 25], [x + 18, y - 21], [x + 21, y - 13], [x + 17, y - 5], [x, y - 4]]), p = shape(cv, m, A, 9, CLEAN), w = shape(cv, m, B, 9); w.cut(m.where((X, Y) => { const u = (X - x) / (1 + .22 * sin(PI * min(1, max(0, (y - Y - 4) / 21)))); return ((floor(u + 60)) % 4) > 1; })); p.lay(w); etch(p, m.where((X, Y) => !m.get(X, Y + 3) && (X - x + 60) % 6 < 3)); q.lay(p); const lid = cv.curve(smooth([[x - 17, y - 19], [x - 5, y - 21], [x + 8, y - 21], [x + 18, y - 17]])).and(m); etch(q, lid, 2);
  const c = cv.rows(x, y - 6, [32, 33, 33, 33, 33, 31]); q.lay(shape(cv, c, B, 3), 'd'); const v = peak(k, q, B, { len: 10, rise: 5 }); stitch(q, [[x - 23, y - 1], [x - 14, y - 3], [x - 2, y - 1]], 'ffffff', 1, 2); q.on(cv.ell(x - 16, y - 3.5, 2, 1.5).and(v), '3e3546').on(cv.dots([x - 17, y - 4]).and(v), '625565'); q.lay(shape(cv, cv.ell(x + 9, y - 4, 2.6), M, 2), 'd'); q.px('ffffff', [x + 8, y - 5]);
  // whistle on the crown
  const wx = x + 6; q.lay(shape(cv, cv.rect(wx - 1, y - 28, wx + 1, y - 24), M, 1)); q.lay(shape(cv, cv.rows(wx, y - 35, [3, 6, 7, 7, 7, 7, 5]), M, 3), 'd'); q.on(cv.rect(wx - 3, y - 31, wx + 1, y - 31), M[4]); q.fill(cv.curve([[wx + 3, y - 28], [wx + 8, y - 31]]), M[3]).fill(cv.ell(wx + 9, y - 31.5, 1.4), D[2]);
  const on = t > .5 && t < .92; if (on) for (let j = 0; j < 4; j++) { const u = ((t - .5) * 4 + j / 4) % 1; q.fill(cv.ell(wx - 6 - u * 11, y - 32 - u * 5 + (j % 2) * 2, 1.2 + u * 2), u > .7 ? '9babb2' : 'c7dcd0').on(cv.ell(wx - 6.6 - u * 11, y - 32.8 - u * 5 + (j % 2) * 2, .6 + u * 1.5), 'ffffff'); } else q.fill(cv.ell(wx, y - 37, 1.4), 'c7dcd0').px('ffffff', [wx + 1, y - 40]);
  return { q, back, top: [x - 6, y - 25], front: [x - 9, y - 13], brim: [x - 24, x + 15, y - 1], cloth: null };
});
// got the story. Also got the hole
def('hat', 'fedora', { words: "fedora, trilby, reporter hat, gangster hat, mobster hat, noir detective hat, journalist hat, press hat, mafia hat, spy hat", tags: 'city gentleman night music villain retro', ramp: 'slate' }, k => {
  const { cv, x, y, A, D } = k, back = inside(k, 34), q = cv.part();
  // brim snapped down in front and up behind
  const b = blob(cv, [[x - 30, y + 2], [x - 23, y - 5], [x - 10, y - 7], [x + 8, y - 8], [x + 20, y - 11], [x + 29, y - 10], [x + 24, y - 3], [x + 14, y + .4], [x, y + .6], [x - 14, y + .8], [x - 23, y + 4]]); volume(q, b, A, 3); q.on(b.where((X, Y) => !b.get(X, Y + 1)), A[4]).on(b.where((X, Y) => !b.get(X, Y - 1)), A[1]); back.fill(b.shift(1, 1).where(X => X > x + 10 || X < x - 16), A[4]);
  const m = cv.poly(smooth([[x - 16, y - 4], [x - 15, y - 13], [x - 14, y - 22], [x - 8, y - 27], [x - 1, y - 24], [x + 8, y - 26], [x + 14, y - 20], [x + 16, y - 11], [x + 17, y - 4], [x, y - 2], [x - 16, y - 4]], 5)), p = shape(cv, m, A, 8); const dn = blob(cv, [[x - 7, y - 25], [x - 1, y - 23], [x + 9, y - 25], [x + 6, y - 20], [x - 1, y - 19]]); p.on(dn.and(m), A[3]).on(cv.curve(smooth([[x - 8, y - 25], [x - 1, y - 23], [x + 9, y - 25]])).and(m), A[4]); const pi = cv.curve(smooth([[x - 13, y - 21], [x - 9, y - 17], [x - 10, y - 11]])).and(m); etch(p, pi, 2); lift(p, pi.shift(1, 0).and(m)); etch(p, cv.curve(smooth([[x + 11, y - 21], [x + 9, y - 15], [x + 12, y - 9]])).and(m)); q.lay(p, 'd');
  ribbon(q, band(cv, m, y - 10, 6, 2), D); const bw = cv.poly([[x + 9, y - 10], [x + 15, y - 12], [x + 15, y - 4], [x + 9, y - 6]]); q.lay(shape(cv, bw, D, 2), 'l');
  // press card
  const c = cv.rect(x - 16, y - 18, x + 6, y - 6), cp = shape(cv, c, 'white', 1, CLEAN); q.lay(cp, 'dr'); text(q, x - 14, y - 15, 'PRESS', 'ae2334'); q.on(cv.rect(x - 14, y - 9, x + 3, y - 9), '9babb2'); const o = band(cv, m, y - 8, 4, 2).where(X => X < x + 9); q.on(o, D[2]).on(o.where((X, Y) => !o.get(X, Y + 1)), D[3]).on(o.where((X, Y) => !o.get(X, Y - 1) && X < x), D[1]);
  // two holes, in and out
  for (const [a, b2] of [[10, -18], [13, -13]]) q.on(cv.ell(x + a, y + b2, 1.2), '2e222f').on(cv.dots([x + a - 1, y + b2 - 2], [x + a, y + b2 - 2], [x + a - 2, y + b2]), A[1]);
  return { q, back, top: [x - 4, y - 25], front: [x - 5, y - 12], brim: [x - 28, x + 26, y - 2], cloth: m };
});
// a paper windmill, for steering by
def('hat', 'boater', { words: "boater, straw boater, boater hat, gondolier hat, barbershop hat, punting hat, venice hat, regatta hat, skimmer hat, barbershop quartet hat", tags: 'summer water elegant retro music beach', ramp: 'yellow', ramp2: 'navy' }, k => {
  const { cv, x, y, A, B, D, i } = k, { q, back, m: bm } = brim(cv, x, y - 2, 54, 9, ['fbff86', 'fbff86', 'fbb954', 'e6904e', '966c6c'], { lining: '694f62' }), C = A === ramp('yellow') ? ['ffffff', 'fbff86', 'fbb954', 'e6904e', '966c6c'] : A;
  if (C === A) { q.on(bm, A[2]).on(bm.where((X, Y) => !bm.get(X, Y - 1)), A[1]).on(bm.where((X, Y) => !bm.get(X, Y + 1)), A[4]); } etch(q, bm.where((X, Y) => bm.get(X, Y + 2) && (X + Y * 2 + 60) % 5 === 0));
  // the windmill
  const wx = x + 17, wy = y - 27; q.fill(cv.curve([[x + 11, y - 7], [wx, wy]]), 'cd683d'); const a0 = TAU * i / 24; for (let j = 0; j < 4; j++) { const a = a0 + j * PI / 2, L = cv.at(wx, wy, a), v = L.poly([[0, 0], [9, -1], [6, 6]]), rp = ramp(j % 2 ? 'sky' : D); q.fill(v, rp[2]).on(L.poly([[0, 0], [9, -1], [5, 2]]).and(v), rp[1]).on(v.dim(), rp[3]); } q.fill(cv.ell(wx, wy, 1.5), 'f9c22b').px('ffffff', [wx - 1, wy - 1]);
  // drum with a sharp edge, woven
  const m = cv.rows(x, y - 17, [26, 30, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 31]), p = shape(cv, m, C, 5), tp = cv.ell(x, y - 15.4, 15, 2.4); etch(p, m.where((X, Y) => ((X - x + 60) + (floor((Y - y + 60) / 2) % 2) * 2) % 4 < 2 && (Y - y + 60) % 2 === 0)); p.on(tp, C[1]).on(tp.where((X, Y) => (X + Y * 2) % 6 === 0), C[2]).on(tp.shift(0, 1).sub(tp).and(m), C[4]); q.lay(p, 'd');
  const b = band(cv, m, y - 10, 7, 2); ribbon(q, b, B); q.on(band(cv, m, y - 8, 1, 2).or(band(cv, m, y - 6, 1, 2)), D[2]); const bo = cv.poly([[x + 10, y - 10], [x + 15, y - 13], [x + 15, y - 2], [x + 10, y - 6]]); q.lay(shape(cv, bo, B, 2), 'l');
  return { q, back, top: [x - 3, y - 17], front: [x - 6, y - 5], brim: [x - 26, x + 26, y - 1], cloth: b };
});
// the light through it makes everybody look like they are bluffing
def('hat', 'visor', { words: "visor, dealer visor, poker visor, casino visor, green eyeshade, accountant visor, sun visor, croupier hat, tennis visor, golf visor", tags: 'night luck city summer', ramp: 'green', ramp2: 'red' }, k => {
  const { cv, x, y, A, B, H, swing: s } = k, back = inside(k, 30, H[4]), q = cv.part();
  // the top is open: hair combed straight back, once
  for (const [a, b, an, l, w] of [[13, -5, -.25, 11, 8], [9, -9, -.55, 13, 9], [2, -11, -.8, 14, 9], [-6, -10, -1.05, 12, 9]]) q.lay(tuft(cv.part(), x + a, y + b, an + s * .05, l, w, H), 'd'); scalp(k, q);
  // aces he forgot about, tucked behind the band
  for (const [a, an, r] of [[13, -.75, 1], [9, -1.1, 0], [4, -1.45, 1]]) { const L = cv.at(x + a, y - 5, an + s * .03), c = L.rect(0, -4.6, 15, 4.6), cp = cv.part(); cp.fill(c, 'ffffff').on(c.dim(), 'c7dcd0'); const [gx, gy] = L.p(10, 0); cp.stamp(r ? ['r.r', 'rrr', 'rrr', '.r.'] : ['.r.', 'rrr', 'rrr', '.r.'], { r: r ? 'e83b3b' : '2e222f' }, gx - 1, gy - 2); q.lay(cp, 'rd', '7f708a'); }
  // a wide leather band with a lit edge
  const bow = X => 2 * (1 - ((X - x) / 18) ** 2), b = cv.where((X, Y) => abs(X - x - .5) < 18 && abs(Y - (y - 5 + bow(X))) < 4, x - 18, y - 12, x + 19, y + 2); q.lay(shape(cv, b, BLACK, 3), 'd'); q.on(b.where((X, Y) => !b.get(X, Y - 1) && X < x + 8), BLACK[0]); stitch(q, [[x - 16, y - 6], [x, y - 5], [x + 17, y - 7]], 'f9c22b', 1, 2);
  // green celluloid, two bars of window light across it
  const v = peak(k, q, A, { len: 18, rise: 7, to: 2, shine: false, tip: 3 }), bar = (a, w, c) => q.on(v.where((X, Y) => X + (Y - y) * .7 > x + a && X + (Y - y) * .7 < x + a + w && v.get(X, Y + 1)), c); bar(-31, 3.4, A[0]); bar(-26, 1.6, A[0]); bar(-15, 2, A[1]);
  // one chip, on edge
  const ch = cv.ell(x + 11, y - 3, 5); q.lay(shape(cv, ch, B, 2), 'd'); for (let j = 0; j < 4; j++) { const a = j * TAU / 4 + .78; q.on(cv.ell(x + 11 + 4.4 * cos(a), y - 3 + 4.4 * sin(a), 1.2).and(ch), 'ffffff'); } q.on(cv.ell(x + 11, y - 3, 2), 'ffffff').px(B[2], [x + 11, y - 3], [x + 11, y - 4], [x + 11, y - 2]);
  return { q, back, top: [x + 2, y - 15], front: [x - 8, y - 5], cloth: b };
});
// put on in a hurry in 2003 and never turned round
def('hat', 'backwardscap', { words: "backwards cap, backward cap, snapback, cap on backwards, reversed cap, skater cap, rapper cap, hip hop cap, backwards baseball cap", tags: 'street young music sport mischief', ramp: 'indigo', ramp2: 'orange' }, k => {
  const { cv, x, y, A, B, D, H } = k, back = inside(k, 30, H[4]), q = cv.part();
  // the peak hangs down the back of the neck
  const v = blob(cv, [[x + 8, y - 5], [x + 17, y - 7], [x + 27, y - 1], [x + 34, y + 7], [x + 32, y + 11], [x + 24, y + 8], [x + 15, y + 3]]), vp = shape(cv, v, B, 3); stitch(vp, [[x + 14, y - 3], [x + 24, y + 2], [x + 31, y + 8]], null, 2, 1); vp.on(v.where((X, Y) => !v.get(X, Y + 1)), B[4]).fill(cv.ell(x + 25, y + 3, 3.4, 2.2, .6), 'c7dcd0').on(cv.dots([x + 24, y + 1], [x + 25, y + 2], [x + 23, y + 2]), 'ffffff').on(cv.dots([x + 27, y + 4], [x + 26, y + 5]), '8fd3ff'); q.lay(vp); back.fill(v.shift(-1, 1), B[4]);
  const m = cv.rows(x + 1, y - 21, [12, 18, 22, 25, 27, 28, 30, 31, 32, 33, 33, 34, 34, 34, 34, 34, 34, 34, 34, 34, 33]); q.lay(shape(cv, m, A, 12), 'r'); seam(q, [[x + 1, y - 21], [x - 4, y - 15], [x - 6, y - 9]]); seam(q, [[x + 2, y - 21], [x + 9, y - 14], [x + 11, y - 1]]); lobes(q, [[x + 1, y - 21, 2.6, 1.5]], B, 2); for (const [a, b] of [[-11, -13], [4, -15], [13, -11]]) q.on(cv.ell(x + a, y + b, .8), A[4]).px(A[0], [x + a, y + b - 1]);
  // the gap, the strap and the hair that always gets out
  const g = cv.ell(x - 9, y - 1, 7, 7).and(m).where((X, Y) => Y < y - 1), gp = cv.part(); gp.fill(g, H[3]).on(g.lit(), H[4]).on(cv.curve([[x - 12, y - 6], [x - 10, y - 3]]).or(cv.curve([[x - 7, y - 7], [x - 6, y - 3]])), H[2]); q.lay(gp); const ed = g.dilate().sub(g).and(m); q.on(ed, A[1]); q.lay(tuft(cv.part(), x - 11, y - 4, -2.7, 8, 5, H), 'd'); q.lay(tuft(cv.part(), x - 9, y - 5, -2.2, 8, 4, H)); const s = cv.rect(x - 16, y - 2, x + 0, y); q.lay(shape(cv, s, B, 1), 'u'); q.on(cv.dots([x - 13, y - 1], [x - 10, y - 1], [x - 7, y - 1], [x - 4, y - 1]), B[4]).on(cv.rect(x + 1, y - 2, x + 16, y).and(m), A[3]);
  // side patch: a lightning bolt in felt
  q.lay(cv.part().stamp(['...ww.', '..www.', '.www..', 'wwwwww', '..www.', '..ww..', '.ww...', '.w....'], { w: D[1] }, x + 3, y - 11), 'dr');
  return { q, back, top: [x + 1, y - 22], front: [x + 6, y - 8], cloth: m };
});
// rubber, 1955. The bath is still running somewhere, and the duck came along
def('hat', 'swimcap', { words: "swimming cap, swim cap, bathing cap, swimming hat, shower cap, bathing hat, swimmer cap, flower swimming cap, bath cap, synchronised swimmer cap", tags: 'water beach summer cute retro', ramp: 'pink', ramp2: 'aqua', cover: 'ears' }, k => {
  const { cv, x, y, A, B, t } = k, back = inside(k, 32), q = cv.part();
  const st = cv.path(smooth([[x + 12, y + 9], [x + 9, y + 15], [x + 2, y + 19]]), 1.1); q.fill(st, A[2]).on(st.lit(), A[1]).on(st.dim(), A[3]);
  const m = blob(cv, [[x - 16, y + .4], [x - 17, y - 7], [x - 11, y - 15], [x, y - 18], [x + 11, y - 15], [x + 18, y - 7], [x + 20, y + 3], [x + 17, y + 11], [x + 11, y + 12], [x + 7, y + 7], [x + 5, y + 1], [x - 6, y + .5]]); volume(q, m, A, 9);
  // moulded waves, a wet shine
  for (const h of [4.4, 8.6, 12.6]) { const w = cv.where((X, Y) => abs(Y - (y - h + 1.4 * sin((X - x) * .75) - ((X - x) / 17) ** 2)) < .6, x - 18, y - 17, x + 20, y).and(m.erode()); q.on(w.shift(0, 1).and(m), A[3]); lift(q, w); } gloss(q, x - 11, y - 11, 3, 6); q.on(cv.ell(x + 14, y + 5, 3.4, 4), A[3]).on(cv.ell(x + 13.6, y + 4.6, 2.6, 3.2), A[2]);
  // the duck goes where she goes
  const dx = x + 1, dy = y - 19 + rnd(sin(TAU * t)), du = cv.part(), db = blob(cv, [[dx - 7, dy - 3], [dx - 2, dy - 4], [dx + 4, dy - 4], [dx + 10, dy - 7], [dx + 9, dy], [dx + 5, dy + 3.4], [dx - 4, dy + 3.4], [dx - 8, dy]]); volume(du, db, 'yellow', 4); etch(du, cv.curve(smooth([[dx, dy - 1], [dx + 3, dy + 1], [dx + 7, dy - 2]]))); du.lay(shape(cv, cv.ell(dx - 4, dy - 7, 4.6, 4.4), 'yellow', 4), 'dr'); du.fill(cv.poly([[dx - 12, dy - 7], [dx - 8, dy - 8], [dx - 7, dy - 5], [dx - 11, dy - 5]]), 'fb6b1d').on(cv.curve([[dx - 11, dy - 5], [dx - 8, dy - 5]]), 'ae2334').px('2e222f', [dx - 6, dy - 8], [dx - 6, dy - 7]).px('ffffff', [dx - 5, dy - 10], [dx - 4, dy - 10]); q.lay(du, 'd');
  q.on(cv.where((X, Y) => m.get(X, Y) && !m.get(X, Y + 1) && X < x + 6, x - 17, y - 3, x + 6, y + 1), A[4]);
  // a big flower over the ear
  const fx = x + 12, fy = y - 5; for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + .3; q.lay(shape(cv, cv.ell(fx + 4 * cos(a), fy + 4 * sin(a), 3.1), B, 3), 'd'); } q.lay(shape(cv, cv.ell(fx, fy, 2.3), 'yellow', 2), 'd');
  // soap bubbles
  for (let j = 0; j < 3; j++) { const u = (t + j / 3) % 1, X = x + [-15, 13, 21][j] + 2 * sin(TAU * (u + j * .4)), Y = y - [16, 20, 12][j] - u * 15, r = 1.6 + (j % 2) * 1.2 + u; if (u < .88) { const o = cv.ell(X, Y, r); q.fill(o.edge(), '8fd3ff').px('ffffff', [X - r * .5, Y - r * .5]); } else q.px('ffffff', [X - 3, Y], [X + 3, Y], [X, Y - 3], [X, Y + 3]); }
  return { q, back, top: [x - 3, y - 30], front: [x - 8, y - 6], cloth: null };
});
// eleven stars for eleven bruises
def('hat', 'footballhelmet', { words: "football helmet, american football helmet, gridiron helmet, helmet with face mask, quarterback helmet, linebacker helmet, sports helmet, hockey helmet", tags: 'sport strong young hero', ramp: 'green', ramp2: 'yellow', cover: 'full' }, k => {
  const { cv, x, y, A, B } = k, back = cv.part(), q = cv.part(), over = cv.part(); back.fill(cv.ell(x + 1, y + 5, 17, 15), '2e222f');
  const m = blob(cv, [[x - 18, y + .4], [x - 20, y - 8], [x - 14, y - 18], [x - 1, y - 23], [x + 13, y - 20], [x + 22, y - 9], [x + 23, y + 5], [x + 19, y + 16], [x + 12, y + 20], [x + 5, y + 18], [x + 3, y + 12], [x + 7, y + 7], [x + 5, y + 1], [x - 6, y + .6]]); volume(q, m, A, 13);
  const st = cv.path(smooth([[x - 19, y - 9], [x - 10, y - 18], [x + 2, y - 21], [x + 14, y - 16], [x + 22, y - 5]]), 2).and(m); q.on(st, B[2]).on(st.lit().where(X => X < x + 4), B[1]).on(st.where(X => X > x + 12), B[3]); etch(q, st.dilate().sub(st).and(m)); gloss(q, x - 9, y - 11, 3, 7);
  // ear hole, padding, vents
  q.lay(shape(cv, cv.ell(x + 14, y + 6, 3.4, 4), darker(A), 2)); q.on(cv.ell(x + 14, y + 6, 2, 2.6), '2e222f'); q.on(cv.curve(smooth([[x + 4, y + 17], [x + 3, y + 12], [x + 7, y + 7], [x + 5, y + 1], [x - 6, y + .6], [x - 17, y + .4]])).dilate().and(m), 'c7dcd0').on(cv.curve(smooth([[x + 4, y + 17], [x + 3, y + 12], [x + 7, y + 7], [x + 5, y + 1], [x - 6, y + .6], [x - 17, y + .4]])).and(m), '9babb2'); for (const [a, b] of [[4, -13], [9, -10]]) q.on(cv.ell(x + a, y + b, 1.6, .8), A[4]);
  // the stickers, and a scrape of somebody else's paint
  for (const [a, b] of [[11, -5], [16, -2], [18, 12], [13, 14]]) q.lay(cv.part().stamp(['..w..', 'wwwww', '.www.', 'w...w'], { w: 'ffffff' }, x + a - 2, y + b - 2, {})); for (const [a, b] of [[-3, -8], [-1, -6], [-4, -5]]) q.on(cv.curve([[x + a, y + b], [x + a + 5, y + b - 1]]).and(m), 'e83b3b');
  // cage: below the nose, clear of the eyes
  const bar = P => { const c = cv.path(smooth(P.map(([a, b]) => [x + a, y + b]), 5), 1); over.fill(c.shift(0, 1), '7f708a').fill(c, 'c7dcd0').on(c.lit(), 'ffffff'); }; bar([[7, 11], [-2, 18], [-14, 20], [-23, 17]]); bar([[8, 16], [0, 23], [-12, 25], [-21, 22]]); bar([[-23, 17], [-23, 20], [-21, 22]]); bar([[-20, 0], [-24, 8], [-23, 17]]); for (const u of [-14, -5]) bar([[u, 19], [u + 1, 25]]); rivets(over, [[x + 7, y + 11], [x + 9, y + 16]], 'gold');
  return { q, back, over, top: [x, y - 23], front: [x - 8, y - 9], cloth: m };
});
// camouflage by whoever was sitting nearest to the daisies
def('hat', 'soldier', { words: "army helmet, soldier helmet, combat helmet, military helmet, war helmet, tin hat, camouflage helmet, camo helmet, soldier hat, trooper helmet", tags: 'war adventure strong nature', ramp: 'khaki' }, k => {
  const { cv, x, y, A } = k, back = inside(k, 34), q = cv.part();
  // twigs behind
  for (const [a, b, an, l] of [[11, -17, -.7, 13], [3, -21, -1.3, 11], [16, -10, -.25, 11]]) { const L = cv.at(x + a, y + b, an + k.swing * .05); q.fill(L.curve([[0, 0], [l, 0]]), '9e4539'); for (const [u, v, f] of [[l * .45, -1, -.9], [l * .6, 1, .9], [l, 0, 0]]) { const c = L.p(u, v), o = cv.at(...c, an + f), lf = o.blob([[0, 0], [3, -2], [7, 0], [3, 2]]); q.fill(lf, '91db69').on(lf.dim(), '239063').on(o.curve([[1, 0], [6, 0]]), '1ebc73'); } }
  const m = blob(cv, [[x - 21, y - 1], [x - 18, y - 6], [x - 17, y - 13], [x - 9, y - 21], [x + 2, y - 23], [x + 13, y - 18], [x + 18, y - 9], [x + 20, y - 1], [x + 23, y + 4], [x + 18, y + 5], [x + 13, y + 1], [x, y + .5], [x - 15, y + .6]]); q.lay(shape(cv, m, A, 11), 'r');
  // net
  for (const [a, b, r, z, c] of [[-10, -17, 5, 3, 'a2a947'], [4, -16, 6, 3.4, '4c3e24'], [13, -11, 4, 3, 'a2a947'], [-13, -5, 4, 2, '4c3e24'], [8, -4, 6, 2, 'a2a947'], [-2, -21, 4, 1.6, '4c3e24']]) { const e = cv.ell(x + a, y + b, r, z, .2).and(m); q.on(e, c).on(e.dim(), c === 'a2a947' ? '676633' : '313638'); if (a > 9) q.on(e, '676633'); }
  const lat = m.erode().where((X, Y) => { const d = (Y - y) * 1.1 + ((X - x) ** 2) * .012; return (floor(X - x + d + 90) % 7 === 0) || (floor(X - x - d + 90) % 7 === 0); }); etch(q, lat); etch(q, cv.curve(smooth([[x - 19, y - 4], [x - 4, y - 2], [x + 10, y - 3], [x + 20, y + 1]])).and(m), 2); lift(q, cv.curve(smooth([[x - 19, y - 3], [x - 4, y - 1], [x + 10, y - 2], [x + 20, y + 2]])).and(m)); q.on(m.where((X, Y) => !m.get(X, Y + 1)), A[4]);
  const b = band(cv, m, y - 9, 3, 2); q.on(b, '4c3e24').on(b.where((X, Y) => !b.get(X, Y - 1)), '676633');
  // daisies, a card for luck, a dent
  const L = cv.at(x + 4, y - 6, -1.3), c = L.rect(0, -4, 13, 4), cp = shape(cv, c, 'white', 1, CLEAN); cp.stamp(['..k..', '.kkk.', 'kkkkk', 'k.k.k', '..k..'], { k: '2e222f' }, L.p(6, 0)[0] - 2, L.p(6, 0)[1] - 2); q.lay(cp, 'dr'); q.on(b.where(X => X > x - 4 && X < x + 11), '4c3e24').on(b.where((X, Y) => X > x - 4 && X < x + 11 && !b.get(X, Y - 1)), '676633');
  for (const [a, d] of [[-10, -11]]) { for (let j = 0; j < 6; j++) { const an = j / 6 * TAU; q.fill(cv.ell(x + a + 2.8 * cos(an), y + d + 2.8 * sin(an), 1.3), an > .5 && an < 3 ? 'c7dcd0' : 'ffffff'); } q.fill(cv.ell(x + a, y + d, 1.4), 'f9c22b'); }
  return { q, back, top: [x - 1, y - 23], front: [x - 3, y - 13], brim: [x - 20, x + 21, y], cloth: m };
});
// set point. The other player has been looking for that shuttlecock
def('hat', 'sweatband', { words: "sweatband, headband, sports headband, tennis headband, workout headband, terry headband, gym headband, runner headband, aerobics headband, sweat band", tags: 'sport young summer retro strong', ramp: 'white', ramp2: 'red' }, k => {
  const { cv, x, y, A, B, H, t, swing: s } = k, back = inside(k, 30, H[4]), q = cv.part();
  // hair tied up on top like the leaves of a pineapple
  for (const [an, l, w] of [[-2.75, 12, 7], [-.2, 13, 7], [-2.3, 15, 8], [-.65, 16, 8], [-1.9, 17, 8], [-1.05, 18, 8], [-1.5, 18, 8]]) q.lay(tuft(cv.part(), x + 3, y - 17, an + s * .07, l, w, H), 'r');
  scalp(k, q); strands(q, [[[x - 11, y - 6], [x - 5, y - 11], [x + 1, y - 14]], [[x + 13, y - 5], [x + 9, y - 11], [x + 5, y - 14]]]); const kn = blob(cv, [[x - 3, y - 12], [x - 2, y - 17], [x + 3, y - 18], [x + 9, y - 17], [x + 9, y - 12], [x + 3, y - 11]], 4); q.lay(shape(cv, kn, B, 4), 'd'); etch(q, cv.curve([[x, y - 17], [x + 1, y - 12]]).or(cv.curve([[x + 4, y - 18], [x + 4, y - 12]]), cv.curve([[x + 7, y - 17], [x + 6, y - 12]])), 2);
  // towelling: two stripes and a loop pile you can feel
  const bow = X => 2.2 * (1 - ((X - x) / 18) ** 2), b = cv.where((X, Y) => abs(X - x - .5) < 18 && abs(Y - (y - 5.4 + bow(X))) < 4.4, x - 18, y - 12, x + 19, y + 2), W = A[2] === WHITE[2] ? ['ffffff', 'ffffff', 'ffffff', 'c7dcd0', '9babb2'] : A, bp = shape(cv, b, W, 4, CLEAN);
  for (const d of [-1.6, 1.4]) { const c = b.where((X, Y) => abs(Y - (y - 5.4 + d + bow(X))) < .9); bp.on(c, B[2]).on(c.where(X => X > x + 9), B[3]); } bp.on(b.where((X, Y) => !b.get(X, Y + 1) && X % 3 !== 0), W[4]).on(b.where((X, Y) => !b.get(X, Y - 1) && X % 3 === 0), W[3]); q.lay(bp, 'd'); q.fill(cv.rect(x - 11, y - 7, x - 6, y - 1), B[2]).fill(cv.rect(x - 11, y - 7, x - 11, y - 1), B[1]).px('ffffff', [x - 9, y - 6], [x - 9, y - 5], [x - 10, y - 4], [x - 9, y - 4], [x - 8, y - 4], [x - 8, y - 3], [x - 8, y - 2]);
  // a shuttlecock went in behind the ear and stayed
  const L = cv.at(x + 14, y - 5, -.75 + s * .05), sk = L.poly([[3, -2.6], [15, -7], [16.5, 0], [15, 7], [3, 2.6]]), p = shape(cv, sk, 'white', 5, CLEAN); for (const v of [-4, 0, 4]) p.on(L.curve([[4, v * .4], [16, v]]).and(sk), '9babb2'); p.on(L.curve([[9, -4.6], [10, 0], [9, 4.6]]).and(sk), 'e83b3b'); p.cut(cv.dots(L.p(16, -2), L.p(16, 3))); q.lay(p, 'dl'); volume(q, L.ell(1, 0, 3.4, 3.2), 'cream', 3);
  for (const [a, c, o] of [[-22, -3, 0], [-20, 2, .5]]) { const u = (t + o) % 1; if (u < .7) { const X = rnd(x + a - u * 5), Y = rnd(y + c - 4 * u + 12 * u * u); q.fill(cv.rect(X, Y, X + 1, Y + 1), '8fd3ff').px('ffffff', [X, Y]).px('4d9be6', [X + 1, Y + 1]).px('8fd3ff', [X + 1, Y - 1]); } }
  return { q, back, top: [x + 3, y - 27], front: [x - 8, y - 4], cloth: b };
});
// velvet, and something the horse was promised
def('hat', 'jockey', { words: "riding hat, horse riding helmet, riding helmet, jockey helmet, jockey hat, equestrian helmet, show jumping hat, horse rider hat, polo helmet, jockey cap", tags: 'sport farm elegant travel', ramp: 'plum', ramp2: 'yellow' }, k => {
  const { cv, x, y, A, B, D, M } = k, back = inside(k, 32), q = cv.part();
  // carrot, tops up
  const L = cv.at(x + 12, y - 8, -.95); for (const [a, l] of [[-.5, 8], [0, 10], [.5, 8]]) q.lay(tuft(cv.part(), ...L.p(12, 0), -.95 + a + k.swing * .06, l, 4, 'green')); const c = L.poly([[-6, -1], [4, -3], [11, -3.6], [13, 0], [11, 3.6], [4, 3], [-6, 1]]); q.lay(shape(cv, c, 'orange', 3)); for (const [u, v] of [[5, -3], [8, 0], [4, 1]]) q.on(L.curve([[u, v], [u, v + 2]]), 'cd683d');
  const m = cv.rows(x, y - 21, [13, 19, 22, 25, 27, 28, 29, 30, 31, 32, 32, 33, 33, 33, 34, 34, 34, 34, 34, 34, 33]), p = shape(cv, m, A, 12); 
  // velvet: two-colour panels and a button
  const w = shape(cv, m, B, 12); w.cut(m.where((X, Y) => { const u = (X - x + 2) / (17 * Math.sqrt(max(.04, 1 - ((Y - y) / 23) ** 2))); return !(u > -.2 && u < .26 || u > .68); })); p.lay(w); etch(p, m.where((X, Y) => w.get(X, Y) && !w.get(X - 1, Y) || !w.get(X, Y) && w.get(X - 1, Y))); q.lay(p, 'r'); q.lay(shape(cv, cv.ell(x - 1, y - 21, 2.6, 1.6), D, 2), 'd'); ribbon(q, band(cv, m, y - 4, 4, 1), ramp('black')); peak(k, q, BLACK, { len: 8, rise: 4, to: 2 });
  // harness with a chin cup, and a horseshoe worn the lucky way up
  const s = cv.path(smooth([[x + 13, y - 1], [x + 14, y + 7], [x + 9, y + 15], [x + 2, y + 19]]), .9); q.fill(s, '3e3546').on(s.lit(), '625565'); const s2 = cv.path([[x + 5, y + 1], [x + 7, y + 8], [x + 10, y + 14]], .7); q.fill(s2.where((X, Y) => Y > y), '3e3546'); q.fill(cv.rect(x + 9, y + 13, x + 11, y + 15), M[2]).px(M[0], [x + 9, y + 13]);
  q.lay(cv.part().stamp(['ss...ss', 'sd...sd', 'ss...ss', 'sd...sd', '.sssss.', '..sds..'], { s: 'c7dcd0', d: '7f708a' }, x - 14, y - 13), 'dr');
  return { q, back, top: [x - 2, y - 22], front: [x - 11, y - 10], brim: [x - 22, x + 15, y - 1], cloth: null };
});
