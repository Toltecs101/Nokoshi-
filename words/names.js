// Names in the spirit of the first fifty (Binari, Poltra, Karbo, Lurra ...): short, soft, two or three syllables. And one line about them.
import { ROLES } from './roles.js';
import { PARTS } from '../parts/registry.js';
const A = 'ba be bi bo bu bra bri bru da de di do du dra fa fe fi fo fu fla fro ga ge gi go gu gra gri gro ha he hu ja jo ju ka ke ki ko ku kla kra kri la le li lo lu ma me mi mo mu na ne ni no nu o pa pe pi po pu pla pra ra re ri ro ru sa se si so su sta spi ta te ti to tu tra tri va ve vi vo wa wi wo yo za ze zi zo zu'.split(' ');
const B = 'bba bbo bri ddo dda ffa ffo gga ggo lla lli llo lma lto lda mbo mba mmo mma nda ndo nka nko nna nni nno nto nta ppa ppo rba rbo rda rdo rla rli rmo rna rno rra rro ssa sso sta sti sto tta tto tti zza zzo mi ni no na la lo ra ro ri ka ko ki fi fo ta to va vo'.split(' ');
const C = ['', '', '', '', 'n', 'l', 'ri', 'ni', 'li', 'x', 'k', 's', 'na', 'lo'];
/** A name from a seeded random generator. */
export const nameOf = r => { const s = r.pick(A) + r.pick(B) + (r.chance(.28) ? r.pick(C) : ''); return s[0].toUpperCase() + s.slice(1); };
const cap = s => s[0].toUpperCase() + s.slice(1), an = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s, plural = s => /s$|gloves|hair/.test(s);
const L = (k, id) => PARTS[k]?.get(id)?.label;
/** The word for what somebody does: "wizard". A recipe keeps it as "role". */
export const roleOf = w => (w?.role?.length ? [...new Set(w.role.map(i => (ROLES[i].names.includes(w.roleWord) ? w.roleWord : ROLES[i].id)))].slice(0, 2).join(' ') : w?.whoWord || null);
/** "Fox wizard with a lantern and an owl". w: what parse() understood, if this comes from a sentence. */
export function lineOf(r, w) {
  const who = [], role = roleOf(w) || r.role, R0 = ROLES.find(q => q.slots.head && q.names.some(n => ` ${role} `.includes(` ${n} `))), beast = r.body && r.body !== 'person' ? L('body', r.body) : r.head && r.head !== 'human' ? (L('head', r.head) || '').replace(/ (head|person)$/, '') : null, sp = (w?.species && [w.species.word, ...(w.extraSpecies || []).slice(0, 1).map(x => x.word)].join(' ')) || (R0?.slots.head && r.body === 'person' ? null : beast);
  if (sp) who.push(sp); if (role && role !== sp) who.push(role); if (!who.length) who.push(r.build === 'child' ? 'kid' : r.build === 'elder' ? 'elder' : 'wanderer');
  const things = []; if (r.companions?.length) { const c = r.companions[0], l = L('companion', c.id); if (l) things.push(r.companions.length > 1 && r.companions.every(x => x.id === c.id) ? `${['', '', 'two', 'three', 'four'][r.companions.length]} ${l}s` : an(l)); }
  if (r.prop) { const l = L('prop', r.prop); if (l) things.unshift(plural(l) ? l : an(l)); } else if (r.hat) { const l = L('hat', r.hat); if (l) things.unshift(plural(l) ? l : an(l)); }
  return cap(who.join(' ')) + (things.length ? ' with ' + things.slice(0, 2).join(' and ') : '');
}
