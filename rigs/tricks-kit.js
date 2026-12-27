// What every trick needs: a finished frame taken apart, the beats of a move read from its timing, and a few hand-drawn shapes.
// A trick never asks which rig a frame came from. It only uses a, cv and split() (and names, eye, headAt, hatTop where a rig gives them).
import { Frame, Part, Mask, Rng, hash, clamp, lerp, rnd, smooth, floor, ceil, max, min, abs, sin, cos, PI, TAU, dist } from '../engine/kit.js';
import { C, DOWN, UP, INK, SHADOW, RGB, ramp, c } from '../engine/palette.js';

export const idx = h => C.get(h), IK = C.get(INK), SH = C.get(SHADOW);
export const partOf = (cv, a) => { const p = new Part(cv), W = cv.w; for (let i = 0; i < a.length; i++) if (a[i]) p._set(i % W, (i / W) | 0, a[i]); return p; };
const LOOSE = /^(effects|aura|companion)$/, namesAt = new WeakMap();
/** name of the layer that owns each pixel, for any frame */
const owners = f => { let o = namesAt.get(f); if (o) return o; if (f.owner && f.names) o = { own: f.owner, names: f.names }; else { const s = f.split(), names = ['rest', ...Object.keys(s)], own = new Uint8Array(f.a.length); Object.values(s).forEach((a, k) => { for (let i = 0; i < a.length; i++) if (a[i]) own[i] = k + 1; }); o = { own, names }; } namesAt.set(f, o); return o; };
const cuts = new WeakMap();
/** A frame taken apart: body, shade (on the floor), fx, core (the figure without friends and effects) and is(x, y) → layer name. */
export function cut(f, G) {
  let r = cuts.get(f); if (r) return r; const { cv, a } = f, W = cv.w, { own, names } = owners(f), body = new Part(cv), shade = new Part(cv), fx = new Part(cv), core = cv.mask(), named = names.includes('shadow');
  for (let i = 0; i < a.length; i++) { const k = a[i]; if (!k) continue; const x = i % W, y = (i / W) | 0, nm = names[own[i]]; if (nm === 'shadow' || (!named && k === SH && y >= G - 1)) shade._set(x, y, k); else if (nm === 'effects') fx._set(x, y, k); else { body._set(x, y, k); if (!LOOSE.test(nm)) core.put(x, y); } }
  r = { body, shade, fx, core, m: body.m, box: core.box() || body.m.box() || [W / 2, G - 20, W / 2 + 1, G], is: (x, y) => names[own[y * W + x]] || 'rest', names }; cuts.set(f, r); return r;
}
/** Copies a frame's own pixels, with their layers, into another frame. map(x, y, colour, layer) may repaint, move ([x, y, colour]) or drop (0). */
export function copy(o, f, G, { dx = 0, dy = 0, map = null, only = null, contact = '' } = {}) {
  const K = cut(f, G), P = {}, cv = o.cv, W = cv.w; K.body.m.each((x, y) => { let k = f.a[y * W + x], X = x + dx, Y = y + dy; const nm = K.is(x, y); if (only && !only(nm, x, y)) return; if (map) { const v = map(x, y, k, nm); if (!v) return; if (Array.isArray(v)) [X, Y, k] = v; else k = v; } if (X < 0 || Y < 0 || X >= W || Y >= cv.h) return; (P[nm] ||= new Part(cv))._set(rnd(X), rnd(Y), k); });
  for (const nm of K.names) if (P[nm]) o.add(P[nm], contact, nm); return o;
}
export const bodyBox = (f, G) => cut(f, G).box;
/** No holes. */
export function solid(m) { const b = m.box(); if (!b) return m; const cv = m.cv, x0 = b[0] - 1, y0 = b[1] - 1, w = b[2] - b[0] + 3, h = b[3] - b[1] + 3, s = new Uint8Array(w * h), st = [0]; s[0] = 1; while (st.length) { const i = st.pop(), x = i % w, y = (i / w) | 0; for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (X >= 0 && Y >= 0 && X < w && Y < h) { const j = Y * w + X; if (!s[j] && !m.get(X + x0, Y + y0)) { s[j] = 1; st.push(j); } } } return cv.where((x, y) => !s[(y - y0) * w + x - x0], b[0], b[1], b[2], b[3]); }
export const grow = (m, n) => { for (let i = 0; i < n; i++) m = m.dilate(); return m; }, shrink = (m, n) => { for (let i = 0; i < n; i++) m = m.erode(); return m; };
/** The biggest connected pieces only: crumbs would give crumbs of outline. */
export function lumps(m, least = 40) { const b = m.box(); if (!b) return m; const o = new Mask(m.cv, ...b), seen = new Set(), W = m.cv.w; m.each((x, y) => { const k = y * W + x; if (seen.has(k)) return; const st = [k], L = []; seen.add(k); while (st.length) { const j = st.pop(), X = j % W, Y = (j / W) | 0; L.push([X, Y]); for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (Y + d) * W + X + a; if (m.get(X + a, Y + d) && !seen.has(n)) { seen.add(n); st.push(n); } } } if (L.length >= least) for (const [X, Y] of L) o.put(X, Y); }); return o; }
/** A calm contour a few px outside a figure, as an animator would trace it. */
export function contour(m, d = 2) { const g = solid(shrink(grow(lumps(m), d + 3), 3)); return g.sub(g.erode()).where((x, y) => { void x; void y; return true; }); }

/** Reads the beats from the timing: the wind-up is held, the strike is the short frame after it. Works for any rig that holds, skips and settles. */
export function beats(mv) { const { ms, n } = mv; let hold = ms.findIndex((t, i) => i > 1 && i < n * .7 && t >= 140); if (hold < 0) hold = max(0, floor(n * .3) - 1); return { hold, hit: min(n - 1, hold + 1), n }; }
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, out = t => 1 - (1 - clamp(t)) ** 2, over = t => { t = clamp(t); return 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; };
export const mixAll = (a, b, t) => typeof a === 'number' ? lerp(a, b ?? a, t) : Array.isArray(a) ? a.map((v, i) => mixAll(v, b?.[i] ?? v, t)) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(k => [k, mixAll(a[k], b?.[k] ?? a[k], t)])) : (t < .5 ? a : b);
const LOOPS = /^(Idle|Walk|Run)$/;
/** Turns draw(k) into wrap(moves, recipe, stage). k: everything about this one frame. */
export function trick(draw) {
  return (M, r = {}, stage = {}) => {
    const names = Object.keys(M); if (!names.length) return M; const first = (M.Idle || M[names[0]]), f0 = first.frame(0), cv = f0.cv, W = cv.w, H = cv.h; let G = stage.G, CX = stage.CX;
    if (G == null || CX == null) { let lo = 0, a = W, b = 0; const S = f0.split().shadow || f0.a; for (let i = 0; i < S.length; i++) if (S[i] === SH || f0.split().shadow) if (S[i]) { const y = (i / W) | 0, x = i % W; if (y > lo) lo = y; if (x < a) a = x; if (x > b) b = x; } G ??= lo ? lo - 3 : H - 20; CX ??= b > a ? rnd((a + b) / 2) : W >> 1; }
    const b0 = bodyBox(f0, G), tall = G - b0[1], seed = hash('trick' + (r.seed || 1)), memo = {}, o = {};
    for (const name of names) { const mv = M[name], B = beats(mv), keep = [], loop = LOOPS.test(name);
      o[name] = { ...mv, frame: i => { i = ((i % mv.n) + mv.n) % mv.n; if (keep[i]) return keep[i]; const f = mv.frame(i), K = cut(f, G);
        const k = { M, r, cv, W, H, G, CX, i, n: mv.n, t: i / mv.n, move: name, loop, go: mv.go || 0, f, K, box: K.box, home: b0, tall, wide: b0[2] - b0[0], s: clamp(tall / 72, .62, 1.3), seed, memo, hold: B.hold, hit: B.hit, k: i - B.hit,
          rng: tag => new Rng(hash(seed + ':' + tag)), wave: (d = 0, m = 1) => sin(TAU * (m * i / mv.n - d)),
          /** another frame of this move: loops go round, other moves stop at their ends */
          at: j => mv.frame(loop ? ((j % mv.n) + mv.n) % mv.n : clamp(j, 0, mv.n - 1)), of: (nm, j) => { const q = M[nm] || first; return q.frame(((j % q.n) + q.n) % q.n); },
          /** 0 at the first and last frames of a move, so it can be left and entered from Idle */
          inout: (a = 2, b = 3) => min(clamp(i / a), clamp((mv.n - 1 - i) / b)), air: j => max(0, G - bodyBox(mv.frame(clamp(j ?? i, 0, mv.n - 1)), G)[3]),
          at0: { eye: f.eye, mouth: f.mouth, hat: f.hatTop, head: f.headAt } };
        { const s = k.s, q = bodyBox(mv.frame(min(mv.n - 1, B.hit + 2)), G); k.tx = max(30, CX - 66 * s + .85 * min(0, ((q[0] + q[2]) - (b0[0] + b0[2])) / 2)); } k.o = new Frame(cv); k.o = draw(k) || k.o; for (const a of ['eye', 'mouth', 'tip', 'headAt', 'hatTop']) k.o[a] ??= f[a];
        // a margin of two empty rows: nothing may touch the top or the bottom
        let lost = 0; for (const [a, b] of [[0, W * 2], [W * (H - 2), W * H]]) for (let q = a; q < b; q++) if (k.o.a[q]) { k.o.a[q] = 0; k.o.owner[q] = 0; lost++; } k.o.lost = lost; return keep[i] = k.o; } }; }
    return o;
  };
}
/** Powers that do the hitting themselves: the smear and flash of an ordinary attack would only cover them. */
const HITS = /^(sun|marks|weather|tide|garden|sounds|magnet|shadow-.*|onion|twins|minis|outline)$/, quiet = k => k.move === 'Attack' && HITS.test(k.r.trick || '') && k.k >= -1 && k.k <= 5;
/** Floor shadow, body and effects as they were: the usual start or end of a trick. */
export const base = (k, { dx = 0, dy = 0, fx = true, shade = true, ...o } = {}) => { if (shade) k.o.add(dx || dy ? moved(k.K.shade, dx, 0) : k.K.shade, '', 'shadow'); copy(k.o, k.f, k.G, { dx, dy, ...o }); if (fx && !quiet(k)) k.o.add(dx || dy ? moved(k.K.fx, dx, dy) : k.K.fx, '', 'effects'); return k.o; };
export const moved = (p, dx, dy) => { const q = new Part(p.cv); q.a = p.a; q.x0 = p.x0; q.x1 = p.x1; q.y0 = p.y0; q.y1 = p.y1; return new Part(p.cv).lay(q).move(dx, dy); };
/** A tube with a radius at every point. */
export function tube(cv, pts, rs, k = 6) { const P = smooth(pts, k), n = P.length - 1, m = pts.length - 1, R = i => { const u = i / n * m, j = min(m - 1, floor(u)); return lerp(rs[j], rs[j + 1], u - j); }; let o = null; for (let i = 0; i < n; i++) { const q = cv.cap(P[i], P[i + 1], max(.4, R(i)), max(.4, R(i + 1))); o = o ? o.or(q) : q; } return o; }
const lum = k => { const [r, g, b] = RGB[k]; return .3 * r + .59 * g + .11 * b; };
export const LUM = Array.from({ length: 65 }, (_, i) => i ? lum(i) : 0);
/** Repaint in the tones of a ramp by brightness. cuts: where one tone ends, bright to dark. */
export const toned = (rp, cuts = [215, 150, 95, 55]) => { const R = ramp(rp).map(c); return k => R[LUM[k] > cuts[0] ? 0 : LUM[k] > cuts[1] ? 1 : LUM[k] > cuts[2] ? 2 : LUM[k] > cuts[3] ? 3 : 4]; };
/** Turned to its side: columns are left out, never blended. s 1 is flat on, 0 edge on, negative shows the back. */
export function turnX(p, cx, s) { const o = new Part(p.cv), b = p.m.box(); if (!b) return o; const W = p.cv.w, a = max(.04, abs(s)), sg = s < 0 ? -1 : 1, hw = max(cx - b[0], b[2] - cx) * a; for (let X = ceil(cx - hw); X <= cx + hw; X++) { const x = rnd(cx + sg * (X - cx) / a); for (let y = b[1]; y <= b[3]; y++) { const v = p.get(x, y); if (v && X >= 0 && X < W) o._set(X, y, v); } } return o; }
/** Pressed flat or pulled tall about row cy: rows are left out or doubled. */
export function pressY(p, cy, s) { const o = new Part(p.cv), b = p.m.box(); if (!b || s <= 0) return o; for (let Y = floor(cy - (cy - b[1]) * s); Y <= cy + (b[3] - cy) * s; Y++) { const y = rnd(cy + (Y - cy) / s); if (Y >= 0 && Y < p.cv.h) for (let x = b[0]; x <= b[2]; x++) { const v = p.get(x, y); if (v) o._set(x, Y, v); } } return o; }
/** Upside down about row cy. */
export function turnY(p, cy) { const o = new Part(p.cv); p.m.each((x, y) => { const Y = rnd(2 * cy - y); if (Y >= 0 && Y < p.cv.h) o._set(x, Y, p.get(x, y)); }); return o; }
/** Slid row by row and column by column: the whole pixel turn of a stiff card. Good up to about half a radian. */
export function tilt(p, cx, cy, a) { if (abs(a) < .045) return p; const T = Math.tan(a / 2), S = sin(a); const go = (q, f) => { const o = new Part(p.cv); q.m.each((x, y) => { const [X, Y] = f(x, y); if (X >= 0 && Y >= 0 && X < p.cv.w && Y < p.cv.h) o._set(X, Y, q.get(x, y)); }); return o; }; const A = (x, y) => [x - rnd((y - cy) * T), y]; return go(go(go(p, A), (x, y) => [x, y + rnd((x - cx) * S)]), A); }
/** Half the size, picked by hand rules: in each 2 x 2 block the commonest colour, and dark lines win a tie. */
export function half(p, eye = null) { const b = p.m.box(); if (!b) return null; const w = ((b[2] - b[0]) >> 1) + 1, h = ((b[3] - b[1]) >> 1) + 1, a = new Uint8Array(w * h), Y0 = b[3] - h * 2 + 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const V = []; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const v = p.get(b[0] + x * 2 + i, Y0 + y * 2 + j); if (v) V.push(v); } if (V.length < 2) continue; let best = V[0], bn = -1; for (const v of V) { const n = V.filter(u => u === v).length + (LUM[v] < 60 ? .5 : 0); if (n > bn) { bn = n; best = v; } } a[y * w + x] = best; } return { a, w, h, ax: 0, eye: eye && [((eye[0] - b[0]) >> 1), ((eye[1] - Y0) >> 1)], cx: w >> 1, x0: b[0] }; }
/** Puts such a small picture down with its feet at (x, y). */
export function set(cv, q, x, y, { flip = false, map = null } = {}) { const o = new Part(cv); x = floor(x - q.w / 2); y = floor(y - q.h + 1); for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { let v = q.a[j * q.w + (flip ? q.w - 1 - i : i)]; if (!v) continue; if (map) v = map(v); const X = x + i, Y = y + j; if (v && X >= 0 && Y >= 0 && X < cv.w && Y < cv.h) o._set(X, Y, v); } return o; }
export { DOWN, UP, INK, SHADOW, dist, PI, TAU };
const FACE = /^(head|hair|face|beard|ears|companion|custom)$/;
/** face(x, y): is this pixel part of the face, which most tricks leave alone so that somebody stays at home in there? */
export function face(k, f = k.f) { const K = cut(f, k.G), has = K.names.includes('head') || K.names.includes('hair'); if (has) return (x, y) => FACE.test(K.is(x, y)); const e = f.eye || [k.CX - 8, k.G - 30], m = f.mouth || [e[0], e[1] + 8], cx = (e[0] + m[0]) / 2 - 1, cy = (e[1] + m[1]) / 2; return (x, y) => ((x - cx) / 14) ** 2 + ((y - cy) / 10) ** 2 < 1; }
/** One figure in a few tones of one colour: a ghost, a clay copy, an old photograph. */
export function statue(cv, K, rp, cuts, inner = 'body') { const T = toned(rp, cuts), q = new Part(cv); K[inner].m.each((x, y) => q._set(x, y, T(K[inner].get(x, y)))); return q; }
/** The way somebody is moved: how far this frame's figure stands from where it stands in Idle. */
export const drift = (k, i = k.i) => { const b = bodyBox(k.M[k.move].frame(clamp(i, 0, k.n - 1)), k.G), h = k.home; return rnd(((b[0] + b[2]) - (h[0] + h[2])) / 2); };
