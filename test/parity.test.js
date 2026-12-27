// The JavaScript engine against reference scenes drawn by the original Python kit (fixtures/make.py). Every pixel has to match.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../engine/index.js';
const REF = JSON.parse(readFileSync(new URL('./fixtures/python-kit.json', import.meta.url)));
const { Cv, Frame, MAT, ALPHA, smooth, volume, cloth, face, ear, nose, eyes, brows, mouth, hand, boot, sleeve, belt, rivets, seam, knit, bricks, scales, patch, stitch, glass, strands, cape, wing, coil, rope, plait, tuft, crescent, spike, pop, ring, puff, dust, splash, sparkle, cloud, bubble, shadow, shear } = K;
const S = {}, scene = (n, fn) => { S[n] = () => { const cv = new Cv(90, 80), q = cv.part(); return fn(cv, q) || q; }; }, five = [0, 1, 2, 3, 4];
scene('ell', (cv, q) => q.fill(cv.ell(30.3, 25.7, 14, 9), 'e83b3b').fill(cv.ell(60, 50, 12, 5, .6), '4d9be6'));
scene('cap', (cv, q) => q.fill(cv.cap([10, 10], [60, 40.5], 6, 2), 'e83b3b'));
scene('poly', (cv, q) => q.fill(cv.poly(smooth([[10, 10], [50, 6], [70, 40], [30, 70], [10, 10]], 6)), 'e83b3b'));
scene('rows', (cv, q) => q.fill(cv.rows(40.5, 10.5, [5, 8, 11, 14, 15.5, 18, 22], [0, 0, 1, 1.5, 2, -2, -3]), 'e83b3b'));
scene('path', (cv, q) => q.fill(cv.path(smooth([[10, 10], [40, 20], [30, 50], [70, 60]]), 5, 2), 'e83b3b'));
scene('curve', (cv, q) => q.fill(cv.curve(smooth([[5, 5], [40, 12], [30, 50], [80, 70]])), 'e83b3b'));
[['red', 7, [1.13, .84, .34, .06], 0], ['gold', 13, [1.21, .95, .40, .10], 0], ['teal', 3, [1.13, .84, .34, .06], .2], ['white', 20, [1.13, .84, .34, .06], 0]].forEach(([k, r, cut, tilt], i) => scene('volume' + i, (cv, q) => volume(q, cv.rows(45, 10, [9, 14, 18, 21, 23, 24, 25, 26, 26, 27, 27, 28, 28, 29, 30, 31, 32, 34, 37, 40, 43, 45, 45, 43]).or(cv.ell(45, 45, 22, 18)), k, r, { cut, tilt })));
scene('cloth', (cv, q) => { for (let i = 0; i < 3; i++) q.fill(cloth(cv, 10, 15 + i * 20, 55, 8, 11, i / 3, { droop: 8 }), 'e83b3b'); });
const NO = ['ball', 'long', 'button', 'wedge', 'snub'], IR = ['blue', 'teal', 'brown', 'amber', 'green', 'olive'], MO = ['calm', 'keen', 'wide', 'half', 'shut', 'happy', 'squeeze', 'angry', 'scared'], MU = ['smile', 'smirk', 'flat', 'frown', 'grin', 'open', 'o', 'shout', 'grit', 'small'];
['peach', 'tan', 'brown', 'deep', 'green', 'grey'].forEach((sk, i) => scene('face-' + sk, (cv, q) => { face(q, 40, 30, sk, { w: 28, h: 19 + i % 3 }); ear(q, 49, 27, sk); nose(q, 23, 29, NO[i % 5], sk); eyes(q, 37, 24, IR[i], MO[i], { look: i % 3 - 1 }); brows(q, 37, 24, '45293f', ['calm', 'up', 'angry', 'sad', 'flat'][i % 5], 1 + i % 2); mouth(q, 32, 35, MU[i]); }));
scene('moods', (cv, q) => { MO.forEach((m, i) => eyes(q, 14 + i % 4 * 20, 8 + (i >> 2) * 12, 'teal', m)); });
scene('mouths', (cv, q) => { MU.forEach((m, i) => mouth(q, 4 + i % 5 * 16, 8 + Math.floor(i / 5) * 12, m)); });
scene('hands', (cv, q) => { ['rest', 'grip', 'fist', 'open', 'point', 'mitt'].forEach((k, i) => { for (let j = 0; j < 4; j++) hand(q, 10 + i * 13, 12 + j * 18, k, 'peach', { flip: j > 1, far: j % 2 === 1 }); }); });
scene('boots', (cv, q) => { ['boot', 'sneaker', 'clog', 'bare'].forEach((k, i) => { for (let j = 0; j < 4; j++) boot(q, 12 + i * 18, 14 + j * 18, 'teal', k, { far: j % 2 === 1, toe: [0, 1, -1, 1][j] }); }); });
scene('sleeve', (cv, q) => { sleeve(q, [[20, 15], [16, 28], [28, 36]], 4, 3, 'blue', { cuff: 'white', puff: 6 }); sleeve(q, [[60, 15], [70, 28], [58, 40]], 5, 3, 'red'); });
scene('materials', (cv, q) => { [['brass', (m, x, y) => { belt(q, y + 14, x - 2, x + 30, 'leather', 4, { bow: 2 }); rivets(q, [0, 1, 2].map(j => [x + 4 + j * 7, y + 4])); }], ['steel', (m, x, y) => seam(q, [[x + 12, y], [x + 14, y + 12], [x + 12, y + 22]])], ['green', m => knit(q, m)], ['red', m => bricks(q, m)], ['teal', m => scales(q, m)], ['violet', (m, x, y) => { patch(q, x + 6, y + 6, 11, 9, 'orange'); stitch(q, [[x + 20, y + 3], [x + 22, y + 18]], 'ffffff'); }], ['blue', m => glass(q, m)], ['copper', (m, x, y) => strands(q, [0, 1, 2, 3].map(j => [[x + 4 + j * 6, y + 2], [x + 2 + j * 7, y + 12], [x + 6 + j * 6, y + 20]]))], ['wool', (m, x, y) => belt(q, y + 8, x, x + 28, 'leather', 4, { buckle: x + 12 })]].forEach(([k, fn], i) => { const x = 2 + i % 3 * 29, y = 2 + Math.floor(i / 3) * 26, m = cv.rows(x + 13, y, [16, 20, 22, 24, 24, ...Array(12).fill(26), 27, 27, 28, 26]); volume(q, m, k, 9); fn(m, x, y); }); });
scene('cape0', cv => cape(cv, 20, 10, 38, { top: 12, hem: 30, wind: .12, phase: .1 })); scene('cape1', cv => cape(cv, 15, 12, 40, { top: 12, hem: 28, wind: .75, phase: .3, ramp: 'violet', lining: 'gold' }));
scene('wing', cv => wing(cv, 45, 50, 26, -2.2, 1)); scene('wing-folded', cv => wing(cv, 30, 40, 24, -.3, .18, { ramp: 'steel', tip: '2e222f' }));
const L = [[10, 10], [20, 40], [50, 50], [75, 30]]; scene('coil', cv => coil(cv, L, 2.6, 4, 'red')); scene('rope', cv => rope(cv, L, 1.8)); scene('plait', cv => plait(cv, [[20, 10], [30, 40], [26, 65]], 4, 'plum'));
scene('tuft', (cv, q) => { for (const k of five) tuft(q, 20 + k * 8, 50, -1.9 + k * .25, 20, 7, 'orange'); });
scene('crescent', cv => crescent(cv, 45, 40, 31, 13, 2.55, 4, ['ffffff', 'fdcbb0', 'ab947a', '966c6c'])); scene('crescent2', cv => crescent(cv, 45, 40, 31, 13, 1.2, -2, ['ffffff', 'fdcbb0', 'ab947a'], .7)); scene('spike', cv => spike(cv, 75, 20, 20, 50, 1, 6, ['ffffff', 'fdcbb0', 'ab947a', '966c6c']));
for (const t of [0, .3, .6, .8]) { scene('pop' + t, cv => pop(cv, 45, 40, 14, t)); scene('ring' + t, cv => ring(cv, 45, 40, 30, t, { gaps: 9 })); scene('puff' + t, cv => puff(cv, 45, 40, 14, t)); }
for (let k = 0; k < 4; k++) { scene('dust' + k, cv => dust(cv, 40, 40, k, 1.1)); scene('splash' + k, cv => splash(cv, 45, 50, k)); scene('sparkle' + k, cv => sparkle(cv, 45, 50, k)); }
scene('cloud', cv => cloud(cv, 45, 40, 1, undefined, 2)); scene('bubble', cv => bubble(cv, 45, 30, 20, 10, 20, 60)); scene('shout', cv => bubble(cv, 45, 30, 20, 10, 20, 60, { shout: 5, t: 2 })); scene('shadow', cv => shadow(cv, 45, 40, 47));
scene('shear', (cv, q) => shear(q.fill(cv.rect(30, 10, 50, 60), 'e83b3b').on(cv.rect(36, 10, 38, 60), 'ffffff'), 60, .17)); scene('rimdown', (cv, q) => q.fill(cv.ell(40, 40, 20, 14), 'f9c22b').rimdown('rdlu'));
scene('overlap', cv => { const f = new Frame(cv); f.add(volume(cv.part(), cv.ell(40, 40, 24, 20), 'teal', 9)); f.add(volume(cv.part(), cv.ell(34, 30, 12, 8), 'red', 5), 'drl'); const q = cv.part(); f.m.each((x, y) => q._set(x, y, f.a[y * 90 + x])); return q.outline(); });

for (const n of Object.keys(REF)) test(`same pixels as the Python kit: ${n}`, () => {
  assert.ok(S[n], 'scene exists'); const a = S[n]().a; let bad = 0, ex = '';
  let i = 0; for (const run of REF[n].split(' ')) { const want = run.at(-1); for (let k = +run.slice(0, -1); k > 0; k--, i++) { const v = a[i], ch = v ? ALPHA[v - 1] : '.'; if (ch !== want && !bad++) ex = `first at ${i % 90},${Math.floor(i / 90)}: ${want} became ${ch}`; } }
  assert.equal(i, a.length, 'whole picture compared');
  assert.equal(bad, 0, `${bad} pixels differ, ${ex}`);
});
