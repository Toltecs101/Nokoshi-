// Reads a description and works out what was asked for: parse("a grumpy fox wizard with a red scarf") returns a wish, a list of
// everything that was understood, and the words that weren't. It decides nothing that wasn't said; compose.js does that.
import { PARTS } from '../parts/registry.js';
import { vocab, look, norm, singular, known, correct, plainForm, find, ALIAS } from './vocab.js';
import { EARLY } from '../parts/early/registry.js'; import { LIVING } from '../parts/living/registry.js';
import { FILL, COLORS, PEOPLE, MOODS } from './lexicon.js';
import { ROLES } from './roles.js';

/** What a color says about a person: "an old black man". */
const TONE = { black: 'deep', white: 'peach', leather: 'brown' };
/** "a rock climber" works with rock and isn't made of it. */
const TRADE = /^(climber|carver|worker|maker|blower|cutter|seller|collector|dealer|trader|artist|miner|digger|chopper|turner|dyer|smith|skater|fisher|merchant|vendor)$/;
const COUNT = 'one two three four five six seven eight nine ten eleven twelve'.split(' ');
const DET = new Set('a an the his her hers their theirs its it s my your our some this that these those'.split(' ')), NUM = { two: 2, twin: 2, dual: 2, three: 3, four: 4, couple: 2, pair: 2, several: 3, few: 3, many: 4, five: 4, six: 4, seven: 4, eight: 4, nine: 4, ten: 4, eleven: 4, twelve: 4, trio: 3, 2: 2, 3: 3, 4: 4, 5: 4 };
// Little phrases that say where the next thing goes. Longest first when matched; articles are already gone.
const NEXT = Object.entries({
  hold: 'holding, hugging, hugs, cuddling, petting, feeding, reads, reading, hold, carry, wield, swing, ride on, eat, drink, play, carrying, wielding, wields, holds, carries, armed with, swinging, brandishing, clutching, gripping, uses, using, fights with, fighting with, throws, throwing, playing, plays, eating, eats, drinking, drinks, waving, juggling, leaning on, in one hand, in hand is, grasping, equipped with, pushing, dragging, spinning, sipping, painting with, writing with, pulling, pulls, lifting, cooking, cooks, baking, bakes, stirring, serving',
  wear: 'wearing, wear, wears, dressed in, dressed all in, all in, clad in, sporting, rocking, wrapped in, in, puts on, covered by, draped in',
  costume: 'dressed as, dressed up as, disguised as, pretending to be, in costume of, cosplaying as, cosplaying, who thinks they are, who wants to be, wants to be, dreams of being, dreaming of being',
  companion: 'accompanied by, followed by, followed around by, with pet, and pet, has pet, pet, best friend is, whose best friend is, best friends with, friends with, travels with, walks with, together with, alongside, joined by, next to, beside, walking, riding, ride, rides, riding on, looking after, takes care of, raised by, chased by, talking to, companion is, sidekick is, and friend, with friend',
  aura: 'surrounded by, circled by, orbited by, encircled by, swarmed by, in swarm of, in cloud of, in middle of, standing in, floating around, flying around, swirling, trailing, leaving trail of, glowing with',
  element: 'shoots, shoot, breathe, cast, shooting, casting, casts, controls, controlling, commands, commanding, summons, summoning, breathes, breathing, with power of, with powers of, power over, powered by, attacks with, attacking with, spits, spitting, whose power is, power is, master of, god of, goddess of, mage of, wizard of, spirit of, fires, bends, bending, makes, blasting, explodes into, wields power of',
  made: 'made of, made out of, made from, built from, built of, built out of, carved from, carved out of, sculpted from, consisting of, composed of, formed of, whose body is, entirely of, out of',
  head: 'with head of, head of, head like, head is, whose head is, head shaped like, face of, head replaced by, head replaced with, instead of head is',
  hat: 'on head is, on head, hat shaped like, hat made of, hat like, hat that looks like, hat is, hat that is, wears on head, on top of head, on top of head is, balancing, balances', other: 'in other hand, in left hand, in off hand, other hand holds, other hand holding, and in other',
  back: 'on back is, on back', neck: 'around neck is, around neck', belt: 'on belt, on hip, at hip, hanging from belt, on waist', subject: 'who is, that is, he is, she is, they are, who is also, is also, also, is, hes, shes, theyre, whos, are, became, becomes, turned into, was, used to be, looks like, resembling, and half, half, part, mixed with, crossed with, combined with, meets, mix of, mixture of, mix between, blend of, hybrid of, cross between, crossbreed of, combination of', with: 'with, loves, likes, collects, collecting, sells, selling, keeps, keeping, hunts, hunting, catches, catching, steals, stealing, guards, guarding, protects, protecting, has, have, having, got, whose, featuring, add, adding, give, giving, gets, plus, includes, including', not: 'no, without, not, isnt, never, ditch, doesnt, didnt, doesnt wear, doesnt like to wear, not wear, doesnt have, does not have, dont have, has no, with no, hasnt got, hasnt, lacks, lacking, missing, minus, remove, delete, take off, take away, takes off, get rid of, lose, drop, instead of, except, lost, has lost, forgot, has forgotten', fear: 'afraid of, scared of, terrified of, frightened of', dislike: 'hates, hating, hate, allergic to, dislikes, cant stand, doesnt like',
}).flatMap(([k, l]) => l.split(',').map(p => ({ k, ws: norm(p).split(' ') }))).sort((a, b) => b.ws.length - a.ws.length);
// ... and those that move the thing that was just mentioned
const AFTER = Object.entries({ hat: 'on head, on top of head, on top, as hat, for hat, on hat, on helmet, on cap, on crown, balanced on head, sitting on head, perched on head, as headgear, on top of hat', head: 'for head, as head, instead of head, in place of head, where head should be', shoulder: 'on shoulder, on arm, perched on shoulder, sitting on shoulder', back: 'on back, strapped to back, over shoulder, on shoulders, slung over shoulder', neck: 'around neck, round neck, on neck', belt: 'on belt, on hip, at hip, at side, hanging from belt, at waist, around waist', other: 'in other hand, in left hand, in off hand, under arm, in other', hold: 'in hand, in right hand, in hands, in one hand, in paw, in mouth, in claws, as weapon', aura: 'around, around them, around him, around body, everywhere, swirling around, flying around, floating around, all around, circling', companion: 'by side, at feet, behind, following, following behind, as companion, as pet, for company, as sidekick, for pet, for sidekick, nearby', face: 'on face, over eyes, over mouth, on nose, over face, on cheek', pattern: 'on it, all over, all over it, on them, print, pattern, patterned, all over body', chest: 'on chest, on front, on front of shirt, on back of shirt, on belly' }).flatMap(([k, l]) => l.split(',').map(p => ({ k, ws: norm(p).split(' ') }))).sort((a, b) => b.ws.length - a.ws.length);
/** How well each kind of part suits what is being talked about. */
const FIT = {
  subject: { role: 9, body: 8.6, head: 8.8, people: 8, element: 3.4, companion: 2.4, hat: 1.2, prop: 1.4, outfit: 2, back: 1.6, extra: 1.6, beard: 2, hair: 2, neck: 1.4, near: 1, aura: 1, feet: 2, deco: .4, hang: .6 },
  wear: { hat: 6.1, outfit: 6.2, neck: 6, feet: 6, extra: 5.6, back: 5, deco: 3, hang: 3, hair: 3, beard: 3, near: 1.2, prop: 1, companion: .4, role: 2, aura: 1.5, element: 1 },
  hold: { prop: 8, near: 6.8, companion: 3.4, hang: 2.6, back: 1.6, element: 1.2 },
  with: { extra: 5.3, beard: 6, hair: 6, back: 5.2, companion: 5.6, prop: 5.5, near: 4.3, hat: 3.9, neck: 5.2, feet: 5, outfit: 4.4, deco: 3.2, aura: 3, hang: 4.2, element: 2.6, head: 1.6, body: 1, role: 1.2, people: 1 },
  companion: { companion: 10, body: 2, head: 1.5, role: 1.2, people: 1, hat: .6, prop: 2 },
  aura: { aura: 10, element: 6, companion: 4, back: 1 }, element: { element: 10, aura: 5, prop: 1.6, companion: 2 }, made: { element: 4, head: 3, outfit: 2, aura: 1 }, head: { head: 10, hat: 5, body: 1 },
  hat: { hat: 10, deco: 6, companion: 5, extra: 2 }, other: { near: 10, prop: 7, companion: 1 }, back: { back: 10, prop: 2, companion: 3 }, neck: { neck: 10, extra: 2, companion: 4 }, belt: { hang: 10, near: 2, prop: 2 }, shoulder: { companion: 10, back: 4 }, face: { extra: 10, beard: 6, companion: 1 },
  costume: { role: 10, hat: 8, body: 1, head: 2, outfit: 9 }, of: { element: 9, aura: 5, companion: 6, body: 2, head: 1, prop: 3, hat: 2, role: 1 }, color: {},
};
/** A word for a part of the body means the body, whatever else goes by that name: "red eyes" are not an aura of eyes. These kinds may still have a say. */
const OWN = { eyes: ['extra'], horns: ['hat', 'deco'], wings: [], tail: [], skin: [], ears: ['hat', 'extra'], nose: ['extra'], mouth: ['extra'], gloves: [], hat: ['hat'], hair: ['hair'] };
/** Prints that things can be covered in. */
const PRINTS = { star: 'stars', heart: 'hearts', flower: 'flowers', moon: 'moons', skull: 'skulls', leaf: 'leafs', bone: 'bones', fish: 'fishs', eye: 'eyes', paw: 'paws', lightning: 'bolts', bolt: 'bolts', diamond: 'diamonds', drop: 'drops', music: 'notes', note: 'notes', cow: 'cow', tiger: 'tiger', leopard: 'leopard', zebra: 'tiger' };
/** What a new thing is called when it comes after "make him": these words change what is there instead of naming something. */
const DESCRIBES = ['color', 'material', 'pattern', 'mood', 'build', 'theme', 'skin', 'haircolor', 'bald'];
/** In a change, words that only say that something should change. */
const VERBS = /^(change|make|turn|paint|color|colour|dye|recolor|recolour|put|set|let|swap|replace|switch|now|please|have|move)$/;
const LISTS = new Set(['back', 'deco', 'extra', 'hang', 'companion']);
/** An empty wish. */
let OTHER = null; /** Words that only the other looks know (words/looks.js). They are not misspelled. */
const others = () => OTHER ||= new Set([...Object.values(EARLY), ...Object.values(LIVING)].flatMap(m => [...m.values()].flatMap(p => p.words.flatMap(w => w.split(' ')))));
export const wish = () => ({ species: null, extraSpecies: [], role: [], costume: [], who: {}, people: false, build: null, slots: {}, lists: { back: [], deco: [], extra: [], hang: [], companion: [] }, no: new Set(), drop: [], main: [], skin: null, hair: null, iris: null, brows: null, legs: null, gloves: null, feet: null, pattern: null, hatPattern: null, mood: null, tags: {}, lettering: null, letterHat: false, name: null, made: null, element: null, plain: false, rich: false, creature: false, upright: false, hybrid: false });

const TITLES = { Sir: { m: 1 }, Lord: { m: 1 }, Mr: { m: 1 }, Mister: { m: 1 }, Lady: { f: 1 }, Dame: { f: 1 }, Mrs: { f: 1 }, Miss: { f: 1 }, Ms: { f: 1 }, King: 0, Queen: 0, Prince: 0, Princess: 0, Captain: 0, Professor: 0, Doctor: 0, Dr: 0 };
/** A name to begin with: "Luna, a moon witch", "Sir Barkalot the corgi knight", "my friend Dave". Not "Robot, a big one": that is a robot. */
function firstName(text) {
  const [, intro = '', whole, next] = text.match(/^\s*((?:[Mm]y|[Oo]ur) friend |[Mm]eet |[Tt]his is )?((?:[A-Z\u00c0-\u00de][\w\u00c0-\u024f'’-]*\.? ?){1,4})(,\s*(?:an?|the|who)\s|(?:the|who|with|has|is|in|wearing|holding)\s|[.!]?\s*$)/) || []; if (!whole) return null;
  const ws = whole.trim().split(' '), title = ws[0].replace('.', ''), titled = title in TITLES && ws.length > 1, own = (titled ? ws.slice(1) : ws).map(w => ({ w: norm(w) })), comma = next[0] === ',', after = /^(the|who)/.test(next), is = (list, i, f) => look(list, i)?.senses.some(f), who = s => ['role', 'people'].includes(s.t) || s.kind === 'head' || s.kind === 'body';
  const small = own.some(w => FILL.has(w.w) || NUM[w.w] || DET.has(w.w)), pet = own.length === 1 && /[^s]s$/.test(own[0].w), means = own.some((w, i) => look(own, i)), clause = norm(text.slice(text.indexOf(whole) + whole.length).split(/,(?!\s*an?\s)|[.;!?]| with /)[0]).split(' ').map(w => ({ w }));
  // a word that means something is only a name when the rest says who it is: "Rose the witch", "Luna, a moon witch"
  if (small || !(titled || intro || comma || after) || (means && !(after || (titled && (pet || comma)) || (comma && clause.some((_, i) => is(clause, i, who)) && !is(own, 0, s => s.t === 'role')))) || (!pet && look(ws.map(w => ({ w: norm(w) })), 0)?.n === ws.length && ws.length > 1)) return null;
  const rest = text.slice(text.indexOf(whole) + whole.length).replace(/^\s*,/, ''), job = titled && (TITLES[title] === 0 ? title.replace(/^Dr$/, 'doctor').toLowerCase() : title === 'Sir' && !/^\s*the\b|^\s*an?\b/.test(rest) ? 'knight' : '');
  return { name: whole.trim().slice(0, 24), rest: `${job || (/^(,|the|who)/.test(next) ? '' : 'somebody')} ${rest}`, who: (titled && TITLES[title]) || {} };
}
export function tokens(text) {
  const out = [], pron = {}; let name = null, stop = false;
  text = text.replace(/\bw\/\s?o\b/gi, 'without').replace(/\bw\/(?=\s|\w)/gi, 'with ').replace(/\s&\s/g, ' and ').replace(/\s['’]?n['’]?\s(?!roll)/g, ' and ').replace(/\bw\s/g, 'with ');
  { const f = firstName(text); if (f) { name = f.name; text = f.rest; Object.assign(pron, f.who); } }
  const src = text.replace(/[“”«»]/g, '"').replace(/\b(can|won|does|is|has|was|did|do)n['’]t\b/gi, '$1nt').replace(/(\w)['’]s\b/g, "$1's"), re = /"([^"]{1,24})"|([A-Za-z0-9\u00c0-\u024f'’]+)|([.,;:!?()\/\n]+)/g;
  for (let m; (m = re.exec(src));) { if (m[1] != null) out.push({ w: norm(m[1]), raw: m[1], quote: true, stop }); else if (m[3]) { stop = true; continue; } else { const w = norm(m[2]); if (!w) continue; out.push({ w, raw: m[2], stop, end: src.slice(m.index + m[2].length)[0] }); } stop = false; }
  // names: "named Bob", "called Old Tom"
  for (let i = 0; i < out.length - 1; i++) if (/^(named|called)$/.test(out[i].w) || (out[i].w === 'name' && out[i + 1]?.w === 'is')) { const j = out[i].w === 'name' ? i + 2 : i + 1; let n = 0; while (n < 3 && out[j + n] && !out[j + n].stop && (n === 0 || /^[A-Z]/.test(out[j + n].raw))) n++; if (n) { name = out.slice(j, j + n).map(t => t.raw).join(' ').slice(0, 24); out.splice(i, j - i + n); } break; }
  // foxgirl -> fox girl, catman -> cat man
  for (let i = 0; i < out.length; i++) { const t = out[i], m = !t.quote && !known(t.w) && t.w.match(/^([a-z]{3,})(boy|girl|man|woman|person|kid|folk|lady|guy|born|kin|hat|head|headed|faced|wizard|bot)$/); if (m && known(m[1])) out.splice(i, 1, { ...t, w: m[1] }, { w: { headed: 'headed', faced: 'headed', born: 'person', kin: 'person', folk: 'person', bot: 'robot' }[m[2]] || m[2], raw: m[2] }); }
  const T = []; let det = false; for (const t of out) { if (!t.quote && DET.has(t.w) && !(out[out.indexOf(t) - 1]?.w === 'letter')) { det = /^(a|an|some)$/.test(t.w) ? 'new' : 'old'; if (/^hers?$/.test(t.w)) pron.f = 1; if (t.w === 'his') pron.m = 1; if (t.stop) stop = true; continue; } T.push({ ...t, det, stop: t.stop || stop }); det = false; stop = false; }
  for (const t of T) { if (t.w === 'she') pron.f = 1; if (t.w === 'he') pron.m = 1; }
  return { T, name, pron };
}
const LINKS = [...new Set([...NEXT, ...AFTER].flatMap(p => p.ws).filter(w => w.length > 4))], WISHES = /^(please|gonna|wanna)$/;
const at = (T, i, list) => list.find(p => p.ws.every((w, j) => T[i + j] && !T[i + j].quote && (T[i + j].w === w || singular(T[i + j].w) === w) && !(j && T[i + j].stop)));

/** have: the recipe that a change is about. Then "the cat" is the cat that is already there, and a new noun is something to add. */
export function parse(text, have = null) {
  const { T, name, pron } = tokens(String(text || '').slice(0, 1200)), W = wish(), heard = [], unknown = [], fixed = []; W.name = name; if (name) heard.push({ text: name, slot: 'name', label: `name: ${name}` });
  // spelling
  for (const t of T) if (!t.quote && !others().has(t.w) && (!known(t.w) || (ALIAS[t.w] && !vocab().has(t.w))) && !FILL.has(t.w) && !NEXT.some(p => p.ws.includes(t.w)) && !AFTER.some(p => p.ws.includes(t.w)) && !NUM[t.w] && !/^\d+$/.test(t.w)) { const p = ALIAS[t.w] || plainForm(t.w); if (p) { t.w = p; continue; } if (WISHES.test(t.w)) continue; const c = correct(t.w, LINKS); if (c) { t.typed = t.w; t.w = c; } }
  T.forEach((t, i) => { if (!t.typed) return; let ok = LINKS.includes(t.w) || FILL.has(t.w); for (let j = Math.max(0, i - 5); j <= i && !ok; j++) ok = (look(T, j)?.n || 0) > i - j; if (ok) fixed.push([t.typed, t.w]); else t.w = t.typed; }); // a word that only means something inside a longer name is left as it was typed
  const start = have ? 'with' : 'subject', fresher = have && /\b(new|another|different|other|change|random|swap|replace)\b/i.test(text), mixed = i => T.slice(i, i + 4).some(t => /^(hybrid|mix|mixture|crossbreed|cross|mashup)$/.test(t.w));
  let ctx = start, neg = false, negDet = false, notEnd = -1, last = null, end = -1, mods = fresh(), many = 1, i = 0, base = start;
  function fresh() { return { colors: [], pattern: null, mat: null, texture: null, element: null, words: [] }; }
  const say = (n, slot, label, more = {}) => { const h = { text: T.slice(Math.max(0, i - (mods.words.length ? mods.from ?? 0 : 0)), i + n).map(t => t.raw).join(' '), slot, label, ...more }; heard.push(h); return h; };
  const missing = (n, word) => { if (!unknown.some(u => u.word === word)) unknown.push({ word, ctx }); mods = fresh(); many = 1; last = null; void n; return true; };
  const label = (kind, id) => PARTS[kind].get(id).label, isNoun = s => s.t === 'part' || s.t === 'role' || s.t === 'people' || s.t === 'place';
  const paint = (slot, m = mods) => { const p = {}; const cs = [...m.colors]; if (m.mat && !cs.length) cs.push(m.mat); ['a', 'b', 'd'].forEach((k, j) => { if (cs[j]) p[k] = cs[j]; }); return Object.keys(p).length ? p : null; };
  const tag = (tags, w = 1) => { for (const t of tags || []) W.tags[t] = (W.tags[t] || 0) + w; };
  /** Put a part in its slot, with whatever adjectives came before it. */
  const place = (s, n, where) => {
    if (!where && !neg && (ctx === 'with' || ctx === 'hold')) { // in the hand if it fits there; a shield belongs on the arm, a helmet on the head
      if (s.kind === 'companion' && !W.slots.prop && !s.mine) { const o = find('prop', s.phrase); if (o) return place({ ...s, kind: 'prop', id: o }, n); }
      if (s.kind === 'back' && !W.slots.near && !s.mine && /shield/.test(s.phrase)) { const o = find('near', s.phrase); if (o) return place({ ...s, kind: 'near', id: o }, n); }
    }
    const kind = s.kind, p = paint(kind), item = { id: s.id }; if (points()) item.word = s.phrase; if (s.mine) item.mine = true; if (p) item.paint = p; if (mods.pattern) item.pattern = mods.pattern;
    if (neg && !have && /^(shirt|top|t shirt|tshirt)$/.test(s.phrase) && !W.who.f && W.build !== 'child' && W.who.build !== 'child' && find('outfit', 'shirtless')) { W.slots.outfit = { id: find('outfit', 'shirtless') }; say(n, 'outfit', 'no shirt'); many = 1; mods = fresh(); last = { kind: 'gone' }; return true; }
    if (neg) { W.drop.push({ kind, id: s.id }); if (!LISTS.has(kind)) W.no.add(kind); say(n, kind, `no ${label(kind, s.id)}`, { no: true }); many = 1; mods = fresh(); last = { kind: 'gone' }; return true; }
    if (mods.element && !p) item.element = mods.element; if (mods.element && !W.element) W.element = mods.element;
    if (kind === 'companion') { if (where) item.at = where; if (last?.kind === 'companion' && !have && i === end && !T[i].stop && !T[i].det) { const o = W.lists.companion.pop(), h = heard.pop(); mods.from = h ? 1 : 0; if (!item.paint) { const c = COLORS[h?.text] || PARTS.head.get(o.id)?.skin; if (c) item.paint = { a: c }; } } if (ctx === 'hold') W.no.add('prop'); const lots = many > 1 ? many : s.plural || singular(s.phrase.split(' ').at(-1)) !== s.phrase.split(' ').at(-1) ? (/bee|butterfl|firefl|bird|rat|mice|star|fish/.test(s.phrase) ? 3 : 2) : 1, c = Math.min(4 - W.lists.companion.length, have && s.mine ? 1 : lots); for (let j = 0; j < c; j++) W.lists.companion.push({ ...item }); say(n, kind, (c > 1 ? `${c} × ` : '') + label(kind, s.id)); return done({ kind, item: W.lists.companion.at(-1) }); }
    if (LISTS.has(kind)) { if (!W.lists[kind].some(o => o.id === s.id)) W.lists[kind].push(item); say(n, kind, label(kind, s.id)); return done({ kind, item }); }
    if (kind === 'element') { if (ctx === 'made' && PARTS.element.get(s.id).ramp && !W.made) W.made = { ramp: PARTS.element.get(s.id).ramp }; W.element = s.id; say(n, kind, `power: ${label(kind, s.id)}`); return done({ kind, item }); }
    if (W.slots[kind]) { // two of the same: the second hand, or something for the hat
      const same = find(kind === 'prop' ? 'near' : kind === 'hat' ? 'deco' : kind, s.phrase); if (kind === 'prop' && !W.slots.near) { if (same) { W.slots.near = { ...item, id: same }; say(n, 'near', label('near', same)); return done({ kind: 'near', item: W.slots.near }); } } else if (kind === 'hat' && same) { W.lists.deco.push({ ...item, id: same }); say(n, 'deco', label('deco', same)); return done({ kind: 'deco', item }); }
      say(n, kind, `${label(kind, s.id)} (only one ${kind === 'prop' ? 'hand is free' : kind}, so the first one stays)`, { skipped: true }); return done(null);
    }
    if (kind === 'prop' && many > 1 && !W.slots.near && PARTS.near.has('second-' + s.id)) W.slots.near = { ...item, id: 'second-' + s.id };
    W.slots[kind] = item; tag(PARTS[kind].get(s.id).tags, .5); say(n, kind, label(kind, s.id)); return done({ kind, item });
  };
  const done = l => { last = l; if (l) l.fresh = true; mods = fresh(); many = 1; return true; };
  const bestOf = (senses, c) => { let b = null, bs = 0; for (const s of senses) { const k = s.t === 'part' ? s.kind : s.t, f = (FIT[c] || FIT.with)[k]; if (!f) continue; const taken = !LISTS.has(k) && W.slots[k] && !neg ? 2.5 : 0, v = f + s.w * 1.6 - taken; if (v > bs) { bs = v; b = s; } } return b && { ...b, score: bs }; };
  const species = (senses, n, phrase) => { const g = k => senses.filter(s => s.t === 'part' && s.kind === k).sort((a, b) => b.w - a.w)[0]?.id || null, sp = { head: g('head'), body: g('body'), hat: g('hat'), outfit: g('outfit'), companion: g('companion'), word: phrase }; if (sp.head === 'human') { const w = PEOPLE[phrase]; W.people = true; if (w) { Object.assign(W.who, w); if (w.build && !W.build) W.build = w.build; tag(w.tags, 1); if (mods.colors.length) W.main.push(...mods.colors); if (mods.mat) W.made ||= { ramp: mods.mat, texture: mods.texture }; say(n, 'who', phrase); } return done({ kind: 'people', item: {} }); } if (neg) { neg = false; return done(null); }
    // "a pumpkin dragon", "a robot dog": the last noun is the thing and the one before says what kind. Not in "a cat dog hybrid"
    if (W.species && i === end && !T[i].stop && !T[i].det && !W.hybrid && !mixed(i)) { const o = W.species, c = PARTS[o.head ? 'head' : 'body'].get(o.head || o.body)?.skin; W.species = sp; if (sp.head && o.word !== phrase) W.extraSpecies.unshift(o); else W.skin ||= c; if (o.element) W.element ||= o.element; tag(PARTS[sp.head ? 'head' : 'body'].get(sp.head || sp.body).tags); say(n, 'species', phrase); return done({ kind: 'species', item: {} }); }
    if (!W.species) { W.species = sp; sp.element = g('element'); { const c = COLORS[phrase.split(' ')[0]]; if (!mods.colors.length && phrase.includes(' ') && c && c !== 'red') W.skin ||= c; } if (mods.colors.length) { W.skin = mods.colors[0]; if (mods.colors[1]) W.main.push(...mods.colors.slice(1)); } if (mods.mat) { W.skin = mods.mat; W.pattern ||= mods.texture; } if (mods.pattern) W.pattern = mods.pattern; if (mods.element) W.element ||= mods.element; } else W.extraSpecies.push(sp); tag(PARTS[sp.head ? 'head' : 'body'].get(sp.head || sp.body).tags); say(n, 'species', phrase); return done({ kind: 'species', item: {} }); };
  const role = (s, n) => { const R = ROLES[s.id]; if (neg) return done(null); W.role.push(s.id); tag(R.tags, 1); if (mods.colors.length) W.main.push(...mods.colors); if (mods.mat) W.made ||= { ramp: mods.mat, texture: mods.texture }; if (mods.pattern) W.pattern = mods.pattern; if (mods.element) W.element ||= mods.element; const f = PEOPLE_F.test(s.phrase || '') ? { f: 1 } : PEOPLE_M.test(s.phrase || '') ? { m: 1 } : null; if (f) Object.assign(W.who, f); say(n, 'role', s.phrase || R.id); return done({ kind: 'role', item: {} }); };
  /** Colours and patterns that come after their noun: "a hat with blue stripes", "her hair is green". */
  const bind = () => {
    if (!mods.colors.length && !mods.mat && !mods.pattern) return false; if (last?.kind === 'gone') { mods = fresh(); return true; } if (['hold', 'companion', 'aura', 'other', 'hat'].includes(ctx) && !last?.fresh) { const w = heard.pop(); if (w) unknown.push({ word: w.label, ctx }); mods = fresh(); return true; } const cs = [...mods.colors, ...(mods.mat ? [mods.mat] : [])];
    if (ctx === 'made') { W.made = { ramp: mods.mat || cs[0], texture: mods.texture || mods.pattern }; mods = fresh(); return true; }
    if (!last || ['role', 'species', 'people', 'outfit'].includes(last.kind) || ctx === 'wear') { if (last?.kind === 'outfit') { const p = (W.slots.outfit.paint ||= {}); if (mods.pattern) W.slots.outfit.pattern = mods.pattern; cs.forEach((c, j) => { p[mods.pattern ? 'b' : ['a', 'b', 'd'].filter(k => !p[k])[j] || 'd'] = c; }); } else if (last?.kind === 'species' && ctx !== 'wear') { if (mods.pattern) { W.pattern = mods.pattern; if (cs[0]) W.patternColor = cs[0]; } else W.skin ||= cs[0]; } else { if (mods.pattern) { W.pattern = mods.pattern; if (cs[0] && ctx === 'with') { W.patternColor = cs[0]; cs.length = 0; } } if (cs.length) W.main.push(...cs); } }
    else if (last.set) last.set(cs, { ...mods, after: true }); else { const p = (last.item.paint ||= {}); if (mods.pattern) { last.item.pattern = mods.pattern; if (cs[0]) p.b = cs[0]; } else cs.forEach((c, j) => { const k = ['a', 'b', 'd'].filter(x => !p[x])[0]; if (k) p[k] = c; void j; }); if (!Object.keys(p).length) delete last.item.paint; }
    mods = fresh(); return true;
  };
  const PLACE = {
    eyes: cs => { W.iris = cs[0] || W.iris; }, hair: cs => { W.hair = cs[0] || W.hair; if (cs[1]) W.hair2 = cs[1]; }, skin: (cs, m) => { if (m?.pattern) { W.pattern = m.pattern; } else W.skin = cs[0] || W.skin; }, legs: cs => { W.legs = cs[0]; }, gloves: cs => { W.gloves = cs[0] || 'leather'; }, feet: cs => { W.feet = cs[0]; }, brows: cs => { W.brows = cs[0]; }, face: (cs, m) => { if (cs[0]) W.skin = cs[0]; void m; }, belt: cs => { W.accent = cs[0]; }, stripes: cs => { W.accent = cs[0]; }, outfit: (cs, m) => { if (m?.pattern) W.pattern = m.pattern; W.main.push(...cs); }, wings: (cs, m, it) => { if (it && cs[0]) it.paint = { a: cs[0], ...(cs[1] ? { b: cs[1] } : {}) }; }, tail: (cs, m, it) => { if (it && cs[0]) it.paint = { a: cs[0] }; }, horns: (cs, m, it) => { if (it && cs[0]) it.paint = { a: cs[0] }; }, ears: () => {}, nose: () => {}, mouth: () => {}, hat: (cs, m, it) => { if (m?.after && m.pattern && cs[0]) it.paint = { ...(it.paint || {}), b: cs[0] }; else if (cs[0]) it.paint = { ...(it.paint || {}), ...Object.fromEntries(cs.slice(0, 3).map((c, j) => ['abd'[j], c])) }; if (m?.pattern) it.pattern = m.pattern; }, back: () => {}, prop: () => {}, companion: () => {}, extra: () => {}, beard: cs => { W.beard = cs[0]; },
  };
  while (i < T.length) {
    const t = T[i];
    if (t.quote) { W.lettering = t.raw.toUpperCase().replace(/[^A-Z0-9 !?]/g, '').slice(0, 4); W.letterHat = last?.kind === 'hat'; heard.push({ text: `"${t.raw}"`, slot: 'lettering', label: `it says ${W.lettering}` }); i++; skipPlace(); continue; }
    if (have && VERBS.test(t.w) && (!i || t.stop || /^(and|then|please|to)$/.test(T[i - 1].w)) && T[i + 1]) { if (i && t.stop) { bind(); neg = false; } if (i && !(T[i + 1].w === 'them' && ['wings', 'tail', 'back', 'feet', 'extra', 'horns', 'companion'].includes(last?.kind))) { last = null; ctx = base; } T[i + 1].stop = false; i++; continue; }
    if (t.stop && i) { bind(); mods = fresh(); neg = false; if (ctx !== 'wear' && ctx !== 'hold' && ctx !== 'companion' && ctx !== 'with') ctx = base; }
    if (/^(and|but|or|nor|then)$/.test(t.w)) {
      const nx = T[i + 1], l = nx && look(T, i + 1); // "no hat and a scarf" stops the no, "no hat and gloves" and "no hat or a scarf" don't
      if (t.w === 'but' || (neg && t.w === 'and' && nx && ((nx.det === 'new' && (negDet !== 'new' || !l || !l.senses.some(isNoun))) || /^(long|short|curly|straight|big|huge|tiny|messy)$/.test(nx.w) || (l && !l.senses.some(isNoun) && l.senses.some(s => ['color', 'material', 'pattern', 'build'].includes(s.t))) || (l?.senses.some(s => s.t === 'color') && look(T, i + 1 + l.n)?.senses.some(isNoun))))) { neg = false; if (ctx === 'with' && nx?.w === 'is') ctx = 'color'; }
      if (nx && !mods.colors.length) { if (ctx === 'subject' && W.species && W.hybrid && !W.extraSpecies.length) ; else if (ctx === 'subject' && (W.role.length || W.species || last?.kind === 'people') && nx.det) ctx = 'companion'; else if (ctx === 'element' || ctx === 'made' || ctx === 'of') ctx = 'with'; } i++; continue; }
    if (t.w === 'about' && last?.kind === 'prop') { let j = i + 1; while (T[j] && !T[j].stop && !/^(and|with|who|in|wearing|holding)$/.test(T[j].w)) j++; const label = T.slice(i, j).map(o => o.raw).join(' '); heard.push({ text: label, slot: 'prop', label: `${label} (not drawn)`, skipped: true }); i = j; continue; }
    if (t.w === 'of' && last && (last.kind === 'role' || last.kind === 'species')) { ctx = 'of'; i++; continue; }
    if (/^(hybrid|crossbreed|mashup)$/.test(t.w)) { W.hybrid = true; i++; continue; }
    if ((NUM[t.w] || /^(one|1)$/.test(t.w)) && !((look(T, i)?.n || 0) > 1)) { // more or fewer arms than the drawing has
      const b = T[i + 1] && !T[i + 1].stop && singular(T[i + 1].w).replace(/^(arm|leg|eye|head|ear|tail)(ged|ed|d)$/, '$1'), usual = { arm: 2, leg: 2, eye: 2, head: 1, foot: 2, hand: 2, ear: 2, tail: 1, tentacle: 8 }[b], num = /^(one|1)$/.test(t.w) ? 1 : COUNT.indexOf(t.w) + 1 || +t.w || NUM[t.w];
      if (usual && num !== usual && !neg && !/^(over|on|around|covering|behind|with a patch on)$/.test(T[i - 1]?.w) && !(num === 8 || (num === 6 && W.species) || (num === 4 && W.species && b !== 'arm') || (num === 1 && /cyclops/.test(W.species?.head)) || (b === 'tail' && num > 1))) { missing(2, `${t.raw} ${T[i + 1].raw}`.toLowerCase()); i += 2; continue; }
      if (/^(arm|leg|head|hand|foot|tentacle)$/.test(b)) { i += 2; continue; }
    }
    if (NUM[t.w]) { many = NUM[t.w]; i++; if (T[i]?.w === 'of') i++; continue; }
    if (/^(write|writing|put)$/.test(t.w) && T[i + 1]?.raw && (T[i + 1].quote || /^[A-Z0-9!]{2,}$/.test(T[i + 1].raw))) { T[i + 1].quote = true; i++; continue; }
    if (/^(number|letter|word|words|text|says|reads|saying|reading)$/.test(t.w) && T[i + 1] && !T[i + 1].quote && !T[i + 1].stop && ((!known(T[i + 1].w) && !FILL.has(T[i + 1].w)) || t.w === 'letter' || (/^[A-Z0-9!]{2,}$/.test(T[i + 1].raw) && T[i + 1].raw !== t.raw.toUpperCase()) || (/^(says|saying)$/.test(t.w) && (!T[i + 2] || T[i + 2].stop)))) { W.lettering = T[i + 1].raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); W.letterHat = last?.kind === 'hat'; heard.push({ text: `${t.raw} ${T[i + 1].raw}`, slot: 'lettering', label: `it says ${W.lettering}` }); i += 2; skipPlace(); continue; }
    // where the thing just mentioned goes
    const af = last && !mods.colors.length && at(T, i, AFTER); if (af && !(af.ws.length === 1 && !/^(print|pattern|patterned|everywhere|nearby)$/.test(af.ws[0]) && look(T, i + 1)?.senses.some(isNoun))) { if (move(af.k)) { i += af.ws.length; continue; } }
    // "a walking cactus", "a fire breathing dragon": how the thing is, not what is beside it
    if (ctx === 'subject' && T[i + 1] && !T[i + 1].stop && !T[i + 1].det && ((t.w === 'walking' && !last) || (t.w === 'breathing' && last?.kind === 'element')) && nextNoun(i + 1)) { last = null; i++; continue; }
    let lk = look(T, i), nx = at(T, i, NEXT); if (nx && /^(lost|forgot|forgotten)$/.test(nx.ws.at(-1)) && T[i + nx.ws.length]?.det !== 'old') nx = null; // "lost his hat", not "a lost dog"
    // "a dragon made of ice": the stuff colors the creature. Only a person needs clothes that look like it.
    if (lk && nx?.k === 'made' && lk.n > nx.ws.length) { const o = lk.senses.find(s => s.kind === 'outfit'); if (o && !W.species && !W.slots.outfit && !neg) W.slots.outfit = { id: o.id }; lk = null; }
    // "an orange cat" is an animal here, even though a small one of that name can sit on a hat
    if (nx && lk?.n > 1 && T[i + 1]?.quote) lk = null;
    // "black wings" are wings that are black, whatever is called a black wing
    if (lk?.n === 2 && lk.senses.every(s => s.plural) && look(T, i, 1)?.senses.some(s => s.t === 'color') && look(T, i + 1, 1)?.senses.some(s => s.t === 'place')) lk = look(T, i, 1);
    if (/^(flying|winged)$/.test(t.w) && ctx === 'subject' && !W.species && nextNoun(i + 1)?.some(s => ['head', 'body'].includes(s.kind) || s.t === 'role') && !lk?.senses.some(s => ['head', 'body'].includes(s.kind))) { W.lists.back.push({ any: 'wings' }); heard.push({ text: t.raw, slot: 'wings', label: 'wings' }); i++; continue; }
    if (T[i + 1]?.quote && /^(says|reads|saying|reading|word|words|text|letters)$/.test(t.w)) { i++; continue; }
    if (lk && lk.n > 1 && ctx === 'subject' && !W.species && !W.role.length && lk.senses.every(s => s.t === 'part' && !['head', 'body'].includes(s.kind))) { const rest = look(T, i + lk.n - 1, 1); if (rest?.senses.some(s => ['head', 'body'].includes(s.kind) || s.t === 'role')) lk = look(T, i, lk.n - 1); }
    if (nx && (!lk || nx.ws.length >= lk.n || (nx.ws.length === 1 && lk.senses.every(s => s.t === 'theme')))) {
      if (/^(half|mix|mixture|mixed|cross|crossed|blend|hybrid|combination|combined|crossbreed)$/.test(nx.ws.find(w => w !== 'and'))) W.hybrid = true;
      if (nx.k === 'fear' || nx.k === 'dislike') { // what somebody is afraid of or can't stand isn't there
        bind(); if (nx.k === 'fear') W.mood ||= MOODS.scared; let j = i + nx.ws.length; while (T[j] && !T[j].stop && !/^(and|but|with|who|in|wearing|holding)$/.test(T[j].w)) j++; heard.push({ text: T.slice(i, j).map(t => t.raw).join(' '), slot: 'mood', label: T.slice(i, j).map(t => t.raw).join(' ') }); if (nx.k === 'dislike') Object.assign(heard.at(-1), { skipped: true, label: `${heard.at(-1).label} (not drawn)` }); i = j; mods = fresh(); neg = false; continue; }
      if (nx.k === 'not') { bind(); neg = true; ctx = 'with'; notEnd = i + nx.ws.length; negDet = T[notEnd]?.det; } else { const cmod = mods.colors.length || mods.mat || mods.pattern; if (cmod) bind(); if (neg && notEnd === i) { notEnd = i + nx.ws.length; negDet = T[notEnd]?.det; } else neg = false; ctx = nx.k; if (last) last.fresh = false; if (nx.k === 'subject' && (last?.set || (last && !['role', 'species', 'people'].includes(last.kind)))) { ctx = 'color'; } }
      i += nx.ws.length; continue;
    }
    // "long red hair": an adjective that belongs to the noun after the colour
    if (!lk || lk.n === 1) { let j = i + 1; const cs = []; while (T[j] && !T[j].stop) { const c = look(T, j, 2); const s = c?.senses.find(s => s.t === 'color'); if (s) { cs.push(s.ramp); j += c.n; } else if (T[j].w === 'and' && cs.length) j++; else break; } if (cs.length && T[j] && !T[j].stop) for (let n = 3; n > 0; n--) { const w = [T[i], ...T.slice(j, j + n)]; if (w.length < n + 1) continue; const l2 = look(w.map((x, k) => ({ w: x.w, stop: k > 0 && x.stop })), 0, n + 1); if (l2 && l2.n === n + 1 && !(ctx === 'subject' && !W.species && !W.role.length && l2.senses.every(s => s.kind === 'companion') && look(T, j)?.senses.some(s => ['head', 'body'].includes(s.kind) || s.t === 'role'))) { const sk = cs.length === 1 && l2.senses.some(s => s.t === 'people') && TONE[cs[0]]; if (sk) { W.skin ||= sk; heard.push({ text: T[i + 1].raw, slot: 'skin', label: `${T[i + 1].w} skin` }); } else mods.colors.push(...cs); const s = pick(l2, j + n - i); if (s) { i = j + n; break; } if (!sk) mods.colors.splice(-cs.length); } } if (last && last._at === j) { delete last._at; continue; } if (i >= j) continue; }
    if (!lk) { if (!FILL.has(t.w) && !/^(talking|fresh|brand|ok|okay|hey|instead|alive)$/.test(t.w) && !/^\d+$/.test(t.w)) { if (!unknown.some(u => u.word === t.w)) unknown.push({ word: t.w, ctx }); if (ctx !== 'subject') { last = { kind: 'gone' }; mods = fresh(); } } i++; continue; }
    const was = last; if (pick(lk, lk.n)) { i += lk.n + (extra || 0); extra = 0; if (last !== was) end = i; continue; }
    if (!lk.senses.length || (!FILL.has(lk.phrase) && !unknown.some(u => u.word === lk.phrase))) unknown.push({ word: lk.phrase, ctx }); i += lk.n;
  }
  bind();
  // "his" and "her" say who it is about, unless both turn up or it is an animal
  if (!have && !W.who.f && !W.who.m && !W.species && !(pron.f && pron.m)) Object.assign(W.who, pron);
  // only named, not changed: that companion is there already
  W.lists.companion = W.lists.companion.filter(o => !o.mine || o.paint || o.at); for (const o of [...Object.values(W.slots), ...Object.values(W.lists).flat()]) delete o.mine;
  W.missed = unknown.map(u => u.word);
  return { wish: W, heard, unknown: unknown.map(u => u.word), missed: unknown, fixed };

  // ---- the meanings of one phrase
  var extra;
  function pick(lk, n) {
    let S = lk.senses; const early = ctx === 'subject' && !W.species && !W.role.length;
    if (S.some(s => s.t === 'without')) { W.no.add('hat'); heard.push({ text: lk.phrase, slot: 'hat', label: 'no hat', no: true }); return true; }
    if (S.some(s => s.t === 'fine')) return true;
    { const spot = S.find(s => s.t === 'place' && OWN[s.id]); if (spot && (spot.w >= 0 || spot.plural) && !early && !['aura', 'hold', 'other', 'costume', 'head'].includes(ctx) && !(spot.id === 'gloves' && !/s$/.test(lk.phrase)) && !(spot.id === 'skin' && last?.kind === 'outfit')) { const k = OWN[spot.id], one = S.filter(s => s.t !== 'part' || (k.includes(s.kind) && s.w > .2)); S = one.filter(s => s === spot || s.t === 'part' || (spot.id !== 'skin' && s.t !== 'pattern')); } }
    if (ctx === 'aura' && !neg && S.some(s => s.t === 'place' && s.id === 'eyes') && !S.some(s => s.kind === 'aura') && find('aura', 'eyes in the dark')) return place({ kind: 'aura', id: find('aura', 'eyes in the dark'), phrase: lk.phrase }, n);
    // a hoodie is something to wear before it is a hood to fold down
    if (S.some(s => s.kind === 'outfit' && S.some(o => o.kind === 'neck' && o.w < s.w))) S = S.filter(s => s.kind !== 'neck');
    if (points()) S = mine(S, lk);
    // a doctor's mask is a surgical one, a footballer's shirt is the kit
    if (W.role.length && !neg && !have) for (const s of S.slice()) if (s.kind === 'extra' || (s.kind === 'outfit' && /^(shirt|top)$/.test(lk.phrase))) { const o = ROLES[W.role.at(-1)].slots[s.kind]?.pick.map(x => find(s.kind, x)).find(id => id && id !== s.id && PARTS[s.kind].get(id).words.some(w => w.endsWith(` ${lk.phrase}`))); if (o) { S = S.filter(x => x.kind !== s.kind).concat({ ...s, id: o }); break; } }
    const tail = T[i + n]?.stop ? null : T[i + n]?.w, tail1 = tail && singular(tail), mod = S.find(s => ['color', 'material', 'pattern'].includes(s.t)), nouns = S.filter(isNoun);
    // what follows changes the meaning: "cake hat", "pumpkin head", "ice magic", "bee costume", "star print"
    if (tail) {
      const has = k => S.filter(s => s.t === 'part' && s.kind === k).sort((a, b) => b.w - a.w)[0], go = (k, w) => { const s = has(k); if (!s) return false; const r = k === 'head' ? species(S.filter(x => x.kind === 'head'), n + 1, lk.phrase) : place(s, n + 1, w); extra = 1; return r; };
      if (/^(hat|helmet|cap|headdress|headgear|hood|mask|beanie)$/.test(tail1) && has('hat') && go('hat')) return true;
      if (/^(head|headed|faced|face)$/.test(tail1) && has('head') && go('head')) return true;
      if (/^(companion|pet|buddy|friend|sidekick|familiar)$/.test(tail1) && has('companion') && go('companion')) return true;
      if (/^(nose|noses|teeth|tooth)$/.test(tail1) && has('prop')) { heard.push({ text: `${lk.phrase} ${tail}`, slot: 'nose', label: `${lk.phrase} ${tail}` }); if (!/snowman/.test(W.species?.word) && !W.role.some(q => ROLES[q].id === 'snowman')) Object.assign(heard.at(-1), { skipped: true, label: `${lk.phrase} ${tail} (not drawn)` }); extra = 1; return true; }
      if (/^(tattoo|tattooed)$/.test(tail1) && find('extra', 'tattoo')) { place({ kind: 'extra', id: find('extra', `${lk.phrase} tattoo`) || find('extra', 'tattoo'), phrase: 'tattoo' }, n + 1); extra = 1; return true; }
      if (/^(head|headed)$/.test(tail1) && !has('head') && (has('hat') || find('hair', `${lk.phrase} hair`)) && !nounAhead(i + n + 1)) { const h = find('hair', `${lk.phrase} hair`); place(h ? { kind: 'hair', id: h, phrase: lk.phrase } : has('hat'), n + 1); extra = 1; return true; }
      if (early && /^(monster|elemental|creature|beast|being|spirit|golem)$/.test(tail1) && !S.some(s => ['mood', 'build', 'theme', 'color'].includes(s.t)) && !look(T, i + n, 1).senses.some(s => s.t === 'place') && golem(lk, n + 1)) { extra = 1; return true; }
      if (/^(player|musician|teacher|coach|instructor)$/.test(tail1) && nouns.length && !S.some(s => s.t === 'role' || s.t === 'people')) { const b = bestOf(nouns.filter(s => ['prop', 'near'].includes(s.kind)), 'hold') || bestOf(nouns, 'companion'); if (b?.t === 'part') { place(b, n + 1); W.people = true; last = { kind: 'people', item: {} }; extra = 1; return true; } }
      if (/^(magic|power|powers|spell|breath|attack|energy|elemental|bending|bender)$/.test(tail1) && has('element') && go('element')) return true;
      if (/^(costume|onesie|outfit|suit|disguise)$/.test(tail1) && (has('hat') || has('outfit')) && !(has('outfit')?.phrase || '').includes(tail1)) { if (has('outfit')) place(has('outfit'), n + 1); if (has('hat')) { place(has('hat'), n + 1); } extra = 1; return true; }
      if (/^(t|shirt|tshirt|sweater|jumper|hoodie|sweatshirt|dress)$/.test(tail1) && (tail1 !== 't' || T[i + n + 1]?.w === 'shirt') && !neg && nouns.length && !S.some(s => s.kind === 'outfit' || s.t === 'role') && !mods.colors.length) { const p = PRINTS[singular(lk.phrase)]; if (p) mods.pattern = p; heard.push({ text: lk.phrase, slot: 'pattern', label: p ? `pattern: ${p}` : `${lk.phrase} on the ${tail1 === 't' ? 'shirt' : tail1} (not drawn)`, ...(p ? {} : { skipped: true }) }); return true; }
      if (/^(print|pattern|patterned)$/.test(tail1)) { const p = PRINTS[singular(lk.phrase)]; if (p) { mods.pattern = p; extra = 1; heard.push({ text: `${lk.phrase} ${tail}`, slot: 'pattern', label: `pattern: ${p}` }); if (!nounAhead(i + n + 1)) bind(); return true; } }
      if (/^(lover|enthusiast|fan|collector|obsessed|loving|themed|inspired|master|whisperer|seller|farmer|hunter|trainer|tamer|breeder|keeper|merchant|maker|walker|driver|owner|groomer|catcher|champion|expert|vendor|dealer|nerd|geek)$/.test(tail1) && nouns.length) { const b = bestOf(S, 'companion') || bestOf(S, 'hold') || bestOf(S, 'hat'); if (b && b.t === 'part') { place(b, n + 1); W.people = true; last = { kind: 'people', item: {} }; extra = 1; return true; } }
    }
    if (early && lk.n > 1 && /(monster|elemental|creature|beast|being|spirit|golem)$/.test(lk.phrase) && !S.some(s => s.t === 'role' || s.kind === 'head' || s.kind === 'body') && golem(lk, n)) return true;
    // "a cloak with stars"
    if (ctx === 'with' && !neg && last?.kind === 'back' && !W.lists.companion.length && /^stars$/.test(lk.phrase) && /cape|cloak/.test(last.item.id) && find('back', 'starry cloak')) { last.item.id = find('back', 'starry cloak'); heard.push({ text: lk.phrase, slot: 'pattern', label: 'pattern: stars' }); return true; }
    if (ctx === 'with' && !neg && !mods.colors.length && many === 1 && T[i].det !== 'new' && /s$/.test(lk.phrase) && last?.item && ['outfit', 'hat'].includes(last.kind) && PRINTS[singular(lk.phrase)]) { mods.pattern = PRINTS[singular(lk.phrase)]; heard.push({ text: lk.phrase, slot: 'pattern', label: `pattern: ${mods.pattern}` }); bind(); return true; }
    { // "a blonde woman": the hair, not the clothes
      const h = S.find(s => s.t === 'haircolor'), nn = h && nextNoun(i + n), who = T[i - 1] && /^(she|he|they|shes|hes|theyre|him|make|is|are)$/.test(T[i - 1].w) && (last?.kind !== 'hair'); if (h && (nn ? !T[i + n].det && nn.some(s => s.t === 'people' || s.t === 'role') && !nn.some(s => s.t === 'place') : who || early)) { W.hair = h.ramp; if (!nn && early) W.people = true; heard.push({ text: lk.phrase, slot: 'hair', label: `${lk.phrase} hair` }); return true; } }
    if (mod) { // the color of a word that isn't known belongs to nothing else
      const un = T[i + n]; if (un && !un.stop && !un.quote && !un.det && un.w !== 'and' && un.w !== 'or' && !/^\d/.test(un.w) && last && ['with', 'hold', 'wear', 'companion', 'other'].includes(ctx) && !look(T, i + n) && !FILL.has(un.w) && !at(T, i + n, NEXT) && !at(T, i + n, AFTER)) { mods = fresh(); return true; } }
    // an adjective when a noun follows, otherwise a noun if it can be one: orange, rose, gold
    const after = mod && last?.item && i === end && !T[i].det && !T[i].stop && ctx !== 'subject'; // "make the cape gold"
    if (mod?.t === 'material' && ctx === 'subject' && T[i + n] && (TRADE.test(T[i + n].w) ? !/(en|y|ic)$/.test(lk.phrase) || lk.phrase === 'candy' : /^paper (boy|girl)$/.test(`${lk.phrase} ${T[i + n].w}`)) && !T[i + n].stop && !T[i + n].det) { heard.push({ text: lk.phrase, slot: 'theme', label: lk.phrase }); W.people = true; return true; }
    if (mod && (!nouns.length || after || nounAhead(i + n) || ctx === 'wear' && mod.t !== 'pattern' && !bestIs(nouns, 6) || ctx === 'color' || ctx === 'made')) {
      if (mod.t === 'color') { const p = look(T, i + n); if (p?.senses.some(s => s.t === 'people') && TONE[mod.ramp] && !mods.colors.length) { W.skin ||= TONE[mod.ramp]; heard.push({ text: lk.phrase, slot: 'skin', label: `${lk.phrase} skin` }); return true; } mods.colors.push(mod.ramp); }
      else if (mod.t === 'material') { mods.mat = mod.ramp; mods.texture = mod.texture; } else mods.pattern = mod.id;
      heard.push({ text: lk.phrase, slot: mod.t, label: lk.phrase });
      // "blue stripes": the color waits for the pattern, and the pattern is what it belongs to
      const nx = T[i + n], striped = mod.t !== 'pattern' && nx && !nx.stop && !nx.det && look(T, i + n)?.senses.some(s => s.t === 'pattern'), noun = mod.t === 'pattern' && /(stripes|spots|dots|checks|sprinkles|scales|circuits|zigzags|speckles|hoops|patches)$/.test(lk.phrase) && (!nx || nx.stop || /^(and|on|with|in|all|but)$/.test(nx.w));
      if (noun || (!striped && !nounAhead(i + n) && (nx?.w !== 'and' || T[i + n + 1]?.det))) bind(); return true;
    }
    const from = S.find(s => s.t === 'from'); if (from && !(from.w < .1 && nouns.some(s => s.t === 'role'))) { W.from = from.skins; heard.push({ text: lk.phrase, slot: 'theme', label: lk.phrase }); return true; }
    const mood = S.find(s => s.t === 'mood') && !(S.some(s => s.kind === 'element') && !T[i + n]?.stop && nextNoun(i + n)?.some(s => s.kind === 'prop')) ? S.find(s => s.t === 'mood') : null, bd = S.find(s => s.t === 'build'), th = S.find(s => s.t === 'theme');
    if (mood && !(nouns.length && bestIs(nouns, 7))) { if (ctx !== 'companion' && !neg) { W.mood = mood.mood; heard.push({ text: lk.phrase, slot: 'mood', label: lk.phrase }); } return true; }
    if (S.find(s => s.t === 'skin') && !nouns.some(s => s.t === 'role')) { W.skin = S.find(s => s.t === 'skin').id; heard.push({ text: lk.phrase, slot: 'skin', label: lk.phrase }); return true; }
    const hc = S.find(s => s.t === 'haircolor'); if (hc) { W.hair = hc.ramp; heard.push({ text: lk.phrase, slot: 'hair', label: `${lk.phrase} hair` }); return true; }
    if (S.some(s => s.t === 'bald')) { if (!neg) { W.no.add('hair'); heard.push({ text: lk.phrase, slot: 'hair', label: lk.phrase, no: true }); } neg = false; return true; }
    if (bd && lk.phrase === 'ancient' && look(T, i + n)?.senses.some(s => s.t === 'from' || s.t === 'role')) { heard.push({ text: lk.phrase, slot: 'theme', label: lk.phrase }); return true; }
    if (bd && !nouns.length) { const nn = nextNoun(i + n); if (!nn || whoAhead(i + n) && (ctx === 'subject' || ctx === 'color' || have)) { if (have && last && !['people', 'gone'].includes(last.kind)) return missing(n, lk.phrase); if (ctx === 'subject' || ctx === 'color' || (have && ctx === base)) { W.build = bd.id; heard.push({ text: lk.phrase, slot: 'build', label: lk.phrase }); } } return true; }
    // powers in front of a person or a thing: "fire wizard", "ice sword"
    const el = S.find(s => s.t === 'part' && s.kind === 'element'); if (el && nounAhead(i + n) && !neg && ctx !== 'companion') { const nn = nextNoun(i + n); if (nn.some(s => s.t === 'role' || s.t === 'people' || ['head', 'body', 'prop', 'near'].includes(s.kind)) && (el.w > .25 || nouns.length === 1) && !nouns.some(s => (s.kind === 'head' || s.kind === 'body') && s.w > el.w) && T[i + n].w !== 'and') { mods.element = el.id; if (el.id === 'fire' && /^(flaming|burning|blazing|fiery)$/.test(lk.phrase) && !nn.some(s => ['prop', 'near'].includes(s.kind) && !nn.some(o => o.kind === 'head' || o.t === 'role')) && find('aura', 'ring of fire')) W.slots.aura ||= { id: find('aura', 'ring of fire') }; heard.push({ text: lk.phrase, slot: 'element', label: `power: ${lk.phrase}` }); return true; } }
    if (/^bows?$/.test(lk.phrase) && mods.colors.length && ctx === 'with' && !neg && !W.role.length) { const kind = have?.hat || W.slots.hat ? 'deco' : 'hat'; return place({ kind, id: find(kind, 'bow'), phrase: lk.phrase }, n); } // a red bow is a ribbon
    const b = bestOf(S, ctx === 'color' ? (have ? 'with' : 'subject') : ctx) || (ctx === 'hold' || ctx === 'other' || ctx === 'aura' ? null : bestOf(S, 'with'));
    if (ctx === 'with' && last?.kind === 'hat' && !neg && b?.t === 'part' && !['companion', 'prop'].includes(b.kind)) { const d = S.find(s => s.kind === 'deco' && s.w > .2); if (d) return place(d, n); } // "a hat with a feather"
    if (th && (!b || b.score < 2.6 || (b.t === 'part' && b.kind === 'element' && ctx === 'wear'))) { tag(th.tags, 1.5); if (/^(simple|plain|minimal|basic)$/.test(lk.phrase)) W.plain = true; if (th.tags.includes('detail')) W.rich = true; heard.push({ text: lk.phrase, slot: 'theme', label: lk.phrase }); return true; }
    const pc = S.find(s => s.t === 'place'); if (pc && (!b || !S.some(s => s.t === 'part' && s.w > .2) || (pc.id === 'hat' && /^(helmet|helm)$/.test(lk.phrase) && b.kind === 'hat') || (have && fits(pc.id) && T[i].det !== 'new'))) return placeWord(pc, n, lk);
    if (!b) return false;
    if (b.t === 'people') { const w = b.who; Object.assign(W.who, w); W.people = true; if (w.build && !W.build) W.build = w.build; tag(w.tags, 1); if (mods.colors.length) W.main.push(...mods.colors); if (mods.mat) W.made ||= { ramp: mods.mat, texture: mods.texture }; if (mods.element) W.element ||= mods.element; if (mods.pattern) W.pattern = mods.pattern; if (lk.phrase !== 'character') say(n, 'who', lk.phrase); return done({ kind: 'people', item: {} }); }
    if (b.t === 'role') { if (ctx === 'costume' || (ctx === 'wear' && W.role.length)) { W.costume.push(b.id); tag(ROLES[b.id].tags); say(n, 'costume', `dressed as ${lk.phrase}`); return done({ kind: 'role', item: {} }); } if (ctx === 'companion' && W.role.length) return false; return role(b, n); }
    if (b.kind === 'head' || b.kind === 'body') { if (ctx === 'costume') { const h = S.find(s => s.kind === 'hat'); if (h) return place(h, n); } if (ctx === 'companion' || ctx === 'with') { const c = S.find(s => s.kind === 'companion'); if (c) return place(c, n); if (W.species || W.role.length) return false; } return species(S, n, lk.phrase); }
    if (ctx === 'costume' && b.kind === 'hat') { const o = S.find(s => s.kind === 'outfit'); if (o) place(o, n); }
    if (b.kind === 'head') return species(S, n, lk.phrase);
    if (early && (b.kind === 'companion' || (T[0].det === 'new' && ['prop', 'near', 'outfit'].includes(b.kind) && !whoAhead(i + n)))) unknown.push({ word: lk.phrase, ctx }); // nobody asked for a person with one of these
    return place(b, n, ctx === 'hat' && b.kind === 'companion' ? 'hat' : ctx === 'shoulder' ? 'shoulder' : null);
  }
  /** "a rock monster" when there is no such role: a big creature made of that. */
  function golem(lk, n) {
    const id = ROLES.findIndex(q => q.names.includes('golem')), S = lk.senses, el = S.find(s => s.kind === 'element'), w = lk.phrase.split(' ')[0], m = S.find(s => s.t === 'material' || s.t === 'color') || look([{ w }], 0)?.senses.find(s => s.t === 'material' || s.t === 'color'), ramp = m?.ramp || { fire: 'lava', water: 'aqua', earth: 'moss', shadow: 'night', wind: 'sky', lightning: 'sky', poison: 'toxic', leaf: 'forest' }[el?.id || w]; if (id < 0 || !ramp || neg) return false;
    W.role.push(id); tag(ROLES[id].tags); W.made ||= { ramp, texture: m?.texture }; if (el) W.element ||= el.id; W.roleWord = lk.phrase; say(n, 'role', T.slice(i, i + n).map(t => t.w).join(' ')); return done({ kind: 'role', item: {} });
  }
  /** In a change: does this noun mean something that is already there? "the sword", "no sword", "make sword red", but not "a sword" or just "sword". */
  function points() { return !!have && many === 1 && T[i].det !== 'new' && (neg || T[i].det === 'old' || (i > 0 && VERBS.test(T[i - 1].w))); }
  /** What the character has of this kind already, for a change: "the wings" are the ones on its back. */
  function fits(id) { return id === 'hat' ? have.hat : id === 'prop' ? have.prop : ['wings', 'tail', 'horns'].includes(id) ? true : id === 'companion' ? have.companions?.length : false; }
  function mine(S, lk) {
    const worn = !neg && !fresher && S.find(s => s.t === 'place' && ['outfit', 'hat'].includes(s.id) && have[s.id] && !/helm/.test(lk.phrase)); if (worn) return [{ t: 'part', kind: worn.id, id: have[worn.id], w: .9, phrase: lk.phrase, mine: true }];
    const w = lk.phrase, w1 = singular(w), of = k => [].concat(have[k === 'companion' ? 'companions' : k] || []).map(x => x.id || x), out = [];
    for (const k in PARTS) for (const id of of(k)) { const p = PARTS[k].get(id), exact = S.find(s => s.kind === k && s.id === id), near = p && !S.some(s => s.t === 'place') && T[i].det === 'old' && p.words.concat(p.label).some(x => ` ${norm(x)} `.includes(` ${w1} `)); if (exact || near) out.push({ t: 'part', kind: k, id, w: exact ? .9 + exact.w : .5, phrase: w, mine: true }); }
    const real = out.filter(s => s.kind !== 'body' && s.kind !== 'head').sort((a, b) => b.w - a.w); if (real.some(s => s.w > .5)) return real.filter(s => s.w > .5).slice(0, 1); if (real.length && !S.some(s => s.t !== 'part')) return real.slice(0, 1);
    const self = S.filter(s => (s.kind === 'body' || s.kind === 'head') && s.id === have[s.kind]); return self.length && !neg ? self : S; // "make the cat grey": the cat itself
  }
  function placeWord(pc, n, lk) {
    if (neg && /^(face|mouth|nose|eyes|legs)$/.test(pc.id)) { if (pc.id === 'face') W.no.add('face'); const w = `no ${lk.phrase}`; if (pc.id !== 'face') return missing(n, w); heard.push({ text: w, slot: 'face', label: w, no: true }); return done(null); }
    if (neg && have && ['wings', 'tail', 'horns'].includes(pc.id)) { // only the wings go, not the cape beside them
      const re = { wings: /wing/, tail: /tail/, horns: /horn|antler/ }[pc.id]; for (const k of ['back', 'deco', 'hat']) for (const id of [].concat(have[k] || [])) if (re.test(PARTS[k].get(id)?.words.join())) { W.drop.push({ kind: k, id }); if (k === 'hat') W.no.add(k); } heard.push({ text: lk.phrase, slot: pc.id, label: `no ${lk.phrase}`, no: true }); return done(null); }
    if (neg) { const k = { wings: 'back', tail: 'back', horns: 'deco', legs: null, eyes: null, skin: null }[pc.id]; if (k !== null) { W.no.add(k || pc.id); heard.push({ text: lk.phrase, slot: k || pc.id, label: `no ${lk.phrase}`, no: true }); } return done(null); }
    const it = {}, cs = [...mods.colors, ...(mods.mat ? [mods.mat] : [])], m = mods; let target = null;
    const kept = have && T[i].det !== 'new' && !fresher;
    if (pc.id === 'hat') { if (W.slots.hat) target = W.slots.hat; else if (kept && have.hat) target = W.slots.hat = { id: have.hat }; else { target = W.slots.hat = { any: true }; if (/helmet/.test(lk.phrase)) target.any = 'helmet'; if (/cap/.test(lk.phrase)) target.any = 'cap'; } }
    if (pc.id === 'wings' || pc.id === 'tail' || pc.id === 'back') { const own = have && T[i].det !== 'new' && [].concat(have.back || []).find(id => PARTS.back.get(id)?.words.some(w => w.includes(singular(pc.id)))); target = own ? { id: own } : { any: pc.id }; W.lists.back.push(target); } if (pc.id === 'horns') { target = { any: 'horns' }; W.lists.deco.push(target); } if (pc.id === 'companion' && kept && have.companions?.length) { target = { id: have.companions[0].id }; W.lists.companion.push(target); } else if (pc.id === 'companion') { target = { any: true }; W.lists.companion.push(target); ctx = 'companion'; } if (pc.id === 'prop') { target = kept && have.prop ? { id: have.prop } : { any: true }; W.slots.prop ||= target; }
    if (pc.id === 'outfit' && fresher && !cs.length && T[i].det !== 'new' && !T.slice(i + n).some((t, j) => look(T, i + n + j)?.senses.some(s => s.t === 'color'))) { target = { any: true }; W.slots.outfit ||= target; }
    if (pc.id === 'legs' && /jeans/.test(lk.phrase) && !cs.length) W.legs ||= 'navy';
    if (pc.id === 'outfit' && /suit/.test(lk.phrase) && find('outfit', 'suit')) return place({ kind: 'outfit', id: find('outfit', 'suit') }, n);
    const set = (c, mm) => PLACE[pc.id]?.(c, mm, target || it); if (cs.length || m.pattern) set(cs, m); if (!['mouth', 'nose', 'ears', 'face'].includes(pc.id) || cs.length) heard.push({ text: lk.phrase, slot: lk.phrase === 'mane' && /unicorn/.test(W.species?.word) ? 'mane' : pc.id, label: lk.phrase }); done(null); last = { kind: pc.id, item: target || it, set }; return true;
  }
  function bestIs(nouns, min) { const b = bestOf(nouns, ctx); return b && b.score >= min; }
  /** The first real noun after token j, looking past adjectives. */
  function nextNoun(j) { for (let k = 0; k < 6 && T[j] && !T[j].quote; k++) { if (T[j].stop && !(k && mods.colors.length)) return null; if (/^(and|or)$/.test(T[j].w)) { if (T[j + 1]?.det) return null; j++; continue; } const l = look(T, j); if (!l) { if (FILL.has(T[j].w) && !at(T, j, NEXT)) { j++; continue; } return null; } if (at(T, j, NEXT) && l.n === 1) return null; if (l.senses.some(isNoun) && !(l.senses.some(s => ['color', 'material', 'pattern', 'mood', 'build'].includes(s.t)) && T[j + l.n] && !T[j + l.n].stop && look(T, j + l.n)?.senses.some(isNoun))) return l.senses; j += l.n; } return null; }
  /** Is there somebody further on, before anything they have? "old bearded sailor" */
  /** Letters go on the chest anyway: "on the front", and "on her shirt" when she already wears one. */
  function skipPlace() { const c = at(T, i, AFTER); if (c?.k === 'chest') i += c.ws.length; else if (have && T[i]?.w === 'on') { const l = look(T, i + 1); if (l?.senses.some(s => s.kind === 'outfit' || s.id === 'outfit')) i += 1 + l.n; } }
  function whoAhead(j) { while (T[j] && !T[j].stop && !T[j].quote && !at(T, j, NEXT)) { const l = look(T, j); if (l?.senses.some(s => ['role', 'people'].includes(s.t) || s.kind === 'body' || s.kind === 'head')) return true; j += l?.n || 1; } return false; }
  function nounAhead(j) { return !!nextNoun(j) && !T[j]?.det; }
  /** "a cake on her head": take the last thing back and put it where they said. */
  function move(k) {
    if (k === 'pattern') return false; if (k === 'chest') return true; const h = heard.at(-1); if (!h || !last?.item) return false;
    if (last.kind === 'companion' && k === 'aura') { const a = find('aura', h.text) || find('aura', singular(h.text)); if (a) { W.lists.companion = W.lists.companion.filter(o => o !== last.item); W.slots.aura = { id: a }; h.slot = 'aura'; h.label = label('aura', a); last = { kind: 'aura', item: W.slots.aura }; return true; } }
    if (last.kind === 'companion') { const at = { hat: 'hat', shoulder: 'shoulder', companion: 'ground', aura: 'air' }[k]; const alt = k === 'hat' && find('hat', h.label); void alt; if (at) { last.item.at = at; h.label += { hat: ' on the head', shoulder: ' on the shoulder', ground: '', air: ' in the air' }[at]; return true; } }
    const kind = { hat: 'hat', head: 'head', back: 'back', shoulder: 'back', neck: 'neck', belt: 'hang', other: 'near', hold: 'prop', aura: 'aura', companion: 'companion', face: 'extra' }[k], p = last.kind === 'species' ? null : PARTS[last.kind]?.get(last.item.id); if (!p && last.kind !== 'species') return ['hair', 'eyes', 'hat', 'beard'].includes(last.kind); if (last.kind === kind) return true;
    let id = null, to = kind; for (const [kk] of [[kind], ...(k === 'hat' ? [['deco'], ['companion']] : k === 'other' ? [['prop']] : k === 'shoulder' ? [['companion']] : [])]) { for (const w of [norm(h.text), ...(p?.words || [])]) if ((id = find(kk, w))) break; if (id) { to = kk; break; } } if (!id) return false;
    const item = { ...last.item, id }; if (last.kind === 'species') { W.species = null; } else if (LISTS.has(last.kind)) W.lists[last.kind] = W.lists[last.kind].filter(o => o !== last.item); else delete W.slots[last.kind]; if (last.kind === 'element') W.element = null;
    if (to === 'head') W.species ||= { head: id, word: h.label }; else if (LISTS.has(to)) { if (to === 'companion') item.at = k === 'hat' ? 'hat' : 'shoulder'; W.lists[to].push(item); } else W.slots[to] = item; h.slot = to; h.label = label(to, id); last = { kind: to, item }; return true;
  }
}
const PEOPLE_F = /\b(\w+ess|witch|queen|princess|woman|girl|lady|cowgirl|heroine|maid|nun|goddess|valkyrie|ballerina|waitress|mermaid|diva|policewoman|spacewoman|businesswoman|huntress|lumberjane|granny|grandma)\b/, PEOPLE_M = /\b(king|prince|man|boy|gentleman|cowboy|duke|monk|friar|\w+man|santa|merman)\b/;
void COLORS;
