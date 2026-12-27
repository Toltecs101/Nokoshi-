// Tiny friends, 9 to 18 px. Everyone is typed pixel by pixel, lives on its own clock and has an opinion about its owner.
import { def as add, beat, rnd, sin, cos, abs, max, min, floor, TAU, smooth, volume } from './kit.js';

// Whoever hovers would sink into a hat, a shoulder or the floor, so it is held higher there. Those with 'hat' in their list know how to land on one.
const def = (kind, id, m, draw) => add(kind, id, m, m.fly ? k => draw(k.at && k.at !== 'air' && !m.at.includes(k.at) ? { ...k, y: k.y - 9 } : k) : draw);

// The letters of the pictures. a to e: the main ramp from light to dark. 1 to 5: the second ramp. The rest is always the same colour.
const KEY = Object.fromEntries(('k2e222f K3e3546 h625565 g7f708a G9babb2 Sc7dcd0 Wffffff yfbff86 Yf9c22b of79617 Ofb6b1d ffbb954 Fe6904e zcd683d w9e4539 x7a3045 m45293f Re83b3b rae2334 q6e2727 Hea4f36 Nfdcbb0 nfca790 sf68181 Ped8099 pcf657f C753c54 ' +
  'u8fd3ff B4d9be6 U4d65b4 i484a77 I323353 A8ff8e2 T30e1b9 t0eaf9b Z0b8a8f X0b5e65 Mcddf6c L91db69 l1ebc73 j239063 J165a4c Eeaaded Va884f3 v905ea9 Q6b3e75 Dab947a 6966c6c 7f04f78 8c32454 9a2a947 0676633').split(' ').map(s => [s[0], s.slice(1)]));
/** What everyone starts from. put() stamps a picture with its left edge dx from the middle and its last row dy from the feet; dot() sets single pixels.
 *  act(a, b): a 0..1 bump in that part of the idle loop, on(a, b): true in it, shut(n): two frames of blink, step: -1 or 1 while walking, raised: wings up. */
const pet = (k, own = {}) => {
  const q = k.cv.part(), x = k.x, y = k.y - k.up, key = { ...KEY, a: k.A[0], b: k.A[1], c: k.A[2], d: k.A[3], e: k.A[4], 1: k.B[0], 2: k.B[1], 3: k.B[2], 4: k.B[3], 5: k.B[4], ...own }, rest = k.n > 12, t = k.t;
  return { cv: k.cv, A: k.A, B: k.B, D: k.D, t, i: k.i, up: k.up, flap: k.flap, look: k.look, q, x, y, key, rest, air: k.up > 1,
    put: (art, dx = 0, dy = 0, o = {}) => { const r = art.trim().split('\n').map(s => s.trim()); return q.stamp(r, o.key ? { ...key, ...o.key } : key, x + rnd(dx), y - r.length + 1 + rnd(dy), o); },
    dot: (ch, ...pts) => q.px(key[ch], ...pts.map(([u, v]) => [x + rnd(u), y + rnd(v)])),
    act: (a, b) => (rest ? beat(t, a, b) : 0), on: (a, b) => rest && t >= a && t < b, shut: n => rest && (k.i === n || k.i === n + 1), step: rest ? 0 : (k.i >> 1) % 2 ? 1 : -1, raised: sin(TAU * k.flap) > 0 };
};
/** A bird's wing opened out from the shoulder (dx, dy), up or down with the flap clock. */
const pinion = (p, dx, dy, key = {}) => p.raised ? p.put(`
  .....bbb
  ...bbbcc
  ..bbbccd
  .bbbccd.
  .bbccdd.
  ..ccdd..`, dx, dy, { key }) : p.put(`
  bbbb....
  bbbccc..
  .bccccdd
  ..cddddd
  ....eedd`, dx, dy + 5, { key });
/** A note, 4 x 5. */
const note = (p, dx, dy, ch) => p.put(`
  ..XX
  ..X.
  ..X.
  XXX.
  XX..`, dx, dy, { key: { X: KEY[ch] } });

// ---- birds
// sings one note at a time, eyes closed, as if nobody were trying to sleep
def('companion', 'canary', { words: 'canary, bird, birds, yellow bird, songbird, singing bird, finch, little bird, birdie', tags: 'bird music cute cave', at: 'hat shoulder ground', ramp: 'yellow' }, k => {
  const p = pet(k), sing = p.on(.42, .8), hd = sing ? -1 : 0;
  p.put(sing ? 'z.z' : 'z..z', 0);
  p.put(`
    ........eee
    .......eeWe
    bbbccccdde.
    bbbccccdd..
    bbbbccddc..
    .bbbccdd...
    ..cccdd....`, -4, -1);
  if (p.air) pinion(p, 0, -5, { e: '9e4539' }); else p.put(`
    ddde...
    dWdded.
    .dWdeee
    ..ddd..`, 0, -3);
  p.put(`
    ..abbb..
    .abbbbc.
    bbWkbbcc
    bbkkbbcc
    bfffbbcc
    .bbbbcc.`, -6, -6 + hd);
  if (sing) { p.dot('w', [-4, -10], [-3, -10]); p.dot('b', [-4, -9], [-3, -9]); p.put('zz.\n..x\nFF.', -8, -8); const s = floor((p.t - .42) / .127); note(p, -13 + s % 2, -11 - floor((p.t - .42) % .127 * 28), 'WTPY'[s % 4]); }
  else p.put('zz\n.F', -8, -8);
  if (p.shut(5)) p.put('bb\nww', -4, -9);
  return p.q;
});
// has just stolen a ring and knows exactly what it is worth
def('companion', 'crow', { words: 'crow, raven, rook, black bird, jackdaw, magpie', tags: 'bird night spooky mischief', at: 'shoulder hat ground', ramp: 'night' }, k => {
  const p = pet(k), tilt = p.on(.5, .72) ? 1 : 0, hx = -10, hy = -7 + tilt;
  p.put('g..g', 0);
  p.put(`
    .bbbccccc.....
    .abbbccccc....
    .aabbbbbccc...
    ..aabUUbbccc..
    ..caabUUbbcccc
    ...caaabbcc.cc
    ....ccccc.....`, -5, -1);
  if (p.air) pinion(p, 0, -6, { b: '4d65b4', c: '484a77', d: '323353', e: '2e222f' });
  p.put(`
    .....aabb..
    ....aabbbc.
    ....abWWbcc
    ..GGbbWkbcc
    GGggGbbbbcc
    gghhhbbbbcc
    g...abbbbc.
    ....aabbbc.`, hx, hy);
  if (p.shut(6)) p.put('bb\nGG', hx + 6, hy - 4);
  p.put('.yY.\nY..o\nY..o\n.oz.', hx - 1, hy + 3); if (p.on(.54, .62)) p.put('..W..\n..W..\nWWWWW\n..W..\n..W..', hx - 3, hy + 2);
  return p.q;
});
// repeats every word its owner should not have said
def('companion', 'parrot', { words: 'parrot, macaw, pirate parrot, cockatoo, parakeet, budgie, talking bird', tags: 'bird pirate jungle sea mischief', at: 'shoulder hat ground', ramp: 'red' }, k => {
  const p = pet(k), talk = p.on(.45, .8), open = talk && p.i % 4 < 2;
  p.put(`
    bccd.......
    bbccdd.....
    bbcBBUd....
    bbYYBBUd...
    bcYYYBBUd..
    .cooBBBUUd.
    ..coUUBUUid
    ...ccdUUiCd
    ....F.F.dCC`, -3, 0);
  if (p.air) pinion(p, 0, -7, { b: 'f9c22b', c: '4d9be6', d: '4d65b4', e: '484a77' });
  p.put(`
    ..abbbcc..
    .abbbbccd.
    .bWWWbccd.
    KWWWkWccd.
    KGWWWWccd.
    KKSWWbccd.
    .Kbbbccd..`, -7, -7);
  if (open) p.put('KK\nh.\nKK', -7, -7).px(KEY.r, [p.x - 6, p.y - 8]);
  if (p.shut(4)) p.put('WW\nkk', -4, -10);
  if (talk) p.put(`
    .WWWWWWWWW.
    WWkWkWWWRWW
    WkkkkkWWRWW
    WWkWkWWWRWW
    WkkkkkWWWWW
    WWkWkWWWRWW
    .WWWWWWWWW.
    .......WW..
    ........W..`, -17, -14);
  return p.q;
});
// has never been late, only formal
def('companion', 'penguin', { words: 'penguin, penguins, baby penguin, emperor penguin', tags: 'bird cold winter sea cute', at: 'ground hat shoulder', ramp: 'navy', ramp2: 'red' }, k => {
  const p = pet(k), w = p.step, f = p.air ? (p.raised ? 2 : 1) : p.act(.5, .62) > .3 || p.act(.64, .76) > .3 ? 1 : 0, s = p.step ? (p.step > 0 ? 1 : 0) : 0;
  p.put(w > 0 ? 'ooF..ooz' : w < 0 ? '.ooF.ooz' : 'oFz.oFz', -4);
  p.put(`
    .bbWWWWcccd.
    .bWWWWWWcccd
    bWWWWWWScccd
    bWWWWWWScccd
    bWWWWWWScccd
    .WWWWWSScdd.
    ..SWWSSccd..`, -6 + s, -1);
  p.put(f === 2 ? `
    .....cd
    ...ccdd
    cccddd.
    .cddd..` : f ? `
    ccc....
    .ccddd.
    ...cddd` : `
    ccd
    ccd
    ccd
    cdd
    .dd`, 2 + s, f === 2 ? -7 : f ? -5 : -3);
  if (f) p.put(f === 2 ? 'b..\nbb.\n.bb' : '.bb\nbb.', -9 + s, f === 2 ? -7 : -5);
  p.put(`
    ...bbbbb...
    ..abbccccc.
    .abbbcccccd
    .bWWcWWcccd
    .bWkWWkcccd
    .WWkFWkWccd
    .WPooFWWccd
    ..WWWWWccd.`, -6 + s, -8);
  if (p.shut(9)) p.put('WW\nkk', -4 + s, -10).px(KEY.k, [p.x + s, p.y - 10], [p.x + s - 1, p.y - 10]).px(KEY.W, [p.x + s, p.y - 11], [p.x + s - 1, p.y - 11]);
  p.put('223333444\n.33344455', -5 + s, -7); p.put(p.up || p.step ? '.334\n3344' : '34\n34\n35', 4 + s, p.up || p.step ? -8 : -5);
  return p.q;
});
// hatched this morning and is not ready to give up the shell
def('companion', 'chick', { words: 'chick, baby chick, hatchling, chick in an egg, baby chicken, fluffy chick', tags: 'bird farm spring cute young', at: 'hat shoulder ground', ramp: 'yellow' }, k => {
  const p = pet(k), pop = rnd(3 * p.act(.5, .72)) + (p.up ? 2 : 0), s = p.step > 0 ? 1 : 0;
  p.put(p.air ? 'z...z' : 'zz.zz', -3 + s, p.air ? 1 : 0);
  p.put(`
    .bbbbbbccd.
    bbWkbbWkccd
    bbkkFzkkccd
    bffbzbffccd
    bbbbbbbccdd
    dbbbbbbcddd
    .bbbbbccdd.
    ..cccccdd..`, -6, -1);
  p.put(p.air || pop > 1 ? 'dd.\n.dd' : 'cd\ndd\n.d', 5, p.air || pop > 1 ? -5 : -3); if (p.air || pop > 1) p.put('.b\nb.', -8, -5);
  if (p.shut(4)) p.put('bbbbbb\nxxbbxx', -4, -6);
  p.put(`
    ...WWWS...
    ..WWWWSSG.
    .WWWWWSSSG
    .WWWWWSSGG
    .W.WSW.G.G`, -6, -8 - pop);
  return p.q;
});
// first class post, second class bird
def('companion', 'pigeon', { words: 'pigeon, dove, messenger pigeon, carrier pigeon, homing pigeon, letter bird', tags: 'bird city travel street', at: 'ground hat shoulder', ramp: 'steel' }, k => {
  const p = pet(k), bob = rnd(2 * max(p.act(.3, .4), p.act(.44, .54), p.act(.58, .68))) + (p.step > 0 ? 1 : 0);
  p.put(p.step > 0 ? 'p..p' : 'pp.pp', -1);
  p.put(`
    .bbbbccc.....
    bbbbbbccdd...
    bbbbiibcciidd..
    bbbbbiibcciihhh
    .bbbbccccdddhhh
    ..bbccccdd.....
    ...cccddd......`, -5, -1);
  if (p.air) pinion(p, 0, -5);
  p.put(`
    ..bbcc..
    .bbbccc.
    .bOkbcc.
    ggWbbcdd
    .gTTvvcd
    .tTTVvvd
    .jtVVvv.`, -8 - bob, -6);
  if (p.shut(16)) p.put('cc', -6 - bob, -10);
  p.put(`
    WWWWWWW
    SWWWWWS
    WSWWWSW
    WWRRRWW
    WWWRWWW`, -14 - bob, -6);
  return p.q;
});
// nine tenths beak. Clacks it at anyone who mentions that
def('companion', 'toucan', { words: 'toucan, big beak bird, tropical bird, hornbill', tags: 'bird jungle summer', at: 'hat shoulder ground', ramp: 'black', ramp2: 'orange' }, k => {
  const p = pet(k), c = p.on(.45, .5) || p.on(.55, .6) || p.on(.65, .7) ? 1 : 0;
  p.put('u..u', 1);
  p.put(`
    yyYccddd....
    WWyccdddd...
    WWWcdddddd..
    .WWccdddddd.
    ..RRcdd..ddd
    ....dd....kk`, -3, -1);
  if (p.air) pinion(p, 1, -5);
  p.put(`
    .bccd..
    bcccdd.
    cBBBcd.
    cBkWBd.
    yBBBcd.
    yyyYcd.
    yyyYdd.`, -3, -6); if (p.shut(8)) p.put('BBB', -2, -9);
  p.put(`
    ..22222.
    .2233333
    k2333334
    kk33333.`, -11, -8 - c); p.put('k555555\nk444444\n..44444', -10, -6 + c);
  return p.q;
});
// drinks its own weight in nectar every day and cannot sit still because of it
def('companion', 'hummingbird', { words: 'hummingbird, colibri, humming bird', tags: 'bird garden jungle spring', at: 'air', fly: true, ramp: 'green', ramp2: 'raspberry' }, k => {
  const p = pet(k), go = -rnd(4 * p.act(.55, .75)), dy = p.on(.75, .85) ? 1 : 0, w = p.i % 2;
  p.put(w ? `
    ....W....
    ...WWE...
    ..WWESS..
    ..WESSG..
    .WESSG...
    .WESG....
    .ESG.....` : `
    .........
    ....WWWWW
    ..WWEESS.
    WWESSSG..`, go + 0, -1 + dy);
  p.put(`
    ....abbb.......
    ...abWkbc......
    ...bbkkbcc.....
    kkkk222bcc.....
    ...23333bcc....
    ....333bbbcd...
    .....WWbbccdd..
    ......WWccddde.
    .......Wcdd.dee
    ........dd...de
    ........gg.....`, -9 + go, 5 + dy);
  if (!w) p.put(`
    .WESS....
    ..WESSG..
    ...ESSSG.
    .....SGG.`, go + 0, 3 + dy);
  if (p.shut(10)) p.put('bb', -4 + go, -3 + dy);
  return p.q;
});
// always one leg. Nobody has the nerve to ask
def('companion', 'flamingo', { words: 'flamingo, pink bird, flamingos, flamingoes', tags: 'bird summer beach party', at: 'ground hat', ramp: 'pink' }, k => {
  const p = pet(k), nod = rnd(4 * p.act(.5, .74)), other = p.step > 0 ? 1 : 0;
  p.put(p.air ? '.s..s\n.s..s\ns..s.' : other ? `
    ...s
    ...s
    .sss
    ...s
    ..ss` : `
    .s...
    .s...
    .ssss
    .s...
    ss...`, 0, 0);
  p.put(`
    ..bccccc...
    .bbccccccd.
    bbccdccccdd
    bccccdddddde
    .bccccccddee
    ..cccdddd...`, -4, -5);
  if (p.air) pinion(p, 0, -9);
  const n = nod > 2; p.put(n ? `
    .bbcc.
    bbccdd
    .bcdd.` : `
    ..bcd.
    ..bcd.
    .bcd..
    .bbcc.
    ..bccd
    ..bccd
    ..bcd.`, -6, n ? -9 : -7 + 0);
  p.put(`
    ..abbc.
    .abbbcc
    ybbWkcc
    WWykkcd
    kN..bcd
    kk.....`, -10, -12 + nod); if (p.shut(5)) p.put('cc\nCC', -7, -14 + nod);
  return p.q;
});
// the chip was yours. Was
def('companion', 'seagull', { words: 'seagull, gull, sea gull, seagull with a chip, chip thief, seagull with a french fry', tags: 'bird sea beach mischief pirate', at: 'hat ground shoulder', ramp: 'white' }, k => {
  const p = pet(k), h = p.on(.5, .74);
  p.put(p.step > 0 ? 'oo.oo' : 'oo..oo', -2);
  p.put(`
    .bbbbcc......
    bbbbbcccc....
    bbbbcccccc...
    .bbbbccccdd..
    ..bbbbccccc..
    ...cccccd....`, -6, -1);
  if (p.air) pinion(p, 0, -5, { b: 'c7dcd0', c: '9babb2', d: '7f708a', e: '2e222f' }); else p.put(`
    .GGGG......
    GGGGGgg....
    .GGGGGgghkk
    ..GgggghkkW
    ....ggkkk..`, -1, -2);
  p.put(h ? `
    .bbbbc.
    bbbbbcc
    bbkkbcd
    bbyKbcd
    .bbbbcd
    .bbbbcd` : `
    .bbbbc.
    bbbbbcc
    bkkbbcd
    byKkbcd
    bbbbbcd
    .bbbbcd`, -7, -6);
  if (p.shut(8)) p.put('bb', -6, -8);
  const f = (p.t - .5) / .24; if (h) { p.put('OO.\n.OO\n...\n.OR\nOz.', -10, -8); p.put('yY\nyY\nYo', -11 + rnd(2 * f), -13 - rnd(6 * sin(3.14 * f))); } else { p.put('OOOO\n.zzR', -11, -7); p.put('..yY\n..yY\n.yYo\n.yYo\nyYo.\nRr..', -14, -5); }
  return p.q;
});

// ---- pets
// lucky for itself, mostly. One white sock, washed twice a day
def('companion', 'blackcat', { words: 'black cat, witch cat, dark cat, unlucky cat, spooky cat, panther cub', tags: 'animal night magic spooky city', at: 'shoulder ground hat', ramp: 'night' }, k => {
  const p = pet(k), lick = p.on(.5, .8), s = lick && p.i % 4 < 2 ? 1 : 0, w = rnd(1.4 * sin(TAU * (p.rest ? p.t * 2 : p.flap)));
  p.put(p.air ? `
    bb
    .bb
    ..bb
    ...b
    ..bb` : w > 0 ? `
    ..ab
    ...b
    ...b
    ...b
    ..bc
    .bc.
    bc..` : w < 0 ? `
    ba..
    b...
    b...
    bb..
    .bb.
    .bc.
    bc..` : `
    .ab.
    .b..
    .b..
    .bb.
    ..bc
    ..bc
    bcc.`, 4, p.air ? -2 : 0);
  p.put(`
    ...bbbcc..
    ..abbbbccc
    ..abbbbccc
    ..bbbbcccc
    ..bbcbcccc
    ${lick ? '..bbcbcccc' : '..bbcbcccc'}
    ${lick ? '..bbccbbcc' : p.air ? '.WW.cc..cc' : '.WWbccbbcc'}`, -5, 0);
  if (lick) p.put('WW.\n.bb', -5, -5 + s);
  p.put(`
    b.....b..
    ab...abc.
    aPbbbbPc.
    abbbbbbcc
    yYbbbyYcc
    ykbbbykcc
    .bbpbbbc.
    ..bbbbc..`, -7, -6 + (lick ? 1 : 0));
  if (lick || p.shut(9)) p.put('bb...bb\nUU...UU', -7, -8 + (lick ? 1 : 0)); if (lick && !s) p.dot('P', [-4, -5]);
  p.dot('R', [-3, -5], [-2, -5], [-1, -5], [0, -5]); if (!lick) p.dot('Y', [-3, -4]);
  return p.q;
});
// a loaf with one paw for the wool. The wool has done nothing wrong
def('companion', 'cat', { words: 'cat, kitten, kitty, ginger cat, tabby cat, orange cat, cats, kittens', tags: 'animal home cosy cute', at: 'hat ground shoulder', ramp: 'orange', ramp2: 'raspberry' }, k => {
  const p = pet(k), bat = p.on(.42, .5) || p.on(.56, .64), roll = rnd(3 * p.act(.46, .84)), w = sin(TAU * p.t * 2) > 0 ? 1 : 0;
  p.put(w ? '..bb\n...c\n..dc\n.cc.' : '.bb.\n.c..\n.dc.\n.cc.', 6, -2);
  p.put(p.air ? `
    ...bbcbbccbccc.
    ..bbbcbbccbcccd
    ..bbbbbbccccddd
    ..bbbbbcccccddd
    ..WW.WW..dd.dd.
    .WW.WW....dd.dd` : `
    ...bbdbbdccdcc.
    ..bbbdbbdccdccd
    ..bbbbbbccccddd
    ..bbbbbcccccddd
    ..WWNWNccccddd.`, -8, p.air ? 1 : 0);
  p.put(`
    b.....b..
    bn...nbc.
    bbbdbdbc.
    bbbbbbbbc
    WLkbbWLkc
    WjkbbWjkc
    NNWpWNbc.
    .NWWWNc..`, -10, -3);
  if (p.shut(5)) p.put('bb...bb\nww...ww', -10, -5);
  if (bat) p.put('WNb', -11, -1);
  p.put(`
    .223.
    23343
    33433
    34344
    .444.`, -16 - (p.air ? 0 : roll), 0); if (!p.air) { p.dot('3', [-11, 0], [-10, 0]); if (roll) p.dot('4', [-12, 0], [-13, 0]); }
  return p.q;
});
// brings back every stick, including the ones nobody threw
def('companion', 'puppy', { words: 'puppy, dog, pup, doggy, puppy dog, little dog, dogs, puppies, dog with a stick', tags: 'animal home farm cute adventure', at: 'ground hat shoulder', ramp: 'wood' }, k => {
  const p = pet(k), wag = p.i % 4 < 2 ? 1 : 0, tilt = p.on(.5, .74) ? 1 : 0;
  p.put(wag ? 'bb.\n.bc\n..c' : '..b\n..b\n.bc', 5, -2);
  p.put(p.air ? `
    ..WWbbccc..
    .WWWbbcccd.
    .WWWbcccdd.
    .WWWbccddd.
    WW.WW..dd.d
    W..W....d.d` : `
    ...WWbccc..
    ..WWWbbccd.
    ..WWWbbcccd
    ..WWWbccccd
    ..WW.WccWdd
    .WWW.WWcWWd`, -5, p.air ? 1 : 0);
  p.put(`
    ...bbbbb...
    ..WWbbbbc..
    .dWWbbbbdd.
    ddWbbbbbcdd
    ddkWbbkWcdd
    ddkkbbkkcdd
    dWWWWWbccdd
    .WkkWWWcce.
    .WWWWWWc...`, -7, -5 + tilt);
  if (p.shut(8)) p.put('bb..bb\nmm..mm', -5, -9 + tilt);
  p.put(tilt ? `
    ...........FF.
    .......zFFFFz.
    ...FFFFzzzz...
    .FFzzzz.......
    z.............` : `
    ........F.....
    fFFFFFFFzFFFFf
    zzzzzwzzzzzzzz`, -13, -5 + tilt); p.dot('W', [-6, -6 + tilt], [-1, -6 + tilt]);
  return p.q;
});
// one ear listens, the other has given up
def('companion', 'rabbit', { words: 'rabbit, bunny, white rabbit, bunny rabbit, hare, bunnies, rabbit with a carrot', tags: 'animal garden cute magic spring', at: 'ground hat shoulder', ramp: 'white' }, k => {
  const p = pet(k), chew = p.on(.35, .8) && p.i % 4 < 2 ? 1 : 0, ear = p.on(.1, .16) || p.on(.2, .26);
  p.put(p.air ? `
    ..bbbbcc..
    .bbbbbccc.
    bbbbbbcccW
    .bbbbccdWW
    bbb..ccccc
    b......ccc` : `
    ..bbbbcc..
    .bbbbbccc.
    .bbbbccccW
    .bbbccbbcW
    .bbbcbbbbd
    bbb.bbbbdd`, -4, p.air ? 1 : 0);
  p.put(ear ? `
    ..b......
    .bNb.....
    .bNb.bbb.
    .bNbbNNbb
    ..bNbb.bb
    ..bbbbc..` : p.air ? `
    .........
    .....bbbb
    .bbbbNNNb
    bNNNbbbb.
    .bbbbb...
    ..bbbbc..` : `
    .bb......
    bNb......
    bNb..bbb.
    bNbcbNNbb
    bNbbbb.cb
    .bbbbbc..`, -7, -10);
  p.put(`
    .bbbbbcc
    bbkWbbcc
    bbkkbbbc
    PbkkbNbc
    bbbbbbc.
    .bbbbc..`, -8, -5);
  if (p.shut(16)) p.put('bb\nbb\ngg', -6, -7);
  p.put(`
    ....l.
    ..OlLl
    .OfOl.
    OOO...
    zO....`, -11, -2 + chew); p.put(chew ? 'bb' : 'bb\nb.', -5, -2);
  return p.q;
});
// saving it all for later, in its face
def('companion', 'hamster', { words: 'hamster, hamsters, gerbil, chubby hamster, dwarf hamster', tags: 'animal home cute food', at: 'hat shoulder ground', ramp: 'orange' }, k => {
  const p = pet(k), n = p.rest ? (p.t < .2 ? 0 : p.t < .4 ? 1 : p.t < .8 ? 2 : p.t < .9 ? 1 : 0) : 0, nib = p.on(.12, .42) && p.i % 2;
  p.put(p.air ? 's.s..s.s' : '.ss..ss.', -5, p.air ? 1 : 0);
  p.put(`
    .cc.....cc..
    cPcbbbbbcPd.
    .bbbbbbcccd.
    .bWkbbWkccd.
    .bkkbbkkccdd
    .WWWPWWWccdd
    WWWWWWWWcddd
    WWWWWWWWcddd
    WWWWWWWScddd
    .WWWWWSScdd.
    ..SWWWScdd..`, -7, -1);
  if (p.shut(17)) p.put('bb..bb\nww..ww', -5, -7);
  if (n) { p.put(n > 1 ? 'WWN\nWWW\nWWW\nSWW' : 'WWN\nWWW\nSW.', -8 - (n > 1 ? 1 : 0), -3); p.put(n > 1 ? 'NWW\nWWW\nWWS\nWSS' : 'NW\nWS\nWS', 0 + (n > 1 ? 0 : 1), -3); }
  p.dot('w', [-4, -5], [-3, -5]);
  if (n < 2) p.put(`
    .fF.
    fFFz
    .Fz.
    fFFz
    .zz.`, -6, -1 + (nib ? 1 : 0)); p.put(n < 2 ? 's....s' : '.s.s..', -7, -3);
  return p.q;
});
// would like it known that the hole was there when it got the cheese
def('companion', 'mouse', { words: 'mouse, mouse with cheese, mice, little mouse, church mouse, field mouse, rat', tags: 'animal home food farm poor', at: 'hat shoulder ground', ramp: 'silver' }, k => {
  const p = pet(k), nib = p.on(.4, .7) && p.i % 4 < 2 ? 1 : 0, tw = sin(TAU * p.t * 2) > 0;
  p.put(tw ? '....p\n....p\n...p.\nppp..' : '..pp\n.p..\n.p..\npp..', 4, -1);
  p.put(p.air ? `
    ..ccccd..
    .cccccdd.
    .ccccddd.
    .cccdddd.
    .P.PP..PP` : `
    ..ccccd..
    .cccccdd.
    .ccccdddd
    .cccddddd
    PPccdddPP`, -4, 0);
  p.put(`
    .....bbc..
    bbc.bPPpc.
    bPpcbPPpcd
    bPccbPPpcd
    .ccccbccd.
    cckWcccd..
    cckkcccd..
    Pccccdd...`, -8, -4 + nib);
  if (p.shut(8)) p.put('cc\ngg', -6, -5 + nib);
  p.put(`
    ....yY.
    ..yYYYo
    YYYYFYo
    YFYYYYo
    YYYYFoo`, -13, 0); p.dot('P', [-7, -2]); if (nib) p.dot('y', [-14, -4]); else p.put('P', -8, -3);
  return p.q;
});
// all fringe, no plan
def('companion', 'guineapig', { words: 'guinea pig, guineapig, cavy, guinea pigs, long haired guinea pig', tags: 'animal home cute farm', at: 'ground hat shoulder', ramp: 'copper' }, k => {
  const p = pet(k), hop = p.on(.5, .56) || p.on(.62, .68) ? 1 : 0;
  p.put(hop || p.air ? 's.s....s.s' : 'ss.s...ss.', -6, 0);
  p.put(`
    ....WWbbb.KK....
    ..WWWbbccbKKk...
    .WWWWbccccKkKk..
    WWWWWWcbccdkkKk.
    WWWWWSccccdKkkkk
    WWWWWWSccdddkkkk
    .SWWWWSccdddkkk.
    ..S.WS.cd.d.k.k.`, -8, -hop);
  p.put(`
    ...s....
    ..s.bs..
    .bbbbbs.
    WWbkWWW.
    sWWkkWW.
    .WWWWS..`, -9, -3 - hop); p.put(`
    ..WWf.
    fWWWWf
    .fWfWW`, -7, -7 - hop);
  if (p.shut(18)) p.put('WW', -6, -5);
  if (hop) p.put('W.W\n...\nW..', -13, -7);
  return p.q;
});
// carries fruit home without having planned to
def('companion', 'hedgehog', { words: 'hedgehog, hedgehogs, porcupine, hedge hog, spiky animal', tags: 'animal forest garden cute', at: 'ground hat shoulder', ramp: 'chocolate' }, k => {
  const p = pet(k), curl = p.on(.5, .72) || p.air, s = p.step > 0 ? 1 : 0;
  if (!curl) p.put(s ? 's..s..s.' : '.s.s.s.', -5);
  p.put(`
    ....a..b..b....
    .a..ab.bb.bc.c.
    .ab.abbcbbccccd
    ..abbabbccbccd.
    a.aabbabbccbcdd
    .aabaabbabcccd.
    ..abbabbccbbcdd
    .aababbabbccdde
    ..abbabbccbcde.
    ..${curl ? 'cbbccbbccddee' : 'cDDDDDDDDcddd'}`, -6, curl ? 0 : -1);
  if (curl) p.put('.bbccdddee', -4, 1).cut(p.cv.rect(p.x - 9, p.y + 1, p.x + 9, p.y + 1));
  if (!curl) { p.put(`
    ....DN..
    ..NNNNc.
    .NkWNND.
    kNkkNND.
    .NNNNDD.
    ..NDDD..`, -9, -1); if (p.shut(6)) p.put('NN\nww', -7, -4); } else p.put('.NN\nkNN', -7, -1);
  p.put(`
    ..w.Ll
    .RwRl.
    WRRRRr
    RRRRrr
    RRRRrr
    .RRrr.`, 0, -7);
  return p.q;
});
// one sock from every house. Never two
def('companion', 'ferret', { words: 'ferret, weasel, stoat, polecat, mongoose, ferret with a sock', tags: 'animal mischief home forest', at: 'shoulder ground hat', ramp: 'cream', ramp2: 'red' }, k => {
  const p = pet(k), back = p.on(.5, .72);
  p.put(p.air ? '..66m\n666m.\n66...' : '....mm\n.D66m.\nD666..', 2, 0);
  p.put(`
    .NNDD.
    .NNDD.
    .NNDD.
    .NNDD6
    .NNND6
    NNNND6
    NNNND6
    NNNNDD6
    NNNNDD6
    .NNDD66
    mm.mmm.`, -4, 0);
  p.put(p.step > 0 || p.air ? 'm..\n.mm' : '.mm\nmm.', -5, -6);
  if (back) p.put(`
    .D...D..
    .NDDDDN.
    DDDNNNNN.
    D66WmNWmN
    D66mmNmmN
    .D6NNNNNWk
    ..DDNNNN.`, -5, -10); else p.put(`
    ..D...D.
    .NNDDDDN
    .NNNNNDDD
    NWmNWm66D
    NmmNmm66D
    kWNNNNN6D.
    .NNNNDD..`, -8, -10);
  if (p.shut(6)) p.put('NN.NN\nmm.mm', back ? -2 : -7, -13);
  p.put(back ? 'WWW..\n.22..\n.WWW.\n.333.\n..WWWW\n...333' : '..WWW\n..22.\n.WWW.\n.333.\nWWWW\n333.', back ? 1 : -10, -6);
  return p.q;
});
// number one. Nobody else entered
def('companion', 'turtle', { words: 'turtle, tortoise, racing turtle, turtles, terrapin, sea turtle', tags: 'animal sea old wise swamp', at: 'ground hat shoulder', ramp: 'forest', ramp2: 'lime' }, k => {
  const p = pet(k), hide = p.air ? 4 : rnd(5 * min(1, 1.6 * p.act(.5, .8))), s = p.step > 0 ? 1 : 0;
  if (hide < 4) p.put(s ? '.23...34.\n22....33.' : '.23..34.\n.22..33.', -4, 0); else p.put('4......5', -3, 0);
  if (hide < 4) p.dot('4', [8, -1], [9, 0]);
  p.put(`
    .2223.
    222333
    2kW33.
    2kk334
    p23344
    .3344.`.replace('2kk334\n', p.shut(8) ? '223334\n' : '2kk334\n'), -12 + hide, -2);
  p.put(`
    ....abbbcc....
    ..abbdbbbdcd..
    .abbdWWWWcdcd.
    .bbdWWkkWWddcd
    abdbWWWkWWccdd
    bbdbWWWkWWccdd
    bdbbWWWkWWcddd
    dbbcdWWWWdcdde
    33333333444444
    .444444455555.`, -6, -1);
  return p.q;
});
// has a three second memory and holds a grudge anyway
def('companion', 'goldfish', { words: 'goldfish, fish bowl, goldfish bowl, fish in a bowl, fish, pet fish, goldfish in a bag, little fish', tags: 'animal sea home cute', at: 'ground hat', ramp: 'orange' }, k => {
  const p = pet(k), back = p.rest && p.t >= .5, u = p.rest ? (back ? (p.t - .5) * 2 : p.t * 2) : .5, fx = rnd(back ? -5 + 5 * u : -5 * u), slosh = p.air || p.step;
  p.put(`
    ..WWWSSSSSGG..
    ...u......g...
    ..uW......Gg..
    .uAuuuuuuuuBg.
    uABBBBBBBBBBUg
    uWBBBBBBBBBBUg
    uWBBBBBBBBBBUg
    uBBBBBBBBBBBUg
    uBBBBBBBBBBUUg
    uBBBBBBBBBBUUg
    .uYfoYfFoYfzg.
    ..uGGGGGGGgg..`, -7, 0);
  if (slosh) p.put(p.air || p.step > 0 ? '......uu\n...uuBBB\nuuuBBBBB' : 'uu......\nBBBuu...\nBBBBBuuu', -4, -7); if (p.air) p.dot('u', [-8, -14], [-5, -16], [2, -14]);
  p.put('.L.\nl.j\n.lj\n.l.\nl..', 2, -2);
  const bub = floor(p.t * 24) % 8; if (bub < 5) p.dot('W', [fx + (back ? 5 : -2), -5 - bub]);
  p.put(`
    .bbb..b
    bWkbccc
    bkkccd.
    .cccddc
    ..cc..d`, fx - 1, -2 - (p.i % 8 < 4 ? 0 : 1), { flip: back, clip: true });
  return p.q;
});
// there is one fly. There is always one fly
def('companion', 'frog', { words: 'frog, toad, tree frog, frogs, little frog, froggy, bullfrog', tags: 'animal swamp jungle cute', at: 'hat ground shoulder', ramp: 'lime' }, k => {
  const p = pet(k), t = p.rest ? p.t : 0, zap = p.on(.5, .59), gulp = p.on(.59, .72), a = t * TAU * 3, F = t < .5 ? [-13 + 2.2 * cos(a), -9 + 2.2 * sin(a)] : t < .72 ? null : [-20 + 7 * ((t - .72) / .28) + 2.2, -12 + 3 * ((t - .72) / .28)];
  p.put(p.air ? `
    ..bbbcccdd..
    .yybbbccdddd
    .yyybbccdddd
    .cyyybccd.dd
    c.c....dd..d
    c.........dd` : `
    ..bbbbcccdd..
    .yyybbccccddd
    .yyyybcbbccde
    .cyyybcbbbcde
    cc.yy.cbbbdde
    ccc.ccc.ccccd`, -6, p.air ? 2 : 0);
  p.put(`
    .bbb..bbbc..
    .bWkb.bWkcc.
    .bkkbbbkkccd
    abbbbbbbbccd
    bbbbbbbbbccd
    ejjjjjjjjjcd
    yyyyyybbbcd.`, -8, -4);
  if (gulp || p.shut(4)) p.put('bb...bb\njj...jj', -6, -8); if (gulp) p.put('yyyyyyyy\n.yyyyyy.', -7, -3);
  if (zap && p.t < .56) { p.q.fill(p.cv.curve([[p.x - 8, p.y - 5], [p.x - 12, p.y - 8]]), KEY.P).fill(p.cv.curve([[p.x - 8, p.y - 6], [p.x - 11, p.y - 8]]), KEY.p); p.put('PP\nPk', -13, -8); } else if (zap) p.put('PP', -9, -5);
  if (F) { p.dot('k', F); p.dot(p.i % 2 ? 'W' : 'S', [F[0] + 1, F[1] - 1]); if (p.i % 2) p.dot('W', [F[0] - 1, F[1] - 1]); }
  return p.q;
});
// owns its home outright and mentions it often
def('companion', 'snail', { words: 'snail, garden snail, snails, slug, snail with a house', tags: 'animal garden home cosy', at: 'ground hat shoulder', ramp: 'sand', ramp2: 'rose' }, k => {
  const p = pet(k), shy = p.on(.55, .72), st = shy ? 0 : 1, lit = p.t < .3 || p.t > .8, s = p.step > 0 ? 1 : 0, sm = floor(p.t * 24) % 12;
  p.put(`
    .bbb...........
    bbbbcc.........
    bbbbbcccccccc..
    .bbbbcccccccddd`, -10 - s, 0); if (s) p.dot('d', [5, 0]);
  if (st) p.put(`
    W...W..
    Wk..Wk.
    .b..b..
    .b.b...
    ..bb...`, -11 - s, -4); else p.put('Wk.Wk\n.bbb.', -10 - s, -4);
  p.dot('s', [-9 - s, -2]); p.dot('w', [-10 - s, -1]);
  p.put(`
    .......rR..
    .......rR..
    ...2222rR..
    ..233333344
    .2322222334
    .32333323344
    .32322323344
    .3233232wwx5
    .334332WYYw5
    ..3444zYYYw5
    ...4444wwwx.`.replaceAll('W', lit ? 'Y' : 'I').replaceAll('Y', lit ? 'y' : 'I').replace('z', 'x'), -5, -1);
  if (sm < 9) p.put(sm < 3 ? 'W' : sm < 6 ? 'WW\nWS' : '.S\nS.', 2 + sm / 4, -13 - sm / 3);
  return p.q;
});
// opens its collar when somebody disagrees with it
def('companion', 'lizard', { words: 'lizard, frilled lizard, gecko, iguana, salamander, newt, lizards', tags: 'animal desert jungle wild', at: 'shoulder ground hat', ramp: 'teal', ramp2: 'lava' }, k => {
  const p = pet(k), open = p.on(.46, .72) || p.air, tongue = !open && (p.on(.1, .15) || p.on(.2, .25)), s = p.step > 0 ? 1 : 0;
  p.put(`
    .........bb.
    ........b..c
    ..........cc
    .bbbbbb..cd.
    bbdbdbdccdd.
    bbbcccccdd..
    yyycccdd....`, -3, -1);
  p.put(p.air ? 'bc....dd\nb......d' : s ? 'bc..dd.\n.b...d.' : 'bc....dd\nbb.....d', -3, p.air ? 1 : 0);
  if (open) p.put(`
    ....222....
    ..2233344..
    .223353334.
    .2353335344
    22333333334
    23533.33534
    22333333344
    .2353335344
    .223353344.
    ..3344444..
    ....444....`.replaceAll('.33534', '333534'), -10, 0); else p.put('.3\n33\n43\n43\n.4', -5, -2);
  p.put(open ? `
    .bbbb..
    bkWbbc.
    bkkbbcc
    rrrrccc
    .PPrbbc
    bbbbbc.` : `
    ..bbbb.
    .bkWbbc
    bbkkbbc
    bbbbbcc
    .yyyyc.`, -11, open ? -3 : -3);
  if (p.shut(8)) p.put('bb\nee', -9, -5); if (tongue) p.put('7.7..\n.7...\n..7..', -13, -3);
  return p.q;
});
// blending in, just not here
def('companion', 'chameleon', { words: 'chameleon, colour changing lizard, color changing lizard, chameleons', tags: 'animal jungle art magic', at: 'hat shoulder ground', ramp: 'lime', ramp2: 'violet' }, k => {
  const p = pet(k), into = p.rest && p.t > .35 && p.t < .9 ? (p.t < .55 ? (p.t - .35) / .2 : p.t < .7 ? 1 : 1 - (p.t - .7) / .2) : 0, lk = p.on(.1, .3) || p.air;
  const draw = o => { o.put(`
    ccc..
    .ccc.
    ...cc
    .dd.c
    d.d.d
    d..dd
    .ddd.`, 4, 0); o.put(`
    ..bb.............
    .bbbb..bbbbb.....
    .bbbbbbbbbbccc...
    bbbbbbdbbdbbccc..
    bbbbbbbdbbdcbccc.
    bbbbbbbbbcccccccc
    eeeebbbyyycccccd.
    .bbbbyyyyyccdd...
    ......bc...cdd...
    .....bbc...cd....
    .....bb...cdd....`, -10, 0); };
  draw(p); if (into) { const two = pet({ ...k, A: k.B }), edge = p.x - 11 + 21 * into; draw(two); two.q.m.where(X => X <= edge).each((X, Y) => p.q.px(two.q.a[Y * p.cv.w + X], [X, Y])); }
  p.put(p.shut(20) ? 'ddd\nkkk\nddd' : lk ? 'dWW\nWWk\ndWW' : 'dWd\nkWW\ndWd', -9, -5); return p.q;
});
// wears a bow tie because it is the only thing that fits
def('companion', 'snake', { words: 'snake, serpent, python, cobra, viper, little snake, snakes, snake with a bow tie', tags: 'animal desert jungle gentleman', at: 'shoulder ground hat', ramp: 'mustard', ramp2: 'blue' }, k => {
  const p = pet(k), sw = rnd(sin(TAU * p.t)), tg = p.on(.5, .56) || p.on(.62, .68) || p.air, rise = p.up ? 1 : 0;
  p.put(`
    ....bbbbcc.....
    ..bbrrbbrrcc...
    .bbbbbbccccccd.
    .dcccccccccddd.
    bbbbrrbbbrrccdd
    bbbbbbbbccccccd
    .dddddddddddde.`, -6, 0);
  p.put(p.i % 4 < 2 ? 'bc\n.d' : '.c\ncd', 8, -2);
  p.put(`
    .bbcc
    .bbcd
    .brcd
    bbbcd
    bbccd`, -5 + (sw > 0 ? 0 : 0), -5);
  p.put(`
    ..bbbbc..
    .bbrbbbcc
    bbkWbbrcd
    bbkkbbbcd
    wbbbbbccd
    .yywwwcd.`, -9 + sw, -9 - rise);
  p.put('3..33\n33144\n3..44', -6, -7);
  if (p.shut(10)) p.put('bb\nww', -7 + sw, -11 - rise); if (tg) p.put('7....\n.7777\n7....', -14 + sw, -8 - rise);
  return p.q;
});
// nervous, but enormous about it
def('companion', 'bat', { words: 'bat, bats, little bat, fruit bat, vampire bat', tags: 'animal night spooky cave vampire', at: 'air hat', fly: true, ramp: 'plum' }, k => {
  const p = pet(k), f = p.rest ? p.i % 6 : (p.i % 3) * 2, dy = [0, -1, -1, 0, 1, 1][f], air = k.at !== 'hat', y = air ? 5 + dy : 0;
  p.put(f < 2 ? `
    b...............c
    bb.............cc
    bcb...........bcd
    bbcb.........bccd
    bbccb.......bcccd
    .bcccb.....bccd.d
    .b.ccc.....ccd...
    .....c.....d.....` : f < 4 ? `
    .bbbb.......bbcc.
    bbbccbb...bbccccd
    bbcccccc.cccccccd
    b.ccc.cc.cc.ccd.d
    ...c.........d...` : `
    ..bbbb.....bbcc..
    .bbbccb...bbcccd.
    .bbcccc...cccccd.
    bbccccc...cccccdd
    bbcc.cc...cc.ccdd
    bcc...........cdd
    b...............d`, -9, y - (f < 2 ? 4 : f < 4 ? 3 : 1));
  p.put(`
    bb.....bc
    bEb...bEc
    bEbbbbbEc
    .bbbbbbcc
    .WkbbWkcd
    .kkbbkkcd
    .bbsbbccd
    .bWbWbccd
    ..bbbccd.
    ...c.d...`, -5, y);
  if (p.shut(10)) p.put('bb..bb\nEE..EE', -4, y - 4);
  return p.q;
});
// remembers where it buried exactly none of them
def('companion', 'squirrel', { words: 'squirrel, red squirrel, squirrel with an acorn, chipmunk, squirrels', tags: 'animal forest garden cute', at: 'hat shoulder ground', ramp: 'rust' }, k => {
  const p = pet(k), nib = (p.on(.3, .46) || p.on(.6, .76)) && p.i % 2 ? 1 : 0, fl = p.on(.5, .56) ? 1 : 0, s = p.step > 0 ? 1 : 0;
  p.put(`
    ..bbbb..
    .baabbc.
    babbbccd
    babbcccd
    bbbbcccd
    .bbbcc.d
    ..bbcc..
    ..bbccd.
    .bbbccd.
    .bbcccd.
    .bcccdd.
    .cccdd..
    .ccdd...`, 1 + fl, 0);
  p.put(p.air ? `
    ..bbcc..
    .NNbccc.
    .NNbbccd
    .NNbbccd
    b.b..dd.` : `
    ..bbcc..
    .NNbccc.
    .NNbbccd
    .NNbbbcd
    .NNbbbdd
    .bbbcdd.`, -4, p.air ? 1 : 0);
  p.put(`
    ..b..b..
    ..bb.bc.
    .bbbbbc.
    bbkWbbcc
    bbkkbbcc
    kbbbbNcc
    .NNNNcc.`, -7, -5);
  if (p.shut(13)) p.put('bb\nqq', -5, -7);
  p.put(`
    .6.
    www
    wxx
    fFF
    .F.`, -7, -1 + nib); p.put('b..\n.bb', -6, -2 + nib);
  return p.q;
});
// very clever, very tired
def('companion', 'foxcub', { words: 'fox cub, fox, baby fox, little fox, foxes, kit fox, red fox, fennec', tags: 'animal forest mischief cute', at: 'ground shoulder hat', ramp: 'orange' }, k => {
  const p = pet(k), yawn = p.on(.5, .74), sw = sin(TAU * p.t) > 0 ? 1 : 0;
  p.put(p.air ? `
    .....WW
    .cccWWW
    ccccdSS
    ccddd..
    cdd....` : `
    ...cccc..
    ..cccccdd
    ..ccccddd
    .cccccdWd
    .ccccdWWW
    ..ccddWWS
    ...cddWSS
    ....dSSS.`, 1 + (p.air ? 1 : sw), p.air ? -2 : 0);
  p.put(p.air ? `
    ..WWccc..
    .WWWcccd.
    .WWccccd.
    .cc...cc.
    mm.....mm` : `
    ..WWccc..
    .WWWcccd.
    .WWWccccd
    .cWWccccd
    .cc.cccdd
    .mm.mmdd.`, -5, p.air ? 1 : 0);
  p.put(yawn ? `
    m.....m..
    mb...bmc.
    bNbbbbNcc
    bbbbbbbcc
    mmbbmmbcc
    WWbbWWbcd
    kWWWWWWc.
    .WrrWWW..
    ..PP.....
    ..WWW....` : `
    m.....m..
    mb...bmc.
    bNbbbbNcc
    bbbbbbbcc
    bkWbbkWcc
    WkkbbkkWcd
    kWWWbWWWc
    .WWWWWW..
    ...WWW...`, -9, -4 + (yawn ? 1 : 0));
  if (p.shut(6)) p.put('bb..bb\nmm..mm', -8, -8);
  return p.q;
});
// practises the howl at half volume, because of the neighbours
def('companion', 'wolfcub', { words: 'wolf cub, wolf, wolves, baby wolf, little wolf, wolf pup, pet wolf, grey wolf, tame wolf, direwolf', tags: 'animal forest winter wild night', at: 'ground', ramp: 'slate' }, k => {
  const p = pet(k), howl = p.on(.42, .68), sw = sin(TAU * p.t) > 0 ? 1 : 0;
  p.put(p.air ? `
    .....cc
    .cccccd
    cccccdd
    ccddde.` : `
    ....cc.
    ..ccccd
    .cccccd
    .ccccdd
    ccccdd.
    cccdd..
    ccdd...`, 4 + (p.air ? 0 : sw), p.air ? -3 : -1);
  p.put(p.air ? `
    ..WWbccccc.
    .WWWbccccdd
    .WWWcccccdd
    cc.cc..dd.d
    ee.....e..e` : `
    ..WWbccccc.
    .WWWbccccdd
    .WWWcccccdd
    .WWccccccdd
    .cc.cc.ccdd
    .cc.dd.cc.d
    .WW.ee.WW.e`, -5, p.air ? 1 : 0);
  if (howl) p.put(`
    kk.......
    WWcc..e..
    .WWccbce.
    ..WWcbccc
    ...WWccccd
    ....WWcccd
    .....WWcd.`, -10, -5); else p.put(`
    ..e....e..
    ..de..cde.
    ..bcbbccd.
    ..bbbbcccd
    .bkWbkWccd
    .WWbbWWccd
    kWWWWWWcdd
    .WWWWWWcd.
    ..eWWWcd..`, -11, -4);
  if (!howl && p.shut(6)) p.put('bbbbb\neebee', -9, -8); return p.q;
});
// was told it would happen when pigs fly, and has been practising
def('companion', 'piglet', { words: 'piglet, pig, little pig, piggy, flying pig, pigs, pot bellied pig', tags: 'animal farm cute sky', at: 'ground hat shoulder', ramp: 'peach' }, k => {
  const p = pet(k), sn = p.on(.45, .52) || p.on(.58, .65) ? 1 : 0, s = p.step > 0 ? 1 : 0, fly = p.up > 2;
  p.put(p.air ? 'c....c.d\n.m..m..m' : s ? '.cd..cdd\n.mm..mm.' : 'cd...cdd\nmm...mm.', -4, p.air ? 1 : 0);
  p.put(`
    ..bbbbcccc..
    .bbbbbccccd.
    bbbbbbcccccd
    bbbbbbcFwccd
    bbbbbcFwwwcd
    .bbbcccwwdd.
    ..ccccccdd..`, -5, -1);
  p.put(sn ? '.d.\nd.d\n.dd' : 'dd.\nd.d\n.d.', 6, -4);
  p.put(`
    .dd...cc..
    .cdbbbcdd.
    ..bbbbbcdd
    .bWkbbWkcd
    .bkkbbkkcd
    PPPPbbbccd
    PmPmbbbcdd
    PPPPbbccd.
    .cbbbccd..`, -11, -2); if (sn) p.put('PPPP\nmPmP', -11, -6);
  if (p.shut(12)) p.put('bb..bb\nxx..xx', -9, -5);
  if (fly) p.put(p.raised ? '....WW\n..WWWS\n.WWWS.\nWWWSS.\n.WSS..' : 'WWWW..\nWWWWS.\n.SWWWS\n...SSS', 0, p.raised ? -7 : -3); else p.put('WW.\n.WS', 0, -6);
  return p.q;
});
// somebody, somewhere, is counting it
def('companion', 'lamb', { words: 'lamb, sheep, little sheep, baby sheep, lambs, woolly sheep, ewe, black faced sheep', tags: 'animal farm cute spring cosy', at: 'ground hat shoulder', ramp: 'wool' }, k => {
  const p = pet(k), j = rnd(5 * p.act(.48, .62)), hop = j > 1 || p.air, s = p.step > 0;
  if (j) p.q.fill(p.cv.rect(p.x - 5, p.y, p.x + 4, p.y), '3e3546');
  p.put(hop ? 'K....K..K\nk...k....K' : s ? '.K.K..K.K\n.k.k..k.k' : 'K..K.K..K\nk..k.k..k', -4, (p.air ? 1 : 0) - j);
  p.put(`
    ...bb.bb.bb..
    .bbbbbbbbbbc.
    bbbcbbbcbbbcc
    bbcbbbcbbbccbb
    bbbbcbbbccbbbc
    bbbbbbbcbbccc.
    .bccbbccbbcc..
    ..dc.ddc.dd...`, -6, -1 - j);
  p.put(`
    ...bbb...
    ..bbbbbc.
    KKbbbbcKK
    .KKKKKKKk
    .WkKKWkk.
    .kkKKkkk.
    .KKKKKk..
    ..PPKk...`, -11, -3 - j + (hop ? -1 : 0));
  if (p.shut(6)) p.put('KKKKK\nggKgg', -10, -6); p.put('YY\nYz', -6, -1 - j); p.dot('R', [-7, -3 - j], [-6, -3 - j], [-5, -3 - j]);
  return p.q;
});
// just the one more pot
def('companion', 'bearcub', { words: 'bear cub, bear, little bear, baby bear, brown bear, bears, honey bear, bear with honey', tags: 'animal forest cute food', at: 'ground shoulder hat', ramp: 'leather', ramp2: 'yellow' }, k => {
  const p = pet(k), lick = p.on(.46, .8), dip = !lick && p.on(.3, .46), s = lick && p.i % 4 < 2 ? 1 : 0;
  p.put(`
    ...bbbccc..
    ..bbbbbcccd
    .bbbbbbcccd
    .bbbbbcccdd
    .bbbbccccdd
    ${p.air ? 'cc.c...ddd.' : 'NNbccc.Nddd'}
    ${p.air ? '........dd.' : 'NNbcccNNddd'}`, -5, 0);
  p.put(`
    .bb......cc.
    bNNb....cNNc
    bNbbbbbbbcNc
    .bbbbbbbbccc
    .bbbbbbbbbcc
    .bWkbbbWkccd
    .bkkbbbkkccd
    .bbNkkNNbccd
    ..NNkNNNbcd.
    ...NNNNbcd..`, -9, -4);
  if (p.shut(9) || lick) p.put('bb...bb\nee...ee', -7, -7);
  p.put(`
    .23333.
    wwwwwww
    .232344
    2WWWW344
    23333344
    23333344
    .333444.`, -13, 0); p.dot('Y', [-12, -3], [-10, -3]);
  if (lick) { p.put('YY.\n.cc\n..c', -7, -1 + s); p.dot('P', [-5, -5 + s]); p.dot('Y', [-7, s]); } else p.put(dip ? '.cc\ncc.' : 'cc\ncc', dip ? -10 : -6, dip ? -6 : -2);
  return p.q;
});
// will do an impression of you when you leave the room
def('companion', 'monkey', { words: 'monkey, monkeys, monkey with a banana, little monkey, ape, chimp, chimpanzee, capuchin', tags: 'animal jungle mischief cute', at: 'shoulder ground hat', ramp: 'chocolate' }, k => {
  const p = pet(k), eat = p.on(.4, .74), b = eat && p.i % 4 < 2 ? 1 : 0, w = sin(TAU * (p.rest ? p.t : p.flap)) > 0;
  p.put(w ? `
    .bb..
    b..b.
    b..b.
    ...b.
    ...c.
    ..cc.
    ccc..` : `
    ..bb.
    ..b.b
    ..b..
    ..b..
    ..cc.
    ...c.
    ccc..`, 3, p.air ? -2 : 0);
  p.put(p.air ? `
    ..bbbcc.
    .bNNbccd
    .bNNbccd
    .bbbcccd
    bb.b.cc.
    b.....cc` : `
    ..bbbcc..
    .bNNbccc.
    .bNNbcccd
    .bNNbcccd
    .bbbccccd
    NN.cNN.dd`, -5, p.air ? 1 : 0);
  p.put(`
    ....bbbbb...
    ..bbabbbbcc.
    ..bNNbNNbcc.
    nNNNNNNNNbnn
    nNNWkNWkNcnp
    .nNNkNkkNcp.
    ..nNNNNNnc..
    ..NNwwNNNc..
    ..nNNNNnnc..`, -8, -5);
  if (p.shut(6) || eat) p.put('NN.NN\nww.ww', -5, -8); if (eat) p.put(b ? 'NNNN' : 'wwww', -5, -6);
  p.put(eat ? `
    ..W....
    .WW....
    yWWY...
    .YYYy..
    ..YoY..
    ...oow.` : `
    w......
    YY.....
    yYY....
    .YYo...
    .YYYo..
    ..YYoow
    ...ooo.`, -13, -1 - (eat ? 1 : 0) + b); p.put('.bb\nNb.', -8, -1);
  return p.q;
});
// lives in the bin by choice. The bin has a view
def('companion', 'raccoon', { words: 'raccoon, racoon, trash panda, raccoon in a trash can, raccoon in a bin, raccoons, bin raccoon', tags: 'animal city mischief street night', at: 'ground hat', ramp: 'ash', ramp2: 'forest' }, k => {
  const p = pet(k), h = !p.rest || p.up ? 0 : p.t > .4 && p.t < .62 ? 9 : p.t > .36 && p.t < .66 ? 4 : 0, lk = p.on(.8, .92) ? 1 : 0;
  if (h < 9) p.put(`
    ...WS..
    ..SSGG.
    .SSGGgg
    .SGGgg.
    ..Ggg..`, 0, -10 + h);
  if (h < 9) p.put(`
    .kk....kk..
    kPkaaaakPk.
    kkbbabbbkk.
    .bbbabbbbcc
    aaaabaaaacc
    akkkakkkabc
    kWkkkWkkkkc
    kkkkkkkkkkd
    aaaakkaaacd
    .aaaaaaacd.
    ..aaaaacd..`, -7 + lk, -5 + h); if (h < 9 && p.shut(4)) p.put('kk..kk\ngg..gg', -6 + lk, -10 + h);
  p.q.cut(p.cv.rect(p.x - 9, p.y - 7, p.x + 9, p.y + 9));
  p.put(`
    2333333333344
    .555555555555
    .23243343454.
    .23243WW3454.
    g2324W33W454g
    .2324W33W454.
    .23243WW3454.
    ..333333444..`, -6, 0); if (h > 8) { p.put(`
    ....SG....
    ..SSGGGGg.
    SSSGGGGGggg`, -5, -8); p.dot('y', [-3, -6], [-2, -6], [1, -6], [2, -6]); } else p.put('kk\nkK', -7, -7);
  p.put('.F.\nfFz\n.zz', 5, -8); return p.q;
});
// this is the most frightening it can look
def('companion', 'redpanda', { words: 'red panda, red pandas, lesser panda, firefox, panda, little panda', tags: 'animal forest mountain cute jungle', at: 'ground hat shoulder', ramp: 'copper' }, k => {
  const p = pet(k), up = p.on(.45, .78) || p.air, w = up && p.i % 4 < 2 ? 1 : 0, r = up ? 2 : 0;
  p.put(`
    ..cc..
    .cccd.
    .ffff.
    ccccd.
    ccccd.
    .ffFF.
    .cccdd
    .ccddd
    ..FFF.
    ccdd..`, 3, 0);
  p.put(`
    ..KKKKkk.
    ..KKKKKkk
    .KKKKKKkk
    .KKKKKKkk
    .KKKKKKkk
    .KKKKKkkk
    ${p.air ? 'KK..k.kk.' : '.mmKK.mmk'}
    ${p.air ? '.......kk' : 'mmm..mmm.'}`, -5, 0);
  p.put(`
    W........WW
    WWb.....WWW
    WmWbbbbcWmW
    .bbbbbbbcc.
    .bWWbbWWcc.
    WWkWbbkWWcd
    WWkkbbkkWWd
    WbNNkkNNbcd
    .bN${up ? 'rr' : 'NN'}NNNcd.
    ..cNNNNcd..`, -9, -5 - r);
  if (p.shut(8)) p.put('WW..WW\nkk..kk', -8, -9);
  if (up) { p.put(`
    .KK......
    KmmK.....
    KKKK.....
    .KKKK....
    ..KKKK...
    ...KKKKK.
    ....KKKKK`, -13 + (w ? 1 : 0), -4 - w); p.put(`
    .KK
    KmK
    KKk
    kk.
    Kk.`, 1 - w, -4 - w); } else p.put('KK\nKk\nmm', -6, -1);
  return p.q;
});
// walking was too much, so it bought a balloon
def('companion', 'sloth', { words: 'sloth, sloth with a balloon, hanging sloth, sloths, lazy animal, two toed sloth, three toed sloth', tags: 'animal jungle sky travel cosy', at: 'air', fly: true, ramp: 'cream', ramp2: 'red' }, k => {
  const p = pet(k), sw = rnd(1.4 * sin(TAU * p.t)), wave = p.on(.5, .8), hi = wave && p.t > .55 && p.t < .74;
  p.put(`
    ..12333..
    .11233334.
    .12333334.
    1233333344
    1233333344
    2333333444
    .33333444.
    ..334444..
    ....45....`, -5 + sw, -6);
  p.put('S\nS\nS', 0 + sw, -3);
  p.put(`
    .f.f.
    .DD6.
    .D6..
    .D6..
    .D6..
    DD6..
    DD66.
    DDD66`, -1, 4);
  p.put(`
    ..DDDDDD..
    .DNNNNNDD.
    DNNNNNNNDD
    NmmWNWmmDD
    mmmkNkmmN6
    NNNkkNNND6
    .NNwwwNND6
    ..NNNNND6.`, -7, 9);
  p.put(`
    .DDDDDD66.
    .DNNDDD66.
    .DNNDDD666
    .DDDDDDD66
    ..DD6.D666
    ..D6..66..
    .ff..ff...`, -6, 16);
  if (hi) p.put('.f.f\n..DD\n.DD6\nDD6.', 3, 10); else p.put('D6..\nDD6.\n.D6.\n.ff.', 3, wave ? 12 : 14);
  if (p.t > .2 && p.t < .42) p.put('mmmNmmm\n.NNNNN.', -7, 6), p.put('mmm.mmm', -7, 6);
  return p.q;
});
// it has one stone, and it is a very good stone
def('companion', 'otter', { words: 'otter, sea otter, otters, otter with a stone, river otter, beaver', tags: 'animal sea water cute', at: 'ground hat', ramp: 'leather' }, k => {
  const p = pet(k), tap = p.on(.4, .8) && [1, 0, 1, 1, 0, 1, 1, 0, 1, 1][floor((p.t - .4) * 24)] ? 1 : 0, hit = p.on(.4, .8) && !tap, w = sin(TAU * p.t * 2) > 0;
  p.put(w ? '......cc\n.....ccd\nccccccd.\ndddddd..' : '........\n.....ccc\nccccccdd\ndddddd..', 6, 0); p.put('cc\n.c\nee', 7, -4);
  p.put(`
    ....bbbbbbb....
    ..bbNNNNNNNbb..
    .bbNNNNNNNNNcd.
    ccbbNNNNNNNccdd
    .ccbbbbbbccccdd
    ..ddddddddddde.`, -6, 0);
  p.put(`
    .c.bbbb.c.
    .bbbbbbbbc
    .bbWkbWkbc
    cbbkkbkkcc
    .NNNkkkNNc
    .NNNNkNNNc
    ..NNwwNNcd
    ...NNNNcd.`, -13, -1);
  if (p.shut(6)) p.put('bbbbb\neebee', -10, -5);
  p.put('.VEV.\nVEVEV\nvVvVv', 0, -5);
  p.put(tap ? 'b..\nbb.\n.bb\n..b\n..b' : '.bb\nbb.', -2, tap ? -7 : -6); p.put('.WGGg\nSGGGg\n.GGg.', -1, tap ? -11 : -8);
  if (hit) p.put('y.......y\n.W.....W.', -2, -8);
  return p.q;
});
// castanets, all evening
def('companion', 'crab', { words: 'crab, crabs, little crab, hermit crab, lobster, crayfish', tags: 'animal sea beach music pirate', at: 'hat ground shoulder', ramp: 'red' }, k => {
  const p = pet(k), d = p.on(.4, .86), b = floor(p.i / 2) % 2, dx = d ? (floor(p.i / 4) % 2 ? 1 : -1) : 0, L = d ? b : p.on(.1, .16) ? 1 : 0, R = d ? 1 - b : 0, st = p.step > 0 || (d && b) ? 1 : 0;
  p.put(p.air ? `
    d.d.....d.e
    d..d...d..e
    .d.......e.` : st ? `
    .dd....dde.
    d.d....d..e
    d..d..d...e` : `
    dd......dde
    d.d....d..e
    .d..d.d..e.`, -6 + dx, p.air ? 2 : 0);
  p.put(`
    ..bbbbcccc..
    .babbccccccd
    bbabbcccccdd
    bkkkkkccccdd
    .bbbbcccddd.
    ..cccccddd..`, -7 + dx, -1);
  p.put('WW..WW\nkW..kW\nWW..WW\n.b...c\n.b...c', -5 + dx, -6); if (p.shut(14) || (d && p.i % 8 < 3)) p.put('bb..cc\nww..ww\nbb..cc', -5 + dx, -8); if (d) p.put('WW', -4 + dx, -3);
  p.put(L ? `
    .bb.
    bbbb
    bbbc
    bbcc
    .cc.
    ..c.
    ..cc` : `
    bb.b
    b..b
    bb.b
    bbcc
    .cc.
    ..c.
    ..cc`, -12 + dx, -3 - (L ? 1 : 0)); p.put(R ? `
    .bbcc.
    bbbccd
    bbcccd
    bccccd
    .cccd.
    ..cd..
    .cc...` : `
    bb..cc
    bb...c
    bbc.cd
    bccccd
    .cccd.
    ..cd..
    .cc...`, 4 + dx, -3 - (R ? 1 : 0));
  return p.q;
});
// saving up for the other seven boots
def('companion', 'octopus', { words: 'octopus, squid, little octopus, octopi, kraken, octopuses, tentacle friend', tags: 'animal sea water monster cute', at: 'hat ground shoulder', ramp: 'rose', ramp2: 'mustard' }, k => {
  const p = pet(k), hi = p.on(.45, .78), w = hi && p.i % 4 < 2, r = p.i % 12 < 6 ? 1 : 0;
  p.put(p.air ? `
    .bbcc.ccdd...
    bb.bc.c.dd...
    b..b..c..dd..
    bb.bb.cc..d..` : r ? `
    .bbbcccccdd..
    bb.bcc.cc.dd.
    b.bb.c..cc.dd
    bb.b.cc..c..d` : `
    .bbbcccccdd..
    .b.bcc.cc.dd.
    bb.b..cc.c.d.
    b.bb.cc..cc.d`, -7, p.air ? 1 : 0);
  p.put(`
    ...abbbcc..
    ..abbbbccc.
    .aabbbbbccd
    .abbdbbbccd
    .bbbbbbdccd
    .bbbbbbbccd
    .WWkbbWWkcd
    .WkkbbWkkcd
    .bNbbbbbNcd
    ..bbkkbccd.
    ..bbbbcccd.`, -7, -3);
  if (p.shut(5)) p.put('bbb..bbb\neee..eee', -6, -6);
  p.put('.33\n333.\n3333\n5555', 4, 0); p.dot('2', [5, -2]); p.dot('W', [6, -3], [7, -3]);
  if (hi) p.put(w ? `
    bb...
    .b...
    .bb..
    ..bbc` : `
    .bb..
    .b...
    .bb..
    ..bbc`, -11, -3); else p.put('.bb\nb.b\n..b', -9, -2);
  return p.q;
});
// no thoughts, only glow
def('companion', 'jellyfish', { words: 'jellyfish, jelly fish, medusa jellyfish, jelly, jellyfishes, moon jelly', tags: 'animal sea water night magic', at: 'air', fly: true, ramp: 'aqua', ramp2: 'violet' }, k => {
  const p = pet(k), c = p.rest ? p.i % 12 : p.i * 2 % 12, sq = c < 4, dy = c < 4 ? 0 : c < 8 ? -1 : 1, s = rnd(1.2 * sin(TAU * c / 12)), u = rnd(1.2 * sin(TAU * c / 12 + 1.8));
  p.put(`
    2.3..3.4
    2.3..3.4
    .2.3.3.4
    .2.3..34
    2.3..3.4
    2..3.3..
    .2..3.4.
    ......4.`, -4 + (sq ? s : 0), 9 + dy);
  p.put('2.33.3\n.2.3.3\n.2.3..', -3 + u, 4 + dy);
  p.put(sq ? `
    ...bbbb...
    ..baabbc..
    .babbbbcc.
    .babbEbbcc
    .bbEbbbbcd
    .bbkbbkbcd
    .bbkbbkbcd
    .cbbssbccd
    .cbcbccdcd
    ..c.cc.d..` : `
    ....bbbbb...
    ..baaabbbcc.
    .baabbbbbbcc
    .bbbEbbEbbccd
    bbbkbbbkbbbcd
    bbbkbbbkbbccd
    bcbbbssbbccdd
    c.cc.ccc.dd.d`, sq ? -5 : -6, 1 + dy);
  if (p.shut(10)) p.put(sq ? 'b..b' : 'b...b', sq ? -2 : -3, (sq ? -3 : -2) + dy);
  p.dot('W', [-3, -5 + dy], [-2, -6 + dy]);
  return p.q;
});
// knits in its free time, and all its time is free
def('companion', 'spider', { words: 'spider, spiders, spider on a thread, spider on a web, tarantula, little spider', tags: 'animal spooky night forest cave', at: 'air', fly: true, ramp: 'black', ramp2: 'violet' }, k => {
  const p = pet(k), dy = p.air ? 0 : rnd(3 * sin(TAU * p.t)), w = p.rest ? p.on(.3, .6) && p.i % 4 < 2 : p.step > 0;
  p.q.fill(p.cv.rect(p.x, p.y - 15, p.x, p.y + dy - 4), KEY.S); p.dot('W', [0, -15], [-1, -14], [1, -14], [-2, -15], [2, -15], [-1, -11], [1, -11], [-1, -16], [1, -16], [0, -17]);
  p.put(w ? `
    ...2...........V...
    ..2.2.........V.V..
    .2...2.......V...V.
    2.22..2.....V..VV.V
    .2..2..2...V..V..V.
    2....222...VVV....V
    2.222........VVV..V
    .2...22.....VV...V.
    .2.22.........VV.V.
    .2.2...........V.V.` : `
    ..2.............V..
    .2.2...........V.V.
    2...2.........V...V
    2.2..2.......V..V.V
    22.2..2.....V..V.VV
    2...2222...VVVV...V
    2.22.........VV...V
    .2..222.....VV.VV.V
    .2.2...........V..V
    2..2...........V..V`, -9, 6 + dy);
  p.put(`
    ...aac...
    ..ab2cc..
    .ab232cd.
    .bbc2ccd.
    bWWccWWcd
    WWWWWWWWd
    WkkWWkkWd
    WkkWWkkWd
    .WWccWWd.
    ..cWWcd..`, -4, 5 + dy);
  if (p.shut(16)) p.put('.bbccbb..\nbbbbbbbb.\naaaaaaaa.', -4, 3 + dy); return p.q;
});
// on the way back, overloaded, on overtime
def('companion', 'bee', { words: 'bee, bumblebee, honey bee, honeybee, bees, bumble bee, wasp', tags: 'animal garden farm summer spring', at: 'air', fly: true, ramp: 'yellow' }, k => {
  const p = pet(k), a = TAU * p.t, dx = rnd(3 * sin(a)), dy = rnd(1.6 * sin(a * 2)), w = p.i % 2;
  if (p.rest) for (let j = 3; j < 9; j += 2) { const b = a - j * .27; p.dot('W', [9 + 3 * sin(b) + j * .8, 1 + 1.6 * sin(b * 2)]); }
  p.put(w ? `
    ...WW..WW.
    ..WWS.WWS.
    ..WS.WWS..
    ..WSWWS...
    ...WWS....` : `
    ..........
    ....WWWWW.
    .WWWWWSSS.
    WWSSWWSS..
    ....WS....`, -3 + dx, -3 + dy);
  p.put(`
    k..k.........
    .k..k........
    .bbbbKKccKK..
    abbbbbKccKKc.
    bWkbbbKccKKcd
    bkkbbbKccKKcdk
    bbbbbKKccKKcd.
    .cccbKKccKKd..
    ...ccKKddKd...
    ....oo..oo....
    ....oo..oo....`, -7 + dx, 6 + dy);
  if (p.shut(12)) p.put('bb\nkk', -6 + dx, 1 + dy); p.dot('w', [-7 + dx, 2 + dy]); return p.q;
});
// was a caterpillar once and will not discuss it
def('companion', 'butterfly', { words: 'butterfly, butterflies, moth, monarch butterfly, blue butterfly', tags: 'animal garden spring nature magic', at: 'air', fly: true, ramp: 'blue', ramp2: 'orange' }, k => {
  const p = pet(k), f = p.rest ? [0, 0, 1, 2, 2, 1][floor(p.i / 1) % 6] : [0, 2][p.i % 2], dy = rnd(2 * sin(TAU * p.t)) - (f === 2 ? 1 : 0), dx = rnd(1.5 * sin(TAU * p.t * 2));
  p.put([`
    .kk.........kk.
    kbbkk.....kkcck
    kaWbbkk.kkccWck
    kbbbbbkkkccccdk
    kbb2bbkkkcc2cdk
    .kb23bckccd32k.
    ..kkbccccdddk..
    .kccc4cck4dddk.
    .kWc44ck.k4dWk.
    ..kkkkk...kkk..`, `
    ..kk.....kk..
    .kbbk...kcck.
    .kWbbk.kcWck.
    .kbbbkkkccck.
    .kb2bkkkc2ck.
    ..k3bckcd3k..
    ..kbccccddk..
    .kc4cck4ddk..
    .kWkck.kkWk..
    ..k.k....k...`, `
    ....k...k....
    ...kbk.kck...
    ...kbk.kck...
    ...kbbkcck...
    ...kb2k2ck...
    ....k3k3k....
    ....kckdk....
    ....kckdk....
    ....kWkWk....
    .....k.k.....`][f], [-7, -6, -6][f] + dx, 5 + dy);
  p.put('k...k\n.k.k.\n.mmm.\n.WmW.\n.mmm.\n..m..\n..w..\n..m..\n..w..', -2 + dx, 4 + dy); return p.q;
});
// the strongest animal in the world, for its size. Ask it about its size
def('companion', 'beetle', { words: 'beetle, rhino beetle, rhinoceros beetle, stag beetle, scarab, bug, beetles, insect', tags: 'animal forest strong garden desert', at: 'shoulder hat ground', ramp: 'wine', ramp2: 'mustard' }, k => {
  const p = pet(k), open = p.on(.5, .78) || p.air, l = open && !p.air ? 1 : 0, w = p.i % 2, s = p.step > 0 ? 1 : 0;
  p.put(p.air ? '.g..g..g.\ng..g..g..' : s ? '..g.g..g.\n.gg..g..gg' : '.g..g..g.\ngg..g...gg', -5, 0);
  if (open) p.put(w ? '......WWWW\n...WWWWSSW\n..WWSSWWS.\n.WWSWWSS..\nWWWSSS....' : '..........\n..WWWWWWW.\nWWWSSSWWWW\n.WSWWWSSSS\n..SSSS....', 0, -7 - l);
  p.put(open ? `
    .......bbc.....
    .....bbbbcd....
    ...babbbccd....
    ..bbbbbccdx....
    .bbbbbccdxxxx..
    .bbbbccdKxxxxK.
    ..bbccddKKxxKKK
    ...KKKKKKKKKK..` : `
    .....bbbbcc....
    ...bbWWbbeccc..
    ..bWWbbbecbccd.
    ..bWbb3becbccdd
    .bbbbbbebb4ccdd
    .bb3bbbebccccde
    .bbbbbebbccccde
    ..KKKKKKKKKKK..`, -5, -1 - l);
  p.put(`
    3.........
    33....3...
    .33..33...
    .233.23...
    ..23322...
    ..x2233x..
    .xxxxxxxx.
    xWWxWWxxx.
    xWkxWkxxm.
    .xxxxxxm..
    ..kkkkm...`, -13, 0 - l); p.dot('R', [-11, -3 - l]); if (p.shut(6)) p.put('xx.xx\nkk.kk', -12, -2 - l); return p.q;
});
// recounts its spots whenever things get quiet
def('companion', 'ladybird', { words: 'ladybird, ladybug, lady bug, ladybugs, ladybirds, lady beetle', tags: 'animal garden spring cute nature', at: 'hat shoulder ground', ramp: 'red' }, k => {
  const p = pet(k), n = p.on(.3, .75) ? floor((p.t - .3) / .15) : -1, open = p.up > 1, s = p.step > 0 ? 1 : 0;
  p.put(s ? '.k..k.k.' : 'k..k..k.', -3);
  if (open) p.put(p.i % 2 || p.raised ? '...WWWW\n.WWWWSS\nWWWSS..\nWSS....' : '........\nWWWWWWWS\n.WWSSSS.', 1, -5);
  p.put(open ? `
    ......bbb.....
    ....bbbkkc....
    ...babbkkc....
    ..babbccckkk..
    .bkkbbck.kkkk.
    .bkkcckkkkkkkk
    .ccccc.kkkkkk.` : `
    ....abbbcc....
    ..babbkbkkcd..
    .babbbkbkkccd.
    .bkkbbkbcccdd.
    bbkkbbkcckkcdd
    bbbbkkbkckkcdd
    bbbbkkbkccccdd
    kccccckcddddd.`, -5, -1);
  p.put(`
    k..k..
    .k.k..
    .kkkk.
    kWWkkk
    WkWkWW
    kWWkkk
    .kkkk.`, -10, -1); if (n >= 0) p.dot('y', [[-3, -5], [2, -7], [4, -4]][min(2, n)]); if (p.shut(5)) p.put('kkk\nggg', -10, -3); return p.q;
});
// five pairs of boots to lace, every single morning
def('companion', 'caterpillar', { words: 'caterpillar, worm, inchworm, grub, caterpillars, centipede, caterpillar in boots', tags: 'animal garden nature cute spring', at: 'hat shoulder ground', ramp: 'lime', ramp2: 'red' }, k => {
  const p = pet(k), c = p.rest ? (p.t < .35 ? 0 : p.t < .5 ? 1 : p.t < .7 ? 2 : p.t < .85 ? 1 : 0) : (p.i >> 1) % 3, st = [4, 3.4, 2.7][c], hump = [1, 3, 6][c];
  for (let j = 4; j >= 0; j--) { const X = 7 - j * st - (c ? 2 : 3) + (c === 2 ? 0 : 0), lift = rnd(hump * sin(Math.PI * (4 - j) / 4)); if (lift < 2) p.put('33\n44', X + 1, 0); else { p.put('33\n44', X + 1, -lift + 1); }
    if (j < 4) p.put(j % 2 ? '.bbc.\nbbbcd\nbbbcd\nbbccd\n.ccd.' : '.yyc.\nyyycd\nyyccd\nycccd\n.ccd.', X, -1 - lift); }
  const hx = 7 - 4 * st - (c ? 2 : 3) - 2;
  p.put(`
    f....f.
    .f..f..
    .bbbb..
    bbbbbc.
    WkbWkcd
    kkbkkcd
    bobbbod
    .bwwcd.`, hx - 1, -2); if (p.shut(5)) p.put('bb.bb\njj.jj', hx - 1, -4); return p.q;
});
// left the light on for you
def('companion', 'firefly', { words: 'firefly, lightning bug, glow worm, glowworm, glowing bug, fire fly, light bug', tags: 'animal night forest magic summer', at: 'air', fly: true, ramp: 'chocolate', ramp2: 'yellow' }, k => {
  const p = pet(k), g = p.rest ? sin(TAU * p.t * 2 + .6) : 1, lit = g > .6 ? 2 : g > -.3 ? 1 : 0, dy = rnd(2 * sin(TAU * p.t)), dx = rnd(2 * cos(TAU * p.t)), w = p.i % 2, gl = lit === 2 ? { 1: 'ffffff', 2: 'fbff86', 3: 'fbff86', 4: 'f9c22b' } : lit ? { 1: 'fbff86', 2: 'f9c22b', 3: 'f9c22b', 4: 'f79617' } : { 1: 'd5e04b', 2: 'a2a947', 3: '676633', 4: '4c3e24' };
  if (lit) p.put(lit > 1 ? '.....Y..Y.....\n..y........y..\n..............\nY............Y\n..............\n..............\nY............Y\n..............\n..y........y..\n.....Y..Y.....' : '....Y...Y.....\n..............\n.Y..........Y.\n..............\n..............\n.Y..........Y.\n..............\n....Y...Y.....', -2 + dx, 8 + dy - (lit > 1 ? 0 : 1));
  p.put(w ? '...WWW.\n..WWWWS\n.WWSWWS\n.WSWWS.\n..WWS..' : '.......\n.WWWWW.\nWWSSWWW\n.WWWSSS\n..WSS..', -1 + dx, -2 + dy);
  p.put(`
    .z..z........
    ..z.z........
    ..FFFF.......
    .FFFFzz......
    FWWFWWzHHr...
    FWkFWkzHHrr22.
    FFFFFFz1222223
    .FkkFzr1122233
    ..zzzrr1222334
    ...k.k.2223334
    ........33344.`, -8 + dx, 6 + dy, { key: gl });
  if (p.shut(8)) p.put('FF.FF\nzz.zz', -7 + dx, 1 + dy); return p.q;
});
// three hundred million years old and still showing off
def('companion', 'dragonfly', { words: 'dragonfly, dragon fly, dragonflies, damselfly', tags: 'animal water garden summer swamp', at: 'air', fly: true, ramp: 'teal', ramp2: 'coral' }, k => {
  const p = pet(k), w = p.i % 2, dart = p.on(.5, .6) ? -3 : p.on(.6, .8) ? -4 : p.on(.8, .86) ? -2 : 0, dy = rnd(1.4 * sin(TAU * p.t)) + (dart < -2 ? -2 : 0), key = { W: 'ffffff', w: '8ff8e2', S: '8fd3ff' };
  p.put(w ? `
    ......WWW.
    ....WWwwWk
    ...WwwSwW.
    ..WwSwWW..
    .WwwWW....
    WwWW......` : `
    ..........
    ....WWWWk.
    ..WWwwwwWW
    .WwwSwwWW.
    WwwWWWW...
    WWW.......`, 0 + dart, -1 + dy, { key });
  p.put(w ? `
    ....WWW.....
    ..WWwwW.....
    .WwwSW......
    kWwSw.......` : `
    .WWWW.......
    kWwwSWW.....
    .WWwwSww....
    ...WWWWw....`, -5 + dart, -2 + dy, { key: { ...key, W: 'c7dcd0' } });
  p.put(`
    .222..............
    22223bb...........
    2W2W3bbcc.........
    2k2k3bbbccaeccec..
    222234bbccbcdbcdbcd
    .2234.dccdedcdecded
    .kk.4..dd..........
    ....k.k.k..........`, -10 + dart, 4 + dy); p.dot('y', [-6 + dart, -5 + dy]); if (p.shut(9)) p.put('2222\n4343', -10 + dart, 1 + dy);
  p.put(w ? '.WW.....\n..WwWW..\n...WWwWk' : 'WwW.....\n.WwwWW..\n..WWWWk.', 0 + dart, 5 + dy, { key }); if (dart < -1) p.put('WWW..\n.....\n..WWW', 9, 3 + dy); return p.q;
});

// ---- fairy tales
// hiccups fire and is as surprised as you are
def('companion', 'babydragon', { words: 'baby dragon, dragon, little dragon, tiny dragon, dragon hatchling, dragons, wyvern, drake', tags: 'dragon fantasy magic medieval cute', at: 'ground shoulder hat', ramp: 'green', ramp2: 'orange' }, k => {
  const p = pet(k), hic = p.on(.5, .62), smoke = p.on(.62, .86), h = hic ? -1 : 0, w = sin(TAU * p.t) > 0 ? 1 : 0;
  p.put(p.air && p.raised ? `
    ......5.
    ....455.
    ..44345.
    .433435.
    43353435
    4353.4.5
    .3.3....` : p.air ? `
    55555...
    .4444455
    .4353344
    ..45.434
    ...4..45` : `
    ....5...
    ...45.5.
    ..435.45
    .4335435
    .4353435
    4353.4.5
    43.3.4..
    .3......`, 1, p.air && !p.raised ? -3 : -3 + h);
  p.put(p.air ? '.....2.\n...cc2.\ncccc.22' : w ? '......2.\n......22\n.....cd.\ncccccd..\ndcccd...' : '.....2..\n....222.\n.....cd.\ncccccd..\ndcccd...', 2, 0);
  p.put(p.air ? `
    .22bbcc..
    22bbbccd.
    22bbbccd.
    22bbcccd.
    .b..c.dd.
    .F..F..F.` : `
    .22bbcc..
    22bbbccd.
    22bbbccd.
    22bbbcccd
    22bbccccd
    FcF.FccFd`, -5, p.air ? 1 : 0);
  p.put(`
    ....2...2..
    ....23..23.
    ...bbbbbcc.
    ..bbbbbbbcc
    ..bWkbbWkcd
    b.bkkbbkkcd
    bbbbbbbbbcd
    jbbbbbbbccd
    .${hic ? 'rrrr' : 'yyyy'}bbccd.
    ..yyyyccd..`, -11, -5 + h);
  if (p.shut(6)) p.put('bb..bb\njj..jj', -8, -9); if (hic) { p.dot('W', [-9, -10], [-4, -10]); p.put(p.i % 2 ? `
    .Oo...
    OoYyy.
    oYyWWW
    OoYyy.
    ..Oo..` : `
    ..Oo..
    .oYyy.
    OYyWWW
    .oYyo.
    .O....`, -17, -5); }
  if (smoke) { const s = floor((p.t - .62) / .06); p.put(s < 2 ? 'SW\nGS' : '.S.\nS.G\n.G.', -12 - s % 2, -9 - s * 2); } return p.q;
});
// practises its boo. Has yet to land one
def('companion', 'ghost', { words: 'little ghost, ghost, ghosts, friendly ghost, spook, spirit, baby ghost, phantom', tags: 'ghost spooky night undead cute', at: 'air', fly: true, ramp: 'white', ramp2: 'orange' }, k => {
  const p = pet(k), boo = p.on(.5, .74) || p.air, dy = rnd(1.6 * sin(TAU * p.t)) - (boo ? 1 : 0), f = p.i % 12 < 6 ? 1 : 0;
  p.put(`
    ....bbbb.....
    ..bbbbbbbc...
    .bbbbbbbbcc..
    .bbbbbbbbbcc.
    bbkWbbkWbbccd
    bbkkbbkkbbccd
    bbkkbbkkb3ccd
    bPbbbbbbP33cd
    bbbbkbbbb34cd
    bbbbbbbbbcccd
    bbbbbbbbbccdd
    bbbbbbbbccddd
    ${f ? `bbbbbcbbccd.d
    b.bbb..bc..dd
    ...b....c....` : `bbbcbbbcccddd
    .bb..bbb.cd.d
    .......b...d.`}`, -7, 7 + dy);
  if (p.shut(8)) p.put('bb..bb\nbb..bb\ngg..gg', -5, -1 + dy);
  if (boo) { p.put('bbb\nkkb\nkrk\nkrk\nbkk', -4, 4 + dy); p.put(f ? 'bb.\n.bb' : '.bb\nbb.', -10, 0 + dy); p.put(f ? '.cd\ncd.' : 'cd.\n.cd', 5, 0 + dy); } else p.put('bb\ncb', -8, 4 + dy);
  return p.q;
});
// signed you both up for something. Read it later
def('companion', 'imp', { words: 'imp, demon, little devil, devil, imps, goblin friend, tiny demon, gremlin', tags: 'mischief spooky villain fantasy monster', at: 'ground hat shoulder', ramp: 'rust', ramp2: 'plum' }, k => {
  const p = pet(k), laugh = p.on(.45, .78), b = laugh && p.i % 4 < 2 ? 1 : 0, w = sin(TAU * p.t * 2) > 0;
  p.put(w ? `
    ...33.
    ..3333
    ...33.
    ...c..
    ..cd..
    ccd...` : `
    .33...
    3333..
    .33...
    ..c...
    ..cd..
    cccd..`, 3, p.air ? -1 : -1);
  if (p.air) p.put(p.raised ? '...33\n.3344\n33444\n.44..' : '3333.\n.3444\n..444', 1, p.raised ? -6 : -3); else p.put('.3.\n334\n.44', 2, -5);
  p.put(p.air ? `
    .bbccd.
    .bbbcd.
    .bbccd.
    .b..cd.
    kk...kk` : `
    .bbccd.
    .bbbccd
    .bbbccd
    .bbcccd
    .bb..cd
    kk..kkk`, -4, p.air ? 1 : 0);
  p.put(`
    .y......y.
    .YY....YY.
    ..Ybbbbcz.
    c.bbbbbbc.c
    bcbbbbbbccd
    .bykbbykcc.
    .bbybbbycd.
    .bbbbbbbcd.
    ..bbbbccd..`, -8, -5 - b);
  p.put(laugh ? 'WkWkW\nkkkkk\n.777.' : 'W...k\nkkkk.', -6, laugh ? -5 - b : -6); if (p.shut(6) || laugh) p.put('bb..bb\nqq..qq', -6, -8 - b);
  p.put(`
    y.y.y
    Y.Y.Y
    YYYzz
    ..z..
    ..z..
    ..z..
    ..z..
    ..z..
    ..z..
    ..z..
    ..z..`, -13, p.air ? -1 : 0 - b); p.put('bbb\n.bb', -11, -3 - b); return p.q;
});
// swallowed the key to something important
def('companion', 'slime', { words: 'slime, blob, jelly monster, goo, slimes, ooze, gelatinous cube, jello', tags: 'monster fantasy cave cute swamp', at: 'ground hat shoulder', ramp: 'mint', ramp2: 'yellow' }, k => {
  const p = pet(k), c = p.rest ? [0, 0, 1, 1, 0, 0, 2, 2][(p.i >> 1) % 8] : p.air ? 2 : p.step > 0 ? 1 : 0;
  p.put([`
    .....bbbbb.......
    ...bbabbbbbcc....
    ..baabbbbccccc...
    .bbabbbccccccccd.
    .bbbbbcccccccccd.
    bbbbbcccccccccccd
    bbbbccccccccccccd
    bbbcccccccccccccd
    bbccccccccccccccd
    .bcccccccccccccd.
    ..ddddddddddddd..`, `
    ......bbbbbb.......
    ...bbbabbbbbcccc...
    .bbbaabbbbccccccd..
    .bbabbbbccccccccccd
    bbbbbbccccccccccccd
    bbbbccccccccccccccd
    bbccccccccccccccccd
    bcccccccccccccccccd
    ..ddddddddddddddd..`, `
    .....bbbb.....
    ....babbbb....
    ...baabbbcc...
    ..babbbbcccc..
    ..bbbbbccccc..
    .bbbbbcccccccd
    .bbbbccccccccd
    bbbbcccccccccd
    bbbcccccccccd.
    bbccccccccccd.
    .bcccccccccd..
    ..cccccccccd..
    ...ddddddd....`][c], [-8, -9, -7][c]);
  const e = [-6, -5, -8][c], bl = p.shut(10); p.put(bl ? 'bb..bb\nZZ..ZZ' : 'Wk..Wk\nkk..kk', -6, e); p.put('P.kk.P', -6, e + 1);
  p.put('.21....\n2..2222\n3..3334\n.33.4.4', 0, -2 - (c === 2 ? 1 : 0)); return p.q;
});
// grants half a wish, on principle
def('companion', 'fairy', { words: 'fairy, pixie, fairies, sprite, tiny fairy, faerie, fairy godmother', tags: 'magic fantasy forest cute garden', at: 'air', fly: true, ramp: 'lime', ramp2: 'pink' }, k => {
  const p = pet(k), H = k.H, S = k.S, key = { 6: S[1], 7: S[2], 8: S[3], h: H[1], H: H[2], g: H[3] }, w = p.i % 4 < 2, cast = p.on(.45, .7), dy = rnd(2 * sin(TAU * p.t)), T = p.t * 24 | 0;
  p.put(w ? `
    .......A.
    .....AAu.
    ...AAWu..
    .AAWWu...
    AAWuu....
    .........
    AAuuu....
    .AAWWu...
    ...AAu...` : `
    .........
    ..AAAAA..
    AAAWWWuu.
    .AWWuu...
    ...uu....
    .........
    .Auu.....
    .AWWu....
    ..AWu....
    ...Au....`, 0, 4 + dy);
  p.put(`
    ....hh.....
    ...hhhH....
    ..hhhhHH...
    .hhhhhhHg..
    .h6666hHg..
    .6k66k6Hgg.
    .6k66k7Hgg.
    .P6667PgHg.
    ..666788gg.
    ..abbc....g
    .7bbbcd....
    6.bbccd7...
    ..bbbccd...
    .bbcbccdd..
    ...7..8....
    ...7..8....
    ...6...7...`, -6, 9 + dy, { key }); if (p.shut(6)) p.put('666666\n866668', -5, -1 + dy, { key });
  const a = cast ? -3 : 0; p.put(cast ? 'y.....\n.F....\n..F...\n...F..\n....66' : 'y..\n.F.\n..F\n..6', cast ? -11 : -8, (cast ? 1 : 3) + dy, { key });
  if (cast) p.put(T % 4 < 2 ? '..y..\n..W..\nyWWWy\n..W..\n..y..' : 'y...y\n.WyW.\n..y..\n.WyW.\ny...y', -13, -1 + dy);
  for (let j = 0; j < 3; j++) { const u = (T + j * 4) % 12; if (u < 9) p.dot(u < 3 ? 'W' : u < 6 ? 'y' : 'Y', [-1 + j * 3 + (u & 1), 10 + dy + u / 2]); } return p.q;
});
// lives for this marshmallow
def('companion', 'flame', { words: 'living flame, fire spirit, little flame, flame, fire elemental, fireball, small fire, ember', tags: 'magic fantasy hot cosy night', at: 'hat ground shoulder', ramp: 'lava' }, k => {
  const p = pet(k), f = p.i >> 1, toast = p.rest ? p.t : .1, gone = toast > .82, col = toast < .3 ? 'WWS' : toast < .55 ? 'WNF' : 'NFw';
  p.put([`
    ......e.....
    .....dd.....
    .....dd..e..
    .e..ddcd.d..
    .d..dccd.d..
    .d.dcccdcd..
    .ddccbccccd.
    .dccbbbccccd
    dccbbbbbcccd`, `
    ....e.......
    ....dd......
    ...ddd...e..
    ..eddcd..d..
    ...dccdd.d..
    .d.dcccdcd..
    .dcccbccccd.
    .dccbbbbccd.
    dccbbbbbcccd`, `
    .......e....
    .e...ddd....
    ......dd....
    .d..ddcd..e.
    .dd.dccd.d..
    ..dcccccdd..
    .dccbcccccd.
    .dccbbbccccd
    dccbbbbbcccd`][f % 3], -6, -7);
  p.put(`
    dcbbaaabbccd
    dcbaaaaaabcd
    dcbaaaaaabcd
    dcbaaaaaabcd
    .dcbaaaabccd
    .dccbbbbccd.
    ..ddccccdd..`, -6, 0);
  p.put(p.shut(8) ? 'aaaa\nmaam' : gone ? 'maam\naaaa' : 'maam\nmaam', -3, -3); p.put(gone ? 'mm\nxx' : 'mm', -2, gone ? -1 : -2); p.dot('O', [-4, -2], [1, -2]);
  if (p.up) p.dot('Y', [-4, 2], [2, 3], [5, 1]);
  p.q.fill(p.cv.curve([[p.x - 6, p.y - 2], [p.x - 11, p.y - 5]]), KEY.w); if (!gone) p.put('012\n012\n.12'.replace(/[012]/g, n => col[n]), -14, -5); if (toast > .55 && !gone) p.dot('S', [-13 + p.i % 2, -10], [-12 - p.i % 2, -12]); return p.q;
});
// follows one person, and that person is you
def('companion', 'cloud', { words: 'little cloud, tiny cloud, rain cloud, cloud, storm cloud, raining cloud, thunder cloud, personal cloud, clouds', tags: 'sky magic water cute', at: 'air', fly: true, ramp: 'sky', ramp2: 'yellow' }, k => {
  const p = pet(k), zap = p.on(.62, .74), T = p.i, dx = rnd(1.4 * sin(TAU * p.t)), hue = zap && p.i % 2 ? { b: 'fbff86', c: 'c7dcd0' } : {};
  for (let j = 0; j < 5; j++) { const v = (T + j * 5) % 8, X = -7 + j * 3; if (!(zap && j > 1 && j < 4)) p.dot(v < 5 ? 'u' : 'B', [X + dx, 6 + v], [X + dx, 7 + v]); if (v === 7) p.dot('u', [X - 1 + dx, 14], [X + 1 + dx, 14]); }
  if (zap) p.put(`
    ..222.
    .223..
    .2333.
    ..233.
    .233..
    .23...
    23....
    2.....`, -2 + dx, 12);
  p.put(`
    .....bbbb..........
    ...bbbbbbb..bbb....
    ..bbbbbbbbbbbbbc...
    .bbbbbbbbbbbbbbbc..
    bbbbbbbbbbbbbbbccc.
    bbbbbbbbbbbbbcccccd
    cbbbbbbbbbbbcccccdd
    ccbbbbbbbccccccccdd
    .ccccccccccccccddd.
    ...dddddddddddd....`, -9 + dx, 5, { key: hue });
  p.put(p.shut(9) ? 'bbbbbbb\nkkbbbkk' : zap ? 'WkbbbWk\nkkbbbkk' : 'kkbbbkk\nbWkbWkb', -7 + dx, 1); p.put(zap ? 'kk\nkk' : 'kkk', -5 + dx, zap ? 4 : 3); if (!zap) p.dot('k', [-6 + dx, 4], [-2 + dx, 4]); return p.q;
});
// fell once. Prefers not to go back up
def('companion', 'star', { words: 'little star, star, stars, falling star, shooting star, starlet, wishing star', tags: 'magic space night sky cute', at: 'air hat', fly: true, ramp: 'yellow' }, k => {
  const p = pet(k), wink = p.on(.45, .62), dy = k.at === 'hat' ? -6 : rnd(1.6 * sin(TAU * p.t)), tilt = p.i % 12 < 6;
  p.put(`
    ......b.......
    .....bbc......
    .....bbc......
    ....bbbcc.....
    bbbbabbbcccccd
    .bbabbbbbcccd.
    ..bWkbbWkccd..
    ...kkbbkkcd...
    ...bbbbbbcd...
    ..bPbkkbPccd..
    ..bbbbbbcccd..
    .bbbbcddcccd..
    .bbcd...dcccd.
    .cd.......ddd.`, -7, 7 + dy);
  if (p.shut(5)) p.put('bb..bb\ndd..dd', -4, 1 + dy); if (wink) p.put('.b\nkk', 0, 1 + dy);
  if (wink) p.put('..W..\n..W..\nWWyWW\n..W..\n..W..', 3, -4 + dy); p.dot(tilt ? 'W' : 'Y', [-9, -4 + dy], [8, 3 + dy]); p.dot(tilt ? 'Y' : 'W', [-6, -7 + dy], [9, -6 + dy]); if (p.air) for (let j = 0; j < 4; j++) p.dot('Yyof'[j], [j - 2, 10 + j * 2], [2 - j, 9 + j]); return p.q;
});
// on night shift since the beginning, asleep since then too
def('companion', 'moon', { words: 'moon, little moon, crescent moon, sleepy moon, half moon, moons', tags: 'night sky space magic cosy', at: 'air', fly: true, ramp: 'straw', ramp2: 'indigo' }, k => {
  const p = pet(k), b = p.rest && p.t < .5 ? 0 : 1, dy = rnd(1.3 * sin(TAU * p.t)), awake = p.on(.62, .72) || p.air, z = floor(p.t * 24);
  p.put(`
    ...bbbbcc....
    ..bbbbbbbcc..
    ....bbbbbbcc.
    .....bbbbbbcd
    .....bbbbbbcd
    .....bbbbbbcd
    ....bbbbdbbcd
    ...bbbbbbbbcd
    .....bbbdbccd
    .....bbbbbcd.
    ....bbbbbccd.
    ..bbbbbbccd..
    ...cccccdd...`, -7, 8 + dy);
  p.put(awake ? 'Wk\nkk' : '..\nww', -1, 0 + dy); if (!awake) p.dot('w', [1, -1 + dy]); p.dot('s', [0, 2 + dy], [1, 2 + dy]); p.put(awake ? 'ww' : b ? 'xx\nxx' : 'ww', -2, (awake ? 4 : b ? 5 : 4) + dy);
  p.put(`
    .....2223...
    ...222yy333.
    ..222223333.
    .22222333344
    .2yy233yy344
    WWWWWSSSS344
    .WWWWSSSG.44
    ..........WW
    ..........SW`, -5, -1 + dy);
  if (!awake) for (const j of [0, 12]) { const u = (z + j) % 24; if (u < 18) p.put(u < 8 ? 'WW.\n.W.\n.WW' : 'WWWW\n..W.\n.W..\nWWWW', -8 - u / 6, 1 - u / 2 + dy); } return p.q;
});
// brought its own sunglasses, against itself
def('companion', 'sun', { words: 'sun, little sun, sunshine, sunny, suns, sunny friend, daylight', tags: 'sky summer hot space cute', at: 'air', fly: true, ramp: 'yellow', ramp2: 'orange' }, k => {
  const p = pet(k), f = p.i % 8 < 4, dy = rnd(1.3 * sin(TAU * p.t)), g = p.rest ? (p.t < .4 ? null : p.t < .5 ? -5 + 50 * (p.t - .4) : p.t < .85 ? 0 : p.t < .92 ? -3 : null) : 0;
  p.put(f ? `
    ........3........
    ........3........
    ..3.....4.....3..
    ...33.......33...
    ....4.......4....
    .................
    .................
    .................
    334...........433
    .................
    .................
    .................
    ....4.......4....
    ...33.......33...
    ..3.....4.....3..
    ........3........
    ........3........` : `
    .................
    .....3.....3.....
    .....33...33.....
    ......4...4......
    ..33.........33..
    ...34.......43...
    .................
    .................
    .................
    .................
    .................
    ...34.......43...
    ..33.........33..
    ......4...4......
    .....33...33.....
    .....3.....3.....
    .................`, -8, 8 + dy);
  p.put(`
    ...bbbbb...
    .bbabbbbcc.
    .baabbbbbcc
    bbabbbbbbcc
    bbkbbbkbbcc
    bbkbbbkbbcd
    boobbboobcd
    bbbkkkbbccd
    .bbbkbbbcd.
    .bbbbbbccd.
    ...cccdd...`, -5, 5 + dy); if (p.shut(5)) p.put('b...b\nd...d', -3, 0 + dy);
  if (g !== null) p.put('KkkkkkkkK\n.WKkkWKk.\n.KKk.KKk.', -5, 1 + g + dy); return p.q;
});
// flowers whenever somebody says something nice
def('companion', 'sprout', { words: 'sprout, seedling, little plant, plant, sapling, mandrake, leaf friend, seed, plants', tags: 'garden nature forest spring cute', at: 'hat ground shoulder', ramp: 'green', ramp2: 'sand' }, k => {
  const p = pet(k), g = p.rest ? (p.t < .4 ? 0 : p.t < .48 ? 1 : p.t < .8 ? 2 : 0) : p.air ? 2 : 0, w = p.i % 12 < 6 ? 1 : 0, s = p.step;
  p.put(s > 0 ? '.3..4\n55...' : s < 0 ? '3..4.\n..55.' : '3..4.\n5.5.5', -3, p.air ? 1 : 0);
  p.put(`
    ..222233..
    .22222333.
    2122222334
    2kk22kk334
    2Wk22Wk334
    2kk22kk334
    PP2kk2PP44
    .23kk33344
    .33333344.
    ..334445..`, -6, -1);
  if (p.shut(8)) p.put('22..22\n22..22\nkk..kk', -5, -5); p.put(w ? '3.\n.3\n.3' : '..\n33\n.3', -8, -3); p.put(w ? '..\n44\n4.' : '.4\n4.\n4.', 4, -3); p.put('.cc.\n.bc.\nbbcd', -3, -10);
  p.put(w ? `
    .bbbb.........
    babbbb..cccc..
    bbabbbccccccc.
    bbbacbcccaccdd
    .bbbbccaaccdd.
    ...bbb.ccdd...` : `
    ..bbb....ccc..
    babbbb.ccccccd
    bbabbbccccaccd
    .bbabbccaaccd.
    ..bbbbcccdd...
    ....bb.c......`, -8, g ? -12 : -12);
  if (g === 1) p.put('PP\nPp', -2, -17); if (g === 2) p.put('..PPN..\n.PPPNP.\nNPYYPPp\nPPYoPPp\n.NPPpp.\n..Ppp..', -4, -15); if (p.on(.8, .95)) p.dot('P', [-6 - p.i % 3, -10 + p.i % 4 * 2], [6 + p.i % 2, -11 + p.i % 5]); return p.q;
});
// glows when it has an idea. Mostly it is the same idea
def('companion', 'mushroom', { words: 'mushroom, toadstool, mushrooms, glowing mushroom, fungus, fungi, shroom, mushroom friend', tags: 'forest fantasy magic swamp nature', at: 'ground hat shoulder', ramp: 'plum', ramp2: 'mint' }, k => {
  const p = pet(k), T = p.t * 24 | 0, on = j => p.rest ? p.t > .4 + j * .05 && p.t < .72 + j * .05 : p.air, sp = p.on(.55, .9), s = p.step, c = j => on(j) ? 'A' : '3', lean = p.on(.5, .56) ? 1 : 0;
  p.put(s > 0 ? 'D..6\n.6..' : s < 0 ? 'D..6\n..66' : 'D..6\nDD.66', -3, p.air ? 1 : 0);
  p.put(`
    ..NNDD.
    .NWWNDD
    .NWWNND
    NWWNNDD
    NWWNND6
    NWNNND6
    .NNNDD.`, -4, -1);
  p.put(p.shut(6) ? 'WWWNN\nmWWNm' : 'k..k\nk..k', p.shut(6) ? -4 : -3, -4); p.dot('m', [-2, -2], [-1, -2]); p.dot('P', [-4, -3], [1, -3]);
  p.put(`
    ..........cc...
    ........bbbcd..
    ......abbbb.dd.
    .....abbbbc..dd
    ....abAbbccd..d
    ...abbbbbcAdd..
    ..abbbbbccccdd.
    .aBBbbbbcCCccdd
    .bBBbbDDcCCcddd
    abbbbbDDbccccdde
    bbbbbbbbccccddde
    .VPVPVPVPVPVPvv.
    ...vVvVvVvVvv...`.replace(/A/g, c(0)).replace(/B/g, c(1)).replace(/C/g, c(2)).replace(/D/g, c(3)), -8, -7 + lean);
  if (sp) for (let j = 0; j < 5; j++) { const u = (T + j * 3) % 9; p.dot(u < 5 ? 'A' : 'T', [-9 + j * 4 + (u & 2) - 1, -8 - u + (j & 1) * 2]); } return p.q;
});
// sworn to protect you with a fork and a coat button
def('companion', 'knight', { words: 'tiny knight, little knight, knight, mini knight, small knight, toy knight, knights', tags: 'knight medieval hero war cute', at: 'ground hat shoulder', ramp: 'steel', ramp2: 'red' }, k => {
  const p = pet(k), sal = p.on(.5, .74), s = p.step, b = s > 0 ? 1 : 0, w = sin(TAU * p.t * 2) > 0 ? 1 : 0;
  p.put(s > 0 ? 'c..g\nh...' : s < 0 ? 'c..g\n...h' : 'c..gg\nhh.hh', -3, p.air ? 1 : 0);
  p.put(`
    .22334.
    b22334d
    b2Y334d
    .hhYhh.
    .2233..`, -4, -1);
  p.put(w ? '.33..\n2333.\n.33443\n..4444' : '.33.33\n2334444\n.3344.\n......', 1, -13); p.put('.2\n33\n34', 0, -13 + 1);
  p.put(`
    ..bbbbcc..
    .babbbbcc.
    babbbbbccd
    bbbbYbbccd
    kkkkYkkkcd
    kyykYkyyKd
    kkkkYkkkcd
    bbbkYkbccd
    .bbkYkbcd.
    ..bbYbcc..`, -6, -5 + (b ? 0 : 0));
  if (p.shut(8)) p.put('kk..kk', -5, -9);
  p.put(sal ? `
    S.S.S
    S.S.S
    SSSSG
    .SSG.
    ..S..
    ..S..
    ..G..
    ..w..
    ..w..` : `
    S.S.S
    S.S.S
    SSSSG
    .SSG.
    ..S..
    ..G..
    ..w..
    ..w..`, -11, sal ? -5 : -1 - b); p.put('cc\nbc', -9, sal ? -5 : -2 - b); if (sal) p.put('cc', -6, -4);
  p.put(`
    .fFFz.
    fFFFFz
    FkFkFz
    FFFFFz
    FkFkzz
    .zzzz.`, 0, -1); if (sal && p.i % 6 < 2) p.dot('W', [-12, -14], [-7, -15]); return p.q;
});
// sees everything. Understands about half
def('companion', 'eyeball', { words: 'floating eye, eyeball, flying eye, watching eye, eye monster, all seeing eye, winged eye', tags: 'monster spooky magic dragon fantasy', at: 'air', fly: true, ramp: 'teal', ramp2: 'plum' }, k => {
  const p = pet(k), t = p.t, dy = rnd(1.6 * sin(TAU * t)), [lx, ly] = !p.rest ? [-1, 0] : t < .3 ? [-2, 0] : t < .42 ? [0, -1] : t < .58 ? [2, 0] : t < .66 ? [0, 2] : [-2, 0], up = p.rest ? sin(TAU * t * 4) > 0 : p.raised;
  p.put(up ? `
    5...............5
    55.............55
    545...........545
    5435.........5345
    54345.......54345
    5.5435.....53455.
    ...5.5.....5.5...` : `
    .................
    .................
    ..555.........55.
    55434.........445
    543434.......4345
    5445545.....45455
    55..5.5.....5.5.5
    5...............5`, -8, up ? 0 + dy : 4 + dy);
  p.put(`
    ...33333...
    ..W333344..
    .WWWWWWWSS.
    WWWWWWWWWSS
    WWWWWWWWWSS
    WWWWWWWWWSG
    WWWWWWWWSSG
    WWWWWWWWSSG
    .7WWWWWSSG.
    .W7WWWS7G..
    ...SSSG7...
    ....7.8....
    ....7..8...
    .....8.7...
    .....7.....`, -5, 9 + dy);
  p.put(`
    .bbc.
    bakkc
    bkkkc
    ckkkd
    .cdd.`, -4 + lx, 3 + dy + ly); p.dot('W', [-3 + lx, 0 + dy + ly]);
  if (p.shut(16)) p.put(`
    .223333344.
    22333333444
    23333333344
    23333333344
    33333333444
    33333333444
    33333334444
    55555555555`, -5, 4 + dy); else p.put('.223333344.\n22333333444', -5, -3 + dy); return p.q;
});
// very good company at dinner, once lit
def('companion', 'skull', { words: 'skull, talking skull, skeleton head, skulls, candle skull, bones, little skeleton', tags: 'undead spooky night pirate magic', at: 'ground hat shoulder', ramp: 'bone', ramp2: 'teal' }, k => {
  const p = pet(k), chat = p.on(.4, .78) && p.i % 4 < 2 || p.air, h = chat ? 1 : 0, lk = p.on(.8, .95) ? 1 : 0, f = (p.i >> 1) % 3;
  p.put('bbbbccd\n.bcbcd.', -5, 0); p.dot('6', [-4, -1], [-2, -1], [0, -1]);
  if (h) p.put('mmmmmm', -4, -2);
  p.put(`
    ...bbbbbcc...
    ..babbbbbccd.
    .bbabbbbbbccd
    .bbbbbbbbbccd
    bbbbbbbbbbccd
    bmmmbbmmmbccd
    mmmmbbmmmmccd
    mmmmbbmmmmcdd
    bmmbmmbmmbcd.
    .bbbmmbbbccd.
    ..b6b6b6bcd..`, -7, -1 - h);
  if (!p.shut(6)) p.put('LL....LL\nLL....LL', -6 + lk, -5 - h), p.dot('y', [-6 + lk, -6 - h], [0 + lk, -6 - h]);
  p.dot('6', [2, -9 - h], [3, -8 - h], [3, -7 - h]); p.put(`
    .22334.
    222W334
    2.23.34
    2..3.3.`, -5, -10 - h); p.put(['...O..\n..OY..\n..Yy..\n..yW..\n...w..', '..O...\n..OO..\n..Yy..\n..yW..\n...w..', '...O..\n...YO.\n..yY..\n..Wy..\n...w..'][f], -5, -14 - h); return p.q;
});
// looks expensive. Is, in its way
def('companion', 'mimic', { words: 'mimic, mimic chest, chest monster, treasure chest, living chest, treasure, chest', tags: 'monster fantasy pirate cave rich', at: 'ground hat', ramp: 'wood', ramp2: 'gold' }, k => {
  const p = pet(k), o = p.rest ? (p.t > .45 && p.t < .8 ? (p.t < .5 || p.t > .75 ? 1 : p.i % 4 < 2 ? 3 : 2) : p.on(.16, .3) ? 1 : 0) : p.air ? 3 : p.step > 0 ? 1 : 0;
  p.put(`
    2bbb23bbbc34c
    3ccc34cccd34d
    2bbb23bbcc34c
    3ccc33cccd34d
    4ddd44dddd45e
    44.......44.4`, -7, 0);
  if (o) p.q.fill(p.cv.rect(p.x - 6, p.y - 5 - o, p.x + 4, p.y - 6), KEY.q); if (o > 1) p.put('.7777.\n77PP77', -4, -5);
  if (o > 1) p.put('.yk.yk.\n.kk.kk.', -5, -6 - o + 1); else if (o) p.put('.yy..yy', -6, -6);
  if (o) { p.put('W.W.W.W.W.W', -6, -5); if (o > 1) p.put('WWWWWWWWWWW\nW.W.W.W.W.W', -6, -5 - o + 1 - (o > 2 ? 0 : 0)); }
  if (o > 1) { p.put('qykqykq\nqkkqkkq', -4, -5 - o); }
  p.put(`
    ..bb23bbcc34.
    .baa23bbcc34c
    bbbb23bbbcc34
    cccc34cccdd34
    2222223333344`, -7, -6 - o + (o ? 0 : 1));
  if (o > 1) p.put('.7P\n77P\n7..\n77.', -9, -2); p.put(o ? '23\n34' : p.on(.32, .42) ? '223\n2W3\n334' : '223\n2k3\n334', -3, o ? -3 - o - 3 : -3); return p.q;
});
// has read you
def('companion', 'spellbook', { words: 'living book, flying book, spell book, spellbook, magic book, book, books, grimoire, book friend', tags: 'book magic school wise fantasy', at: 'air', fly: true, ramp: 'violet', ramp2: 'gold' }, k => {
  const p = pet(k), f = p.rest ? [0, 0, 1, 2, 2, 1][p.i % 12 >> 1] : p.i % 3, dy = [-1, 0, 1][f] + rnd(1.2 * sin(TAU * p.t)), rd = p.on(.4, .8) ? 1 : 0;
  p.put([`
    33.............44
    3bWW.........WWcd
    bbWWWW.....WWSScd
    bbWgWWWW.WWSSgScd
    bbWWggWWWWSggSScd
    .bbWWkkWWSkkSScd.
    .bbWWkkWWSkkSScd.
    ..bbWWWWkkWSSccd.
    ..cbbWWWSSSSccd..
    ...ccbbWWSccdd...
    .....cc3344dd....`, `
    3bbbbbbb.bbbbbbb4
    bWWWWWWWbWWWWWSSc
    bWggggWWSWWgggSSc
    bWWWWWWWSWWWWWSSc
    bWWWkkWWSWkkWWSSc
    bWWWkkWWSWkkWSSSc
    bWWWWWWkkWWWWSSSc
    bWWWWWWWSWWWWSSSc
    bbbbbbbWSScccccdd
    3ccccccc34dddddd4`, `
    .....WWW.WWWS....
    ...WWWWWWWWWWSS..
    .bWWggWWWSWWggSSc
    bbWWWWWWWSWWWWSSc
    bWWWkkWWWSWkkWSSd
    bWWgkkWWWSWkkgSSd
    bWWWWWWkkkWWWWSSd
    bWWbbbWWWSScccSSd
    bWbbcbb334cccddSd
    bbcc.........ddcd
    33.............44`][f], -8, 4 + dy + [1, 0, 2][f]);
  if (p.shut(15)) p.put('WWWWSWW\nggWWSgg', -4, [0, -1, 0][f] + dy);
  p.put(p.raised ? 'R.\nR.\n.r' : 'R.\n.R\n.r', 1, 8 + dy + (f === 2 ? 1 : 0)); if (rd) { const u = (p.t - .4) / .4 * 9; p.put('y.y\n.Y.\ny.y', -8 + (p.i % 6 < 3 ? 0 : 1), -5 - u + dy); p.dot('T', [3, -4 - u * .8 + dy], [3, -5 - u * .8 + dy], [4, -6 - u * .8 + dy]); } return p.q;
});
// afraid of birthdays
def('companion', 'candle', { words: 'floating candle, candle, living candle, candles, candlestick, magic candle', tags: 'magic night ghost book cosy', at: 'air hat', fly: true, ramp: 'cream', ramp2: 'brass' }, k => {
  const p = pet(k), hat = k.at === 'hat', dy = hat ? -8 : rnd(1.6 * sin(TAU * p.t)), gust = p.on(.5, .62), f = gust ? 3 : (p.i >> 1) % 3, d = p.t * 24 | 0;
  if (p.i % 8 < 4) p.dot('Y', [-6, -9 + dy], [4, -10 + dy], [-4, -13 + dy], [5, -6 + dy]); else p.dot('Y', [-6, -7 + dy], [3, -12 + dy], [-5, -12 + dy], [5, -8 + dy]);
  p.put([`
    ..O..
    ..O..
    .OoO.
    .oYo.
    OYyYO
    oyWyo
    .yWy.
    ..m..`, `
    .O...
    .OO..
    .OoO.
    OoYo.
    OYyYO
    oyWyo
    .yWy.
    ..m..`, `
    ...O.
    ..OO.
    .OoO.
    .oYoO
    OYyYO
    oyWyo
    .yWy.
    ..m..`, `
    .....
    .....
    ...OO
    .OoYO
    OYyo.
    .yWy.
    ..W..
    ..m..`][f], -3, -5 + dy);
  p.put(`
    .WWWNN.
    WWWWNND
    WNWNNDD
    WWWWNND
    WkWWkND
    WkWWkND
    PWkkWPD
    WWWWNND
    WWNWNDD
    WWWNNDD`, -4, 5 + dy);
  p.put(p.shut(7) ? 'WWWW\nmWWm' : 'kWWk\nkWWk', -3, 1 + dy); if (gust) p.put('kk\nkk', -2, 3 + dy);
  p.put('W\nW\nN\nN', 3, 1 + dy); p.put('W\nW\nS', -5, -1 + dy); if (d > 12 && d < 20) p.dot('N', [3, 2 + dy], [3, 1 + dy]);
  p.put(`
    ..........22.
    2222223333..3
    .3333333444.3
    ..333334444.4
    ....3344..44.`, -6, 8 + dy); return p.q;
});
// hums. The hum means something. It will not say what
def('companion', 'crystal', { words: 'crystal, floating crystal, gem, magic crystal, jewel, shard, crystals, diamond, gemstone', tags: 'magic cave rich fantasy night', at: 'air', fly: true, ramp: 'violet', ramp2: 'aqua' }, k => {
  const p = pet(k), a = TAU * p.t, dy = rnd(1.6 * sin(a)), g = p.rest && p.t > .4 && p.t < .8 ? rnd((p.t - .4) / .4 * 22) - 4 : -9, sh = [0, 1, 2].map(j => [8.5 * cos(a + j * TAU / 3), 2.6 * sin(a + j * TAU / 3)]);
  const shard = ([u, v]) => p.put('.2.\n234\n234\n.4.', u - 1, v + 2 + dy);
  sh.filter(z => z[1] < 0).forEach(shard);
  p.put(`
    ....bb....
    ...bbcc...
    ..abbccc..
    .aabbcccd.
    aabbbccccd
    abbbbbcccd
    bbcccccddd
    bckccckcdd
    bckccckcdd
    bcccccccdd
    .cckkccdd.
    .ccccccdd.
    ..ccccdd..
    ...ccde...
    ....de....`, -5, 7 + dy);
  if (p.shut(9)) p.put('ccccc\ndcccd', -3, 1 + dy);
  if (g > -9) p.q.on(p.cv.where((X, Y) => { const d = X - p.x + 5 + (Y - p.y - dy + 7) - g; return d === 0 || d === 1; }, p.x - 6, p.y - 10, p.x + 6, p.y + 11), KEY.W);
  sh.filter(z => z[1] >= 0).forEach(shard); if (p.rest && p.t > .8 && p.t < .92) p.put('..W..\n..W..\nWWWWW\n..W..\n..W..', 1, 5 + dy); return p.q;
});
// knows a shortcut. Do not take the shortcut
def('companion', 'wisp', { words: 'wisp, will o the wisp, spirit light, will-o-the-wisp, spirit orb, floating light, soul, orb', tags: 'ghost magic swamp night forest', at: 'air', fly: true, ramp: 'aqua', ramp2: 'blue' }, k => {
  const p = pet(k), f = (p.i >> 1) % 3, a = TAU * p.t, dx = rnd(2.4 * cos(a)), dy = rnd(1.8 * sin(a * 2)), come = p.on(.5, .74);
  p.put([`
    ..........3...
    .........33...
    ...2...333....
    ..22..3322....
    ..2..3322.....
    ....33222.....
    ...322bb23....
    ..322bbbb23...
    .322bbbbbb23..
    .32bbaaabb23..`, `
    ............3.
    ..........33..
    ....2..3333...
    .....22322....
    ...2.33222....
    ...3322223....
    ...322bb223...
    ..322bbbb23...
    .322bbbbbb23..
    .32bbaaabb23..`, `
    .........3....
    ........33....
    ..2....332....
    ..22..3322....
    ...2.33222.3..
    ....332223....
    ...322bb23....
    ..322bbbb23...
    .322bbbbbb23..
    .32bbaaabb23..`][f], -7 + dx, 1 + dy);
  p.put(`
    322baaaaaab234
    32bbaaaaabb234
    32bbaaaaabb234
    322bbaaabb234.
    .322bbbbb2234.
    ..32222223344.
    ...33333444...`, -7 + dx, 8 + dy);
  p.put(p.shut(12) ? '....\nk..k' : 'k..k\nk..k', -4 + dx, 2 + dy); p.put(come ? 'kkk' : '.k.', -4 + dx, 4 + dy);
  if (come) p.put(p.i % 4 < 2 ? 'bb.\n.22' : '.bb\n22.', -10 + dx, 4 + dy);
  for (let j = 1; j < 4; j++) { const b = a - j * .7; p.dot(j < 2 ? 'A' : j < 3 ? 'u' : 'B', [7 + j * 2 + 2 * cos(b), 1 - j * 2 + 1.8 * sin(b * 2)]); } return p.q;
});
// one boulder, two fists and somebody else's daisy
def('companion', 'golem', { words: 'rock golem, golem, stone golem, little golem, rock monster, stone friend, pet rock, rock', tags: 'fantasy mountain cave strong old', at: 'ground hat', ramp: 'khaki', ramp2: 'moss' }, k => {
  const p = pet(k), thump = p.on(.46, .74), b = thump && p.i % 4 < 2 ? 1 : 0, s = p.step, lit = p.on(.46, .8) || p.air, h = lit ? 'y' : 'T', key = { v: lit ? KEY.y : KEY.A, w: lit ? KEY.Y : KEY.T };
  p.put(s > 0 ? 'cdd..dde\ncddd....' : s < 0 ? 'cdd..dde\n....ddde' : 'cdd..dde\ncddd.ddee', -4, 0);
  p.put('.cdd..\nccddd.\nccddde\n.cddde\n..dee.', 3, -1 + (p.air ? -2 : 0));
  p.put(`
    ...2223333..
    ..22b22bb33.
    .bab2bbbc3cd
    babbbbbbccdd
    bbbbbbbbcccd
    bkkkbkkkccdd
    bkvkbkvkcddd
    bkwkbkwkcdee
    bbbbbbbccdde
    ccbckkbcddde
    .cccccccdde.
    ..ddddddee..`, -7, -2, { key });
  p.dot('d', [2, -11], [2, -10], [3, -9], [-6, -4], [-5, -4]); p.dot('e', [3, -5], [2, -4], [3, -3]);
  if (p.shut(6)) p.put('cccbccc\nkkkbkkk', -6, -7);
  p.put(b ? '.bbbc.\nbabbcd\nbbbccd\nbccdde\n.ddee.' : '.bbc.\nbabcd\nbbbcd\nbccdd\n.dde.', thump && !b ? -11 : -10, p.air ? -3 : thump && !b ? -4 : 0); if (b) p.dot('S', [-12, -3], [-13, -5], [-4, 0], [-11, -6]);
  const f = p.i % 12 < 6 ? 0 : 1; p.put('.W.W.\nWWYWW\n.WYW.\n..L..\n..l..', f, -13); p.dot('L', [3, -13]); return p.q;
});

// ---- machines and things
// your progress has been noted, and sent
def('companion', 'robot', { words: 'small robot, robot, little robot, bot, mini robot, tiny robot, robots, droid, android', tags: 'robot machine science space', at: 'ground shoulder hat', ramp: 'steel', ramp2: 'teal' }, k => {
  const p = pet(k), T = p.i % 4, scan = p.on(.4, .56), love = p.on(.62, .84), wave = love && p.i % 4 < 2 ? 1 : 0, tr = p.step ? p.i % 2 : 0;
  p.put(tr ? '.gkgkgkgkg.\nhkkkkkkkkkh\n.gkgkgkgkg.' : '.kgkgkgkgk.\nhkkkkkkkkkh\n.kgkgkgkgk.', -6, 0);
  p.put(`
    .bbbbbccd.
    .b3YbbRcd.
    .bbbbbccd.
    ..ddddde..`, -6, -3);
  p.put(love ? 'bb.\n.cc' : 'cc\nb.\nbc', love ? -8 : -7, love ? -5 : -3); p.put(love ? (wave ? '.cd\n.c.\ndd.' : 'cd.\n.c.\ndd.') : 'cd\n.d\ndd', 3, love ? -5 : -3);
  p.put(`
    ..bbbbbbbcc.
    .abbbbbbbccd
    bb5555555ccd
    bb5555555ccd
    bb5555555ccd
    bb5555555ccd
    bb5555555ccd
    .bbbbbbccccd
    ..ccccccddd.`, -7, -6);
  p.put(love ? `
    .7.7.
    77777
    .777.
    ..7..` : scan ? ['3......', '..3....', '....3..', '......3'].map(z => [z, z, z, z, z].join('\n'))[T] : p.shut(8) ? '22..22\n......\n.2222.' : `
    2...2
    2...2
    .....
    .222.`, love ? -4 : scan ? -5 : p.shut(8) ? -5 : -4, scan ? -8 : -9);
  p.put(T < 2 && (love || scan) ? '.y.\nyWy\n.y.' : 'r7\nrr', T < 2 && (love || scan) ? -1 : 0, -16); p.dot('h', [0, -15], [1, -15]); return p.q;
});
// has forty photos of you, thirty nine of them blinking
def('companion', 'drone', { words: 'drone, quadcopter, camera drone, flying robot, spy drone, drones, hover bot', tags: 'machine robot sky science city', at: 'air', fly: true, ramp: 'slate', ramp2: 'red' }, k => {
  const p = pet(k), dy = rnd(1.5 * sin(TAU * p.t)), snap = p.on(.5, .56) || p.on(.6, .66), w = p.i % 2, lk = p.rest ? rnd(1.4 * sin(TAU * p.t)) : 0;
  p.put(w ? 'SSSSSS' : '.WWWWS', -9, -4 + dy); p.put(w ? '.WWWWS' : 'SSSSSS', 3, -4 + dy);
  p.put(`
    ..kk........kk..
    ..gh........gh..
    ..gGG222233.gh..
    ...ab222233bcd..
    ...bbbbbbbcccd..
    ..gbbbccccccddh.
    ..g.ccccccddd.h.
    ..g...bccd....h.
    .gg..........hh.`, -8, 5 + dy);
  p.put(`
    .GGGg.
    GkkkkG
    GkBUkg
    GkUkkg
    gkkkkh
    .gghh.`, -4 + lk, 9 + dy); p.dot('W', [-2 + lk, 6 + dy]); p.dot(p.i % 8 < 3 ? 'M' : 'J', [4, 2 + dy]);
  if (snap) p.put(`
    .....W
    W...WW
    .W.WWW
    ..WWWW
    WWWWWW
    ..WWWW
    .W.WWW
    W...WW
    .....W`, -10 + lk, 11 + dy); return p.q;
});
// has eight seconds of courage per turn of the key
def('companion', 'windup', { words: 'wind-up mouse, wind up mouse, clockwork mouse, windup toy, wind up toy, tin mouse, toy mouse', tags: 'machine retro steam home mischief', at: 'ground hat', ramp: 'brass', ramp2: 'red' }, k => {
  const p = pet(k), go = -rnd(4 * p.act(.45, .85)), f = p.on(.4, .9) || !p.rest || p.air ? p.i % 4 : 0, r = (go || p.step ? p.i % 2 : 0);
  p.put(['..k.\n..k.\n.kk.', '.kk.\nk...\n.kk.', '.k..\n.kk.\n...k'][floor(p.t * 24) % 3], 6 + go, -1);
  p.put([`
    GG.GG
    G.G.G
    GG.GG
    ..h..
    ..h..`, `
    .G.G.
    .GGG.
    .G.G.
    ..h..
    ..h..`, `
    ..G..
    ..G..
    ..G..
    ..h..
    ..h..`, `
    .G.G.
    .GGG.
    .G.G.
    ..h..
    ..h..`][f], 0 + go, -9);
  p.put(`
    .....bbbccc....
    ...bbabbbcccd..
    ..babbbbbccccd.
    .bbbbbb4bcccdd.
    .bWkbbb4bbcccdd
    7bkkbbb4bbcccdd
    .bbbbbb4bbccddd
    ..eeeeeeeeeeee.`, -8 + go, -1);
  p.put('.222.\n22333\n23PP4\n33PP4\n.344.', -4 + go, -6); if (p.shut(6)) p.put('bb\nee', -7 + go, -3);
  for (const X of [-6, 2]) p.put(r ? '.gh.\ngGhk\nghhk\n.kk.' : '.gg.\ngGkk\ngkGk\n.kk.', X + go, 0); if (go < 0 && p.i % 2) p.put('S..S\n.S..', 8 + go, 0); return p.q;
});
// the duck has never passed a test
def('companion', 'toycar', { words: 'toy car, car, little car, race car, remote control car, wooden car, rc car, tiny car', tags: 'machine travel retro mischief home', at: 'ground hat', ramp: 'red', ramp2: 'yellow' }, k => {
  const p = pet(k), rev = p.on(.44, .62), jump = p.on(.62, .7) ? 2 : 0, sh = rev && p.i % 2 ? 1 : 0, r = p.step || rev ? p.i % 2 : 0;
  p.put(`
    ..2333..
    .233334.
    .2kW334.
    OOkk334.
    zz33334.
    .33334..
    333344..`, -2 + sh, -7 - jump);
  p.put(`
    ....u..............
    ....uW......bbcc...
    .bbbbbbcddddbbbcc..
    abbbbbbbccccccccccd
    yybWWbbbccWkkWccccd
    yybWWbbbccWkkWccdCC
    bbbbbbbbcccccccccd.
    .ddddddddddddddde..`, -9 + sh, -1 - jump);
  if (p.shut(8)) p.put('33\n44', sh, -10 - jump);
  for (const X of [-8, 3]) p.put(r ? `
    .kkk.
    kKSkk
    kSWSk
    kkSKk
    .kkk.` : `
    .kkk.
    kSkSk
    kkWkk
    kSkSk
    .kkk.`, X + sh, jump && X < 0 ? -jump : jump ? -1 : 0);
  if (rev || p.step) { const s = p.i % 4; p.put(['G', 'SG\nG.', 'WS.\nSGS', '.S.\nS.G'][s], 10 + s, -1 - (s >> 1)); } return p.q;
});
// folded from a school report. The report was not good
def('companion', 'paperplane', { words: 'paper plane, paper airplane, paper aeroplane, paper planes, paper dart, folded plane', tags: 'sky school travel young poor', at: 'air', fly: true, ramp: 'white', ramp2: 'red' }, k => {
  const p = pet(k), a = TAU * p.t, dx = rnd(3 * cos(a)), dy = rnd(3 * sin(a)), L = p.cv.at(p.x + dx, p.y + dy, p.rest ? -.42 * cos(a) : p.up > 2 ? .4 : .1), f = (m, c) => p.q.fill(m, p.key[c]);
  for (let j = 0; j < 4; j++) { const b = a - j * .5 - .7; if (p.i % 2 || j % 2) p.dot('W', [9 + j * 2 + 3 * cos(b), 3 * sin(b) + 1], [10 + j * 2 + 3 * cos(b), 3 * sin(b) + 1]); }
  f(L.poly([[-9, 0], [8, -7.5], [4, -.5]]), 'c'); f(L.poly([[-9, 0], [4, -.5], [0, 6]]), 'e'); f(L.poly([[-9, 0], [4, 0], [1.5, 4.5]]), 'd'); const w = L.poly([[-9, 0], [4, -1], [8.5, 4.5]]); f(w, 'b'); f(L.curve([[-9, 0], [4, -.8]]), 'b');
  p.q.on(L.curve([[-3, .3], [5, 3]]).and(w), KEY.u); p.q.px(KEY.R, L.p(3, .2), L.p(4, .4), L.p(3.4, 1.4)); return p.q;
});
// one of a thousand. The others are waiting
def('companion', 'papercrane', { words: 'paper crane, origami crane, origami bird, paper bird, paper cranes, origami', tags: 'sky art bird luck elegant', at: 'air hat', fly: true, ramp: 'coral', ramp2: 'white' }, k => {
  const p = pet(k), f = p.rest ? [0, 0, 0, 1, 2, 2, 2, 1][floor(p.t * 24) % 8] : p.i % 3, dy = (k.at === 'hat' ? -5 : rnd(1.5 * sin(TAU * p.t))) + [1, 0, -1][f];
  p.put([`
    ........dd........
    .......bdde.......
    ......bbddee......
    ......bbdddee.....
    .....bbbcddde.....
    .....bbbccdde.....`, `
    ..................
    ..................
    ........dddddd....
    ......bdddddee....
    .....bbbdddde.....
    .....bbbccdd......`, `
    ..................
    ..................
    ..................
    ..................
    .....bbbccdd......
    ....bbbbccddd.....`][f], -8, -2 + dy);
  p.put(`
    bbb..............d
    kbbb............dd
    Y.bbb..........ddd
    ...bbb.bbccd..cdd.
    ...bbbabbbccdccdd.
    ....bbbabbbccccd..
    .....bbbabbbccd...
    ......bbbaccdd....
    .......ccccd......
    ........cd........`, -9, 5 + dy);
  p.put([`
    ...ab....
    ..abb....
    ..abbc...
    .abbbc...
    .abbbcc..
    abbbbcc..
    abbbccc..
    .bbccc...`, `
    .abbbbb..
    abb22bbb.
    .abbbbbcc
    ..bbbccc.`, `
    ..bbbccc.
    .abbbbccc
    abb22bccc
    abbbbccc.
    .abbccd..
    .abccd...
    ..ccd....`][f], -4, [0, 1, 7][f] + dy); p.put('22', -1, [-3, 0, 4][f] + dy); return p.q;
});
// a good listener, if you are stuck on something
def('companion', 'rubberduck', { words: 'rubber duck, rubber ducky, rubber ducks, bath duck, toy duck, bath toy, debugging duck', tags: 'water home cute sea retro', at: 'ground hat', ramp: 'yellow', ramp2: 'orange' }, k => {
  const p = pet(k), sq = p.on(.5, .56) || p.on(.62, .68) ? 1 : 0, T = p.t * 24 | 0;
  p.put(sq ? `
    ..............c..
    .bbbbb.......cc..
    bbabbbccbbbbcccd.
    babbbbbbbcccccdd.
    bbbbbbbcccccccdd.
    .bbbbcccccccddd..
    ...ddddddddddd...` : `
    .............c.
    .bbbbb......cc.
    bbbbbbb..bbccc.
    babbbbbbbbcccd.
    babbbbbbccbccdd
    bbbbbbbcccccddd
    bbbbbbccccccddd
    .bbbbcccccdddd.
    ...dddddddddd..`, -6 - sq, 0);
  p.put(`
    ..bbbbb..
    .babbbbc.
    bbabbbbcc
    bbkkbbbcc
    bbWkbbccd
    .bbbbbccd
    ..bbbccd.`, -8, -6 + sq);
  p.put(sq ? '2222.\n.....\n.333.' : '.2233\n33334\n.444.', -11, -7 + sq); if (p.shut(6)) p.put('bb\nee', -6, -8);
  p.put('..WW.WW\n.WWWWWS\nWWAWWSS\n.WS.SS.', -7, -11 + sq); if (sq) p.put('W..W\n....\nW..W', -15, -5); for (let j = 0; j < 3; j++) { const u = (T + j * 8) % 24; if (u < 18) p.put(u < 9 ? 'A' : 'WA\nAu', 5 + j * 2 - (u >> 3), -9 - u / 2 + j); } return p.q;
});
// won the war of the bedroom. Lost an eye
def('companion', 'teddy', { words: 'teddy bear, teddy, stuffed bear, plush bear, stuffed animal, plushie, soft toy, cuddly toy, teddies', tags: 'home cosy cute young old', at: 'ground shoulder hat', ramp: 'wood', ramp2: 'sky' }, k => {
  const p = pet(k), h = p.on(.5, .8) ? (p.t < .54 || p.t > .77 ? 1 : 2) : 0, l = h > 1 ? 1 : 0;
  p.put(`
    ..bbbccc....
    .bbNNNcccd..
    bbNNNNNcccd.
    bcNNNNNccdcd
    b.bNNNcccd.d
    bbbbNccccccd
    NNNbb.dNNNcd
    NwNb..dNwNd.
    .NN.....NN..`, -7, 0);
  p.put('.333\n3222\n343.', -1, -3); p.dot('w', [-2, -5], [3, -5], [-2, -3], [3, -3]);
  p.put(`
    .bb......cc.
    bNNb....cNNc
    bNbbbbbbbcNc
    .babbbbbbccd
    bbbbbbbmbmcd
    bWkbbbbbmbcd
    bkkbbbbmbmcd
    bNNkkNNNbbcd
    .NNNkNNNbccd
    .bNwwwNbccd.
    ..bbbbbccd..`, -8 - l, -7 + h);
  if (p.shut(6) || l) p.put('bb\nww', -7 - l, -11 + h); if (l) { const z = floor(p.t * 24); p.put('WW.\n.W.\n.WW', -10 - z % 3, -14 - z % 6); } return p.q;
});
// would love a hug
def('companion', 'cactus', { words: 'cactus, cacti, cactus in a pot, potted cactus, prickly plant, succulent, cactuses', tags: 'desert garden west hot home', at: 'ground hat shoulder', ramp: 'green', ramp2: 'copper' }, k => {
  const p = pet(k), hug = p.on(.46, .8), w = hug && p.i % 4 < 2 ? 1 : 0, sw = p.step || 0;
  p.put(`
    22333333344
    .444444455.
    .223333344.
    .22333334..
    ..2333344..
    ..3333344..`, -5, 0);
  p.put(hug ? `
    ab.
    bbc
    abc
    .bbc
    ..bbc` : `
    .ab..
    .bbc.
    .abc.
    .bbbc
    ..bcc`, hug ? -10 : -9, hug ? -8 - w : -7); p.put(hug ? `
    ..bd
    .bcd
    .ccd
    bcd.
    cd..` : `
    .bcd.
    .bcd.
    .ccd.
    cccd.
    ccd..`, 4, hug ? -7 - w : -6);
  p.put(`
    ...bbcc..
    .bbbcbcc.
    .babbbccd
    bbbbcbccd
    bWkbbWkcd
    bkkbbkkcd
    bPbkkbPcd
    babbbbccd
    bbbbcbccd
    babbbcccd
    bbbbbbccd`, -5, -5);
  if (p.shut(6) || hug) p.put('bbbbbb\njjbbjj', -4, -10); if (hug) p.put('kkkk\nb77b', -4, -8);
  p.dot('M', [-5, -13], [-6, -9], [4, -12], [-2, -14], [1, -9]);
  p.put('.P.P.\nPPNPP\n.PYP.\n..p..', -2 + (sw > 0 ? 1 : 0), -15); return p.q;
});
// dances when it thinks nobody is looking
def('companion', 'flowerpot', { words: 'potted flower, flower, flower pot, flowerpot, daisy, sunflower, dancing flower, flowers, flower in a pot', tags: 'garden spring music home cute', at: 'ground hat shoulder', ramp: 'white', ramp2: 'blue' }, k => {
  const p = pet(k), s = sin(TAU * (p.rest ? p.t * 2 : p.flap)), h = rnd(2.4 * s), m = rnd(1.2 * s), sh = p.shut(8);
  p.q.fill(p.cv.path([[p.x, p.y - 6], [p.x + m, p.y - 9], [p.x + h, p.y - 12]], .9), KEY.l); p.q.fill(p.cv.curve([[p.x - 1, p.y - 6], [p.x + m - 1, p.y - 9], [p.x + h - 1, p.y - 11]]), KEY.L);
  p.put(s > 0 ? 'LL...\n.LLl.\n..ll.' : '..L.\n.LLl\nLLl.\n.l..', -5, -7); p.put(s > 0 ? '..l.\n.lj.\nlljj\n.jj.' : '...jj\n.llj.\n.jj..', 1, s > 0 ? -8 : -7);
  p.put(`
    2233333344
    .55555555.
    .23333334.
    .2W3W3W34.
    .23W3W344.
    ..333344..`, -5, 0);
  p.put(`
    ....bb.bb....
    .bb.abbbb.cc.
    .bbbbbbbbccc.
    ..bbYYYYbccb.
    bbbYyYYYobbbc
    bbbYYYYYoobcc
    .bYYYYYYoob..
    bbbYYYYYoobcc
    bbbYYYYoobccc
    ..bbooooobcc.
    .bbbbccccccc.
    .bb.bbbcc.cc.
    ....bb.cc....`, -6 + h, -10);
  p.put(sh ? '....\nk..k' : 'k..k\nk..k', -3 + h, -16); p.put('w..w\n.ww.', -3 + h, -13); p.dot('O', [-4 + h, -14], [1 + h, -14]); return p.q;
});
// says it is sweating, not melting
def('companion', 'snowman', { words: 'snowman, little snowman, snow man, snowmen, snow friend, snowwoman', tags: 'winter cold cute party', at: 'ground hat', ramp: 'white', ramp2: 'red' }, k => {
  const p = pet(k), melt = p.on(.46, .8), h = melt && p.t > .5 && p.t < .76 ? 1 : 0, u = melt ? floor((p.t - .46) * 24) : 0, w = p.on(.1, .3) && p.i % 4 < 2 ? 1 : 0;
  if (h) p.put('.uuuuuuuuuu.', -7, 0);
  p.put(`
    ..bbbbcc...
    .babbbbccd.
    bbbbbbbbccd
    bbbkbbbbccd
    bbbbbbbbccd
    .bbkbbbccd.
    ..bbbbccd..`, -6, 0); p.put(w ? 'w...\n.ww.\nw..w' : '....\nw..w\n.www', -10, w ? -5 : -3); p.put('xx.x\nx.xx\n.xx.', 4, -4);
  p.put(`
    ..bbbbb..
    .babbbbc.
    bbbbbbbcc
    bkkbbkkcd
    bkkbbkkcd
    OOOFbbccd
    .bbbkbcd.
    ..kkbbd..`, -6, -6 + h);
  if (p.shut(8)) p.put('bb..bb\nkk..kk', -5, -9 + h);
  p.put('2233333344\n.444444455\n......344.\n......344.', -5, -3 + h);
  p.put(`
    ...KKKKk..
    ...KKKKk..
    ...33344..
    .KKKKKKkk.`, -7, -13 + h + (h ? 1 : 0)); if (melt) { p.dot('B', [-7, -11 + u], [-7, -12 + u]); p.dot('u', [-7, -13 + u]); } return p.q;
});
// keeps well away from the cactus
def('companion', 'balloondog', { words: 'balloon dog, balloon animal, dog balloon, balloon puppy, balloon animals, party balloon dog', tags: 'party circus cute sweet', at: 'ground hat shoulder', ramp: 'raspberry' }, k => {
  const p = pet(k), bob = p.on(.45, .85) ? rnd(3 * p.act(.45, .85)) : 0, w = p.i % 6 < 3 ? 1 : 0, Y = -bob, ball = (dx, dy, dark) => p.put(dark ? '.cc.\nccdd\nccdd\n.dd.' : '.bb.\nbWbc\nbbcd\n.cd.', dx, dy + Y);
  ball(-5, 0, 1); ball(5, 0, 1);
  p.put('.b.\nbWc\nbbc\nbcd\n.d.', 7 + w, -6 + Y);
  p.put(`
    .bbbbbbcc.
    bbWWbbbccd
    bbbbbbbccd
    .cccccddd.`, -2, -4 + Y);
  ball(-2, 0); ball(3, 0); p.put('.c.\nbcd\nbcd\n.d.', -4, -5 + Y);
  p.put('.bb.\nbWbc\nbbbc\nbbcd\n.cd.', -5, -10 + Y); p.put('.bc.\nbbcd\nbbcd\nbccd\n.dd.', -1, -10 + Y);
  p.put(`
    ..bbbbbc..
    .bWWbbbbc.
    dbbbbbbbcd
    .bbbbbccd.
    ..cccccd..`, -10, -7 + Y); p.dot('d', [-11, -10 + Y], [-11, -8 + Y]);
  p.put(p.shut(8) ? '...\nk.k' : 'k.k\nk.k', -7, -8 + Y); p.dot('k', [-6, -7 + Y]);
  if (bob > 1) p.q.fill(p.cv.rect(p.x - 5, p.y, p.x + 6, p.y), KEY.K); return p.q;
});
// the other one never came back from the wash
def('companion', 'sock', { words: 'living sock, sock puppet, sock, odd sock, lost sock, socks, sock monster', tags: 'home mischief poor cosy party', at: 'ground shoulder hat', ramp: 'red', ramp2: 'cream' }, k => {
  const p = pet(k), talk = p.on(.42, .8), o = (talk && p.i % 4 < 2) || p.air ? 2 : 0, s = p.step > 0 ? 1 : 0;
  p.put(`
    .bbbccd
    .bbbccd
    .bbbccd
    .222334
    .222334
    bbbbbccd
    b2b2c3d3
    b2b2c3d3`, 0 + s, 0);
  p.put(`
    ....bbbbbbb...
    ..bbbbbbbbbb2.
    .2bbbbbbbbb222
    222bbbbbbbb223
    2222bbbbbbb233
    33344dddddddd3`, -8, -8 - o);
  if (o) p.put('kkkkkkkkkkkcd\nk777kkkkkkkcd', -7, -8);
  p.put(`
    2222bbbbbbccd3
    .222bbbbbcccd.
    ...33ccccccd..`, -8, -5);
  p.put('.YYY.\nYkYko\nYYYYo\n.ooo.', -5, -12 - o); p.put('.WWW.\nWkkWS\nWkkWS\n.SSS.', 0, -12 - o); if (p.shut(7)) p.put('.bbb.\nbbbbb\nkkkkk\n.bbb.', 0, -12 - o);
  p.dot('y', [2, -7], [4, -6]); return p.q;
});
// somebody took one bite and then lost their nerve
def('companion', 'toast', { words: 'toast, slice of toast, bread, slice of bread, buttered toast, living toast, breakfast', tags: 'food kitchen home cute', at: 'ground hat shoulder', ramp: 'sand', ramp2: 'yellow' }, k => {
  const p = pet(k), s = p.step, hop = p.on(.48, .54) || p.on(.6, .66) ? 1 : 0, u = p.rest ? p.t : .3, dr = u < .25 ? 0 : u < .6 ? 1 : 2;
  p.put(s > 0 ? 'w...x\nww...' : s < 0 ? 'w...x\n...xx' : 'w...x\nww.xx', -4, p.air ? 1 : 0);
  p.put(`
    ..zzzzz.......
    .zbbbbbz......
    zbbbbbbbzzww..
    zbabbbbbcbbcw.
    zbbbbbbbbbbcw.
    .zbbbbbbbbcw..
    .zbbbbbbbbcw..
    .zbbbbbbbbcw..
    .zbbbbbbbbcw..
    .zbbbbbbbccw..
    .zbbbbbbcccw..
    ..zzzwwwwww...`, -8, -2 - hop);
  p.put(`
    11222
    12223
    22233
    22334`, -5, -9 - hop); if (dr) p.dot('2', [-4, -8 - hop], [-4, -7 - hop]), p.dot('3', [-2, -8 - hop]); if (dr > 1) p.dot('2', [-4, -6 - hop], [-4, -5 - hop]), p.dot('3', [-2, -7 - hop]);
  p.put(p.shut(9) || hop ? '......\nkk..kk' : 'kW..kW\nkk..kk', -6, -5 - hop); p.put(hop ? 'kk\n77' : 'kk', -4, -3); p.dot('s', [-7, -4 - hop], [0, -4 - hop]);
  p.put(hop || p.air ? 'z.\n.z' : '.z\nz.', -9, -4 - hop); p.put(hop || p.air ? '.w\nw.' : 'w.\n.w', 4, -4 - hop); return p.q;
});
// has decided to come out later. Much later
def('companion', 'egg', { words: 'egg with legs, egg, walking egg, eggs, hatching egg, easter egg, running egg', tags: 'food farm spring mischief cute', at: 'ground hat shoulder', ramp: 'white', ramp2: 'sky' }, k => {
  const p = pet(k), peek = p.on(.42, .86), o = peek ? (p.t < .48 || p.t > .81 ? 1 : 3) : p.air ? 3 : 0, s = p.step, lk = p.on(.62, .74) ? 1 : 0, sh = p.shut(4) || p.shut(17);
  p.put(s > 0 ? '.o...o\n.o..oo\noo....' : s < 0 ? '.o...o\noo...o\n....oo' : p.air ? '.o..o.\no....o\no....o' : '.o..o.\n.o..o.\noo.oo.', -4, p.air ? 1 : 0);
  if (o) p.q.fill(p.cv.rect(p.x - 5, p.y - 10 - o, p.x + 4, p.y - 9), KEY.k); if (o > 2) p.put('YY.YY\nyy.yy', -4 + lk, -10);
  p.put(`
    b.b.bb.bb.c..
    bbbbbbbbbbcc.
    bkk${sh ? 'b' : 'b'}bkkbbccd
    b${sh ? 'bb' : 'Wk'}bb${sh ? 'bb' : 'Wk'}bbccd
    bkkbbkkbbccd
    PPbkkbPPbccd
    3333333334445
    .2b2b2b2b3b4.
    .bbbbbbbcccd.
    ..bbbbcccdd..`, -7, -2);
  p.put(`
    ....bbbb.....
    ...bWWbbcc...
    ..bWWbbbbcc..
    ..bWbb33bccd.
    .bbbb3333bccd
    .bbbbb33bbccd
    .b.bb.bb.bccd`, -7, -11 - o); p.dot('o', [-3, -5], [-2, -5]); p.put('.3\n33', -9, -5); return p.q;
});
// does not want to be anybody's birthday
def('companion', 'cupcake', { words: 'cupcake, muffin, cup cake, cupcakes, fairy cake, little cake, cake', tags: 'sweet food party cute kitchen', at: 'ground hat shoulder', ramp: 'pink', ramp2: 'teal' }, k => {
  const p = pet(k), T = p.act(.46, .74), h = rnd(5 * T), s = p.step;
  p.put(s > 0 ? 'x....\nx..xx' : s < 0 ? '...x.\nxx.x.' : 'xx.xx', -3, p.air ? 1 : 0);
  p.put(`
    22322332334
    22322332334
    .2232233244
    .2232233244
    .2232233244
    ..23223324.`, -6, -1);
  p.put(p.shut(8) ? 'kk.kk' : 'k...k\nk...k', -4, -3); p.put(h ? 'kk\n77' : 'kk', -2, -2); p.dot('s', [-5, -2], [1, -2]);
  p.put(`
    .....bc.....
    ....bbcc....
    ...bbbccd...
    ...ccdddd...
    ..bbbbbcccd.
    .bbbbbbccccd
    ..cdddddddd.
    .bbbbbbbcccd
    bbbbbbbbccccd
    .cddcddddddd.`, -7, -7);
  for (const [ch, u, v] of [['T', -4, -9], ['Y', -1, -8], ['B', 2, -9], ['Y', -3, -12], ['T', 1, -11], ['B', -1, -13]]) p.dot(ch, [u, v]);
  p.put('...l.\n..l..\n.RR..\nRWRr.\nRRRr.\n.rr..', -3 + (h ? 1 : 0), -16 - h); return p.q;
});
// thinks everything can wait four minutes
def('companion', 'teacup', { words: 'teacup, tea cup, cup of tea, cup, mug, coffee cup, coffee, tea, cuppa', tags: 'home cosy kitchen elegant old', at: 'ground hat', ramp: 'white', ramp2: 'blue' }, k => {
  const p = pet(k), T = floor(p.t * 24), heart = p.on(.46, .82), tilt = p.air || p.step > 0;
  p.put('2bbbbbbbbbcccccd3\n..ddddddddddde..', -9, 0);
  p.put('.bbc.\nb..cc\n...cd\n..cd.\nccd..', 3, -3);
  p.put(`
    .bbbbbbbbbbc.
    bwwwFFFwwwxcc
    bbwwwwwwwxccd
    bbbbbbbbbcccd
    bbbbbbbbbcccd
    .bbbbbbbbccd.
    .2323232434d.
    ..bbbbbbccd..
    ...bbbbccd...`, -8, -1);
  p.put(p.shut(7) || heart ? 'kk..kk' : 'k...k\nk...k', p.shut(7) || heart ? -6 : -5, -5); p.put('kkk', -4, -3); p.dot('s', [-6, -4], [1, -4]);
  p.q.fill(p.cv.curve([[p.x + 1, p.y - 9], [p.x + 3, p.y - 7], [p.x + 3, p.y - 5]]), KEY.G); p.put('RRR\nRWR\nRRR', 2, -3);
  if (heart) { const u = rnd((p.t - .46) / .36 * 6); p.put(`
    .WW.WW.
    WWWWWWS
    WWWWWWS
    .WWWWS.
    ..WWS..
    ...S...`, -6, -10 - u); } else if (tilt) p.dot('F', [-9, -11], [-7, -13], [-10, -9]); else for (const j of [0, 1]) { const u = (T + j * 6) % 12; if (u < 10) p.put(u % 6 < 3 ? '.W\nW.\n.W' : 'W.\n.W\nW.', -5 + j * 4, -10 - u / 3); } return p.q;
});
// it only ever rains underneath it
def('companion', 'umbrella', { words: 'floating umbrella, umbrella, parasol, brolly, flying umbrella, umbrellas', tags: 'magic sky city elegant sea', at: 'air', fly: true, ramp: 'red', ramp2: 'cream' }, k => {
  const p = pet(k), shut = p.on(.5, .54) || p.on(.62, .66) ? 1 : p.on(.54, .62) ? 2 : 0, dy = rnd(1.6 * sin(TAU * p.t)) - (shut ? 1 : 0), T = p.i;
  p.q.fill(p.cv.rect(p.x, p.y - 8 + dy, p.x, p.y + 6 + dy), KEY.w); p.put('.....kk\n....kYY\nwz.wzz.\nwz.zw..\n.zzw...', -3, 10 + dy);
  if (!shut) for (let j = 0; j < 4; j++) { const v = (T + j * 3) % 8, X = [-6, -3, 3, 6][j]; if (v < 7) p.dot(v < 4 ? 'u' : 'B', [X, 1 + v + dy], [X, 2 + v + dy]); }
  p.put(shut > 1 ? `
    ...b...
    ..bcd..
    ..bcd..
    .1bc3d.
    .1bc3d.
    .1bc3d.
    12bcd34
    12bcd34
    12bcd34
    .2.c.4.` : shut ? `
    ......b......
    ....bbccd....
    ...2bbcc3d...
    ..22bbcc33d..
    .222bbcc333d.
    .222bbcc333dd
    222bbbccc33dd
    22.bb.cc.3.dd
    2..b...c....d` : `
    ........b........
    ......bbccc......
    ....22bbcc33dd...
    ..2222bbccc33dd..
    .2222bbbccc333dd.
    .2222bbbccc333ddd
    22222bbbccc333ddd
    22.22bb.c.c3.3d.d
    2...2b..c..3...d.`, [-8, -6, -3][shut], (shut > 1 ? 1 : 0) + dy);
  if (!shut) p.put(p.shut(8) ? 'kk..kk' : 'k...k\nk...k', -5, -3 + dy); if (!shut) { p.dot('s', [-6, -2 + dy], [1, -2 + dy]); p.dot('k', [-3, -2 + dy]); } return p.q;
});
// knows one tune. You will know it too
def('companion', 'musicbox', { words: 'music box, musical box, ballerina, dancing ballerina, jewelry box, jewellery box, wind up music box', tags: 'music home elegant retro magic', at: 'ground hat', ramp: 'wood', ramp2: 'pink' }, k => {
  const p = pet(k), f = floor(p.i / 2) % 4, T = floor(p.t * 24), up = p.air ? 1 : 0;
  p.put(`
    ...bbbbbccc..
    .bbQQQQQmmcc.
    bbQQQQQQmmmcd
    bQQQQQQQmmmmd
    bQQQQQQQmmmmd
    bQQQQQQQmmmmd
    bQQQQQQQmmmmd
    bQQQQQQQmmmmd
    cQQQQQQQmmmmd
    cQQQQQQQmmmmd`, -7, -5);
  p.put([`
    N..z..N
    .N.N.N.
    ..NNN..
    ...3...
    ..233..
    2222333
    .2.3.4.
    ...N...
    ...n...`, `
    ...zN..
    ..zN.N.
    ..NNN..
    ...3...
    ..233..
    .222334
    ..2.34.
    ...NN..
    ...n...`, `
    N..z..N
    .N.z.N.
    ..NnN..
    ...3...
    ..233..
    2222333
    .2.3.4.
    ...N...
    ...n...`, `
    ..Nz...
    .N.Nz..
    ..NNN..
    ...3...
    ..233..
    2223334
    .2.34..
    ..NN...
    ...n...`][f], -4, -5 - up);
  p.put(`
    abbbbbbbbccccd
    bccccccccddddx
    bccYccYccYdddx
    bcYyYYyYYyYddx
    bccYccYccYdddx
    .Y..........o.`, -7, 0);
  p.put(['.R\nG.\nG.', '..\nGR\n..', '..\nG.\n.R', '..\nG.\nR.'][f], 7, -2);
  for (const j of [0, 1]) { const u = (T + j * 12) % 24; if (u < 16) note(p, (j ? 6 : -12) + (u >> 2 & 1), -9 - u / 2, 'yT'[j]); } return p.q;
});
// has been awake since it can remember
def('companion', 'alarmclock', { words: 'alarm clock, clock, ringing clock, alarm, clocks, wake up clock, little clock', tags: 'machine home retro school work', at: 'ground hat', ramp: 'teal', ramp2: 'brass' }, k => {
  const p = pet(k), ring = p.on(.5, .78), sh = ring || p.air ? (p.i % 2 ? 1 : -1) : 0, s = p.step, h = ring ? 1 : 0;
  p.put(s > 0 ? 'cc....cd\nd.....dd' : 'cc....cd\ndd....dd', -5, 0);
  p.put(`
    .222.....333.
    22233.g.33344
    223334g333444`, -7 + sh, -13 - h); p.dot('G', [-1 + 2 * sh, -13 - h], [-1 + 2 * sh, -14 - h]); p.put('.ggg.\ng...g', -3, -14 - h);
  p.put(`
    ...bbbbccc...
    ..bbWWWWSccd.
    .bbWWWWWWSccd
    bbWWWWWWWWScd
    bbWWWWWWWWScd
    bWWWWWWWWWScd
    bbWWWWWWWWScd
    bbWWWWWWWWScd
    .bbWWWWWWSccd
    ..bbWWWWSccd.
    ...cccccddd..`, -7 + (ring ? sh : 0), -1 - h);
  const X = -7 + (ring ? sh : 0); p.dot('g', [X + 5, -10 - h], [X + 2, -6 - h], [X + 9, -6 - h], [X + 5, -3 - h]);
  p.put(ring ? 'WW..WW\nWk..Wk' : p.shut(7) ? '......\nkk..kk' : 'hh..hh\nkk..kk', X + 2, -7 - h); if (!ring) p.put('.kk.\nk..k', X + 3, -4); else p.put('kk\n77\nkk', X + 4, -3 - h);
  if (ring) p.put(p.i % 2 ? 'W..............W\n.W............W.\n................\nW..............W' : '................\nW..............W\n.W............W.\n................', -9, -13); return p.q;
});
// can only move in an L, which makes doors difficult
def('companion', 'chessknight', { words: 'chess knight, chess piece, chess horse, horse, knight piece, chess, little horse, pony', tags: 'knight wise school old royal', at: 'ground hat', ramp: 'bone', ramp2: 'forest' }, k => {
  const p = pet(k), t = p.rest ? p.t : 0, up = t > .4 && t < .82, h = !up ? 0 : t < .46 || t > .77 ? 3 : 7, dx = !up ? 0 : t > .56 && t < .7 ? -4 : t > .5 && t < .56 || t >= .7 && t < .75 ? -2 : 0;
  if (h) p.q.fill(p.cv.rect(p.x - 4 + dx, p.y, p.x + 3 + dx, p.y), KEY.K);
  p.put(`
    ...b.c.......
    ..bbbcd......
    ..bbbbcedd...
    .bbbbbbceed..
    .bkWbbbccde..
    bbkkbbbbceed.
    bbbbbbbbccde.
    bbbbbcbbbceed
    kbbbcdbbbccde
    .cccd.bbbccd.
    .....bbbbccd.
    ....bbbbccd..
    ...bbbbcccd..
    ..cccccccddd.
    .bbbbbbccccdd
    .222333334445`, -8 + dx, -h);
  if (p.shut(6)) p.put('bb\ndd', -6 + dx, -10); p.dot('W', [-5 + dx, -14 - h]); if (up && dx) p.put('y.\ny.\nyy', 5, -11); return p.q;
});
// ready for the sky to fall
def('companion', 'chicken', { words: 'chicken with a helmet, chicken, hen, army chicken, chickens, rooster, cockerel, battle chicken', tags: 'bird farm war mischief', at: 'ground hat shoulder', ramp: 'white', ramp2: 'moss' }, k => {
  const p = pet(k), pk = p.on(.46, .52) || p.on(.58, .64), s = p.step, hy = pk ? 5 : 0, hx = pk ? -2 : 0;
  p.put(s > 0 ? 'o...o\n.o.oo\noo...' : s < 0 ? 'o...o\no..o.\n..oo.' : p.air ? 'o..o.\n.o..o\n.o..o' : '.o..o\n.o..o\noo.oo', -4, p.air ? 2 : 0);
  p.put(`
    ..........bb.c.
    .........bbbcc.
    ...b....bbbccd.
    ..bbbbbbbbccd..
    .bbbbbbbbbccd..
    bbbbcbbbcbccd..
    bbbbbcccbccd...
    .bbbbbbbcccd...
    ..bbbbccccd....
    ....ccccd......`, -7, -2);
  if (p.air) pinion(p, -2, -6, { e: '7f708a' });
  p.put(`
    .bbbbc.
    bbkWbc.
    obkkbcc
    oobbbcc
    .RRbbbc
    .RRbbcc
    ..bbbbc`, -9 + hx, -7 + hy); if (p.shut(6)) p.put('bb\ngg', -7 + hx, -11);
  p.put(`
    ...2233...
    ..2W23334.
    .223333444
    .223334444
    4444444445`, -10 + hx, -12 + hy); p.dot('w', [-4 + hx, -11 + hy], [-4 + hx, -10 + hy], [-5 + hx, -9 + hy]); if (pk) p.dot('y', [-14, 0], [-13, -1]); return p.q;
});
// you, but braver
def('companion', 'minime', { words: 'tiny me, mini me, tiny version of themselves, tiny owner lookalike, mini version, little twin, small copy, tiny person, lookalike', tags: 'cute mischief young magic', at: 'ground hat shoulder' }, k => {
  const p = pet(k), S = k.S, H = k.H, D = k.D, M = k.M, wv = p.on(.5, .8), w = wv && p.i % 4 < 2 ? 1 : 0, s = p.step, sh = p.shut(9), lk = k.look > 0 ? 1 : 0, key = { 6: S[1], 7: S[2], 8: S[3], h: H[1], H: H[2], g: H[3], r: D[2], q: D[3], Y: M[1], o: M[3] };
  p.put(s > 0 ? 'I..II\nw..w.\n...ww' : s < 0 ? 'I..II\nw...w\nww...' : p.air ? 'I..II\nw...w\nww..ww' : 'I..II\nw..w.\nww.ww', -4, p.air ? 1 : 0, { key });
  p.put(`
    .bbccd.
    bbbcccd
    bbYccdd
    rrYrrqq
    bbbccdd`, -5, -3, { key }); p.put(wv ? (w ? '.67\nbb.' : '67.\n.bb') : 'cc\ncd\n77', 2, wv ? -7 : -4, { key }); p.put('bb\nb.\n66', -7, -4, { key });
  p.put(`
    .666777HH.
    6666667HHg
    6${sh ? '66666' : 'Wk6Wk'}7HHg
    6${sh ? 'kk6kk' : 'kk6kk'}778g
    6666667788
    66k6667788
    .6kkk6788.`.replace('6kkk6', lk || wv ? '6kkk6' : '66kk6'), -7, -8, { key }); if (lk || wv) p.dot('7', [-4, -8]);
  p.put('66\n66', -9, -10, { key });
  p.put(`
    ...bbbbcc...
    ..babbbccd..
    ..babbbccd..
    ..rrrrrrqq..
    .bbbbbcccccd`, -8, -14, { key }); return p.q;
});

// ---- friends that come with a job. Same alphabet as companions.js: a to e and 1 to 5 are the two ramps, the rest never changes colour
const legs = (p, still, a, b) => (p.step > 0 ? a : p.step < 0 ? b : still);
// has very short legs and a very long to-do list
def('companion', 'corgi', { words: 'corgi, corgis, royal dog, corgi puppy, short legged dog, sausage dog, dachshund', tags: 'animal royal cute home', at: 'ground hat', ramp: 'orange' }, k => {
  const p = pet(k), w = p.on(.4, .8) && p.i % 4 < 2 ? 1 : 0;
  p.put(legs(p, 'WW.WW..WW.cc\nWW.....WW...', 'WW....WW..c.\nWW.....WW...', '.WW.WW..cc..\n....WW...cc.'), -4, 0);
  p.put(`
    ..b...bc.......
    ..bb..bcc......
    ..bnb.bnc......
    ..bbbbbbcc.....
    .bbWbbbbcc.....
    .bbWkbbbcc.....
    kWWWWbbbcbbbbb.
    kkWWWWbccbbbbcc
    .WWWWWbcbbbbccc
    ..UYUUUbbbbbccd
    ...WWWWbbbbccdd
    ....WWcccccWdd.`, -8, -2);
  p.put(w ? 'W.\nWW' : '.W\nWW', 6, -8 + w); if (w) p.put('PP\nPP', -7, -4); if (p.shut(4)) p.put('bb\nww', -6, -7); return p.q;
});
// expects the lake to come along
def('companion', 'swan', { words: 'swan, swans, white swan, cygnet, goose, geese, royal swan', tags: 'bird royal elegant water', at: 'ground', ramp: 'white', ramp2: 'gold' }, k => {
  const p = pet(k), n = p.act(.4, .7) > .5 ? 1 : 0;
  p.put(`
    ...........bb..
    .........bbbbc.
    ...bbbcbbbbbccc
    ..bbbbbcbbbbcc.
    ..bbbbbbcccccd.
    ..bbbbbbbbccdd.
    ...ccccccccdd..`, -7, -1);
  p.put(p.i % 12 < 6 ? 'uBBWWBBBBBBWBBBu\n..BB.uuBB..BB...' : 'BBBBWWBBBWBBBuBB\n.uBB..BBuu..B...', -8, 1);
  if (p.air) p.put('..bbb\n.bbbcc\nbbbcc.\nbbcc..', 0, -7);
  p.put(`
    ..2.2.2...
    ..23232...
    ...bbbb...
    ..bkbbbb..
    oobkbcbb..
    .kk..cbb..
    .....bbb..
    ....bbbc..
    ...bbbc...
    ..bbbc....
    ..bbbc....`, -8 - n, -5 + n); p.dot('r', [-3 - n, -14 + n]); if (p.shut(7)) p.dot('b', [-5 - n, -12 + n]); return p.q;
});
// will eat the map, and then the table under the map
def('companion', 'goat', { words: 'goat, goats, little goat, mountain goat, baby goat, billy goat, ibex', tags: 'animal farm mountain mischief', at: 'ground', ramp: 'white', ramp2: 'mustard' }, k => {
  const p = pet(k), c = p.rest && p.i % 6 < 3 ? 1 : 0;
  p.put(legs(p, 'cc.c..cd.d\ncc.c..cd.d\n66.6..66.6', 'cc..c..cd.d\ncc..cc.cd..d\n66...6.66..6', '.cc.c.cd.d\n..cc.cd..d\n..66.66..6'), -3, 0);
  p.put(`
    ....DDD.......
    ...DDDD6......
    ...D..D66.....
    ..bbbb.66c....
    .bbbbbbcnnc...
    .bWkbbbccc....
    bbkkbbbc......
    bbbbbbbbbbbbb.
    nbbbbbcbbbbbccb
    .bbb.bbbbbbbccd
    .W...22bbbbbcd.
    .W..23Y3bbbccd.
    ......bbcccccd.`, -8, -3);
  if (!p.air) { p.put(c ? 'SS.\nfSf' : 'fSf\n.SS', -11, -4 + c); p.dot('R', [-11, -5]); } if (p.shut(3)) p.put('bb\ngg', -6, -9); return p.q;
});
// thinks it is terrifying. Nobody has told it
def('companion', 'babydino', { words: 'baby dinosaur, dinosaur, little dinosaur, tiny dinosaur, dino, dinosaurs, baby dino, t-rex, t rex, baby t-rex, raptor', tags: 'animal jungle cute old monster', at: 'ground hat shoulder', ramp: 'green', ramp2: 'orange' }, k => {
  const p = pet(k), r = p.on(.5, .72), o = r ? 1 : 0;
  p.put(legs(p, '.bb..cd\nbbb.bcd', 'bb....cd\nbb...bcd', '..bb.cd\n..bbbcd'), -5, 0);
  p.put(`
    ....bcccdd3....
    ..ffbbcccdd....
    ..fffbbcccdd3..
    ..fffbcccccdd..
    ..fffbccccccddd
    ...ffcccccddddd
    ....ccccddd....`, -7, -2); p.put(r ? 'b.b\nbbb' : 'bbb\nb.b', -8, -6);
  p.put(`
    .....33......
    ..bbbbbb33...
    .bbbbbbbcc3..
    .bWWbbbbccd..
    bbWkbbbbccd3.
    bbbbbbbbbcd..
    bbbbbbbbccd..`, -9, -9 - o);
  p.put(r ? 'WxWxW...\nxrrrxbc.\nWxWxbbcd' : 'WbWbWbcd\n.bbbbccd', -9, -7); if (p.shut(6)) p.put('bb\ndd', -7, -11); p.put('WS\n.W', -4, -15 - o); return p.q;
});
// has been on one leg since Tuesday
def('companion', 'crane', { words: 'crane, cranes, red crowned crane, heron, stork, egret, ibis', tags: 'bird elegant water wise', at: 'ground', ramp: 'white' }, k => {
  const p = pet(k), b = p.act(.45, .75) > .6 ? 1 : 0;
  p.put(p.air ? '...hh\n....hh\n.....hh' : legs(p, '..h..\n..hh.\n..h.h\n..h..\n.hh..', '.h..h\n.h..h\n.h...h\n.h..hh\nhh....', '..hh.\n..h.h\n.h..h\n.h...\nhh...'), -2, 0);
  p.put(`
    ....bbbbbb.....
    ...bbbbbbbbcc..
    ...bbbbbbbcckkk
    ....bbbbbcckkkk
    .....bbccc.kk.k
    ......cc....k..`, -6, -5);
  p.put(`
    .....RRr..
    ....bbbbc.
    GGGGbkbbc.
    ....kkbbc.
    ......kbc.
    .....kkbc.
    .....kbb..
    ....bbbc..`, -10 - b, -10 + b); if (p.shut(5)) p.dot('g', [-5 - b, -15 + b]);
  if (p.air) p.put('....bbk\n..bbbkk\n.bbbckk\nbbbbck.', -1, -9); return p.q;
});
// swims through air as if it had paid for it
def('companion', 'koi', { words: 'koi, koi fish, carp, koi carp, flying fish, floating fish, japanese carp', tags: 'water garden elegant luck', at: 'air', fly: true, ramp: 'white', ramp2: 'coral' }, k => {
  const p = pet(k), b = p.rest ? rnd(1.5 * sin(TAU * p.t)) : 0, w = p.i % 8 < 4;
  p.put(`
    ......333.......
    ....bb23344.....
    ..bbbb2334bbc...
    .bbbbbb23bbbb33c
    .bWkbbbbbbb233cc
    33kkbbcb2233bcd.
    b3bbbbcb333bbcd.
    .bbbbbbbbbccd...
    ...cccccccd.....`, -9, -3 + b);
  p.put(w ? '...33\n.2333\n233bb\n.3bbc\n..bbb\n...cb' : '.333.\n2333.\n23b..\n3bbbb\n..bbcc\n....c', 6, -2 + b); p.put(w ? 'bb.\nbbc\n.cc' : 'bbb\n.cc', -2, w ? -1 + b : -2 + b); p.dot('F', [-10, -4 + b], [-11, -3 + b]);
  const o = (p.i >> 2) % 6; p.put('uu.\nuWu\n.uu', -13, -7 - o * 2 + b); if (o < 4) p.dot('8', [-10, -11 - o]); return p.q;
});
// saw you arrive. Yesterday
def('companion', 'falcon', { words: 'falcon, hawk, eagle, falcons, kestrel, bird of prey, hunting bird, hawks, eagles', tags: 'bird sky hero royal wild', at: 'shoulder ground hat', ramp: 'indigo', ramp2: 'wood' }, k => {
  const p = pet(k), l = p.on(.45, .7) ? 1 : 0;
  p.put('.W.N\n.Y.Y\nYY.YY', -4, 0);
  p.put(`
    ...WWbbccc...
    ..WWWbbcccd..
    .WWWWbbbcccd.
    .WgWWgbbbccdd
    .WWWWbbcbccdd
    .WgWgWbbbcddd
    ..WWWWbbccdde
    ..NWNg.bccdde
    ........cdde.
    .........dee.`, -6, -1);
  if (p.air) p.put('......bbb\n...bbbbcc\n.bbbccccd\nbbbccd6d.\nbbcc6d...\n.ccd.....', -1, -6);
  p.put(`
    ...bbbbc.
    ..bbbbbcc
    ..WWkbbcc
    .YYkkbbcd
    kYWWebbcd
    k.WWebccd
    ..WWWbcc.`, -8 + l, -9); if (p.shut(6)) p.put('bbb', -6 + l, -13); p.dot('Y', [0, -2]); p.dot('W', [-5 + l, -15]); return p.q;
});
// has the mane already. The roar is on order
def('companion', 'lioncub', { words: 'lion, lion cub, little lion, baby lion, lions, tiger, tiger cub, circus lion', tags: 'animal circus wild royal strong', at: 'ground hat', ramp: 'gold', ramp2: 'rust' }, k => {
  const p = pet(k), r = p.on(.5, .72), w = p.rest ? rnd(sin(TAU * p.t * 2)) : 0;
  p.put(legs(p, 'bb.bc...ccd\nbbbbbc.cccd', 'bb..bc..ccd\nbb..bbc.cccd', '.bb.bc.ccd.\n..bbbc..ccd'), -4, 0);
  p.put(`
    .bbbbbb.
    bbbbbbcc
    bbbbbccd
    bbbbccd.`, 0, -2);
  p.put('.44\n334\n.4.\n.c.\nc..\nc..', 8 + w, -5); p.dot('c', [8, -5], [7, -4]);
  p.put(`
    ...33.3334....
    ..3333333344..
    .3bb2233bb344.
    .3bnbbbbnb3344
    33bbbbbbbbc344
    33bWkbbWkbc344
    23bkkbbkkbc334
    33bbWkkWbbc344
    .33WWkWWWc3344
    .333${r ? 'xRRx' : 'WWWW'}cc334.
    ..333${r ? 'RR' : 'WW'}33344..
    ...33333344...`, -9, -2 - (r ? 1 : 0)); if (p.shut(5)) { p.put('bb..bb\nzz..zz', -6, -8); } if (r) p.put('W..\n.W.\n...\nWW.', -13, -5); return p.q;
});
// one crumb is a feast if you are this size
def('companion', 'sparrow', { words: 'sparrow, sparrows, robin, wren, brown bird, small bird, house sparrow, bluebird, blue tit', tags: 'bird spring garden plain cute', at: 'shoulder hat ground', ramp: 'wood' }, k => {
  const p = pet(k), pk = p.on(.42, .5) || p.on(.56, .64), h = pk ? 2 : 0;
  p.put(p.air ? '.z.z.' : 'z..z.\nzz.zz', -2, 0);
  p.put(`
    ...bbbccc.....
    ..Nbbcbccdd...
    .NNNbbcWccdd..
    .NNNNbbccWccdd
    .NNNNNbbcccddd
    ..NNNNDDcd..dd
    ...NNDDD......`, -5, -1);
  if (p.air) p.put('...bbb\n.bbbcc\nbbccWd\nbccdd.', -1, -6);
  p.put(`
    ...cccc..
    ..ccccdd.
    .Wkkcddd.
    hkkkWWdd.
    ggkkWWWd.
    ..kkNNc..`, -8 - h / 2, -5 + h); p.dot('W', [-6 - h / 2, -8 + h]); if (p.shut(7)) p.dot('k', [-6 - h / 2, -8 + h]); if (!p.air) p.dot('f', [-8, 0], [-7, 0], [-8, -1]); if (pk) p.dot('f', [-10, -2]); return p.q;
});
// brushes twice a day; it takes until lunch
def('companion', 'crocodile', { words: 'crocodile, alligator, crocodiles, little crocodile, baby crocodile, croc, gator, alligators', tags: 'animal water swamp jungle mischief', at: 'ground', ramp: 'green', ramp2: 'moss' }, k => {
  const p = pet(k), o = p.on(.35, .5) || p.on(.6, .75) ? 2 : 0;
  p.put(legs(p, 'bbb...bcc\nb.b..b.cc', '.bbb..bcc\n.b.b.cc.c', 'bb...bcc.\n.bb...bcc'), -2, 0);
  p.put(`
    ......4..4..4......
    .....bcbbcbbccb....
    .....bbbbbbbccccc..
    ffffbbbcbbcbbcccccd
    fffffbbbbcbbcbccccdd
    .fffffffbbbbbccd..d
    ....ffffffcccd.....`, -9, -1);
  if (o) p.put('RRRRr\nWRYRW', -10, -5); p.put('W.W.Y', -10, -4);
  p.put(`
    ......bb...
    .....bWkb..
    bb...bkkbc.
    dbbbbbbbbbc
    bbbbbbbbbcc
    W.W.Wbbbb..`, -10, -5 - o); if (p.shut(10)) p.put('bb\ndd', -4, -8 - o);
  if (o) p.put('.WuW...\nBBBBBBB', -17, -5); return p.q;
});
// fell out on purpose, to see the world
def('companion', 'tooth', { words: 'tooth, teeth, little tooth, happy tooth, molar, wisdom tooth, milk tooth, tooth friend', tags: 'cute work science mischief', at: 'ground hat shoulder', ramp: ['ffffff', 'ffffff', 'c7dcd0', '9babb2', '7f708a'], ramp2: 'aqua' }, k => {
  const p = pet(k), b = p.on(.4, .8), s = b && p.i % 4 < 2 ? 1 : 0;
  p.put(`
    ..bbb..bbc...
    .bbbbbbbbbcd.
    bbbbbccbbbbcd
    bubbbbbbbbccd
    bkkbbbkkbbccd
    bWkbbbWkbbccd
    bkkbbbkkbbccd
    PPbkkkbPPbccd
    PPbkRkbPPbcd.
    .bbbkbbbbccd.
    .bbbccbbbccd.
    .bbcd.bbccd..
    .bbcd..bccd..
    ..bd...bcd...`, -6, 0);
  if (p.shut(5)) p.put('bb...bb\nkk...kk\nbb...bb', -5, -7);
  p.put('WAW\n222\n.3.\n.3.\n.3.\n.3.\n.4.', -10 + s, -1 - s); p.put('bb', -7, -4 - s); if (b) { p.put('W.u\n.W.', -9, -9 - s); p.dot('W', [-11, -11]); } p.put('W.\n.W', 5, -13); return p.q;
});
// knows it is a fruit and does not want to talk about it
def('companion', 'tomato', { words: 'tomato, tomatoes, cherry tomato, living tomato, angry tomato, vegetable friend, vegetable', tags: 'food kitchen garden cute', at: 'ground hat shoulder', ramp: 'red', ramp2: 'green' }, k => {
  const p = pet(k), h = p.on(.5, .74) && p.i % 4 < 2 ? 1 : 0;
  p.put(legs(p, 'k...k.\nkk..kk', 'k....k\nkk...kk', '.k.k..\n.kkkk.'), -4, 0);
  p.put(`
    ..bbbbbbccc..
    .bWWbbbbbccd.
    bWWbbbbbbbcdd
    bWbbbbbbbbcdd
    bkkkbbbkkkcdd
    bbWkbbbWkbcdd
    bbkkbbbkkbcdd
    bbbbkkkbbbcdd
    .bbkbbbkbccd.
    ..bbbbbbccdd.
    ....cccddd...`, -7, -1 - h);
  p.put(`
    .....3..2..
    ...2.34.2..
    22222332233
    .3.22333.4.
    ...3..4....`, -7, -9 - h); if (p.shut(8)) p.put('bb...bb\nkk...kk', -5, -5); p.put('N\nN', -8, -4 - h); p.put(h ? 'k.\n.k' : '.k\nk.', 6, -6); return p.q;
});
// nobody ordered a hole, but here it is
def('companion', 'woodpecker', { words: 'woodpecker, woodpeckers, wood pecker, pecking bird, flicker, sapsucker', tags: 'bird forest craft work', at: 'ground', ramp: 'night', ramp2: 'wood' }, k => {
  const p = pet(k), g = p.on(.35, .8), h = g && p.i % 2 ? 1 : 0;
  p.put(`
    .1122.
    122333
    112334
    223344
    223454
    2e3344
    eee334
    2e3344
    222344
    232344
    223434
    222344
    223344
    232344
    223344
    22334445`, -11, 0); p.put('.L\nLl', -6, -1); p.put('LL.\n.Ll', -13, -16);
  p.put(`
    ....bbcc...
    ..WWWbWcc..
    ..WWWbbWcc.
    ..WWWWbWWcc
    .YWWWWbbcccd
    Y.WWWWWbWccd
    .YRRWWbbccd.
    .Y.RRRccdd..
    ........dd..
    .........dd.`, -5, -1);
  p.put(`
    ....RRRR..
    ...RRRRRrr
    ..bRRWbbr.
    GGbbWkbbc.
    .GGWbbbcc.
    ...RRWWcc.
    ....WWWbc.`, -7 - h + (g ? 0 : 1), -10); if (p.shut(3)) p.dot('g', [-1, -13]);
  if (g && p.i % 6 < 4) p.dot('2', [-9 - p.i % 3, -16 + p.i % 4], [-5, -7 + p.i % 6]); return p.q;
});
// surfaces to ask if this is Australia
def('companion', 'mole', { words: 'mole, moles, little mole, digging mole, mole with a helmet, shrew, burrowing animal', tags: 'animal cave work garden cute', at: 'ground', ramp: 'indigo', ramp2: 'yellow' }, k => {
  const p = pet(k), d = p.air ? 0 : p.on(.55, .7) ? 4 : 0;
  p.put(`
    .....2223......
    ....222333.....
    ..WW2222334....
    .W1W22223344...
    ..WW22333344...
    ...5555555555..
    ..bbbbbbbccd...
    .bbbkbbbkbcd...
    PPbbbbbbbbccd..
    PPpWWbbbbbccd..
    ..bWWbbbbbccdd.
    ...bbbbbbbccdd.
    ...bbbbbbcccdd.`, -8, -1 + d);
  p.put('nn\nnnn\nPnP', -9, -1); p.put('.nn\nnnn\nPnP', 5, -1);
  p.put(`
    ...ww..w...ww...
    .wzwwwzwwwwzwww.
    wwwwFwwwwzwwwwwx`, -9, 0); p.dot('F', [-12, -1 - (d ? 2 : 0)], [8, -(d ? 4 : 0)]); if (!d && p.shut(4)) p.dot('b', [-4, -6], [0, -6]); return p.q;
});
// came off a very important coat
def('companion', 'button', { words: 'button, buttons, living button, lost button, big button, sewing button, button friend', tags: 'craft cute home young', at: 'ground hat shoulder', ramp: 'coral', ramp2: 'sky' }, k => {
  const p = pet(k), { q, cv, x, A } = p, t = p.on(.4, .8), Y = p.y - 9 - (t && p.i % 6 < 3 ? 1 : 0), m = cv.ell(x - 1, Y, 7), e = cv.ell(x - 1, Y, 4.8), sh = p.shut(6);
  p.put(legs(p, '33...33\n.3...3.\n33..33.', '.33..33\n33....3\n3....33', '..33.33\n...333.\n..33.33'), -5, 0);
  volume(q, m, A, 3); volume(q, e, [A[1], A[1], A[2], A[2], A[3]], 7); q.on(e.edge().lit(), A[3]).on(e.edge().dim(), A[0]);
  for (const X of [x - 4, x]) { q.fill(cv.rect(X, Y - 2, X + 1, sh ? Y - 2 : Y), sh ? A[4] : KEY.k); if (!sh) q.px('ffffff', [X, Y - 2]); }
  q.fill(cv.curve([[x - 4, Y + 2], [x - 2, Y + 3], [x, Y + 3], [x + 2, Y + 2]]), KEY.U); q.px('ffffff', [x - 4, Y - 5], [x - 5, Y - 4], [x - 6, Y - 3], [x - 3, Y - 6]);
  q.fill(cv.curve(smooth([[x + 5, Y + 2], [x + 8, Y + 4], [x + 9, Y - 1], [x + 7, Y - 5]], 4)), KEY.B); q.fill(cv.curve([[x + 7, Y - 5], [x + 10, Y - 11]]), KEY.S).px('ffffff', [x + 10, Y - 11]).px(KEY.g, [x + 7, Y - 5]); return q;
});
// parks anywhere it likes
def('companion', 'tinyalien', { words: 'tiny alien, alien, little alien, ufo, flying saucer, aliens, alien in a saucer, spaceship, martian, extraterrestrial', tags: 'space science sky mischief', at: 'air', fly: true, ramp: 'lime', ramp2: 'violet' }, k => {
  const p = pet(k), b = p.rest ? rnd(1.4 * sin(TAU * p.t)) : 0, beam = p.on(.5, .8), f = (p.i >> 2) % 3;
  if (beam) { p.put('M.MMM.M\nM.MMM.M\n.......\nM.MMM..M\nM..MM..M', -4, 6 + b); p.put('RR\nWn', -1, 4 + b - (p.i % 12 >> 2)); }
  p.put(`
    .....WuuuB.....
    ...Wu....BB....
    ...u.bbbbc.B...
    ..W.bbbbbbc.B..
    ..u.kkbbkkc.B..
    ..u.kWkbkWk.B..
    ..u.bkkbbkk.B..
    ..u..bbkbc..B..
    ...WGGGGGGGg...`, -8, -4 + b);
  p.put(`
    ..2222222223334..
    12222222222333344
    .3444444444444455
    ...hhhhhhhhhhh...
    .....h.....h.....`, -9, b); for (let j = 0; j < 4; j++) p.put(j % 3 === f ? 'yy' : 'oo', -7 + j * 4, -2 + b);
  if (p.shut(8)) p.put('bb..bb\ndd..dd', -4, -7 + b); return p.q;
});
// please do not startle it. Too late
def('companion', 'pufferfish', { words: 'pufferfish, puffer fish, blowfish, puffer, spiky fish, balloon fish, pufferfishes', tags: 'sea water cute mischief', at: 'air', fly: true, ramp: 'yellow', ramp2: 'orange' }, k => {
  const p = pet(k), { q, cv, x, A } = p, f = p.act(.38, .8), r = 5.6 + (f > .35 ? 1.8 : f > 0 ? .9 : 0), Y = p.y - 7 + rnd(sin(TAU * p.t)), W = p.i % 6 < 3;
  for (let j = 0; j < 12; j++) { const a = TAU * j / 12 + .2, c = cos(a), s = sin(a); q.fill(cv.path([[x + c * r, Y + s * r * .92], [x + c * (r + 2.6), Y + s * (r + 2.4)]], .9, .4), s < 0 ? A[2] : KEY.D); }
  q.lay(cv.part().fill(cv.poly([[x + r - 1, Y], [x + r + 4, Y - (W ? 4 : 3)], [x + r + 3, Y], [x + r + 4, Y + (W ? 3 : 4)]]), KEY.o).on(cv.rect(x + r + 1, Y, x + r + 4, Y), KEY.z));
  const m = cv.ell(x, Y, r, r * .92); volume(q, m, A, 7); q.on(m.where((X, y) => y > Y + 2 + (x - X) * .1), 'ffffff').on(m.where((X, y) => y > Y + 2 && X > x + r * .4), KEY.S); for (const [a, b, w] of [[2, -5, 1], [4, -2, 1], [-1, -4, 1], [1, -1, 0]]) q.on(cv.rect(x + a, Y + b, x + a + w, Y + b + 1), KEY.z);
  const sh = p.shut(4), E = X => { if (sh) return q.fill(cv.rect(X, Y - 1, X + 2, Y - 1), KEY.w); q.fill(cv.rect(X, Y - 2, X + 2, Y), 'ffffff').fill(cv.rect(X, Y - 1, X + 1, Y), KEY.k); }; E(rnd(x - r)); E(rnd(x - r + 4)); q.fill(cv.rect(rnd(x - r) + 1, Y + 2, rnd(x - r) + 3, Y + 3), KEY.p).px(KEY.x, [rnd(x - r) + 1, Y + 3]);
  q.fill(cv.poly(W ? [[x + 1, Y + 1], [x + 5, Y - 1], [x + 4, Y + 3]] : [[x + 1, Y + 1], [x + 5, Y + 2], [x + 3, Y + 5]]), KEY.o); q.px('ffffff', [x - 2, rnd(Y - r * .7)], [x - 1, rnd(Y - r * .8)]);
  for (const j of [0, 1]) { const u = (p.i + j * 11) % 24; if (u < 14) q.fill(j ? cv.rect(x - r - 5, Y - u, x - r - 4, Y - u + 1) : cv.ell(x - r - 4, Y - 3 - u, 1.5).edge(), KEY.u); } return q;
});
// is not waiting for anything in particular
def('companion', 'vulture', { words: 'vulture, vultures, buzzard, condor, bald bird, buzzards, carrion bird', tags: 'bird desert west spooky', at: 'ground shoulder hat', ramp: 'black' }, k => {
  const p = pet(k), g = p.on(.5, .62) ? 1 : 0;
  p.put('YY.YY.\n.Y..Y.', -1, 0);
  p.put(`
    .....bbbb......
    ...bbbbbbbcc...
    ..bbabbbabbcc..
    .bbbbbbbbbbbcc.
    .bbbabbbabbbcd.
    .bbbbbbabbbcccd
    ..bbcbbbcbbcddd
    ..zzbbcbbbccddd
    ...zzccbcbcdddd
    ....zz.dcddcdee
    .........dd.dde
    ..........d..de`, -7, -1);
  if (p.air) p.put('.....bbbbb\n..bbbbcccd\nbbbbcccdd.\nbbccdd.d..\n.cd.d.....', 0, -8);
  p.put(`
    ..WWWWW..
    .WWWWWWW.
    WWSWWSWWS
    .SWWSWSS.
    ..RRWRr..
    ..RWRr...
    ...Rr....`, -8, -6);
  p.put(`
    ..Pnn..
    .nnnns.
    .WWnnss
    nkWnnss
    zznnsss
    zzoo.ss
    z....ss`, -9 - g, -11 + g * 2); if (p.shut(5)) p.put('ss', -8 - g, -14); p.dot('k', [-6 - g, -18 + g * 2], [-7 - g, -19 + g * 2]); return p.q;
});
// remembers everything you did, including that
def('companion', 'elephant', { words: 'elephant, elephants, little elephant, baby elephant, circus elephant, mammoth, tiny elephant, elephant calf', tags: 'animal circus wise jungle strong', at: 'ground', ramp: 'steel', ramp2: 'red' }, k => {
  const p = pet(k), s = p.on(.45, .75), f = p.rest && p.i % 12 > 8 ? 1 : 0;
  p.put(legs(p, 'bbc.bc..ccd\nbbc.bc..ccd\nWbW.Wc..WcW', 'bbc..bc.ccd\nbbc..bc..ccd\nWbW..Wc..WcW', '.bbc.bcccd\n..bbcb.ccd\n..WbWW.WcW'), -4, 0);
  p.put(`
    .....bbbbbb...
    ...bb2Y2Y33cc.
    ..bbb22222334cc
    ..bbb2W222334ccd
    .bbbbY2Y2Y3Ycd.d
    .bbbbbbbbbbccd.d
    ..bbbbbbbbccdd.g`, -6, -3);
  p.put(`
    ....33.......
    ..bb22bb.....
    .bbbbbbbcccc.
    .bbbbbbcPPPcd
    bbkbbbcPPPPcd
    bbkbbbcPPPpcd
    bbbbbbcPPpcd.
    bbbbbbbcccd..`, -10, -6 - f * 0);
  p.put(s ? 'bb....\nbc....\nbbbWWb\n.bbbbb' : '.bbWWb\nbbcbb.\nbbc...\nbbc...\n.bbb..', s ? -14 : -11, s ? -5 : -2); if (s) for (let j = 0; j < 4; j++) p.dot(j % 2 ? 'u' : 'B', [-14 + ((p.i + j * 2) % 5) - 2, -10 - ((p.i * 2 + j * 3) % 7)]);
  if (p.shut(6)) p.put('b\ng', -8, -9); return p.q;
});
// the little one is the coach
def('companion', 'kangaroo', { words: 'kangaroo, kangaroos, boxing kangaroo, wallaby, joey, kangaroo with a joey, roo', tags: 'animal sport strong wild', at: 'ground', ramp: 'tan', ramp2: 'red' }, k => {
  const p = pet(k), j = p.on(.4, .8) ? (p.i % 6 < 3 ? 3 : 0) : 0, u = p.on(.5, .7) ? 1 : 0;
  p.put(`
    ....bbbc........
    ...bbbbcc.......
    ...bbbbbcc......
    ..NNbbbbbcc.....
    .NNNNbbbbccd....
    .NNNNbbbbbccd...
    .NNNNNbbbbbccd..
    .ddddbbbbbbccd.d
    ..NNNbbbbbccdddd
    ...bbbbbbccddd..
    ..bbbb.bbcd.....
    .bbbbbbccd......`, -6, 0);
  p.put('b.b\nbbb\nkbk\nbNb', -5, -4 - u); p.dot('k', [-4, -4 - u]);
  p.put(`
    ..b..bc..
    ..bn.bnc.
    ..bn.bnc.
    ...bbbbc.
    .bbbbbbcc
    .bbWkbbcc
    kbbkkbbc.
    kNNNbbcc.
    .NNNbbc..`, -9, -11);
  if (p.shut(4)) p.put('bb\ndd', -6, -14); p.put('.222.\n21223\n22233\n.334.\n..W..', -11 - j, -6); p.put('bb', -7, -7); p.put('.223\n22334\n22344\n.344\n.W..', -6 + (j ? 1 : 0), -6); return p.q;
});
// fetches the ball. Buries the ball. Sells you a ball
def('companion', 'gopher', { words: 'gopher, gophers, groundhog, marmot, prairie dog, beaver cub, meerkat, woodchuck', tags: 'animal sport garden mischief', at: 'ground', ramp: 'leather', ramp2: 'lime' }, k => {
  const p = pet(k), b = p.on(.4, .8), h = b ? floor(4 * abs(sin(TAU * (p.t - .4) * 2.5))) : 0;
  p.put(`
    ....b....c...
    ...bbbbbbcc..
    ..bbbbbbbbcc.
    ..WkbbbWkbcc.
    .bkkbbbkkbccd
    .bbbkkkbbbccd
    .NNNNkNNNbccd
    .NNNWWWNNbccd
    ..bNWWWNbbcd.
    ..bbbbbbbbccd
    .bbNNNNNbbccd
    .bbNNNNNNbccd
    .bbNNNNNNbccdd
    ..bbNNNNbbccdd
    ...bbbbbbcccd.
    ..nnn..nnnc...`, -7, 0); if (p.shut(5)) p.put('bb...bb\nxx...xx', -5, -11);
  p.put('nn\nnn', b ? -8 : -5, -4 - (b ? 1 : 0)); p.put('nn\nnn', 1, -4); p.put('.22.\n2W23\nW233\n.34.', -12, b ? -h : -3); p.put('BBBBBBB\nU.....U', -5, -13); return p.q;
});
// has two settings: loud and off
def('companion', 'speaker', { words: 'tiny speaker, speaker, boombox, loudspeaker, radio, little speaker, amplifier, amp, stereo, ghetto blaster', tags: 'music machine party street', at: 'ground hat shoulder', ramp: 'indigo', ramp2: 'pink' }, k => {
  const p = pet(k), on = (p.rest ? p.i % 6 < 3 : 1), b = on ? 1 : 0, sh = p.shut(7);
  p.put(legs(p, 'ww...ww', 'ww....ww', '.ww.ww.'), -5, 0);
  p.put(`
    .222222222334.
    bbbbbbbbbbccdd
    bbkkkbbkkkbcdd
    bbk${sh ? 'gg' : 'WW'}bbk${sh ? 'gg' : 'WW'}bcdd
    bbk${sh ? 'kk' : 'kW'}bbk${sh ? 'kk' : 'kW'}bcdd
    bbbbbbbbbbccdd
    bbb1222bbbbcdd
    bb1kkkk3bbbcdd
    b1kkggkk3bbcdd
    b2kgWGgk3bbcdd
    b2kgGGgk3bbcdd
    b2kkggkk4bbcdd
    bb3kkkk4bbbcdd
    bbb3344bbbYcdd
    cccccccccccddd`, -7, -1);
  if (b) p.put('.1222.\n1kkkk3\n2kGWk3\n2kWGk3\n3kkkk4\n.3344.', -5, -3); p.put('h....\nh....\nhhhhW', -1, -15); p.dot('R', [3, -14]);
  for (const j of [0, 1]) { const u = (p.i + j * 12) % 24; if (u < 14) note(p, (j ? 8 : -13) + (u >> 2 & 1), -7 - u / 2, 'yP'[j]); } return p.q;
});
// has more followers than its owner
def('companion', 'tinydog', { words: 'tiny dog, chihuahua, dog in a bag, handbag dog, dog in a handbag, purse dog, lap dog, pug, poodle', tags: 'animal rich city cute', at: 'ground', ramp: 'sand', ramp2: 'pink' }, k => {
  const p = pet(k), sh = p.i % 2 && p.on(.45, .7) ? 1 : 0, l = p.on(.45, .7);
  p.put('.4444444.\n44.....44\n4.......4\n4.......4', -4, -7);
  p.put(`
    .222222222334..
    2222222222333445
    2122Y2222Y233445
    222YYY22YYY33445
    2222Y2222Y333445
    2333333333344455
    .44444444444555.`, -7, 0);
  p.put(`
    bb........bc
    bnb......bnc
    bnnb.22.bnnc
    .bnbb11bbnc.
    ..bbb22bbcc.
    .bkkkbbkkkc.
    .bkWkbbkWkc.
    .bkkkbbkkkc.
    ..bbNkkNbc..
    ...bNNNNcc..
    ....b${l ? 'RR' : 'NN'}cc...
    ...11Y1122..`, -7 + sh, -6); if (p.shut(5)) p.put('bbb..bbb\nbbb..bbb\nwww..www', -5, -9); p.put('NN\nNn', -4, -5); p.put('NN\nNn', 1, -5); if (l) p.dot('P', [-2 + sh, -6]); return p.q;
});
// checked the list too. Is on it
def('companion', 'reindeer', { words: 'reindeer, deer, fawn, reindeers, elk, moose, little deer, baby deer, stag, caribou', tags: 'animal winter forest cold party', at: 'ground', ramp: 'brown', ramp2: 'forest' }, k => {
  const p = pet(k), n = p.on(.5, .66) ? 1 : 0;
  p.put(legs(p, 'bb.b..cd.d\nbb.b..cd.d\nkk.k..kk.k', 'bb..b..cd.d\nbb...b.cd..d\nkk...k.kk..k', '.bb.b.cd.d\n..bbb.cd..d\n..kkk.kk..k'), -3, 0);
  p.put(`
    ....bbbbbbb..
    ...bbbWbbbccW
    ..NNbbbbWbccW
    ..NNbbWbbbccd
    ..NNbbbbbccd.
    ...bbbccccd..`, -5, -3);
  p.put(`
    D..D....D..D
    D.DD....DD.D
    DDD......DDD
    ..DD....DD..
    ...D6..6D...
    ..cbbbbbbc..
    .ccbbbbbcnc.
    ..bWkbbbcc..
    ..bkkbbbc...
    .bbbbbbcc...
    kkNNbbbc....
    kNNNbbc.....
    .NNN2222....
    ...222233...
    ...33Y34....`, -10, -5 + n); if (p.shut(6)) p.put('bb\nxx', -7, -11 + n); p.dot('R', [2, -14 + n], [2, -13 + n]); p.dot('H', [1, -13 + n]); p.dot('u', [-10, -16 + n], [-10, -15 + n]); return p.q;
});
// has spat at three kings
def('companion', 'camel', { words: 'camel, camels, dromedary, little camel, llama, alpaca, bactrian camel, baby camel', tags: 'animal desert travel hot', at: 'ground', ramp: 'sand', ramp2: 'raspberry' }, k => {
  const p = pet(k), c = p.rest && p.i % 6 < 3 ? 1 : 0;
  p.put(legs(p, 'bb.bc..cc.d\nbb.bc..cc.d\nbb.bc..cc.d\nbbb.bc.ccc.d', 'bb..bc.cc.d\nbb..bc..cc.d\nbb...bc.cc..d\nbbb..bc.ccc..d', '.bb.bc.cc.d\n..bbbc.cc..d\n..bbb..cc..d\n..bbbb.ccc..d'), -3, 0);
  p.put(`
    ........bb......
    .......1221.....
    ......22Y223....
    ......Y222Y34...
    ...b.22Y223Y3c..
    ...bb222Y2233ccd
    ....bbY1Y1Y1cccd
    ....bbbbbbbbccd.d
    .....bbbbbbccd..d`, -7, -4);
  p.put(`
    ..www....
    ..bbbbcc.
    .bbWkbbn.
    .bbkkbc..
    bbbbbbc..
    kbbbb22..
    ${c ? 'bbb..bc..' : '.bbb.bc..'}
    .....bbc.
    .....bbc.
    .....bbbb`, -11, -8); if (p.shut(5)) p.put('bb\nww', -8, -14); p.dot('Y', [-6, -11]); return p.q;
});
// offers to shake hands, at arm's length
def('companion', 'scorpion', { words: 'scorpion, scorpions, little scorpion, desert scorpion, black scorpion, stinging tail', tags: 'desert animal hot villain', at: 'ground shoulder hat', ramp: 'rust', ramp2: 'gold' }, k => {
  const p = pet(k), s = p.on(.5, .62) ? 2 : 0, c = p.rest && p.i % 12 < 5;
  p.put(p.i % 4 < 2 && !p.rest ? 'd.d.d..d\n.d.d.d..d' : '.d.d.d.d\nd.d.d.d.d', -3, 0);
  p.put(`
    ...bbbbbb..
    .bbbcbbcbcc
    bbbbcbbcbccd
    .bbbcbcbccd.
    ..ccccccdd..`, -5, -1);
  p.put('bbb\nbcd\nbcd', 5, -4); p.put('bbc\nbcd\nccd', 6 - s / 2, -7); p.put('bbc\nbcd\n.cd', 5 - s, -10); p.put('.bbb.\nbbccd\n.c.dd', 1 - s, -12); p.put('.bb\nbbc\nMc.\nM..', -2 - s, -10); if (s) p.dot('L', [-3 - s, -9]);
  p.put('WW.WW\nWk.Wk', -6, -5); if (p.shut(8)) p.put('bb.bb\nee.ee', -6, -5); p.put('k..k\n.WW.', -5, -2);
  p.put(c ? 'bb..\nbab.\n..bb\nbbbc\n.cc.' : 'bbb.\nba..\n.bbb\nbbbc\n.cc.', -12, -4); p.put('bb\nbc', -8, -2); p.put(c ? 'bbb.\nb.bc\n..bc\nbbcd' : 'bb..\nbabc\nb.bc\n.bcd', -11, 0); return p.q;
});
// carries your things, and a grudge
def('companion', 'donkey', { words: 'donkey, donkeys, mule, little donkey, pack mule, burro, ass, pack animal', tags: 'animal farm travel poor work', at: 'ground', ramp: 'ash', ramp2: 'leather' }, k => {
  const p = pet(k), e = p.on(.4, .55) ? 1 : 0, w = p.rest ? rnd(sin(TAU * p.t * 2)) : 0;
  p.put(legs(p, 'bb.bc..cc.d\nbb.bc..cc.d\nkk.kk..kk.k', 'bb..bc.cc.d\nbb..bc..cc.d\nkk..kk..kk.k', '.bb.bc.cc.d\n..bbbc.cc..d\n..kkkk.kk..k'), -3, 0);
  p.put(`
    ....RRfRRf...
    ...bffRffRcc.
    ..bb222222ccd
    ..bb233333ccd
    ..bb2Y3Y34ccd
    ..bb233334cd.
    ...b444444cd.`, -5, -3); p.put('fSf\nWNf', 1, -10); p.put('.d\nd.\nd.\nk.\nk.', 7 + w, -4);
  p.put(`
    .bb...bbc..
    .bnb..bnc..
    ..bn..bnc..
    ..bnkkbnc..
    ...bkkbck..
    ..bbkbbckk.
    .bbWkbbckk.
    .bbkkbbcckk
    WWbbbbbc.kk
    WWWRRRRcckk
    WkWWbbcc...
    .WWWbc.....`, -11, -5); if (e) p.put('...\nbb.\nnnb', -10, -14); if (p.shut(6)) p.put('bb\ngg', -8, -9); p.put('.y.\nyWy\n.y.', -4, -14); return p.q;
});
