---
name: nokoshi
description: Design and animate original pixel-art characters in the Nokoshi style (big hats, tiny companions, dense hand-placed detail, Resurrect 64 palette, drag and smear animation), drawn in code with no image generation. Use for "Nokoshi", "our character style", new characters, heroes, villains, enemies, bosses, animals, NPCs or sprite sheets for a game or app, 20x20 mini sprites, and walk, run, idle or attack animation in this look.
---

# Nokoshi characters

Nokoshi (残し) is the animator's word for drag: loose parts arriving late. A character is one strange, specific idea, drawn as layers of clean light and hand-placed detail, then animated so every loose part keeps its own time.

Everything is drawn in Python with numpy and Pillow. No image generation, tracing, downscaling or credits.

**The bar is the existing cast, not "good for code".** The most common failure is a character that is well shaped but bare: 140 colour shapes where the cast has about 450. Smooth big planes read as a placeholder. Plan on half the work being detail.

## Files

| File | Use it |
|---|---|
| `scripts/nk.py` | The kit: masks, `volume()` shading, overlap shadows, cloth, smears, effects, feet for two and four legs, contact sheets, `check()`, `review()`, `export()` |
| `scripts/parts.py` | Faces, eyes, hands, boots, 20 materials, belts, patches, capes, wings, cords, braids |
| `scripts/study.py` | Look at real cast pixels, print them as text, watch real moves frame by frame, compare your sprite with the cast |
| `scripts/viewer.py` | One HTML page that plays exported characters |
| `scripts/example_bim.py` | Complete person: idle, walk, run, attack. Copy its structure |
| `scripts/example_lettro.py` | Complete four-legged object creature: idle, trot, gallop |
| `assets/style.png` | Twelve cast members enlarged. **View before drawing** |
| `assets/parts.png`, `assets/effects.png` | What every function in the kit looks like |
| `references/design.md` | Ideas, silhouettes, the detail ladder, critique list, known failures and fixes. Read for every new character |
| `references/anatomy.md` | Proportions, faces, hands, builds (hero, villain, elder, child). Read when drawing a person |
| `references/bodies.md` | Four legs, many legs, floating, winged, snakes, objects, giants. Read for anything else |
| `references/materials.md` | Palette letters, colour ramps, light, texture recipes |
| `references/animation.md` | Timing tables, gaits, attacks, effects, physics. Read before animating |
| `references/mini20.md` | The 20 x 20 version. Only when asked for small sprites |
| `references/game.md` | Export format, engines, layered export for editors such as Dotmate |
| `references/cast.md` | Everyone who exists already. Read before inventing |

Copy `scripts/` into the project folder and work there. `study.py` needs `assets/` beside `scripts/`, so run it from the skill folder.

## Workflow

### 1. Idea
Read `cast.md` and `design.md`. Write one sentence: **who + the object that defines them + the companion or twist**. Then list 12 to 15 concrete things on them before drawing anything. That list becomes the detail. When several characters are wanted, vary body plan, height, dominant hue and finish. Offer ideas in one line each and go on drawing unless asked to wait.

### 2. Study
View `assets/style.png`, then the two cast members closest to your idea:
```
python3 study.py zoom lurra z.png           # enlarged, with a pixel ruler
python3 study.py grid lurra 28 43 60 60     # the same pixels as text, ready for Part.grid()
```
Learn how a thing is built (a rim, a glove, a coil), then draw your own. Copying a whole hat or face makes a reskin, not a character.

### 3. Block, light, detail
Write one `draw(**pose)` with a `BASE` dict of pose values, as in the examples. Work back to front, one Part per thing:

1. **Block** the silhouette with `cv.rows()`, `poly(smooth(...))` and `path()`. Fill it black in your mind: is the idea still there?
2. **Light** each part with `volume(q, mask, ramp, r)`. Upper left, always.
3. **Material** on top: `rivets`, `thatch`, `knit`, `curls`, `wood`, `seam`, `strands`.
4. **Construction**: rims, straps, belts, buckles, cuffs, collars, soles. Everything that holds the thing together.
5. **History**: patch, crack, stain, tally marks, a repair, something tucked into a band.
6. **Pixels**: eyes, fingers, lettering, badges and tools typed as text with `q.grid()`. One hard white gloss mark per shiny thing.

### 4. Compare, then fix
```
python3 study.py compare still.png cmp.png
```
Look at your character standing among the cast. This is the most useful minute of the whole job. Do at least two rounds of naming the three weakest things and fixing them, before any animation.

### 5. Animate
Read `animation.md`. Every move is only pose values and milliseconds. Five rules carry the style:

- **Loose parts are late.** Hat 2 frames behind the body, scarf tip behind its root, companion behind everything.
- **Hold, skip, settle.** Hold the wind-up 140 to 270 ms, skip the middle, one smear frame at 40 ms, then let things wobble down.
- **Planted feet don't slide.** `walk_feet`, `run_feet` and `trot_feet` guarantee it if `go` matches the step.
- **Different clocks.** Breath 12 frames, cloth 24, companion its own count.
- **The companion reacts.** It gets the last beat of the joke.

### 6. Check and deliver
```python
print(check(M,CX,G)); print('\n'.join(review(M,CX,G)))   # fix check(); answer every LOOK in review()
export('name',M,CX,G,'out')                               # sheet PNG, JSON timing, one GIF per move
```
Open the contact sheet of **every** move at a size where you can see faces. `review()` compares numbers with the cast; it can't see a prop crossing an eye. Then deliver what was asked for: files, a `viewer.py` page, or sprites placed in a game (`game.md`).

Standard set: idle 24 frames, walk 8, run 6, one attack of about 30. Do fewer when asked for less. State plainly what you did not check, for example playback in the game.

## Constraints

- Resurrect 64 only. The kit raises an error on any other colour.
- No blurring, smoothing, resampled rotation or transparency. Tilt with `shear()`, squash by redrawing with different numbers.
- Original designs only: never a known character, mascot or logo, or a near copy of one. If uniqueness matters, do one web search per idea, drop clear matches, and say that one search can't rule everything out.
- Randomness always gets a fixed seed, or textures boil from frame to frame.
