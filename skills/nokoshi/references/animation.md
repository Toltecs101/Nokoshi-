# Animation

Measured over 238 moves of the cast. Times are per frame. Characters face left, so forward is -x.

| | Frames | Per frame | Whole move |
|---|---|---|---|
| Idle | 24 (tiny: 4 to 8) | 80 ms | 1.9 s |
| Walk | 8 | 65 ms (heavy 75 to 95) | 0.5 s |
| Run | 6 | 60 ms | 0.36 s |
| Attack or gag | 34 (half are 24 to 55) | 40 to 320 ms | 2.7 s (2.1 to 4.1) |

Watch real ones before writing yours: `python3 study.py strip karbo Strike out.png`. Without a move name it lists them. The notes it prints say what each move teaches.

## Idle
The breath is **one pixel**, and it is held: down for frames 2 to 8 of every 12, then up. A smooth sine looks like rubber.
- Hat: with `b = lambda i: 1 if 2<=i%12<=8 else 0` as the breath, its lag is `b(i)-b(i-2)`, so it answers two frames late. Hands one frame late.
- Cloth, hair, rope: one wave per 24 frames.
- Blink: 2 frames, once.
- The companion does one small thing with a beginning and an end: yawns, waters the flowers, tries the lid.
- Something ticks on a third clock: a drip, a needle, a flame (new shape every frame).

## Walk: contact, sink, pass, rise, twice
`near,far=walk_feet(i,step)`; body height `WALK_BODY[i%4]` = 1, 2, 0, -1 px down; `go=step`. Step 3 is normal, 4 long, 2 a shuffle.
- Heel strikes with the toe up, the foot stays flat and moves back exactly `step` px a frame, the heel lifts.
- Arms opposite the legs, 4 to 6 px. The near hand moves more.
- Hat 1 frame late, companion 2, scarf one wave per loop.
- A character trait goes in the walk: a waddle (hat rolls), a sneak (body low, lift 6), a swagger (shoulders lead).

## Run: jump, jump, land, then the other leg
`run_feet(i,reach)`; lift 4 to 5, 6 to 7, 0; the landing squashes 3 to 4 px. `go=8`.
- Shadow narrow in the air, wide on landing. `dust` behind each push-off, one frame older each frame.
- Loose cloth goes level in the air and flies **up** on landing.
- On landing the hat is still 3 px too high.
- Too fast for legs: `wheel_feet(i)`, four boots on one wheel.

## Attack
| Beat | Frames | ms |
|---|---|---|
| Notice: a look, a brow | 1 to 2 | 80 to 140 |
| Wind up, lower each frame | 2 to 4 | 70 to 90 |
| **Hold the wind-up** | 1 | 140 to 270, middle 210 |
| **Smear.** Skip the middle of the swing | 1 | 40 to 45 |
| Hit pose with `pop` | 1 | 50 |
| Overshoot: everything loose flies on | 2 to 3 | 50 to 60 |
| Wobble down, smaller each time | 4 to 8 | 55 to 80 |
| Hold the result | 1 | 170 to 320 |
| The companion's reaction | 3 to 6 | 60 to 110, with one hold |
| Back to the idle pose | 2 | 80 to 120 |

A real one, Karbo's Strike: `140 45 50 55 60 150 90 70 90 210 40 50 55 60 70 80 110 60 50 60 70 170 60 55 60 90 60 60 60 60 260 60 55 70 190`. Three holds, one smear, most frames around 60. Never equal times.

Start and end within a few pixels of the resting pose, so moves chain without a jump. For a game attack that must feel quick, cut the notice and the reaction, never the hold and the smear: 10 to 14 frames, 0.7 s.

**Reactions to have ready** when a game asks for them:
- Hurt: 5 frames. One frame white (set every pixel except the floor shadow), pushed back 4 px with `squeeze` eyes, the hat stays behind, two frames of recovery. 40, 60, 60, 80, 100 ms.
- Fall: 10 to 14 frames. Knees go, one bounce, the hat lands last and spins. The companion stays with him.
- Jump: crouch 60 ms, stretch 40, rise, hang 2 frames, fall with growing gaps, squash 70, settle.

## Smears, one frame each
- **Path** `crescent`: a swing, in the weapon's colours, bright outside edge, ending exactly where the hit lands. Hide the weapon.
- **Stretch** `spike`: a throw or punch. Thin where it was, full where it is. `pull(part,dx)` does it for a whole body.
- **Multiple**: rapid repeats. Two or three copies of the limb, a different set each time.
Afterwards `sparks` on the path for up to 3 frames.

## Physics
- Gravity: gaps grow (6, 13, 20 px). Hang 2 to 3 frames at the top.
- Squash and stretch: 10 to 30 percent, volume kept. Stretch going up, squash on landing, each bounce a third of the last.
- Heavy: hops once, barely; big dust; pushes its carrier down first. Light: bobs, drifts, no dust.
- Pendulum (braid, keys, lantern): slow at the ends, fast in the middle.
- Chain (scarf, tail, rope, beard): each link repeats the one before it 1 to 3 frames later, and swings wider.
- Being pulled: line straight. Slack: line sags.

## Effects
Flat palette colours, a new shape every frame, always getting darker as they die. `assets/effects.png` shows them.

| Effect | Function | Note |
|---|---|---|
| Impact | `pop` | 2 to 3 discs, different sizes, a frame apart |
| Shock, sound | `ring` | Two rings a frame apart; `gaps=9` breaks them into dashes |
| Smoke, soot | `puff` | 4 to 8 balls, different sizes and start times |
| Steps | `dust` | Balls, smaller balls, plus shapes, dots |
| Water | `splash` | Ripple first, column, drops on their own arcs |
| Lightning | `bolt` | New seed each frame, 3 to 4 frames, then nothing |
| Fire | `flame` | Seed = frame; base stays put |
| Glint | `sparkle` | After a success, once |
| After-image | `ghost`, `melt` | Under the character, one flat colour |
| Speech | `bubble` | Shouts get spikes that flicker |
| Weather | `cloud` | Storm ramp in the docstring |
| Wind | `cloth`, `cape` | Phase advances a whole number per loop |

Flashing: at most three bright full-frame changes in any second.

## Loops
Every clock must divide the loop: a 24-frame idle fits 6, 8, 12 and 24. `review()` prints the size of the jump from last frame to first.

## Source
Technique lessons by ドット絵の学校 (youtube.com/@pixelart_school_den), in our own words. Characters are original.
