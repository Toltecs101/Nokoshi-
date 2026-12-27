// The Fifty weren't all designed the same way, so neither is everybody here. There are three looks and a set of powers:
//   full    a person or a creature with a lot on them, like the trades (rigs/person.js, rigs/creature.js)
//   early   one bold idea and a clean shape, like the first ones: the mushroom sumo, the acorn kid (rigs/early.js)
//   living  an animal and an object in one body, like the turntable turtle (rigs/living.js)
//   trick   a power that changes how anybody is drawn, like a wolf for a shadow (rigs/tricks.js)
// The ordinary recipe always stays underneath, so the look can be changed back and forth without losing anything.
import '../parts/early/index.js'; import '../parts/living/index.js';
import '../parts/early/borrow.js';
import { EARLY, KINDS_E, getE, hasE } from '../parts/early/registry.js';
import { LIVING, fitsL } from '../parts/living/registry.js';
import { random } from '../rigs/living.js';
import { TRICKS } from '../rigs/tricks.js';
import { PARTS } from '../parts/registry.js';
import { MAT, SKIN } from '../engine/palette.js';
import { Rng, hash } from '../engine/kit.js';
import { norm, singular } from './vocab.js';
import { COLORS } from './lexicon.js';
export { EARLY, KINDS_E, LIVING, TRICKS, fitsL };
/** How many parts the other looks add to the library. */
export const extraCount = () => [...Object.values(EARLY), ...Object.values(LIVING), TRICKS].reduce((n, m) => n + m.size, 0);
export const LOOKS = { full: 'Detailed', early: 'Bold and simple', living: 'Living object' };
const toks = t => norm(String(t ?? '')).split(' ').filter(Boolean), base = w => w.map(singular).join(' '), isColor = w => (Object.hasOwn(MAT, w) ? w : Object.hasOwn(COLORS, w) ? COLORS[w] : null);
const INDEX = new Map(); /** phrase → id, for one Map of parts; the first word of a part is its best name. */
function index(map) { let I = INDEX.get(map); if (I?.size0 === map.size) return I; I = new Map(); I.size0 = map.size; for (const id of map.keys()) if (EARLY.body === map && !/[^a-z]/.test(id) && !['cube', 'root', 'spring', 'puff', 'tower', 'sheet', 'tube', 'coat', 'tin', 'grand'].includes(id)) I.set(singular(id), id); for (const p of map.values()) for (const w of [].concat(p.words).flatMap(x => x.split(','))) { const t = toks(w), k = base(t); if (k && !I.has(k)) I.set(k, p.id); if (t.length > 1 && /^(head|face)$/.test(t.at(-1)) && !I.has(base(t.slice(0, -1)))) I.set(base(t.slice(0, -1)), p.id); } INDEX.set(map, I); return I; }
/** Every part of a Map that a text names: [{id, at, n}], longest names first. */
function named(T, map) { const I = index(map), out = [], used = new Set(); for (let n = Math.min(6, T.length); n; n--) for (let i = 0; i + n <= T.length; i++) { if (used.has(i) || used.has(i + n - 1)) continue; const id = I.get(base(T.slice(i, i + n))); if (id) { out.push({ id, at: i, n }); for (let j = i; j < i + n; j++) used.add(j); } } return out; }
/** The part of an early Map that is the same thing as an ordinary part, or null. */
function twin(map, part) { if (!part) return null; const I = index(map); for (const w of part.words) { if (w === 'drake') continue; /* a dragon and a duck */ const id = I.get(base(toks(w))); if (id) return id; } for (const w of part.words.slice(0, 3)) { const T = toks(w), id = T.length > 1 && I.get(base(T.slice(-1))); if (id) return id; } return null; }
const byTags = (map, tags, r, ok = () => true, wild = .25) => { const L = []; let sum = 0; for (const p of map.values()) { if (!ok(p)) continue; let s = 0; for (const t of p.tags) s += tags[t] || 0; const w = wild + s * s; sum += w; L.push([p.id, w]); } let x = r.uniform(0, sum); for (const [id, w] of L) if ((x -= w) <= 0) return id; return L.at(-1)?.[0] || null; };

// ---------- powers
const ALONE = new Set(['magnetic', 'punctuation', 'pixelated', 'glitchy', 'glitching', 'onomatopoeia', 'xray', 'x ray', 'magnetism']);
/** The power a text asks for, and the text without it. */
export function trickIn(text) {
  const T = toks(text), m = named(T, TRICKS).filter(h => h.n > 1 || ALONE.has(T[h.at])).sort((a, b) => b.n - a.n)[0]; if (!m) return null;
  let a = m.at, b = m.at + m.n; while (a > 0 && /^(with|and|a|an|the|his|her|their|its|has|have|whose|who|that|is|are|by|in|own)$/.test(T[a - 1])) a--; if (a === 0 && T[b] === 'of') b++;
  const royal = m.id === 'card' && T.slice(m.at, m.at + m.n).find(w => /^(king|queen|jack)$/.test(w));
  return { id: m.id, label: TRICKS.get(m.id).label, rest: [...T.slice(0, a), ...(royal ? ['a', royal === 'jack' ? 'prince' : royal] : []), ...T.slice(b)].join(' ') };
}

// ---------- living objects
const FOR = { shell: 'a shell', trunk: 'a body', head: 'a head', segment: 'a middle', belly: 'a belly' }, art = w => (/^(half|a|an|some|the) /.test(w) ? '' : /^[aeiou]/.test(w) ? 'an ' : 'a ') + w, cap = s => s[0].toUpperCase() + s.slice(1);
export function livingLine(r) { const l = r.living; if (l.whole) return cap(LIVING.whole.get(l.whole).label); const c = LIVING.carrier.get(l.carrier), t = LIVING.thing.get(l.thing); return `${cap(c.label)} with ${art(t.label)} for ${FOR[c.socket]}`; }
/** Does a text describe an animal and an object in one? Gives {living, colors} or null. */
function livingIn(text, seed, loose) {
  const T = toks(text), r = new Rng(hash('livingpick' + seed)), W = named(T, LIVING.whole).filter(h => h.n > 1)[0], C = named(T, LIVING.carrier)[0], L = named(T, LIVING.thing).filter(h => !C || h.at + h.n <= C.at || h.at >= C.at + C.n), before = h => { let c = null; for (let i = h.at - 1; i >= Math.max(0, h.at - 2) && !c; i--) c = isColor(T[i]); return c; };
  if (W) return { living: { whole: W.id }, colors: before(W) ? { a: before(W) } : {} };
  const ALIVE = /^(living|walking|haunted|alive)$/, thing = L.find(t => C && fitsL(C.id, t.id)); if (C && thing) {
    const t = thing, near = t.at + t.n === C.at, gap = T.slice(C.at + C.n, t.at).join(' '), tail = T.slice(t.at + t.n, t.at + t.n + 5).join(' ');
    const one = near || /^(for|as|instead of) (a |his |her |its )?(shell|body|head|belly|back|middle)/.test(tail) || /^(shell|body|belly|bodied|shelled)/.test(tail) || /(whose|shell|body|belly|back|part|half|made (out )?of|crossed with|fused with|that is also|carrying|in one)/.test(gap) || T.includes('half') || loose;
    if (one) { const colors = {}, a = before(t), s = before(C); if (a) colors.a = a; if (s && !(near && a && t.at + t.n >= C.at - 1 && s === a)) colors.skin = s; return { living: { carrier: C.id, thing: t.id }, colors }; }
  }
  if (!C && L[0] && (loose || (L[0].at && ALIVE.test(T[L[0].at - 1]) && r.chance(.6)))) { const ok = [...LIVING.carrier.values()].filter(c => fitsL(c.id, L[0].id)); if (ok.length) return { living: { carrier: r.pick(ok).id, thing: L[0].id }, colors: before(L[0]) ? { a: before(L[0]) } : {} }; }
  if (C && loose) { const ok = [...LIVING.thing.values()].filter(t => fitsL(C.id, t.id)); return { living: { carrier: C.id, thing: r.pick(ok).id }, colors: before(C) ? { skin: before(C) } : {} }; }
  return null;
}
const aliveAs = (r, L) => { const f = random(r.seed, L?.living || {}); r.look = 'living'; r.living = f.living; r.livingColors = { ...f.colors, ...L?.colors }; if (f.line) r.livingLine = f.line; r.line = livingLine(r); };

// ---------- bold and simple
const SHAPE = { giant: 'giant', brute: 'sumo', stout: 'sumo', child: 'mite', lanky: 'bony', hero: 'brawn' }, NOBODY = /ghost|sheet|frog|fish|octop|dog|horse|quad|creature|animal/;
const human = h => h.human ?? !/animal|farm|monster|robot|spooky|undead|sea|forest|machine|object/.test(h.tags.join(' '));
/** The bold version of an ordinary recipe. W: what was asked for, if it is known. Gives {early, lost: [things it can't show]}. */
function boldOf(r, W, text) {
  const R = new Rng(hash('bold' + r.seed)), T = toks(text), tags = { ...W?.tags }, e = {}, paint = {}, lost = [], ask = k => (W ? W.slots[k]?.id : r[k]), P = r.body === 'person';
  // the physique: named, or the one that suits the build and the trade
  const B = named(T, EARLY.body)[0]?.id, H = named(T, EARLY.head).filter(h => !named(T, EARLY.hat).some(x => x.at === h.at))[0]?.id, animal = !P || (r.head && r.head !== 'human'), who = P ? PARTS.head.get(r.head) : PARTS.body.get(r.body);
  const beast = who && /animal|bird|farm|bug|dragon|monster|robot|undead|spooky/.test(who.tags.join()), face = animal && ((H && !human(EARLY.head.get(H)) && H) || twin(EARLY.head, who) || (P && !B && r.head) || (!P && !B && twin(PARTS.head, who))), worn = B && animal && !face && !beast ? twin(EARLY.hat, who) || twin(PARTS.hat, who) : null; if (worn && ask('hat') && ask('hat') !== worn) lost.push(who.label); if (worn) { e.hat = worn; }
  const twinHead = face || (B && animal && !worn && ((P && r.head) || (!P && twin(PARTS.head, who)))) || null, ownBody = animal ? B || twin(EARLY.body, who) : B; if (animal && !worn && !twinHead && (!ownBody || B)) lost.push(who?.label || 'this creature'); // a body was named, but not with this creature
  const shape = SHAPE[r.build], odd = p => p.face || NOBODY.test(p.words.join(' ')); e.body = ownBody || (shape && EARLY.body.has(shape) && R.chance(.7) ? shape : byTags(EARLY.body, tags, R, p => !odd(p) && (r.build === 'child' ? (p.span || 24) <= 26 : true)));
  const body = EARLY.body.get(e.body); if (twinHead) e.head = twinHead; else if ((!animal || worn) && !body?.face) e.head = (H && human(EARLY.head.get(H)) && H) || (B && body.head && R.chance(.5) ? body.head : null) || byTags(EARLY.head, { ...tags, ...(W?.who.f ? { girl: 2, woman: 2 } : W?.who.m ? { man: 2, boy: 2 } : {}) }, R, p => human(p) && !((W?.who.f || /granny|ballerina/.test(e.body)) && /beard|moustache/.test(p.words.join())), .5);
  // one thing on the head, one in the hand, one friend: what was asked for, else what the trade wears, else a surprise
  const h0 = id => !(ask('hat') || worn || '').includes(id) && e.hat !== id && e.head !== id;
  const put = (slot, kind, id, asked, odds) => { const p = id && PARTS[kind].get(id), t = twin(EARLY[slot], p) || (asked && named(T, EARLY[slot])[0]?.id) || p?.id; if (t) { if (asked || R.chance(odds)) e[slot] = t; } else if (asked) lost.push(p?.label || kind); const c = r.paint?.[kind]?.a; if (e[slot] && c && asked && (!W || W.slots[kind]?.paint)) paint[slot] = c; };
  // "a jellyfish on his head" is a hat here, whatever it is elsewhere
  const over = T.join(' ').match(/^(.*?) (?:on|for|upon) (?:top of )?(?:his|her|their|its|the|a) (?:head|hat)\b/), H0 = over && !ask('hat') && named(over[1].split(' ').slice(-5), EARLY.hat).sort((x, y) => y.at - x.at)[0]?.id; let pets = r.companions || [];
  if (H0) { e.hat = H0; const w = EARLY.hat.get(H0).words.flatMap(toks); pets = pets.filter(c => !PARTS.companion.get(c.id)?.words.some(x => w.includes(singular(x)))); }
  const inText = k => named(T, EARLY[k])[0]?.id; const no = k => W?.no.has(k);
  if (!H0 && (!worn || ask('hat'))) put('hat', 'hat', r.hat, !!ask('hat'), .8); if (!e.hat && !no('hat') && !lost.length) { const id = inText('hat'); if (id) e.hat = id; else if (R.chance(.8)) e.hat = byTags(EARLY.hat, tags, R); }
  put('prop', 'prop', r.prop, !!ask('prop'), .7); if (!e.prop && !no('prop') && inText('prop') && !ask('prop')) e.prop = null; if (!e.prop) delete e.prop;
  const pal = pets[0], mineToo = W ? Math.min(pets.length, W.lists.companion.length) : pets.length; if (pal) { const t = twin(EARLY.pal, PARTS.companion.get(pal.id)) || pal.id; if (t && (mineToo || R.chance(.3))) e.pal = t; else if (mineToo && !t) lost.push(PARTS.companion.get(pal.id)?.label); if (e.pal && pal.color) paint.pal = pal.color; } if (mineToo > 1) lost.push('more than one friend'); if (!mineToo && !no('companion')) { const id = named(T, EARLY.pal).find(h => EARLY.pal.get(h.id).words.some(w => getE('head', e.head === 'own' ? null : e.head)?.words.includes(w)) === false && T[h.at - 1] !== 'like')?.id; if (id && h0(id)) e.pal = id; }
  if (W) for (const k of ['outfit', 'neck', 'near', 'beard', 'hair', 'aura']) if (W.slots[k] && !(k === 'beard' && getE('head', e.head === 'own' ? null : e.head)?.words.join(' ').match(/beard/))) lost.push(k === 'hair' ? 'that hair' : k); if (W) for (const k of ['back', 'extra', 'hang', 'deco']) if (W.lists[k].length) lost.push(k); if (W && (W.pattern || W.lettering || W.gloves || W.feet)) lost.push('pattern');
  if (Object.keys(paint).length) e.paint = paint; if (B && (worn || !animal)) e.named = true; return { early: e, lost };
}
/** Only the colors that were asked for: a bold body keeps its own ones otherwise. */
function boldColors(r, W, text) { const c = {}, P = r.body === 'person' && (r.head === 'human' || !r.head); if (W?.skin || W?.made || P) c.skin = r.colors.skin; if (W?.hair) c.hair = r.colors.hair; W?.main.slice(0, 3).forEach((v, i) => { c['abd'[i]] = isColor(v) || v; }); const T = toks(text), at = named(T, EARLY.body)[0]?.at, k0 = at > 0 && isColor(T[at - 1]), belt = T.findIndex(w => /^(belt|loincloth|mawashi|shorts|trunks|trouser|trousers|pants|apron|dress|coat|suit)$/.test(w)), k1 = belt > 0 && isColor(T[belt - 1]); if (k0) { c.skin = k0; if (c.a === k0) delete c.a; } if (k1) c.a = k1; if (!P && !k0 && W?.main[0] && !W.skin) { c.skin = c.a; delete c.a; } return c; }
export function boldLine(r) { const e = r.early, who = (e.named && cap(EARLY.body.get(e.body).label)) || (r.line || '').replace(/^(\S+ look: )/, '').split(' with ')[0] || cap(EARLY.body.get(e.body).label), L = e.prop ? [getE('prop', e.prop).label] : []; if (e.hat) L.push(getE('hat', e.hat).label + (/hat|cap|crown|hood|helmet|beanie|hair|head|half|on |over /.test(getE('hat', e.hat).label) ? '' : ' hat')); if (e.pal) L.push(getE('pal', e.pal).label); const A = L.map(art); return who + (A.length ? ' with ' + (A.length > 1 ? A.slice(0, -1).join(', ') + ' and ' + A.at(-1) : A[0]) : ''); }
const boldAs = (r, W, text, B = boldOf(r, W, text)) => { r.look = 'early'; r.early = B.early; r.earlyColors = boldColors(r, W, text); r.line = boldLine(r); return B; };

/** Forget the look, keep the person. */
const bare = r => { for (const k of ['look', 'early', 'earlyColors', 'living', 'livingColors', 'livingLine']) delete r[k]; return r; };
/** Give a new recipe its look. want: 'full', 'early', 'living', or nothing to let the words and the seed decide. */
export function dress(r, W, text, heard, want, unknown = []) {
  const T = toks(text), S = new Rng(hash('look' + r.seed)); if (want === 'full') return r;
  const L = want === 'early' ? null : livingIn(text, r.seed, want === 'living'); if (L || want === 'living') { aliveAs(r, L); const N = L && (L.living.whole ? [LIVING.whole.get(L.living.whole)] : [LIVING.carrier.get(L.living.carrier), LIVING.thing.get(L.living.thing)]).flatMap(p => p.words.flatMap(toks)).concat('shell', 'body', 'belly', 'head', 'middle', 'back'); if (N) for (let i = unknown.length; i--;) if (toks(unknown[i]).every(w => N.includes(w))) unknown.splice(i, 1); return r; }
  // somebody whose shape is the idea, or a short description that this look can show completely
  const shape = named(T, EARLY.body).some(h => { const b = EARLY.body.get(h.id); return b.bold || /sumo|strongman|acorn|blob/.test(T.slice(h.at, h.at + h.n).join(' ')); }), B = boldOf(r, W, text), things = heard.filter(h => !h.skipped && !h.no).length;
  if (want === 'early' || (!B.lost.length && !W.plain && (shape || (things <= 4 && !W.rich && S.chance(.5))))) { boldAs(r, W, text, B); for (const h of Object.keys(EARLY).flatMap(k => named(T, EARLY[k]))) for (let i = unknown.length; i--;) if (T.slice(h.at, h.at + h.n).includes(unknown[i])) unknown.splice(i, 1); if (B.lost.length) for (const l of [...new Set(B.lost)]) heard.push({ text: l, slot: 'look', label: `${l} (not in the bold look)`, skipped: true }); }
  return r;
}
/** The same character in another look, by a tap. */
export function relook(recipe, want, W = null, text = recipe.text || '') { const r = bare(structuredClone(recipe)); if (want === 'early') boldAs(r, null, text); else if (want === 'living') aliveAs(r, livingIn(text, r.seed, true)); else r.line = r.line0 || undefined; void W; return r; }
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** After a change in words: carry it over to the look. old, next: the recipes before and after, W: the wish of the change. */
export function follow(old, next, W, text, heard, unknown) {
  if (!old.look) return next; const skip = l => heard.push({ text: l, slot: 'look', label: `${l} (not in the ${old.look === 'early' ? 'bold' : 'living'} look)`, skipped: true }), T = toks(text); for (const k of ['look', 'early', 'earlyColors', 'living', 'livingColors', 'livingLine']) if (old[k] !== undefined) next[k] = structuredClone(old[k]);
  if (old.look === 'living') { const l = next.living, c = next.livingColors ||= {}, C = named(T, LIVING.carrier)[0], O = named(T, LIVING.thing)[0], col = T.map(isColor).find(Boolean); if (l.whole) { if (col) c.a = col; return next; }
    const now = (h, k) => h && l[k] === h.id; if (col) c[now(C, 'carrier') || W.skin && !O ? 'skin' : 'a'] = col; if (C && !now(C, 'carrier')) { if (fitsL(C.id, l.thing)) l.carrier = C.id; else skip(LIVING.carrier.get(C.id).label + ' with this object'); } if (O && !now(O, 'thing')) { if (fitsL(l.carrier, O.id)) l.thing = O.id; else skip(LIVING.thing.get(O.id).label + ' on this animal'); }
    if (C || O) for (let i = unknown.length; i--;) if ([C, O].some(h => h && T.slice(h.at, h.at + h.n).includes(unknown[i]))) unknown.splice(i, 1); next.line = livingLine(next); return next; }
  const e = next.early, c = next.earlyColors ||= {}, sw = (slot, kind, a, b) => { if (eq(a, b)) return; if (!b) { delete e[slot]; if (e.paint) delete e.paint[slot]; return; } const t = twin(EARLY[slot], PARTS[kind].get(b)) || named(T, EARLY[slot])[0]?.id || b; if (t) { e[slot] = t; if (e.paint) delete e.paint[slot]; } else skip(PARTS[kind].get(b).label); };
  sw('hat', 'hat', old.hat, next.hat); sw('prop', 'prop', old.prop, next.prop); sw('pal', 'companion', old.companions?.at(-1)?.id, next.companions?.at(-1)?.id); if (W.no.has('hat')) delete e.hat; if (W.no.has('prop')) delete e.prop; if (W.no.has('companion')) delete e.pal;
  if (old.build !== next.build && SHAPE[next.build] && EARLY.body.has(SHAPE[next.build])) e.body = SHAPE[next.build]; if (old.head !== next.head || old.body !== next.body) { const n = next.body === 'person' ? PARTS.head.get(next.head) : PARTS.body.get(next.body), t = next.head === 'human' && next.body === 'person' ? null : twin(EARLY.head, n) || twin(PARTS.head, n); if (t) e.head = t; else if (next.head !== 'human') skip('that head'); }
  for (const [slot, kind] of [['hat', 'hat'], ['prop', 'prop']]) { const v = next.paint?.[kind]?.a; if (v && v !== old.paint?.[kind]?.a && e[slot]) (e.paint ||= {})[slot] = v; } const pc = next.companions?.at(-1)?.color; if (pc && pc !== old.companions?.at(-1)?.color && e.pal) (e.paint ||= {}).pal = pc;
  for (const k of ['skin', 'hair', 'a', 'b', 'd']) if (next.colors[k] !== old.colors[k]) c[k] = next.colors[k]; const oc = next.paint?.outfit?.a; if (oc && oc !== old.paint?.outfit?.a) c.a = oc;
  for (const k of ['outfit', 'neck', 'near', 'beard', 'aura']) if (W.slots[k] && !eq(old[k], next[k])) skip(PARTS[k].get(next[k])?.label || k); next.line = boldLine(next); return next;
}
/** The part of tidy() for looks: only what exists gets through. */
export function tidyLook(src, r, ramp) {
  const cols = (o, ks) => { const q = {}; if (o && typeof o === 'object') for (const k of ks) { const v = ramp(o[k]); if (v) q[k] = v; } return q; }, id = (map, v) => (typeof v === 'string' && Object(map).has(v) ? v : null);
  if (typeof src.trick === 'string' && TRICKS.has(src.trick)) r.trick = src.trick;
  if (src.look === 'early' && src.early && typeof src.early === 'object') { const e = {}; for (const k of Object.keys(KINDS_E)) { const v = src.early[k]; if (typeof v === 'string' && v !== 'none' && hasE(k, v)) e[k] = v; } if (src.early.head === 'own') e.head = 'own'; e.body ||= 'sumo'; if (src.early.named) e.named = true; const p = cols(src.early.paint, ['hat', 'prop', 'pal']); if (Object.keys(p).length) e.paint = p; r.look = 'early'; r.early = e; r.earlyColors = cols(src.earlyColors, ['skin', 'hair', 'a', 'b', 'd']); }
  if (src.look === 'living' && src.living && typeof src.living === 'object') { const w = id(LIVING.whole, src.living.whole), c = id(LIVING.carrier, src.living.carrier), t = id(LIVING.thing, src.living.thing); if (w || (c && t && fitsL(c, t))) { r.look = 'living'; r.living = w ? { whole: w } : { carrier: c, thing: t }; r.livingColors = cols(src.livingColors, ['skin', 'belly', 'mark', 'a', 'b', 'd', 'm']); if (src.livingLine === 'soft') r.livingLine = 'soft'; } }
  return r;
}
