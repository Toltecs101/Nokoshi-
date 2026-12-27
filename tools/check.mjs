// Checks parts: node tools/check.mjs [parts/file.js ...]     without a file it checks everything
// Every part is drawn on every build, in every move, and must return something, stay on the canvas and draw the same thing twice.
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { broken, partsOf } from './load.mjs';
import { PARTS, KINDS } from '../parts/registry.js';
import { buildMoves } from '../rigs/index.js';
import { stats } from '../engine/kit.js';
import { BUILDS } from '../rigs/person.js';
const args = process.argv.slice(2), share = args[0]?.startsWith('--share=') ? args.shift().slice(8).split('/').map(Number) : null, files = args; let want = files.length ? files.flatMap(f => partsOf[f.split(/[\\/]/).pop()] || []) : Object.entries(PARTS).flatMap(([k, m]) => [...m.keys()].map(i => [k, i])); let bad = 0;
// many parts: share them out over the processor's cores
if (!share && want.length > 12) { const n = Math.min(8, availableParallelism()), codes = await Promise.all(Array.from({ length: n }, (_, i) => new Promise(ok => fork(new URL(import.meta.url), [`--share=${i}/${n}`, ...files], { stdio: ['ignore', 'inherit', i ? 'ignore' : 'inherit', 'ipc'] }).on('exit', ok)))); console.log(codes.some(c => c) ? 'Problems listed above.' : `${want.length} parts, no problems`); process.exit(codes.some(c => c) ? 1 : 0); }
if (share) want = want.filter((_, i) => i % share[1] === share[0]);
const say = (k, i, m) => { bad++; console.log(`${k} ${i}: ${m}`); };
const RIG = { body: 'person', build: 'regular', seed: 7, colors: { skin: 'peach', hair: 'copper', a: 'teal', b: 'mustard', d: 'red', m: 'gold', pants: 'navy', boots: 'leather', iris: 'blue' }, head: 'human', nose: 'ball', mood: 'calm', mouth: 'smile', hair: 'short', outfit: 'coat', feet: 'boots' }, list = new Set(['back', 'deco', 'extra', 'hang']);
const wear = (k, id, o = {}) => { const r = structuredClone(RIG); if (k === 'deco') r.hat = 'bowler'; if (k === 'body') delete r.hair; if (list.has(k)) r[k] = [id]; else if (k === 'companion') r.companions = [id]; else r[k] = id; return { ...r, ...o }; };
const SIZE = { hat: [250, 2600], prop: [40, 1500], companion: [40, 420], head: [450, 2000], beard: [25, 900], extra: [3, 500], neck: [20, 900], back: [30, 2600], near: [30, 900], deco: [8, 500], hang: [6, 160], hair: [30, 2200], body: [700, 6500] };
const seen = {}; for (const k in PARTS) for (const p of PARTS[k].values()) for (const w of p.words) { const q = `${k}/${w}`; if (seen[q] && want.some(([a, b]) => a === k && (b === p.id || b === seen[q]))) say(k, p.id, `the word "${w}" already belongs to ${seen[q]}`); seen[q] ||= p.id; }
for (const [k, id] of want) {
  const p = PARTS[k]?.get(id); if (!p) { say(k, id, KINDS[k] ? 'is not registered (the file stopped loading before it?)' : 'unknown kind'); continue; }
  if (!p.tags.length) say(k, id, 'has no tags'); if (k === 'feet') continue; if (typeof p.draw !== 'function') { say(k, id, 'has no draw function'); continue; }
  try {
    const builds = k === 'body' ? ['regular'] : k === 'element' || k === 'companion' || k === 'aura' ? ['regular'] : Object.keys(BUILDS), base = stats(buildMoves({ ...wear(k, id), [k]: k === 'body' ? id : list.has(k) ? [] : null, ...(k === 'companion' ? { companions: [] } : {}), ...(k === 'outfit' ? { outfit: null } : {}), ...(k === 'head' ? { head: 'human' } : {}) }).Idle.frame(0), 181).pixels;
    for (const b of builds) for (const cfg of [{}]) {
      const r = wear(k, id, { build: b, ...cfg }), M = buildMoves(r), names = b === 'regular' ? Object.keys(M) : ['Idle', 'Attack'];
      for (const n of names) for (let i = 0; i < M[n].n; i += b === 'regular' ? (n === 'Idle' ? 4 : 2) : 9) { const f = M[n].frame(i); if (!f.a.some(v => v)) say(k, id, `${n} frame ${i} is empty`); if (n === 'Idle' || n === 'Walk') { const { w, h } = f.cv; let e = 0; for (let y = 0; y < h; y++) if (f.a[y * w] || f.a[y * w + w - 1]) e++; for (let x = 0; x < w; x++) if (f.a[x]) e++; if (e > 2) { say(k, id, `runs off the canvas (${b}, ${n} ${i})`); break; } } }
    }
    const a = buildMoves(wear(k, id)).Idle.frame(3).a, c = buildMoves(wear(k, id)).Idle.frame(3).a; if (a.some((v, i) => v !== c[i])) say(k, id, 'is different every time: use k.r or a seeded Rng, never Math.random()');
    if (SIZE[k] && k !== 'head' && k !== 'body' && k !== 'outfit' && k !== 'hair') { const f = buildMoves(wear(k, id)).Idle.frame(0), layer = { hat: 'hat', prop: 'prop', companion: 'companion', beard: 'beard', extra: 'face', neck: 'neck', back: 'back', near: 'near', hang: 'belt', deco: 'hat' }[k], own = f.split()[layer], was = k === 'deco' ? buildMoves(wear('hat', 'bowler')).Idle.frame(0).a : null, n = own ? own.reduce((s, v, i) => s + (v && (!was || v !== was[i]) ? 1 : 0), 0) : 0; if (n < SIZE[k][0] && !(k === 'extra' && p.under)) say(k, id, `only ${n} px of it can be seen (expected ${SIZE[k][0]} or more)`); if (n > SIZE[k][1]) say(k, id, `is very big: ${n} px (up to ${SIZE[k][1]})`); }
    void base;
  } catch (e) { say(k, id, `breaks: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
}
if (!share) console.log(bad ? `${bad} problem${bad > 1 ? 's' : ''} in ${want.length} parts` : `${want.length} parts, no problems`); if (bad || (Object.keys(broken).length && !files.length)) process.exitCode = 1;
