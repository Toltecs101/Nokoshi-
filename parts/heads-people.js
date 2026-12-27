// The human face, and the relatives that share its bones.
import { def } from './registry.js';
import { volume, clamp, darker, etch, lift, eyes, brows, face, ear, nose, mouth, smooth, strands, IRIS, ramp } from './kit.js';

/** Where each mouth sits under the nose. */
const AT = { smile: [-8, 5], open: [-10, 4], grit: [-9, 4], grin: [-10, 4], o: [-7, 4], shout: [-10, 3], flat: [-7, 6], smirk: [-9, 5], frown: [-8, 5], small: [-6, 6], fangs: [-9, 5], tongue: [-8, 5], wavy: [-8, 5], tusks: [-9, 4], buck: [-9, 5] };
const NOSEAT = { ball: [-18, -1], long: [-18, -1], button: [-16, 0], wedge: [-18, -1], snub: [-16, 1], hook: [-18, -2], wart: [-18, -1] };
/** Eyes, brows, nose, mouth and cheeks on a face part. Used by every head with a human layout. */
export function features(k, q, { skin = k.S, eyeY = 0, noBrow = false, noNose = false, lid } = {}) {
  const { hx, hy } = k, ex = hx - 3, ey = hy - 5 + eyeY;
  if (!noBrow) brows(q, ex, ey, ramp(k.brows)[3], k.brow, k.build === 'elder' ? 3 : 2);
  eyes(q, ex, ey, k.iris, k.mood, { look: k.look, ...(lid ? { lid } : {}) });
  if (k.lash) q.px('2e222f', [ex + 8, ey - 1], [ex + 9, ey - 2], [ex - 9, ey - 1], [ex + 7, ey]);
  if (k.freckles) q.px(skin[4], [hx + 3, hy + 3], [hx + 6, hy + 2], [hx + 5, hy + 5], [hx - 12, hy + 3]); else q.on(k.cv.rect(hx + 2, hy + 4, hx + 4, hy + 4).and(q.m), skin[3]);
  if (k.build === 'elder') { etch(q, k.cv.curve(smooth([[hx + 7, hy - 3], [hx + 9, hy - 1], [hx + 9, hy + 2]])).and(q.m)); etch(q, k.cv.curve([[hx - 1, hy + 3], [hx + 1, hy + 5], [hx + 1, hy + 7]]).and(q.m)); }
  const [mx, my] = AT[k.mouth] || AT.smile; mouth(q, hx + mx, hy + my, k.mouth); if (!noNose) { const [nx, ny] = NOSEAT[k.nose] || NOSEAT.ball; nose(q, hx + nx, hy + ny, k.nose, skin); }
}
const person = (id, meta, extra) => def('head', id, meta, k => {
  const { cv, hx, hy } = k, q = cv.part(), S = k.S, child = k.build === 'child', o = {};
  if (k.bare) { volume(q, cv.rows(hx + .5, hy - 17, [12, 17, 20, 23, 25, 26, 27, 28, 28]), S, 9); }
  volume(q, cv.rows(hx + 9, hy - 9, [14, 15, 15, 15, 14, 14, 13, 12, 11, 9, 7]), S, 5);
  face(q, hx, hy, S, { w: 28, h: child ? 18 : 19, jaw: child ? .8 : .72, contact: !k.bare });
  if (extra) Object.assign(o, extra(k, q) || {}); if (!o.done) { if (!o.noEar) ear(q, hx + 8, hy - 3, S, o.point ? 'point' : 'round'); features(k, q, o); }
  return { q, ear: [hx + 10, hy], ...o };
});
person('human', { words: 'human, person, man, woman, boy, girl, lady, guy, someone, people', tags: 'human' });
person('elf', { words: 'elf, fairy, fae, pixie, sprite, faerie', tags: 'fantasy forest magic', nose: 'button' }, () => ({ point: true }));
person('goblin', { words: 'goblin, imp, gremlin, hobgoblin', tags: 'fantasy monster mischief', skin: 'green', nose: 'long', mouth: 'grin', iris: 'amber' }, (k, q) => {
  const { cv, hx, hy, S } = k, near = cv.part(), far = cv.part(), e = cv.poly(smooth([[hx + 7, hy - 5], [hx + 16, hy - 11], [hx + 25, hy - 13], [hx + 20, hy - 5], [hx + 13, hy + 2], [hx + 8, hy + 1], [hx + 7, hy - 5]], 4)), g = cv.poly([[hx - 12, hy - 6], [hx - 23, hy - 11], [hx - 13, hy]]);
  volume(near, e, S, 4); near.on(cv.poly([[hx + 11, hy - 4], [hx + 21, hy - 11], [hx + 14, hy - 1]]).and(e), S[4]).on(cv.curve([[hx + 12, hy - 4], [hx + 20, hy - 10]]), S[3]); volume(far, g, darker(S), 3); return { noEar: true, earNear: near, earFar: far };
});
person('orc', { words: 'orc, ogre', tags: 'fantasy monster strong', skin: 'green', nose: 'snub', mouth: 'tusks', iris: 'red' }, () => ({ point: true }));
