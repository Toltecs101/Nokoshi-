// The bold look has few hats, props and friends of its own, all drawn for it. For everything else it borrows from the big library:
// early.hat: 'cactus' is the bold cactus if there is one, or else the ordinary part called cactus.
import { EARLY, lend } from './registry.js';
import { PARTS } from '../registry.js';
import { MOODS } from '../../engine/draw.js';
import { ramp } from '../../engine/palette.js';
import { Rng, hash } from '../../engine/kit.js';
/** The kind a slot borrows from. */
export const FROM = { head: 'head', hat: 'hat', prop: 'prop', pal: 'companion' };
const kept = new Map(), full = (k, p, o) => ({ ...k, M: ramp(p.metal || 'gold'), r: new Rng(hash(`${k.seed}/${p.kind}/${p.id}`)), build: 'regular', big: 0, lettering: null, hx: k.x - 1, hy: k.y + 10, tilt: 0, glow: 0, flap: 0, late: 0, ...o });
const DRAW = {
  head: p => k => { const hx = k.x, hy = k.y - 9, o = p.draw(full(k, p, { hx, hy, iris: p.iris || 'brown', mood: MOODS.includes(k.mood) ? k.mood : k.mood === 'sad' ? 'half' : 'calm', brow: k.mood === 'angry' || k.mood === 'sad' ? k.mood : 'calm', mouth: k.mouth || undefined, brows: 'chocolate' })); return { q: o.q || o, back: o.back, over: o.earNear, far: o.earFar, hat: [hx + 1 + (p.hatX || 0), hy - 10 + (o.hatY || 0), 22], top: o.top || [hx, hy - 15] }; },
  hat: p => k => { const o = p.draw(full(k, p, { y: k.y + (p.dy || 0) })); return { q: o.q || o, back: o.back, top: o.top || [k.x, (o.q || o).y0] }; },
  prop: p => k => { let o = p.draw(full(k, p)); if ((o.q || o).y1 >= 199) o = p.draw(full(k, p, { y: k.y - 24 })); const q = o.q || o; return { q: q.rest(k.floor + 3), back: o.back, over: o.over, tip: o.tip }; },
  pal: p => k => p.draw(full(k, p, { at: AT(p), flap: Math.sin(k.t * 6.283 * 3) })),
};
const AT = p => { const l = (p.at || 'ground').split(' '); return l.find(a => a !== 'shoulder') || 'hat'; };
/** The ordinary part as a bold one, or undefined. */
export function borrow(slot, id) {
  const p = FROM[slot] && PARTS[FROM[slot]].get(id); if (!p) return undefined; const key = slot + id; let e = kept.get(key);
  if (!e) kept.set(key, e = { id, kind: slot, label: p.label, words: p.words, tags: p.tags, skin: p.skin, ramp: p.ramp, ramp2: p.ramp2, borrowed: true, at: slot === 'pal' ? AT(p) : undefined, carry: { low: 'low', aim: 'aim', hang: 'hang' }[p.carry] || 'front', draw: DRAW[slot](p) }); return e;
}
lend(borrow); void EARLY;
