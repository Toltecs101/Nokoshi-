# Living objects

An animal and an object that are one body: a snail whose shell is a toaster, an ant whose abdomen is a till. The object works while the animal moves, and it is the object that attacks. The cast members of this family are presso, dubb, rulo, sandro, glitz, strobo, oolong, faro, klak, polka, kuku, pikka and poltra.

| File | What |
|---|---|
| `rigs/living.js` | the rig: `W H G CX`, `moves(r)`, `draw(r, pose)`, `random(seed, fixed)`, `pairs()` |
| `parts/living/registry.js` | `defL`, `getL`, `fitsL`, `LIVING` (three Maps), `SOCKETS` |
| `parts/living/kit.js` | everything you draw with; it also re-exports the ordinary kit |
| `parts/living/start*.js` | nine animals, fourteen objects, three wholes: copy from these |
| `parts/living/index.js` | the list of files. Add yours |
| `tools/look-living.mjs` | contact sheets beside the cast, and `--check` |

## The recipe

```js
{ look: 'living',
  living: { carrier: 'snail', thing: 'toaster' },   // or { whole: 'bathtub' }
  colors: { skin: 'coral', belly: 'peach', mark: 'raspberry',   // the animal
            a: 'red', b: 'white', d: 'yellow', m: 'silver',      // the object: main, second, accent, metal
            line: '2e222f' },                                    // the outline, optional
  line: 'soft',       // optional: no dark line, only darker edges, as on oolong and faro
  mood: 'calm',       // calm keen half angry wide happy ...
  seed: 7 }
```

Colours are ramp names. What is left out comes from the part. A whole uses `a b d m` (and `skin` for a rider). `random(seed)` gives a finished recipe, `random(seed, { carrier: 'ant' })` holds one half. A pair that does not fit throws; `fitsL(carrier, thing)` asks first.

`moves(r)` returns `{ Idle, Walk, Run, Attack, Power, Jump, Hurt, Cheer, Fall }`, each `{ name, go, loop, ms, n, frame(i) }`. A frame has `a`, `cv`, `split()` (layers `shadow animal object whole effects`), `emit`, `face`, `top`.

## Sockets

| Socket | Animals | The object |
|---|---|---|
| `shell` | snail, turtle, crab | stands on the back |
| `trunk` | stork, elephant | is the torso: neck, legs and tail grow out of it |
| `belly` | ant, spider | is the abdomen |
| `segment` | caterpillar | is the middle between two ends |
| `head` | jellyfish | is the top of the head |

A socket is always an upright box: `{ x, y, w, h }`, `x` its middle, `y` the last row the object covers, about 36 to 46 wide and 28 to 40 tall. That is why one object can fit all of them.

## An object

```js
import { defL, rr, planes, chip, shine, rnd } from './kit.js';

defL('thing', 'sharpener', { words: 'pencil sharpener, sharpener', tags: 'school wood', fits: 'all',
  ramp: 'red', ramp2: 'wood', ramp3: 'yellow', metal: 'steel', ways: [['red', 'wood', 'yellow', 'steel'], ['teal', 'wood', 'coral', 'gold']],
  shot: ({ cv, x, y, i }) => chip(cv.part(), cv.ell(x, y, i % 2 ? 4 : 2, 4), 'wood'),   // one curl of wood on its way
}, k => {
  const { cv, x, y, w, work, A, B, M } = k, h = Math.min(k.h, 26), x0 = x - (w >> 1), q = cv.part(), back = cv.part();
  planes(q, rr(cv, x0, y - h + 1, x0 + w - 1, y, 2), A);                    // flat upright planes: this family's shading
  shine(q, x0 + 4, y - h + 5, 2, 8);                                        // one hard white mark
  const up = rnd(work * 10);                                                // the working part: a pencil that goes in and out
  back.fill(cv.rect(x - 3, y - h - 10 - up, x + 2, y - h + 2), B[2]);
  return { back, q, emit: [x - 6, y - h], top: [x, y - h] };
});
```

`draw(k)` receives:

- `cv, x, y, w, h`: the box. Never go below `y` and stay about inside `w`; you may be up to 20 px taller than `h`. Use whole numbers.
- `work` 0..1: shut to wide open. It opens on every step, twice in an Idle, and snaps to 1 with each shot. **This is the point of the family: something must visibly move.**
- `fire` 1..0: just fired. `turn`: 0 to 1 through a loop, for wheels and drums. `t, i, n, phase, swing, seed, r, gait, mood, fit` (the socket's name).
- `A B D M`: the five-tone ramps. `ink`: the outline colour.

It returns `q` (or `layers`, back to front), optionally `back` (behind it: slices, crank, lid) and `front` (over the animal too: a drawer, a flash), `emit` (where shots leave: near the top), `top`, and `body`, the mask the seams close around. Give `body` when the solid part is not simply all of `q`. **The rig draws the dark outline around every part**, so do not add one; `{ q, line: false }` leaves it off, for steam and light.

`meta`: `words tags`, `fits` ('all' or sockets separated by spaces), `ramp ramp2 ramp3 metal`, `ways` (four or five good colour sets), `shots` (how many it throws, 3), `fly`, `shot`, `shotLine: false` (no outline on the shot), `stretch: true` when it can truly be pulled long and pushed short (the caterpillar then does that to it; without it the caterpillar shows more of its own belly).

`shot(k)` draws one projectile centred on `k.x, k.y`: `n` which one, `i` the frame (tumble with it), `u` 0..1 of the way. `fly`: `'lob'` (an arc, the default), `'straight'`, or `'own'`, where you draw the whole effect from `k.from` to `k.to` yourself, like the glove on its spring.

## An animal

```js
defL('carrier', 'beetle', { words: 'beetle', tags: 'garden', socket: 'shell', ramp: 'green', ramp2: 'lime', ramp3: 'red', ways: [...] }, k => ({
  socket: { x: k.x + 8, y: k.y - 10 + k.sq, w: 42, h: 36 },
  back: [ /* far legs, tail */ ],
  front: t => [ /* THE SEAM, near legs, head */ ],     // t = { cv, m, box: [x0, y0, x1, y1], A B D M, thing }: the object as it stands now
  face: [hx, hy], mouthAt: [mx, my], shw: 70, shx: 2 // shadow width and shift
}));
```

`k` holds the pose: `x, y` (floor row between the feet), `sq` px squashed (up to 14 in a fall: clamp it), `st` px stretched forward, `head: [dx, dy]`, `gait` (`stand walk run air down`), `f`, `mood, mouth, look, swing, phase, work, stretch`, and `A B D` (skin, belly, marks). Every item of `back` and `front` gets its own outline, so make a leg one part, a head with its neck one part.

- **Feet**: `const [dx, lift] = step(k, half, 3, splay)`. `half` is true for the legs on the other beat (diagonal pairs; every second leg of six or eight). Put the foot at `x + f + dx, y - lift`. Then it never slides. An animal with its own gait sets `step` and `dash` (px of ground per frame) in its meta.
- `stump()` is a thick leg, `shank()` a thin jointed one.
- **Eyes**: `ball()` for white balls, `dot()` for dark dots; both follow every mood. Also `lips() blush()`.
- `heavy: 1.2` slows everything, `float: 1` hangs above the floor (lift the drawing yourself), `reach` is the distance from the middle to the nose.

**The seam** must work for a box, a ball and a cone. Never lay the object on top and stop there.

| Helper | Gives |
|---|---|
| `lipM(cv, x0, x1, y, h, waves)` + `skin(q, m, A)` | a fold of skin around its foot (snail) |
| `hugM(t, 'l' or 'r', n, rowA, rowB)` | a plate that follows its outline (ant, stork) |
| `cuffM(t, 'd', n)` | the strip along one side of a boxy object (elephant) |
| `edgeX(t, row, 'l' or 'r')` | where its edge is in a row: attach necks and waists here |
| `strap(cv, t, pts, w, ramp)` | a belt over it, cut to its shape, with a buckle (crab) |
| `pins(q, points, ramp)` | rivets |

## A whole

`defL('whole', id, meta, k => ({ layers, emit, face, mouthAt, top, shw }))` for fusions that cannot be split. It gets the animal's pose and the object's `work fire turn`, colours in `A B D M` and a rider's skin in `S`. Meta takes `shot fly shots shotLine` too.

## The look

- Original designs only. Look at the cast first, then make something it does not have.
- One outline around each part, flat tones inside: `planes()` for hard things, `chip()` for small ones, `tube()` for soft ones, `volume(..., { cut: [2, .9, .34, .06] })` for heads. Few inner lines.
- 70 to 100 px long, 50 to 90 tall. The object fills a third to a half and is readable in black.
- Animal and object in clearly different colours. The animal is soft and plain, the object is hard and full of detail: maker's plate, dial, stitching, stickers.
- One thing nobody expected on every part.
- Only Resurrect 64, light from the upper left, faces to the LEFT, no `Math.random()`: use `k.r`.

## How to work

```sh
node tools/look-living.mjs thing:toaster --cast 0 --scale 3 --out a.png     # a thing on every animal
node tools/look-living.mjs snail --out a.png                                # an animal under every thing, with the cast mixed in
node tools/look-living.mjs --move all --scale 1 --out m.png snail+toaster   # nine moves, eight frames each
node tools/look-living.mjs --move Attack --out m.png bathtub                # every frame of one
node tools/look-living.mjs --check toaster                                  # must say: no problems
```

Look, name the three weakest things, fix them, three times. Usual failures: legs or a strap over the one thing that made the object readable · a plate floating beside a round object · the working part hidden by the animal's head · black on black legs · `work` that only moves two pixels.
