# People

All faces are three-quarter views turned left: near eye right of the far eye, nose breaking the left edge, ear at the back.

## Proportions, in rows of the whole height
| | Hat | Face | Body | Legs |
|---|---|---|---|---|
| Kopi, mage | 47% | 23% | 19% | 7% |
| Blurt, boy | 45% | 25% | 11% | 18% |
| Bulko, strongman | 39% | 21% | 27% | 10% |
| Tetto, thatcher | 62% | 15% | 14% | 7% |

The face is about 28 px wide and shows 17 to 20 rows under the brim. The body is no wider than the hat. The legs are stumps, so boots carry the walk.

`G` is the floor line. Boot soles end on row G-1, and the shadow's four rows start on G, slightly wider than the feet: 38, 42 or 46 px wide for most people.

## Face
`face()` gives the block: light front, diagonal planes stepping back, a contact shadow under the brim. Then, on the same Part: `ear`, `nose`, `brows`, `eyes`, `mouth`.

Real near eye and far eye (Kopi). `0` ink, `a` dark iris, `h` mid, `i` light, `9` white, `8` grey:
```
0000.....0000000
9aa9.....9a9aa90
aah9.....9aaah99
hhh9.....9hhhh99
.........88ii888
```
- Lid: one dark line, longer than the eye, turning down at the outer corner.
- Iris: dark on top, lighter below, one white glint in the dark part. Two or three hues, never flat black.
- White on the right, a grey row underneath. The far eye is 4 px wide with no lower rim.
- 5 px between the eyes.

**Moods** in `eyes()`: calm, keen, wide, half, shut, happy, squeeze, angry, scared. `brows()`: calm, up, angry, sad, flat. Combine them: `half` + `up` is unimpressed, `wide` + `sad` is worried, `keen` + `angry` is a villain enjoying himself. Change brows first, eyes second, mouth last.

**Noses**: ball (comic, warm), long (sly, old), button (young), wedge (dashing), snub. **Mouths**: smile, smirk, flat, frown, grin, open, o, shout, grit, small. Put mouths left of centre, under the nose.

**Extras that sell a face**: freckles (3 px of one darker skin tone), a cheek plane, a gold tooth, a hair lock crossing the brim, spectacles with one slanted glint, stubble as a darker jaw plane, a moustache as its own Part so it can lag.

**Skins**: `SKIN` has peach, tan, brown, deep, green, grey. Dark skin keeps its light plane warm (`cd683d`, `e6904e`), not grey.

## Hair and beards
Volume first, then 3 to 5 `strands()`, then a few `tuft()`s breaking the outline. Beards: a volume with a scalloped lower edge, moustache on top. Braids: `plait()`. Curls and afros: `curls()` with a dark ramp.

## Hands
Hands are large, 8 to 10 px. That is what makes gestures readable.
- **Near hand** at rest: light top, three darker finger lines of 2 px at the bottom (`rest`).
- **Far hand** round a pole: horizontal finger lines (`grip`, `far=True`).
- `fist`, `open`, `point`, `mitt` for gloves.
- A cuff or strap between sleeve and hand. Never let a sleeve end in skin without one.

## Arms and clothes
Near arm: `sleeve(..., puff=6)` for a round shoulder that overlaps the chest, elbow tucked back, hand in front of the hip. Far arm: one ramp step darker, reaching forward with the prop. It is drawn before the face.

Coat: `volume`, placket line, buttons, hem line, a pocket, `belt(..., buckle=x)`. The belt sits about 5 px above the hem, with something hanging from it.

## Builds
- **Child**: face 28 percent, button nose, wide eyes, sleeves too long, shoes too big.
- **Elder**: long or ball nose, `half` eyes, head 3 px further forward than the hips, white brows that stick out.
- **Strongman or brute**: chest half as wide again as the head, narrow waist, tiny legs, upper arm 9 px across, hands 12 px, hat smaller than the shoulders.
- **Superhero**: big chin (add 3 rows to the jaw, `jaw=.85`, with a cleft pixel), chest forward and hips back, fists on hips or one arm up, cape from the back of the shoulders. Suit in two hues with a belt; a chest emblem of 7 to 9 px typed with `grid()` that says what the power is. Boots flare at the top.
- **Villain**: break one rule of the hero. Tall and thin with a collar higher than his ears, or wide with a tiny face. Light the face from the same side as everyone, but use a cold ramp (violet, teal, sick green) with one hot accent. Long fingers (`point`, `open`), `keen` eyes, brows that nearly meet. Dress him better than the hero, then ruin one detail.
- **Boss**: twice the height, not twice the pixel size. Same pixel density, so four times the detail. Keep the head normal size: that is what makes the body huge.
