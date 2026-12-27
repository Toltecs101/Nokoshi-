// Everything that isn't a person: four legs, no legs, wings, tentacles, teapots. The body is itself a part (kind 'body') that draws its own anatomy
// from one shared set of pose values and says where its head, back and mouth are, so any hat, face extra or companion fits on it.
import { Cv, Frame, rnd, min, max, abs, shear, shadow, sin, PI } from '../engine/kit.js';
import { ramp, SKIN } from '../engine/palette.js';
import { pattern, print, recolor, textWidth } from '../engine/draw.js';
import { get } from '../parts/registry.js';
import { runOps } from './custom.js';
import { context as personContext, paintFor, patternOf, backs } from './person.js';
export { paintFor };
export const W = 256, H = 200, CX = 150, G = 180;
export const context = personContext;
const cv = new Cv(W, H), part = (kind, id) => !id || id === 'none' ? null : get(kind, id);
export const BASE = {
  x: 0, y: 0, sq: 0, st: 0, pitch: 0,        // place; height above the floor; px it is squashed; px it is stretched forward; tilt (minus is nose up)
  hat: 0, ring: 0,                            // the hat is late by this many px; its tilt
  gait: 'stand', f: 0,                        // stand, walk (f 0..7), run (f 0..5), air
  mood: null, mouth: null, look: 0, jaw: 0,   // jaw 0..1: how far the mouth is open
  head: [0, 0], phase: 0, wind: .12, swing: 0, flap: 0, glow: 0, c: {}, shw: 1, i: 0, n: 24,
};
/** Where a word fits on a body: on the flank of an animal, on the calmest place beside the face of a thing. From the chin; b is the body standing still. */
function labelAt(b, s) {
  const at = b.at || {}, chin = at.chin || [CX, G - 20], eye = at.eye || chin, headed = b.layers.some(l => l?.name === 'head'); if (headed && b.ride) return [b.ride[0] - 4 - chin[0], b.ride[1] + 6 - chin[1]];
  const i0 = b.layers.findIndex(l => l?.name === 'body'), q = (b.layers[i0] || b.layers.find(l => l?.q)).q, front = b.layers.slice(i0 + 1).filter(l => l?.q).map(l => l.q), w = textWidth(s), box = q.m.box(); let best = [3, 1], low = 1e9;
  for (let y = box[1] + 1; y < box[3] - 5; y++) for (let x = box[0] + 1; x < box[2] - w; x++) {
    if (y + 5 >= eye[1] - 1 && y <= chin[1] && x + w >= eye[0] - 10 && x <= eye[0] + 9) continue; const n = {}; let all = 0, top = 0, bad = 0;
    for (let j = -1; j < 6; j++) for (let i = -1; i <= w; i++) { const v = q.get(x + i, y + j); all++; if (!v || front.some(p => p.get(x + i, y + j))) bad++; else top = max(top, n[v] = (n[v] || 0) + 1); }
    const k = all - top + bad * 6 + abs(x + w / 2 - chin[0] - 3) * .8 + (y < eye[1] ? 10 : 0); if (k < low) { low = k; best = [x + w / 2 - chin[0], y - chin[1]]; }
  }
  return best;
}
/** Where a neck would be: its middle and how wide it is there. */
function throatOf(b, at, headed) { const m = (b.layers.find(l => l?.name === (headed ? 'head' : 'body')) || b.layers.find(l => l?.q)).q.m, [cx, cy] = at.chin.map(rnd); if (headed) { const x = rnd((cx + m.box()[2]) / 2), t = b.layers.find(l => l?.name === 'body')?.q.m; let l = x; while (t && l < x + 12 && !t.get(l, cy + 3)) l++; return [t?.get(l, cy + 3) ? max(x, min(x + 10, l + 8)) : x, cy, 28]; } let x0 = 0, x1 = -1; for (let x = 0; x < W; x++) if (m.get(x, cy)) { if (x1 < 0) x0 = x; x1 = x; } return x1 < x0 ? [cx + 4, cy, 28] : [rnd((x0 + x1) / 2), cy, max(22, min(48, x1 - x0 + 1))]; }
/** Two colours too close for a beard to show up on a face. */
const alike = (a, b) => [0, 2, 4].reduce((n, i) => n + abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0) < 150;
const spots = new WeakMap();
export function draw(rc, pose = {}) {
  const p = { ...BASE, ...pose }, f = new Frame(cv), body = get('body', rc.body), col = rc.colors, base = context(rc), t = ((p.i / p.n) % 1 + 1) % 1, ctx = (kind, id, o) => base(kind, id, { cv, t, i: p.i, n: p.n, ...o }), own = (kind, d, slot = kind) => paintFor(rc, d, slot);
  // a body with wings of its own keeps those: wings from the back only lend it their colour
  const skin = ramp(SKIN[col.skin] || col.skin), back = backs(rc), own2 = body.wings && back.find(id => /wings?$/.test(id)), dye = body.wings && (rc.paint?.[`back:${own2}`]?.a || ((own2 || !back.length) && rc.paint?.back?.a)), wings = dye ? ramp(dye) : null;
  const x = CX + p.x, y = G - p.y, float = body.float || 0, looks = { ...own('body', body), S: skin, wings, iris: col.iris, mood: p.mood || rc.mood || body.mood || 'calm', mouth: p.mouth || rc.mouth || 'smile', brow: rc.brow || 'calm', bare: !rc.hat }, still = () => body.draw(ctx('body', rc.body, { ...looks, ...BASE, mood: looks.mood, mouth: looks.mouth, x: CX, y: G - float, floor: G })), b = body.draw(ctx('body', rc.body, { ...p, ...looks, x, y: y - (float ? float + rnd(1.5 * sin(2 * PI * t)) : 0), floor: y }));
  f.add(shadow(cv, x + (b.shx || 0), G + 1, (b.shw || 46) * p.shw * (float ? .8 : 1)), '', 'shadow');
  const aura = part('aura', rc.aura), top = b.top || b.hat || [x, y - 40], au = aura && !p.nofx ? aura.draw(ctx('aura', rc.aura, { ...own('aura', aura), x, y, top: top[1] - 6, w: b.shw || 46 })) : null; if (au?.back) f.add(au.back, '', 'aura');
  const comp = (rc.companions || []).map((c, j) => ({ ...(typeof c === 'string' ? { id: c } : c), j })), spot = c => c.at || (get('companion', c.id).at || 'ground').split(' ')[0], drawC = (c, X, Y) => { const d = part('companion', c.id); if (d && !p.c.hide) f.add(d.draw(ctx('companion', c.id + c.j, { ...own('companion', d), ...(c.color ? { A: ramp(c.color) } : {}), x: rnd(X + (p.c.x || 0)), y: rnd(Y), up: p.c.up || 0, flap: p.c.flap ?? p.flap, look: p.look })), d.fly ? '' : 'd', 'companion'); };
  let side = 0; for (const c of comp) if (spot(c) === 'ground') drawC(c, CX + (b.shw || 46) / 2 + 10 + 15 * side++, G); for (const c of comp) if (spot(c) === 'air') drawC(c, top[0] + 30 + c.j * 5, top[1] - 6 - c.j * 9 + rnd(1.6 * sin(2 * PI * t)));
  const custom = (at, q, X, Y) => { for (const c of rc.custom || []) if (c.at === at) runOps(cv, q, c.ops, X, Y, { t, i: p.i }); return q; };
  { const q = cv.part(); custom('back', q, x, y - 20); f.add(q, '', 'custom'); }
  let rolls = null; for (const id of back) { if (id === own2) continue; const d = part('back', id), at = b.wings || b.ride; if (d && at) { const wear = up => d.draw(ctx('back', id, { ...own('back', d), x: at[0] - 4, by: at[1] - 2 - up, y, hem: y - 4, w: 30, hx: top[0], hy: top[1] + 10, wind: p.wind, phase: p.phase, flap: p.flap, swing: p.swing })); let o = wear(0); const low = ((o.q || o).m.box()?.[3] || 0) - G - 4; if (low > 0) o = wear(low); f.add(o.q || o, '', 'back'); if (d.sits && o.front) rolls = o.front; } }
  // a neck, for scarves and bow ties: under the head of an animal, or right round a thing that is all body
  const at = { q: (b.layers.find(l => l?.name === 'head') || b.layers.find(l => l?.name === 'body') || b.layers.find(l => l?.q))?.q, eye: [x - 3, y - 35], mouth: [x - 12, y - 25], nose: [x - 18, y - 28], ear: [x + 8, y - 34], chin: [x - 8, y - 20], ...b.at };
  const headed = b.layers.some(l => l?.name === 'head'), throat = throatOf(b, at, headed), nd = b.face && part('neck', rc.neck), nk = nd ? nd.draw(ctx('neck', rc.neck, { ...own('neck', nd), x: throat[0], by: throat[1] - 2, hx: throat[0] - 3, hy: throat[1] - 10, w: throat[2], phase: p.phase, wind: p.wind, swing: p.swing })) : null;
  const bd = b.face && body.beard !== false && part('beard', rc.beard), whiskers = bd ? bd.draw(ctx('beard', rc.beard, { ...own('beard', bd), A: ramp((rc.paint?.beard || {}).a || (alike(ramp(col.hair)[2], skin[2]) ? 'black' : col.hair)), hx: at.chin[0] + 2, hy: at.chin[1] - 10, at, swing: p.swing, phase: p.phase, lag: p.hat })) : null;
  const collar = () => { if (nk?.q) f.add(nk.q, 'd', 'neck'); if (whiskers) f.add(whiskers.rest ? whiskers.rest(G + 3) : whiskers, 'd', 'beard'); }, last = b.layers.map(l => l?.name).lastIndexOf(headed ? 'head' : 'body'); let ringed = false;
  // layers come back to front: {q, contact, name, cloth}. A pattern goes on any layer that says pattern: true
  for (const [n, l] of b.layers.entries()) { if (!l?.q || (rolls && l.name === 'legs')) continue; if (!ringed && n > last && /^near arm$|^claw$/.test(l.name)) { ringed = true; collar(); } if (nk?.tail && l.name === 'body') { f.add(nk.tail, '', 'neck'); nk.tail = null; } if (rc.pattern && l.pattern) pattern(l.q, l.cloth || l.q.m, rc.pattern, patternOf(rc, 'body', skin), rc.seed || 1); if (wings && /wing/.test(l.name)) recolor(l.q, l.q.m, wings); if (l.name === 'body') { custom('body', l.q, x, y - 20); if (rc.lettering && !rc.letterHat) { const o = spots.get(rc) || spots.set(rc, labelAt(still(), String(rc.lettering).slice(0, 4))).get(rc); print(l.q, at.chin[0] + o[0], at.chin[1] + o[1], rc.lettering); } } if (l.name === 'head') custom('face', l.q, ...(b.face || [x, y - 30])); f.add(l.q, l.contact ?? 'd', l.name || 'body'); if (l.name === 'body') for (const c of comp) if (spot(c) === 'shoulder' && b.ride) drawC(c, ...b.ride); }
  if (!ringed) collar(); if (rolls) f.add(rolls, 'd', 'back'); f.eye = at.eye; f.mouth = at.mouth; f.tip = at.mouth; f.headAt = b.face || top;
  if (b.face) for (const id of [].concat(rc.extra || [])) { const d = part('extra', id); if (d && !d.under) f.add(d.draw(ctx('extra', id, { ...own('extra', d), hx: b.face[0], hy: b.face[1], at, t })), d.flat ? '' : 'd', 'face'); }
  const hat = part('hat', rc.hat); f.hatTop = b.top || b.hat || top;
  if (hat && b.hat) {
    const X = b.hat[0], Y = b.hat[1] - p.hat + (hat.dy || 0), h = hat.draw(ctx('hat', rc.hat, { ...own('hat', hat), x: X, y: Y, hx: X - 1, hy: Y + 10, phase: p.phase, wind: p.wind, swing: p.swing, glow: p.glow, flap: p.flap, tilt: p.ring })), A = { top: [X, Y - 24], front: [X - 9, Y - 10], ...h, x: X, y: Y }, tilt = q => q && shear(q, Y, p.ring + (b.tilt || 0));
    for (const id of [].concat(rc.deco || [])) { const d = part('deco', id); if (d) { const e = d.draw(ctx('deco', id, { ...own('deco', d), q: h.q, h: A, swing: p.swing, phase: p.phase })); if (e && e !== h.q) h.q.lay(e, 'd'); } }
    if (rc.hatPattern) pattern(h.q, h.cloth || h.q.m, rc.hatPattern, patternOf(rc, 'hat', hat.ramp ? ramp(hat.ramp) : ramp(col.a)), rc.seed || 1); if (rc.lettering && rc.letterHat) print(h.q, A.front[0] + 2, A.front[1] - 2, rc.lettering); custom('hat', h.q, X, Y); f.hatTop = [A.top[0], A.top[1]]; if (h.back) f.under(tilt(h.back), 'hat'); f.add(tilt(h.q), 'd', 'hat'); if (h.over) f.add(tilt(h.over), 'd', 'hat');
  } else { const q = cv.part(); custom('hat', q, ...top); f.add(q, 'd', 'custom'); }
  // something carried in the mouth, or held if the body has hands
  const prop = part('prop', rc.prop); if (prop && !p.noprop) { const T = b.hand || at.mouth, o = prop.draw(ctx('prop', rc.prop, { ...own('prop', prop), x: T[0], y: T[1], a: b.hand ? -1.95 + (p.pa || 0) : (b.holds ?? -2.9) + (p.pa || 0), glow: p.glow, swing: p.swing, phase: p.phase })), q = o.q || o; f.add(q, 'd', 'prop'); if (o.tip) f.tip = o.tip; if (b.handOver) f.add(b.handOver, '', 'head'); }
  for (const c of comp) if (spot(c) === 'hat') drawC(c, f.hatTop[0] + 1, f.hatTop[1] + 1); for (const c of comp) if (spot(c) === 'shoulder' && !b.ride) drawC(c, f.hatTop[0] + 1, f.hatTop[1] + 1);
  { const q = cv.part(); custom('front', q, x, y - 20); custom('shoulder', q, ...(b.ride || f.hatTop)); custom('top', q, ...f.hatTop); custom('ground', q, CX + (b.shw || 46) / 2 + 12, G); custom('air', q, top[0] + 30, top[1] - 6); custom('hand', q, ...(b.hand || at.mouth)); f.add(q, 'd', 'custom'); }
  if (au?.front) f.add(au.front, '', 'aura'); return f;
}
