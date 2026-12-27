// The two haircuts everybody has, and the comb and scissors that hair-styles.js and beards.js cut with.
import { def, volume, smooth, sin, cos, TAU, max, min, dist, abs, floor, rnd, DOWN, UP, c, tidy } from './kit.js';

/** Hairdressing tools. All points are measured from (ox, oy), for hair the centre of the face: x- is forward, y- is up. */
export function salon(k, ox = k.hx, oy = k.hy, A = k.A) {
  const { cv } = k, wind = (k.wind ?? .12) - .12, swing = k.swing || 0, phase = k.phase || 0, at = P => P.map(([a, b]) => [ox + a, oy + b]), W = cv.w;
  const s = {
    at, blob: (P, n = 5) => cv.poly(smooth(at([...P, P[0]]), n)), poly: P => cv.poly(at(P)), line: P => cv.curve(smooth(at(P), 6)), box: (x0, y0, x1, y1) => cv.rect(ox + x0, oy + y0, ox + x1, oy + y1), ell: (x, y, rx, ry = rx, a = 0) => cv.ell(ox + x, oy + y, rx, ry, a),
    /** Single pixels, and one step darker or lighter along the hair's own ramp (the kit's etch turns copper red). */
    px(q, col, ...P) { q.px(col, ...at(P)); return s; },
    dk(q, m, n = 1, rp = A) { const K = rp.map(c); m.each((x, y) => { const i = y * W + x; for (let j = 0; j < n; j++) { const p = K.lastIndexOf(q.a[i]); q.a[i] = p < 0 ? DOWN[q.a[i]] : K[min(4, p + 1)]; } }); return s; },
    lt(q, m, n = 1, rp = A) { const K = rp.map(c); m.each((x, y) => { const i = y * W + x; for (let j = 0; j < n; j++) { const p = K.indexOf(q.a[i]); q.a[i] = p < 0 ? UP[q.a[i]] : K[max(0, p - 1)]; } }); return s; },
    /** A soft heap of hair without plastic highlights. m is a mask or a list of points. */
    mass(q, m, r = 7, rp = A, o = {}) { if (Array.isArray(m)) m = s.blob(m); volume(q, m, rp, r, { cut: [1.3, .86, .34, .04], ...o }); return m; },
    /** Loose ends: bends a list of points from root to tip with the swing, the wind and the cloth clock. What reaches the floor lies down on it (drag: 1 behind, -1 in front). */
    flow(P, amp = 1) { const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + dist(P[i - 1], P[i])); const L = D[D.length - 1] || 1; return P.map(([x, y], i) => { const u = D[i] / L, g = u ** 1.5, w = sin(TAU * (phase - u * .7)) * u * (.7 + wind * 2.4); const Y = y + amp * (-max(0, wind) * L * .55 * u * u + w * wind * 1.4), e = max(0, oy + Y - 180); return [x + amp * (swing * L * .09 * g + wind * L * .85 * g + w * (1 - wind)) + e * .8 * (k.drag || 1), Y - e]; }); },
    /** Anything long and round: R(u) is its radius from root to tip, tone(s, v, l, u) the ramp step at length s, side v (-1..1), light l (-1..1). Returns its mask. */
    strip(q, P, R, tone, { rp = A, cast = 1, n = 6, clean = false } = {}) {
      const C = smooth(at(P), n), N = C.length - 1, D = [0], caps = []; for (let i = 1; i <= N; i++) D.push(D[i - 1] + dist(C[i - 1], C[i])); const L = D[N] || 1, rr = D.map(d => max(.35, R(d / L, L))); for (let i = 0; i < N; i++) caps.push(cv.cap(C[i], C[i + 1], rr[i], rr[i + 1])); const m = caps[0].or(...caps.slice(1));
      if (cast) s.dk(q, m.shift(1, 1).or(m.shift(1, 0)).sub(m), cast, A);
      const bx = m.box(), w = bx[2] - bx[0] + 3, X0 = bx[0] - 1, Y0 = bx[1] - 1, ix = new Uint8Array(w * (bx[3] - bx[1] + 3)), M = new Uint8Array(ix.length);
      m.each((x, y) => { let b = 1e9, j = 0; for (let i = 0; i <= N; i++) { const d = (C[i][0] - x) ** 2 + (C[i][1] - y) ** 2; if (d < b) { b = d; j = i; } } const a = C[max(0, j - 2)], e = C[min(N, j + 2)], l = dist(a, e) || 1, tx = (e[0] - a[0]) / l, ty = (e[1] - a[1]) / l, dx = x - C[j][0], dy = y - C[j][1], v = (tx * dy - ty * dx) / max(1, rr[j]), i = (y - Y0) * w + x - X0; M[i] = 1; ix[i] = max(0, min(4, rnd(tone(D[j] + dx * tx + dy * ty, v, v * (ty * .62 - tx * .78), D[j] / L)))); });
      if (clean) tidy(ix, M, w, 2); m.each((x, y) => q._set(x, y, c(rp[ix[(y - Y0) * w + x - X0]]))); return m;
    },
    /** One lock: w wide, pointed. shine: place (0..1) of a streak across it. tone shifts it darker or lighter. */
    lock(q, P, w, { tip = .2, root = .75, fat = .4, shine = null, sw = .12, tone = 0, ...o } = {}) { return s.strip(q, P, u => w / 2 * (u < fat ? root + (1 - root) * sin(u / fat * TAU / 4) : tip + (1 - tip) * cos((u - fat) / (1 - fat) * TAU / 4)), (d, v, l, u) => (l > .3 ? 1 : l > -.42 ? 2 : 3) - (shine !== null && abs(u - shine) < sw && l > -.25 ? 1 : 0) + tone, { clean: true, ...o }); },
    /** Several locks at once: [points, width, options]. */
    cut(q, list, o = {}) { for (const [P, w, e] of list) s.lock(q, P, w, { ...o, ...e }); return s; },
    /** A plait seen as a row of Vs, waisted between them. */
    plait(q, P, r, { step = r * 1.5, end = .65, ...o } = {}) { return s.strip(q, P, (u, L) => r * (1 - (1 - end) * u) * (.9 + .16 * cos(TAU * u * L / step)), (d, v, l) => { const f = d / step + abs(v) * .5, g = f - floor(f); return g < .3 ? 4 : l > .1 && g > .5 ? 1 : l > -.45 ? 2 : 3; }, o); },
    /** A thin braid, two or three pixels wide, drawn as a string of knots; a loc is the same with fewer, uneven knots. */
    braid(q, P, r, { step = 4, end = .85, loc = false, ...o } = {}) { return s.strip(q, P, (u, L) => r * (1 - (1 - end) * u) * (.94 + .1 * cos(TAU * u * L / step)), (d, v, l) => { const f = d / step + (loc ? .18 * v + .16 * sin(d * .7) : v > 0 ? .5 : 0), g = f - floor(f); return g < .26 ? (loc && l > .3 ? 2 : 3) + (l < -.3 ? 1 : 0) : l > .12 ? 1 : l > -.5 ? 2 : 3; }, { cast: 2, ...o }); },
    /** A corkscrew: ringlets, drills, springs. R as in strip, or a number. */
    screw(q, P, R, { step = 4, slant = .55, soft = false, ...o } = {}) { const rad = typeof R === 'number' ? () => R : R; return s.strip(q, P, (u, L) => rad(u) * (.92 + .1 * cos(TAU * u * L / step)), (d, v, l) => { const f = d / step - v * slant, g = f - floor(f); return g < .24 ? (soft ? 3 + (l < -.3) : 4) : g < .62 && l > -.25 ? (l > .25 && !soft ? 0 : 1) : l > -.35 ? 2 : 3; }, o); },
    /** A round curl with a spiral in it. */
    curl(q, x, y, r, { rp = A, turn = 1, a = 0, cast = 1 } = {}) { const m = s.ell(x, y, r, r * .95); if (cast) s.dk(q, m.shift(1, 1).or(m.shift(0, 1), m.shift(1, 0)).sub(m), cast, A); q.fill(m, rp[3]).fill(m.and(s.ell(x - .8, y - .9, r, r * .95)), rp[2]).fill(m.and(s.ell(x - r * .3, y - r * .35, r * .68, r * .6)), rp[1]); const S = Array.from({ length: 12 }, (_, i) => i * .52).map(e => [ox + x + turn * cos(e + a) * r * (.72 - .1 * e), oy + y + sin(e + a) * r * (.68 - .095 * e)]); q.on(cv.curve(S).and(m), rp[3]); return m; },
    /** Comb lines following the form: dark grooves, each with a lighter ridge beside it. */
    comb(q, list, n = 1) { for (const P of list) { const m = s.line(P).and(q.m); s.dk(q, m, n).lt(q, m.shift(-1, 0).sub(m).and(q.m)); } return s; },
    /** A hair tie, and a ribbon bow with two tails. */
    tie(q, x, y, rp, w = 4, h = 2) { const m = s.box(x - w / 2, y - h / 2, x + w / 2, y + h / 2); volume(q, m, rp, 2); return s; },
    bow(q, x, y, rp, z = 1, tails = true) { if (tails) for (const [a, b] of [[-3, 6], [2, 7]]) { const m = cv.path(at([[x, y], [x + a * .6 * z, y + b * .5 * z], [x + a * z + swing, y + b * z]]), .9 * z); q.fill(m, rp[3]).on(m.lit(), rp[2]); } for (const d of [-1, 1]) { const m = s.blob([[x, y], [x + d * 3 * z, y - 3 * z], [x + d * 5.5 * z, y - 2.4 * z], [x + d * 5.5 * z, y + 2 * z], [x + d * 3 * z, y + 2.4 * z]], 3); q.fill(m, rp[2]).on(m.lit(), rp[1]).on(m.dim(), rp[3]); q.on(cv.curve(at([[x + d * 1.5 * z, y], [x + d * 3.6 * z, y - .4 * z]])), rp[4]); } volume(q, s.ell(x, y, 1.4 * z, 1.6 * z), rp, 2); return s; },
    /** The bare top of the head, for cuts that show it: hides the seam of the skull on the forehead and leaves the brows alone. */
    skull(q, S = k.S) { const m = cv.rows(ox + .5, oy - 17, [12, 17, 20, 23, 25, 26, 27, 28, 28]), f = m.where((x, y) => y < oy - 11 || !((x > ox - 14 && x < ox - 7) || (x > ox - 5 && x < ox + 7))); q.fill(f, S[2]).on(f.where((x, y) => x - ox + (y - oy) * .5 < -8), S[1]).on(f.where((x, y) => x - ox - (y - oy) * .3 > 13), S[3]); return m; },
    /** Clipped to stubble: darker skin with a few flecks of hair. */
    stub(q, m, S = k.S) { if (Array.isArray(m)) m = s.blob(m, 3); q.fill(m, S[3]).on(m.where((x, y) => (x + y * 3) % 5 < 2), S[4]).on(m.where((x, y) => (x + y * 3) % 10 < 2), A[3]); return m; },
    /** Usual shapes: the hair that shows beside the ear under any hat, and the cap over the skull. */
    sides(q, { burn = 0, low = 3 } = {}) { s.mass(q, [[6, -10], [18, -10], [17, -2], [15, low], [12, low - 2], [13, -5], [9, -4], [8, 0], [6, -3]], 4); s.lock(q, [[8, -10], [8, -5], [7, burn]], 4); s.lock(q, [[15, -10], [16, -4], [14, low + 1]], 4); return s; },
    CAP: [[-13, -11], [-13, -16], [-8, -20], [1, -22], [9, -20], [15, -14], [18, -7], [17, -1], [14, 3], [13, -4], [9, -9], [2, -11], [-6, -11]],
  };
  return s;
}

// a crop that grew out for a week: every lock leaves the whorl at the back and pokes over the forehead
def('hair', 'short', { words: 'short hair, neat hair, crop, short back and sides, ordinary hair, haircut', tags: 'plain city' }, k => {
  const { cv } = k, q = cv.part(), crown = cv.part(), s = salon(k); s.sides(q); s.mass(crown, s.CAP);
  s.cut(crown, [[[[9, -20], [15, -15], [18, -8], [15, 2]], 7, { shine: .25 }], [[[8, -20], [12, -14], [14, -8], [12, -3]], 6], [[[7, -20], [9, -14], [9, -8], [7, -2]], 5, { shine: .35 }]]);
  s.cut(crown, [[[[8, -20], [6, -15], [4, -11], [1, -8]], 6], [[[7, -20.4], [1, -18], [-2, -13], [-4, -8.4]], 6.4, { shine: .42 }], [[[7, -20.6], [-3, -20], [-8, -14], [-9, -8.6]], 6.4, { shine: .46 }], [[[7, -21], [-6, -22], [-13, -17], [-15, -8]], 7, { shine: .44 }], [[[6, -20], [4, -24], [-1, -25]], 4], [[[8, -20], [11, -23], [14, -22]], 3.4]]); s.dk(crown, s.line([[7, -19], [8, -20], [9, -19], [8, -18]]));
  return { q, crown, top: [k.hx, k.hy - 22] };
});
// parted in the middle, over the shoulder in front, and one thin plait with a bead that nobody has noticed
def('hair', 'long', { words: 'long hair, long straight hair, straight hair, long haired, shoulder length hair', tags: 'elegant plain' }, k => {
  const { cv, D, M } = k, back = cv.part(), q = cv.part(), crown = cv.part(), s = salon(k), f = P => s.flow(P);
  s.lock(back, [[-12, -12], [-16, -5], [-15, 5]], 5, { tone: 1 });
  s.cut(back, [[f([[14, -14], [21, -4], [23, 10], [24, 21]]), 9, { tone: 1 }], [f([[12, -12], [18, -2], [19, 10], [20, 23]]), 9], [f([[10, -10], [14, 0], [15, 10], [15, 20]]), 9]]); s.comb(back, [f([[17, -8], [21, 4], [22, 18]])]);
  s.cut(q, [[f([[14, -10], [17, -3], [16, 5], [14, 9]]), 7], [f([[10, -11], [12, -3], [12, 6], [9, 13]]), 6, { shine: .4 }]]); const pl = f([[7, -10], [8, -2], [7, 6], [3, 15]]); s.plait(q, pl, 2.2, { step: 3.4, end: .8 }); s.tie(q, ...pl[3], M, 3, 2); s.tie(q, pl[2][0] - 1, pl[2][1] + 1, D, 3, 1);
  s.mass(crown, [[-14, -8], [-14, -16], [-8, -21], [1, -22], [9, -21], [16, -14], [18, -5], [18, 0], [12, 0], [10, -7], [4, -13], [-3, -17], [-9, -13], [-12, -8]], 7);
  s.cut(crown, [[[[0, -21], [9, -18], [15, -9], [16, 1]], 7, { shine: .3 }], [[[-1, -21], [6, -16], [9, -9], [9, 0]], 7, { shine: .35 }], [[[-2, -21], [-9, -18], [-13, -12], [-14, -5]], 6, { shine: .35 }]]); s.dk(crown, s.line([[-1, -21], [-2, -18]]), 2);
  return { back, q, crown, top: [k.hx, k.hy - 22] };
});
