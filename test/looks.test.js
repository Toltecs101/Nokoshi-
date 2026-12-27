// The other looks: bold and simple, living objects, powers.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import '../parts/index.js'; import { describe, change, relook } from '../words/index.js'; import { tidy, pack, unpack } from '../words/recipe.js'; import { buildMoves, rigOf } from '../rigs/index.js';
import { EARLY, LIVING, TRICKS, fitsL, trickIn } from '../words/looks.js'; import { SLOTS, TINTS, applies } from '../app/slots.js'; import { PARTS } from '../parts/registry.js';
const of = t => tidy(describe(t).recipe).recipe;
test('a body, an object or a power in the words picks the look', () => {
  for (const [t, body, hat] of [['a mushroom sumo', 'sumo', /mushroom/], ['a cactus sumo with a guitar', 'sumo', /cactus/], ['a sumo wrestler with a watermelon on his head', 'sumo', /melon/]]) { const r = of(t); assert.equal(r.look, 'early', t); assert.equal(r.early.body, body, t); assert.match(r.early.hat, hat, t); }
  for (const [t, c, o] of [['a gramophone crab', 'crab', 'gramophone'], ['a snail with a toaster for a shell', 'snail', 'toaster']]) assert.deepEqual(of(t).living, { carrier: c, thing: o }, t);
  for (const [t, k] of [['a girl with a dragon shadow', 'shadow-dragon'], ['a knight who lives on a stamp', 'stamp'], ['a chef on strings', 'strings'], ['a wizard who controls gravity', 'upside']]) assert.equal(of(t).trick, k, t);
  for (const t of ['a fox with a camera', 'a crab with an umbrella', 'a knight with a magnet', 'a cat with a sun hat']) { const r = of(t); assert.notEqual(r.look, 'living', t); assert.equal(r.trick, undefined, t); }
});
test('any creature can have a bold body, and people keep their own head', () => {
  for (const [t, head] of [['a penguin sumo', /penguin/], ['a shark sumo with a surfboard', /shark/], ['a frog sumo', /frog/], ['a dragon sumo', /dragon/], ['a cat sumo with a crown', /cat/], ['a lizard king', /lizard/]]) { const r = describe(t, { look: 'early' }).recipe; assert.match(String(r.early.head), head, t); }
  const s = of('a sumo'); assert.notEqual(s.early.head, 'human'); assert.equal(describe('a pink sumo').recipe.earlyColors.skin, 'pink'); assert.match(of('a sumo with a jellyfish on his head and a hedgehog').early.hat, /jelly/); assert.equal(describe('a sumo in a blue belt').recipe.earlyColors.a, 'blue');
  for (const [t, w] of [['a baker', 'full'], ['a baker', 'early'], ['a baker', 'living']]) assert.equal(describe(t, { look: w }).recipe.look || 'full', w);
});
test('every power is found by every one of its names', () => { for (const t of TRICKS.values()) for (const w of t.words.split(',').map(x => x.trim()).filter(x => x.includes(' '))) assert.equal(trickIn(`a baker with ${w}`)?.id, t.id, w); });
test('changes reach the look', () => {
  let r = of('a mushroom sumo'); r = change(r, 'give him an umbrella').recipe; assert.match(r.early.prop, /umbrella/); r = change(r, 'no hat').recipe; assert.equal(r.early.hat, undefined); r = change(r, 'add a penguin').recipe; assert.equal(r.early.pal, 'penguin'); assert.equal(r.look, 'early');
  let l = of('a gramophone crab'); l = change(l, 'make the gramophone blue').recipe; assert.ok(l.livingColors.a); assert.equal(l.living.carrier, 'crab'); let p = change(of('a baker'), 'give him a wolf shadow').recipe; assert.equal(p.trick, 'shadow-wolf'); p = change(p, 'remove the wolf shadow').recipe; assert.equal(p.trick, undefined);
});
test('links and files keep the look, and nonsense in them does no harm', () => {
  for (const t of ['a mushroom sumo', 'a gramophone crab', 'a girl with a dragon shadow']) { const r = of(t), q = unpack(pack(r)); assert.deepEqual([q.look, q.early, q.living, q.trick, q.earlyColors, q.livingColors], [r.look, r.early, r.living, r.trick, r.earlyColors, r.livingColors], t); }
  for (const bad of [{ look: 'early', early: { body: '__proto__', hat: { id: 3 }, prop: 'constructor', paint: { hat: 'zzz' } } }, { look: 'living', living: { carrier: 'crab', thing: 'nope' } }, { look: 'x', trick: 'toString', early: 5 }, { look: 'living', living: { whole: [] } }]) { const r = tidy({ head: 'human', ...bad }).recipe; assert.ok(buildMoves(r).Idle.frame(0).a.some(v => v)); }
});
test('looks can be switched by a tap and back', () => { const r = of('a pirate with a parrot and a red coat'); for (const k of ['early', 'living', 'full', 'early']) { const q = tidy(relook(r, k)).recipe; assert.equal(q.look || 'full', k); assert.ok(buildMoves(q).Idle.frame(3).a.some(v => v)); } });
test('every part of the maker can be set by hand in every look', () => {
  for (const t of ['a mushroom sumo', 'a gramophone crab']) for (const s of SLOTS) { const r = of(t); if (!applies(s, r)) continue; const o = s.options(); for (const id of [o[0].id, o.at(-1).id, o[o.length >> 1].id]) { const n = structuredClone(r); s.set(n, id); const q = tidy(n).recipe; assert.equal(s.get(q) ?? null, id, `${t}: ${s.key} ${id}`); buildMoves(q).Walk.frame(2); } }
  for (const t of ['a mushroom sumo', 'a gramophone crab']) for (const c of TINTS) { const r = of(t); if (applies(c, r)) { c.set(r, 'violet'); assert.equal(c.get(tidy(r).recipe), 'violet', c.key); } }
});
const ok = (r, name) => { const M = buildMoves(r), { W, H, G } = rigOf(r); assert.equal(Object.keys(M).length, 9, name); for (const m of Object.values(M)) for (const i of [0, m.n >> 1, m.n - 1]) { const a = m.frame(i).a; assert.ok(a.some(v => v), name); for (let x = 0; x < W; x++) assert.ok(!a[x] && !a[(H - 1) * W + x], `${name} ${m.name} ${i} is cut off`); void G; } };
test('all bold parts draw', () => { for (const k in EARLY) for (const id of EARLY[k].keys()) ok({ look: 'early', early: { body: 'sumo', [k]: id }, seed: 3 }, `${k} ${id}`); });
test('all living parts draw', () => { for (const id of LIVING.whole.keys()) ok({ look: 'living', living: { whole: id }, seed: 3 }, id); for (const c of LIVING.carrier.keys()) ok({ look: 'living', living: { carrier: c, thing: [...LIVING.thing.keys()].find(t => fitsL(c, t)) }, seed: 3 }, c); for (const t of LIVING.thing.keys()) ok({ look: 'living', living: { carrier: [...LIVING.carrier.keys()].find(c => fitsL(c, t)), thing: t }, seed: 3 }, t); });
test('all powers draw on every look', () => { for (const id of TRICKS.keys()) for (const t of ['a baker', 'a mushroom sumo', 'a gramophone crab', 'a cat']) { const r = { ...of(t), trick: id }; const M = buildMoves(r); for (const m of ['Idle', 'Attack', 'Fall']) assert.ok(M[m].frame(M[m].n >> 1).a.some(v => v), `${id} ${t}`); } });
test('the bold look can borrow every ordinary hat, thing and companion', () => { for (const [slot, kind] of [['hat', 'hat'], ['prop', 'prop'], ['pal', 'companion']]) { for (const id of PARTS[kind].keys()) { const f = buildMoves(tidy({ look: 'early', early: { body: 'sumo', [slot]: id }, seed: 2 }).recipe).Idle.frame(0); assert.ok(f.a.some(v => v), id); } } });
test('every borrowed head can pull every face the bold look uses', () => {
  const heads = [...PARTS.head.keys()]; assert.ok(heads.length > 50); let n = 0;
  heads.forEach((head, i) => { const M = buildMoves({ look: 'early', early: { body: ['sumo', 'mite', 'beanpole'][i % 3], head }, earlyColors: {}, seed: i + 1 }); for (const m of [M.Hurt, M.Fall, M.Cheer]) for (let f = 0; f < m.n; f++) { assert.ok(m.frame(f).a.some(v => v), `${head} ${m.name} ${f}`); n++; } });
  assert.ok(n > 500);
});
