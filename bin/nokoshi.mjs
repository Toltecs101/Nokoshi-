#!/usr/bin/env node
// The maker on the command line. Needs Node 18 or newer and nothing else.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { PARTS, KINDS, count } from '../parts/index.js';
import { describe, change, lineOf } from '../words/index.js';
import { tidy, pack, isRecipe } from '../words/recipe.js';
import { LOOKS, KINDS_E, EARLY, LIVING, TRICKS, extraCount } from '../words/looks.js';
import { idea } from '../words/ideas.js';
import { promptFor, readAnswer } from '../words/prompt.js';
import { buildMoves, rigOf } from '../rigs/index.js';
import { sheetOf, layersOf, boxOf, crop } from '../engine/sheet.js';
import { gif } from '../engine/gif.js';
import { R64 } from '../engine/palette.js';
import { Rng } from '../engine/kit.js';
import { png } from '../tools/png.mjs';
const ALL = { ...PARTS, ...Object.fromEntries(Object.keys(KINDS_E).map(k => ['early-' + k, EARLY[k]])), ...Object.fromEntries(Object.keys(LIVING).map(k => ['living-' + k, LIVING[k]])), powers: TRICKS };
const HELP = `nokoshi: describe a character, get an animated sprite

  nokoshi "a grumpy fox wizard with an owl"     a sprite sheet, its timing, a GIF, a picture and the recipe
  nokoshi bim.recipe.json                       the same from a recipe
  nokoshi bim.recipe.json --change "red hat"    change something about it
  nokoshi --surprise                            somebody unexpected

  --out DIR        where the files go (out)          --name NAME     call them something
  --seed N         another take on the same words    --takes N       several takes at once
  --look NAME      full, early (bold and simple) or living (an animal and an object in one);
                   without it the words decide
  --moves A,B      only these moves                  --gif A,B|all   which moves become GIFs (Idle)
  --scale N        size of GIFs and pictures (4)     --bg HEX        a palette color behind GIFs
  --layers A,B     layers of these moves as JSON     --recipe-only   print the recipe, draw nothing
  --link URL       print a link to this character in the app at URL

  nokoshi --list [KIND]        every part, or those of one kind: ${Object.keys(ALL).join(' ')}
  nokoshi --prompt "..."       a prompt that lets any AI draw what the library doesn't have; give its answer back as a file`;
const A = process.argv.slice(2), O = {}, words = [], FLAG = ['surprise', 'recipe-only', 'help', 'quiet'];
for (let i = 0; i < A.length; i++) { const m = A[i].match(/^--([a-z-]+)(?:=(.*))?$/); if (!m) { A[i] === '-h' ? (O.help = true) : words.push(A[i]); continue; } O[m[1]] = m[2] ?? (FLAG.includes(m[1]) || A[i + 1] === undefined || (m[1] === 'list' && !Object.hasOwn(ALL, A[i + 1])) ? true : A[++i]); }
const KNOWN = 'surprise recipe-only help quiet out name seed takes moves gif scale bg layers link list prompt change look'.split(' '), odd = Object.keys(O).filter(k => !KNOWN.includes(k)), die = t => { console.error(t); process.exit(1); };
if (odd.length) die(`I don't know --${odd[0]}. Try nokoshi --help`); const num = (k, d) => { if (O[k] === undefined) return d; const n = +O[k]; if (!Number.isInteger(n) || n < 1) die(`--${k} needs a whole number`); return n; };
if (O.look !== undefined && !Object.hasOwn(LOOKS, O.look)) die(`--look needs one of: ${Object.keys(LOOKS).join(', ')}`); if (O.list) { for (const k of O.list === true ? Object.keys(ALL) : [O.list]) console.log(`${k} (${ALL[k].size})\n  ${[...ALL[k].values()].map(p => p.label).join(', ')}\n`); if (O.list === true) console.log(`${count() + extraCount()} parts`); process.exit(0); }
const text = words.join(' ').trim(), say = (...a) => { if (!O.quiet) console.log(...a); };
if (O.prompt) { console.log(promptFor(O.prompt === true ? text || die('--prompt needs a description') : O.prompt)); process.exit(0); }
if (O.help || (!text && !O.surprise)) { console.log(HELP); process.exit(O.help ? 0 : 1); }
const file = words.length === 1 && /\.(json|txt|md)$/i.test(text), scale = num('scale', 4), takes = file ? 1 : num('takes', 1), seed = num('seed'), dir = O.out === undefined ? 'out' : String(O.out); if (O.bg && O.bg !== true && !R64.includes(String(O.bg).replace('#', '').toLowerCase())) die(`--bg ${O.bg} isn't in the palette. It has: ${R64.join(' ')}`);
const pick = (v, all, d) => { if (v === undefined) return d; if (v === true || v === 'all') return all; return String(v).split(',').map(s => all.find(n => n.toLowerCase() === s.trim().toLowerCase()) || die(`There is no move called "${s}". This character has ${all.join(', ')}.`)); };
const r0 = new Rng(seed || (Date.now() % 1e6) + 1), names = new Set();
for (let t = 0; t < takes; t++) {
  let r; if (file) { let raw; try { raw = readFileSync(text, 'utf8'); } catch { die(`I can't read ${text}`); } const o = readAnswer(raw); if (!isRecipe(o)) die(`I can't find a recipe in ${text}`); const q = tidy(o); r = q.recipe; for (const n of q.notes) say('note: ' + n); } else { const s = O.surprise ? idea(r0) : text, d = describe(s, { seed: seed ? seed + t : takes > 1 ? t + 1 : undefined, look: O.look }); r = tidy(d.recipe).recipe; if (O.surprise) say(s); if (t === 0 && d.fixed?.length) say(d.fixed.map(([a, b]) => `read "${a}" as "${b}"`).join(', ')); if (t === 0 && d.unknown.length) say(`don't know: ${d.unknown.join(', ')}`); if (t === 0) for (const h of d.heard) if (h.skipped) say(`left out: ${h.label}`); }
  if (O.change) { const c = change(r, String(O.change)); r = tidy(c.recipe).recipe; if (c.unknown.length) say(`don't know: ${c.unknown.join(', ')}`); for (const h of c.heard) if (h.skipped) say(`left out: ${h.label}`); } if (O.name && O.name !== true) r.name = String(O.name).slice(0, 24); if (O.link) console.log(`${String(O.link).replace(/#.*$/, '')}#c-${pack(r)}`); if (O['recipe-only']) { console.log(JSON.stringify(r, null, 1)); continue; }
  const M = buildMoves(r), rig = rigOf(r), all = Object.keys(M), only = pick(O.moves, all, all), G = pick(O.gif, all, ['Idle']), L = pick(O.layers, all, []); let n = r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'nokoshi'; if (names.has(n)) n += '-' + (t + 1); names.add(n); mkdirSync(dir, { recursive: true });
  const wrote = [], put = (f, b) => { writeFileSync(join(dir, f), b); wrote.push(f); }, s = sheetOf(M, r.name, rig, { only }); put(n + '.png', png(s.a, s.w, s.h)); put(n + '.json', JSON.stringify(s.data, null, 1)); put(n + '.recipe.json', JSON.stringify(r, null, 1));
  const still = M.Idle.frame(0).a, b0 = boxOf([still], rig.W, rig.H); put(n + '-picture.png', png(crop(still, rig.W, b0), b0[2] - b0[0] + 1, b0[3] - b0[1] + 1, scale)); const slug = m => m.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  for (const m of G) { const F = Array.from({ length: M[m].n }, (_, i) => M[m].frame(i).a), b = boxOf(F, rig.W, rig.H), p = [Math.max(0, b[0] - 4), Math.max(0, b[1] - 4), Math.min(rig.W - 1, b[2] + 4), Math.min(rig.H - 1, b[3] + 4)]; put(`${n}-${slug(m)}.gif`, gif(F.map(a => crop(a, rig.W, p)), p[2] - p[0] + 1, p[3] - p[1] + 1, { ms: M[m].ms, scale, bg: O.bg && O.bg !== true ? String(O.bg).replace('#', '').toLowerCase() : null })); }
  for (const m of L) put(`${n}-${slug(m)}-layers.json`, JSON.stringify(layersOf(M[m], r.name, rig, R64))); say(`${r.name}: ${r.line || lineOf(r)}\n  ${only.length} moves (${only.join(', ')})\n  ${dir}/ ${wrote.join(' ')}`);
}
