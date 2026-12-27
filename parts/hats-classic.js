// Hats most people have a word for.
import { def, volume, R, band, ribbon, gloss, brim, crown, seam, stitch, rivets, patch, etch, lift, smooth, strands, glyph, knit, tuft, darker, rnd, sin, TAU, belt, ramp } from './kit.js';

def('hat', 'wizard', { words: 'wizard hat, witch hat, pointed hat, pointy hat, sorcerer hat, magic hat', tags: 'magic night fantasy' }, k => {
  const { cv, x, y, A, B, D, M } = k, { q, back } = brim(cv, x, y - 1, 48, 9, A, { up: 2, droop: 3 }), sw = k.swing * 1.5;
  // the cone kinks twice and folds over to the back, like cloth that has been slept on
  const m = cv.poly(smooth([[x - 15, y - 1], [x - 13, y - 9], [x - 9, y - 18], [x - 5, y - 26], [x + 1, y - 34], [x + 9, y - 37], [x + 17 + sw, y - 34], [x + 21 + sw, y - 27], [x + 20 + sw, y - 23], [x + 16 + sw, y - 28], [x + 11, y - 30], [x + 9, y - 27], [x + 11, y - 18], [x + 14, y - 9], [x + 16, y - 1], [x, y + 1], [x - 15, y - 1]], 5));
  volume(q, m, A, 9); etch(q, cv.curve(smooth([[x - 7, y - 20], [x, y - 18], [x + 7, y - 21]]))); etch(q, cv.curve(smooth([[x - 3, y - 28], [x + 3, y - 26], [x + 8, y - 28]]))); lift(q, cv.curve(smooth([[x - 8, y - 19], [x - 1, y - 17]])).and(m)); etch(q, cv.curve([[x + 8, y - 12], [x + 6, y - 17]]));
  const b = band(cv, m, y - 8, 5, 2); ribbon(q, b, D); q.fill(cv.rect(x - 11, y - 9, x - 4, y - 1), M[2]).fill(cv.rect(x - 11, y - 9, x - 5, y - 9), M[1]).fill(cv.rect(x - 4, y - 8, x - 4, y - 1).or(cv.rect(x - 11, y - 1, x - 4, y - 1)), M[3]).fill(cv.rect(x - 9, y - 7, x - 6, y - 3), D[4]).px('ffffff', [x - 10, y - 8]);
  rivets(q, [[x + 2, y - 5], [x + 8, y - 6]], 'steel'); patch(q, x + 1, y - 17, 7, 6, B); q.px(M[1], [x - 7, y - 14], [x - 7, y - 13], [x - 8, y - 14], [x - 6, y - 14], [x - 7, y - 15]).px(M[1], [x - 1, y - 23], [x, y - 23], [x - 1, y - 24]);
  const c = cv.rect(rnd(x + 19 + sw), y - 22, rnd(x + 19 + sw), y - 19); q.fill(c, 'c7dcd0'); volume(q, cv.ell(x + 19 + sw, y - 16, 2.6, 3), D, 2); q.px('ffffff', [x + 18 + sw, y - 17]);
  return { q, back, top: [x + 9, y - 37], front: [x - 1, y - 13], brim: [x - 23, x + 23, y], cloth: m };
});
def('hat', 'cowboy', { words: 'cowboy hat, stetson, ranger hat, western hat, ten gallon hat', tags: 'west desert ranch adventure', ramp: 'leather' }, k => {
  const { cv, x, y, A, B, D, M } = k, { q, back, m: bm } = brim(cv, x, y - 1, 54, 9, A, { up: 6 });
  const m = cv.rows(x, y - 23, [8, 14, 18, 20, 22, 23, 24, 25, 25, 26, 26, 27, 27, 28, 28, 29, 29, 30, 30, 31, 31], [-3, -2, -1, -1, 0]); volume(q, m, A, 9);
  const dent = cv.poly(smooth([[x - 5, y - 24], [x + 1, y - 19], [x + 8, y - 22], [x + 6, y - 25], [x - 5, y - 24]], 4)); q.on(dent.and(m), A[3]); etch(q, cv.curve(smooth([[x - 4, y - 22], [x + 1, y - 18], [x + 8, y - 21]])).and(m), 1); etch(q, cv.curve(smooth([[x - 9, y - 19], [x - 7, y - 14], [x - 9, y - 10]])).and(m)); lift(q, cv.curve(smooth([[x - 10, y - 18], [x - 8, y - 14], [x - 10, y - 11]])).and(m)); gloss(q, x - 6, y - 19, 3, 7, A[0]);
  const b = band(cv, m, y - 8, 4, 2); ribbon(q, b, D); for (let i = -11; i < 13; i += 4) q.on(cv.rect(x + i, y - 7, x + i + 1, y - 5).and(b), M[2]).px(M[1], [x + i, y - 7]);
  stitch(q, [[x - 23, y - 4], [x - 14, y + 1], [x, y + 2], [x + 14, y + 1], [x + 23, y - 4]], A[4]); lift(q, bm.where((X, Y) => X < x - 16 && !bm.get(X, Y - 1)));
  // a hawk feather tucked in the band, and a nick somebody shot in the brim
  const f = cv.poly(smooth([[x + 9, y - 6], [x + 13, y - 15], [x + 21, y - 21], [x + 20, y - 12], [x + 13, y - 5], [x + 9, y - 6]], 4)); q.fill(f, B[1]).on(f.dim(), B[3]).on(cv.curve([[x + 11, y - 7], [x + 19, y - 19]]), B[3]).on(cv.rect(x + 17, y - 21, x + 22, y - 17).and(f), '3e3546'); q.cut(cv.ell(x - 19, y - 4, 1.1)).px(A[4], [x - 18, y - 3]);
  return { q, back, top: [x - 1, y - 23], front: [x - 3, y - 13], brim: [x - 26, x + 26, y - 5], cloth: m };
});
def('hat', 'beanie', { words: 'beanie, knit cap, woolly hat, wool hat, bobble hat, winter hat, toque', tags: 'cold winter cosy street' }, k => {
  const { cv, x, y, A, B, D } = k, q = cv.part(), m = cv.rows(x, y - 25, [10, 16, 20, 23, 25, 27, 28, 29, 30, 31, 32, 32, 33, 33, 34, 34, 34, 34, 34, 34]), c = cv.rows(x, y - 7, [35, 36, 37, 37, 37, 36, 35, 33]);
  volume(q, m, A, 12); knit(q, m, 7, true); const s = band(cv, m, y - 15, 3, 2); q.on(s, B[2]).on(s.where(X => X < x), B[1]).on(s.where(X => X > x + 9), B[3]); etch(q, m.where((X, Y) => s.get(X, Y) && (X + Y) % 3 === 0));
  const p = cv.ell(x + 3 + k.swing, y - 30, 6.5); volume(q, p, D, 6); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; q.fill(cv.ell(x + 3 + k.swing + 6 * Math.cos(a), y - 30 + 6 * Math.sin(a), 1.3), Math.cos(a - .8) > 0 ? D[3] : D[2]); } strands(q, [[[x, y - 34], [x + 2, y - 31], [x, y - 28]], [[x + 6, y - 33], [x + 5, y - 30], [x + 8, y - 27]]]);
  volume(q, c, A, 4); etch(q, c.where(X => ((X - x) % 3 + 3) % 3 === 0)); const t = cv.rect(x - 13, y - 5, x - 7, y - 1); q.fill(t, 'ffffff').on(t.dim(), 'c7dcd0').px(D[2], [x - 11, y - 4], [x - 9, y - 4], [x - 11, y - 3], [x - 10, y - 3], [x - 9, y - 3], [x - 10, y - 2]);
  return { q, top: [x + 3, y - 36], front: [x - 10, y - 3], cloth: m };
});
def('hat', 'bowler', { words: 'bowler hat, bowler, derby hat', tags: 'city gentleman old proper', ramp: 'navy' }, k => {
  const { cv, x, y, A, D, M } = k, { q, back } = brim(cv, x, y - 1, 42, 7, A, { up: 3 }), m = cv.rows(x, y - 22, [12, 18, 21, 23, 25, 26, 27, 28, 28, 29, 29, 30, 30, 30, 30, 30, 30, 30, 30, 30, 29]); volume(q, m, A, 12); gloss(q, x - 8, y - 18, 3, 8); const b = band(cv, m, y - 7, 4, 2); ribbon(q, b, D); q.fill(cv.rect(x + 9, y - 8, x + 12, y - 3), D[1]).px(D[4], [x + 11, y - 6], [x + 11, y - 5]); q.px(M[2], [x - 3, y - 4]).px(M[1], [x - 4, y - 4]);
  return { q, back, top: [x, y - 22], front: [x - 3, y - 13], brim: [x - 20, x + 20, y - 2], cloth: m };
});
