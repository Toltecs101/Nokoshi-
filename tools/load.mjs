// Loads every file of parts, and keeps going if one of them is broken, so several people can write parts at the same time.
import { readdirSync, readFileSync } from 'node:fs'; import { PARTS } from '../parts/registry.js';
const dir = new URL('../parts/', import.meta.url), skip = new Set(['index.js', 'registry.js', 'kit.js']);
/** broken: file -> error. partsOf: file -> [[kind, id], ...] */
export const broken = {}, partsOf = {}; const all = () => Object.entries(PARTS).flatMap(([k, m]) => [...m.keys()].map(i => [k, i])); let known = new Set();
// files that others import go first, so that each part is counted under the file it is written in
const files = readdirSync(dir).filter(f => f.endsWith('.js') && !skip.has(f)).sort(), needs = Object.fromEntries(files.map(f => [f, [...readFileSync(new URL(f, dir), 'utf8').matchAll(/from '\.\/([\w-]+\.js)'/g)].map(m => m[1]).filter(n => files.includes(n))])), order = [], visit = (f, up = []) => { if (order.includes(f) || up.includes(f)) return; needs[f].forEach(n => visit(n, [...up, f])); order.push(f); }; files.forEach(f => visit(f));
for (const f of order) try { await import(new URL(f, dir)); } catch (e) { broken[f] = e; console.error(`! parts/${f} does not load: ${e.message}`); } finally { const now = all(); partsOf[f] = now.filter(p => !known.has(p.join())); known = new Set(now.map(p => p.join())); }
