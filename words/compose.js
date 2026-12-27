// Turns a wish (what somebody asked for) into a complete recipe. Everything that wasn't mentioned is chosen to suit what was,
// with a seed, so the same words and the same number always give the same character and another number gives another one.
import { PARTS } from '../parts/registry.js';
import { Rng, hash } from '../engine/kit.js';
import { MAT, SKIN } from '../engine/palette.js';
import { NOSES } from '../engine/draw.js';
import { find } from './vocab.js';
import { ROLES } from './roles.js';
import { HUMAN, HAIRS, PARTNERS, FAMILY, PLANS, EVERYDAY, HERS, TOPS } from './lexicon.js';
import { nameOf, lineOf, roleOf } from './names.js';

const fam = r => FAMILY[r] ?? (r === 'peach' || r === 'porcelain' ? FAMILY.cream : r === 'tan' ? FAMILY.sand : r === 'brown' || r === 'deep' ? FAMILY.leather : -1);
const isRamp = r => Array.isArray(r) || r in MAT || r in SKIN;
const setPaint = (r, slot, p) => { if (p && Object.keys(p).length) (r.paint ||= {})[slot] = { ...(r.paint[slot] || {}), ...p }; };
/** One thing among several on the back or the face keeps its colour to itself. */
const paintOne = (r, k, id, p, more) => setPaint(r, more ? `${k}:${id}` : k, p);
/** Something made of a stuff: the color of its second parts, and the power that suits it. */
const STUFF = { ice: ['blue', 'ice'], lava: ['wine', 'fire'], lime: ['forest', 'leaf'], wood: ['forest', 'leaf'], sand: ['mustard', 'sand'], blue: ['ice', 'water'], gold: ['brass', 'coins'], brass: ['copper', 'gears'], copper: ['brass', 'gears'], steel: ['silver', 'gears'], white: ['ash'], black: ['indigo'], pink: ['raspberry', 'candy'], sky: ['yellow', 'lightning'] };
/** Clothes that turn somebody into something else only turn up when the description leans that way. */
const STRANGE = new Set(['outfit', 'hair', 'beard', 'feet', 'extra', 'back']), ODD = /^(monster|undead|spooky|robot|toy|cave|dragon|fairy|roman|war|circus|sea|royal|holy|space|medieval|animal|beast|home|night|sport|winter|beach|villain|romance|magic)$/;
/** What belongs to a faith is only worn when somebody asks, or by a job that wears it. */
const FAITH = /^(yarmulke|turban|hijab|wheelchair|runningblade|white-cane|crutch|babycarrier)$/;
/** A part of this kind that suits the tags. More shared tags, more likely; never something unrelated if anything fits. */
export function choose(kind, tags, r, { not = [], only = null, wild = .04 } = {}) {
  const c = []; let sum = 0; for (const p of PARTS[kind].values()) { if (p.id === 'human' || FAITH.test(p.id) || p.hidden || p.twin || not.includes(p.id) || (only && !only(p))) continue; let s = 0; for (const t of p.tags) s += tags[t] || 0; const w = (s < 1 && STRANGE.has(kind) && p.tags.some(t => ODD.test(t)) ? wild * .04 : wild) + s * s; sum += w; c.push([p.id, w]); }
  let x = r.uniform(0, sum); for (const [id, w] of c) if ((x -= w) <= 0) return id; return c.at(-1)?.[0] ?? null;
}
const LISTS = new Set(['back', 'deco', 'extra', 'hang', 'companion']), many = k => (k === 'companion' ? 'companions' : k);
/** What only a person has: an animal or a teapot has no place for it. */
const WORN = ['outfit', 'feet', 'hair', 'near', 'hang'];
/** Something for somebody without a job: everyday things, and whatever the description itself leans towards. */
function everyday(kind, W, rec, whim = false) {
  const E = EVERYDAY[whim ? 'whim' : kind], { f, m } = W.who, kid = rec.build === 'child', old = rec.build === 'elder' || W.who.build === 'elder', ids = new Set(E ? [...E.any, ...(kid ? E.kid || [] : [...(old ? E.old || [] : []), ...(E.grown || [])]), ...(!m && (f || !kid) ? E.f || [] : []), ...(!f && !kid ? E.m || [] : [])] : []);
  const said = new Set(W.who.tags || []), lean = new Set(Object.keys(W.tags).filter(t => W.tags[t] >= (W.species ? 1 : 1.5) && !said.has(t)));
  return p => (kind === 'hair' || !(m && HERS.has(p.id))) && (ids.has(p.id) || (lean.size > 0 && p.tags.some(t => lean.has(t)) && p.tags.every(t => !ODD.test(t) || lean.has(t))));
}
const resolve = (kind, names, r, not = []) => { const ids = [...new Set(names.map(n => find(kind, n)).filter(Boolean))].filter(id => !not.includes(id)); return ids.length ? r.pick(ids) : null; };

/** describe() for a wish that has already been read. keep: slots to copy from an earlier recipe ({hat: true, ...}). */
export function compose(W, seed = 1, keep = null) {
  const R = s => new Rng(hash(`${seed}/${s}`)), roles = [...W.role, ...W.costume].map(i => ROLES[i]), gone = k => W.drop.filter(d => d.kind === k).map(d => d.id), r0 = R('vibe'), tags = { ...W.tags };
  if (!Object.keys(tags).length) { const p = r0.pick(PLANS); p.tags.slice(0, 3).forEach(t => { tags[t] = 1; }); }
  // ---- what kind of body
  let sp = W.species, extraSp = W.extraSpecies[0]; if (extraSp && sp && (FAINT.test(sp.head || sp.body) || !sp.head) && extraSp.head) [sp, extraSp] = [extraSp, sp]; // a ghost dog is a dog
  const whole = /^(dragon|unicorn|trex|skunk|teapot|burger|sun)$/.test(sp?.head || ''); // these are themselves first, and only somebody's head when they are dressed or have a job
  const hasHead = sp?.head, hasBody = sp?.body, dressed = W.slots.outfit || W.slots.feet || W.slots.near || W.gloves || W.people || W.lists.hang.length || W.slots.hair || (W.build && !whole);
  const roleHead = roles.map(x => x.slots.head).find(Boolean), handed = hasBody && PARTS.body.get(sp.body)?.hands;
  const upright = !hasBody || (hasHead && (roles.length || dressed || (W.slots.prop && !handed && !whole) || (extraSp && !whole) || W.upright)) ; const person = !sp || upright;
  const rec = { body: person ? 'person' : sp.body, seed, name: W.name || nameOf(R('name')), colors: {} };
  if (sp && person && !hasHead) rec.body = sp.body;
  const P = rec.body === 'person', head = P ? (sp?.head || (roleHead && resolve('head', roleHead.pick, R('head'))) || 'human') : null, H = P ? PARTS.head.get(head) : PARTS.body.get(rec.body); if (P) rec.head = head;
  // "a skeleton knight", "a zombie nurse": the creature comes first and says what the body is, the job comes last and says what it wears
  const beasts = roles.filter(x => x.slots.head), costumes = W.costume.map(i => ROLES[i]), jobs = [...costumes, ...roles.filter(x => !x.slots.head && !costumes.includes(x)), ...beasts], tops = [...costumes, ...jobs.filter(x => !costumes.includes(x) && !beasts.includes(x)).reverse(), ...beasts];
  const get = k => { for (const x of /^(head|skin|hands|feet|build|made|companion)$/.test(k) ? roles : k === 'hat' ? tops : jobs) if (x.slots[k]) return x.slots[k]; return null; };
  // nobody in particular dresses like anybody else. Words that weren't understood leave a hole, and nothing silly should stand in it
  const plain = P && !roles.length, vague = W.missed?.length ? .5 : 1, day = (k, whim) => (plain ? { only: everyday(k, W, rec, whim), wild: 1 } : { only: p => !(W.who.m && !W.who.f && HERS.has(p.id)) }), asked = W.slots.hair?.id || W.hair || W.hair2;
  const rich = W.rich ? 1.35 : W.plain ? .45 : 1, chance = (k, p) => R('?' + k).chance(Math.min(.97, p * rich));
  // ---- build
  const bs = get('build'); if (P) rec.build = W.build || (bs && (!bs.maybe || chance('build', .6)) ? bs.pick[0] : null) || (H.build ?? null) || R('build').pick(['regular', 'regular', 'regular', 'regular', 'lanky', 'stout', W.people || roles.length ? 'regular' : 'child']);
  // ---- a slot: what was said, then what the role wears, then something that suits
  const none = k => W.no.has(k) || (/^(back|extra|hang|deco)$/.test(k) && gone(k).length > 0); const theirs = (k, p = 1) => { const s = get(k); if (!s) return null; if (s.maybe && !chance(k, p * .5)) return null; const not = gone(k); return (W.who.m && !W.who.f && resolve(k, s.pick.filter(n => !HERS.has(find(k, n))), R(k), not)) || resolve(k, s.pick, R(k), not); };
  const put = (k, item) => { if (!item) return; rec[k] = item.id; if (item.paint) setPaint(rec, k, item.paint); if (item.element && !item.paint) { const e = PARTS.element.get(item.element); if (e?.ramp && isRamp(e.ramp)) setPaint(rec, k, { a: e.ramp }); } if (item.pattern) { if (k === 'hat') rec.hatPattern = item.pattern; else if (k === 'outfit') rec.pattern = item.pattern; if (item.paint?.b && !item.paint.a) setPaint(rec, 'pattern', { a: item.paint.b }); } };
  const slot = (k, odds, opt = {}) => { const s = W.slots[k]; if (s && !s.any) return put(k, s); if (none(k)) { return; } const id = (s?.any === 'helmet' ? resolve(k, (get(k)?.pick || []).filter(n => /helm/.test(n)), R(k)) || resolve(k, ['knight helmet', 'viking helmet', 'racing helmet', 'hard hat', 'miner helmet', 'astronaut helmet'], R(k)) : s?.any === 'cap' ? resolve(k, ['cap', 'baseball cap', 'flat cap', 'sailor cap'], R(k)) : null) || (s && get(k) ? resolve(k, get(k).pick, R(k), gone(k)) : theirs(k, k === 'hat' ? 1.5 : 1)) || (s || chance(k, get(k) ? odds * .35 : odds) ? choose(k, tags, R(k), opt) : null); if (id) { put(k, { ...(s || {}), id }); } };
  if (P) {
    // a snowman with a scarf still has a body of snow
    if (!W.slots.outfit && !get('outfit') && !none('outfit') && head !== 'human' && PARTS.outfit.has(head)) rec.outfit = head; else { const d = day('outfit'); slot('outfit', 1, { ...d, only: p => !p.bodyOnly && d.only(p) }); }
    rec.outfit ||= [...PARTS.outfit.keys()][0];
  }
  // horns belong to the hats when nothing else is worn there
  const worn = new Set();
  { const i = W.lists.deco.findIndex(d => d?.any === 'horns'), s = get('hat'), h = s && !s.maybe && s.pick.find(n => PARTS.hat.get(find('hat', n))?.words.some(w => /horn/.test(w))), it = W.lists.deco[i]; if (it && !W.slots.hat && !none('hat')) { if (!HORNED.test(rec.head || rec.body) || it.paint) put('hat', { id: find('hat', h || 'devil horns'), ...(it.paint ? { paint: it.paint } : {}) }); worn.add(it); } }
  // nobody hides what somebody asked for: hair, a mask, the leaves of a pineapple
  { const s = get('hat'), sure = s && !s.maybe, full = p => p.cover !== 'full', own = sure && !W.slots.hat ? s.pick.map(n => find('hat', n)) : [], shown = W.slots.hair?.id || W.hair || W.lists.extra.length, veiled = shown && own.length && own.every(id => PARTS.hat.get(id)?.cover === 'full'), bare = P && !W.slots.hat && (W.no.has('hair') || (W.slots.hair?.id && (!sure || TALL.test(PARTS.hair.get(W.slots.hair.id).words.join()))) || veiled);
    if (!rec.hat && (P || H.hat !== false) && !bare) {
      const whim = plain && !W.slots.hat && vague === 1 && !asked && R('whim').chance(.42), d0 = day('hat', whim), bareJob = P && roles.length && !get('hat') && !W.slots.hat, usual = new Set([...EVERYDAY.hat.any, ...EVERYDAY.hat.grown]), d = bareJob ? { ...d0, only: p => d0.only(p) && (usual.has(p.id) || p.tags.filter(t => tags[t] >= 1).length > 1) } : d0, odds = (bareJob ? .45 : 1) * (P ? (asked ? .35 : plain ? .85 : .92) : TOPS.has(rec.body) ? 0 : H.tags.includes('animal') ? .55 : .35) * vague;
      slot('hat', W.lists.deco.some(o => o && !worn.has(o)) ? 9 : odds, { ...d, only: p => d.only(p) && ((P && head === 'human' && !asked && !shown) || full(p)) });
    } }
  const HT = rec.hat && PARTS.hat.get(rec.hat);
  if (P) {
    const f = W.who.f, m = W.who.m, kid = rec.build === 'child', old = rec.build === 'elder', own = head === 'human' || H.hairy;
    if ((H.hair !== false || W.slots.hair || W.hair) && HT?.cover !== 'full') { if (W.slots.hair) put('hair', W.slots.hair); else if (!none('hair')) { const id = theirs('hair'); if (id) rec.hair = id; else if (own || W.hair || chance('hair', .3)) { const hi = R('hair'); const LONG = /long|braid|bun|ponytail|bob|pigtail|curl|wav|updo|ringlet|puffs|afro/, SHORT = /short|crop|buzz|side|slick|messy|bowl|quiff|undercut|spik|curl|afro|bald|dread|tonsure|mullet/; const fit = p => f ? LONG.test(p.words.join()) : m ? SHORT.test(p.words.join()) : true; const plain = p => !/fire|leaf|leaves|tentacle|snake|water|cloud|crystal|flower|candy|drill|topiary|wire|galaxy|spaghetti|grass|yarn|ice cream|rainbow|nest|curlers|wig|standing on end|wizard|liberty/.test(p.words.join()); rec.hair = choose('hair', tags, hi, { only: p => plain(p) && fit(p) && !(m && !f && HERS.has(p.id)), wild: 1 }) || 'short'; } } }
    if (H.beard !== false) { if (W.slots.beard) put('beard', W.slots.beard); else if (!none('beard') && !f && !kid) { const id = head !== 'skeleton' && theirs('beard'); if (id) rec.beard = id; else if (own && head !== 'skeleton' && !get('beard') && chance('beard', m ? .38 : old ? .4 : .16)) rec.beard = choose('beard', tags, R('beard'), { wild: .5, only: p => !/bees|fire|tentacle|leaves|icicle|flowers|seaweed|foam|wizard|pirate|ribbons/.test(p.words.join()) }); } }
    if (!W.lettering || W.letterHat || W.slots.neck) slot('neck', plain ? .3 : .34, day('neck')); /* nothing hangs over letters on the chest */ slot('feet', 1, { ...day('feet'), only: p => day('feet').only(p) && !/bone|peg|skate|flipper|talon|hoove|paw/.test(p.id) || (H.feet && H.feet === p.id) });
    if (!W.slots.feet && !get('feet') && !none('feet')) { if (H.feet && PARTS.feet.has(H.feet)) rec.feet = H.feet; else if (plain ? chance('plainboots', .3) : chance('plainboots', .6)) rec.feet = 'boots'; }
    if (W.lashes || (f && chance('lash', .75))) rec.lashes = true; if (head === 'human' && chance('freckles', .16)) rec.freckles = true;
    if (rec.beard && rec.extra) rec.extra = rec.extra.filter(e => !/moustache/.test(e)); rec.nose = W.nose || H.nose || R('nose').pick(NOSES.filter(n => n !== 'hook' && n !== 'wart').concat('ball', 'button', 'long')); if (/witch|crone|hag/.test(roles[0]?.id || '') && !H.nose) rec.nose = R('nose').pick(['wart', 'hook']);
    const hs = get('hands'); if (hs) rec.hands = { far: rec.prop || W.slots.prop || get('prop') ? 'grip' : hs.pick[0], near: hs.pick[0] };
  }
  else { slot('neck', .1 * vague, { only: p => /scarf|bow tie|bandana|collar|bell/.test(p.words.join()) }); if (W.slots.beard && H.beard !== false) put('beard', W.slots.beard); }
  // ---- hands
  const holds = P || H.hands || H.holds !== false; if (holds) slot('prop', P ? (plain ? .62 : (get('prop') || !beasts.length ? .82 : .3) * vague) : H.hands ? .5 : .12, P ? day('prop') : {}); if (P) { const two = ['two', 'over'].includes(PARTS.prop.get(rec.prop)?.carry); if ((!two || W.slots.near) && !W.lists.back.some(o => /shield/.test(o?.id))) slot('near', plain ? .12 : .16 * vague, day('near')); }
  if (rec.near && !W.slots.near && (rec.near === rec.prop || (/shield/.test(rec.near) && W.lists.back.length))) delete rec.near; // nobody hides the cape that was asked for
  // ---- lists
  const list = (k, odds, field = k, most = 1) => { const L = W.lists[k].filter(o => o && !worn.has(o)), out = [], theirsHas = re => (get(k)?.pick || []).filter(n => re.test(n)); for (const it of L) { let id = it.id; if (it.any) { if ((it.any === 'wings' && H.wings) || (it.any === 'tail' && !P && /animal|dragon/.test(H.tags.join()))) { if (it.any === 'wings' && it.paint) setPaint(rec, k, it.paint); continue; } const ears = [rec.hat, ...(rec.extra || [])].join(' ').match(/cat|bunny|bear|fox|wolf|lion|panda|shark|dino|devil/)?.[0]; const names = { wings: /dragon|demon|devil|vampire|bat/.test(`${head} ${rec.body}`) ? ['bat wings', 'dragon wings'] : ['angel wings', 'bat wings', 'butterfly wings', 'dragon wings', 'feathered wings', 'dragonfly wings'], tail: [H?.tail, `${sp?.word || ''} tail`, 'cat tail', 'fox tail', 'lizard tail', 'dog tail', tags.villain ? 'devil tail' : ''], horns: ['small horns', 'horns'] }[it.any]; if (names) { const own = resolve(k, theirsHas(it.any === 'wings' ? /wing/ : it.any === 'tail' ? /tail/ : /horn/), R(k + it.any)) || (it.any === 'tail' && ears && find(k, `${{ bunny: 'rabbit', dino: 'dinosaur' }[ears] || ears} tail`)) || it.any === 'tail' && [H?.tail].concat(sp ? [find(k, `${sp.word} tail`)] : []).find(x => x && PARTS[k].has(x)); id = own || resolve(k, names.filter(Boolean), R(k + it.any)); if (!id && it.any === 'horns') { const h = find('hat', 'devil horns'); if (h && !W.slots.hat) { rec.hat = h; if (it.paint) setPaint(rec, 'hat', it.paint); } } } else id = choose(k, tags, R(k), { wild: .1 }); } if (id && !out.includes(id)) { out.push(id); if (it.paint) paintOne(rec, k, id, it.paint, L.length > 1 || (k === 'back' && H.tail)); } } if (!none(k) && !L.length) { const s = get(k); const id = theirs(k); if (id) out.push(id); else if (!s && chance(k, odds)) { const c = choose(k, tags, R(k), { ...(P ? day(k) : {}), not: out }); if (c) out.push(c); } } if (out.length) rec[field] = out.slice(0, 4); void most; };
  if (P) { list('back', (plain ? .14 : .2) * vague); if (H.tail && PARTS.back.has(H.tail) && !W.no.has('back') && !gone('back').some(id => /tail/.test(id))) rec.back = [H.tail, ...(rec.back || []).filter(x => x !== H.tail)]; list('hang', plain ? .22 : .3); } else if (W.lists.back.length) list('back', 0);
  list('extra', P && head === 'human' ? .26 : W.lists.extra.length ? 1 : 0); if (rec.hat) list('deco', HT && /objects/.test(HT.from || '') ? 0 : .16);
  { const L = W.lists.companion, out = []; for (const it of L) { const id = it.any ? choose('companion', tags, R('companion'), { ...(plain ? day('companion') : { wild: .1 }), not: gone('companion') }) : it.id; if (id) out.push({ id, ...(it.at ? { at: it.at } : {}), ...(it.paint?.a ? { color: it.paint.a } : {}) }); } if (!L.length && !none('companion')) { const s = get('companion'), id = s && (!s.maybe || chance('companion', .5)) ? resolve('companion', s.pick, R('companion'), gone('companion')) : null; if (id && chance('hascomp', .9)) out.push({ id }); else if (!s && chance('companion', (plain ? .62 : .7) * vague)) { const c = choose('companion', tags, R('companion'), { ...(P ? day('companion') : {}), not: gone('companion') }); if (c) out.push({ id: c }); } }
    // spread them out: only one on the hat, one on each shoulder, the rest on the ground
    const used = {}; for (const c of out) { const spots = c.at ? [c.at] : (PARTS.companion.get(c.id).at || 'ground').split(' '), free = spots.find(s => !used[s]) || (spots.includes('ground') ? 'ground' : 'air' in used ? 'ground' : spots[0]); if (free !== spots[0] || c.at) c.at = free; used[free] = 1; } if (out.length) rec.companions = out; }
  // one rope is enough: what was asked for doesn't turn up a second time by itself
  for (const [k, s] of Object.entries(W.slots)) { const l = s.id && k !== 'hat' && k !== 'outfit' && PARTS[k].get(s.id)?.label, twin = (o, id) => PARTS[o].get(id)?.label === l; if (l) { for (const o of ['prop', 'near', 'neck']) if (o !== k && !W.slots[o] && rec[o] && twin(o, rec[o])) delete rec[o]; if (rec.hang && !W.lists.hang.length) rec.hang = rec.hang.filter(id => !twin('hang', id)); } }
  // ---- power
  { const s = get('element'); rec.element = W.element || STUFF[W.made?.ramp]?.[1] || (s ? resolve('element', s.pick, R('element')) : null) || PARTS.prop.get(rec.prop)?.element || PARTS.hat.get(rec.hat)?.element || (H.element && PARTS.element.has(H.element) ? H.element : null) || choose('element', tags, R('element')); if (!PARTS.element.has(rec.element)) rec.element = choose('element', tags, R('element')); }
  if (W.slots.aura) put('aura', W.slots.aura); else if (!none('aura')) { const id = theirs('aura', .7); if (id) rec.aura = id; else if (!get('aura') && chance('aura', W.rich ? .4 : plain ? 0 : .05 * vague)) rec.aura = choose('aura', tags, R('aura'), { only: p => p.tags.some(t => tags[t] >= 1) }); }

  // ---- expression
  const M = W.mood || moodWord(get('mood'), R('mood')); rec.mood = M?.mood || (P ? H.mood : H.mood) || R('mood').pick(['calm', 'calm', 'calm', 'keen', 'half', 'wide']); rec.brow = M?.brow || R('brow').pick(['calm', 'calm', 'up', 'flat']); rec.mouth = M?.mouth || H.mouth || R('mouth').pick(['smile', 'smile', 'smile', 'smirk', 'grin', 'flat', 'o']); if (/vampire/.test(roles[0]?.id || '') && !W.mood) rec.mouth = 'fangs';

  // ---- two animals in one: the head of the first, and what the second is known by
  if (extraSp) { const w = extraSp.word, tail = find('back', `${w} tail`), id = extraSp.head || extraSp.body; rec.second = PARTS.head.get(extraSp.head)?.skin || PARTS.body.get(extraSp.body)?.skin; if (P) { if (tail) rec.back = [tail, ...(rec.back || []).filter(x => !/tail/.test(x))]; if (!W.slots.hat && !none('hat')) { const h = [`${w} horn`, `${w} ears`, `${w} hood`].map(n => find('hat', n)).find(Boolean); if (h && PARTS.hat.get(h).cover !== 'full') { rec.hat = h; if (rec.paint) delete rec.paint.hat; } } } else rec.pattern ||= { tiger: 'tiger', zebra: 'tiger', cow: 'cow', leopard: 'leopard', giraffe: 'cow' }[id]; }
  // ---- a face that somebody said isn't there
  if (P && W.no.has('face') && !rec.extra) rec.extra = ['balaclava'];

  colour(rec, W, { R, tags, roles, H, P, head, extraSp }); delete rec.second;
  // ---- patterns and lettering
  if (W.pattern) { rec.pattern ||= W.pattern; if (W.patternColor) setPaint(rec, 'pattern', { a: W.patternColor }); } const pt = get('pattern'); if (!rec.pattern && pt) rec.pattern = pt.pick[0]; if (P && !rec.pattern && !W.plain && PARTS.outfit.get(rec.outfit)?.cloth !== false && PARTS.outfit.get(rec.outfit)?.plain && chance('pattern', .3)) rec.pattern = R('pattern').pick(['stripes', 'dots', 'plaid', 'checks', 'zigzag', 'diamonds', 'stars']);
  if (W.lettering) { rec.lettering = W.lettering; if (W.letterHat) rec.letterHat = true; }
  if (keep) for (const k in keep.slots) if (keep.slots[k]) { const from = keep.recipe; if (from[k] === undefined) delete rec[k]; else rec[k] = structuredClone(from[k]); if (from.paint?.[k]) (rec.paint ||= {})[k] = structuredClone(from.paint[k]); else if (rec.paint) delete rec.paint[k]; if (k === 'hat') { if (from.hatPattern) rec.hatPattern = from.hatPattern; else delete rec.hatPattern; } if (k === 'outfit') { if (from.pattern) rec.pattern = from.pattern; else delete rec.pattern; } }
  for (const k in rec) if (rec[k] == null || (Array.isArray(rec[k]) && !rec[k].length)) delete rec[k];
  { const q = roleOf(W); if (q) rec.role = q; } rec.line = lineOf(rec, W); return rec;
}
import { MOODS } from './lexicon.js';
const FAINT = /^(ghost|skeleton|zombie|robot|slime|unicorn)$/;
function moodWord(s, r) { if (!s || (s.maybe && !r.chance(.5))) return null; return MOODS[r.pick(s.pick)] || null; }

/** Colours that sit well together: what was asked for first, then the role's, then partners from another family. */
function colour(rec, W, { R, tags, roles, H, P, head, extraSp }) {
  const r = R('colour'), c = rec.colors, role = roles.at(-1) || null; let best = null, sum = 0; const w = PLANS.map(p => { let s = .15; for (const t of p.tags) s += tags[t] || 0; return s * s; }); sum = w.reduce((a, b) => a + b, 0); let x = r.uniform(0, sum); for (let i = 0; i < w.length; i++) if ((x -= w[i]) <= 0) { best = PLANS[i]; break; } const plan = best || PLANS[0];
  const whole = roles.map(q => q.slots.made?.pick[0]).find(isRamp), made = W.made || (whole && { ramp: whole }), asked = W.main.filter(isRamp), roleA = role?.main.length ? r.pick(role.main) : null, a = asked[0] || made?.ramp || roleA || plan.a;
  // skin first: everything else keeps away from it
  if (P && head === 'human' && W.from && !W.skin && !made) c.skin = R('skin').pick(W.from); else c.skin = null; const skinRole = roles.map(q => q.slots.skin?.pick[0]).find(Boolean); c.skin ||= W.skin || (!P && asked[0]) || (extraSp && FAINT.test(extraSp.head || extraSp.body) && rec.second) || made?.ramp || skinRole || (P && head === 'human' ? R('skin').pick(HUMAN) : H.skin) || (P ? 'peach' : 'ash'); if (P && head !== 'human' && asked[0] && !W.skin && roles.some(q => q.slots.head)) c.skin = asked[0];
  const natural = P && head === 'human'; c.hair = W.hair || (natural ? (rec.build === 'elder' || W.who.build === 'elder' ? R('haircolour').pick(['white', 'silver', 'white', 'ash']) : R('haircolour').pick(HAIRS)) : H.hairColor || darkerOf(c.skin)); if (!isRamp(c.hair)) c.hair = 'black'; if (natural && !W.hair && !roles.length && !W.people && R('wildhair').chance(.18)) c.hair = R('wildhair').pick(['raspberry', 'teal', 'violet', 'mint', 'orange', 'lilac', 'sky']);
  if (natural && fam(c.hair) === fam(c.skin) && !W.hair) c.hair = c.skin === 'deep' || c.skin === 'brown' ? 'black' : 'chocolate';
  c.a = a; if (!asked.length && !made && fam(c.a) === fam(c.skin)) c.a = r.pick((PARTNERS[c.skin] || PARTNERS[c.a] || 'teal navy').split(' ')) || 'teal';
  const partner = (list, ...near) => { const ok = list.filter(q => isRamp(q) && !near.some(n => fam(n) === fam(q))); return ok.length ? r.pick(ok.slice(0, 3)) : r.pick(list); }, P1 = (PARTNERS[c.a] || 'cream red gold').split(' ');
  c.b = asked[1] || (role?.main.length > 1 && r.chance(.45) ? partner(role.main.concat(P1), c.a) : partner(P1, c.a)); c.d = W.accent || asked[2] || (role?.accent.length ? partner(role.accent.concat(P1), c.a, c.b) : partner(P1.concat('red', 'mustard'), c.a, c.b));
  if (rec.second && !FAINT.test(extraSp.head || extraSp.body) && !asked[1]) c.b = rec.second;
  if (made && !P && !asked.length) c.b = STUFF[made.ramp]?.[0] || made.ramp;
  c.m = ['robot', 'space', 'winter', 'cold', 'knight', 'science'].some(t => tags[t] > 1) ? 'silver' : ['steam', 'old', 'sea'].some(t => tags[t] > 1) ? 'brass' : r.pick(['gold', 'gold', 'brass', 'silver', 'copper']); if (fam(c.m) === fam(c.a)) c.m = c.m === 'silver' ? 'gold' : 'silver';
  const DARK = ['navy', 'chocolate', 'slate', 'indigo', 'plum', 'leather', 'olive', 'forest', 'black', 'khaki', 'wine', 'iron']; c.pants = W.legs || partner([plan.pants, ...DARK.slice().sort(() => 0)], c.a, c.boots || 'none'); if (fam(c.pants) === fam(c.a)) c.pants = DARK.find(q => fam(q) !== fam(c.a)); c.boots = W.feet || partner([plan.boots, 'leather', 'black', 'chocolate', 'rust'], c.pants);
  c.iris = W.iris && ({ blue: 'blue', sky: 'blue', navy: 'blue', teal: 'teal', aqua: 'teal', leather: 'brown', chocolate: 'brown', rust: 'amber', gold: 'amber', yellow: 'amber', mustard: 'amber', orange: 'amber', green: 'green', lime: 'green', mint: 'green', forest: 'green', olive: 'olive', violet: 'violet', plum: 'violet', lilac: 'violet', indigo: 'violet', red: 'red', wine: 'red', raspberry: 'pink', coral: 'pink', ash: 'grey', silver: 'grey', slate: 'grey', steel: 'grey', white: 'ice', pink: 'pink', rose: 'pink', black: 'black', ice: 'ice' }[W.iris] || 'brown') || H.iris || R('iris').pick(['brown', 'brown', 'blue', 'green', 'teal', 'amber', 'violet', 'olive']);
  if (made?.texture) rec.pattern ||= made.texture; if (W.gloves) setPaint(rec, 'gloves', { a: W.gloves }); if (W.brows) rec.browColor = W.brows; if (W.beard) setPaint(rec, 'beard', { a: W.beard });
  if (W.hair2) setPaint(rec, 'hair', { b: W.hair2 });
  // a hat without a colour of its own: like the outfit, or the opposite of it. Named colours of a role or person colour the hat too
  const hat = rec.hat && PARTS.hat.get(rec.hat), hp = rec.paint?.hat; if (hat && !hp?.a && !hat.ramp && !made) { const q = R('hatcolour'); const opts = [c.a, c.b, c.d, ...P1].filter(k => fam(k) !== fam(c.hair) && fam(k) !== fam(c.skin)); const pick = asked.length ? (asked.find(k => fam(k) !== fam(c.skin)) || asked[0]) : q.chance(.5) ? opts[0] : opts[1] || opts[0]; if (pick && pick !== c.a) { setPaint(rec, 'hat', { a: pick }); if (!hat.ramp2) setPaint(rec, 'hat', { b: pick === c.b ? c.a : c.b }); if (fam(pick) === fam(c.d)) setPaint(rec, 'hat', { d: fam(c.a) !== fam(pick) ? c.a : 'cream' }); } }
  if (made && hat && !hp?.a && !(whole && hat.ramp)) setPaint(rec, 'hat', { a: made.ramp });
  const outfit = P && PARTS.outfit.get(rec.outfit); if (outfit && asked.length && outfit.ramp && !rec.paint?.outfit?.a) setPaint(rec, 'outfit', { a: asked[0], ...(asked[1] ? { b: asked[1] } : {}) }); if (outfit && made && !rec.paint?.outfit?.a) setPaint(rec, 'outfit', { a: made.ramp });
  // a helmet or a hood belongs to the armor or the robe under it
  const suit = rec.paint?.outfit?.a; if (suit && hat?.ramp && !W.slots.hat && !rec.paint?.hat?.a && /hood|helmet/.test(hat.words[0]) && (asked.length || /plate|armou?r/.test(outfit?.words.join()))) setPaint(rec, 'hat', { a: suit });
  // scarves and capes should not vanish against the body
  for (const k of ['neck', 'back']) { const id = [].concat(rec[k] || [])[0], d = id && PARTS[k].get(id); if (d && !rec.paint?.[k]?.a && !rec.paint?.[`${k}:${id}`]?.a && !/tail/.test(id)) { const own = d.ramp || (k === 'neck' ? c.d : c.b), body = rec.paint?.outfit?.a || outfit?.ramp || c.a; if (typeof own === 'string' && fam(own) === fam(body) && !d.fixed) { const alt = [c.d, c.b, ...P1].find(q => fam(q) !== fam(body)); if (alt) setPaint(rec, k, { a: alt }); } } }
}
/** Animals whose own horns or wings are part of the drawing. */
const HORNED = /^(goat|bull|cow|deer|moose|rhino|triceratops|dragon|unicorn|devil|demon|giraffe)$/, TALL = /mohawk|afro|spik|quiff|crest|beehive|pompadour|topknot|top knot|bun\b|buns|puffs|liberty|flame|fire|cloud|tower/;
/** Says so, in the list of what was understood, when something couldn't be put on: a crab has no neck for a bow tie. */
export function report(rec, W, heard) {
  const P = !rec.body || rec.body === 'person', who = P ? 'they' : `a ${PARTS.body.get(rec.body).label}`, skip = (h, why) => { if (h && !h.skipped && !h.no) { h.skipped = true; h.label += ` (${why})`; } };
  const lost = (k, id) => { const l = PARTS[k].get(id)?.label; skip(heard.find(h => h.slot === k && !h.skipped && !h.no && h.label.replace(/^\d+ × /, '').startsWith(l)), !P && WORN.includes(k) ? (k === 'hair' ? `${who} has none` : `${who} can't wear that`) : 'no room for it'); };
  for (const k in W.slots) { const id = W.slots[k].id; if (id && id !== rec[k]) lost(k, id); } for (const k in W.lists) for (const it of W.lists[k]) if (it?.id && !(rec[many(k)] || []).some(x => (x.id || x) === it.id)) lost(k, it.id);
  if (!P) for (const h of heard) if (/^(hair|gloves|legs|feet|outfit|brows)$/.test(h.slot) && !(h.slot in W.slots && W.slots[h.slot].id === rec[h.slot])) skip(h, h.slot === 'hair' || h.slot === 'brows' ? `${who} has none` : `${who} can't wear that`);
  return heard;
}
const darkerOf = s => ({ peach: 'rust', porcelain: 'slate', tan: 'leather', white: 'ash', cream: 'leather', sand: 'leather', orange: 'rust', green: 'forest', lime: 'green', sky: 'blue', blue: 'navy', violet: 'plum', pink: 'raspberry', rose: 'raspberry', yellow: 'orange', gold: 'rust', ash: 'slate', silver: 'slate', steel: 'iron', bone: 'leather' }[s] || 'black');

/** Change an existing recipe by what a sentence asks: "make the hat red, give them a beard, no scarf". */
export function revise(old, W, seed = old.seed || 1) {
  const r = structuredClone(old), P = r.body === 'person' || !r.body, tags = { ...W.tags }, R = s => new Rng(hash(`${seed}/${s}`)); for (const k of ['hat', 'outfit', 'prop']) for (const t of PARTS[k].get(r[k])?.tags || []) tags[t] = (tags[t] || 0) + .5;
  if (W.role.length || (W.species && W.species.body !== r.body && W.species.head !== r.head)) { // somebody else altogether, but keep what the sentence doesn't touch if it still makes sense
    const n = compose({ ...W, tags: { ...W.tags }, upright: W.upright || (P && !!r.role) }, seed); if (W.role.length && !W.species && P && !W.role.some(i => ROLES[i].slots.head)) { n.head = r.head; n.colors.skin = W.skin || r.colors.skin; n.colors.hair = W.hair || r.colors.hair; if (r.hair && n.hair) n.hair = r.hair; n.colors.iris = r.colors.iris; } if (W.role.length && !W.species && P && r.role && W.role.every(i => ROLES[i].slots.head)) { // a wizard who becomes a skeleton is still dressed as a wizard
      for (const k of ['outfit', 'hat', 'prop', 'near', 'neck', 'feet', 'back', 'hang', 'deco', 'companion']) { const f = many(k); if (r[f] === undefined || W.slots[k] || W.lists[k]?.length || W.no.has(k) || (k === 'outfit' && PARTS.outfit.get(r.outfit)?.bodyOnly) || (k === 'back' && r.back.some(id => /tail/.test(id)))) continue; n[f] = r[f]; if (n.paint) delete n.paint[k]; for (const p in r.paint) if (p === k || p.startsWith(`${k}:`)) (n.paint ||= {})[p] = r.paint[p]; }
      if (r.pattern && !W.pattern && n.outfit === r.outfit) n.pattern = r.pattern; if (PARTS.hat.get(n.hat)?.cover === 'full') delete n.hair; for (const k of ['a', 'b', 'd', 'm', 'pants', 'boots']) if (!W.main.length) n.colors[k] = r.colors[k]; }
    if (!W.role.length && P && n.body === 'person') { return revise({ ...r, head: n.head, colors: { ...r.colors, skin: n.colors.skin }, ...(n.back ? { back: n.back } : {}) }, { ...W, species: null }, seed); } if (!W.lists.companion.length && !W.no.has('companion')) { if (r.companions) n.companions = r.companions; else delete n.companions; } n.name = W.name || r.name; n.line = lineOf(n, W); return n;
  }
  const drop = (k, id) => { const f = k === 'companion' ? 'companions' : k; if (Array.isArray(r[f])) { r[f] = id ? r[f].filter(x => (x.id || x) !== id) : []; if (!r[f].length) delete r[f]; } else delete r[f]; if (r.paint) { if (!r[f]) delete r.paint[k]; for (const p of Object.keys(r.paint)) if (p === `${k}:${id}` || (!r[f] && p.startsWith(k + ':'))) delete r.paint[p]; } };
  for (const k of W.no) if (k !== 'outfit' || !W.drop.length || W.drop.some(d => d.kind === k && d.id === r[k])) drop(k); if (W.no.has('face') && P) r.extra = ['balaclava']; const again = W.other !== false; // "make the hat bigger" doesn't ask for another hat, "a different hat" does
  for (const d of W.drop) if (d.kind !== 'outfit' || d.id === r.outfit) drop(d.kind, d.id);
  for (const k in W.slots) { const s = W.slots[k]; if (s.any) { if (s.any === 'helmet' && !/helm/.test(PARTS[k].get(r[k])?.words.join() || '')) r[k] = resolve(k, ['knight helmet', 'viking helmet', 'racing helmet', 'hard hat', 'astronaut helmet'], R(k)); else if (!r[k] || (again && !s.paint && !s.pattern)) r[k] = choose(k, tags, R(k + '!' + (r[k] || '')), { not: [r[k]], only: p => p.cover !== 'full' && (k !== 'hat' || EVERYDAY.hat.any.concat(EVERYDAY.hat.grown).includes(p.id)) }); } else if (s.id !== r[k] && !(s.word && r[k] && PARTS[k].get(r[k])?.words.some(w => ` ${w} `.includes(` ${s.word} `)))) { r[k] = s.id; if (r.paint && !s.paint && k !== 'hair' && k !== 'beard') delete r.paint[k]; } if (s.element && !s.paint) { const e = PARTS.element.get(s.element); if (e?.ramp && isRamp(e.ramp)) setPaint(r, k, { a: e.ramp }); } if (s.paint) setPaint(r, k, s.paint); if (s.pattern) { if (k === 'hat') r.hatPattern = s.pattern; else r.pattern = s.pattern; } }
  // "make the wings black": the ones that are there already
  const there = (k, any) => (r[k] || []).find(id => PARTS[k].get(id)?.words.some(w => w.includes(any.replace(/s$/, ''))));
  if (W.lists.deco.some(it => it.any === 'horns') && !there('deco', 'horns')) { const it = W.lists.deco.find(o => o.any === 'horns'); if (!PARTS.hat.get(r.hat)?.words.some(w => /horn/.test(w)) && (!r.hat || r.body !== 'person')) r.hat = 'devilhorns'; if (PARTS.hat.get(r.hat)?.words.some(w => /horn/.test(w))) { if (it.paint) setPaint(r, 'hat', it.paint); W = { ...W, lists: { ...W.lists, deco: W.lists.deco.filter(o => o !== it) } }; } }
  for (const k of ['back', 'deco', 'extra', 'hang']) for (const it of W.lists[k]) { if (it.any === 'wings' && !P && PARTS.body.get(r.body)?.wings) { if (it.paint) setPaint(r, k, it.paint); continue; } const id = it.any ? there(k, it.any) || resolve(k, { wings: ['angel wings', 'bat wings', 'butterfly wings'], tail: ['cat tail', 'fox tail', 'devil tail'], horns: ['small horns'] }[it.any] || [], R(k)) : it.id; if (id) { r[k] = [...new Set([...(r[k] || []), id])].slice(-4); if (it.paint) { if (r[k].length < 2 && r.paint) delete r.paint[`${k}:${id}`]; paintOne(r, k, id, it.paint, r[k].length > 1); } } }
  for (const it of W.lists.companion) { const id = it.any ? choose('companion', tags, R('companion' + (r.companions?.length || 0)), { not: (r.companions || []).map(c => c.id) }) : it.id; if (it.any && it.paint && r.companions?.length) { r.companions[0].color = it.paint.a; continue; } const same = (r.companions || []).find(c => c.id === id); if (same && (it.paint || it.at)) { if (it.paint?.a) same.color = it.paint.a; if (it.at) same.at = it.at; } else if (id) (r.companions ||= []).push({ id, ...(it.at ? { at: it.at } : {}), ...(it.paint?.a ? { color: it.paint.a } : {}) }); } if (r.companions) r.companions = r.companions.slice(-4);
  if (W.element) r.element = W.element; if (W.mood) { r.mood = W.mood.mood; r.brow = W.mood.brow; r.mouth = W.mood.mouth; } if (W.build && P) r.build = W.build; if (W.name) r.name = W.name; if (W.lettering != null) { r.lettering = W.lettering; r.letterHat = W.letterHat; } if (W.pattern) r.pattern = W.pattern;
  if (!P) for (const k of WORN) { delete r[k]; if (r.paint) delete r.paint[k]; } else { const h = PARTS.head.get(r.head); for (const k of ['hair', 'beard']) if (h?.[k] === false && !W.slots[k] && r.head !== old.head) delete r[k]; }
  if (P && !r.outfit) r.outfit = 'tshirt'; const c = r.colors; if (W.skin) c.skin = W.skin; if (W.made) { c.skin = W.made.ramp; setPaint(r, 'outfit', { a: W.made.ramp }); setPaint(r, 'hat', { a: W.made.ramp }); if (W.made.texture) r.pattern = W.made.texture; } if (W.hair) { c.hair = W.hair; if (r.paint?.hair) delete r.paint.hair; } if (W.legs) c.pants = W.legs; if (W.feet) { c.boots = W.feet; } if (W.gloves) setPaint(r, 'gloves', { a: W.gloves }); if (W.accent) c.d = W.accent; if (W.beard) setPaint(r, 'beard', { a: W.beard });
  if (W.iris) { const n = compose({ ...W, main: [], role: [], costume: [], slots: {}, lists: { back: [], deco: [], extra: [], hang: [], companion: [] } }, seed); c.iris = n.colors.iris; }
  if (P && r.head === 'human' && !r.hat && !r.hair && PARTS.hat.get(old.hat)?.cover === 'full' && !W.no.has('hair')) r.hair = choose('hair', tags, R('hair'), { only: everyday('hair', W, r), wild: 1 });
  const main = W.main.filter(isRamp); if (main.length) { c.a = main[0]; if (main[1]) c.b = main[1]; if (main[2]) c.d = main[2]; if (P) { if (r.paint?.outfit?.a || PARTS.outfit.get(r.outfit)?.ramp) setPaint(r, 'outfit', { a: main[0], ...(main[1] ? { b: main[1] } : {}) }); } else c.skin = main[0]; }
  { const q = roleOf(W); if (q) r.role = q; } r.line = lineOf(r, W); return r;
}
