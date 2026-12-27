// Looks at living objects, beside the real cast members of the family.
//   node tools/look-living.mjs --out look.png                          12 random ones (--n 20 --seed 1)
//   node tools/look-living.mjs snail+toaster ant+globe pianohippo      the ones named (carrier+thing, or a whole)
//   node tools/look-living.mjs snail thing:camera                      everything that fits a carrier, a thing with every carrier
//   node tools/look-living.mjs '{"living":{...},"colors":{...}}'       a recipe
//   node tools/look-living.mjs --move Attack snail+toaster             every frame of a move (or --move all: eight frames of all nine)
//   node tools/look-living.mjs --check [ids...]                        every part in every move: not empty, on the canvas, repeatable, nothing left bare
// Options: --scale 3 --cols 6 --frame 0 --cast 0|1 (default 1) --out file.png --mood angry
import { writeFileSync, readFileSync } from 'node:fs';
import zlib from 'node:zlib';
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { png } from './png.mjs';
import { Cv } from '../engine/kit.js';
import { text } from '../engine/draw.js';
import { RGB, SHADOW, C } from '../engine/palette.js';
import { moves, random, pairs, W, H, G, CX } from '../rigs/living.js';
import { LIVING } from '../parts/living/registry.js';
export const FAMILY = 'presso dubb rulo sandro glitz strobo oolong faro klak polka kuku pikka poltra'.split(' ');
const argv = process.argv.slice(2), opt = {}, args = []; for (let i = 0; i < argv.length; i++) if (argv[i] === '--check') opt.check = 1; else if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = argv[++i]; else args.push(argv[i]);
const seed = +(opt.seed || 1);
/** What a word on the command line means: a list of recipes. */
export function read(a, k = 0) { if (a.startsWith('{')) return [{ look: 'living', seed, colors: {}, ...JSON.parse(a) }]; if (LIVING.whole.has(a)) return [random(seed + k, { whole: a })]; const [ca, th] = a.split('+'); if (th) return [random(seed + k, { carrier: ca, thing: th })]; const T = a.replace('thing:', ''); if (!LIVING.carrier.has(T) && !LIVING.thing.has(T)) throw new Error(`no living object called "${a}"`); return pairs().filter(p => LIVING.carrier.has(T) ? p[0] === T : p[1] === T).map(([x, y], j) => random(seed + k + j, { carrier: x, thing: y })); }
const name = r => (r.living.whole || `${r.living.carrier}+${r.living.thing}`);
// ---------- the cast
function unpng(path) { // indexed or RGBA, 8 bits, no interlace: what cast/sprites holds
  const b = readFileSync(path); let p = 8, w, h, type, bits, pl, tr = Buffer.alloc(0); const id = []; while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bits = d[8]; type = d[9]; } else if (t === 'PLTE') pl = d; else if (t === 'tRNS') tr = d; else if (t === 'IDAT') id.push(d); p += n + 12; }
  const raw = zlib.inflateSync(Buffer.concat(id)), ch = { 3: 1, 2: 3, 6: 4 }[type], bpp = Math.max(1, ch * bits >> 3), row = Math.ceil(w * ch * bits / 8), o = new Uint8Array(row * h); for (let y = 0; y < h; y++) { const f = raw[y * (row + 1)]; for (let x = 0; x < row; x++) { const v = raw[y * (row + 1) + 1 + x], A = x >= bpp ? o[y * row + x - bpp] : 0, B = y ? o[(y - 1) * row + x] : 0, D = x >= bpp && y ? o[(y - 1) * row + x - bpp] : 0; let q = 0; if (f === 1) q = A; else if (f === 2) q = B; else if (f === 3) q = (A + B) >> 1; else if (f === 4) { const e = A + B - D, i = Math.abs(e - A), j = Math.abs(e - B), k = Math.abs(e - D); q = i <= j && i <= k ? A : j <= k ? B : D; } o[y * row + x] = v + q; } }
  const near = new Map(), ix = (r, g, u) => { const key = r << 16 | g << 8 | u; if (!near.has(key)) { let best = 0, bd = 1e9; for (let i = 1; i < 65; i++) { const d = (RGB[i][0] - r) ** 2 + (RGB[i][1] - g) ** 2 + (RGB[i][2] - u) ** 2; if (d < bd) { bd = d; best = i; } } near.set(key, best); } return near.get(key); };
  const a = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (type === 3) { const v = bits === 8 ? o[y * row + x] : o[y * row + (x * bits >> 3)] >> (8 - bits - (x * bits & 7)) & ((1 << bits) - 1); if ((tr[v] ?? 255) > 127) a[y * w + x] = ix(pl[v * 3], pl[v * 3 + 1], pl[v * 3 + 2]); } else { const k = (y * w + x) * ch; if (ch < 4 || o[k + 3] > 127) a[y * w + x] = ix(o[k], o[k + 1], o[k + 2]); } } return { a, w, h };
}
function cast(id) { const url = new URL('../cast/', import.meta.url), find = o => { if (!o || typeof o !== 'object') return null; if (o.id === id && o.an) return o; for (const v of Object.values(o)) { const r = find(v); if (r) return r; } return null; }, m = find(JSON.parse(readFileSync(new URL('cast.json', url)))), s = unpng(new URL(`sprites/${id}.png`, url)); return { a: Uint8Array.from({ length: m.w * m.h }, (_, i) => s.a[(m.an[0].r * m.h + (i / m.w | 0)) * s.w + i % m.w]), w: m.w, h: m.h, cx: m.cx, g: m.g }; }
// ---------- pictures
const BOX = opt.move ? [128, 128, 130] : [64, 60, 96];                                     // px left and right of the middle, and above the floor
function sheet(cells, cols, scale, out) { const [l, r, up] = BOX, w = l + r, h = up + 18, rows = Math.ceil(cells.length / cols), SW = w * cols, SH = h * rows, a = new Uint8Array(SW * SH); cells.forEach(({ f, label }, k) => { if (!f) return; const X = k % cols * w, Y = (k / cols | 0) * h; for (let y = 0; y < up + 8; y++) for (let x = 0; x < w; x++) { const sx = f.cx - l + x, sy = f.g - up + y; if (sx >= 0 && sy >= 0 && sx < f.w && sy < f.h) { const v = f.a[sy * f.w + sx]; if (v) a[(Y + y) * SW + X + x] = v; } } const cv = new Cv(w, 7), q = cv.part(); text(q, 3, 1, String(label).toUpperCase().slice(0, w / 4 | 0), '3e3546'); q.m.each((x, y) => { a[(Y + h - 9 + y) * SW + X + x] = q.a[y * w + x]; }); });
  writeFileSync(out, png(a, SW, SH, scale, 'c7dcd0')); console.log(`${out}: ${cells.length} pictures, ${SW * scale} x ${SH * scale}`); }
const cell = (f, label) => ({ f: { a: f.a, w: W, h: H, cx: CX, g: G }, label });

if (opt.check || opt.share) {
  const want = args.length ? args : null, all = [...pairs().map(p => p.join('+')), ...LIVING.whole.keys()].filter(n => !want || want.some(w => n === w || n.split('+').includes(w)));
  if (!opt.share && all.length > 8) { const n = Math.min(4, availableParallelism()), codes = await Promise.all(Array.from({ length: n }, (_, i) => new Promise(ok => fork(new URL(import.meta.url), ['--share', `${i}/${n}`, ...args], { stdio: 'inherit' }).on('exit', ok)))); console.log(codes.some(Boolean) ? 'Problems listed above.' : `${all.length} living objects in nine moves, no problems`); process.exit(codes.some(Boolean) ? 1 : 0); }
  const [si, sn] = (opt.share || '0/1').split('/').map(Number); let bad = 0; const say = (n, m) => { bad++; console.log(`${n}: ${m}`); }, S = C.get(SHADOW);
  if (!si) { for (const [kind, map] of Object.entries(LIVING)) { const seen = {}; for (const p of map.values()) { if (!p.tags.length) say(p.id, 'has no tags'); if (kind !== 'carrier' && !p.shot) say(p.id, 'has no shot'); for (const w of p.words) { if (seen[w]) say(p.id, `the word "${w}" already belongs to ${seen[w]}`); seen[w] = p.id; } } } }
  for (const n of all.filter((_, i) => i % sn === si)) { const [ca, th] = n.split('+'), r = random(7, th ? { carrier: ca, thing: th } : { whole: n }); try {
    const M = moves(r), N = moves(structuredClone(r)); if (Object.keys(M).join() !== 'Idle,Walk,Run,Attack,Power,Jump,Hurt,Cheer,Fall') say(n, 'does not have the nine moves');
    for (const m in M) { const u = new Set(); for (let i = 0; i < M[m].n; i++) { const f = M[m].frame(i), own = f.split(); let ink = 0; for (const v of f.a) if (v && v !== S) ink++; if (ink < 700) say(n, `${m} ${i}: only ${ink} px`); if (th && !own.object && !(m === 'Hurt' && i === 0)) say(n, `${m} ${i}: the object can't be seen`); if (th && !own.animal && m !== 'Hurt') say(n, `${m} ${i}: the animal can't be seen`); for (let x = 0; x < W; x++) if (f.a[x] || f.a[W + x] || f.a[(H - 1) * W + x]) { say(n, `${m} ${i}: touches the top or bottom`); break; } for (let y = 0; y < H; y++) if (f.a[y * W] || f.a[y * W + W - 1]) { say(n, `${m} ${i}: touches a side`); break; } u.add(f.a.join('')); }
      if (M[m].loop && u.size < M[m].n * .5) say(n, `${m}: hardly moves (${u.size} different frames)`); for (const i of [M[m].n - 1, 1]) if (N[m].frame(i).a.some((v, j) => v !== M[m].frame(i).a[j])) say(n, `${m} ${i}: comes out different the second time`); }
  } catch (e) { say(n, 'breaks: ' + e.stack.split('\n').slice(0, 3).join(' | ')); } }
  if (!opt.share) console.log(bad ? `${bad} problems` : `${all.length} living objects in nine moves, no problems`); process.exitCode = bad ? 1 : 0;
} else {
  const R = args.length ? args.flatMap((a, k) => read(a, k)) : Array.from({ length: +(opt.n || 12) }, (_, i) => random(seed + i)), out = opt.out || 'living.png'; if (opt.mood) R.forEach(r => { r.mood = opt.mood; });
  if (opt.move) { const cells = [], all = opt.move === 'all', cols = +(opt.cols || (all ? 8 : 6)); for (const r of R) { const M = moves(r); for (const m of all ? Object.keys(M) : [opt.move]) { const n = all ? 8 : M[m].n; for (let j = 0; j < n; j++) { const i = all ? Math.floor(j * M[m].n / 8) : j; cells.push(cell(M[m].frame(i), `${m} ${i} ${M[m].ms[i]}ms`)); } while (cells.length % cols) cells.push({}); } } sheet(cells, cols, +(opt.scale || 2), out); }
  else { const mine = R.map(r => cell(moves(r).Idle.frame(+(opt.frame || 0)), name(r))), them = opt.cast === '0' ? [] : FAMILY.map(id => ({ f: cast(id), label: id })), cells = []; // one of theirs after every two of ours, so the eye has to compare
    if (opt.cast === '0') cells.push(...mine); else for (let i = 0, j = 0; i < mine.length || (j < them.length && !args.length && j < 6);) { if (i < mine.length) cells.push(mine[i++]); if (i < mine.length) cells.push(mine[i++]); if (j < them.length) cells.push(them[(j++ * 5 + seed) % them.length]); } sheet(cells, +(opt.cols || 5), +(opt.scale || 3), out); }
}
