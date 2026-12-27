// Contact sheets, to look at parts and characters while drawing them.
//   node tools/sheet.mjs part hat wizard cowboy        every hat named (or all of a kind if none are named) on a plain person
//   node tools/sheet.mjs file parts/hats-jobs.js       every part a file defines
//   node tools/sheet.mjs recipe my.json                one character, enlarged, with its detail numbers
//   node tools/sheet.mjs move my.json Attack           every frame of a move
//   node tools/sheet.mjs say "a grumpy chef" "..."     characters from descriptions
// Options: --scale 3  --cols 6  --out sheet.png  --frame 0  --build child  --crop full|head|body  --recipe '{"hat":"bell"}' (merged into the test person)
import { writeFileSync, readFileSync } from 'node:fs';
import { png } from './png.mjs';
import { stats, Cv } from '../engine/kit.js';
import { text, textWidth } from '../engine/draw.js';
import { PARTS, KINDS } from '../parts/registry.js';
import { c } from '../engine/palette.js';
const argv = process.argv.slice(2), opt = {}, args = []; for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = argv[++i]; else args.push(argv[i]);
const { drawFrame, buildMoves } = await import('../rigs/index.js'); const { partsOf } = await import('./load.mjs');
export const TESTER = { body: 'person', build: opt.build || 'regular', seed: 7, colors: { skin: 'peach', hair: 'copper', a: 'teal', b: 'mustard', d: 'red', m: 'gold', pants: 'navy', boots: 'leather', iris: 'blue' }, head: 'human', nose: 'ball', mood: 'calm', brow: 'calm', mouth: 'smile', hair: 'short', outfit: 'coat', feet: 'boots' };
const sample = (kind, id) => { const r = structuredClone(TESTER), P = PARTS[kind].get(id), pre = { deco: { hat: 'bowler' } }[kind] || {}; Object.assign(r, pre, P.sample || {}); if (['back', 'deco', 'extra', 'hang'].includes(kind)) r[kind] = [id]; else if (kind === 'companion') r.companions = [id]; else r[kind] = id; if (kind === 'body') { for (const x of ['hat', 'prop', 'hair']) delete r[x]; r.colors = { ...r.colors, skin: P.skin || 'orange', iris: P.iris || 'brown' }; } if (kind === 'head' && P.skin) { r.colors = { ...r.colors, skin: P.skin, iris: P.iris || 'brown' }; r.nose = P.nose || r.nose; r.mouth = P.mouth || r.mouth; r.hair = P.hair ?? r.hair; } if (opt.recipe) Object.assign(r, JSON.parse(opt.recipe)); return r; };
const crops = { full: [82, 74, 224, 186], head: [104, 66, 216, 168], body: [96, 130, 206, 186], wide: [40, 40, 250, 190] };
function sheet(frames, labels, { cols = +(opt.cols || Math.min(6, Math.ceil(Math.sqrt(frames.length * 1.4)))), scale = +(opt.scale || 3), box = crops[opt.crop || 'full'], out = opt.out || 'sheet.png' } = {}) {
  const w = box[2] - box[0], h = box[3] - box[1] + 8, n = frames.length, rows = Math.ceil(n / cols), W = w * cols, H = h * rows, a = new Uint8Array(W * H).fill(c('7f708a'));
  frames.forEach((f, k) => { const X = k % cols * w, Y = (k / cols | 0) * h; for (let y = box[1]; y < box[3]; y++) for (let x = box[0]; x < box[2]; x++) { const v = f.a[y * f.cv.w + x]; if (v) a[(Y + y - box[1]) * W + X + x - box[0]] = v; } const cv = new Cv(w, 8), q = cv.part(), s = String(labels[k] || '').toUpperCase().slice(0, w / 4 | 0); text(q, 2, 1, s, 'ffffff'); q.m.each((x, y) => { a[(Y + h - 8 + y) * W + X + x] = q.a[y * w + x]; }); });
  writeFileSync(out, png(a, W, H, scale, '7f708a')); console.log(`${out}: ${n} pictures, ${W * scale} x ${H * scale}`);
}
const fr = +(opt.frame || 0), show = list => { const F = [], L = []; for (const [kind, id] of list) { try { const f = drawFrame(sample(kind, id), 'Idle', fr); F.push(f); L.push(id); const s = stats(f, 181); if (opt.numbers) console.log(id.padEnd(18), JSON.stringify(s)); } catch (e) { console.log(`BROKEN ${kind} ${id}: ${e.stack.split('\n').slice(0, 4).join(' | ')}`); } } if (F.length) sheet(F, L); };
const [cmd, ...rest] = args;
if (cmd === 'part') { const [kind, ...ids] = rest; if (!KINDS[kind]) throw new Error('kinds: ' + Object.keys(KINDS).join(' ')); show((ids.length ? ids : [...PARTS[kind].keys()]).map(i => [kind, i])); }
else if (cmd === 'file') { const L = partsOf[rest[0].split(/[\\/]/).pop()] || []; const only = rest.slice(1); show(only.length ? L.filter(l => only.includes(l[1])) : L); }
else if (cmd === 'recipe' || cmd === 'move') { const r = { ...TESTER, ...JSON.parse(rest[0].trim().startsWith('{') ? rest[0] : readFileSync(rest[0], 'utf8')) }; if (cmd === 'recipe') { const f = drawFrame(r, 'Idle', fr); sheet([f], [r.name || ''], { cols: 1, scale: +(opt.scale || 6) }); console.log(JSON.stringify(stats(f, 181))); } else { const M = buildMoves(r)[rest[1] || 'Idle']; const N = M.ms.length; sheet(Array.from({ length: N }, (_, i) => M.frame(i)), M.ms.map((t, i) => `${i} ${t}MS`), { box: crops[opt.crop || 'wide'], scale: +(opt.scale || 2) }); } }
else if (cmd === 'say') { const { describe } = await import('../words/index.js'); const R = rest.map(s => describe(s)); sheet(R.map(r => drawFrame(r.recipe, 'Idle', fr)), R.map(r => r.recipe.name)); R.forEach((r, i) => console.log('\n' + rest[i] + '\n  ' + JSON.stringify(r.recipe) + (r.unknown?.length ? '\n  not understood: ' + r.unknown.join(', ') : ''))); }
else console.log('part KIND [ids] | file FILE [ids] | recipe FILE | move FILE NAME | say "..."');
void textWidth;
