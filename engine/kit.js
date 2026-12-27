// The Nokoshi drawing kit: masks, layered parts, volume shading, overlap shadows, cloth and the 1:1 pixel helpers.
// A port of the Python kit the first fifty characters were drawn with (skills/nokoshi/scripts/nk.py).
// Everything is whole pixels and palette indexes. No blur, no transparency, no resampled rotation.
import { c, C, RGB, DOWN, LETTER, INK, SHADOW, ramp } from './palette.js';

export const { abs, sin, cos, PI, hypot, atan2, sqrt, floor, ceil, min, max, sign } = Math;
export const TAU = PI * 2;
/** Round half to even, like Python and numpy, so both kits put a pixel in the same place. */
export const rnd = v => { const f = floor(v), d = v - f; return d < .5 ? f : d > .5 ? f + 1 : f % 2 ? f + 1 : f; };
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
export const dist = (p, q) => hypot(p[0] - q[0], p[1] - q[1]);

/** Seeded random numbers. The same seed always gives the same character, and textures never boil between frames. */
export class Rng {
  constructor(seed = 1) { this.s = (typeof seed === 'string' ? hash(seed) : seed) >>> 0; }
  next() { let t = this.s = (this.s + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  uniform(a = 0, b = 1) { return a + (b - a) * this.next(); }
  int(a, b) { return a + floor(this.next() * (b - a + 1)); }                 // both ends included
  pick(list) { return list[floor(this.next() * list.length)]; }
  chance(p) { return this.next() < p; }
  shuffle(list) { const o = [...list]; for (let i = o.length - 1; i > 0; i--) { const j = floor(this.next() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
  fork(tag) { return new Rng(hash(this.s + ':' + tag)); }
}
export function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; }

/** A set of pixels, stored only over its own box. Every operation returns a new mask. */
export class Mask {
  constructor(cv, x0, y0, x1, y1) {
    x0 = max(0, floor(x0)); y0 = max(0, floor(y0)); x1 = min(cv.w - 1, ceil(x1)); y1 = min(cv.h - 1, ceil(y1));
    this.cv = cv; this.x0 = x0; this.y0 = y0; this.w = max(0, x1 - x0 + 1) || 0; this.h = max(0, y1 - y0 + 1) || 0; this.d = new Uint8Array(this.w * this.h);
  }
  get(x, y) { x -= this.x0; y -= this.y0; return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  put(x, y) { x -= this.x0; y -= this.y0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = 1; }
  /** Call fn(x, y) for every pixel in the mask, row by row. */
  each(fn) { const { x0, y0, w, h, d } = this; for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) if (d[k]) fn(x0 + i, y0 + j); }
  where(fn) { const o = new Mask(this.cv, this.x0, this.y0, this.x0 + this.w - 1, this.y0 + this.h - 1), { x0, y0, w, h, d } = this; for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) if (d[k] && fn(x0 + i, y0 + j)) o.d[k] = 1; return o; }
  and(b) { return this.where((x, y) => b.get(x, y)); }
  sub(b) { return this.where((x, y) => !b.get(x, y)); }
  or(...bs) {
    const all = [this, ...bs].filter(m => m.w && m.h); if (!all.length) return this;
    const o = new Mask(this.cv, min(...all.map(m => m.x0)), min(...all.map(m => m.y0)), max(...all.map(m => m.x0 + m.w - 1)), max(...all.map(m => m.y0 + m.h - 1)));
    for (const m of all) for (let j = 0, k = 0; j < m.h; j++) { let q = (m.y0 + j - o.y0) * o.w + m.x0 - o.x0; for (let i = 0; i < m.w; i++, k++, q++) if (m.d[k]) o.d[q] = 1; }
    return o;
  }
  /** Moved by whole pixels. */
  shift(dx, dy) { const o = new Mask(this.cv, this.x0 + dx, this.y0 + dy, this.x0 + dx + this.w - 1, this.y0 + dy + this.h - 1); this.each((x, y) => o.put(x + dx, y + dy)); return o; }
  /** One pixel smaller, one pixel bigger, only the border pixels. */
  erode() { return this.where((x, y) => this.get(x - 1, y) && this.get(x + 1, y) && this.get(x, y - 1) && this.get(x, y + 1)); }
  dilate() { const o = new Mask(this.cv, this.x0 - 1, this.y0 - 1, this.x0 + this.w, this.y0 + this.h); this.each((x, y) => { o.put(x, y); o.put(x - 1, y); o.put(x + 1, y); o.put(x, y - 1); o.put(x, y + 1); }); return o; }
  edge() { const e = this.erode(); return this.sub(e); }
  /** The lit rim (upper left) and the shaded rim (lower right), n px wide. */
  lit(n = 1) { return this.where((x, y) => !this.get(x - n, y - n)); }
  dim(n = 1) { return this.where((x, y) => !this.get(x + n, y + n)); }
  get any() { return this.d.some(v => v); }
  get size() { let n = 0; for (const v of this.d) n += v; return n; }
  /** Tight box [x0, y0, x1, y1], both ends included, or null. */
  box() { let a = 1e9, b = 1e9, e = -1, f = -1; this.each((x, y) => { if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y; }); return e < 0 ? null : [a, b, e, f]; }
}

/** The canvas: a size and the mask makers. */
export class Cv {
  constructor(w, h) { this.w = w; this.h = h; }
  mask(x0 = 0, y0 = 0, x1 = this.w - 1, y1 = this.h - 1) { return new Mask(this, x0, y0, x1, y1); }
  /** Every pixel of a box where fn(x, y) is true. */
  where(fn, x0 = 0, y0 = 0, x1 = this.w - 1, y1 = this.h - 1) { const m = this.mask(x0, y0, x1, y1); for (let j = 0, k = 0; j < m.h; j++) for (let i = 0; i < m.w; i++, k++) if (fn(m.x0 + i, m.y0 + j)) m.d[k] = 1; return m; }
  ell(cx, cy, rx, ry = rx, rot = 0) {
    rx += .15; ry += .15; if (rx <= 0 || ry <= 0) return this.mask(0, 0, -1, -1);
    const R = rot ? max(rx, ry) : 0, co = cos(rot), si = sin(rot);
    return this.where((X, Y) => { let x = X - cx, y = Y - cy; if (rot) [x, y] = [x * co + y * si, -x * si + y * co]; return (x / rx) ** 2 + (y / ry) ** 2 <= 1; }, cx - (R || rx) - 1, cy - (R || ry) - 1, cx + (R || rx) + 1, cy + (R || ry) + 1);
  }
  /** Capsule tapering from r0 to r1: limbs, handles, sticks. */
  cap(p, q, r0, r1 = r0) {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = dx * dx + dy * dy || 1e-9, R = max(r0, r1) + 1;
    return this.where((X, Y) => { const t = clamp(((X - p[0]) * dx + (Y - p[1]) * dy) / L); return hypot(X - p[0] - t * dx, Y - p[1] - t * dy) <= r0 + (r1 - r0) * t; }, min(p[0], q[0]) - R, min(p[1], q[1]) - R, max(p[0], q[0]) + R, max(p[1], q[1]) + R);
  }
  poly(pts) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), n = pts.length;
    return this.where((X, Y) => { const x = X + 1e-4, y = Y + 1e-4; let k = false; for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n]; if (y0 !== y1 && (y0 > y) !== (y1 > y) && x < (x1 - x0) * (y - y0) / (y1 - y0) + x0) k = !k; } return k; }, min(...xs) - 1, min(...ys) - 1, max(...xs) + 1, max(...ys) + 1);
  }
  rect(x0, y0, x1, y1) { return this.where((x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, x0, y0, x1, y1); }
  /** Hand-set silhouette: the width of every row, centred on cx, from row y down. The best tool for hats, heads and boots. */
  rows(cx, y, ws, shift = null) {
    const W = max(...ws.map((w, k) => w / 2 + abs(shift ? shift[k] || 0 : 0))) + 2, m = this.mask(cx - W, rnd(y), cx + W, rnd(y) + ws.length - 1);
    ws.forEach((w, k) => { w = rnd(w); if (w <= 0) return; const x0 = floor(cx - (w - 1) / 2 + .5 + (shift ? shift[k] || 0 : 0)); for (let x = x0; x < x0 + w; x++) m.put(x, rnd(y) + k); });
    return m;
  }
  /** A tube along the points, radius r0 at the start and r1 at the end. */
  path(pts, r0, r1 = r0) { const n = pts.length - 1; if (n < 1) return this.ell(pts[0][0], pts[0][1], r0); const caps = []; for (let i = 0; i < n; i++) caps.push(this.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n)); return caps[0].or(...caps.slice(1)); }
  /** A clean 1 px line with no doubled corners. */
  curve(pts) {
    const P = [];
    for (let s = 0; s + 1 < pts.length; s++) { const a = pts[s], b = pts[s + 1], k = max(2, floor(dist(a, b) * 4)); for (let i = 0; i <= k; i++) { const q = [rnd(a[0] + (b[0] - a[0]) * i / k), rnd(a[1] + (b[1] - a[1]) * i / k)], l = P[P.length - 1]; if (!l || l[0] !== q[0] || l[1] !== q[1]) P.push(q); } }
    for (let i = 1; i < P.length - 1;) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], [x2, y2] = P[i + 1]; if ((x0 === x1 || y0 === y1) && (x1 === x2 || y1 === y2) && x0 !== x2 && y0 !== y2) P.splice(i, 1); else i++; }
    if (!P.length) return this.mask(0, 0, -1, -1);
    const m = this.mask(min(...P.map(p => p[0])), min(...P.map(p => p[1])), max(...P.map(p => p[0])), max(...P.map(p => p[1]))); for (const [x, y] of P) m.put(x, y); return m;
  }
  dots(...pts) { const m = this.mask(min(...pts.map(p => p[0])) - 1, min(...pts.map(p => p[1])) - 1, max(...pts.map(p => p[0])) + 1, max(...pts.map(p => p[1])) + 1); for (const [x, y] of pts) m.put(rnd(x), rnd(y)); return m; }
  part() { return new Part(this); }
  /** A turned coordinate system for props and wings: u runs along angle a, v to its right. Shapes turn, pixels never do. */
  at(x, y, a = 0, k = 1) { return new Local(this, x, y, a, k); }
}

/** Shapes in a turned frame. Origin (x, y), u along angle a. For something pointing up (a = -PI/2), -v is its front (left) edge. */
export class Local {
  constructor(cv, x, y, a, k = 1) { this.cv = cv; this.x = x; this.y = y; this.a = a; this.k = k; this.c = cos(a); this.s = sin(a); }
  p(u, v = 0) { u *= this.k; v *= this.k; return [this.x + u * this.c - v * this.s, this.y + u * this.s + v * this.c]; }
  pts(list) { return list.map(([u, v]) => this.p(u, v)); }
  poly(list) { return this.cv.poly(this.pts(list)); }
  blob(list, k = 6) { return this.cv.poly(smooth([...this.pts(list), this.p(...list[0])], k)); }
  cap(a, b, r0, r1 = r0) { return this.cv.cap(this.p(...a), this.p(...b), r0 * this.k, r1 * this.k); }
  path(list, r0, r1 = r0, k = 0) { const P = this.pts(list); return this.cv.path(k ? smooth(P, k) : P, r0 * this.k, r1 * this.k); }
  curve(list, k = 0) { const P = this.pts(list); return this.cv.curve(k ? smooth(P, k) : P); }
  ell(u, v, ru, rv = ru) { const [x, y] = this.p(u, v); return this.cv.ell(x, y, ru * this.k, rv * this.k, this.a); }
  rect(u0, v0, u1, v1) { return this.poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
  /** The coordinates of a canvas pixel in this frame: [u, v]. */
  uv(X, Y) { const dx = X - this.x, dy = Y - this.y; return [(dx * this.c + dy * this.s) / this.k, (-dx * this.s + dy * this.c) / this.k]; }
}

/** One layer: a limb, a hat, a prop. Methods chain. */
export class Part {
  /** Moves everything up until nothing is below the row `floor`: things that fall come to rest instead of sinking in. */
  rest(floor) { const W = this.cv.w, H = this.cv.h; let low = -1; for (let y = H - 1; y > floor && low < 0; y--) for (let x = 0; x < W; x++) if (this.a[y * W + x]) { low = y; break; } if (low < 0) return this; const d = low - floor, a = new Uint8Array(W * H); a.set(this.a.subarray(d * W)); this.a.set(a); this.y0 = max(0, this.y0 - d); this.y1 = floor; return this; }
  /** Cuts off what lies below a row. */
  above(row) { const W = this.cv.w; this.a.fill(0, (row + 1) * W); this.y1 = Math.min(this.y1, row); return this; }
  constructor(cv) { this.cv = cv; this.a = new Uint8Array(cv.w * cv.h); this.x0 = cv.w; this.y0 = cv.h; this.x1 = -1; this.y1 = -1; }
  _set(x, y, k) { this.a[y * this.cv.w + x] = k; if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.cv.w && y < this.cv.h ? this.a[y * this.cv.w + x] : 0; }
  /** Everything drawn so far, as a mask. */
  get m() { const o = this.cv.mask(this.x0, this.y0, this.x1, this.y1); for (let j = 0, k = 0; j < o.h; j++) for (let i = 0; i < o.w; i++, k++) if (this.a[(o.y0 + j) * this.cv.w + o.x0 + i]) o.d[k] = 1; return o; }
  /** Paint a mask. */
  fill(m, col) { const k = c(col); m.each((x, y) => this._set(x, y, k)); return this; }
  /** Paint a mask, but only on what is already there: shading and markings. */
  on(m, col) { const k = c(col), W = this.cv.w; m.each((x, y) => { if (this.a[y * W + x]) this.a[y * W + x] = k; }); return this; }
  /** Repaint one colour inside a mask. */
  only(m, old, col) { const a = c(old), k = c(col), W = this.cv.w; m.each((x, y) => { if (this.a[y * W + x] === a) this.a[y * W + x] = k; }); return this; }
  cut(m) { m.each((x, y) => { this.a[y * this.cv.w + x] = 0; }); return this; }
  px(col, ...pts) { const k = c(col); for (let [x, y] of pts) { x = rnd(x); y = rnd(y); if (x >= 0 && y >= 0 && x < this.cv.w && y < this.cv.h) this._set(x, y, k); } return this; }
  /** Pixels typed as text, one palette letter each; '.' and ' ' are empty. swap maps letters (or hex) to other colours, flip mirrors, clip only paints on what is there. */
  grid(rows, x, y, { swap = null, flip = false, clip = false } = {}) {
    if (typeof rows === 'string') rows = rows.split('\n').filter(t => t.trim());
    x = rnd(x); y = rnd(y); const w = max(...rows.map(t => t.length)), sw = new Map(Object.entries(swap || {}).map(([a, b]) => [c(a), c(b)]));
    rows.forEach((t, j) => { t = t.padEnd(w, '.'); for (let i = 0; i < w; i++) { const ch = t[flip ? w - 1 - i : i], X = x + i, Y = y + j; if (ch === '.' || ch === ' ' || X < 0 || Y < 0 || X >= this.cv.w || Y >= this.cv.h || (clip && !this.get(X, Y))) continue; const k = LETTER.get(ch); if (!k) throw new Error(`grid: "${ch}" is not a palette letter`); this._set(X, Y, sw.get(k) ?? k); } });
    return this;
  }
  /** Pixels typed with your own letters: key maps each character to a colour. */
  stamp(rows, key, x, y, o = {}) { const mp = {}; const L = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+*'; for (const k in key) mp[k] = L[c(key[k]) - 1]; if (typeof rows === 'string') rows = rows.split('\n').filter(t => t.trim()); return this.grid(rows.map(t => [...t].map(ch => ch === '.' || ch === ' ' ? '.' : mp[ch] ?? (() => { throw new Error(`stamp: no colour for "${ch}"`); })()).join('')), x, y, o); }
  recolor(map) { const t = Uint8Array.from({ length: 65 }, (_, i) => i); for (const k in map) t[c(k)] = c(map[k]); for (let i = 0; i < this.a.length; i++) this.a[i] = t[this.a[i]]; return this; }
  /** Soft coloured edge: border pixels on these sides go one step darker. */
  rimdown(sides = 'rd') { const m = this.m, W = this.cv.w; m.where((x, y) => (sides.includes('l') && !m.get(x - 1, y)) || (sides.includes('r') && !m.get(x + 1, y)) || (sides.includes('u') && !m.get(x, y - 1)) || (sides.includes('d') && !m.get(x, y + 1))).each((x, y) => { this.a[y * W + x] = DOWN[this.a[y * W + x]]; }); return this; }
  /** A hard one-pixel outline around everything drawn so far. */
  outline(col = INK) { const m = this.m; return this.fill(m.dilate().sub(m), col); }
  /** Lay another part on top of this one. contact 'd', 'r', 'l', 'u': sides where it drops a 1 px shadow. */
  lay(p, contact = '') { const m = p.m, W = this.cv.w; for (const ch of contact) { const [dx, dy] = SIDE[ch]; m.shift(dx, dy).sub(m).each((x, y) => { const i = y * W + x; if (this.a[i]) this.a[i] = DOWN[this.a[i]]; }); } m.each((x, y) => this._set(x, y, p.a[y * W + x])); return this; }
  /** Slide everything by whole pixels. */
  move(dx, dy) { dx = rnd(dx); dy = rnd(dy); if (!dx && !dy) return this; const o = new Part(this.cv); this.m.each((x, y) => { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < this.cv.w && Y < this.cv.h) o._set(X, Y, this.a[y * this.cv.w + x]); }); return Object.assign(this, { a: o.a, x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1 }); }
  /** Mirror left to right about column cx. */
  flip(cx) { const o = new Part(this.cv); this.m.each((x, y) => { const X = rnd(2 * cx - x); if (X >= 0 && X < this.cv.w) o._set(X, y, this.a[y * this.cv.w + x]); }); return Object.assign(this, { a: o.a, x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1 }); }
}
const SIDE = { d: [0, 1], r: [1, 0], l: [-1, 0], u: [0, -1] };

/** A finished picture: parts laid over each other, with overlap shadows, remembering which layer owns each pixel. */
export class Frame {
  constructor(cv) { this.cv = cv; this.a = new Uint8Array(cv.w * cv.h); this.owner = new Uint8Array(cv.w * cv.h); this.names = ['rest']; }
  _id(layer) { let i = this.names.indexOf(layer); if (i < 0) i = this.names.push(layer) - 1; return i; }
  /** Lay a part on top. contact lists the sides ('d', 'r', 'l', 'u') where it shades the parts below by one step. */
  add(p, contact = '', layer = 'rest') {
    if (!p) return this;
    const m = p.m, W = this.cv.w, id = this._id(layer);
    for (const ch of contact) { const [dx, dy] = SIDE[ch]; m.shift(dx, dy).sub(m).each((x, y) => { const i = y * W + x; if (this.a[i]) this.a[i] = DOWN[this.a[i]]; }); }
    m.each((x, y) => { const i = y * W + x; this.a[i] = p.a[i]; this.owner[i] = id; }); return this;
  }
  under(p, layer = 'rest') { if (!p) return this; const id = this._id(layer), W = this.cv.w; p.m.each((x, y) => { const i = y * W + x; if (!this.a[i]) { this.a[i] = p.a[i]; this.owner[i] = id; } }); return this; }
  /** Visible pixels of each named layer, bottom to top. Stacked again they give exactly this frame. */
  split() { const o = {}; this.names.forEach((n, i) => { const a = this.a.map((v, k) => this.owner[k] === i ? v : 0); if (a.some(v => v)) o[n] = a; }); return o; }
  get m() { const o = this.cv.mask(); for (let i = 0; i < this.a.length; i++) if (this.a[i]) o.d[i] = 1; return o; }
  /** Straight RGBA bytes. */
  rgba() { const o = new Uint8ClampedArray(this.a.length * 4); for (let i = 0; i < this.a.length; i++) { const k = this.a[i]; if (k) { const q = RGB[k]; o[i * 4] = q[0]; o[i * 4 + 1] = q[1]; o[i * 4 + 2] = q[2]; o[i * 4 + 3] = 255; } } return o; }
}

/** Two-bone limb: returns [elbow or knee, reachable end point]. */
export function ik(a, b, l1, l2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || 1e-6; const m = min(d, l1 + l2 - .01);
  if (d > m) { b = [a[0] + dx * m / d, a[1] + dy * m / d]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; }
  d = max(d, abs(l1 - l2) + .01); const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - k * k)), ux = dx / d, uy = dy / d;
  return [[a[0] + ux * k - uy * h * bend, a[1] + uy * k + ux * h * bend], b];
}
/** Tilt a part about row cy by sliding whole rows. */
export function shear(p, cy, k) {
  if (!k) return p; const W = p.cv.w, o = new Part(p.cv);
  p.m.each((x, y) => { const X = x + rnd((y - cy) * k); if (X >= 0 && X < W) o._set(X, y, p.a[y * W + x]); });
  return Object.assign(p, { a: o.a, x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1 });
}
/** The cast's floor shadow: four rows with thin tips, widest in the second. Call with y = floor + 1. */
export function shadow(cv, cx, y, w, col = SHADOW) { w = max(3, rnd(w)); return cv.part().fill(cv.rows(rnd(cx), y - 1, [floor(w * .83), w, floor(w * .875), floor(w * .66)]), col); }
/** Catmull-Rom curve through the points. */
export function smooth(pts, k = 6) {
  if (pts.length < 3) return [...pts];
  const P = [pts[0], ...pts, pts[pts.length - 1]], o = [];
  for (let i = 1; i < P.length - 2; i++) { const [a, b, e, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]]; for (let j = 0; j < k; j++) { const t = j / k; o.push([0, 1].map(q => .5 * ((2 * b[q]) + (-a[q] + e[q]) * t + (2 * a[q] - 5 * b[q] + 4 * e[q] - d[q]) * t * t + (-a[q] + 3 * b[q] - 3 * e[q] + d[q]) * t ** 3))); } }
  o.push(pts[pts.length - 1]); return o;
}

/** Remove lonely pixels from a map of shade bands, so planes stay clean shapes. ix and m are flat arrays of width w. */
export function tidy(ix, m, w, n = 2) {
  const h = m.length / w;
  for (let q = 0; q < n; q++) for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    if (!m[i]) continue; const nb = [];
    if (y + 1 < h && m[i + w]) nb.push(ix[i + w]); if (y > 0 && m[i - w]) nb.push(ix[i - w]); if (x + 1 < w && m[i + 1]) nb.push(ix[i + 1]); if (x > 0 && m[i - 1]) nb.push(ix[i - 1]);
    let own = 0, best = 99, bn = 0; for (const v of nb) { if (v === ix[i]) own++; let k = 0; for (const u of nb) if (u === v) k++; if (k > bn || (k === bn && v < best)) { bn = k; best = v; } }
    if (nb.length && own < 2 && bn >= 2) ix[i] = best;
  }
  return ix;
}
/** Shade any silhouette as if it were puffed up, lit from the upper left, in flat bands. The workhorse for heads, hats, sleeves, boots, bellies.
 *  r: how far in from the edge the surface keeps curving; half the width gives a ball, 3 a slab with rounded edges.
 *  cut: thresholds for highlight, light, base, shade. Raise the first two for less shine. tilt > 0 leans the form toward the shade.
 *  clip: only on what is already drawn. */
export function volume(q, m, rp, r = 7, { light = [-.55, -.68], cut = [1.13, .84, .34, .06], tilt = 0, clip = false } = {}) {
  if (clip) m = m.and(q.m);
  const b = m.box(); if (!b) return q; rp = ramp(rp); r = max(1, r);
  const P = 4, X0 = b[0] - P, Y0 = b[1] - P, w = b[2] - b[0] + 1 + P * 2, h = b[3] - b[1] + 1 + P * 2, n = w * h, M = new Uint8Array(n); let sx = 0, sy = 0, cnt = 0;
  m.each((x, y) => { M[(y - Y0) * w + x - X0] = 1; sx += x; sy += y; cnt++; });
  const d = new Uint8Array(n); let e = M.slice(), live = true;
  for (let k = 0; live && k < r; k++) { const f = new Uint8Array(n); live = false; for (let i = w + 1; i < n - w - 1; i++) { if (!e[i]) continue; d[i]++; if (e[i - 1] && e[i + 1] && e[i - w] && e[i + w] && (k % 2 || (e[i - w - 1] && e[i - w + 1] && e[i + w - 1] && e[i + w + 1]))) { f[i] = 1; live = true; } } e = f; }
  let H = new Float64Array(n); for (let i = 0; i < n; i++) if (d[i]) H[i] = sqrt(clamp(1 - (1 - clamp(d[i] / r)) ** 2)) * r;
  for (let p = 0; p < 2; p++) { const G = new Float64Array(n); for (let i = w + 1; i < n - w - 1; i++) G[i] = (H[i - w - 1] + H[i - w] + H[i - w + 1] + H[i - 1] + H[i] + H[i + 1] + H[i + w - 1] + H[i + w] + H[i + w + 1]) / 9; H = G; }
  const [lx, ly] = light, lz = sqrt(max(.05, 1 - lx * lx - ly * ly)), mx = sx / cnt, my = sy / cnt, hx = max(4, (b[2] - b[0]) / 2), hy = max(4, (b[3] - b[1]) / 2), ix = new Uint8Array(n).fill(4);
  for (let y = 1, i = w; y < h - 1; y++) for (let x = 0; x < w; x++, i++) {
    if (!M[i]) continue; const gx = (H[i + 1] - H[i - 1]) / 2, gy = (H[i + w] - H[i - w]) / 2;
    let l = (-gx * lx - gy * ly + lz) / sqrt(gx * gx + gy * gy + 1); if (tilt) l -= tilt * ((x + X0 - mx) / hx + .6 * (y + Y0 - my) / hy); l = l / lz * .6;
    ix[i] = l > cut[0] ? 0 : l > cut[1] ? 1 : l > cut[2] ? 2 : l > cut[3] ? 3 : 4;
  }
  tidy(ix, M, w); const K = rp.map(c); m.each((x, y) => q._set(x, y, K[ix[(y - Y0) * w + x - X0]])); return q;
}
/** Scarf or tail streaming to +x: a flat band, with round guides rolling from root to tip and cutting it where they touch. Returns a mask. */
export function cloth(cv, ax, ay, L, w0, w1, phase, { n = 1.4, amp = 1.6, droop = 0, cut = 2.2 } = {}) {
  const lam = L / n; let m = cv.mask();
  for (let i = 0; i <= floor(L); i++) { const t = i / L, mid = ay + droop * t * t, hw = (w0 + (w1 - w0) * t) / 2, off = amp * min(1, t * 2.2) * sin(TAU * (i / lam - phase)), x = rnd(ax + i); for (let y = rnd(mid - hw + off); y < rnd(mid + hw + off); y++) m.put(x, y); }
  const ph = ((phase % 1) + 1) % 1;
  for (let k = -1; k < floor(n) + 2; k++) for (const [side, sg] of [[.25, 1], [.75, -1]]) { const s = (ph + k + side) * lam; if (2 < s && s < L * .96) { const t = s / L; m = m.sub(cv.ell(ax + s, ay + droop * t * t - sg * ((w0 + (w1 - w0) * t) / 2 + cut * .55), cut)); } }
  return m;
}

// ---------- detail numbers, measured the same way as on the original cast
/** pixels, separate colour shapes, pixels per shape, colours, single-pixel shapes, height */
export function stats(f, ground = 1e9) {
  const { w, h } = f.cv, a = f.a.slice(), S = C.get(SHADOW); for (let y = min(h, max(0, ground)); y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x] === S) a[y * w + x] = 0;
  const seen = new Uint8Array(a.length), cols = new Set(); let shapes = 0, singles = 0, px = 0, top = h, bot = 0;
  for (let i = 0; i < a.length; i++) { if (!a[i] || seen[i]) continue; const st = [i], k = a[i]; seen[i] = 1; cols.add(k); let n = 0; while (st.length) { const j = st.pop(), x = j % w, y = (j - x) / w; n++; if (y < top) top = y; if (y > bot) bot = y; for (const u of [x + 1 < w ? j + 1 : -1, x ? j - 1 : -1, j + w < a.length ? j + w : -1, j - w]) if (u >= 0 && !seen[u] && a[u] === k) { seen[u] = 1; st.push(u); } } shapes++; px += n; if (n === 1) singles++; }
  return { pixels: px, shapes, pxPerShape: +(px / max(1, shapes)).toFixed(1), colours: cols.size, singles, height: max(0, bot - top + 1) };
}
