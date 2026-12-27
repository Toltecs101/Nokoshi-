# Writing parts

A part is one hat, one beard, one owl. It is a small JavaScript function that draws itself with the kit, plus the words people use for it. Write one, put its file in `parts/`, add the file to `parts/index.js`, and it is in the app, the command line and the plain-English search.

```js
import { def, volume, brim, band, ribbon, gloss } from './kit.js';

def('hat', 'bowler', { words: 'bowler hat, bowler, derby hat', tags: 'city gentleman old proper', ramp: 'navy' }, k => {
  const { cv, x, y, A, D, M } = k;                                                      // canvas, centre of the hat's mouth, colour ramps
  const { q, back } = brim(cv, x, y - 1, 42, 7, A, { up: 3 });                          // a part to draw on, already holding the brim
  const m = cv.rows(x, y - 22, [12, 18, 21, 23, 25, 26, 27, 28, 28, 29, 29, 30, 30, 30, 30, 30, 30, 30, 30, 30, 29]);
  volume(q, m, A, 12); gloss(q, x - 8, y - 18, 3, 8);                                   // light it, one streak of shine
  ribbon(q, band(cv, m, y - 7, 4, 2), D);                                               // what holds it together
  return { q, back, top: [x, y - 22], front: [x - 3, y - 13], brim: [x - 20, x + 20, y - 2] };
});
```

Look at it: `node tools/sheet.mjs part hat bowler --scale 5 --out look.png`. Check it: `node tools/check.mjs parts/your-file.js`.

## The look

Study `skills/nokoshi/assets/style.png` and `cast/sprites/` before drawing. Parts are judged against them.

- **Faces and bodies are turned to the LEFT.** Forward is −x. Light comes from the upper left, always.
- **Silhouette first.** Filled in black, a hat must still say what it is. Break the outline somewhere: a feather, a bent tip, a chimney.
- **Then detail.** Every 8 × 8 px area holds an edge, a seam, a tone change or an object. A bare smooth volume reads as a placeholder. Go through: material (wood, knit, rivets, thatch), construction (rims, straps, buckles, stitches), history (a patch, a crack, a repair, something tucked in a band), and one hard white gloss mark per shiny thing.
- **But not noise.** Clusters of 4 to 8 px, not speckle. Single-pixel shapes stay under 45 percent of all shapes. Keep one calm place.
- **Specific beats generic.** Not "a helmet", but a miner's helmet with days scratched into it. One small thing on each part that nobody expected.
- **Only the palette**: Resurrect 64, by ramp name or hex. Anything else throws. No blur, no transparency, no resampled rotation, no gradients.
- **Original designs only.** Never a known character, mascot, logo, team or brand, or a near copy of one. Real crafts, trades and everyday clothing of any culture are welcome. Leave out sacred or ceremonial headdress and anything that makes a joke of a people.
- **No `Math.random()`.** Use `k.r` (seeded per part) for texture, so nothing boils from frame to frame.

## Size of things

A person is about 60 px tall with hat; the head is 28 × 19, the hat 25 to 45 px tall and 30 to 56 wide, the torso about 30 × 14, a hand 8, a companion 9 to 18, a long prop 25 to 40.

## What `draw(k)` receives

Every part: `cv` (canvas 256 × 200), `A B D M` (five-tone ramps: main, second, accent, metal), `S` (skin), `H` (hair), `t` (0..1 through the loop), `i`, `n` (frame, frames in loop), `r` (seeded random: `r.uniform(a,b) r.int(a,b) r.pick(list) r.chance(p)`), `seed`, `build`, `big` (0, or 1+ for brutes and giants).

A ramp is `[highlight, light, base, shade, deep]`. Use `A[2]` and friends, not fixed hexes, for anything that should follow the colours somebody asks for. Give a part `ramp: 'leather'` (and `ramp2` for B, `metal` for M) in its meta when it has a natural colour; people can still repaint it. Things with one true colour (an owl's beak, a flame) use hex.

| Kind | Also receives | Returns |
|---|---|---|
| `hat` | `x, y` centre of the hat's mouth: the top of the face is at `y`, eyes at `y+6`. `swing` −1..1 pendulum, `phase` cloth clock, `flap`, `glow` | `{q, back, over, top:[x,y], front:[x,y], brim:[x0,x1,y], cloth}`. **Leave `y+1` and below free in front of the face** (x−16 to x+10); sides and back may hang lower. `back` is drawn behind the head (dark lining, back of a brim). `top` is where a companion stands, `front` where a badge goes. Meta: `cover: 'ears'` hides ears, `'full'` hides hair too; `dy` moves it down for things worn low |
| `deco` | `q, h` the hat's part and what it returned | a new part laid on the hat, or draw on `q` and return nothing |
| `hair` | `hx, hy` centre of the face, `hat` (is there one), `top`, `swing, phase, wind` | `{back, q, crown, top}`: `back` behind the head and body, `q` over the head's side and seen under a hat, `crown` the top of the head, only drawn without a hat |
| `beard` | `hx, hy, at` (see extra), `swing, lag` | a part. A is the hair colour. Leave the eyes and nose free |
| `extra` | `hx, hy, at.eye` (left end of the near lid; the far eye is 9 px further left), `at.nose, at.mouth, at.ear, at.chin` | a part. Meta `flat: true` for tattoos and freckles, `under: true` to draw on the skin itself with `k.q` before the features' shadow |
| `head` | `hx, hy, iris, mood, brow, mouth, nose, look, bare` (no hat: draw the top of the skull), `brows` (ramp name), `lash, freckles` | `{q, back, earNear, earFar, eye, mouth, nose, ear, chin, top}`. S is the fur, skin or metal colour. Keep eyes at `[hx−3, hy−5]` so glasses and hats fit. Meta: `skin, iris, mouth` defaults, `hands: {far:'grip', near:'paw'}`, `hair: false`, `beard: false`, `tail: 'foxtail'` (a `back` part) |
| `outfit` | `m` the torso mask, `x, by` (collar), `n` rows, `belt` (belt line), `hem, y` (floor), `ws, w`, `long(flare, up)` a torso-to-floor mask for robes, `sway, wind, phase` | `{q, over, cloth}`. Start with `volume(q, m, A, 9)`. Meta: `sleeve: 'A' 'B' 'D' 'M' 'skin'` or a ramp name, `cuff` the same or `null`, `glove`, `pants` (ramp, `'A'`, `'skin'`), `short: true` for short sleeves, `nolegs: true`, `cloth: false` when patterns make no sense. Optional `legs(k)` and `arm(k)` in meta draw on a finished leg or arm (`k.q, k.hip, k.foot, k.far` / `k.S0, k.e, k.T, k.far`) |
| `neck` | `x, by, hx, hy, w, phase, wind, swing` | `{q, tail}`: `q` in front of the chin line, `tail` streams behind |
| `prop` | `x, y` the hand, `a` the angle it points, `glow` 0..1, `swing, phase` | `{q, tip:[x,y], len}`. Draw in `const L = cv.at(x, y, a)`: `u` runs from the hand to the tip, `v` across, **−v is the front edge** when it is held upright. Handles run a few px below the hand (negative u). Meta: `act` swing slam thrust shoot blow throw cast play use, `carry` front tall low aim up over two hang hold, `smear` four hexes from bright to dark, `glow: true` |
| `near` | as `prop`, for the other hand (on the right, in front of the body) | the same. Meta: `rest` its angle, `hand: [dx, dy]` from the collar, `nohand: true`, `behind: true` |
| `back` | `x, by` back of the collar, `hem` lowest row, `w, hx, hy, wind, phase, flap, swing` | `{q, front}`: `q` behind the body (it is hidden from x−14 to x+14, so reach further right or up), `front` straps on the chest |
| `hang` | `x, y` where it hooks on the belt, `swing` | a part, at most 9 × 10 px |
| `companion` | `x, y` where its feet stand, `up` px jumped, `flap`, `look` | a part of about 9 to 18 px. Subtract `up` from y. Give it its own little life with `t`: a blink, a peck, a yawn. Meta: `at: 'hat shoulder ground air'`, best first; `fly: true` |
| `aura` | `x, y` between the feet, `top, w` | `{back, front}` around the character, moving with `t`, looping |
| `body` | `x, y, floor, sq, st, pitch, gait, f, mood, mouth, look, jaw, head, phase, wind, flap, iris` | `{layers, hat, top, face, at, shw, ride, wings, hand}`; see below |
| `element` | see the top of `parts/elements.js` | |

### Meta for all of them
`words`: every name people might type, best first, separated by commas; the first is the label. Include plurals and British and American spellings if they differ. No word may belong to two parts of the same kind. `tags`: 2 to 5 themes from this list, so that an undescribed slot can be filled with something that fits: *adventure animal art beach book bird cave circus city cold cosy craft cute desert dragon elegant farm fantasy food forest garden gentleman ghost hero holy home hot jungle kitchen knight luck machine magic medieval monster mountain music mischief nature night old party pirate plain poor retro rich robot romance royal school science sea shop sky space spooky sport spring stage stealth steam street strong summer swamp sweet travel undead vampire viking villain war water west wild winter wise work young*.

### Bodies
Use the helpers: `quad(k, {...})` in `bodies-quad.js` for anything on four legs, `thing(k, {...})` in `bodies-objects.js` for objects with arms and legs. Otherwise return your own `layers`, back to front, each `{q, contact, name, pattern, cloth}`; call the main one `body` and the head `head`. React to the pose: `sq` px squashed (negative is stretched), `st` px stretched forward, `gait` + `f` (`stand`, `walk` 0..7, `run` 0..5, `air`, `down`), `jaw` 0..1, `head: [dx, dy]`, `flap`, `phase`. `hat` is where a hat's mouth sits, `ride` where a rider stands, `hand` lets it hold props. Meta: `skin, iris, mood` defaults, `reach` px from the middle to the mouth, `mouthY` height of the mouth, `float` px above the floor, `heavy` 1.2 for slow ones. Whatever it is, it needs a face with character and the same density of detail as the people.

## The kit

`cv.` makes masks (sets of pixels). A mask never has colour.

| | |
|---|---|
| `cv.rows(cx, y, widths, shift?)` | one width per row from y down: best for hats, heads, pots. `R(a, b, n)` gives n growing widths |
| `cv.poly(points)`, `cv.poly(smooth(points, 5))` | straight or rounded outline (repeat the first point at the end when smoothing) |
| `cv.ell(x, y, rx, ry, angle)`, `cv.rect(x0, y0, x1, y1)`, `cv.cap(p, q, r0, r1)` | ellipse, box (ends included), tapered stick |
| `cv.path(smooth(points), r0, r1)`, `cv.curve(smooth(points))` | tube, clean 1 px line |
| `cv.dots([x,y], ...)`, `cv.where((x, y) => bool, x0, y0, x1, y1)` | single pixels, any rule |
| `m.and(b) m.or(b, c) m.sub(b) m.shift(dx, dy) m.erode() m.dilate() m.edge()` | combine |
| `m.lit() m.dim()` | the upper-left rim, the lower-right rim |
| `m.where((x, y) => bool)`, `m.get(x, y)`, `m.box()` → `[x0, y0, x1, y1]` | pick, ask |

`const q = cv.part()` is a layer you paint on:

| | |
|---|---|
| `q.fill(mask, col)` | paint. `col` is a hex string or index such as `A[3]` |
| `q.on(mask, col)` | paint only where q already has pixels: shading, markings |
| `q.px(col, [x,y], [x,y])`, `q.cut(mask)`, `q.m` | pixels, erase, everything drawn so far as a mask |
| `q.grid(rows, x, y, {swap, flip, clip})` | pixels typed as text with palette letters |
| `q.stamp(rows, {a: hex, b: hex}, x, y, {flip, clip})` | pixels typed as text with your own letters. The way to do faces, badges, tiny animals. `.` is empty |
| `q.lay(part, 'd')` | another part on top, dropping a 1 px shadow on the listed sides (`d r l u`) |
| `q.outline(col)`, `q.rimdown('rd')`, `q.move(dx, dy)`, `q.flip(cx)` | hard outline, soft darker edge, slide, mirror |

| Light and material | |
|---|---|
| `volume(q, mask, ramp, r, {tilt, cut, clip})` | shades any shape as if puffed up. `r`: half the width gives a ball, 3 a slab with rounded edges. The start of almost everything |
| `etch(q, mask, k)`, `lift(q, mask, k)` | k steps darker or lighter than whatever is there: creases, grain, seams |
| `seam(q, pts)`, `stitch(q, pts, col)`, `rivets(q, pts, ramp)`, `belt(q, y, x0, x1, ramp, h, {buckle, bow})`, `patch(q, x, y, w, h, ramp)` | construction |
| `wood knit bricks thatch scales curls strands glass` | `(q, mask, ...)`; read the one-line notes in `engine/draw.js` |
| `band(cv, m, y, h, bow)` + `ribbon(q, bandMask, ramp)`, `brim(cv, x, y, w, h, ramp, {up, droop, lining})`, `gloss(q, x, y, w, h)` | hats |
| `tuft(q, x, y, angle, len, w, ramp)`, `wing(cv, x, y, len, angle, spread, {ramp, tip})`, `cape(cv, ...)`, `cloth(cv, ...)` | hair, feathers, cloth |
| `rope(cv, pts, r, ramp)`, `chain`, `coil`, `plait` | return parts: `q.lay(rope(...))` |
| `shaft(q, L, u0, u1, r, ramp, grain)`, `wrap(q, L, u0, u1, r, ramp)` | prop handles |
| `text(q, x, y, 'NO 5', col, {clip})` | 3 × 5 capitals |
| `eyes(q, x, y, iris, mood, {look, gap, only})`, `mouth`, `nose`, `ear`, `brows`, `hand`, `boot` | features |
| `flame(cv, x, y, h, frame)`, `puff`, `sparkle`, `bolt`, `glyph(cv, x, y, 'star', ramp)` | live effects. Flames change shape every 2 frames: `i >> 1` |
| `turn([x,y], [px,py], angle)`, `beat(t, a, b)` | swing a point about a pivot; a 0..1 bump in part of the loop |
| `const L = cv.at(x, y, a)` | a turned frame: `L.poly L.blob L.cap L.path L.curve L.ell L.rect` in `[u, v]`, `L.p(u, v)` to canvas, `L.uv(X, Y)` back |

Ramps for `ramp:` and `volume()`: gold brass copper steel iron silver slate black · blue navy sky indigo ice aqua teal mint · green lime forest moss olive sage khaki toxic · red raspberry wine rust brick coral lava · orange yellow mustard straw sand · violet plum lilac mauve · pink rose peach · wood leather chocolate cream wool white bone ash night.

## How to work

1. List the parts and the one unexpected thing about each.
2. Draw three or four, then **look**: `node tools/sheet.mjs file parts/your-file.js --scale 4 --out look.png` and open the picture. Compare with `style.png`. Name the weakest three and fix them. Do this at least twice for every part.
3. Try them in company: `--recipe '{"prop":"axe","companions":["owl"],"neck":"scarf"}'`, `--build giant`, `--frame 6`, and in motion: `node tools/sheet.mjs move '{"hat":"yours"}' Attack --out move.png`.
4. `node tools/check.mjs parts/your-file.js` must say *no problems*.

Common failures: brim sits on the eyes · prop crosses the face at rest · light from the wrong side · everything the same middle tone · detail so small it turns to noise · a cute idea that can't be read at actual size (`--scale 2` tells you).
