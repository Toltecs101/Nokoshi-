// People: two legs, two arms, a face turned to the left, and one oversized thing on top.
// draw(recipe, pose) puts every part in its place, back to front. Nothing here knows what a particular hat looks like.
import { Cv, Frame, Rng, rnd, clamp, ik, shear, shadow, volume, smooth, cos, sin, PI, max, min, floor, hash } from '../engine/kit.js';
import { ramp, darker, SKIN, DOWN } from '../engine/palette.js';
import { hand, boot, sleeve, etch, pattern, print } from '../engine/draw.js';
import { get } from '../parts/registry.js';
import { runOps } from './custom.js';

export const W = 256, H = 200, CX = 150, G = 180;
const cv0 = new Cv(W, H);
const R = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
/** Builds: rows of the body from collar to hem, leg length, head position, arm thickness and reach. */
export const BUILDS = {
  regular: { ws: [21, 24, 26, 27, 28, 28, 29, 29, 30, 30, 31, 32, 32, 31], leg: 7, hx: -3, hy: -8, arm: [4, 3], puff: 6, reach: 1, legR: 3.6, shw: 46 },
  child: { ws: [18, 21, 23, 24, 25, 25, 26, 26, 26, 25], leg: 6, hx: -2, hy: -8, arm: [3.6, 2.8], puff: 5, reach: .9, legR: 3.2, shw: 40 },
  elder: { ws: [20, 24, 26, 28, 29, 29, 30, 30, 30, 31, 31, 30], leg: 6, hx: -7, hy: -6, arm: [3.6, 3], puff: 5.5, reach: .95, legR: 3.2, shw: 44, hunch: 2 },
  stout: { ws: [24, 29, 32, 34, 36, 37, 38, 39, 39, 39, 39, 38, 37, 36, 34, 32], leg: 6, hx: -4, hy: -8, arm: [4.6, 3.6], puff: 6.5, reach: 1.15, legR: 4, shw: 54 },
  lanky: { ws: [18, 21, 22, 23, 23, 23, 23, 22, 22, 22, 22, 23, 23, 24, 24, 25, 25, 26, 26, 26, 25], leg: 11, hx: -3, hy: -8, arm: [3.4, 2.8], puff: 4.6, reach: 1.35, legR: 3, shw: 40 },
  hero: { ws: [28, 33, 36, 38, 39, 39, 38, 36, 34, 32, 30, 28, 27, 27, 28, 28], leg: 9, hx: -4, hy: -8, arm: [5, 4], puff: 7.5, reach: 1.2, legR: 4, shw: 50 },
  brute: { ws: [34, 40, 44, 46, 47, 48, 48, 47, 46, 44, 42, 40, 38, 36, 35, 34, 33, 32, 32, 31], leg: 8, hx: -6, hy: -7, arm: [6.6, 5.4], puff: 9.5, reach: 1.5, legR: 4.6, shw: 62, big: 1 },
  giant: { ws: [40, 48, 53, 56, 58, 59, 60, 60, 60, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50, 49, 49, 48, 48, 47, 47, 46, 46, 45], leg: 13, hx: -9, hy: -6, arm: [8.4, 7], puff: 12, reach: 2, legR: 6.4, shw: 78, big: 1.35 },
};
/** Every value a move can change. Offsets are in pixels, x- is forward. */
export const BASE = {
  x: 0, y: 0, sq: 0, lean: 0,                      // place; height above the floor; how far the body sinks; how far head and shoulders lean (minus is forward)
  hat: 0, ring: 0,                                 // px the hat is late (above the head); its tilt
  near: null, far: null,                           // feet: [x, lift, toe]
  an: [0, 0], af: [0, 0], pa: 0, na: 0,            // hands and prop angles, all relative to the resting pose
  carry: null, noprop: false, glow: 0, hn: null, hf: null,   // carry overrides how the prop is held; hn, hf override the hand shapes
  mood: null, brow: null, mouth: null, look: 0,
  phase: 0, wind: .12, swing: 0, flap: 0,          // cloth clock (whole number per loop), wind 0..1, pendulum -1..1, wings
  c: {},                                           // companion: {x, y, up, flap, hide}
  up: false, st: 1,                                // the far arm and prop pass in front of the head; arm stretch
  shw: 1, i: 0, n: 24, nofx: false,
};
/** How each way of carrying rests: hand from the collar, prop angle, which hand. */
export const CARRY = {
  front: { af: [-20, 9], a: -1.95 }, tall: { af: [-25, 9], a: -1.62 }, low: { af: [-21, 8], a: -2.75 }, aim: { af: [-23, 5], a: -PI }, up: { af: [-21, 7], a: -1.7 }, over: { an: [9, 9], a: -.72 }, two: { af: [-14, 9], an: [9, 11], a: -2.6 }, hang: { af: [-19, 11], a: PI / 2 }, hold: { af: [-19, 8], a: -PI / 2 },
};
/** The colours a part gets: its own, unless the recipe paints that slot. a: main, b: second, d: accent, m: metal. */
export const paintFor = (rc, d, slot) => { const c = { ...rc.paint?.[slot], ...rc.paint?.[`${slot}:${d?.id}`] }, o = {}; if (c.a || d?.ramp) o.A = ramp(c.a || d.ramp); if (c.b || d?.ramp2) o.B = ramp(c.b || d.ramp2); if (c.d) o.D = ramp(c.d); if (c.m || d?.metal) o.M = ramp(c.m || d.metal); return o; };
/** The colour of a pattern: the one asked for, or the first of the character's colours that shows on what is under it. */
export const patternOf = (rc, slot, main) => rc.paint?.pattern?.a || [rc.paint?.[slot]?.b, rc.colors.b, rc.colors.d, 'white', 'black'].find(v => v && ramp(v)[2] !== main[2]);
/** What is on the back. One pair of wings is enough: the last one asked for. */
export const backs = rc => { const l = [].concat(rc.back || []), w = l.filter(id => /wings?$/.test(id)).slice(0, -1); return l.filter(id => !w.includes(id)); };
/** Makes the bag of things every part's draw(k) receives. */
export const context = rc => { const col = rc.colors, seed = rc.seed || 1, C = { A: ramp(col.a), B: ramp(col.b), D: ramp(col.d), M: ramp(col.m), S: ramp(SKIN[col.skin] || col.skin), H: ramp(col.hair) }; return (kind, id, o) => ({ t: 0, i: 0, n: 24, seed, r: new Rng(hash(`${seed}/${kind}/${id}`)), ...C, build: rc.build || 'regular', big: 0, element: rc.element, lettering: rc.letterHat ? null : rc.lettering, ...o }); };
const part = (rc, kind, id) => !id || id === 'none' ? null : get(kind, id);

export function draw(rc, pose = {}) {
  const back = backs(rc), sits = back.map(id => part(rc, 'back', id)?.sits).find(Boolean), p = { ...BASE, ...pose, ...(sits ? { near: null, far: null } : {}) }, cv = cv0, f = new Frame(cv), b = BUILDS[rc.build] || BUILDS.regular, col = rc.colors, seed = rc.seed || 1;
  const t = ((p.i / p.n) % 1 + 1) % 1, x = CX + p.x, y = G - p.y, sq = p.sq, cut = clamp(rnd(max(0, sq) / 2), 0, 4), n = max(8, b.ws.length - cut), ws = b.ws.slice(0, n).map(w => w + max(0, sq) * .6), by = y - b.leg - b.ws.length + sq;
  const sft = ws.map((_, i) => p.lean * (1 - i / n) + (b.hunch ? -b.hunch * (1 - i / n) : 0) + (i > n * .6 ? -1 : 0)), lx = x + p.lean, hx = lx + b.hx, hy = by + b.hy;
  // one bag of things every part gets; each kind adds its own places to it
  const skin = ramp(SKIN[col.skin] || col.skin), base = context(rc), ctx = (kind, id, o) => base(kind, id, { cv, t, i: p.i, n: p.n, big: b.big || 0, ...o }), own = (kind, d, slot = kind) => paintFor(rc, d, slot);
  const extraOps = (at, q, ox, oy, a = 0) => { for (const c of rc.custom || []) if (c.at === at) runOps(cv, q, c.ops, ox, oy, { t, i: p.i, a }); };
  const outfit = part(rc, 'outfit', rc.outfit) || {}, OF = own('outfit', outfit);
  const paintOf = { A: OF.A || ramp(col.a), B: OF.B || ramp(col.b), D: OF.D || ramp(col.d), M: OF.M || ramp(col.m) }, pants = outfit.pants === 'skin' ? skin : ramp((rc.paint?.legs || {}).a || (outfit.pants && outfit.pants !== 'A' && outfit.pants !== 'B' ? outfit.pants : outfit.pants ? paintOf[outfit.pants] : col.pants));
  const elem = part(rc, 'element', rc.element);

  f.add(shadow(cv, x, G + 1, b.shw * (typeof p.shw === 'number' ? p.shw : 1)), '', 'shadow');
  const aura = part(rc, 'aura', rc.aura), au = aura && !p.nofx ? aura.draw(ctx('aura', rc.aura, { ...own('aura', aura), x, y, top: hy - 34, w: b.shw })) : null;
  if (au?.back) f.add(au.back, '', 'aura');

  // ---- places
  const w4 = b.ws[4], carryId = p.carry || rc.carry || part(rc, 'prop', rc.prop)?.carry || 'front', cy = CARRY[carryId] || CARRY.front, prop = part(rc, 'prop', rc.prop), nearP = part(rc, 'near', rc.near);
  const over = carryId === 'over', reach = b.reach, far0 = cy.af || [-15, 11], near0 = cy.an || (nearP ? nearP.hand || [14, 11] : [13, 12]), wide = (w4 - 28) / 2;
  const SF = [lx - w4 * .32, by + 5], SN = [lx + w4 * .39, by + 5 + (b.big ? 1 : 0)];
  const TF0 = [lx + far0[0] * (reach > 1 ? 1 + (reach - 1) * .45 : reach) - wide * .55 + p.af[0], by + far0[1] + (n - 14) * .3 + p.af[1]], TN0 = [lx + near0[0] + wide * .9 + p.an[0], by + near0[1] + (n - 14) * .55 + p.an[1]];
  if (sits && !nearP && !over) { const z = clamp(w4 / 28, .85, 1.9), a = p.push ?? -2.1; TN0[0] = x + (sits.x + (sits.r + (p.lift || 0)) * cos(a)) * z + p.an[0]; TN0[1] = y + (sits.y + (sits.r + (p.lift || 0)) * sin(a)) * z + p.an[1]; }
  const [eF, TF] = ik(SF, TF0, 8.4 * reach * p.st, 8.4 * reach * p.st, -1), [eN, TN] = ik(SN, TN0, 6.4 * max(1, reach * 1.05), 6.4 * max(1, reach * 1.05), -1);
  f.tip = [TF[0] - 14, TF[1] - 8]; f.hand = TF; f.headAt = [hx, hy]; f.chest = [lx, by + 6]; f.floor = [x, y];

  // ---- back things
  for (const id of back) { const d = part(rc, 'back', id); if (!d) continue; const o = d.draw(ctx('back', id, { shoes: ramp((rc.paint?.feet || {}).a || part(rc, 'feet', rc.feet)?.ramp || col.boots), ...own('back', d), x: lx + 2, by, y, hem: y - 3, w: w4, hx, hy, wind: p.wind, phase: p.phase, flap: p.flap, swing: p.swing })); f.add(o.q || o, '', 'back'); (f._straps ||= []).push(o.front); }
  { const q = cv.part(); extraOps('back', q, lx, by); f.add(q, '', 'custom'); }
  const comp = (rc.companions || (rc.companion ? [rc.companion] : [])).map((c, j) => ({ ...(typeof c === 'string' ? { id: c } : c), j })), drawComp = (c, X, Y) => { const d = part(rc, 'companion', c.id); if (!d || p.c.hide) return; const o = { ...own('companion', d) }; if (c.color) o.A = ramp(c.color); f.add(d.draw(ctx('companion', c.id + c.j, { ...o, x: rnd(X + (p.c.x || 0)), y: rnd(Y - (p.c.y || 0)), up: p.c.up || 0, flap: p.c.flap ?? p.flap, look: p.look, at: c.at })), d.fly ? '' : 'd', 'companion'); };
  const spot = c => c.at || (get('companion', c.id).at || 'ground').split(' ')[0];
  const aside = back.some(id => /tail|pack|sack|ladder|shell/.test(id)) ? 11 : 0; let side = 0; for (const c of comp) if (spot(c) === 'ground' && !c.front) drawComp(c, CX + b.shw / 2 + 9 + aside + 15 * side++, G);
  for (const c of comp) if (spot(c) === 'air') drawComp(c, hx + 31 + c.j * 5, hy - 16 - c.j * 9 + rnd(1.6 * sin(2 * PI * t)));

  // ---- held things. (T) is the hand, a the angle the thing points
  const holdProp = (d, T, a, layer, slot) => { if (!d) return null; const at = Y => d.draw(ctx(slot, d.id, { ...own(slot, d), x: T[0], y: Y, a, glow: p.glow, swing: p.swing, phase: p.phase })); let o = at(T[1]); if ((o.q || o).y1 >= H - 1) o = at(T[1] - 24); const q = (o.q || o).rest(G + 3); f.add(q, 'd', layer); if (o.tip) f.tip = o.tip; return o; };
  const LEG = (d0, isFar) => { const q = cv.part(), fx = x + d0[0], fy = y - d0[1], hip = [x + (isFar ? 1 : -1) * (isFar ? w4 * .2 : w4 * .12), y - b.leg - 2 + sq * .6], pr = isFar ? darker(pants) : pants, mid = [(hip[0] + fx) / 2 - 1, (hip[1] + fy) / 2 - 1], ft = part(rc, 'feet', rc.feet) || {}, feet = isFar && ft.one ? {} : ft, bk = feet.rows || feet.boot || 'boot';
    volume(q, cv.path([hip, mid, [fx + 1, fy - 4]], b.legR, b.legR - .6), pr, 3); if (outfit.legs) outfit.legs(ctx('outfit', rc.outfit, { ...OF, q, hip, foot: [fx, fy], far: isFar })); f.add(q, '', 'legs');
    const s = cv.part(), br = (rc.paint?.feet || {}).a || feet.ramp || (feet.skin ? skin : col.boots); if (b.big) { const k = b.big > 1 ? 1.5 : 1.15; const m = cv.rows(fx - 1, fy - rnd(6 * k), R(8 * k, 15 * k, rnd(7 * k)), R(2, 0, rnd(7 * k))); volume(s, m, isFar ? darker(ramp(br)) : ramp(br), 4); etch(s, m.where((X, Y) => Y >= fy), 2); } else boot(s, fx, fy, ramp(br), bk, { far: isFar, toe: d0[2] }); f.add(s, '', 'legs'); };
  const gap = b.big ? 1.25 : 1, nf = p.near || [-3 * gap - wide * .3, 0, 0], ff = p.far || [7 * gap + wide * .4, 0, 0];

  if (over && !p.noprop) holdProp(prop, TN, cy.a + p.pa, 'prop', 'prop');
  const legs = !outfit.nolegs && !sits; if (legs) LEG(ff, true);
  const holdCustom = () => { if (p.noprop || !(rc.custom || []).some(c => c.at === 'hand')) return; const q = cv.part(), a = cy.a + p.pa; extraOps('hand', q, TF[0], TF[1], a); f.add(q, 'd', 'prop'); if (!prop) f.tip = [TF[0] + 26 * cos(a), TF[1] + 26 * sin(a)]; };
  if (!over && !p.noprop && !p.up) holdProp(prop, TF, cy.a + p.pa, 'prop', 'prop'); if (!p.up) holdCustom();

  // ---- arms
  const armOf = far => { const w = outfit.sleeve === undefined ? 'A' : outfit.sleeve, rp = w === 'skin' ? skin : ramp(paintOf[w] || w), cuff = outfit.cuff === undefined ? 'white' : outfit.cuff && ramp(paintOf[outfit.cuff] || (outfit.cuff === 'skin' ? skin : outfit.cuff)); return { rp: far ? darker(rp) : rp, cuff }; };
  const glove = outfit.glove ? ramp(paintOf[outfit.glove] || outfit.glove) : ramp((rc.paint?.gloves || {}).a || skin), hk = rc.hands || part(rc, 'head', rc.head)?.hands || null;
  const fist = (T, kind, far) => { const q = cv.part(); if (b.big) { const k = b.big > 1 ? 1.35 : 1, m = cv.ell(T[0], T[1], 6.2 * k, 5.6 * k), g = far ? darker(glove) : glove; volume(q, m, g, 5); for (const j of [-2, 0, 2]) etch(q, cv.rect(rnd(T[0] - 5 * k), rnd(T[1] + j * 1.2 * k), rnd(T[0] - 1 * k), rnd(T[1] + j * 1.2 * k)).and(m)); } else hand(q, T[0], T[1], kind, glove, { far }); return q; };
  const drawArm = (S, e, T, far) => { const { rp, cuff } = armOf(far), q = cv.part(), short = outfit.short; if (short) { sleeve(q, [S, e, T], b.arm[0] - .4, b.arm[1], far ? darker(skin) : skin); const mid = [(S[0] + e[0]) / 2, (S[1] + e[1]) / 2], q2 = cv.part(); volume(q2, cv.path([S, mid], b.arm[0] + .5, b.arm[0] + .8).or(far ? cv.ell(...S, b.arm[0]) : cv.ell(...S, b.puff, b.puff * .92)), rp, max(4, floor(b.puff))); q.lay(q2, 'd'); } else sleeve(q, [S, e, T], b.arm[0], b.arm[1], rp, { cuff, puff: far ? 0 : b.puff }); if (outfit.arm) outfit.arm(ctx('outfit', rc.outfit, { ...OF, q, S0: S, e, T, far })); if (rc.pattern && outfit.cloth !== false && !short && !far) pattern(q, cv.path([S, e], b.arm[0] + 3).and(q.m), rc.pattern, patternOf(rc, 'outfit', paintOf.A), seed); return q; };
  const farArm = c => { f.add(drawArm(SF, eF, TF, true), c, 'far arm'); f.add(fist(TF, p.hf || (hk && hk.far) || ((prop || (rc.custom || []).some(c => c.at === 'hand')) && !over && !p.noprop ? 'grip' : hk?.near || 'fist'), true), c, 'far arm'); };
  if (!p.up) farArm('');

  // ---- neck tail, near leg, body
  const neck = part(rc, 'neck', rc.neck), nk = neck ? neck.draw(ctx('neck', rc.neck, { ...own('neck', neck), x: lx, by, hx, hy, w: w4, phase: p.phase, wind: p.wind, swing: p.swing })) : null;
  if (nk?.tail) f.add(nk.tail, '', 'neck');
  if (legs) LEG(nf, false);
  const torso = cv.rows(x + .5, by, ws, sft), belt = by + n - 5;
  if (outfit.draw) { const sway = (nf[0] + ff[0]) / 2 - 2, k = ctx('outfit', rc.outfit, { ...OF, x: lx, x0: x, by, n, ws, sft, m: torso, y, floor: y, leg: b.leg, hem: by + n - 1, belt, w: max(...ws), sway, phase: p.phase, wind: p.wind, swing: p.swing, hx, hy, feet: [nf, ff] }); k.long = (flare = 6, up = 1) => { const L = max(1, rnd(y - up) - (rnd(by) + n) + 1), e = ws[n - 1]; return torso.or(cv.rows(x + .5, rnd(by) + n, R(e, e + flare, max(2, L)).slice(0, L), R(-1, -1 + sway * .5 - p.wind * -3, max(2, L)).slice(0, L))); };
    const o = outfit.draw(k), q = o.q || o; if (rc.pattern && outfit.cloth !== false) pattern(q, (o.cloth || q.m), rc.pattern, patternOf(rc, 'outfit', paintOf.A), seed); if (rc.lettering && !rc.letterHat) print(q, lx, by + min(rnd(n * .32) + 3, n - 7), rc.lettering); extraOps('body', q, lx, by); f.add(q, 'd', 'outfit'); if (o.over) f.add(o.over, 'd', 'outfit'); }
  for (const s of f._straps || []) if (s) f.add(s, '', 'back');
  (rc.hang || []).slice(0, 3).forEach((id, j) => { const d = part(rc, 'hang', id); if (d) f.add(d.draw(ctx('hang', id, { ...own('hang', d), x: rnd(lx - w4 * .42 + [0, w4 * .62, w4 * .3][j]), y: belt + 3, swing: p.swing + j * .2 })), 'd', 'belt'); });

  // ---- head
  const hat = part(rc, 'hat', rc.hat), head = part(rc, 'head', rc.head || 'human'), hair = part(rc, 'hair', rc.hair), hb = hy - 10 - p.hat, hbx = hx + 1, cover = hat?.cover || '';
  const mood = p.mood || rc.mood || 'calm', brow = p.brow || rc.brow || 'calm', mth = p.mouth || rc.mouth || 'smile';
  const hc = ctx('head', rc.head, { ...own('head', head), hx, hy, iris: col.iris, mood, brow, mouth: mth, nose: rc.nose || head.nose || 'ball', look: p.look, bare: !hat || p.hat > 4, brows: rc.browColor || col.hair, build: rc.build, lash: rc.lashes, freckles: rc.freckles });
  const hd = head.draw(hc), at = { eye: [hx - 3, hy - 5], mouth: [hx - 8, hy + 5], nose: [hx - 18, hy - 1], ear: [hx + 10, hy], chin: [hx - 2, hy + 10], ...hd }; f.eye = at.eye;
  const hr = hair ? hair.draw(ctx('hair', rc.hair, { ...own('hair', hair), A: ramp((rc.paint?.hair || {}).a || col.hair), ...(rc.hair === 'firehair' && rc.paint?.hair?.a ? { B: ramp(rc.paint.hair.a) } : {}), hx, hy, hat: !!hat, cover, phase: p.phase, wind: p.wind, swing: p.swing, top: hy - 10 })) : null;
  const bd = part(rc, 'beard', rc.beard), hatK = ctx('hat', rc.hat, { ...own('hat', hat), x: hbx + (hd.hatX || 0), y: hb + (hat?.dy || 0) + (hd.hatY || 0), hx, hy, phase: p.phase, wind: p.wind, swing: p.swing, glow: p.glow, flap: p.flap, tilt: p.ring }), h = hat ? hat.draw(hatK) : null;
  if (h && !h.q) throw new Error(`hat ${rc.hat} returned no q`);
  const tilt = q => q && shear(q, hatK.y, p.ring);
  if (h?.back) f.add(tilt(h.back), '', 'hat'); if (hr?.back) f.add(hr.back, '', 'hair'); if (hd.back) f.add(hd.back, '', 'head'); if (hd.earFar && !cover) f.add(hd.earFar, '', 'head');
  for (const id of [].concat(rc.extra || [])) { const d = part(rc, 'extra', id); if (d?.under) d.draw(ctx('extra', id, { ...own('extra', d), q: hd.q, hx, hy, at, t })); }
  extraOps('face', hd.q, hx, hy); f.add(hd.q, 'd', 'head');
  if (nk?.q) f.add(nk.q, 'd', 'neck');
  if (bd && head.beard !== false) f.add(bd.draw(ctx('beard', rc.beard, { ...own('beard', bd), A: ramp((rc.paint?.beard || {}).a || col.hair), hx, hy, at, swing: p.swing, phase: p.phase, lag: p.hat })), 'd', 'beard');
  for (const id of [].concat(rc.extra || [])) { const d = part(rc, 'extra', id); if (d && !d.under) f.add(d.draw(ctx('extra', id, { ...own('extra', d), hx, hy, at, t })), d.flat ? '' : 'd', 'face'); }
  if (hr?.q && cover !== 'full') f.add(hr.q, 'd', 'hair'); if ((!hat || p.hat > 4) && hr?.crown) f.add(hr.crown, 'd', 'hair');

  // ---- hat, what is on it and who rides it
  if (h) {
    const A = { top: [hatK.x, hatK.y - 24], front: [hatK.x - 9, hatK.y - 10], band: null, brim: null, ...h, x: hatK.x, y: hatK.y };
    for (const id of [].concat(rc.deco || [])) { const d = part(rc, 'deco', id); if (d) { const e = d.draw(ctx('deco', id, { ...own('deco', d), q: h.q, h: A, swing: p.swing, phase: p.phase })); if (e && e !== h.q) h.q.lay(e, 'd'); } }
    if (rc.hatPattern) pattern(h.q, h.cloth || h.body || h.q.m, rc.hatPattern, patternOf(rc, 'hat', hatK.A), seed); if (rc.lettering && rc.letterHat) print(h.q, A.front[0] + 2, A.front[1] - 2, rc.lettering);
    extraOps('hat', h.q, hatK.x, hatK.y); f.hatTop = [A.top[0] + rnd((A.top[1] - hatK.y) * p.ring), A.top[1]]; f.add(tilt(h.q), 'd', 'hat'); if (h.over) f.add(tilt(h.over), 'd', 'hat');
  } else { f.hatTop = hr?.top || hd.top || [hx, hy - 17]; const q = cv.part(); extraOps('hat', q, hbx, hb); f.add(q, 'd', 'hat'); }
  if (hd.earNear && !cover) f.add(hd.earNear, 'd', 'head');
  for (const c of comp) if (spot(c) === 'hat') drawComp(c, f.hatTop[0] + 1, f.hatTop[1] + 1);

  if (p.up) { if (!over && !p.noprop) holdProp(prop, TF, cy.a + p.pa, 'prop', 'prop'); holdCustom(); farArm('d'); }
  // ---- near arm in front of everything
  if (nearP && nearP.behind) holdProp(nearP, TN, (nearP.rest ?? PI / 2) + p.na, 'near', 'near');
  const tipKeep = f.tip, na = drawArm(SN, eN, TN, false); f.add(na, 'd', 'near arm');
  if (nearP && !nearP.behind) holdProp(nearP, TN, (nearP.rest ?? PI / 2) + p.na, 'near', 'near'); f.tip = tipKeep;
  if (!nearP?.nohand) f.add(fist([TN[0], TN[1] + 1], p.hn || (nearP || over ? 'fist' : hk?.near || 'rest'), false), 'd', 'near arm');
  for (const c of comp) if (spot(c) === 'shoulder') drawComp(c, SN[0] + 2, SN[1] - b.puff + 1);
  for (const c of comp) if (spot(c) === 'ground' && c.front) drawComp(c, CX - b.shw / 2 - 14, G);
  { const q = cv.part(); extraOps('shoulder', q, SN[0] + 2, SN[1] - b.puff + 1); extraOps('top', q, f.hatTop[0] + 1, f.hatTop[1] + 1); extraOps('ground', q, CX + b.shw / 2 + 12, G); extraOps('air', q, hx + 31, hy - 16); f.add(q, 'd', 'custom'); }
  const over_ = cv.part(); extraOps('front', over_, lx, by); f.add(over_, 'd', 'custom');
  if (au?.front) f.add(au.front, '', 'aura');
  return f;
}
