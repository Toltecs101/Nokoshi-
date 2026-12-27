// The drawing queue. It runs in a worker so that the page never stutters, or on the page itself where workers aren't available.
// Requests: {id, do: 'move', recipe, move}   answers one frame at once, then all of them
//           {id, do: 'still', recipe, move?, i?, zone?}   {id, do: 'icons', recipe}   {id, do: 'file', recipe, kind, move, scale}   {drop: id}
import '../parts/index.js';
import { buildMoves, rigOf } from '../rigs/index.js';
import { boxOf, crop, sheetOf, layersOf } from '../engine/sheet.js';
import { gif } from '../engine/gif.js';
import { R64 } from '../engine/palette.js';
let post = () => {}, busy = false; const queue = [], kept = new Map();
export const listen = f => { post = f; };
const key = r => { const { name, line, text, ...o } = r; return JSON.stringify(o); };
function movesOf(r) { const k = key(r); let M = kept.get(k); if (!M) { M = buildMoves(r); kept.set(k, M); if (kept.size > 6) kept.delete(kept.keys().next().value); } return M; }
/** How much of the frame a thumbnail shows. */
const ZONES = { who: (f, h, b) => [h[0] - 27, Math.max(b[1] - 2, h[1] - 60), h[0] + 28, h[1] + 14], head: (f, h) => [h[0] - 30, Math.min(h[1] - 56, ((f.hatTop || f.at?.top)?.[1] ?? h[1] - 40) - 4), h[0] + 32, h[1] + 16], face: (f, h) => [h[0] - 24, h[1] - 18, h[0] + 22, h[1] + 18] };
const cut = (a, W, H, b) => { b = [Math.max(0, b[0] | 0), Math.max(0, b[1] | 0), Math.min(W - 1, b[2] | 0), Math.min(H - 1, b[3] | 0)]; return { a: crop(a, W, b), w: b[2] - b[0] + 1, h: b[3] - b[1] + 1, box: b }; };
function* work(q) {
  const rig = rigOf(q.recipe), { W, H, CX, G } = rig;
  if (q.do === 'move') {
    const M = movesOf(q.recipe), m = M[q.move] || M.Idle, F = []; const f0 = m.frame(0); post({ id: q.id, first: { ...cut(f0.a, W, H, boxOf([f0.a], W, H)), ms: m.ms, go: m.go, name: m.name, moves: Object.keys(M), CX, G } }); yield;
    for (let i = 0; i < m.n; i++) { F.push(m.frame(i).a); if (i % 2) yield; } const b = boxOf(F, W, H); post({ id: q.id, done: { box: b, w: b[2] - b[0] + 1, h: b[3] - b[1] + 1, frames: F.map(a => crop(a, W, b)), ms: m.ms, go: m.go, name: m.name, moves: Object.keys(M), CX, G } });
  } else if (q.do === 'still') { const M = q.cache ? movesOf(q.recipe) : buildMoves(q.zone ? { ...q.recipe, trick: null } : q.recipe), f = (M[q.move] || M.Idle).frame(q.i || 0), z = ZONES[q.zone]; post({ id: q.id, done: cut(f.a, W, H, z ? z(f, f.headAt || f.at?.head || f.face || [CX, G - 40], boxOf([f.a], W, H)) : boxOf([f.a], W, H)) }); }
  else if (q.do === 'icons') { const f = movesOf({ ...q.recipe, trick: undefined }).Idle.frame(0), S = f.split(), o = { all: cut(f.a, W, H, boxOf([f.a], W, H)) }; for (const k in S) { const b = boxOf([S[k]], W, H), w = Math.max(26, b[2] - b[0] + 5, b[3] - b[1] + 5), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; o[k] = cut(f.a, W, H, [cx - w / 2, cy - w / 2, cx + w / 2, cy + w / 2]); } post({ id: q.id, done: o }); }
  else if (q.do === 'file') {
    const M = movesOf(q.recipe), name = q.recipe.name || 'Nokoshi'; for (const k in M) for (let i = 0; i < M[k].n; i += 3) { M[k].frame(i); yield; }
    if (q.kind === 'sheet') { const s = sheetOf(M, name, rig); post({ id: q.id, done: { a: s.a, w: s.w, h: s.h, data: s.data } }); }
    else if (q.kind === 'gif') { const m = M[q.move], F = Array.from({ length: m.n }, (_, i) => m.frame(i).a), b = boxOf(F, W, H), p = [Math.max(0, b[0] - 4), Math.max(0, b[1] - 4), Math.min(W - 1, b[2] + 4), Math.min(H - 1, b[3] + 4)]; post({ id: q.id, done: gif(F.map(a => crop(a, W, p)), p[2] - p[0] + 1, p[3] - p[1] + 1, { ms: m.ms, scale: q.scale || 4, bg: q.bg || null }) }); }
    else post({ id: q.id, done: layersOf(M[q.move], name, rig, R64) });
  }
}
const RANK = { move: 3, file: 2, icons: 1, still: 0 };
export function ask(q) { if (q.drop) { const i = queue.findIndex(x => x.id === q.drop); if (i >= 0) queue.splice(i, 1); return; } if (q.do === 'move') for (let i = queue.length; i--;) if (queue[i].do === 'move') queue.splice(i, 1); queue.push(q); if (!busy) { busy = true; next(); } }
// a macrotask between steps lets newer requests overtake older ones
const tick = typeof MessageChannel === 'undefined' ? f => setTimeout(f) : (() => { const c = new MessageChannel(), l = []; c.port1.onmessage = () => l.shift()?.(); return f => { l.push(f); c.port2.postMessage(0); }; })();
function next() { let b = -1; queue.forEach((q, i) => { if (b < 0 || RANK[q.do] > RANK[queue[b].do]) b = i; }); if (b < 0) { busy = false; return; } const q = queue.splice(b, 1)[0], g = work(q); const step = () => { try { if (q.do === 'move' && queue.some(x => x.do === 'move')) return next(); if (g.next().done) next(); else tick(step); } catch (e) { post({ id: q.id, error: String(e?.message || e) }); tick(next); } }; tick(step); }
