# Designing a character

## The idea
Who + the object that defines them + the companion or twist.

- Diver with a pufferfish living in the helmet. Lamb whose shadow is a wolf. Granny on an armchair that behaves like a dog. Station master whose hat brim is a working railway.

Ways to get there:
- **A job, and its tool behaving wrongly.** The paint is still alive. The bell is worn, not rung.
- **An object that is also an animal**, sharing one feature: a stapler and a crocodile share a jaw, a zip and an eel share a wave.
- **A power with a physical cost.** He swaps weight with his barbell, so one of them always floats.
- **Something small in the wrong place.** A duckling renting a window in a thatched hat.
- **A figure of speech taken literally.** Snail mail. A shout you can pick up.

If the sentence fits a stock game class, go stranger. Then ask what the companion wants. It should want something the character doesn't.

Heroes and villains need the same strangeness. A hero is defined by what the power costs or how ordinary the source is (a phone booth, a ladder, a lunch box). A villain needs one thing he is vain about, one thing that undercuts him, and a sidekick with better sense than he has.

## The silhouette
- One oversized thing, usually a hat, 40 to 60 percent of the height. It must read as solid black.
- Break the outline in 3 to 5 places: an antenna, a feather, a tool over the shoulder, a tail of cloth, the companion.
- Something points forward (nose, tool, companion) and something trails behind (scarf, braid, cord).
- Keep air between the prop and the face.

## The detail ladder
Measured on the first idle frame of 22 people in the cast (66 to 88 px tall, middle 82, companion included):

| | Range | Middle |
|---|---|---|
| Pixels | 2300 to 4100 | 3100 |
| Separate colour shapes | 270 to 690 | 455 |
| Pixels per shape | 5 to 11 | 6.7 |
| Colours | 32 to 48 | 38 |
| Darkest ink | 1 to 5 percent | 2 |

The other 30 (animals, objects, tiny ones) are plainer: middle 58 px tall, 18 colours, 180 shapes, 10 pixels per shape. Some use flat planes on purpose. For a new star, aim for the people's numbers whatever the body.

How Lurra, a lightning angler, spends hers, top to bottom: lightning rod, blue glass ball with a gloss mark, stitched seams dividing the hat in panels, a mended patch, white gloss streak, turned-up brim with a teal lining, a tear with thread, a red fishing fly stuck in the lining, dark lining under the back brim, a drop hanging from it, white hair lock, freckles, crooked mouth with one gold tooth, ribbed collar, coat placket with a button loop, wrist strap, two-tone gloves, copper wire, jam jar with a cloth lid and a fish, rod with red bindings and a reel. About 22 things on 82 pixels. None is bigger than it needs to be.

Rule of thumb: **every area of 8 x 8 px should contain an edge, a seam, a tone change or an object.** Leave one calm place, usually the front of the face, so the eye can rest.

Spread detail unevenly. Dense: hat band, belt line, hands, companion. Calm: cheek, one side of the coat.

## Colour plan
Choose three before starting: the oversized thing's hue (30 to 40 percent), a complement for the body, one small hot accent used 2 or 3 times (a button, the companion, a binding). Skin and hair must separate from the hat's underside, so put a dark lining between them.

## Finishes, one per character
Soft and outline-free (default) · dense shading with dark coloured edges · flat mascot · super-deformed with a giant hat · hard one-pixel outline, for tiny ones only · four colours for everything.

## Critique list
Ask these with the still at 6x, next to the cast:
1. Can I name the character's idea from the picture alone?
2. Do I see hat, then face, then prop, in that order?
3. Are both eyes fully visible under the brim, with brows?
4. Does anything cross the face or stick to it?
5. Where are the three largest plain areas? What belongs there?
6. Is each part's right and lower side darker, and does it throw a shadow on what is below (`add(part,'d')`)?
7. Do the far arm and leg read as further away (one step darker, `far=True`)?
8. Is there anything only this character would have?
9. Does the companion read at 1x?

## Known failures and their fixes
| Looks wrong | Cause | Fix |
|---|---|---|
| Placeholder, plastic | Bare volumes | Construction and history layers, `review()` shapes count |
| Hat sits on the eyes | Brim too low | Leave 8 to 10 px from brim to lower lid. Brows need 3 of them |
| Gap under a lifted hat | Nothing drawn there | Draw hair or a dark lining behind, 4 px higher than needed |
| Gap at the neck | Head and body move apart | Collar or scarf as its own part, on top of both |
| Cape like crumpled foil | Folds drawn one by one | `cape()`: 2 to 3 folds, narrow at the collar, wide at the hem |
| Cord like static | A wavy line | `coil()`: dark strokes behind, one light stroke per turn |
| Wing like a hand or a block | One polygon | `wing()`: long feathers, then short ones, then the arm |
| Boxy knee | Straight capsules | `path(smooth([hip,knee,ankle]))` with a radius that shrinks |
| Mallet merges with the brim | Both light, touching | Move the hand 3 px out or change the angle |
| Muddy | Shading by darkness alone | Use a ramp; each step also changes hue |
| Noisy | Texture at full contrast | `etch(q,m)` once, not twice; keep it out of the light plane |
| Angry eyes look sad | Lid slopes outward | Inner end low. The character faces left, so for the near eye that is the left end |
| Digits shimmer in the walk | `shear()` splits rows | Don't tilt lettered parts in loops |
