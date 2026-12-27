// The page's side of the drawing queue: promises in, canvases out.
import { RGB } from '../engine/palette.js';
const wait = new Map(); let n = 0, send = null, worker = null, quiet = 0; const early = [];
function got(m) { if (m.ready) return; const w = wait.get(m.id); if (!w) return; if (m.first) return w.first?.(m.first); wait.delete(m.id); m.error ? w.no(new Error(m.error)) : w.ok(m.done); }
const local = () => import('./draw.js').then(d => { d.listen(got); send = d.ask; early.splice(0).forEach(send); });
function hire() { try { const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); let up = false; w.onmessage = e => { quiet = 0; if (!up) { up = true; worker = w; send = q => w.postMessage(q); early.splice(0).forEach(send); } got(e.data); }; w.onerror = () => { if (!up) { up = true; local(); } }; } catch { local(); } }
hire();
// Between two steps the worker answers a ping. If it says nothing at all for about 16 seconds, it hangs on something that can't be drawn: a new one takes over.
setInterval(() => { if (!worker || !wait.size) { quiet = 0; return; } if (++quiet < 9) { worker.postMessage({ ping: true }); return; } worker.terminate(); worker = send = null; quiet = 0; const L = [...wait.values()]; wait.clear(); hire(); for (const w of L) w.no(Object.assign(new Error('That takes too long to draw.'), { stuck: true })); }, 2000);
/** Ask for something. The promise has an id and a drop() that takes the request back. */
export function ask(q, first) { const id = ++n, p = new Promise((ok, no) => wait.set(id, { ok, no, first })); const m = { ...q, id }; if (send) send(m); else early.push(m); p.drop = () => { wait.delete(id); const i = early.indexOf(m); if (i >= 0) early.splice(i, 1); else send?.({ drop: id }); }; return p; }
const RGBA = new Uint32Array(65); { const v = new DataView(RGBA.buffer), le = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1; for (let i = 1; i < 65; i++) { const [r, g, b] = RGB[i]; v.setUint32(i * 4, le ? (255 << 24 | b << 16 | g << 8 | r) >>> 0 : (r << 24 | g << 16 | b << 8 | 255) >>> 0, le); } }
/** Palette indexes to a canvas, one pixel each. */
export function canvasOf(a, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); new Uint32Array(d.data.buffer).set(Uint32Array.from(a, v => RGBA[v])); g.putImageData(d, 0, 0); return c; }
export const still = (recipe, o = {}) => { const p = ask({ do: 'still', recipe, ...o }), r = p.then(d => ({ ...d, canvas: canvasOf(d.a, d.w, d.h) })); r.drop = p.drop; return r; };
export const icons = recipe => ask({ do: 'icons', recipe }).then(o => Object.fromEntries(Object.entries(o).map(([k, d]) => [k, canvasOf(d.a, d.w, d.h)])));
/** Paint a small canvas into another one at the largest whole scale that fits, standing on its lower edge. */
export function fit(cv, src, { cssW, cssH, floor = 0, most = 99 }) { const r = Math.min(3, window.devicePixelRatio || 1), W = Math.round(cssW * r), H = Math.round(cssH * r), s = Math.max(1, Math.min(most * r, Math.floor(Math.min(W / src.width, (H - floor * r) / src.height)))); cv.width = W; cv.height = H; cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px'; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const w = src.width * s, h = src.height * s, k = Math.min(1, W / w, H / h); g.drawImage(src, Math.round((W - w * k) / 2), Math.round(H - floor * r - h * k), Math.round(w * k), Math.round(h * k)); }
