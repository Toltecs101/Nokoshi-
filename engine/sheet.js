// Everything a game needs from a character: one sheet with a row for each move, the timing, and the layers.
// The numbers mean the same as in skills/nokoshi/references/game.md, so both kinds of export work with the same code.
/** The smallest box that holds every frame: [x0, y0, x1, y1], ends included. */
export function boxOf(frames, w, h) { let x0 = w, y0 = h, x1 = -1, y1 = -1; for (const a of frames) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? [0, 0, 0, 0] : [x0, y0, x1, y1]; }
export function crop(a, w, [x0, y0, x1, y1]) { const W = x1 - x0 + 1, H = y1 - y0 + 1, o = new Uint8Array(W * H); for (let y = 0; y < H; y++) o.set(a.subarray((y0 + y) * w + x0, (y0 + y) * w + x1 + 1), y * W); return o; }
/** M: what buildMoves(recipe) returned. Gives {a, w, h, data}: a sheet of palette indexes and its JSON. */
export function sheetOf(M, name, { CX, G, W, H }, { only = null, pad = 1 } = {}) {
  const list = Object.values(M).filter(m => !only || only.includes(m.name)), all = list.map(m => Array.from({ length: m.n }, (_, i) => m.frame(i).a)), b = boxOf(all.flat(), W, H), box = [Math.max(0, b[0] - pad), Math.max(0, b[1] - pad), Math.min(W - 1, b[2] + pad), Math.min(H - 1, b[3] + pad)], w = box[2] - box[0] + 1, h = box[3] - box[1] + 1, cols = Math.max(...list.map(m => m.n)), a = new Uint8Array(w * cols * h * list.length);
  all.forEach((F, r) => F.forEach((f, c) => { const q = crop(f, W, box); for (let y = 0; y < h; y++) a.set(q.subarray(y * w, y * w + w), (r * h + y) * w * cols + c * w); }));
  return { a, w: w * cols, h: h * list.length, box, data: { name, frame: [w, h], anchor: [CX - box[0], G - box[1]], faces: 'left', moves: Object.fromEntries(list.map((m, r) => [m.name, { row: r, frames: m.n, ms: m.ms, floor_px_per_frame: m.go || 0 }])) } };
}
const ALPHA = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+*';
/** One move as layers for a sprite editor: rows of text, one letter for each palette colour, '.' for empty. Stacked bottom to top they give the exact frame. */
export function layersOf(m, name, { CX, G, W, H }, palette) {
  const fr = Array.from({ length: m.n }, (_, i) => m.frame(i)), box = boxOf(fr.map(f => f.a), W, H), w = box[2] - box[0] + 1, names = []; const parts = fr.map(f => f.split()); for (const p of parts) for (const k in p) if (!names.includes(k)) names.push(k);
  const rows = a => { const q = crop(a, W, box), o = []; for (let y = 0; y < q.length / w; y++) o.push(Array.from(q.subarray(y * w, y * w + w), v => (v ? ALPHA[v - 1] : '.')).join('')); return o; };
  return { format: 'nokoshi-layers', name, move: m.name, size: [w, box[3] - box[1] + 1], anchor: [CX - box[0], G - box[1]], palette: Object.fromEntries(palette.map((h, i) => [ALPHA[i], '#' + h])), layers: names, frames: parts.map((p, i) => ({ ms: m.ms[i], layers: Object.fromEntries(Object.entries(p).map(([k, a]) => [k, rows(a)])) })) };
}
