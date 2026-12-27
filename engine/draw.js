// Faces, hands, boots, materials, capes, wings and cords. Measured from the real cast. Characters face LEFT.
// A port of skills/nokoshi/scripts/parts.py plus a set of cloth patterns.
import { ALPHA, RGB, c, DOWN, UP, INK, SKIN, MAT, IRIS, ramp, darker } from './palette.js';
import { Rng, rnd, clamp, dist, smooth, volume, tidy, TAU, PI, sin, cos, abs, hypot, atan2, floor, max, min } from './kit.js';

/** Darken what is there by k steps along its own ramp: seams, creases, grain. Works on any colour. */
export function etch(q, m, k = 1) { const W = q.cv.w; m.each((x, y) => { const i = y * W + x; for (let j = 0; j < k; j++) q.a[i] = DOWN[q.a[i]]; }); return q; }
/** The opposite: one step lighter. */
export function lift(q, m, k = 1) { const W = q.cv.w; m.each((x, y) => { const i = y * W + x; for (let j = 0; j < k; j++) q.a[i] = UP[q.a[i]]; }); return q; }
const roles = (rows, mp) => rows.map(t => [...t].map(ch => ch === '.' || ch === ' ' ? '.' : ALPHA[c(mp[ch]) - 1]).join(''));

// ---------- the face
const NEAR = {
  calm: ['LLLLLLL.', 'WDGDDWL.', 'WDDDMWW.', 'WMMMMWW.', 'SSBBSSS.'], keen: ['LLLLLLLL', '.LLDGDWL', '.WDDDMWW', '.WMMMMWW', '..SBBSS.'], wide: ['.LLLLLL.', 'LWWWWWWL', 'WWDGDWWL', 'WWDDMWWW', 'WWMMMWWW', '.SSBBSS.'],
  half: ['LLLLLLL.', 'LLLLLLLL', 'WDDDMWW.', 'SMMMMSS.'], shut: ['........', '........', 'L.....L.', 'LLLLLLL.'], happy: ['........', '..LLLL..', '.L....L.', 'L......L'], squeeze: ['L.......', 'LLLL....', '....LLL.', 'LLLL....', 'L.......'],
  angry: ['......LL', '...LLLLL', 'LLLLLWWL', 'WDGDMWWL', 'WMMMMWW.', '.SBBSS..'], scared: ['.LLLLLL.', 'LWWWWWWL', 'WWWWWWWL', 'WWWDWWWW', 'WWWWWWWW', '.SSSSSS.'], star: ['...D....', '.DDDDD..', '..DGD...', '.DD.DD..'], dizzy: ['.DDDDD..', 'D.....D.', 'D.DDD.D.', 'D.DD..D.', '.D...D..'], love: ['.DD.DD..', 'DGDDDDD.', 'DDDDDDD.', '.DDDDD..', '...D....'],
};
const FAR = {
  calm: ['LLLL', 'WDDW', 'DGMW', 'MMMW', '.BS.'], keen: ['LLLL', 'LDGW', 'DDMW', 'MMMW'], wide: ['.LLL', 'LWWW', 'WDGW', 'WDMW', 'WMMW', '.BS.'], half: ['LLLL', 'LLLL', 'DDMW', 'MMSS'], shut: ['....', '....', '....', 'LLLL'], happy: ['....', '.LL.', 'L..L'],
  squeeze: ['...L', '.LLL', 'L...', '.LLL', '...L'], angry: ['L...', 'LLL.', 'LLLL', 'DGMW', 'MMMW'], scared: ['.LLL', 'LWWW', 'WWWW', 'WDWW', 'WWWW', '.SS.'], star: ['.D..', 'DDDD', '.GD.', 'D..D'], dizzy: ['.DD.', 'D..D', 'D.DD', '.D..'], love: ['D.D.', 'DGDD', 'DDDD', '.DD.'],
};
export const MOODS = Object.keys(NEAR);
const look1 = (rows, look) => !look ? rows : rows.map(t => {
  const k = [...t].map((ch, i) => 'DMBG'.includes(ch) ? i : -1).filter(i => i >= 0); if (!k.length) return t;
  const a = k[0], b = k[k.length - 1], core = t.slice(a, b + 1), o = [...t];
  if (look < 0 && a > 0 && 'WS'.includes(t[a - 1])) { o[b] = t[a - 1]; for (let i = 0; i < core.length; i++) o[a - 1 + i] = core[i]; }
  if (look > 0 && b + 1 < t.length && 'WS'.includes(t[b + 1])) { o[a] = t[b + 1]; for (let i = 0; i < core.length; i++) o[a + 1 + i] = core[i]; }
  return o.join('');
});
/** Both eyes. (x, y) is the left end of the near eye's lid; the far eye sits `gap` px to the left and is narrower. mood: see MOODS. look -1 or 1 slides both pupils. only: 'near' or 'far'. */
export function eyes(q, x, y, iris = 'blue', mood = 'calm', { lid = INK, look = 0, white = 'ffffff', gap = 9, only = null } = {}) {
  const [D, M, B] = Array.isArray(iris) ? iris : IRIS[iris], mp = { L: lid, D, M, B, W: white, G: 'ffffff', S: 'c7dcd0' };
  if (only !== 'far') q.grid(roles(look1(NEAR[mood], look), mp), x, y); if (only !== 'near') q.grid(roles(look1(FAR[mood], look), mp), x - gap, y); return q;
}
const BROW_N = { calm: [[0, -3], [3, -4], [8, -4], [9, -3]], up: [[0, -5], [3, -6], [7, -6], [9, -4]], angry: [[-1, -2], [3, -3], [9, -5]], sad: [[0, -5], [4, -4], [9, -2]], flat: [[0, -3], [9, -3]] };
const BROW_F = { calm: [[0, -3], [3, -4]], up: [[0, -6], [3, -6]], angry: [[0, -4], [4, -2]], sad: [[0, -2], [4, -5]], flat: [[0, -3], [4, -3]] };
/** (x, y) as in eyes(); drawn 3 to 5 px above the lids. Brows carry more expression than the eyes do. */
export function brows(q, x, y, col = '45293f', mood = 'calm', thick = 1, gap = 9) { for (const [P, dx] of [[BROW_N[mood], 0], [BROW_F[mood], -gap]]) { const m = q.cv.curve(P.map(([a, b]) => [x + dx + a, y + b])); q.fill(m, col); for (let k = 1; k < thick + (dx === 0 ? 1 : 0); k++) q.fill(m.shift(0, -k), col); } return q; }
/** The head below the hat: a soft block, light in front, planes stepping back and down in diagonals. (hx, hy) is its centre. Draw nose, eyes, mouth and ear on the same part. Returns the mask. */
export function face(q, hx, hy, skin = 'peach', { w = 28, h = 20, jaw = .72, cheek = true, contact = true } = {}) {
  const R = ramp(SKIN[skin] || skin), cv = q.cv, hw = w / 2, T = hy - h / 2, B = hy + h / 2, ws = [];
  for (let i = 0; i < h; i++) { const t = i / (h - 1); ws.push(w * (t < .45 ? 1 : 1 - (1 - jaw) * ((t - .45) / .55) ** 1.7) - (i === 0 ? 2 : 0)); }
  const m = cv.rows(hx, T, ws, ws.map(v => -(w - v) * .22)), ix = new Uint8Array(cv.w * cv.h), M = new Uint8Array(cv.w * cv.h);
  m.each((X, Y) => { const v = (X - (hx - hw)) / w + .62 * (Y - T) / h; let i = v < .66 ? 1 : v < 1.04 ? 2 : v < 1.32 ? 3 : 4; if (Y > B - 2.5 && i < 3) i++; ix[Y * cv.w + X] = i; M[Y * cv.w + X] = 1; });
  tidy(ix, M, cv.w); const K = R.map(c); m.each((X, Y) => q._set(X, Y, K[ix[Y * cv.w + X]]));
  if (contact) q.on(m.where((X, Y) => Y < T + 1), R[4]); if (cheek) q.on(cv.ell(hx + 4, hy + 4, 2.6, 1.3).and(m), R[3]); return m;
}
const NOSE = { ball: ['..aaab..', '.aHaabbc', 'aHaabbcc', 'aaabbbcd', '.bbbccd.', '..cdd...'], long: ['...aab', '..aaab', '.aabbc', 'aaabbc', 'bbbbcd', '.ddd..'], button: ['.ab.', 'aabc', 'bbcd', '.dd.'], wedge: ['....ab', '..HHab', '.Haaab', 'aaabbc', 'dccccc', '.ddddd'], snub: ['.aab', 'aabb', 'bbcc'], hook: ['..aab.', '.aaabb', 'aaabbc', 'abbbbc', 'bb.ccd', 'c...d.'], wart: ['..aaab..', '.aHaabbc', 'aHvaabcc', 'aavabbcd', '.bbbccd.', '..cdd...'] };
export const NOSES = Object.keys(NOSE);
/** (x, y) is the top left. It should stick out 2 to 4 px in front of the face. ball comic, long sly, button young, wedge dashing, hook witchy. */
export function nose(q, x, y, kind = 'ball', skin = 'peach') { const R = ramp(SKIN[skin] || skin); return q.grid(roles(NOSE[kind], { H: kind === 'ball' || kind === 'wedge' || kind === 'wart' ? 'ffffff' : R[0], a: R[1], b: R[2], c: R[3], d: R[4], v: R[4] }), x, y); }
export function ear(q, x, y, skin = 'peach', kind = 'round') { const R = ramp(SKIN[skin] || skin), K = { b: R[1], c: R[2], d: R[4] }; return q.grid(roles(kind === 'point' ? ['......bb', '...bbbcc', '.bbccccd', 'bbccdcd.', 'bcddcd..', '.bccd...', '..dd....'] : ['.bbc.', 'bbccd', 'bddcd', 'bcdcd', '.bcd.', '..dd.'], K), x, y - (kind === 'point' ? 1 : 0)); }
const MOUTH = {
  smile: ['L.....L', '.L...L.', '..LLL..'], smirk: ['......L.', '.....LL.', 'LLLLL...'], flat: ['LLLLLL'], frown: ['.LLLL.', 'L....L'], grin: ['LLLLLLLLLL..L', 'LWWWWWWWWWLLL', 'LWWLWWLWWSL..', '.LSSSSSSLL...', '..LLLLLL.....'],
  open: ['LLLLLLLLLLLL', 'LDWWWDWWWWDL', '.LDDDTTTDDL.', '..LDTTTTDL..', '...LLLLLL...'], o: ['.LL.', 'LDDL', 'LDDL', '.LL.'], shout: ['.LLLLLLLLL.', 'LWWWWWWWWWL', 'LDDDDDDDDDL', 'LDDDDDDDDDL', 'LDDTTTTTDDL', '.LDTTTTTDL.', '..LLLLLLL..'],
  grit: ['LLLLLLLLLL', 'LWWLWWLWWL', 'LSSLSSLSSL', '.LLLLLLLL.'], small: ['LLL'], fangs: ['LLLLLLLLL', '.WL...LW.', '.W.....W.'], tongue: ['L.....L', '.LLLLLL', '..TTTL.', '..TTT..', '...T...'], wavy: ['.LL..LL.', 'L..LL..L'], tusks: ['.W....W.', '.W....W.', 'LLLLLLLL'], buck: ['L......L', '.LLLLLL.', '..WWLW..', '..WWLW..'],
};
export const MOUTHS = Object.keys(MOUTH);
/** (x, y) is the top left. Sits left of centre, under the nose. */
export function mouth(q, x, y, kind = 'smile', line = '7a3045') { return q.grid(roles(MOUTH[kind], { L: line, W: 'ffffff', S: 'c7dcd0', D: '45293f', T: 'f04f78' }), x, y); }

// ---------- hands and feet
const HAND = {
  rest: ['.aabb...', 'aaaabbb.', 'aaaaabbc', 'aaaabbbc', 'aaabbbcc', 'adbdbbcc', 'bdbdbcc.', '..bbccd.'], grip: ['..bbbb...', '.bbbbbbcc', 'dbbbbbbbd', 'dddddbbcd', 'dbbbbbbdd', 'dddddbbcd', '.bbbbbcd.', '..dddcc..'], fist: ['..aabb.', '.aaabbb', 'aaabbbc', 'addabbc', 'aaabbcc', 'addbbcd', '.bbccd.'],
  open: ['a..a..b.', 'a.aa.ab.', 'aaaabab.', 'aaaabbbb', '.aaabbbb', '..abbbc.', '...bbc..'], point: ['.....aabb.', 'aaaaaaabbb', 'bbbbaaabbb', '...addbbcc', '...aabbcc.', '...addbcc.', '....bbcc..'], mitt: ['..aabb.', '.aaabbb', 'aaabbbc', 'aaabbbc', 'aabbbcc', '.bbbcd.'],
  claw: ['.aabb...', 'aaaabbb.', 'aaaaabbc', 'aaabbbcc', 'aabbbbcc', 'b.b.bcc.', 'W.W.W...'], paw: ['..aabb..', '.aaabbb.', 'aaaabbbc', 'aaabbbbc', 'adbdbdcc', '.dbdbcd.'], hook: ['.ssm....', '.ssmm...', '..sm....', 's.sm....', 'ss.sm...', '.ssmm...'], bone: ['..WWS...', '.WWWSS..', '.WdWdS..', 'WdWdWdS.', 'W.W.W.S.', 'W.W.S...'],
};
export const HANDS = Object.keys(HAND);
/** (x, y) is the centre of the hand. rest hanging, grip far hand round a pole, fist, open, point, mitt (gloves), claw, paw, hook, bone. */
export function hand(q, x, y, kind = 'rest', rp = 'peach', { flip = false, far = false } = {}) { let R = ramp(SKIN[rp] || rp); if (far) R = darker(R); const rows = HAND[kind]; return q.grid(roles(rows, { a: R[1], b: R[2], c: R[3], d: R[4], W: 'ffffff', S: 'c7dcd0', s: 'c7dcd0', m: '7f708a' }), x - max(...rows.map(t => t.length)) / 2 + .5, y - rows.length / 2 + .5, { flip }); }
const BOOT = {
  boot: ['..abbbccc.', '..abbbccc.', '.aabbbccc.', '.abbbbbccc', 'abbbbbbccc', 'ddddddddd.'], sneaker: ['...abbc...', '..aWbbbc..', '..bbWWbbc.', '.WabbbbbcW', 'WabbWWbbbW', 'WabbbbbbcW', 'WWWWWWWWWW'], clog: ['...abbbcc.', '..aabbbccc', '.aHabbbbcc', 'aabbbbbccc', 'ddddddddd.'], bare: ['..abbc..', '..abbc..', '.aabbcc.', 'abbbbccd'],
  pointed: ['a..........', 'aa..abbcc..', '.ab.abbccc.', '.abbbbbccc.', '..bbbbbbccc', '...dddddddd'], heel: ['....abbc..', '...aabbcc.', '..aabbbcc.', 'aabbbbccc.', 'dddd..d.cc', '........cc'], paw: ['..aabbbc..', '.aaabbbbc.', 'aaabbbbbcc', 'adbbdbbccc', '.d.dd.ddd.'], hoof: ['..abbc..', '..abbc..', '.aabbcc.', '.dddddd.', 'dddd.ddd'], skate: ['..abbbcc..', '..abbbcc..', '.aabbbccc.', 'aabbbbbcc.', 'dddddddddd', '.Ww.Ww.Ww.', '.ww.ww.ww.'], sandal: ['..abbc....', '.eabbc....', '.aeabbcc..', 'aaeebbbbcc', 'eeeeeeeeee'],
  talon: ['...ab...', '...ab...', '..aabb..', 'aa.ab.bb', 'd..d...d'], flipper: ['....abbc..', '...aabbcc.', '.aaabbbcc.', 'aabbbbbbcc', 'ddbdbdddd.'], iron: ['..Habbcc..', '..abbbcc..', '.ddddddddd', '.Habbbbccc', 'Habbbbbccc', 'dddddddddd'], fluffy: ['.WWSSWWSS.', 'WWSSWWSSm.', '.abbbbccc.', 'aabbbbbccc', 'ddddddddd.'], boneFoot: ['...WS...', '...WS...', '..WWSS..', 'WWWSWSSS', 'W.W.W.SS'], peg: ['...ab...', '...ab...', '...bc...', '...bc...', '...dd...'], roller: ['..abbbcc..', '..abbbcc..', '.aabbbccc.', 'aabbbbbccc', 'WW.WW..WW.'],
};
export const BOOTS = Object.keys(BOOT);
/** Letters with a fixed colour in a grid of boot pixels: yellow red green pink black blue orange violet, and darker for the far foot. */
const BOOTKEY = { y: 'f9c22b', r: 'e83b3b', g: '1ebc73', p: 'f68181', k: '2e222f', n: '4d9be6', o: 'f79617', v: '905ea9' }, BOOTFAR = { y: 'f79617', r: 'ae2334', g: '239063', p: 'cf657f', k: '2e222f', n: '4d65b4', o: 'cd683d', v: '6b3e75' };
/** (x, y): centre of the sole, on the floor line. kind: a name, or rows of pixels like those above. toe 1 lifts the tip (heel strike), -1 lifts the heel (pushing off). */
export function boot(q, x, y, rp = 'leather', kind = 'boot', { far = false, toe = 0 } = {}) {
  let R = ramp(rp); if (far) R = darker(R); const rows = typeof kind === 'string' ? BOOT[kind] : kind, p = q.cv.part();
  p.grid(roles(rows, { H: 'ffffff', W: far ? 'c7dcd0' : 'ffffff', S: far ? '9babb2' : 'c7dcd0', w: '9babb2', m: '9babb2', a: R[1], b: R[2], c: R[3], d: R[4], e: '7a3045', ...(far ? BOOTFAR : BOOTKEY) }), x - rows[0].length / 2 + .5, y - rows.length + 1);
  const W = q.cv.w; p.m.each((X, Y) => { const up = toe ? rnd(max(0, toe > 0 ? x - 1 - X : X - x) * .42) : 0; if (Y - up >= 0) q._set(X, Y - up, p.a[Y * W + X]); }); return q;
}
/** An arm from shoulder to wrist: volume shaded, puff for a round shoulder, cuff for a band at the wrist (a ramp). */
export function sleeve(q, pts, r0, r1, rp, { cuff = null, puff = 0 } = {}) {
  const cv = q.cv; let m = cv.path(smooth(pts, 5), r0, r1); if (puff) m = m.or(cv.ell(pts[0][0], pts[0][1], puff, puff * .92)); volume(q, m, rp, max(3, floor(max(r0, puff))));
  if (cuff) { const a = pts[pts.length - 2], b = pts[pts.length - 1], L = dist(a, b) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; volume(q, cv.cap([b[0] - ux * 1.6 - uy * r1, b[1] - uy * 1.6 + ux * r1], [b[0] - ux * 1.6 + uy * r1, b[1] - uy * 1.6 - ux * r1], 1.5), cuff, 2); }
  return q;
}

// ---------- materials: lay volume() first, then one of these
export function rivets(q, pts, rp = 'gold') { const R = ramp(rp); for (const [x, y] of pts) q.px(R[1], [x, y]).px(R[3], [x + 1, y], [x, y + 1]).px(R[4], [x + 1, y + 1]); return q; }
/** A dashed seam along a line. No colour: darker than whatever it crosses. */
export function stitch(q, pts, col = null, on = 2, off = 1) {
  const P = []; for (let s = 0; s + 1 < pts.length; s++) { const a = pts[s], b = pts[s + 1], n = max(1, floor(max(abs(b[0] - a[0]), abs(b[1] - a[1])))); for (let i = 0; i < n; i++) P.push([rnd(a[0] + (b[0] - a[0]) * i / n), rnd(a[1] + (b[1] - a[1]) * i / n)]); }
  const D = P.filter((_, i) => i % (on + off) < on); if (!D.length) return q; const m = q.cv.dots(...D); return col ? q.on(m, col) : etch(q, m, 2);
}
/** A sewn or moulded line with a light edge on its left. */
export function seam(q, pts) { const m = q.cv.curve(smooth(pts, 6)); etch(q, m, 2); return lift(q, m.shift(-1, 0).sub(m)); }
/** A band across what is there, light along the top. buckle: x of a gold buckle with a dark hole. bow: px it sags in the middle. */
export function belt(q, y, x0, x1, rp = 'leather', h = 3, { buckle = null, bow = 0, metal = 'gold' } = {}) {
  const R = ramp(rp), top = x => rnd(y + bow * (1 - ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2)), m = q.m.where((X, Y) => X >= x0 && X <= x1 && Y >= top(X) && Y < top(X) + h);
  q.on(m, R[2]).on(m.where((X, Y) => X < x0 + (x1 - x0) * .45 && Y < top(X) + 1), R[1]).on(m.where(X => X > x0 + (x1 - x0) * .7), R[3]).on(m.where((X, Y) => Y >= top(X) + h - 1), R[3]);
  if (buckle !== null) { const cv = q.cv, Y = rnd(y + bow) - 1, X = rnd(buckle), g = ramp(metal); q.fill(cv.rect(X - 2, Y, X + 2, Y + h + 1), g[2]).fill(cv.rect(X - 2, Y, X + 1, Y), g[1]).fill(cv.rect(X + 2, Y, X + 2, Y + h + 1).or(cv.rect(X - 2, Y + h + 1, X + 2, Y + h + 1)), g[3]).fill(cv.rect(X - 1, Y + 1, X, Y + h), '7a3045'); }
  return q;
}
/** A sewn-on patch with crooked stitches: the cheapest way to give cloth a history. Only lands on what is already drawn. */
export function patch(q, x, y, w, h, rp, skew = 1) {
  const R = ramp(rp), m = q.cv.poly([[x, y + skew], [x + w - 1, y], [x + w, y + h - skew], [x + 1, y + h]]).and(q.m); q.fill(m, R[2]).on(m.lit(), R[1]).on(m.dim(), R[3]);
  for (const [a, b] of [[x + w * .3, y - 1], [x + w * .7, y - 1], [x - 1, y + h * .5], [x + w, y + h * .5], [x + w * .4, y + h], [x + w * .8, y + h]]) etch(q, q.cv.rect(rnd(a), rnd(b), rnd(a), rnd(b) + 1), 2); return q;
}
/** Long grain lines that follow the longer side. */
export function wood(q, m, seed = 1, n = 3) { m = m.and(q.m); const b = m.box(); if (!b) return q; const r = new Rng(seed), [x0, y0, x1, y1] = b, L = x1 - x0 >= y1 - y0; for (let i = 0; i < n; i++) { const t = (i + .6) / n, P = [r.uniform(0, .2), .35, .65, r.uniform(.8, 1)].map(u => L ? [x0 + (x1 - x0) * u, y0 + (y1 - y0) * t + r.uniform(-1, 1)] : [x0 + (x1 - x0) * t + r.uniform(-1, 1), y0 + (y1 - y0) * u]); etch(q, q.cv.curve(smooth(P, 5)).and(m)); } return q; }
const md = (a, b) => ((a % b) + b) % b;
export function bricks(q, m, w = 6, h = 4) { const off = y => (md(floor(y / h), 2)) * (w >> 1), k = m.where((x, y) => md(y, h) === h - 1 || md(x + off(y), w) === 0); etch(q, k, 2); return lift(q, m.where((x, y) => !k.get(x, y) && md(y, h) === 0 && md(x + off(y), w) < 3)); }
/** Straw in overlapping courses, each ending in uneven tips with a shadow under them. */
export function thatch(q, m, row = 7, seed = 3) { const b = m.box(); if (!b) return q; const r = new Rng(seed), T = b[1], W = q.cv.w, tip = Array.from({ length: W }, () => r.pick([0, 0, 1, 2])), tone = Array.from({ length: W }, () => r.pick([0, 0, 1, 1, 2])), e = (x, y) => md(y - T + tip[x], row), s = (x, y) => tone[md(x + floor((y - T + tip[x]) / row) * 5, W)]; etch(q, m.where((x, y) => e(x, y) === row - 1), 2); etch(q, m.where((x, y) => s(x, y) === 2 && e(x, y) < row - 1)); return lift(q, m.where((x, y) => s(x, y) === 0 && e(x, y) > 0 && e(x, y) < 3)); }
/** Ribs and twisted cables, for hats and jumpers. */
export function knit(q, m, col = 7, cable = true) { const b = m.box(); if (!b) return q; const u = x => (x - b[0]) % col; etch(q, m.where(x => u(x) === 0), 2); if (cable) { etch(q, m.where((x, y) => u(x) > 0 && md(y + u(x), 5) === 0)); lift(q, m.where((x, y) => u(x) > 0 && u(x) < col - 1 && md(y + u(x), 5) === 2)); } else etch(q, m.where((x, y) => u(x) === col >> 1 && y % 2 === 0)); return q; }
/** Fleece or curly hair: overlapping balls, each lit from the upper left with a one-pixel spiral in it. Breaks the outline a little. */
export function curls(q, m, rp = 'wool', r = 4.2, seed = 2, line = null) {
  const b = m.box(); if (!b) return q; const R = ramp(rp), g = new Rng(seed), cv = q.cv, P = []; let y = b[3] - r * .4, row = 0;
  while (y > b[1] - r * .3) { let x = b[0] + (row % 2) * r * .9; while (x < b[2] + r) { P.push([x + g.uniform(-.6, .6), y + g.uniform(-.6, .6)]); x += r * 1.75; } y -= r * 1.35; row++; }
  q.fill(m, R[3]); for (const [x, y] of P.reverse()) { if (!m.get(rnd(x), rnd(y))) continue; const b = cv.ell(x, y, r, r * .94); q.fill(b, R[3]).fill(b.and(cv.ell(x - .9, y - .9, r, r * .94)), R[2]).fill(b.and(cv.ell(x - 1.3, y - 1.4, r * .8, r * .74)), R[1]); const S = Array.from({ length: 11 }, (_, i) => i * .55).map(a => [x + cos(a) * r * (.62 - .085 * a), y + sin(a) * r * (.58 - .08 * a)]); q.on(cv.curve(S).and(b), line || R[2]); }
  return q;
}
export function scales(q, m, w = 6, h = 4) { const f = (X, Y) => { const r = floor(Y / h), u = md(X + md(r, 2) * w / 2, w) - w / 2; return [u, Y - r * h]; }, k = m.where((X, Y) => { const [u, v] = f(X, Y); return abs(hypot(u, v * 1.15) - w / 2) < .62; }); etch(q, k, 2); return lift(q, m.where((x, y) => k.get(x - 1, y - 1) && !k.get(x, y) && f(x, y)[0] < 0)); }
/** Hair, fur or beard: a few long curves following the form. Pass 3 to 6, not 20. */
export function strands(q, list, dark = true) { for (const P of list) (dark ? etch : lift)(q, q.cv.curve(smooth(P, 6)).and(q.m)); return q; }
/** A pointed lock of hair, fur or flame: root (x, y), direction a, length L, root width w. */
export function tuft(q, x, y, a, L, w, rp) { const R = ramp(rp), T = q.cv.at(x, y, a), m = q.cv.poly(smooth(T.pts([[0, -w / 2], [L * .5, -w * .42], [L, w * .1], [L * .45, w * .5], [0, w / 2], [0, -w / 2]]), 4)); return q.fill(m, R[2]).on(m.lit(), R[1]).on(m.dim(), R[3]); }
/** A window or bubble over what is inside: pale rim, two slanted glints, everything else left alone. */
export function glass(q, m, edge = '4d9be6', glint = 'ffffff') { const b = m.box(); if (!b) return q; const w = b[2] - b[0] + 1, [cx, cy] = b, inner = m.erode().erode(); q.fill(m.edge(), edge); return q.fill(inner.where((x, y) => { const v = x - cx + y - cy; return y < cy + w * .55 && (abs(v - w * .55) < 1.3 || abs(v - w * .78) < .6); }), glint); }

// ---------- cloth patterns. Lay volume() first; every pattern keeps the light and shade underneath
const TILE = {
  heart: ['x.x', 'xxx', '.x.'], star: ['.x.', 'xxx', 'x.x'], flower: ['.x.', 'xox', '.x.'], moon: ['.xx', 'x..', '.xx'], plus: ['.x.', 'xxx', '.x.'], diamond: ['.x.', 'xxx', 'xxx', '.x.'], skull: ['xxx', 'x.x', '.x.'], paw: ['x.x', '...', 'xxx', '.x.'], leaf: ['..x', 'xx.', 'xx.'], drop: ['.x.', 'xxx', 'xxx'], note: ['.xx', '.x.', 'xx.'], fish: ['xx.x', 'xxxx', 'xx.x'], bolt: ['.xx', 'xx.', '.x.', 'x..'], eye: ['.xx.', 'x..x', '.xx.'], bone: ['x..x', 'xxxx', 'x..x'],
};
export const PATTERNS = ['stripes', 'pinstripes', 'bands', 'diagonal', 'dots', 'polka', 'checks', 'plaid', 'argyle', 'zigzag', 'waves', 'camo', 'leopard', 'tiger', 'cow', 'lace', 'sprinkles', 'scales', 'quilted', 'patchwork', 'circuit', 'rainbow', ...Object.keys(TILE).map(k => k + 's')];
/** How light each pixel is within a piece decides which tone of another ramp it gets: a map from the colours of q inside m to those of rp. */
function tones(q, m, rp) { const R = ramp(rp), W = q.cv.w, tone = new Map(), lum = {}; m.each((x, y) => { lum[q.a[y * W + x]] = 1; }); const L = i => { let k = 0, j = i; while (DOWN[j] !== j && k < 9) { j = DOWN[j]; k++; } return k; }; const ks = Object.keys(lum).map(Number).sort((a, b) => L(b) - L(a)); ks.forEach((k, i) => tone.set(k, R[ks.length < 2 ? 2 : min(4, 1 + rnd(i / (ks.length - 1) * 3))])); return { tone, ks }; }
/** Give everything inside m another colour, keeping its light and shade. */
export function recolor(q, m, rp) { m = m.and(q.m); const W = q.cv.w, { tone } = tones(q, m, rp); m.each((x, y) => { q.a[y * W + x] = c(tone.get(q.a[y * W + x])); }); return q; }
/** Lay a pattern over m in the tones of ramp rp, following the shading: light where the cloth is light, dark in its folds. */
export function pattern(q, m, kind, rp = 'white', seed = 5) {
  m = m.and(q.m); const b = m.box(); if (!b || !kind || kind === 'plain') return q;
  const W = q.cv.w, [x0, y0] = b, r = new Rng(seed), { tone, ks } = tones(q, m, rp);
  const put = f => { const hit = m.where(f); hit.each((x, y) => { const T = tone.get(q.a[y * W + x]); if (T != null) q.a[y * W + x] = c(T); }); return q; }, u = x => x - x0, v = y => y - y0, bow = x => rnd(1.6 * (1 - ((x - (b[0] + b[2]) / 2) / max(4, (b[2] - b[0]) / 2)) ** 2));
  const tile = kind.endsWith('s') && TILE[kind.slice(0, -1)];
  if (tile) { const w = tile[0].length + 4, h = tile.length + 3; return put((x, y) => { const j = floor(v(y) / h), X = md(u(x) + (j % 2) * (w >> 1) - 1, w), Y = md(v(y) - 1, h); return tile[Y]?.[X] === 'x'; }); }
  switch (kind) {
    case 'stripes': return put((x, y) => md(v(y) - bow(x), 5) < 2); case 'pinstripes': return put(x => md(u(x), 4) === 1); case 'bands': return put((x, y) => md(v(y) - bow(x), 8) < 4); case 'diagonal': return put((x, y) => md(x + y, 7) < 3);
    case 'dots': return put((x, y) => md(v(y), 4) === 1 && md(u(x) + (md(floor(v(y) / 4), 2)) * 2, 5) === 1); case 'polka': return put((x, y) => { const j = floor(v(y) / 5); return hypot(md(u(x) + (j % 2) * 3, 7) - 2.5, md(v(y), 5) - 2) < 1.5; });
    case 'checks': return put((x, y) => md(floor(u(x) / 3) + floor(v(y) / 3), 2) === 0); case 'plaid': return put((x, y) => md(v(y), 7) < 2 || md(u(x), 7) === 2); case 'argyle': return put((x, y) => abs(md(u(x), 8) - 4) + abs(md(v(y), 8) - 4) < 3.2);
    case 'zigzag': return put((x, y) => md(v(y) + abs(md(u(x), 6) - 3), 6) < 2); case 'waves': return put((x, y) => md(v(y) + rnd(sin(u(x) * .9)), 5) === 1); case 'lace': return put((x, y) => md(u(x) + v(y), 4) === 0 || md(u(x) - v(y), 4) === 0);
    case 'camo': { const B = Array.from({ length: 9 }, () => [r.uniform(b[0], b[2]), r.uniform(b[1], b[3]), r.uniform(2, 4.5)]); return put((x, y) => B.some(([a, d, k]) => hypot((x - a) * .7, y - d) < k)); }
    case 'leopard': return put((x, y) => { const j = floor(v(y) / 5), X = md(u(x) + (j % 2) * 3, 6), Y = md(v(y), 5); return hypot(X - 2, Y - 2) < 1.9 && !(X === 2 && Y === 2) && !(X === 3 && Y === 1); }); case 'tiger': return put((x, y) => md(v(y) + rnd(sin(u(x) * .5) * 1.5), 6) < (md(u(x), 9) < 6 ? 2 : 0));
    case 'cow': { const B = Array.from({ length: 6 }, () => [r.uniform(b[0], b[2]), r.uniform(b[1], b[3]), r.uniform(2.5, 4.5)]); return put((x, y) => B.some(([a, d, k]) => hypot((x - a) * .8, y - d) < k)); } case 'quilted': { const d = (x, y) => (md(u(x) + v(y), 6) === 0) + (md(u(x) - v(y), 6) === 0); put((x, y) => d(x, y) === 2); etch(q, m.where((x, y) => d(x, y) === 1)); return q; }
    case 'sprinkles': { const cs = ['f9c22b', 'f04f78', '30e1b9', '4d9be6', 'ffffff']; m.where((x, y) => md(x * 7 + y * 13, 23) === 0).each((x, y) => q.px(cs[md(x + y, 5)], [x, y])); return q; } case 'scales': return scales(q, m);
    case 'patchwork': { const cs = ['red', 'mustard', 'teal', 'violet', 'cream', 'blue']; m.each((x, y) => { const i = floor(u(x) / 7), j = floor(v(y) / 6), T = MAT[cs[md(i * 5 + j * 3 + seed, 6)]], t = ks.indexOf(q.a[y * W + x]); q.a[y * W + x] = c(T[min(4, 1 + rnd(t / max(1, ks.length - 1) * 3))]); }); etch(q, m.where((x, y) => md(u(x), 7) === 0 || md(v(y), 6) === 0)); return q; }
    case 'circuit': return put((x, y) => (md(v(y), 6) === 2 && md(u(x), 9) < 6) || (md(u(x), 9) === 5 && md(v(y), 6) > 1) || (md(v(y), 6) === 5 && md(u(x), 9) === 5)); case 'rainbow': { const cs = ['red', 'orange', 'yellow', 'lime', 'blue', 'violet']; m.each((x, y) => { const T = MAT[cs[md(floor((v(y) - bow(x)) / 3), 6)]], t = ks.indexOf(q.a[y * W + x]); q.a[y * W + x] = c(T[min(4, 1 + rnd(t / max(1, ks.length - 1) * 3))]); }); return q; }
  }
  throw new Error(`no pattern called "${kind}"`);
}

// ---------- big loose things
/** A hanging or streaming cape. (x, y): the front end of the collar; it spreads to +x. wind 0 hangs straight, 1 streams level. phase: advance by a whole number over a loop. */
export function cape(cv, x, y, L, { top = 12, hem = 30, wind = .35, phase = 0, folds = 2.5, ramp: rp = 'red', lining = null, flare = 0 } = {}) {
  const R = ramp(rp), LN = lining ? ramp(lining) : null, q = cv.part(), W = cv.w, H = cv.h, ang = (90 - 78 * clamp(wind)) * PI / 180, nu = floor(hem * 4), nv = floor(L * 4), buf = new Float32Array(W * H).fill(-9), V = new Float32Array(W * H); let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
  for (let j = 0; j <= nv; j++) {
    const v = j / nv, bend = ang + (1 - v) * (PI / 2 - ang) * .55, cx = x + L * v * cos(bend), cy = y + L * v * sin(bend), wv = sin(TAU * (v * 1.15 - phase)) * 2.6 * v * (.35 + wind), nx = sin(bend), ny = -cos(bend), w = top + (hem - top) * v ** .8;
    for (let i = 0; i <= nu; i++) { const u = i / nu, sc = .045 * cos(TAU * folds * u) * v * v, X = rnd(cx + w * u * nx + sc * L * cos(bend) + wv * cos(bend + 1.57) + flare * v * v * u), Y = rnd(cy + w * u * ny + sc * L * sin(bend) + wv * sin(bend + 1.57)); if (X >= 0 && X < W && Y >= 0 && Y < H) { const k = Y * W + X; buf[k] = sin(TAU * folds * u + .9 * v - 1.1 + sin(TAU * (phase - v)) * .35 * wind) - .55 * (u - .45); V[k] = v; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; } }
  }
  const M = new Uint8Array(W * H), ix = new Uint8Array(W * H), mk = cv.mask(bx0 - 1, by0, bx1 + 1, by1); for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) { const k = y * W + x; if (buf[k] > -8 || (x > 0 && x < W - 1 && buf[k - 1] > -8 && buf[k + 1] > -8)) { M[k] = 1; mk.put(x, y); const b = (buf[k] < -8 ? 0 : buf[k]) * (.35 + .65 * V[k]); ix[k] = b > .62 ? 1 : b > -.18 ? 2 : b > -.62 ? 3 : 4; } }
  tidy(ix, M, W); mk.each((x, y) => { const k = y * W + x, e = V[k] > .8 && !mk.get(x, y + 1); q._set(x, y, c(e ? (ix[k] < 3 ? (LN ? LN[2] : R[3]) : (LN ? LN[3] : R[4])) : R[ix[k]])); }); return q;
}
/** A bird wing from the side. (x, y): shoulder; a: angle of the arm; spread 1 is a full fan, .15 is folded along the body. */
export function wing(cv, x, y, L = 22, a = -2.3, spread = 1, { n = 6, ramp: rp = 'white', tip = null } = {}) {
  const R = ramp(rp), q = cv.part(), w = [x + cos(a) * L * .42, y + sin(a) * L * .42], g = 1.5 * spread;
  for (let i = 0; i < n; i++) { const t = i / (n - 1), b = a + (1 - t) * g, l = L * (.5 + .36 * sin(PI * (.22 + .62 * t))), o = [x + (w[0] - x) * (.2 + .8 * t), y + (w[1] - y) * (.2 + .8 * t)], e = [o[0] + cos(b) * l, o[1] + sin(b) * l], m = cv.cap(o, e, L * .1, L * .115); q.fill(m, R[2]).on(m.lit(), R[1]).on(m.dim(), R[3]); if (tip) q.on(m.where((X, Y) => hypot(X - e[0], Y - e[1]) < l * .3), tip); }
  for (let i = 0; i < n - 1; i++) { const t = (i + .5) / (n - 1), b = a + (1 - t) * g, o = [x + (w[0] - x) * (.1 + .85 * t), y + (w[1] - y) * (.1 + .85 * t)], m = cv.cap(o, [o[0] + cos(b) * L * .24, o[1] + sin(b) * L * .24], L * .1); q.fill(m, R[1]).on(m.dim(), R[2]); }
  return volume(q, cv.cap([x, y], w, L * .11, L * .08), R, 3);
}
/** Even walker along a smooth curve: [total length, f(s) -> [x, y, tangent x, tangent y]]. */
export function along(pts, k = 14) { const P = smooth(pts, k), D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + dist(P[i - 1], P[i])); const T = D[D.length - 1]; return [T, s => { s = clamp(s, 0, T); let j = max(1, D.findIndex(v => v >= s - 1e-9)); if (j < 1) j = D.length - 1; const a = P[j - 1], b = P[j], L = dist(a, b) || 1, u = (s - D[j - 1]) / max(1e-6, D[j] - D[j - 1]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (b[0] - a[0]) / L, (b[1] - a[1]) / L]; }]; }
/** Spring or curly phone cord. Move the points to stretch it. */
export function coil(cv, pts, r = 2.4, step = 4, rp = 'iron') { const R = ramp(rp), q = cv.part(), [T, f] = along(pts), n = max(2, rnd(T / step)), F = []; step = T / n; for (let i = 0; i <= n; i++) { const [x, y, tx, ty] = f(i * step), k = step * .3; F.push([[x + ty * r - tx * k, y - tx * r - ty * k], [x - ty * r + tx * k, y + tx * r + ty * k]]); } for (let i = 0; i + 1 < F.length; i++) q.fill(cv.curve([F[i][1], F[i + 1][0]]), R[4]); for (const [a, b] of F) { const m = cv.curve([a, b]); q.fill(m.shift(1, 0), R[3]).fill(m, R[2]).px(R[1], a, [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3]); } return q; }
/** Rope, plait or striped hose: slanted light and dark bites along a path. */
export function rope(cv, pts, r = 1.3, rp = 'cream') { const R = ramp(rp), q = cv.part(), P = smooth(pts, 10), m = cv.path(P, r); q.fill(m, R[2]).on(m.dim(), R[3]); let s = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], o = s; s += dist(a, b); if (floor(s / 3.2) !== floor(o / 3.2)) q.on(cv.cap([b[0] - r, b[1] + r], [b[0] + r, b[1] - r], .45), R[4]); else if (floor(s / 3.2 + .5) !== floor(o / 3.2 + .5)) q.on(cv.cap([b[0] - r * .6, b[1] + r * .4], [b[0] + r * .2, b[1] - r * .8], .4), R[1]); } return q; }
/** A chain of links along a path. */
export function chain(cv, pts, rp = 'steel', step = 3.4) { const R = ramp(rp), q = cv.part(), [T, f] = along(pts), n = max(1, rnd(T / step)); for (let i = 0; i <= n; i++) { const [x, y, tx, ty] = f(i * T / n); if (i % 2) q.fill(cv.cap([x - tx * 1.4, y - ty * 1.4], [x + tx * 1.4, y + ty * 1.4], .5), R[3]); else { const m = cv.ell(x, y, 2.1, 1.7, atan2(ty, tx)); q.fill(m, R[2]).on(m.lit(), R[1]).on(m.dim(), R[4]).px(R[4], [x, y]); } } return q; }
/** A braid: alternating lobes left and right of the path, shrinking to a tied end. */
export function plait(cv, pts, r = 3, rp = 'leather', tie = 'red') { const R = ramp(rp), q = cv.part(), [T, f] = along(pts); let s = 0, i = 0; while (s < T - 1) { const k = r * (1 - .45 * s / T), [X, Y, tx, ty] = f(s), d = i % 2 ? 1 : -1, x = X - ty * d * k * .45, y = Y + tx * d * k * .45, m = cv.ell(x, y, k, k * .86); q.fill(m, R[4]).fill(m.and(cv.ell(x - .9, y - .9, k, k * .86)), R[2]).fill(m.and(cv.ell(x - k * .35, y - k * .4, k * .45, k * .35)), R[1]); s += k * .95; i++; } const e = f(T); volume(q, cv.rect(rnd(e[0]) - 1, rnd(e[1]) - 1, rnd(e[0]) + 1, rnd(e[1])), tie, 2); return tuft(q, e[0], e[1] + 1, atan2(e[3], e[2]), r * 1.6, r * .9, R); }

// ---------- lettering: 3 x 5 capitals and digits. Two or three characters are enough, more is noise
const FONT = { A: '757 55', B: '656 56', C: '744 47', D: '655 56', E: '746 47', F: '746 44', G: '745 57', H: '557 55', I: '722 27', J: '111 57', K: '556 55', L: '444 47', M: '577 55', N: '755 55', O: '755 57', P: '757 44', Q: '755 71', R: '756 55', S: '747 17', T: '722 22', U: '555 57', V: '555 52', W: '557 75', X: '552 55', Y: '552 22', Z: '712 47', 0: '755 57', 1: '262 27', 2: '717 47', 3: '717 17', 4: '557 11', 5: '747 17', 6: '747 57', 7: '711 22', 8: '757 57', 9: '757 17', '!': '222 02', '?': '712 02', '-': '007 00', '+': '027 20', '.': '000 02', ' ': '000 00', '&': '252 57', '#': '575 75', '*': '052 50', '/': '112 44', "'": '220 00' };
export const textWidth = s => String(s).length * 4 - 1;
/** Write a few characters with their top left at (x, y). clip: only on what is there. shade: a second colour one pixel lower, for letters cut into metal. */
export function text(q, x, y, s, col = 'ffffff', { clip = false, shade = null } = {}) { x = rnd(x); y = rnd(y); const pts = []; [...String(s).toUpperCase()].forEach((ch, n) => { const f = (FONT[ch] || FONT['?']).replace(' ', ''); [...f].forEach((v, j) => { for (let i = 0; i < 3; i++) if (+v >> (2 - i) & 1) pts.push([x + n * 4 + i, y + j]); }); }); const ok = clip ? pts.filter(p => q.get(...p)) : pts; if (shade) q.px(shade, ...ok.map(([a, b]) => [a, b + 1])); return q.px(col, ...ok); }
/** A word printed on something, centred on x: white on dark cloth, dark on light. Whatever is busy right behind the letters calms down to the commonest colour there. */
export function print(q, x, y, s) {
  s = String(s).slice(0, 4); const w = textWidth(s), X = rnd(x - w / 2), Y = rnd(y), seen = new Map(), put = []; let v0 = 0;
  for (let j = -1; j < 7; j++) for (let i = -1; i <= w; i++) { const v = q.get(X + i, Y + j); if (!v) continue; put.push([X + i, Y + j]); seen.set(v, (seen.get(v) || 0) + 1); if (seen.get(v) > (seen.get(v0) || 0)) v0 = v; }
  if (!v0) return q; for (const [i, j] of put) q.a[j * q.cv.w + i] = v0;
  const [r, g, b] = RGB[v0], light = .3 * r + .59 * g + .11 * b > 160; return text(q, X, Y, s, light ? '2e222f' : 'ffffff', { shade: light ? null : '3e3546', clip: true });
}
