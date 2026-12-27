# The early look

The first characters of the Fifty (Truffo, Dondo, Posta, Mielo, Pip, Gama, Oom, Bunto, Riff, Orbi, Takko, Linen, Kon) are built on another idea than the later ones. The later ones are one kind of person under a crowded hat. The early ones are **one bold idea each**: a huge bare belly under a cap that hides half the face, a sheet with nothing inside, a frog that is a tube. This file explains how to add more of them.

Files: `parts/early/registry.js` (the list), `parts/early/kit.js` (tools), `parts/early/start.js` (the first parts, your models), `parts/early/index.js` (one import per file), `rigs/early.js` (rig and moves), `tools/look-early.mjs` (look and check).

## The look, measured on the cast

- **The silhouette is the design.** Proportions differ wildly: Pip is 30 px tall, Takko 62. Bodies here run from the kid, about 30 px bare, to the giant, over 80 with a tall hat. Never make one more medium-sized person.
- **Two to four tones for each thing, in big flat planes with hard edges.** Light in front (left), one tone darker on the side, one dark column at the back. No rounding in five bands, no texture, no pixel noise.
- **Leave it bare.** A torso has one fold and a navel. A hat has one pattern. If a detail can go, it goes. One surprise per character is enough.
- **The face is a dozen pixels**: eyes of 2 to 6 px, a mouth of 2 to 5. Faces turn LEFT, light comes from the upper left.
- **Outline is a property of the body.** Soft ones have none, small ones a hard dark line, dense ones an edge in their own dark tone. The rig draws it around every part, so **never draw your own outline**.
- **Weight shows in the drag.** The body moves first, then the belly, then the hat, which can hang in the air for three frames.
- Resurrect 64 only, by ramp or hex. No blur, transparency, resampled rotation or `Math.random()`.
- Original designs only: no copy of a cast member, no known character. Leave out sacred headdress and anything that makes a joke of a people.

## The recipe

```js
{ look: 'early', early: { body: 'sumo', head: 'stern', hat: 'melon', prop: 'mallet', pal: 'chick', paint: { hat: 'red' } },
  colors: { skin: 'peach', hair: 'black', a: 'navy', b: 'mustard', d: 'red' }, seed: 1, mood: 'calm' }
```

Everything may be left out. Without a `head` the body brings the one named in its meta, or its own face (`head: 'own'`, tube and sheet). A colour left out comes from the head, then the body. Hats, props and pals keep their natural colour (`ramp` in their meta) unless `paint` names another. Moods: `calm angry sad happy`.

```js
import './parts/early/index.js';                        // registers the parts
import { buildEarly, W, H, G, CX } from './rigs/early.js';
const M = buildEarly(recipe);                           // Idle Walk Run Attack Power Jump Hurt Cheer Fall
M.Walk.ms; M.Walk.n; M.Walk.go; M.Walk.loop; M.Walk.frame(3).a; M.Walk.frame(3).split();
```

`rigs/early.js` also exports `moves` (the same function as `buildEarly`), `draw(recipe, pose)`, `context(recipe)` and `WAYS`. The canvas is 256 x 200, the feet stand on row `G` = 180, the middle is `CX` = 150.

## Adding a part

Make a new file `parts/early/<yours>.js`, add one line to `parts/early/index.js`, import everything from `./kit.js`:

```js
import { defE, form, plane, rnd } from './kit.js';

defE('hat', 'thimble', { words: 'thimble, sewing thimble hat', tags: 'craft home small', ramp: 'steel', wide: .8 }, k => {
  const { cv, x, y, A, span: s } = k, h = rnd(s * .7), q = cv.part();
  const m = form(cv, x, y, [.5, .72, .78, .82, .86, .9, 1].map(v => v * s), { h });     // silhouette first
  plane(q, m, A);                                                                       // three flat planes
  q.on(m.where((a, b) => b > y - h + 4 && b < y - 5 && (b - y) % 3 === 0 && (a - rnd(x) + 60) % 3 === 0), A[3]);   // the one pattern
  return { q, top: [x, y - h] };
});
```

`words`: what people might type, best first; no word may belong to two parts of a kind. `tags`: 2 to 5 themes.

### What every `draw(k)` gets
`cv`, `x, y` (see below), ramps `S H A B D` (skin, hair, main, second, accent; index 0 highlight, 1 light, 2 base, 3 shade, 4 deep), `mood`, `mouth` (name or null), `look` −1..1, `i, n, t` (frame, frames, 0..1), `phase`, `swing` −1..1 (a pendulum: anything that hangs), `wind` 0..1, `late` (px the hat is still behind), `r` (seeded random), `seed`, `floor`. Return a part, or an object as listed.

| Kind | Also receives | Returns |
|---|---|---|
| `head` | `x, y` middle of its **lowest row**, `w` the width the body wants (14 to 24: scale everything by it), `blind` (a hat covers the eyes: draw none), `bare` (no hat) | `{q, back, over, hat: [x, y, w], top: [x, y]}`. `hat` is the middle of the hat's mouth, about 3 px below the crown, and the head's width there. `back` goes behind the body, `over` on top of the hat (ears, beards). **Always draw the top of the skull**: hats fly up |
| `hat` | `x, y` middle of its **mouth row**, `w` the head there, `span` the full width this body wants (20 to 42) | `{q, back, top}`. Size it by `span` if it is wide, by `w` if it fits tightly. Nothing below `y + 1` |
| `prop` | `x, y` the hand, `a` its angle, `glow` | `{q, back, over, tip: [x, y], len}`. Draw in `L = cv.at(x, y, a)`: u from the hand to the tip, −v is the front edge. Upright things (a pie) ignore `a` |
| `pal` | `x, y` the ground under it (or a point in the air), `up` px jumped: draw at `y - up` | a part of about 8 to 14 px with one habit driven by `t` or `i` |
| `body` | see below | `{layers, head, hand, ...}` |

Meta besides words and tags:
- **head** `skin`, `hair`: default ramps.
- **hat** `ramp, ramp2, ramp3` (become A, B, D), `wide` (times the span), `sink` px it is pulled down, `blind: true` when it hides the eyes. A cap that sinks over the eyes is `sink: 5, blind: true`; the eyes show again while it is in the air.
- **prop** `ramp, ramp2, ramp3`; `act`: `swing slam thrust shoot throw ring play`; `carry`: `front` (upright, the default) `low aim up hang back`; `long` px from hand to tip, for the smear; `smear` four hexes from bright to dark; `shot` a glyph name that flies out.
- **pal** `at`: `ground air hat`, `shw` shadow width.

### Bodies
A body is a whole physique: torso, limbs, clothes, weight. Read `sumo` and `tube` in `start.js` before starting. It also receives:

`x, y` middle and floor under it (a jump is already in `y`) · `sq` px it is squashed (negative is stretched): shorten the torso by it and pass it to `wide` · `leg` leg height right now, already bent · `lean` px the top is moved (negative is forward) · `sway` px the hips are moved · `near`, `far` = `[dx, up, toe]` feet from the middle · `four` the same for [near front, near back, far front, far back] of an animal, from where each leg hangs · `arm.near`, `arm.far` = `[angle, reach]`: 0 hangs down, PI/2 points forward, PI is up, negative goes behind · `held` it carries something · `own` draw your own face · `sit` 0..1 fallen on its bottom · `gait` stand walk run · `boo` 0..1 swelling up.

Returns:
- `layers`: back to front, each a part or `[part, name, 'd']` (the letters are sides where it drops a one-step shadow), with the words `'head'` and `'prop'` where those belong.
- `head: [x, y, w]` middle of the head's lowest row and its width · `hand: [x, y]` the front (left, far) hand; the rig draws prop and fingers there · `shoulder: [x, y]` of that arm, centre of swings · `shw` shadow width · optional `glove` ramp, `hat: [x, y, w]` when it has its own face, `mouth`, `shx`.

Meta: `way` `stomp plod scurry toddle strut waddle bounce trot float` and `walk: {step, ms, bob, sway, arm, lean, run}` to change it · `act` what it does with empty hands: `palm punch butt boo` · `power`: `stomp` (then `kick: [dx, up, toe]`, how high the leg goes) or `burst` · `leg`, `stance` (half the gap between the feet), `span` (hat width), `reach` (half its width), `arm` length, `fist` radius · `heavy` 1.3 slower, `hop` .5 jumps half as high · `line`: `null`, `'ink'`, `'own'` · `face: true`, `head`, `skin a b d` defaults · `hold` arm with a prop, `tilt` turns a front prop away from the face, `mouthful: true` props are carried in the mouth.

### The tools in `kit.js`
All of `engine/kit.js`, most of `draw.js` and `fx.js`, plus:

| | |
|---|---|
| `form(cv, x, bottom, widths, {h, wide, lean, bow})` | a silhouette standing on a row, stretched to height h: the start of every body, head and hat |
| `plane(q, m, ramp, {a, b, c})` | flat planes from the upper left. Raise `a` for more light |
| `block(q, m, ramp, side)` | front, side, back edge: faces |
| `limb(q, pts, r0, r1, ramp)`, `reach(shoulder, L, arm)`, `elbow(shoulder, hand, out)`, `fist(q, x, y, r, ramp)` | arms and legs |
| `foot(q, x, y, kind, ramp, toe)` | `bare paw slip shoe boot big stub tin` |
| `far(ramp)` | the same colour on the far side of the body |
| `peep(q, near, far, style, mood, {iris, line, look})` | eyes: `dash dot tall keen ball glow hole bead`; every mood works with every style |
| `lips(q, x, y, kind, line)`, `MOUTH_OF[mood]` | `flat small smile grin open o shout wavy frown grit` |

## How to work

1. Write down the joke in one line. If it needs two, it is two characters.
2. `node tools/look-early.mjs kind hat --scale 4 --out look.png` draws all of a kind; `one '{"body":"sumo","hat":"thimble"}' --scale 8` one of them; `moves '{"body":"sumo","hat":"thimble"}'` every move.
3. `node tools/look-early.mjs --n 20 --seed 7 --scale 4` hides random new ones among the real cast. If you can point at yours, name the reason and fix it.
4. `node tools/look-early.mjs check yours.js` must say *no problems*. It draws every part in all nine moves on different bodies: not empty, inside the canvas, the same twice.

Common failures: too much detail · everything the same size · a head that ignores `w` · texture anchored to the canvas (`x % 4`) so that it crawls when the body moves: write `(a - rnd(x) + 60) % 4` · a light colour of clothes equal to the skin, so that the torso looks bare · a second outline.
