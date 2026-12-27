// Something to start from: a few finished descriptions, and a machine for endless odd ones.
import { PARTS } from '../parts/registry.js';
import { ROLES } from './roles.js';
import { EARLY, LIVING, TRICKS, fitsL } from './looks.js';
export const EXAMPLES = [
  'a grumpy old fox wizard in a purple robe with a birthday cake for a hat and an owl on his shoulder',
  'a tiny knight with a giant sword, a pot lid shield and a baby dragon',
  'a sleepy robot made of copper with a flowerpot on its head and a cup of coffee',
  'a skeleton pirate captain with a red parrot and a sailing ship for a hat',
  'a cheerful baker with pink curly hair, a striped apron and two ducklings',
  'a frog in a yellow raincoat holding an umbrella',
  'an ice queen with a crystal staff, silver hair and a penguin',
  'a black cat in a red cowboy hat',
  'a punk girl with a green mohawk, a leather jacket and a boombox',
  'a giant troll with a cottage on his head who carries a tree log',
  'an angry teapot with a pirate hat and a sword',
  'a mushroom sumo with a frog',
  'a gramophone crab',
  'a little girl with a dragon for a shadow',
  'a snail with a toaster for a shell',
  'a knight who lives on a postage stamp',
  'a brave astronaut with dark skin, orange suit, a flag and a little star',
];
const MOOD = 'grumpy,cheerful,sleepy,brave,nervous,smug,silly,excited,sad,evil,calm,confused,serious,surprised,proud'.split(','), SIZE = 'tiny,tall,old,chubby,muscular,giant,skinny,young'.split(','), COLOR = 'red,blue,green,purple,pink,orange,yellow,teal,black,white,golden,mint green,navy blue,crimson'.split(',');
const a = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s, many = s => /s$|gloves|hair|armou?r$|clothes/.test(s) && !/ss$/.test(s);
/** A new description every time. r is a seeded generator. */
export function idea(r) {
  // one in four is somebody bold, an animal that is also a thing, or somebody with a power
  const kind = r.uniform(0, 1), named = m => r.pick([...m.values()]);
  if (kind < .1) { const c = named(LIVING.carrier), t = r.pick([...LIVING.thing.values()].filter(x => fitsL(c.id, x.id))); return `${a(c.words[0])} with ${a(t.words[0])} for a ${{ shell: 'shell', belly: 'belly', head: 'head' }[c.socket] || 'body'}`; }
  if (kind < .2) { const h = named(EARLY.hat).words[0]; return `a sumo with ${/^half/.test(h) ? h : a(h)} on his head and ${a(named(EARLY.pal).words[0])}`; }
  if (kind < .3) { const t = named(TRICKS); return `${a(`${r.pick(MOOD)} ${r.pick(ROLES).names[0]}`)}, ${t.words.split(',')[0].trim()}`; }
  const L = k => { const l = [...PARTS[k].values()].filter(p => p.id !== 'human' && !p.hidden); return l.length ? r.pick(l).label : null; }, role = () => { const n = r.pick(ROLES).names; return n[0]; }, thing = k => { const l = L(k); return many(l) ? l : a(l); };
  const H = () => L('head').replace(/ (head|person)$/, ''), beast = r.pick([H(), L('body')]), who = r.pick([() => role(), () => role(), () => `${H()} ${role()}`, () => beast, () => beast])(), adj = [r.chance(.6) ? r.pick(MOOD) : '', r.chance(.35) ? r.pick(SIZE) : ''].filter(Boolean).join(' ');
  const bits = r.shuffle([() => `${thing('hat')} on their head`, () => `${a(r.pick(COLOR))} ${L('neck')}`, () => `${thing('prop')} in hand`, () => `${thing('companion')}`, () => `${r.pick(COLOR)} ${r.pick(['hair', 'eyes', 'boots', 'skin'])}`, () => `${thing('back')} on their back`]).slice(0, r.int(2, 3)).map(f => f());
  return `${a(`${adj} ${who}`.trim())} with ${bits.length > 1 ? bits.slice(0, -1).join(', ') + ' and ' + bits.at(-1) : bits[0]}`;
}
