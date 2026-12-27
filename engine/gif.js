// A small GIF writer for frames of palette indexes. gif(frames, w, h, {ms, scale, bg}) returns the bytes. 0 is transparent unless bg is given.
// GIF counts in hundredths of a second, so 65 ms becomes 60 or 70; the running error is carried over and the loop keeps its length.
import { RGB, c } from './palette.js';
export function gif(frames, w, h, { ms = [], scale = 1, bg = null } = {}) {
  const W = w * scale, H = h * scale, out = [], u16 = v => out.push(v & 255, v >> 8), str = s => { for (const ch of s) out.push(ch.charCodeAt(0)); };
  str('GIF89a'); u16(W); u16(H); out.push(0xf6, 0, 0); const B = bg ? RGB[c(bg)] : [0, 0, 0]; for (let i = 0; i < 128; i++) { const p = i === 0 ? B : RGB[i] || [0, 0, 0]; out.push(p[0], p[1], p[2]); }
  out.push(0x21, 0xff, 11); str('NETSCAPE2.0'); out.push(3, 1, 0, 0, 0); let late = 0;
  frames.forEach((a, n) => { const want = (ms[n] ?? 100) / 10 + late, d = Math.max(2, Math.round(want)); late = want - d; out.push(0x21, 0xf9, 4, bg ? 4 : 9); u16(d); out.push(0, 0, 0x2c); u16(0); u16(0); u16(W); u16(H); out.push(0); lzw(a, w, h, scale, out); });
  out.push(0x3b); return Uint8Array.from(out);
}
function lzw(a, w, h, s, out) {
  const MIN = 7, CLR = 128, END = 129; out.push(MIN); let size = 8, next = 130, dict = new Map(), buf = 0, bits = 0, block = [];
  const flush = () => { if (block.length) { out.push(block.length); for (const b of block) out.push(b); block = []; } }, emit = v => { buf |= v << bits; bits += size; while (bits >= 8) { block.push(buf & 255); buf >>>= 8; bits -= 8; if (block.length === 255) flush(); } };
  emit(CLR); let cur = -1;
  for (let y = 0; y < h; y++) for (let r = 0; r < s; r++) for (let x = 0; x < w; x++) for (let q = 0; q < s; q++) {
    const v = a[y * w + x]; if (cur < 0) { cur = v; continue; } const k = cur * 128 + v, f = dict.get(k); if (f !== undefined) { cur = f; continue; }
    emit(cur); if (next < 4096) { dict.set(k, next++); if (next - 1 === 1 << size && size < 12) size++; } else { emit(CLR); dict = new Map(); next = 130; size = 8; } cur = v;
  }
  emit(cur); emit(END); if (bits) { block.push(buf & 255); } flush(); out.push(0);
}
