// Writes PNG and reads the cast's PNGs without any dependency.
import zlib from 'node:zlib';
import { RGB } from '../engine/palette.js';
const T = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = b => { let c = -1; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (t, d) => { const o = Buffer.alloc(12 + d.length); o.writeUInt32BE(d.length, 0); o.write(t, 4, 'latin1'); d.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + d.length)), 8 + d.length); return o; };
/** Palette indexes (0 = empty) to a small indexed PNG. scale: whole number. bg: hex or null for transparent. */
export function png(a, w, h, scale = 1, bg = null) {
  const W = w * scale, H = h * scale, raw = Buffer.alloc((W + 1) * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) raw[y * (W + 1) + 1 + x] = a[(y / scale | 0) * w + (x / scale | 0)];
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 3; const pl = Buffer.alloc(65 * 3), b = bg ? [0, 2, 4].map(i => parseInt(bg.slice(i, i + 2), 16)) : [0, 0, 0]; pl.set(b, 0); for (let i = 1; i < 65; i++) pl.set(RGB[i], i * 3);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('PLTE', pl), ...(bg ? [] : [chunk('tRNS', Buffer.from([0]))]), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
