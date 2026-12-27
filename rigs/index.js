// One door to every kind of body. buildMoves(recipe) gives {Idle, Walk, ...}, each {ms, go, frame(i)}, drawn only when asked for.
import * as person from './person.js';
import { personMoves } from './moves.js';
import * as creature from './creature.js';
import { creatureMoves } from './creature-moves.js';
import * as early from './early.js';
import * as living from './living.js';
import '../parts/early/index.js'; import '../parts/early/borrow.js'; import '../parts/living/index.js';
import { applyTrick } from './tricks.js';
import { get } from '../parts/registry.js';
import { flash } from '../engine/fx.js';
export const RIGS = { person: { ...person, moves: personMoves }, creature: { ...creature, moves: creatureMoves }, early, living };
/** People share one rig; every other body is a part of kind 'body' on the creature rig. */
/** Looks have rigs of their own (words/looks.js). */
export const rigOf = r => r.look === 'early' ? early : r.look === 'living' ? living : !r.body || r.body === 'person' ? RIGS.person : RIGS.creature;
/** All moves of a character. Frames are drawn the first time they are needed and kept. */
export function buildMoves(r) {
  const rig = rigOf(r); if (r.look === 'early') return applyTrick(early.moves({ ...r, colors: r.earlyColors || {} }), r, rig); if (r.look === 'living') return applyTrick(living.moves({ ...r, colors: r.livingColors || {}, line: r.livingLine }), r, rig); if (rig.context) { const c = rig.context(r); r = { ...r, _ctx: (kind, id, o) => c(kind, id, { ...rig.paintFor(r, get(kind, id), kind), ...o }) }; }
  const M = rig.moves(r, { CX: rig.CX, G: rig.G, W: rig.W, H: rig.H }), o = {};
  for (const name in M) { const { reel, go } = M[name], keep = []; o[name] = { name, go, ms: reel.map(f => f.ms), n: reel.length, frame: i => keep[i] ||= render(rig, r, reel[i]) }; }
  return applyTrick(o, r, rig);
}
function render(rig, r, { pose, over, under }) { const cut = q => q && q.above ? q.above(rig.G + 9) : q; const { flash: fl, ...p } = pose, f = rig.draw(r, p), cv = f.cv; for (const u of under) f.under(cut(u(cv, f)), 'effects'); for (const u of over) if (u) f.add(cut(u(cv, f)), '', 'effects'); return fl ? flash(f) : f; }
export const drawFrame = (r, move = 'Idle', i = 0) => buildMoves(r)[move].frame(i);
