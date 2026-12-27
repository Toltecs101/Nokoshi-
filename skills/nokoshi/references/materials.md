# Colour, light and materials

## The palette as letters
Resurrect 64. `Part.grid()` and `study.py grid` use one letter per colour; `.` is empty.
```
greys     0 2e222f  1 3e3546  2 625565  6 7f708a  7 9babb2  8 c7dcd0  9 ffffff
stone     5 694f62  3 966c6c  4 ab947a
reds      a 6e2727  b b33831  c ea4f36  d f57d4a  |  e ae2334  f e83b3b
orange    g fb6b1d  h f79617  i f9c22b  s fbff86
browns    N 45293f  j 7a3045  k 9e4539  l cd683d  m e6904e  n fbb954
olive     o 4c3e24  p 676633  q a2a947  r d5e04b
greens    y 313638  t 165a4c  u 239063  v 1ebc73  w 91db69  x cddf6c
sage      z 374e4a  A 547e64  B 92a984  C b2ba90
teal      D 0b5e65  E 0b8a8f  F 0eaf9b  G 30e1b9  H 8ff8e2
blues     I 323353  J 484a77  K 4d65b4  L 4d9be6  M 8fd3ff
violet    O 6b3e75  P 905ea9  Q a884f3  R eaaded
rose      S 753c54  T a24b6f  U cf657f  V ed8099
pinks     W 831c5d  X c32454  Y f04f78  Z f68181  + fca790  * fdcbb0
```
Most used in the cast: white 8%, shadow `1` 6%, ink `0` 6%, `8`, `l`, `N`, `K`, `i`. Floor shadow is always `1`.

## Ramps
`MAT` and `SKIN` in `parts.py` hold five tones each: highlight, light, base, shade, deep. A ramp turns through hues: yellow, gold, orange, rust, plum. Blue goes to indigo, green to teal-black, white to blue-grey or violet. Make your own the same way: light tones lean to yellow, dark tones to violet.

Neighbouring parts should differ by two steps in value, not only in hue. Check by squinting, or convert the still to grey.

## Light
Upper left. `volume(q,m,ramp,r)` puffs up any silhouette and cuts flat bands:
- `r` = half the width gives a ball; 3 to 4 a slab with rounded edges; 9 to 13 a hat or belly.
- Raise the first two numbers of `cut` for less highlight: `cut=(1.2,.95,.4,.1)`.
- `etch(q,m)` and `lift(q,m)` move pixels one step along their own ramp, so seams and grain work on any colour.
- `Frame.add(part,'d')` gives the 1 px contact shadow below. Use `'dr'` for things that stick out to the right.

Bounce: one line of a lighter or warmer tone along the lower right edge of polished metal and glass. Gloss: one hard white mark, 2 to 8 px, slanted. On cloth: none.

A light source in the scene (lantern, fire, small sun) adds a 1 px warm rim on the side facing it and changes the shadow; it doesn't replace the upper-left light.

## Recipes
Lay `volume()` first. `assets/parts.png` shows them all.

| Material | How |
|---|---|
| Polished metal | High contrast: white, yellow, gold, rust, plum. Moulded rings: `etch` a curve, `lift` the row under it. `rivets`, a crack, green runs from the rim |
| Dull metal | `iron` or `steel`, one small highlight, dents as a dark arc with a light arc beside it |
| Cloth | Low contrast, `seam`, `patch`, `stitch`, hem line. Folds point to where it is held |
| Knit | `knit()`; a ribbed band; a bobble from `curls()` with r=3 |
| Fleece, curls | `curls()`; its spirals are what read as wool |
| Straw, thatch | `thatch()`; loose straws breaking the outline |
| Wood | `wood()` along the length, a knot, end grain as two arcs |
| Leather | `leather` ramp, `stitch(...,'fbb954')`, buckle with a dark hole |
| Brick, scales | `bricks()`, `scales()` |
| Glass, water in a jar | Draw the contents, then `glass()` over it; a lighter surface line |
| Paper | White, one grey fold, a torn corner, two lines of "text" |
| Fur | `volume`, a few `strands`, `tuft`s on the outline only |
| Skin | `SKIN`, three planes at most, no texture except freckles |
| Night sky, magic insides | Dark fill, stars fixed to the canvas so the cloth moves over them |

## Lettering
3 x 5 px digits and capitals typed with `grid()`. Cut into metal: dark letters with a light row above. Two or three characters are enough; more is noise.
