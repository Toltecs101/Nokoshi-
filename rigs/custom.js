// Parts written as data. Anyone (or any AI) can put these in a recipe under "custom" to draw something the library doesn't have.
// Nothing here is evaluated as code: an op is a shape, how to colour it, and optionally how it moves. docs/RECIPE.md lists everything.
import { rnd, min, sin, cos, TAU, volume, smooth, clamp } from '../engine/kit.js';
import { ramp, SKIN, MAT, C } from '../engine/palette.js';
import * as D from '../engine/draw.js';
import { flame, glyph, sparkle } from '../engine/fx.js';

const num = (v, d = 0) => (Number.isFinite(+v) ? clamp(+v, -250, 250) : d), pt = p => [num(p?.[0]), num(p?.[1])], pts = l => (Array.isArray(l) ? l : []).slice(0, 64).map(pt), nums = l => (Array.isArray(l) ? l : []).slice(0, 80).map(v => num(v));
const col = (v, d = 'steel') => { try { return ramp(SKIN[v] || v || d); } catch { return ramp(d); } };
const one = (v, d) => { const h = String(v ?? '').replace('#', ''); return C.has(h) ? h : (Object.hasOwn(MAT, h) ? MAT[h] : Object.hasOwn(SKIN, h) ? SKIN[h] : [])[2] || d; };
export const SHAPES = ['ell', 'rect', 'poly', 'blob', 'cap', 'path', 'curve', 'rows', 'px', 'grid', 'text', 'tuft', 'wing', 'rope', 'chain', 'coil', 'plait', 'flame', 'glyph', 'eyes', 'mouth', 'nose'];
export const MATERIALS = ['rivets', 'seam', 'stitch', 'wood', 'bricks', 'thatch', 'knit', 'curls', 'scales', 'glass', 'rim', 'gloss', ...D.PATTERNS];

/** Draw a list of ops on part q. A shape that makes no sense is left out and the others are still drawn. */
export function runOps(cv, q, ops, ox, oy, at) {
  for (const o of (Array.isArray(ops) ? ops : []).slice(0, 120)) if (o && typeof o === 'object') try { runOp(cv, q, o, ox, oy, at); } catch { /* left out */ }
  return q;
}
/** One op. L is the turned frame it is written in: u along it, v across it (x, y when it is not turned). */
function runOp(cv, q, o, ox, oy, { t = 0, i = 0, a = 0 } = {}) {
  const wave = sin(TAU * (t * num(o.rate, 1) - num(o.lag))), sw = num(o.sway) * wave, bb = num(o.bob) * wave, L = cv.at(ox + rnd(sw), oy + rnd(bb), a), [x, y] = L.p(num(o.x), num(o.y));
  let m = null; const P = pts(o.pts), r = Math.max(.5, num(o.r, 1.5));
  switch (o.d) {
    case 'ell': m = cv.ell(x, y, Math.max(.5, num(o.rx, 4)), Math.max(.5, num(o.ry, num(o.rx, 4))), a + num(o.rot)); break;
    case 'rect': { const w = num(o.w, 4), h = num(o.h, 4), X = num(o.x), Y = num(o.y); m = a ? L.rect(X, Y, X + w, Y + h) : cv.rect(rnd(x), rnd(y), rnd(x + w) - 1, rnd(y + h) - 1); break; }
    case 'poly': if (P.length > 2) m = L.poly(P); break; case 'blob': if (P.length > 2) m = L.blob(P); break;
    case 'cap': if (P.length > 1) m = L.cap(P[0], P[1], r, Math.max(.4, num(o.r1, r))); break; case 'path': if (P.length > 1) m = L.path(P, r, Math.max(.4, num(o.r1, r)), 6); break; case 'curve': if (P.length > 1) m = L.curve(P, 6); break;
    case 'rows': { const w = nums(o.ws); if (w.length) m = cv.rows(x, rnd(y), w, Array.isArray(o.shift) ? w.map((_, j) => num(o.shift[j])) : null); break; }
    case 'px': q.px(one(o.fill, 'ffffff'), ...P.map(p => L.p(...p))); return;
    case 'grid': { const key = {}; for (const k in o.key || {}) key[k] = one(o.key[k], 'ffffff'); try { q.stamp((Array.isArray(o.rows) ? o.rows : []).slice(0, 64).map(l => String(l).slice(0, 128)), key, x, y, { flip: !!o.flip, clip: !!o.on }); } catch { /* a letter without a colour is left out */ } return; }
    case 'text': D.text(q, x, y, String(o.text || '').slice(0, 8), one(o.fill, 'ffffff'), { clip: !!o.on }); return;
    case 'tuft': D.tuft(q, x, y, a + num(o.rot, -90) * Math.PI / 180, num(o.len, 8), num(o.w, 4), col(o.fill, 'brown')); return;
    case 'wing': q.lay(D.wing(cv, x, y, num(o.len, 16), num(o.rot, -130) * Math.PI / 180 + (o.flap ? .5 * sin(TAU * t * num(o.rate, 2)) : 0), clamp(num(o.spread, 1), .1, 1.2), { ramp: col(o.fill, 'white') })); return;
    case 'rope': if (P.length > 1) q.lay(D.rope(cv, L.pts(P), min(8, r), col(o.fill, 'cream'))); return; case 'chain': if (P.length > 1) q.lay(D.chain(cv, L.pts(P), col(o.fill, 'steel'))); return;
    case 'coil': if (P.length > 1) q.lay(D.coil(cv, L.pts(P), clamp(num(o.r, 2.4), .5, 12), 4, col(o.fill, 'iron'))); return; case 'plait': if (P.length > 1) q.lay(D.plait(cv, L.pts(P), clamp(num(o.r, 3), 1, 20), col(o.fill, 'brown'), col(o.tie, 'red'))); return;
    case 'flame': q.lay(flame(cv, x, y, num(o.h, 9), i >> 1, o.fill ? { cols: [3, 2, 1, 0].map(k => col(o.fill)[k]) } : {})); return;
    case 'glyph': try { q.lay(glyph(cv, x, y, o.kind || 'star', col(o.fill, 'yellow'))); } catch { /* unknown shape */ } return;
    case 'eyes': D.eyes(q, rnd(x), rnd(y), ['blue', 'teal', 'brown', 'amber', 'green', 'olive', 'red', 'violet', 'pink'].includes(o.iris) ? o.iris : 'brown', D.MOODS.includes(o.mood) ? o.mood : (t > .4 && t < .48 ? 'shut' : 'calm'), { only: o.only || null, gap: num(o.gap, 9) }); return;
    case 'mouth': D.mouth(q, x, y, D.MOUTHS.includes(o.kind) ? o.kind : 'smile'); return; case 'nose': D.nose(q, x, y, D.NOSES.includes(o.kind) ? o.kind : 'ball', col(o.fill, 'peach')); return;
    default: return;
  }
  if (!m) return;
  if (o.minus) m = m.sub(cv.ell(...L.p(num(o.minus.x), num(o.minus.y)), num(o.minus.rx, 3), num(o.minus.ry, num(o.minus.rx, 3))));
  if (o.on) m = m.and(q.m); if (o.cut) { q.cut(m); return; }
  if (o.dark) { D.etch(q, m, clamp(num(o.dark, 1), 1, 4)); if (!o.fill) return; } if (o.light) { D.lift(q, m, clamp(num(o.light, 1), 1, 4)); if (!o.fill) return; }
  const R = col(o.fill); if (o.flat || o.d === 'curve') q.fill(m, R[clamp(num(o.tone, 2), 0, 4)]); else volume(q, m, R, num(o.round, 6));
  for (const k of [].concat(o.mat || [])) { const c2 = col(o.fill2, 'white'), b = m.box(); if (!b) return;
    if (k === 'wood') D.wood(q, m, 3, 3); else if (k === 'bricks') D.bricks(q, m); else if (k === 'thatch') D.thatch(q, m, 6); else if (k === 'knit') D.knit(q, m, 6); else if (k === 'curls') D.curls(q, m, R, clamp(num(o.curl, 3.6), 1.5, 20)); else if (k === 'scales') D.scales(q, m); else if (k === 'glass') D.glass(q, m, R[3]); else if (k === 'rim') q.on(m.lit(), R[1]).on(m.dim(), R[4]);
    else if (k === 'gloss') { const w = b[2] - b[0], h = b[3] - b[1]; q.on(cv.poly([[b[0] + w * .22, b[1] + h * .22], [b[0] + w * .34, b[1] + h * .16], [b[0] + w * .24, b[1] + h * .55], [b[0] + w * .15, b[1] + h * .55]]).and(m), 'ffffff'); } else if (k === 'rivets') D.rivets(q, [[b[0] + 2, b[1] + 2], [b[2] - 3, b[1] + 2], [b[0] + 2, b[3] - 3], [b[2] - 3, b[3] - 3]].filter(p => m.get(...p.map(rnd))), c2);
    else if (k === 'seam') D.seam(q, [[(b[0] + b[2]) / 2, b[1]], [(b[0] + b[2]) / 2 + 1, b[3]]]); else if (k === 'stitch') D.stitch(q, [[b[0] + 1, b[1] + 1], [b[2] - 1, b[1] + 1]]); else if (D.PATTERNS.includes(k)) D.pattern(q, m, k, c2); }
}
