// More heads for people-shaped characters, turned to the left: story-book beasts, a skunk, and things from the kitchen and the sky.
// S is the scale, fur or china colour. Crests and lids stand on a bare head; under a hat they poke out where there is room.
import { def, volume, etch, scales, tuft, gloss, ramp, darker, glyph, puff, sin, cos, TAU, PI, beat } from './kit.js';
import { beast, look, maw, snout, pad, ears, point, round, fluff, horn, OPEN, WH, PK } from './heads-animals.js';

const FUR = { hair: false, beard: false, hands: { far: 'grip', near: 'paw' } }, FUSS = { hair: false, beard: false, hands: { far: 'grip', near: 'mitt' } };
const BONE = ['ffffff', 'ffffff', 'fdcbb0', 'ab947a', '966c6c'], GOLD = ramp('gold');
const ball = (h, q, x, y, r, R) => volume(q, h.el(x, y, r), R, 2);
/** Rosy cheeks, near and far. */
const blush = (h, q, y = 3, col = 'f68181', nx = 6, fx = -13) => q.on(h.el(nx, y, 2.6, 1.4), col).on(h.el(fx, y, 1.5, 1.2), col);

// still smouldering, and one tooth is gold
def('head', 'dragon', { ...FUR, words: 'dragon head, dragon, dragons, dragon person, wyvern, dragonborn, half dragon', tags: 'dragon fantasy monster medieval', skin: 'red', iris: 'amber', tail: 'lizardtail', mouth: 'smirk', hands: { far: 'grip', near: 'claw' } }, beast((h, q) => {
  const { S, cv, swing: s } = h, back = cv.part(), d = OPEN[h.mouth] || 0, BEL = ramp('straw');
  // a frill of skin on ribs behind the jaw
  const F = h.poly([8, -7], [19, -13 + s], [18, -7], [26, -5 + s], [21, 0], [25, 7 + s], [17, 6], [15, 12], [6, 7]); volume(back, F, 'orange', 4); for (const p of [[19, -12], [25, -4], [24, 6]]) back.on(h.tube(1, .5, [8, 0], p).and(F), S[3]);
  if (h.bare) for (const [x, y, a, l] of [[1, -15, -1.7, 7], [6, -14, -1.2, 7], [11, -10, -.8, 7]]) back.lay(tuft(cv.part(), h.hx + x, h.hy + y, a, l, 6, 'orange'));
  if (d) { volume(q, h.blob([-2, 5], [-14, 6 + d], [-25, 5 + d], [-24, 9 + d], [-12, 11 + d], [2, 10]), BEL, 3); q.fill(h.poly([-24, 3], [-2, 3], [-1, 7], [-12, 7 + d], [-23, 5 + d]), '45293f').fill(h.tube(1.5, 1, [-4, 6], [-13, 5 + d], [-20, 4 + d]), 'f04f78'); }
  const m = h.blob([-11, -8], [-6, -15], [3, -16], [12, -12], [15, -4], [14, 4], [7, 10], [-4, 10], [-10, 6]); volume(q, m, S, 8); if (!d) { const j = h.blob([-24, 4], [-12, 5], [0, 5], [5, 9], [-6, 11], [-20, 9]); volume(q, j, BEL, 3); for (const x of [-18, -12, -6, 0]) q.on(h.line([x, 5], [x + 2, 11]).and(j), BEL[3]); }
  const u = h.blob([-29, 0], [-28, -5], [-23, -7], [-17, -4], [-9, -7], [-2, -4], [0, 2], [-4, 6], [-16, 5], [-27, 5]); volume(q, u, S, 5); scales(q, h.blob([4, -11], [11, -9], [14, -2], [12, 5], [5, 7], [6, -2]).and(m), 5, 4);
  q.fill(h.blob([-27, -3], [-25, -5], [-23, -3], [-25, -2]), '45293f'); h.px(q, S[0], [-26, -6], [-25, -6], [-16, -3], [-15, -4], [-20, -4]); etch(q, h.line([-22, -1], [-17, -1], [-14, 2]).and(u));
  if (!d) q.on(h.line([-27, 4], [-16, 5], [-7, 5], [-1, h.mouth === 'frown' || h.mood === 'angry' ? 7 : 1]).and(q.m), S[4]); for (const [x, c] of [[-26, 'ffffff'], [-21, 'f9c22b'], [-15, 'ffffff'], [-9, 'ffffff']]) { q.fill(h.poly([x, 4], [x + 3, 4], [x + 1, 8]), c); h.px(q, c === 'ffffff' ? 'c7dcd0' : 'cd683d', [x + 2, 5]); }
  look(h, { brow: S[4] }); volume(q, h.poly([-26, -6], [-25, -12], [-21, -7]), BONE, 2);
  for (const o of [0, .5]) { const z = (h.t + o) % 1; if (z < .7) back.lay(puff(cv, h.hx - 28 - z * 5, h.hy - 9 - z * 13, 1.6 + z * 2.4, z)); }
  const near = cv.part(), far = cv.part(); if (h.bare) { horn(h, near, 3, 1, BONE, [[7, -12], [12, -20], [21, -23], [29, -19]]); horn(h, far, 2.4, .9, darker(BONE), [[-4, -13], [-3, -21], [4, -26], [11, -26]]); } else { horn(h, near, 2.8, 1, BONE, [[13, -6], [21, -10], [28, -17], [28, -24]]); horn(h, far, 2, .9, darker(BONE), [[-11, -8], [-20, -12], [-24, -19]]); }
  return { back, earNear: near, earFar: far, nose: [-28, -4], mouth: [-16, 5], chin: [-6, 11], top: [1, -17] };
}));
// the star is a birthmark, and she will tell you so
def('head', 'unicorn', { ...FUR, words: 'unicorn head, unicorn, unicorns, unicorn person, alicorn, magic horse', tags: 'fantasy magic cute royal', skin: 'white', iris: 'violet', tail: 'horsetail', mouth: 'smile', hands: { far: 'grip', near: 'fist' } }, beast((h, q) => {
  const { S, cv, swing: s } = h, back = cv.part(), M = ['pink', 'violet', 'sky', 'mint', 'yellow'], MZ = ['ffffff', 'fdcbb0', 'ed8099', 'cf657f', 'a24b6f'], d = OPEN[h.mouth] || 0;
  (h.bare ? [[4, -14, -.5, 15], [9, -11, .05, 16], [11, -6, .5, 17], [11, 0, .85, 17], [9, 5, 1.15, 14]] : [[11, -8, .1, 13], [12, -5, .45, 16], [11, 0, .8, 17], [10, 4, 1.1, 15], [7, 7, 1.4, 11]]).forEach(([x, y, a, l], j) => { const g = cv.part(), c = cos(a), z = sin(a), T = h.tube(4.6, .8, [x, y], [x + c * l * .5, y + z * l * .5 - 2 + s], [x + c * l, y + z * l + 1 + s * 2], [x + c * l + 4, y + z * l - 3 + s * 2]); volume(g, T, M[j], 4); etch(g, h.line([x + 2, y + 1], [x + c * l * .5, y + z * l * .5], [x + c * l, y + z * l + 2 + s * 2]).and(T)); back.lay(g, 'd'); });
  if (d) { volume(q, h.el(-13, 8 + d, 8, 3.4), MZ, 3); q.fill(h.el(-14, 7 + d * .6, 7.4, 3), '45293f').fill(h.el(-13, 7 + d * .8, 5, 1.5), 'f04f78').fill(h.box(-20, 6, -10, 7), 'ffffff'); }
  const m = h.blob([-12, -8], [-8, -15], [2, -17], [10, -14], [14, -6], [12, 4], [6, 9], [-1, 7], [-9, 9], [-18, 11], [-23, 9], [-24, 3], [-19, -1], [-15, -4]); volume(q, m, S, 8); volume(q, h.blob([-25, 4], [-22, 0], [-16, 1], [-14, 6], [-17, 11], [-23, 10]), MZ, 4); if (!d) maw(h, -15, 7, 'a24b6f');
  q.on(h.el(-21, 4, 1.4, 1), 'a24b6f'); etch(q, h.line([9, -5], [10, 2], [5, 6]).and(m)); q.on(h.el(2, 3, 3, 1.4), 'fca790'); look({ ...h, lash: true }); q.lay(glyph(cv, h.hx + 9, h.hy + 1, 'star', 'violet'));
  if (h.bare) [['yellow', 2.5, 13], ['pink', 2.1, 14], ['violet', 1.75, 10]].forEach(([R, a, l], j) => fluff(h, q, [[1 + j * 2, -16, a, l, 6]], R));
  // under a hat the horn comes straight out through the brim
  const hornOn = p => { const L = h.bare ? cv.at(h.hx - 6, h.hy - 13, -2) : cv.at(h.hx - 12, h.hy - 8, -2.25), H = L.poly([[-2, -3], [21, -.4], [21, .6], [-2, 3]]); volume(p, H, GOLD, 2); for (let i = 1; i < 6; i++) p.on(L.curve([[i * 3.6 - 1, -3], [i * 3.6 + 1.4, 3]]).and(H), GOLD[3]); if (h.t < .3) { const [x, y] = L.p(21, 0), w = h.t < .1 || h.t > .2 ? 1 : 3; p.fill(cv.rect(x - w, y, x + w, y), 'ffffff').fill(cv.rect(x, y - w, x, y + w), 'ffffff'); } };
  if (h.bare) hornOn(q); const e = ears(h, point(12, 4, 'ed8099'), { near: [9, -14, -1.2], far: [-3, -16, -1.7], side: [14, -7, -.5], sideFar: [-9, -7, -2.6] }); if (!h.bare) hornOn(e.earNear); return { ...e, back, nose: [-23, 3], mouth: [-15, 8] };
}));
// the rest of the fish is a story he likes to tell
def('head', 'trex', { ...FUR, words: 'tyrannosaur head, tyrannosaur, trex, t rex, t-rex, tyrannosaurus, tyrannosaurus rex, dinosaur, dinosaurs, dino, dinosaur person, raptor, velociraptor', tags: 'monster wild strong jungle', skin: 'moss', iris: 'amber', tail: 'lizardtail', mouth: 'grin', hands: { far: 'grip', near: 'claw' } }, beast((h, q) => {
  const { S, cv } = h, d = (OPEN[h.mouth] || 0) * 1.4, T = h.bare ? -20 : -15, back = cv.part(); for (const [x, y, a, l] of h.bare ? [[4, -18, -1.1, 6], [11, -14, -.7, 7], [16, -7, -.3, 7], [17, 0, .1, 7]] : [[16, -6, -.3, 7], [17, 1, .1, 7]]) back.lay(tuft(cv.part(), h.hx + x, h.hy + y, a, l, 6, 'rust'));
  const lo = h.blob([4, 4], [-8, 7 + d * .5], [-20, 6 + d], [-26, 7 + d], [-25, 11 + d], [-14, 14 + d], [0, 14 + d * .4], [9, 10]); volume(q, lo, darker(S), 4); q.fill(h.poly([-25, 3], [6, 2], [4, 7], [-8, 8 + d * .6], [-24, 7 + d]), '45293f'); if (d) q.fill(h.tube(2, 1.4, [0, 8], [-10, 7 + d * .7], [-19, 6 + d]), 'f04f78').on(h.line([-2, 7], [-10, 6 + d * .7], [-18, 5 + d]).and(q.m), 'f68181');
  for (let i = 0; i < 6; i++) { const x = -23 + i * 4.2, y = 8 + d * (1 - i * .09); q.fill(h.poly([x, y], [x + 3, y], [x + 1.6, y - 3.4]), 'c7dcd0'); }
  const m = h.blob([-28, 3], [-28, -4], [-22, -8], [-14, -9], [-9, T + 5], [-2, T], [8, T + 1], [16, -11], [19, -2], [16, 7], [8, 11], [3, 7], [1, 3], [-12, 5], [-24, 6]); volume(q, m, S, 9); scales(q, h.blob([7, -12], [15, -9], [18, -1], [15, 6], [9, 8], [9, -2]).and(m), 6, 4);
  for (const [a, b] of h.bare ? [[1, -20], [7, -19], [13, -15]] : [[13, -13]]) q.on(h.tube(1.4, .5, [a, b], [a + 1, b + 7]).and(m), S[4]); for (const x of [-18, -13]) q.on(h.tube(1.1, .4, [x, -9], [x + 1, -4]).and(m), S[3]);
  q.fill(h.blob([-26, -4], [-24, -6], [-22, -4], [-24, -3]), '45293f'); q.on(h.line([-28, 2], [-16, 4], [-4, 3], [4, 3], [8, 7]).and(m), S[4]); for (let i = 0; i < 8; i++) { const x = -27 + i * 3.7, y = i > 5 ? 3 : 4, l = i % 3 === 1 ? 6 : 4; q.fill(h.poly([x, y], [x + 3, y], [x + 1.4, y + l]), 'ffffff'); h.px(q, 'c7dcd0', [x + 2, y + 1]); }
  look(h, { brow: S[4] });
  // a herring bone between the teeth
  if (!d) { const L = cv.at(h.hx - 17, h.hy + 8, 2.3 + h.swing * .06); q.fill(L.cap([-3, 0], [8, 0], .5), 'ffffff'); for (const u of [1, 4]) q.fill(L.curve([[u, 0], [u + 1.6, -2.6]]), 'c7dcd0').fill(L.curve([[u, 0], [u + 1.6, 2.6]]), 'c7dcd0'); q.fill(L.poly([[8, 0], [12, -3], [11, 0], [12, 3]]), 'ffffff'); }
  return { back, nose: [-28, -5], mouth: [-12, 6], chin: [-8, 13], top: [2, T] };
}));
// cannot smell a thing, and would like you to try the same
def('head', 'skunk', { ...FUR, words: 'skunk head, skunk, skunks, polecat, skunk person', tags: 'animal forest mischief night', skin: 'black', iris: 'violet', tail: 'raccoontail', mouth: 'smirk' }, beast((h, q) => {
  const { S, cv } = h; fluff(h, q, [[10, -1, 0, 11, 8], [9, 4, .4, 12, 8], [6, 7, .85, 9, 7]], S); const m = h.blob([-14, -5], [-11, -13], [-3, -16], [7, -15], [14, -9], [15, 0], [11, 7], [2, 10], [-8, 8], [-13, 3]); volume(q, m, S, 9); q.on(h.blob([3, 2], [9, 0], [13, 4], [8, 9], [0, 10], [-2, 6]).and(m), WH[2]).on(h.blob([3, 2], [9, 0], [9, 3], [2, 6]).and(m), 'ffffff');
  snout(h, h.blob([-24, 1], [-19, -4], [-11, -6], [-4, -3], [-2, 4], [-10, 7], [-20, 5]), S, [-11, 6, 7.5, 3], { at: [-9, 4], r: 4, fang: [[-15, 6], [-6, 6]], line: 'c7dcd0' }); q.on(h.poly([-9, -18], [0, -18], [-4, -9], [-14, -2], [-20, -2], [-13, -6]).and(q.m), 'ffffff').on(h.line([-3, -13], [-6, -8], [-14, -2]).and(q.m), 'c7dcd0'); pad(h, -24, -1, [4, 5, 5, 3], PK); look(h, { brow: 'c7dcd0' });
  // the peg
  const L = cv.at(h.hx - 18, h.hy - 1, -1.95), g = cv.part(); volume(g, L.poly([[-4, -3], [9, -3.4], [9, -.4], [-4, -.6]]), 'wood', 2); volume(g, L.poly([[-4, .6], [9, .4], [9, 3.4], [-4, 3]]), 'wood', 2); g.fill(L.rect(2, -3.2, 3.2, 3.2), 'c7dcd0'); q.lay(g, 'd');
  if (h.bare) { fluff(h, q, [[8, -13, -.1, 14, 7], [6, -14, -.45, 18, 8]], S); fluff(h, q, [[4, -14, -.75, 19, 9], [0, -15, -1.1, 19, 9], [-4, -14, -1.5, 15, 8]], WH); } else fluff(h, q, [[12, -5, -.15, 13, 8], [13, -1, .15, 12, 7]], WH);
  return { ...ears(h, round(4.6, 'cf657f', .5), { near: [12, -10, -.6], far: [-10, -12, -2.2], side: [14, -5, -.1], sideFar: [-13, -6, -2.9] }), nose: [-23, 0], top: [1, h.bare ? -24 : -16] };
}));
// chipped once, in 1911, and still mentions it
def('head', 'teapot', { ...FUSS, words: 'teapot head, teapot, tea pot, teapots, teapot person, kettle head, tea kettle, kettle', tags: 'kitchen home old elegant', skin: 'white', iris: 'blue', mouth: 'smile' }, beast((h, q) => {
  const { S, cv } = h, back = cv.part(), BL = ramp('blue'), H = h.tube(2.4, 2.4, [13, -9], [22, -13], [28, -7], [26, 3], [14, 7]); volume(back, H, S, 3); back.on(h.line([14, -10], [22, -14], [28, -8], [26, 2]).and(H), 'f9c22b');
  const sp = h.poly([-10, 2], [-14, -1], [-19, -3], [-23, -10], [-28, -13], [-25, -15], [-19, -13], [-15, -7], [-9, -6]).or(h.blob([-10, -7], [-17, -6], [-20, 0], [-17, 7], [-8, 8])); volume(q, sp, S, 4); q.on(h.poly([-29, -13], [-25, -16], [-19, -13], [-20, -11], [-25, -12]).and(sp), GOLD[2]).fill(h.line([-28, -13], [-25, -15], [-21, -14]), GOLD[1]);
  const T = h.bare ? -14 : -12, m = h.blob([-15, -3], [-13, T + 3], [-5, T], [6, T], [14, T + 3], [17, -2], [15, 6], [8, 11], [-6, 11], [-13, 6]); volume(q, m, S, 10); const foot = h.poly([-7, 10], [8, 10], [10, 14], [-9, 14]); volume(q, foot, S, 2); q.on(h.box(-10, 13, 11, 13).and(q.m), GOLD[2]);
  // painted roses, and the crack the gold went into
  for (const [x, y] of [[8, 3], [13, -1]]) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.4; q.on(h.el(x + cos(a) * 2, y + sin(a) * 2, 1.3).and(m), BL[i < 2 ? 3 : 2]); } h.px(q, 'f9c22b', [x, y]); } for (const [x, y, u, v] of [[4, 7, 9, 7], [11, 7, 14, 4], [-10, 8, -4, 9]]) q.on(h.line([x, y], [(x + u) / 2, y + 1.5], [u, v]).and(m), BL[3]); q.on(h.line([10, -12], [9, -9], [11, -8]).and(m), GOLD[2]); gloss(q, h.hx - 9, h.hy - 8, 3, 3);
  look(h, { brow: BL[4] }); maw(h, -6, 3); q.on(h.el(4, 1, 2, 1), 'fca790');
  for (const o of [0, .5]) { const u = (h.t + o) % 1; back.fill(h.line([-26 + 2 * sin(u * 6), -17 - u * 14], [-27 + 2 * sin(u * 6 + 1.6), -20 - u * 14], [-26 + 2 * sin(u * 6 + 3), -23 - u * 14]), u < .6 ? 'ffffff' : 'c7dcd0'); }
  if (h.bare) { const l = beat(h.t, .6, .8) * 1.6; q.on(h.el(0, -13, 11, 2.6).and(m), S[4]); const L = h.blob([-11, -13 - l], [-8, -18 - l], [0, -20 - l], [8, -18 - l], [12, -13 - l], [0, -11 - l]); volume(q, L, S, 5); q.on(h.line([-11, -13 - l], [0, -11 - l], [12, -13 - l]).and(q.m), GOLD[2]).on(h.line([-10, -14 - l], [0, -12 - l], [11, -14 - l]).and(L), GOLD[1]); for (const x of [-6, 0, 6]) q.on(h.el(x, -16 - l + Math.abs(x) * .1, 1.4).and(L), BL[2]); ball(h, q, 1, -22 - l, 2.8, 'blue'); }
  return { back, nose: [-14, 0], mouth: [-6, 4], top: [1, h.bare ? -25 : -13], hatY: -1 };
}));
// the pickle is an escape attempt
def('head', 'burger', { ...FUSS, words: 'burger head, burger, burgers, hamburger, hamburgers, cheeseburger, sandwich, burger person, sandwich head', tags: 'food kitchen street party', skin: 'tan', iris: 'brown', mouth: 'smile' }, beast((h, q) => {
  const { S, cv, swing: s } = h, d = (OPEN[h.mouth] || 0) * .55, T = h.bare ? -21 : -13, y = 4 + d; volume(q, h.blob([-17, y + 6], [18, y + 6], [19, y + 9], [14, y + 13], [-13, y + 13], [-18, y + 9]), S, 4);
  volume(q, h.blob([-20, y + 2], [20, y + 2], [22, y + 5], [18, y + 8], [-18, y + 8], [-21, y + 5]), 'chocolate', 3); for (const x of [-15, -8, -1, 6, 13, 18]) { h.px(q, '9e4539', [x, y + 5], [x + 1, y + 5]); h.px(q, '2e222f', [x + 3, y + 6], [x + 4, y + 6]); }
  const ch = h.poly([-20, y + 1], [21, y + 1], [21, y + 3], [16, y + 3], [12, y + 8], [8, y + 3], [-5, y + 3], [-10, y + 7], [-14, y + 3], [-20, y + 3]); q.fill(ch, 'f9c22b').on(ch.where((X, Y) => !ch.get(X, Y + 1)), 'cd683d'); const to = h.box(-18, y - 1, 19, y + 1); q.fill(to, 'e83b3b').on(h.box(-18, y - 1, 5, y - 1), 'f57d4a').on(h.box(-18, y + 1, 19, y + 1), 'ae2334');
  const le = cv.part(); for (let i = 0; i < 10; i++) volume(le, h.el(-20 + i * 4.6, y - 1 + (i % 2 ? 1 : -.4), 3.4, 2.2), i % 3 ? 'lime' : 'green', 2); q.lay(le, 'd');
  const m = h.bare ? h.blob([-20, 1], [-19, -7], [-13, T + 5], [-3, T], [7, T + 1], [16, T + 7], [21, -5], [21, 1], [15, 4], [-15, 4]) : h.blob([-20, 1], [-20, -5], [-16, -10], [-6, -13], [7, -13], [17, -10], [21, -5], [21, 1], [15, 4], [-15, 4]); volume(q, m, S, 11); q.on(m.where((X, Y) => !m.get(X, Y + 1)), S[4]); gloss(q, h.hx - 12, h.hy - (h.bare ? 13 : 8), 4, 3);
  if (h.bare) for (const [x, Y, a] of [[-8, -16, .5], [-1, -18, 0], [6, -17, .6], [-4, -12, 1], [3, -13, .2], [11, -13, .9], [15, -8, 1.1], [-15, -9, 1.2]]) { const M = cv.ell(h.hx + x, h.hy + Y, 1.7, 1, a); q.on(M.shift(0, 1), S[3]).on(M, 'ffffff').on(M.dim(), 'fdcbb0'); } else for (const [x, Y] of [[13, -8], [16, -4], [11, -4]]) h.px(q, 'ffffff', [x, Y], [x + 1, Y]);
  look(h, { brow: S[4] }); maw(h, -7, 1); blush(h, q, 1, 'ea4f36', 7, -15); const p = cv.part(), L = cv.at(h.hx + 18, h.hy + y + 2, .45 + s * .12); volume(p, L.ell(5, 0, 6, 3.6), 'moss', 2); p.on(L.ell(5, 0, 6, 3.6).erode(), 'd5e04b').on(L.ell(5, 0, 1, .7), 'a2a947').on(L.ell(2.6, .6, .8, .6), 'a2a947').on(L.ell(7.4, -.6, .8, .6), 'a2a947'); q.lay(p, 'd');
  if (h.bare) { const g = cv.part(); g.fill(h.box(2, T - 9, 2, T + 1), 'e6904e').fill(h.poly([3, T - 9], [11 + s, T - 7], [3, T - 4]), 'e83b3b'); ball(h, g, 2, T - 10, 1.6, 'gold'); q.lay(g); }
  return { nose: [-19, 0], mouth: [-7, 3], chin: [0, 17], top: [1, h.bare ? T - 2 : T], hatY: h.bare ? 0 : -2 };
}));
// brings dark glasses for everybody else
def('head', 'sun', { ...FUSS, words: 'sun head, sun, suns, sunshine, sun face, the sun, sun person, sunny', tags: 'sky summer hot spring', skin: 'yellow', iris: 'amber', mouth: 'smile' }, beast((h, q) => {
  const { S, cv } = h, back = cv.part(), F = ['fbff86', 'fbb954', 'f79617', 'fb6b1d', 'cd683d'], a0 = TAU * h.t / 7, k = 14; for (let n = 0; n < k; n++) { const a = n * TAU / k + a0; if (!h.bare && sin(a) < -.62) continue; const L = cv.at(h.hx + 1, h.hy - 3, a), l = 14 + (n % 2 ? 10 : 14) + sin(TAU * h.t + n * PI), g = cv.part(); if (n % 2) volume(g, L.poly([[11, -4], [l, 0], [11, 4]]), F, 3); else volume(g, L.poly([[11, -5], [l, 0], [11, 5]]), S, 3); back.lay(g); }
  const m = h.bare ? h.el(1, -3, 16.4) : h.el(1, -3, 16.4).where((X, Y) => Y > h.hy - 14); volume(q, m, S, 12); q.on(m.edge().where((X, Y) => X + Y > h.hx + h.hy + 6), 'cd683d').on(h.line([12, 3], [9, 8], [4, 11]).and(m), 'fb6b1d');
  volume(q, h.blob([-17, 1], [-15, -2], [-11, -2], [-9, 1], [-12, 3]), F, 2); blush(h, q, 4, 'fb6b1d', 7, -15); look(h, { brow: '9e4539' }); maw(h, -6, 4, '7a3045', S);
  if (h.bare) { const g = cv.part(), y = -13; for (const [x, r] of [[-8, 3.2], [3, 4.4]]) { const M = h.blob([x - r, y - 2], [x + r, y - 2.4], [x + r - .6, y + 2], [x, y + 3], [x - r + .6, y + 2]); g.fill(M, '2e222f').on(M.erode(), '484a77'); h.px(g, '8fd3ff', [x - 1, y - 1], [x - 2, y]); } g.fill(h.line([-5, y - 2], [-1, y - 2]), '2e222f').fill(h.line([7, y - 2], [12, y], [16, y + 3]), '2e222f'); q.lay(g, 'd'); }
  return { back, nose: [-16, 0], mouth: [-6, 5], top: [1, h.bare ? -20 : -14] };
}));
