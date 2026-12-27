// Plain English in, a character out.
//   describe('a grumpy fox wizard with a red scarf')         -> {recipe, heard, unknown, wish}
//   describe(text, {seed: 7})                                -> another version of the same idea
//   change(recipe, 'make the hat blue and give them an owl') -> the same character, changed
import { hash } from '../engine/kit.js';
import { parse } from './parse.js';
import { compose, revise, choose, report } from './compose.js';
import { dress, follow, trickIn, relook, TRICKS } from './looks.js';
import { vocab, refresh, find, known, look, norm } from './vocab.js';
export { relook, TRICKS };
export { parse, compose, revise, choose, vocab, refresh, find, known, look };
export { ROLES } from './roles.js';
export * from './lexicon.js';
export { nameOf, lineOf } from './names.js';
/** The word they used for who it is, for the line under the name. */
const title = p => { for (const h of p.heard) { if (h.slot === 'role') p.wish.roleWord ||= h.label; if (h.slot === 'who') p.wish.whoWord ||= h.label; } };
/** report() says in the list of what was understood when something couldn't be put on. */
const told = (p, recipe) => { report(recipe, p.wish, p.heard); return p; };
export function describe(text, { seed, keep, look } = {}) {
  const trick = trickIn(text), p = parse(trick ? trick.rest : text), s = seed ?? (hash(String(text).toLowerCase().trim()) % 99991 + 1); title(p); const recipe = compose(p.wish, s, keep); recipe.text = String(text).trim().slice(0, 1200);
  told(p, recipe); if (trick) { recipe.trick = trick.id; p.heard.push({ text: trick.label, slot: 'trick', label: `power: ${trick.label}` }); } dress(recipe, p.wish, trick ? trick.rest : text, p.heard, look ?? (keep ? keep.recipe.look || 'full' : undefined), p.unknown); if (trick) recipe.line += ` (${trick.label})`;
  return { recipe, seed: s, ...p };
}
const PLAIN = new Set(['color', 'material', 'pattern', 'mood', 'build', 'haircolor', 'skin', 'theme']);
/** Is this only a way to describe something, "dark green" or "striped", and not a thing? */
function plain(text) { const T = norm(text).split(' ').filter(w => w && !/^(one|and|with|very|more|a|an)$/.test(w)).map(w => ({ w })); let i = 0; while (i < T.length) { const l = look(T, i); if (!l?.senses.some(s => PLAIN.has(s.t))) return false; i += l.n; } return !/^\s*an?\s/.test(text) || /\bone\s*$/.test(text) || !look(T, 0)?.senses.some(s => s.t === 'part'); }
/** Requests in other words: "swap the book for a guitar" is "remove the book, add a guitar", "turn her into a cat" is "she becomes a cat". */
function reword(text, r) {
  const own = x => look(norm(x).split(' ').filter(w => !/^(the|his|her|their|its|my)$/.test(w)).map(w => ({ w })), 0)?.senses.some(s => s.id && s.id === (s.kind === 'head' ? r.head : s.kind === 'body' ? r.body : 0));
  // "make the hat a teapot" means the hat of that name
  const swap = (x, y) => `remove ${x}, add ${y}${/\bhat$/i.test(x) && !/\bhat$/i.test(y) && look(norm(y).split(' ').filter(w => !/^(an?|some)$/.test(w)).map(w => ({ w })), 0)?.senses.some(s => s.kind === 'hat') ? ' hat' : ''},`;
  return String(text ?? '').replace(/\b(?:make|turn|change|transform)\s+(?:him|her|it|them|this|me)\s+(?:(?:in)?to\s+)?(?=an?\s)/gi, 'becomes ').replace(/\b(?:turn|change|transform)\s+(?:him|her|it|them|this|me)?\s*into\s+/gi, 'becomes ')
    .replace(/\b(?:swap|replace|switch|exchange|trade|change|turn)\s+(?:out\s+)?([^.,;]+?)\s+(?:out\s+)?(?:with|for|to|into)\s+([^.,;]+?)(?=[.,;]|\s+and\s+(?:the|his|her|their|its|add|remove|give|make|swap|replace|change|turn)\b|$)/gi, (all, x, y) => (plain(y) ? `${/^(the|his|her|their|its|my)\s/i.test(x) ? '' : 'the '}${x} ${y.replace(/^an?\s+|\s+one$/g, '')}` : own(x) ? `becomes ${y}` : swap(x, y)))
    .replace(/\bmake\s+((?:the|his|her|their|its)\s+[\w-]+(?:\s[\w-]+)?)\s+(an?\s+[^.,;]+?)(?=[.,;]|\s+and\s|$)/gi, (all, x, y) => (plain(y) ? all : own(x) ? `becomes ${y}` : swap(x, y)))
    .replace(/\btake\s+(?!off\b)([^.,;]+?)\s+off\b/gi, 'remove $1').replace(/^\s*((?:the\s+)?\w+)\s+off\s*$/i, 'remove $1').replace(/\b(\w+) should (?:hold|have|wear) (.+?) instead\b/gi, 'add $2').replace(/\s+instead\s*$/i, '').replace(/\bdye\s+it\b/gi, 'dye the hair')
    .replace(/\b(hair|beard|braids?|moustache|mustache)\s+(?=(?:much |a bit |a little |even )?(long|short|curl|straight|mess|wild)\w*)(?:much |a bit |a little |even )?(\w+)/gi, '$3 $1');
}
const TONES = ['porcelain', 'peach', 'tan', 'brown', 'deep'];
export function change(recipe, text) {
  const text0 = String(text ?? '');
  const trick = trickIn(text); if (trick && !/^\s*(add|give (him|her|them|it)|make (him|her|them|it))?\s*$/.test(trick.rest)) text = trick.rest; else if (trick) text = '';
  let step = 0; const said = reword(text, recipe).replace(/\b(?:make\s+)?(?:the|his|her|their|its)?\s*skin(?:\s+tone)?\s+(?:a\s+(?:bit|little)\s+|much\s+)?(darker|lighter|paler)\b|\b(darker|lighter|paler)\s+skin\b/i, (_, a, b) => { step = (a || b) === 'darker' ? 1 : -1; return ''; });
  const p = parse(said, recipe); title(p); if (step) { const i = TONES.indexOf(recipe.colors?.skin); if (i < 0) p.unknown.push(`skin ${step > 0 ? 'darker' : 'lighter'}`); else { p.wish.skin = TONES[Math.max(0, Math.min(4, i + step))]; p.heard.push({ text: 'skin', slot: 'skin', label: step > 0 ? 'darker skin' : 'lighter skin' }); } }
  const next = revise(recipe, p.wish); told(p, next); follow(recipe, next, p.wish, String(text), p.heard, p.unknown); const no = /\b(no|remove|without|lose|stop)\b/i.test(text0); if (trick) { if (no) delete next.trick; else next.trick = trick.id; p.heard.push({ text: trick.label, slot: 'trick', label: `${no ? 'no ' : 'power: '}${trick.label}`, ...(no ? { no: true } : {}) }); } else if (recipe.trick) next.trick = recipe.trick;
  if (next.trick) next.line = `${(next.line || '').replace(/ \([^)]*\)$/, '')} (${TRICKS.get(next.trick).label})`; return { recipe: next, ...p };
}
