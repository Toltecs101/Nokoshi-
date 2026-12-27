// The stage: sky, floor and one animated character whose planted feet never slide, because the marks on the floor move exactly as far as they do.
const MARK = [[3, 1, 5, 0], [17, 4, 3, 1], [29, 2, 8, 0], [46, 1, 2, 1], [58, 5, 6, 0], [71, 3, 3, 1]];
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export class Stage {
  /** view: a canvas. onframe(i) is called whenever another frame is shown. */
  constructor(view, onframe = () => {}) { this.view = view; this.g = view.getContext('2d'); this.on = onframe; this.play = !calm; this.f = 0; this.t = 0; this.laps = 0; this.last = 0; this.m = null; new ResizeObserver(() => this.draw()).observe(view); this.io = true; new IntersectionObserver(e => { this.io = e.at(-1).isIntersecting; }).observe(view); requestAnimationFrame(n => { this.last = n; this.tick(n); }); }
  /** m: {n, ms, go, box: [x0,y0,x1,y1], fit: a box to choose the size by, cx, ground, put(g, i, x, y, s)}. keep: carry on from the same moment. */
  show(m, keep = false) { this.m = m; if (!keep || this.f >= m.n) { this.f = 0; this.t = 0; this.laps = 0; } this.draw(); this.on(this.f); }
  set(i) { this.f = (i + this.m.n) % this.m.n; this.t = 0; this.draw(); this.on(this.f); }
  tick(n) { const dt = Math.min(100, n - this.last), m = this.m; this.last = n; if (this.play && m && m.n > 1 && this.io) { this.t += dt; let ch = false; while (this.t >= m.ms[this.f]) { this.t -= m.ms[this.f]; this.f = (this.f + 1) % m.n; if (!this.f) this.laps++; ch = true; } if (ch) { this.draw(); this.on(this.f); } } requestAnimationFrame(x => this.tick(x)); }
  draw() {
    const m = this.m, v = this.view, g = this.g, r = Math.min(3, window.devicePixelRatio || 1), W = Math.round(v.clientWidth * r), H = Math.round(v.clientHeight * r); if (!W) return; if (v.width !== W || v.height !== H) { v.width = W; v.height = H; } g.imageSmoothingEnabled = false;
    g.fillStyle = '#868686'; g.fillRect(0, 0, W, H); if (!m) { g.fillStyle = '#584b5a'; g.fillRect(0, H * .84, W, H); return; }
    const b = m.box, q = m.fit || b, size = z => Math.min(W / (z[2] - z[0] + 12), H / (z[3] - z[1] + 16)), s = Math.max(1, Math.floor(Math.min(size(b), size(q) * (m.zoom || 1)))), x = Math.round((W - (b[2] - b[0]) * s) / 2 - b[0] * s + m.cx * s), y = H - Math.max(4, b[3] - m.ground + 5) * s;
    g.fillStyle = '#584b5a'; g.fillRect(0, y - 3 * s, W, H); if (m.go) { const go = Math.round((this.laps * m.n + this.f) * m.go), P = 80; for (let o = Math.round(x / s) - P * Math.ceil(x / s / P + 1); o * s < W; o += P) for (const [mx, my, w, l] of MARK) { const X = o + ((mx + go) % P + P) % P; g.fillStyle = l ? '#7f708a' : '#3e3546'; g.fillRect(X * s, y + (my - 2) * s, w * s, s); } }
    m.put(g, this.f, x, y, s);
  }
}
